// The Longlight Passport stamp (game/ui/passport.ts): headline numbers only.
import { describe, expect, it } from 'vitest';
import { newCareer, type Career } from '../game/rules/career.ts';
import { careerStamp } from '../game/ui/passport.ts';

describe('passport stamp', () => {
  it('waits for the first verdict', () => {
    expect(careerStamp(newCareer())).toBeNull();
  });

  it('counts the record and nothing personal', () => {
    const c: Career = { ...newCareer('crown'), stage: 2, firm: { name: 'Typed By The Player LLP', seed: 'secret-seed' } };
    c.record.push(
      { caseId: 'c1-01', title: 'R. v. Dupuis', outcome: 'win', label: 'Guilty', via: 'trial', points: 12, memento: '' },
      { caseId: 'c1-02', title: 'R. v. Two', outcome: 'loss', label: 'Not guilty', via: 'trial', points: 0, memento: '' },
    );
    const s = careerStamp(c)!;
    expect(s.game).toBe('ontherecord');
    expect(s.headline).toBe('Crown career, stage 2');
    expect(Object.fromEntries(s.stats.map((x) => [x.id, x.value]))).toEqual({ cases: 2, wins: 1, partials: 0, losses: 1, points: 12, stage: 2 });
    const text = JSON.stringify(s);
    expect(text).not.toMatch(/Typed By The Player|secret-seed|Dupuis/);
  });
});
