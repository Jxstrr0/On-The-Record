// A granted motion can let evidence in ("granted:<motion>"), not only keep it
// out: R. v. Sandvik's similar-fact motion is what puts Hilda Varga on the stand.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CaseRun } from '../game/rules/caserun.ts';
import type { CaseFile } from '../game/rules/types.ts';
import { validateCase } from '../game/rules/validate.ts';

const c = JSON.parse(readFileSync('cases/c2-03-new-name/case.json', 'utf8')) as CaseFile;

function toTrial(withMotion: boolean) {
  const run = new CaseRun(c, 'rulings', undefined, { ids: ['past:c1-03-deposit', 'past:c1-03-deposit:win'], patience: 0, rivalWins: 0 });
  run.begin();
  for (const l of ['customers', 'scripts']) run.follow(l);
  run.endInvestigation();
  run.chooseTheory('the-script');
  run.bringMotion(withMotion ? 'similar-fact' : null);
  run.declineOffer();
  return run;
}

describe('rulings that let evidence in', () => {
  it('calls the similar-fact witness only once the motion is granted', () => {
    const granted = toTrial(true);
    const denied = toTrial(false);
    // Judge errors are seeded; this seed doesn't wrongly deny the motion.
    expect(granted.state.granted).toContain('similar-fact');
    expect(granted.startTrial().callable('claim').map((w) => w.id)).toContain('varga');
    expect(denied.startTrial().callable('claim').map((w) => w.id)).not.toContain('varga');
  });

  it('plays a remembered scene that names the ruling only when it was granted', () => {
    const line = (run: CaseRun): boolean => run.startTrial().state.log.some((e) => e.kind === 'line' && e.lineId?.startsWith('c2-03.recall.varga'));
    expect(line(toTrial(true))).toBe(true);
    expect(line(toTrial(false))).toBe(false);
  });

  it('lets later scenes name a ruling, but not the intake', () => {
    expect(validateCase(c).errors).toEqual([]);
    const bad = structuredClone(c);
    bad.recall = [{ at: 'intake', requires: ['past:c1-03-deposit', 'granted:similar-fact'], lines: c.recall![0]!.lines }];
    expect(validateCase(bad).errors.join(' ')).toMatch(/granted:similar-fact/);
  });
});
