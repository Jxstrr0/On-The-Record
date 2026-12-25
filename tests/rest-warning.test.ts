// Resting ends your questions for the whole part of the trial, so the screen
// asks first, but only while there is something to give up (AI playtest, 22 December 2026).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Trial } from '../game/rules/trial.ts';
import type { CaseFile } from '../game/rules/types.ts';

const c = JSON.parse(readFileSync(new URL('../cases/d1-01-porch-light/case.json', import.meta.url), 'utf8')) as CaseFile;
const found = [...new Set([...c.investigation.start, ...c.investigation.leads.flatMap((l) => [`lead:${l.id}`, ...l.reveals])])];
const theory = c.theories.find((t) => (t.requires ?? []).every((r) => found.includes(r)))!;

/** A trial at the player's first cross-examination or first direct. */
function at(prompt: 'cross' | 'direct'): Trial {
  const t = new Trial(c, { found, theory: theory.id, granted: [] }, 'rest-1');
  t.act({ type: 'themes', ids: t.theory.themes.slice(0, t.themeCount).map((x) => x.id) });
  for (let i = 0; i < 200 && t.prompt !== prompt; i++) {
    if (t.prompt === 'objection') t.act({ type: 'allow' });
    else if (t.prompt === 'call') t.act(t.choices()[0]!.action);
    else t.act({ type: 'finish' });
  }
  expect(t.prompt).toBe(prompt);
  return t;
}

describe('what resting gives up', () => {
  it('on cross: the moves left, the witnesses to come and objections, and resting really ends them all', () => {
    const t = at('cross');
    const part = t.state.phase;
    const lost = t.restGivesUp();
    expect(lost?.moves).toBeGreaterThan(0);
    expect(lost?.witnesses).toBeGreaterThan(0);
    expect(lost?.objections).toBe(true);
    t.act({ type: 'rest' });
    // No cross and no objection for the rest of this part: the next decision is in another one.
    expect(t.state.phase).not.toBe(part);
  });

  it('on direct: with every move used, the last thing to lose is objecting to their cross', () => {
    const t = at('direct');
    expect(t.restGivesUp()?.moves).toBeGreaterThan(0);
    const w = t.witness(t.state.stand!);
    t.ws(w.id).used.push(...w.direct.map((d) => d.id));
    t.state.entered.push(...c.evidence.map((e) => e.id));
    for (const x of c.witnesses) t.ws(x.id).called = true;
    expect(t.restGivesUp()).toEqual({ moves: 0, witnesses: 0, objections: true });
    t.state.ap[t.opponent] = 0;
    expect(t.restGivesUp()).toBeNull();
  });

  it('on cross with the last witness and nothing left to ask, there is no warning', () => {
    const t = at('cross');
    const w = t.witness(t.state.stand!);
    t.ws(w.id).used.push(...w.cross.map((x) => x.id), ...w.direct.map((d) => d.id));
    t.state.entered.push(...c.evidence.map((e) => e.id));
    for (const x of c.witnesses) t.ws(x.id).called = true;
    expect(t.restGivesUp()).toBeNull();
  });

  it('closing your case: warns while nobody has been called, never after', () => {
    const t = new Trial(c, { found, theory: theory.id, granted: [] }, 'rest-1');
    t.act({ type: 'themes', ids: t.theory.themes.slice(0, t.themeCount).map((x) => x.id) });
    for (let i = 0; i < 200 && t.prompt !== 'call'; i++) t.act(t.prompt === 'objection' ? { type: 'allow' } : { type: 'finish' });
    expect(t.prompt).toBe('call');
    const mine = t.callable(t.player).length;
    expect(t.restGivesUp()).toEqual({ moves: 0, witnesses: mine, objections: false });
    const left = t.state.ap[t.player];
    t.state.ap[t.player] = 0;
    expect(t.restGivesUp()).toBeNull();
    t.state.ap[t.player] = left;
    t.ws(t.callable(t.player)[0]!.id).called = true;
    expect(t.restGivesUp()).toBeNull();
  });
});
