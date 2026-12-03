// Juries (King's Bench): blocs hear the trial through their attention, lean
// with what counsel do, and must agree.
import { describe, expect, it } from 'vitest';
import { playTrial } from '../game/rules/bots.ts';
import { hear, initJury, juryVerdict, react, vote } from '../game/rules/jury.ts';
import { Trial } from '../game/rules/trial.ts';
import { validateCase } from '../game/rules/validate.ts';
import { decideVerdict, lesserVerdict, outcomeScene } from '../game/rules/verdict.ts';
import { FULL_PREP, MINI, MINI_JURY } from './fixtures/mini-case.ts';

const board = { identity: 70, intent: 72 };

describe('juries', () => {
  it('passes the validator, and the validator catches a bad jury', () => {
    expect(validateCase(MINI_JURY, { strict: false }).errors).toEqual([]);
    const short = { ...MINI_JURY, jury: { blocs: MINI_JURY.jury!.blocs.slice(0, 2) } };
    expect(validateCase(short, { strict: false }).errors.join(' ')).toMatch(/add up to 9 jurors/);
    expect(validateCase({ ...MINI_JURY, court: 'provincial' }, { strict: false }).errors.join(' ')).toMatch(/King's Bench/);
    expect(validateCase({ ...MINI, jury: MINI_JURY.jury }, { strict: false }).errors.join(' ')).toMatch(/verdict is by a judge/);
  });

  it('hears each move through attention: a drifting bloc takes in less', () => {
    const j = initJury(MINI_JURY, board);
    hear(MINI_JURY, j, { identity: 10 });
    expect(j.front!.proof.identity).toBeGreaterThan(j.back!.proof.identity!);
    expect(j.front!.proof.identity).toBeLessThan(81.6);
    expect(j.back!.proof.identity).toBeGreaterThan(74);
  });

  it('turns against counsel who bully a sympathetic witness, soft blocs most', () => {
    const j = initJury(MINI_JURY, board);
    const moves = react(MINI_JURY, j, { kind: 'press', by: 'defence', landed: true, bullying: true });
    // Positive lean is toward the Crown: bullying by the defence pushes every bloc that way.
    expect(j.front!.lean).toBe(2 + 6);
    expect(j.middle!.lean).toBe(3);
    expect(moves.every((m) => m.cue === 'frown' && m.toward === 'defence')).toBe(true);
  });

  it('wakes up for exhibits and drifts on dull questions', () => {
    const j = initJury(MINI_JURY, board);
    react(MINI_JURY, j, { kind: 'exhibit', by: 'claim' });
    expect(j.middle!.attention).toBe(55 + 8);
    for (let i = 0; i < 5; i++) react(MINI_JURY, j, { kind: 'question', by: 'claim', wasted: true });
    expect(j.back!.attention).toBe(40 + 5 - 20);
  });

  it('must be unanimous: one bloc in doubt hangs the jury', () => {
    const j = initJury(MINI_JURY, { identity: 80, intent: 80 });
    expect(juryVerdict(MINI_JURY, j, 75).result).toBe('claim');
    j.back!.lean = -8;
    expect(vote(MINI_JURY, j.back!, 75)).toBe('not-guilty');
    const v = juryVerdict(MINI_JURY, j, 75);
    expect(v.hung).toBe(true);
    expect(v.result).toBe('partial');
    for (const s of Object.values(j)) s.lean = -10;
    expect(juryVerdict(MINI_JURY, j, 75).result).toBe('defence');
  });

  it('decides a jury trial by the jury, not the board', () => {
    const j = initJury(MINI_JURY, { identity: 80, intent: 80 });
    for (const s of Object.values(j)) s.lean = -10;
    const v = decideVerdict(MINI_JURY, { identity: 80, intent: 80 }, j);
    expect(v.result).toBe('defence');
    expect(v.label).toMatch(/not guilty/);
    expect(v.jury?.votes).toEqual({ front: 'not-guilty', middle: 'not-guilty', back: 'not-guilty' });
  });

  it('plays to a verdict under every policy, with jurors reacting in the log', () => {
    for (const policy of ['expert', 'average', 'random', 'passive'] as const) {
      for (let i = 0; i < 10; i++) {
        const t = playTrial(MINI_JURY, FULL_PREP, `jury-${i}`, policy);
        expect(t.state.verdict?.jury).toBeDefined();
        expect(Object.keys(t.state.jury ?? {})).toEqual(['front', 'middle', 'back']);
      }
    }
    const t = playTrial(MINI_JURY, FULL_PREP, 'jury-log', 'expert');
    expect(t.state.log.some((e) => e.kind === 'jury')).toBe(true);
  });

  it('replays exactly and resumes from a save', () => {
    const a = playTrial(MINI_JURY, FULL_PREP, 'same', 'average');
    const b = playTrial(MINI_JURY, FULL_PREP, 'same', 'average');
    expect(a.state).toEqual(b.state);
    const t = new Trial(MINI_JURY, FULL_PREP, 'r');
    t.act({ type: 'themes', ids: ['dark', 'accident'] });
    const again = new Trial(MINI_JURY, FULL_PREP, 'r', JSON.parse(JSON.stringify(t.state)));
    expect(again.state.jury).toEqual(t.state.jury);
  });

  it('gives a junior who reads juries a more attentive jury', () => {
    const plain = new Trial(MINI_JURY, FULL_PREP, 'p');
    const read = new Trial(MINI_JURY, { ...FULL_PREP, perks: ['jury-reader'] }, 'p');
    expect(read.state.jury!.back!.attention).toBe(plain.state.jury!.back!.attention + 10);
  });

  it('leaves judge-alone trials without a jury', () => {
    const t = playTrial(MINI, FULL_PREP, 'judge', 'expert');
    expect(t.state.jury).toBeUndefined();
    expect(t.state.verdict?.jury).toBeUndefined();
  });

  it('plays the hung scene when a jury hangs, and the outcome scene otherwise', () => {
    const c = { ...MINI_JURY, outcomes: { win: ['w'], partial: ['p'], loss: ['l'], hung: ['h'], withdrawn: ['x'] } };
    expect(outcomeScene(c, 'partial', 'trial', true)).toEqual(['h']);
    expect(outcomeScene(c, 'partial', 'trial', false)).toEqual(['p']);
    expect(outcomeScene(c, 'partial', 'withdrawn', false)).toEqual(['x']);
    const noHung = { ...c, outcomes: { partial: ['p'] } };
    expect(outcomeScene(noHung, 'partial', 'trial', true)).toEqual(['p']);
  });

  it('words a lesser verdict as a sentence', () => {
    expect(lesserVerdict('Manslaughter')).toBe('not guilty as charged, but guilty of manslaughter');
    expect(lesserVerdict('Guilty of being unlawfully in a dwelling-house')).toBe('guilty of being unlawfully in a dwelling-house');
    expect(lesserVerdict()).toBe('guilty of a lesser offence');
  });
});
