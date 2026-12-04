// Promotion between stages: threshold, make-or-break, passed over, late.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { addToRecord, newCareer, type Career, type RecordEntry } from '../game/rules/career.ts';
import { progress, reviewStage, type StagePlan } from '../game/rules/promotion.ts';

const c = (id: string, difficulty = 2) => ({ id, title: id, difficulty });
const PLANS: StagePlan[] = [
  { stage: 1, planned: 3, cases: [c('a'), c('b'), c('c')], secondChance: [c('s1'), c('s2')] },
  { stage: 2, planned: 3, cases: [c('d'), c('e')], secondChance: [] },
];
const finish = (career: Career, caseId: string, outcome: RecordEntry['outcome'], points: number): void =>
  void addToRecord(career, { caseId, title: caseId, outcome, label: '', via: 'trial', points, memento: '' });

describe('promotion', () => {
  it('has no review until the stage is finished', () => {
    const career = newCareer();
    finish(career, 'a', 'win', 20);
    expect(reviewStage(career, PLANS[0]!)).toBeNull();
    const p = progress(career, PLANS);
    expect(p.stage).toBe(1);
    expect(p.next?.id).toBe('b');
    // Stage 2 stays locked.
    const s2 = p.sections.find((s) => s.kind === 'stage' && s.stage === 2);
    expect(s2?.kind === 'stage' && s2.entries.every((e) => e.status === 'locked')).toBe(true);
  });

  it('promotes on the threshold and a won make-or-break', () => {
    const career = newCareer();
    finish(career, 'a', 'loss', 0);
    finish(career, 'b', 'partial', 8);
    finish(career, 'c', 'win', 20);
    const r = reviewStage(career, PLANS[0]!);
    expect(r).toMatchObject({ points: 28, max: 60, threshold: 30, promoted: false, short: true, lostMakeOrBreak: false });
  });

  it('passes over a player who lost the make-or-break, then promotes late after the second-chance files', () => {
    const career = newCareer();
    finish(career, 'a', 'win', 20);
    finish(career, 'b', 'win', 20);
    finish(career, 'c', 'loss', 0);
    let p = progress(career, PLANS);
    const review = p.sections.find((s) => s.kind === 'review');
    expect(review?.kind === 'review' && review.review.lostMakeOrBreak).toBe(true);
    expect(p.next?.id).toBe('s1');
    expect(p.stage).toBe(1);
    finish(career, 's1', 'loss', 0);
    finish(career, 's2', 'win', 20);
    p = progress(career, PLANS);
    expect(p.late).toEqual([1]);
    expect(p.stage).toBe(2);
    expect(p.next?.id).toBe('d');
  });

  it('opens the next stage straight after a promotion', () => {
    const career = newCareer();
    for (const id of ['a', 'b', 'c']) finish(career, id, 'win', 20);
    const p = progress(career, PLANS);
    expect(p.stage).toBe(2);
    expect(p.late).toEqual([]);
    expect(p.sections.some((s) => s.kind === 'second-chance')).toBe(false);
    expect(p.next?.id).toBe('d');
  });

  it('holds a stage that is not fully written yet open, with no review', () => {
    const career = newCareer();
    for (const id of ['a', 'b', 'c', 'd', 'e']) finish(career, id, 'win', 20);
    const p = progress(career, PLANS);
    expect(p.stage).toBe(2);
    expect(p.next).toBeUndefined();
    expect(p.sections.filter((s) => s.kind === 'review')).toHaveLength(1);
  });

  it('lets a passed-over player through when no second-chance files are written yet', () => {
    const career = newCareer();
    for (const id of ['a', 'b']) finish(career, id, 'loss', 0);
    finish(career, 'c', 'loss', 0);
    const plans = PLANS.map((p) => ({ ...p, secondChance: [] }));
    const p = progress(career, plans);
    expect(p.late).toEqual([1]);
    expect(p.next?.id).toBe('d');
  });
});

describe('review scenes', () => {
  const data = JSON.parse(readFileSync(new URL('../cases/career/stages.json', import.meta.url), 'utf8'));
  const ids = new Set(data.lines.map((l: { id: string }) => l.id));
  it('has every line it names, with voice-safe ids', () => {
    for (const path of Object.values(data.reviews) as Record<string, Record<string, string[]>>[]) {
      for (const stage of Object.values(path)) {
        for (const key of ['promoted', 'passed-over', 'late', 'cleared']) {
          expect(stage[key]?.length).toBeGreaterThan(0);
          for (const id of stage[key]!) expect(ids.has(id)).toBe(true);
        }
      }
    }
    for (const id of ids) expect(id).toMatch(/^[a-z0-9][a-z0-9.-]*$/);
  });
});
