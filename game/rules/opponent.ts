// Opposing counsel: plays by the same rules and costs as the player, with its
// own action points and a style (grinder, showman or technician).
// Every choice that isn't forced uses the trial's seeded stream.

import type { Rng } from './rng.ts';
import { GROUNDS } from './stock.ts';
import { TUNING, type StyleTuning } from './tuning.ts';
import { threshold } from './verdict.ts';
import type { Effects, Ground, PanelAnswer, PanelQuestion, Party } from './types.ts';
import { pressChance, type Trial } from './trial.ts';

export type OpponentMove =
  | { type: 'ask'; id: string }
  | { type: 'cross'; id: string }
  | { type: 'exhibit'; id: string }
  | { type: 'finish' };

/**
 * Every function here plays opposing counsel by default. In Bench mode
 * (docs/BENCH.md) the player is the judge and the same code plays both
 * tables: `me` names the side it plays for.
 */
function style(t: Trial, me: Party = t.opponent): StyleTuning {
  if (t.state.bench) {
    // Bench mode: the chair the player sits in during a career has its own
    // counsel and style, and both tables object, and risk improper
    // questions, more readily in front of a new judge (TUNING.bench), so the
    // bench has rulings to make.
    const st = TUNING.styles[me === t.player ? t.state.bench.chair : t.c.opponent.style];
    const b = TUNING.bench;
    return {
      ...st,
      objectRate: Math.max(st.objectRate, b.objectRate),
      frivolous: Math.max(st.frivolous, b.frivolous),
      riskTaste: Math.max(st.riskTaste, b.riskTaste),
    };
  }
  const base = TUNING.styles[t.c.opponent.style];
  // A rival the player has beaten before has studied them: sharper objections.
  const n = t.prep.memory?.rivalWins ?? 0;
  if (!n) return base;
  return {
    ...base,
    objectRate: Math.min(0.95, base.objectRate + n * TUNING.memory.rivalObject),
    accuracy: Math.min(0.98, base.accuracy + n * TUNING.memory.rivalAccuracy),
  };
}

/** How much a set of effects helps a side (positive is good for it). */
export function valueFor(party: Party, effects: Effects, scale = 1): number {
  const sign = party === 'claim' ? 1 : -1;
  let v = 0;
  for (const d of Object.values(effects)) v += d * sign * scale;
  return v;
}

/**
 * How much a set of effects helps a side, given where the board stands.
 * The side with the burden must lift every issue past the bar, so it values
 * its weakest issue most and nothing above 100. The defence needs just one
 * issue below the bar, so it values the issue closest to falling.
 * At the Court of Appeal it's the other way round: the appellant needs just
 * one ground past the bar and the respondent must hold every one below it,
 * so both value the grounds that are already close.
 */
export function weightedValue(t: Trial, party: Party, effects: Effects, scale = 1): number {
  const bar = threshold(t.c);
  let v = 0;
  for (const [issue, raw] of Object.entries(effects)) {
    const p = t.state.proof[issue];
    if (p === undefined) continue;
    const d = raw * scale;
    // Only the part that can actually move counts.
    const moved = d > 0 ? Math.min(d, 100 - p) : -Math.min(-d, p);
    const forMe = party === 'claim' ? moved : -moved;
    const weight = t.panel
      ? 1 + Math.max(0, p - (bar - 25)) / 25
      : party === 'claim' ? 1 + Math.max(0, bar + 10 - p) / 10 : 1 + Math.max(0, p - (bar - 25)) / 25 + Math.max(0, bar + 10 - p) / 10;
    v += forMe * weight;
  }
  return v;
}

/**
 * Sort a short list with a comparison that rolls dice. The browser's own sort
 * won't do: each engine compares in its own order, so Safari and Chrome rolled
 * different dice for the same seed (the case of the day promises the same
 * rolls). This makes the comparisons Chrome's sort makes: the run at the
 * front, then each item after it placed by halving.
 */
export function rolledSort<T>(list: T[], compare: (a: T, b: T) => number): void {
  const n = list.length;
  if (n < 2) return;
  const at = (i: number): T => list[i] as T;
  const falling = compare(at(1), at(0)) < 0;
  let run = 2;
  while (run < n && compare(at(run), at(run - 1)) < 0 === falling) run++;
  if (falling) list.splice(0, run, ...list.slice(0, run).reverse());
  for (let i = run; i < n; i++) {
    let lo = 0;
    let hi = i;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (compare(at(i), at(mid)) < 0) hi = mid;
      else lo = mid + 1;
    }
    list.splice(lo, 0, ...list.splice(i, 1));
  }
}

export function chooseOpponentThemes(t: Trial, rng: Rng, me: Party = t.opponent): string[] {
  const pool = [...(me === t.opponent ? t.c.opponent.themes : t.theory.themes)];
  // Prefer themes on the issues the opponent most needs to move.
  const need = (issues: string[]): number =>
    issues.reduce((sum, id) => {
      const p = t.state?.proof?.[id] ?? t.c.issues.find((i) => i.id === id)?.start ?? 50;
      return sum + (me === 'claim' ? 100 - p : p);
    }, 0);
  rolledSort(pool, (a, b) => need(b.issues) - need(a.issues) + (rng.next() - 0.5) * 10);
  return pool.slice(0, Math.min(2, pool.length)).map((x) => x.id);
}

/** Opposing counsel's next move while it examines the witness on the stand. */
export function chooseOpponentAction(t: Trial, rng: Rng, me: Party = t.opponent): OpponentMove {
  const s = t.state;
  const st = style(t, me);
  const stand = s.stand as string;
  const ws = t.ws(stand);
  const w = t.witness(stand);
  // Keep a few points back for objections while the other side still has turns.
  const remaining = t.callable(t.caller as Party).length;
  const reserve = s.exam === 'direct' || remaining > 0 ? st.reserve : 0;
  // Spread the points over the witnesses still to come, spending what this one has used.
  const spent = ws.spent[me] ?? 0;
  const share = Math.ceil((s.ap[me] + spent - reserve) / (1 + remaining));
  const budget = Math.min(s.ap[me] - reserve, share - spent);
  const options: { move: OpponentMove; value: number }[] = [];
  // A side the judge has warned (Bench mode) asks no more improper questions.
  const warned = !!t.state.bench?.warned?.includes(me);
  const objectionRisk = (q: { objection?: Ground; bench?: boolean }): number => {
    if (!q.objection) return 1;
    // The questions written to be objected to: in a career trial they're there to test the player.
    if (q.bench && !t.state.bench) return TUNING.tryOn[t.c.opponent.style];
    return warned ? 0 : 0.5 + 0.5 * st.riskTaste;
  };

  if (s.exam === 'direct') {
    for (const q of t.availableTestimony(stand, me)) {
      if (TUNING.cost.question > budget) continue;
      const v = weightedValue(t, me, q.effects, ws.credibility / 100) * objectionRisk(q);
      options.push({ move: { type: 'ask', id: q.id }, value: v / TUNING.cost.question });
    }
  } else {
    for (const x of t.availableCross(stand, me)) {
      const cost = TUNING.cost[x.kind];
      if (cost > budget) continue;
      let v = weightedValue(t, me, x.effects, x.kind === 'question' ? ws.credibility / 100 : 1);
      if (x.kind === 'press') {
        const chance = pressChance(ws);
        v = chance * v - (1 - chance) * v * TUNING.press.backlash;
        if (w.broken && !ws.broken && ws.composure - (x.composure ?? 25) <= 0) v += chance * weightedValue(t, me, w.broken.effects);
        if (w.sympathetic) v -= TUNING.patience.bullying * (st.pressTaste > 1 ? 0.2 : 0.6);
        v *= st.pressTaste;
      }
      if (x.kind === 'impeach') {
        const lost = Math.min(ws.credibility, x.credibility ?? 30) / 100;
        for (const tid of ws.heard) {
          const d = w.direct.find((y) => y.id === tid);
          if (d) v += weightedValue(t, me, d.effects) * -lost;
        }
      }
      options.push({ move: { type: 'cross', id: x.id }, value: (v * objectionRisk(x)) / cost });
    }
  }
  for (const e of t.availableExhibits(me)) {
    if (TUNING.cost.exhibit > budget) continue;
    options.push({ move: { type: 'exhibit', id: e.id }, value: weightedValue(t, me, e.effects) / TUNING.cost.exhibit });
  }

  const noisy = options.map((o) => ({ move: o.move, value: o.value + (rng.next() - 0.5) }));
  let best: { move: OpponentMove; value: number } | null = null;
  for (const o of noisy) if (!best || o.value > best.value) best = o;
  if (!best || best.value <= 0.5) return { type: 'finish' };
  // In direct, counsel tells the witness's story in order: of the questions
  // nearly as good as its best, it asks the one the file lists first, so
  // "What did you see?" comes before "What were your injuries?". A question
  // worth far more can still jump the queue, as a real lawyer's would.
  if (best.move.type === 'ask') {
    const room = Math.max(1, Math.floor(budget / TUNING.cost.question));
    const order = (m: OpponentMove): number => (m.type === 'ask' ? w.direct.findIndex((d) => d.id === m.id) : Infinity);
    const bar = Math.max(0.5, best.value * TUNING.storyOrder);
    const near = noisy
      .filter((o) => o.move.type === 'ask' && o.value >= bar)
      .sort((a, b) => b.value - a.value)
      .slice(0, room);
    return near.reduce((a, b) => (order(b.move) < order(a.move) ? b : a)).move;
  }
  return best.move;
}

/** Does opposing counsel object to the player's question, and on what ground? */
export function opponentObjects(t: Trial, improper: Ground | undefined, rng: Rng, me: Party = t.opponent): Ground | null {
  const st = style(t, me);
  if (improper) {
    if (!rng.chance(st.objectRate)) return null;
    if (rng.chance(st.accuracy)) return improper;
    return rng.pick(GROUNDS.filter((g) => g !== improper));
  }
  return rng.chance(st.frivolous) ? rng.pick(GROUNDS) : null;
}

/** Does opposing counsel call a recess to steady its shaken witness? */
export function opponentRecesses(t: Trial): boolean {
  const stand = t.state.stand;
  if (!stand) return false;
  const ws = t.ws(stand);
  return ws.composure < 30 && t.witness(stand).broken !== undefined;
}

/** Opposing counsel's closing: the strongest points it actually proved. */
export function opponentClosing(t: Trial, me: Party = t.opponent): string[] {
  return t.c.closing
    .filter((p) => p.party === me && t.supported(me, p.needs))
    .sort((a, b) => weightedValue(t, me, { [b.issue]: b.delta }) - weightedValue(t, me, { [a.issue]: a.delta }))
    .slice(0, Math.max(0, t.state.ap[me]))
    .map((p) => p.id);
}

/** Opposing counsel answers a question from the bench: the best answer it can support. */
export function opponentAnswer(t: Trial, q: PanelQuestion, me: Party = t.opponent): PanelAnswer {
  const held = q.answers.filter((a) => t.supported(me, a.needs));
  const pool = held.length ? held : q.answers;
  const score = (a: PanelAnswer): number => weightedValue(t, me, a.effects) + (a.sway ?? 0);
  const best = [...pool].sort((a, b) => score(b) - score(a))[0];
  if (!best) throw new Error(`Question "${q.id}" has no answers`);
  return best;
}
