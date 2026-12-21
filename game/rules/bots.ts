// Balance bots: play a trial for the player with a fixed policy, so a case can
// be run thousands of times (tools/bots.ts) and tests can play to the verdict.
//
//   expert  - sees which questions are improper, objects with the right
//             ground, picks the best-value lines, closes only on proved points.
//   average - objects sometimes, sometimes on the wrong ground, mostly picks
//             good lines.
//   random  - any legal action.
//   passive - lets everything go and asks nothing: the floor.

import { weightedValue } from './opponent.ts';
import { Rng } from './rng.ts';
import { TUNING } from './tuning.ts';
import { Trial, pressChance, type Action, type Choice } from './trial.ts';
import type { CaseFile, Prep } from './types.ts';

export type Policy = 'expert' | 'average' | 'random' | 'passive';

export function playTrial(c: CaseFile, prep: Prep, seed: string, policy: Policy, themes?: string[]): Trial {
  const t = new Trial(c, prep, seed);
  const rng = new Rng(`${seed}::bot::${policy}`);
  for (let guard = 0; guard < 2000 && t.prompt !== 'done'; guard++) t.act(botAction(t, policy, rng, themes));
  if (t.prompt !== 'done') throw new Error('Bot did not finish the trial');
  return t;
}

export function botAction(t: Trial, policy: Policy, rng: Rng, themes?: string[]): Action {
  const s = t.state;
  const p = t.player;
  const choices = t.choices();
  switch (t.prompt) {
    case 'themes': {
      if (themes) return { type: 'themes', ids: themes };
      const ids = t.theory.themes.map((x) => x.id);
      if (policy === 'random') ids.sort(() => rng.next() - 0.5);
      return { type: 'themes', ids: ids.slice(0, t.themeCount) };
    }
    case 'closing': {
      const mine = t.c.closing.filter((x) => x.party === p);
      const max = Math.max(0, s.ap[p]);
      if (policy === 'passive') return { type: 'close', ids: [] };
      if (policy === 'random') return { type: 'close', ids: mine.filter(() => rng.chance(0.5)).slice(0, max).map((x) => x.id) };
      const proved = mine.filter((x) => t.supported(p, x.needs));
      const pool = policy === 'expert' ? proved : mine.filter((x) => proved.includes(x) || rng.chance(0.25));
      pool.sort((a, b) => weightedValue(t, p, { [b.issue]: b.delta }) - weightedValue(t, p, { [a.issue]: a.delta }));
      return { type: 'close', ids: pool.slice(0, max).map((x) => x.id) };
    }
    case 'question': {
      // A question from the bench (Court of Appeal).
      const q = t.question;
      const answers = q?.answers ?? [];
      if (!q || !answers.length) throw new Error('No question to answer');
      if (policy === 'passive') return { type: 'answer', id: (answers[0] as (typeof answers)[number]).id };
      if (policy === 'random') return { type: 'answer', id: rng.pick(answers).id };
      const value = (a: (typeof answers)[number]): number =>
        t.supported(p, a.needs) ? weightedValue(t, p, a.effects) + (a.sway ?? 0) : -weightedValue(t, p, a.effects) * TUNING.panel.answerBackfire - TUNING.panel.unsupportedSway;
      // average: sees the best answer 70% of the time, otherwise answers at random.
      if (policy === 'average' && !rng.chance(0.7)) return { type: 'answer', id: rng.pick(answers).id };
      const best = [...answers].sort((a, b) => value(b) - value(a))[0] as (typeof answers)[number];
      return { type: 'answer', id: best.id };
    }
    case 'objection': {
      const pending = s.pending;
      if (!pending || policy === 'passive') return { type: 'allow' };
      const stand = s.stand as string;
      const w = t.witness(stand);
      const item = pending.kind === 'testimony' ? w.direct.find((x) => x.id === pending.id) : w.cross.find((x) => x.id === pending.id);
      const canObject = s.ap[p] >= TUNING.cost.object;
      if (policy === 'random') return pick(choices, rng).action;
      if (!canObject || !item?.objection) return { type: 'allow' };
      if (policy === 'expert') return { type: 'object', ground: item.objection };
      // average: spots it 60% of the time, right ground 70% of those
      if (!rng.chance(0.6)) return { type: 'allow' };
      if (rng.chance(0.7)) return { type: 'object', ground: item.objection };
      const wrong = choices.filter((c) => c.action.type === 'object' && c.tag !== item.objection);
      return wrong.length ? pick(wrong, rng).action : { type: 'allow' };
    }
    case 'call': {
      if (policy === 'passive') return { type: 'rest' };
      const calls = choices.filter((c) => c.action.type === 'call');
      return calls.length ? (policy === 'random' ? pick(calls, rng) : (calls[0] as Choice)).action : { type: 'rest' };
    }
    case 'direct':
    case 'cross': {
      if (policy === 'passive') return { type: 'finish' };
      if (policy === 'random') return pick(choices.filter((c) => c.action.type !== 'rest'), rng).action;
      const scored = choices
        .filter((c) => ['ask', 'cross', 'exhibit', 'put'].includes(c.action.type))
        .map((c) => ({ c, v: scoreChoice(t, c, policy) + (policy === 'average' ? (rng.next() - 0.5) * 3 : 0) }))
        .sort((a, b) => b.v - a.v);
      const best = scored[0];
      if (!best || best.v <= 0.5) return { type: 'finish' };
      return best.c.action;
    }
    case 'done':
      break;
  }
  return { type: 'allow' };
}

function scoreChoice(t: Trial, c: Choice, policy: Policy): number {
  const p = t.player;
  const stand = t.state.stand as string;
  const w = t.witness(stand);
  const ws = t.ws(stand);
  const a = c.action;
  if (a.type === 'ask') {
    const q = w.direct.find((x) => x.id === a.id);
    if (!q) return 0;
    const risk = q.objection ? (policy === 'expert' ? 0.4 : 0.7) : 1;
    return weightedValue(t, p, q.effects, ws.credibility / 100) * risk;
  }
  if (a.type === 'cross') {
    const x = w.cross.find((y) => y.id === a.id);
    if (!x) return 0;
    let v = weightedValue(t, p, x.effects, x.kind === 'question' ? ws.credibility / 100 : 1);
    if (x.kind === 'press') {
      const chance = pressChance(ws);
      v = chance * v - (1 - chance) * v * TUNING.press.backlash;
      if (w.broken && !ws.broken && ws.composure - (x.composure ?? 25) <= 0) v += chance * weightedValue(t, p, w.broken.effects);
      if (w.sympathetic) v -= TUNING.patience.bullying * 0.5;
    }
    if (x.kind === 'impeach') {
      const lost = Math.min(ws.credibility, x.credibility ?? 30) / 100;
      for (const tid of ws.heard) {
        const d = w.direct.find((y) => y.id === tid);
        if (d) v -= weightedValue(t, p, d.effects) * lost;
      }
    }
    if (x.objection) v *= policy === 'expert' ? 0.4 : 0.7;
    return v / TUNING.cost[x.kind];
  }
  if (a.type === 'put') {
    const x = w.cross.find((y) => y.id === a.id);
    return x ? weightedValue(t, p, x.effects) / TUNING.cost.put : 0;
  }
  if (a.type === 'exhibit') {
    const e = t.c.evidence.find((x) => x.id === a.id);
    return e ? weightedValue(t, p, e.effects) : 0;
  }
  return 0;
}

function pick<T>(items: T[], rng: Rng): T {
  return rng.pick(items);
}
