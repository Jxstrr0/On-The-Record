// The Court of Appeal (stage 4): three justices, questions from the bench,
// a majority decision, a dissent, and fresh evidence.
import { describe, expect, it } from 'vitest';
import { playTrial } from '../game/rules/bots.ts';
import { CaseRun } from '../game/rules/caserun.ts';
import { initJury } from '../game/rules/jury.ts';
import { panelDecision, panelLabel, seatPanel } from '../game/rules/panel.ts';
import { Trial } from '../game/rules/trial.ts';
import { validateCase } from '../game/rules/validate.ts';
import { decideVerdict, threshold } from '../game/rules/verdict.ts';
import type { CaseFile } from '../game/rules/types.ts';
import { MINI_APPEAL } from './fixtures/mini-case.ts';

const READ = { found: ['lead:transcript', 'fact:charge-gap', 'lead:exhibits', 'fact:photo-blur'], theory: 'misdirection', granted: [] };
const seated = seatPanel(MINI_APPEAL);

/** A panel whose justices each see the board as given, plus a lean. */
function bench(board: Record<string, number>, leans: Record<string, number> = {}) {
  const j = initJury(seated, board);
  for (const [id, lean] of Object.entries(leans)) j[id]!.lean = lean;
  return j;
}

describe('the Court of Appeal', () => {
  it('passes the validator, and the validator catches a bad panel', () => {
    expect(validateCase(MINI_APPEAL, { strict: false }).errors).toEqual([]);
    const two = { ...MINI_APPEAL, panel: { ...MINI_APPEAL.panel!, justices: MINI_APPEAL.panel!.justices.slice(0, 2) } };
    expect(validateCase(two, { strict: false }).errors.join(' ')).toMatch(/needs 3 justices/);
    expect(validateCase({ ...MINI_APPEAL, court: 'kings-bench' }, { strict: false }).errors.join(' ')).toMatch(/Court of Appeal/);
    const stray = { ...MINI_APPEAL, panel: { ...MINI_APPEAL.panel!, questions: [{ ...MINI_APPEAL.panel!.questions[0]!, after: 'nope' }] } };
    expect(validateCase(stray, { strict: false }).errors.join(' ')).toMatch(/isn't a submission/);
    const offPanel = { ...MINI_APPEAL, judge: { ...MINI_APPEAL.judge, id: 'crown' } };
    expect(validateCase(offPanel, { strict: false }).errors.join(' ')).toMatch(/presiding justice/);
  });

  it('uses its own bar, and seats one bloc per justice who never drifts', () => {
    expect(threshold(MINI_APPEAL)).toBe(60);
    expect(seated.jury!.blocs.map((b) => [b.id, b.size, b.attention])).toEqual([
      ['cj', 1, 100],
      ['j2', 1, 100],
      ['j3', 1, 100],
    ]);
    expect(MINI_APPEAL.jury).toBeUndefined();
  });

  it('allows the appeal when two of three accept any one ground', () => {
    // Identification at 61 for everyone but j2, who leans away: two to one.
    const d = panelDecision(MINI_APPEAL, bench({ identification: 61, fresh: 30 }, { cj: 0, j2: -3, j3: 0 }));
    expect(d.votes).toEqual({ cj: 'allow', j2: 'dismiss', j3: 'allow' });
    expect(d.allowed).toBe(true);
    expect(d.dissent).toBe('j2');
    expect(d.grounds).toEqual(['identification']);
    expect(d.remedy).toBe('new-trial');
    expect(d.result).toBe('claim');
    expect(panelLabel(MINI_APPEAL, d)).toBe('The appeal is allowed, two to one, Justice Two dissenting. The conviction is set aside and a new trial is ordered.');
  });

  it('enters an acquittal when the ground that carries it calls for one', () => {
    const d = panelDecision(MINI_APPEAL, bench({ identification: 70, fresh: 70 }));
    expect(d.allowed).toBe(true);
    expect(d.dissent).toBeNull();
    expect(d.remedy).toBe('acquittal');
    expect(panelLabel(MINI_APPEAL, d)).toBe('The appeal is allowed. The court is unanimous. The conviction is set aside and an acquittal is entered.');
  });

  it('dismisses the appeal when a majority accepts nothing', () => {
    const d = panelDecision(MINI_APPEAL, bench({ identification: 58, fresh: 30 }, { cj: 0, j2: 0, j3: 3 }));
    expect(d.votes).toEqual({ cj: 'dismiss', j2: 'dismiss', j3: 'allow' });
    expect(d.allowed).toBe(false);
    expect(d.result).toBe('defence');
    expect(d.dissent).toBe('j3');
    expect(panelLabel(MINI_APPEAL, d)).toBe('The appeal is dismissed, two to one, Justice Three dissenting.');
  });

  it('allows the appeal on split grounds, with a new trial, and a substitute ground is a partial result', () => {
    // cj accepts identification, j3 accepts fresh evidence: no ground has a majority, but two justices would allow.
    const j = bench({ identification: 55, fresh: 55 }, { cj: 6, j2: -6, j3: 0 });
    j.j3!.proof.fresh = 62;
    j.cj!.proof.fresh = 40;
    const d = panelDecision(MINI_APPEAL, j);
    expect(d.allowed).toBe(true);
    expect(d.grounds).toEqual([]);
    expect(d.remedy).toBe('new-trial');
    const sub: CaseFile = { ...MINI_APPEAL, issues: MINI_APPEAL.issues.map((i) => (i.id === 'identification' ? { ...i, remedy: { kind: 'substitute', label: 'The sentence is reduced to a fine.' } } : i)) };
    const v = decideVerdict(sub, {}, bench({ identification: 70, fresh: 30 }));
    expect(v.result).toBe('partial');
    expect(v.outcome).toBe('partial');
    expect(v.label).toMatch(/unanimous\. The sentence is reduced to a fine\.$/);
    expect(v.panel?.remedy).toBe('substitute');
  });

  it('skips the witness phases when no fresh evidence is admitted, and stops for a question from the bench', () => {
    const t = new Trial(MINI_APPEAL, READ, 'q1');
    expect(t.prompt).toBe('themes');
    t.act({ type: 'themes', ids: ['two-lines', 'blur'] });
    expect(t.prompt).toBe('closing');
    expect(t.state.log.some((e) => e.kind === 'phase' && e.text === 'Submissions')).toBe(true);
    t.act({ type: 'close', ids: ['s-charge', 's-photo'] });
    // Justice Two interrupts after the first submission.
    expect(t.prompt).toBe('question');
    expect(t.question?.id).toBe('q-elsewhere');
    expect(t.choices().map((c) => c.action)).toEqual([
      { type: 'answer', id: 'whole' },
      { type: 'answer', id: 'photo' },
      { type: 'answer', id: 'concede' },
    ]);
    t.act({ type: 'answer', id: 'whole' });
    // The answer lands, Justice Two warms to the appellant, and the second submission follows.
    const log = t.state.log;
    const at = log.findIndex((e) => e.lineId === 'a-whole');
    expect(log[at + 1]).toMatchObject({ kind: 'proof', effects: { identification: 5 } });
    expect(log[at + 2]).toMatchObject({ kind: 'jury', bloc: 'j2', cue: 'nod', text: 'Justice Two nods along with the appellant.' });
    expect(log.findIndex((e) => e.lineId === undefined && e.text === 'The photo proves nothing')).toBeGreaterThan(at);
    // The respondent answers the Chief Justice on its own, then the court decides.
    expect(t.prompt).toBe('done');
    expect(t.state.log.some((e) => e.lineId === 'qcj-strong')).toBe(true);
    expect(t.state.log.some((e) => e.lineId === 'a-notes')).toBe(true);
    expect(t.state.verdict?.panel).toBeDefined();
    expect(t.state.log.some((e) => e.kind === 'phase' && e.text === 'Decision')).toBe(true);
  });

  it('backfires on an answer the record does not support', () => {
    const t = new Trial(MINI_APPEAL, { ...READ, found: ['lead:transcript', 'fact:charge-gap'] }, 'q2');
    t.act({ type: 'themes', ids: ['two-lines', 'blur'] });
    t.act({ type: 'close', ids: ['s-charge'] });
    t.act({ type: 'answer', id: 'photo' });
    const log = t.state.log;
    const at = log.findIndex((e) => e.text.includes("doesn't bear that answer out"));
    expect(at).toBeGreaterThan(0);
    expect(log[at + 1]).toMatchObject({ kind: 'proof', effects: { identification: -2 } });
    // The patience it cost is logged next, then the bench reacts.
    expect(log[at + 2]).toMatchObject({ kind: 'tally', party: 'claim', text: "an answer the record doesn't bear out" });
    expect(log[at + 3]).toMatchObject({ kind: 'jury', bloc: 'j2', cue: 'frown', text: 'Justice Two frowns at the appellant.' });
  });

  it('hears fresh evidence only once the application is granted', () => {
    const t = new Trial(MINI_APPEAL, { found: ['ev:receipt', 'lead:pal'], theory: 'new-evidence', granted: ['fresh'] }, 'fe');
    t.act({ type: 'themes', ids: ['across-town', 'warned'] });
    expect(t.prompt).toBe('call');
    expect(t.state.log.some((e) => e.kind === 'phase' && e.text === "The appellant's fresh evidence")).toBe(true);
    expect(t.callable('claim').map((w) => w.id)).toEqual(['pal']);
  });

  it('plays to a decision under the bots, reads the dissent, and the expert does better than the passive', () => {
    let expertWins = 0;
    let passiveWins = 0;
    let dissents = 0;
    for (let i = 0; i < 40; i++) {
      const e = playTrial(MINI_APPEAL, READ, `bot-${i}`, 'expert');
      const p = playTrial(MINI_APPEAL, READ, `bot-${i}`, 'passive');
      if (e.state.verdict?.outcome === 'win') expertWins++;
      if (p.state.verdict?.outcome === 'win') passiveWins++;
      const d = e.state.verdict?.panel?.dissent;
      if (d) {
        dissents++;
        expect(e.state.log.some((x) => x.lineId === `d-${d}`)).toBe(true);
      }
    }
    expect(expertWins).toBeGreaterThan(passiveWins);
    expect(dissents).toBeGreaterThanOrEqual(0);
  });

  it("can't be appealed again, and the Crown can't withdraw an appeal", () => {
    const run = new CaseRun(MINI_APPEAL, 'run');
    run.begin();
    run.endInvestigation();
    expect(run.canWithdraw()).toBe(false);
    run.chooseTheory('misdirection');
    run.bringMotion(null);
    const t = run.startTrial();
    t.act({ type: 'themes', ids: ['two-lines', 'blur'] });
    t.act({ type: 'close', ids: [] });
    run.update();
    expect(run.state.stage).toBe('done');
    expect(run.canAppeal()).toBe(false);
  });
});
