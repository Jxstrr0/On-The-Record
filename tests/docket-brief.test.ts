// The front page of a case file on the docket's folder (game/ui/docket.ts).
import { describe, expect, it } from 'vitest';
import { briefOf } from '../game/ui/docket.ts';
import { CATALOG } from '../game/cases.ts';

describe('docket folder brief', () => {
  it('names the judge, the other side and the prep for every case', () => {
    for (const path of ['defence', 'crown'] as const) {
      for (const c of CATALOG.all(path)) {
        const b = briefOf(c);
        expect(b.charge, c.id).toBe(c.intake.charge);
        expect(b.prepDays, c.id).toBe(c.intake.prepDays);
        // Names come from the cast, never a raw id.
        expect(c.cast.some((m) => m.name === b.judge), `${c.id} judge`).toBe(true);
        expect(c.cast.some((m) => m.name === b.other.name), `${c.id} other side`).toBe(true);
      }
    }
  });

  it('labels the other side by who the player is', () => {
    const c = CATALOG.all('defence').find((x) => x.kind === 'criminal' && x.playerParty === 'defence');
    const k = CATALOG.all('crown').find((x) => x.kind === 'criminal' && x.playerParty === 'claim');
    const civil = CATALOG.all('defence').find((x) => x.kind === 'civil');
    expect(c && briefOf(c).other.label).toBe('Crown');
    expect(k && briefOf(k).other.label).toBe('Defence');
    expect(civil && briefOf(civil).other.label).toMatch(/lawyer$/);
  });
});
