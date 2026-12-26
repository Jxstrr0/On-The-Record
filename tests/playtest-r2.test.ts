// Fixes from playtest round 2 (Crown path, 4 December 2026), with Kelbo's
// design calls on findings 25 to 28. Checked on the real case files where
// they matter, and on the small test case where a rule needs a set-up.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allowedLabel, appealGrounds, decideAppeal, isCrown, type AppealGround } from '../game/rules/appeal.ts';
import { botAction, playTrial } from '../game/rules/bots.ts';
import { addToRecord, newCareer, tidyCareer, type Career, type RecordEntry } from '../game/rules/career.ts';
import { CaseRun, dealLabel } from '../game/rules/caserun.ts';
import { debrief } from '../game/rules/debrief.ts';
import { entryName } from '../game/rules/docket.ts';
import { progress, standing, type StagePlan } from '../game/rules/promotion.ts';
import { Rng } from '../game/rules/rng.ts';
import { expand } from '../game/rules/shared.ts';
import { REASON } from '../game/rules/stock.ts';
import { Trial } from '../game/rules/trial.ts';
import { TUNING } from '../game/rules/tuning.ts';
import type { CaseFile, Prep, SharedCaseFile } from '../game/rules/types.ts';
import { outcomeScene, recordPoints } from '../game/rules/verdict.ts';
import { FULL_PREP, MINI } from './fixtures/mini-case.ts';

const load = (id: string): CaseFile => JSON.parse(readFileSync(new URL(`../cases/${id}/case.json`, import.meta.url), 'utf8')) as CaseFile;
const DIR = new URL('../cases/', import.meta.url).pathname;
const allCases = (): CaseFile[] =>
  readdirSync(DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(DIR, d.name, 'case.json')))
    .flatMap((d) => expand(JSON.parse(readFileSync(join(DIR, d.name, 'case.json'), 'utf8')) as CaseFile | SharedCaseFile));

/** Every knowledge id the case can give. */
function fullPrep(c: CaseFile): Prep {
  const found = [...new Set([...c.investigation.start, ...c.investigation.leads.flatMap((l) => [`lead:${l.id}`, ...l.reveals])])];
  const theory = c.theories.find((t) => (t.requires ?? []).every((r) => found.includes(r)))!;
  return { found, theory: theory.id, granted: [] };
}

describe('Crown appeals read from the Crown’s side (finding 21)', () => {
  const crown = load('c1-04-snowbank');
  const defence = load('d1-01-porch-light');

  it('knows which side is the Crown', () => {
    expect(isCrown(crown)).toBe(true);
    expect(isCrown(defence)).toBe(false);
  });

  it('sets aside an acquittal, not a conviction', () => {
    expect(allowedLabel(crown)).toBe('Appeal allowed. The acquittal is set aside.');
    expect(allowedLabel(defence)).toBe('Appeal allowed. The conviction is set aside.');
  });

  it('never argues the judge was against "your client" for the Crown', () => {
    const t = playTrial(crown, fullPrep(crown), 'r2-grounds', 'passive');
    const unfair = appealGrounds(crown, t.state, []).find((g) => g.id === 'judge-unfair')!;
    expect(unfair.title).toBe('The judge was against the Crown from the start');
  });

  it('gives Crown reasons whether the appeal is allowed or dismissed', () => {
    const ground = (strength: AppealGround['strength']): AppealGround[] => [{ id: 'g', title: 'The objection to the call should have been sustained', detail: '', strength }];
    const reasons = new Set<string>();
    for (let i = 0; i < 200 && reasons.size < 2; i++) {
      const r = decideAppeal(crown, `r2-appeal-${i}`, ground('decisive'), ['g']);
      reasons.add(r.allowed ? 'allowed' : 'dismissed');
      if (r.allowed) expect(r.reasons).toContain('Without it, the Crown’s case is proved.');
    }
    for (let i = 0; i < 200; i++) {
      const r = decideAppeal(crown, `r2-appeal-m-${i}`, ground('material'), ['g']);
      if (r.allowed) continue;
      expect(r.reasons).toContain('still leaves a reasonable doubt');
      expect(r.reasons).not.toContain('your client');
      return;
    }
    throw new Error('never dismissed');
  });

  it('rewrites an old save’s Crown appeal label', () => {
    const career = tidyCareer({
      v: 1,
      path: 'crown',
      stage: 1,
      record: [{ caseId: 'c1-04-snowbank', title: 'R. v. Haugen', outcome: 'win', label: 'Appeal allowed. The conviction is set aside.', via: 'appeal', points: 18, memento: '' }],
      run: null,
    });
    expect(career?.record[0]?.label).toBe('Appeal allowed. The acquittal is set aside.');
  });
});

describe('objections teach in stage 1 (finding 25, "Teach it, keep every prompt")', () => {
  /** Run the small case until the hearsay question, object, and return the trial. */
  function objectToHearsay(c: CaseFile, prep: Prep, seed: string): Trial | null {
    const t = new Trial(c, prep, seed);
    t.act({ type: 'themes', ids: ['dark', 'accident'] });
    for (let i = 0; i < 20 && t.prompt === 'objection'; i++) {
      if (t.state.pending?.id === 'eye-heard') {
        t.act({ type: 'object', ground: 'hearsay' });
        return t;
      }
      t.act({ type: 'allow' });
    }
    return null;
  }

  it('lets the first right objection stand in stage 1, even with a judge who always errs', () => {
    const c = { ...MINI, judge: { ...MINI.judge, errorRate: 1 } };
    let checked = 0;
    for (let seed = 0; seed < 100 && checked < 5; seed++) {
      const t = objectToHearsay(c, FULL_PREP, `teach-${seed}`);
      if (!t) continue;
      expect(t.state.errors).toEqual([]);
      expect(t.state.log.some((e) => e.kind === 'ruling' && e.text === 'Sustained')).toBe(true);
      checked++;
    }
    expect(checked).toBe(5);
  });

  it('still lets a stage 2 judge get it wrong, and says why', () => {
    const c = { ...MINI, stage: 2 as const, judge: { ...MINI.judge, errorRate: 1 } };
    for (let seed = 0; seed < 100; seed++) {
      const t = objectToHearsay(c, FULL_PREP, `teach2-${seed}`);
      if (!t) continue;
      expect(t.state.errors).toHaveLength(1);
      expect(t.state.log.some((e) => e.kind === 'line' && e.text === REASON.judgeErrs)).toBe(true);
      return;
    }
    throw new Error('never reached');
  });

  // The doorbell motion also covers "What she saw" here, so the player can object to it at trial.
  const LATE: CaseFile = {
    ...MINI,
    witnesses: MINI.witnesses.map((w) => (w.id === 'eye' ? { ...w, direct: w.direct.map((d) => (d.id === 'eye-saw' ? { ...d, excludedBy: 'exclude-photo' } : d)) } : w)),
  };

  function objectLate(prep: Prep): Trial {
    for (let seed = 0; seed < 100; seed++) {
      const t = new Trial(LATE, prep, `late-${seed}`);
      t.act({ type: 'themes', ids: ['dark', 'accident'] });
      for (let i = 0; i < 20 && t.prompt === 'objection'; i++) {
        if (t.state.pending?.id === 'eye-saw') {
          t.act({ type: 'object', ground: 'relevance' });
          return t;
        }
        t.act({ type: 'allow' });
      }
    }
    throw new Error('never reached');
  }
  const said = (t: Trial, text: string) => t.state.log.some((e) => e.kind === 'line' && e.text === text);

  it('keeps out evidence a motion covers when the motion was never argued and the basis is there', () => {
    const t = objectLate(FULL_PREP);
    expect(said(t, REASON.lateMotion('exclude the doorbell photo'))).toBe(true);
    expect(t.state.record).not.toContain('said:eye-saw');
  });

  it('lets it in, free, when the motion was argued and denied before trial', () => {
    const t = objectLate({ ...FULL_PREP, motion: 'exclude-photo' });
    expect(said(t, REASON.motionRuled)).toBe(true);
    expect(t.state.record).toContain('said:eye-saw');
    expect(t.state.conduct?.overruled ?? 0).toBe(0);
  });

  it('lets it in, and says so, when there was no basis', () => {
    const t = objectLate({ ...FULL_PREP, found: FULL_PREP.found.filter((f) => f !== 'ev:statement') });
    expect(said(t, REASON.noMotionBasis('exclude the doorbell photo'))).toBe(true);
    expect(t.state.record).toContain('said:eye-saw');
  });
});

describe('make-or-break and the stage standing (finding 26)', () => {
  const c = (id: string, difficulty = 2) => ({ id, title: id, difficulty });
  const PLANS: StagePlan[] = [
    { stage: 1, planned: 3, cases: [c('a'), c('b'), c('c')], secondChance: [c('s1'), c('s2')] },
    { stage: 2, planned: 1, cases: [c('d')], secondChance: [] },
  ];
  const finish = (career: Career, caseId: string, outcome: RecordEntry['outcome'], points: number): void =>
    void addToRecord(career, { caseId, title: caseId, outcome, label: '', via: 'trial', points, memento: '' });

  it('counts the stage’s points against its bar as it goes', () => {
    const career = newCareer();
    finish(career, 'a', 'win', 20);
    expect(standing(career, PLANS[0]!)).toEqual({ points: 20, max: 60, threshold: 30 });
    const s1 = progress(career, PLANS).sections.find((s) => s.kind === 'stage' && s.stage === 1);
    expect(s1?.kind === 'stage' && s1.standing).toEqual({ points: 20, max: 60, threshold: 30 });
  });

  it('names second-chance files as such', () => {
    expect(entryName({ number: 6 })).toBe('Case 6');
    expect(entryName({ number: 1, second: true })).toBe('Second-chance file 1');
    const career = newCareer();
    finish(career, 'a', 'win', 20);
    finish(career, 'b', 'win', 20);
    finish(career, 'c', 'loss', 0);
    const files = progress(career, PLANS).sections.find((s) => s.kind === 'second-chance');
    expect(files?.kind === 'second-chance' && files.entries.every((e) => e.second)).toBe(true);
  });

  // Finding 27b, "Two wins clear the late mark".
  it('clears the late mark when both second-chance files are won', () => {
    const career = newCareer();
    finish(career, 'a', 'win', 20);
    finish(career, 'b', 'win', 20);
    finish(career, 'c', 'partial', 8);
    finish(career, 's1', 'win', 20);
    finish(career, 's2', 'win', 20);
    const p = progress(career, PLANS);
    expect(p.cleared).toEqual([1]);
    expect(p.late).toEqual([]);
    expect(p.next?.id).toBe('d');
  });

  it('is still late when either second-chance file is not a win', () => {
    const career = newCareer();
    finish(career, 'a', 'win', 20);
    finish(career, 'b', 'win', 20);
    finish(career, 'c', 'partial', 8);
    finish(career, 's1', 'win', 20);
    finish(career, 's2', 'partial', 8);
    const p = progress(career, PLANS);
    expect(p.late).toEqual([1]);
    expect(p.cleared).toEqual([]);
  });

  it('has a cleared scene for every review', () => {
    const data = JSON.parse(readFileSync(new URL('../cases/career/stages.json', import.meta.url), 'utf8'));
    const ids = new Set(data.lines.map((l: { id: string }) => l.id));
    for (const path of Object.values(data.reviews) as Record<string, Record<string, string[]>>[]) {
      for (const stage of Object.values(path)) {
        expect(stage.cleared?.length).toBeGreaterThan(0);
        for (const id of stage.cleared!) expect(ids.has(id)).toBe(true);
      }
    }
  });
});

describe('withdrawing a charge pays only when it’s fair (finding 27a)', () => {
  const c = load('c1-05-bus-shelter');

  it('calls a withdrawal before any investigation unexamined, and pays a quarter', () => {
    const run = new CaseRun(c, 'r2-withdraw');
    run.begin();
    run.endInvestigation();
    expect(run.withdrawal()).toBe('unexamined');
    run.withdraw();
    expect(run.state.result).toMatchObject({ outcome: 'partial', via: 'withdrawn', withdrawal: 'unexamined', points: recordPoints(c.difficulty, 'withdrawnProvable') });
    expect(run.state.result!.points).toBeLessThan(recordPoints(c.difficulty, 'partial'));
  });

  it('pays a full partial for a fair withdrawal', () => {
    // A file investigated in full, judged by how often careful play would win it.
    const run = new CaseRun(c, 'r2-fair');
    run.begin();
    while (run.state.stage === 'investigation') {
      const next = run.availableLeads()[0];
      if (!next) break;
      run.follow(next.id);
    }
    if (run.state.stage === 'investigation') run.endInvestigation();
    const how = run.withdrawal();
    expect(how).not.toBe('unexamined');
    expect(how).toBe(run.prospect() < TUNING.withdraw.prospect ? 'fair' : 'provable');
    run.withdraw();
    expect(run.state.result!.points).toBe(how === 'fair' ? recordPoints(c.difficulty, 'partial') : recordPoints(c.difficulty, 'withdrawnProvable'));
  });

  it('asks the same question whichever theory is picked', () => {
    // Picking the weakest theory used to make a provable charge look fair to drop.
    const run = new CaseRun(load('c3-10b-the-sergeant'), 'r2-theory');
    run.begin();
    while (run.state.stage === 'investigation') {
      const next = run.availableLeads()[0];
      if (next) run.follow(next.id);
      else run.endInvestigation();
    }
    const best = run.prospect();
    const theories = run.availableTheories();
    expect(theories.length).toBeGreaterThan(1);
    for (const t of theories) {
      run.chooseTheory(t.id);
      expect(run.prospect()).toBe(best);
    }
  });

  it('leaves the mentor’s last word out after a withdrawal that wasn’t fair', () => {
    const lines = c.outcomes?.withdrawn ?? [];
    expect(lines.length).toBeGreaterThan(1);
    expect(outcomeScene(c, 'partial', 'withdrawn', false, 'fair')).toEqual(lines);
    expect(outcomeScene(c, 'partial', 'withdrawn', false, 'unexamined')).toEqual(lines.slice(0, -1));
  });
});

describe('deals read as results (finding 33)', () => {
  it('turns the offer’s command into what happened', () => {
    expect(dealLabel({ label: 'Take a plea to careless driving' })).toBe('Plea to careless driving.');
    expect(dealLabel({ label: 'Plead guilty to mischief' })).toBe('Guilty plea to mischief.');
    expect(dealLabel({ label: 'Settle for $40,000' })).toBe('Settled for $40,000.');
    expect(dealLabel({ label: 'Take a plea', result: 'Restitution paid' })).toBe('Restitution paid.');
  });

  it('never leaves a command on the record, in any case', () => {
    for (const c of allCases()) {
      if (!c.offer) continue;
      expect(dealLabel(c.offer), c.id).not.toMatch(/^(Take|Accept|Plead|Settle)\b/);
    }
  });
});

describe('the debrief lists only what the player could have seen (findings 24, 29)', () => {
  it('counts leads that never opened up instead of listing them', () => {
    const c = load('c1-06-night-clerk');
    const run = new CaseRun(c, 'r2-debrief');
    run.begin();
    run.endInvestigation();
    const d = debrief(c, run.state);
    const board = new Set(run.state.found);
    for (const l of [...d.leads, ...d.extra.leads]) expect((l.requires ?? []).every((r) => board.has(r))).toBe(true);
    expect(d.unseen).toBeGreaterThan(0);
  });
});

describe('lines that assumed things that didn’t happen (finding 31)', () => {
  const c = load('c1-06-night-clerk');
  const text = new Map(c.lines.map((l) => [l.id, l.text]));

  it('no longer has the player quote the clerk before meeting him', () => {
    expect(text.get('c1-06.lead.player.03')).not.toContain('Tomasz');
  });

  it('only lets the defence attack the knife search once the knife is in evidence', () => {
    const cross = c.witnesses.flatMap((w) => w.cross);
    for (const id of ['rey-x-drain', 'bri-x-plan']) expect(cross.find((x) => x.id === id)?.requires).toContain('exhibit:knife-ex');
  });
});

describe('the night clerk is hard but fair (follow-up to round 2)', () => {
  // Kelbo, 4 December 2026: "a touch" easier, still the make-or-break.
  // Careful prep and play should usually win; leaning on the statement taken
  // before the caution, or skipping the investigation, should usually lose.
  const c = load('c1-06-night-clerk');
  const winRate = (leads: string[], policy: 'expert' | 'average', runs = 100): number => {
    let wins = 0;
    for (let i = 0; i < runs; i++) {
      const seed = `r2-clerk-${i}`;
      const run = new CaseRun(c, seed);
      run.begin();
      for (const id of leads) run.follow(id);
      if (run.state.stage === 'investigation') run.endInvestigation();
      const theories = run.availableTheories();
      run.chooseTheory(theories[theories.length - 1]!.id);
      const motion = run.motions().find((m) => m.requires.every((r) => run.state.found.includes(r)));
      run.bringMotion(motion?.id ?? null);
      run.declineOffer();
      const t = run.startTrial();
      const rng = new Rng(`${seed}::bot`);
      for (let j = 0; j < 2000 && t.prompt !== 'done'; j++) {
        t.act(botAction(t, policy, rng));
        run.update();
      }
      if (run.state.result?.outcome === 'win') wins++;
    }
    return wins / runs;
  };

  it('usually wins on a clean file: the lineup and the phone, or the lineup and the jacket', () => {
    expect(winRate(['clerk', 'cctv', 'lineup', 'phone'], 'average')).toBeGreaterThan(0.9);
    expect(winRate(['clerk', 'cctv', 'arrest-report', 'lineup'], 'expert')).toBeGreaterThan(0.75);
    expect(winRate(['clerk', 'cctv', 'arrest-report', 'lineup'], 'average')).toBeGreaterThan(0.5);
  });

  it('usually loses when the case leans on "I tossed it"', () => {
    const trap = ['clerk', 'cctv', 'arrest-report', 'reyes-car', 'lineup'];
    expect(winRate(trap, 'expert')).toBeLessThan(0.35);
    expect(winRate(['clerk', 'arrest-report', 'reyes-car', 'phone'], 'expert')).toBeLessThan(0.2);
  });

  it('loses without an investigation', () => {
    expect(winRate([], 'expert')).toBe(0);
  });
});
