import { describe, expect, it } from 'vitest';
import { courtRoom, courtSeats, jurySeats, robedCourt } from '../game/ui/court-stage.ts';
import { readdirSync } from 'node:fs';
import type { CaseFile } from '../game/rules/types.ts';
import d1 from '../cases/d1-01-porch-light/case.json';
import c1 from '../cases/c1-01-bike-rack/case.json';
import d304 from '../cases/d3-04a-back-lane/case.json';

const everyone = (c: CaseFile) => new Set([...c.cast.map((m) => m.id), 'player_a', 'player_b', 'clerk', 'sheriff']);

describe('courtSeats', () => {
  it('seats case 1 with the player at the defence table and the Crown opposite', () => {
    const c = d1 as unknown as CaseFile;
    const seats = courtSeats(c, everyone(c), 'player_a');
    const at = (id: string) => seats.find((s) => s.castId === id);
    expect(at(c.judge.id)?.mark).toBe('judge');
    expect(at('player')).toEqual({ castId: 'player', person: 'player_a', mark: 'defence' });
    expect(at(c.counsel.opponent)?.mark).toBe('crown');
    expect(at('dupuis')?.mark).toBe('accused');
    for (const w of c.witnesses) expect(at(w.id)?.mark).toBe(w.id === 'dupuis' ? 'accused' : 'witness');
  });

  it('puts a Crown-path player at the Crown table', () => {
    const c = c1 as unknown as CaseFile;
    const seats = courtSeats(c, everyone(c), 'player_b');
    expect(seats.find((s) => s.castId === 'player')).toEqual({ castId: 'player', person: 'player_b', mark: 'crown' });
    expect(seats.find((s) => s.castId === c.counsel.opponent)?.mark).toBe('defence');
  });

  it('leaves out anyone without a 3D model', () => {
    const c = d1 as unknown as CaseFile;
    const seats = courtSeats(c, new Set([c.judge.id]), 'player_a');
    expect(seats.map((s) => s.castId)).toEqual([c.judge.id]);
  });

  it("hears a King's Bench jury trial in King's Bench, with all twelve in the box by bloc", () => {
    const c = d304 as unknown as CaseFile;
    expect(courtRoom(c)).toBe('kingsbench');
    expect(courtRoom(d1 as unknown as CaseFile)).toBe('provincial');
    const blocs = jurySeats(c);
    expect([...blocs.values()].flat()).toHaveLength(12);
    expect(blocs.get(c.jury!.blocs[0]!.id)).toEqual(['_juror1', '_juror2', '_juror3']);
    const people = new Set([...everyone(c), ...Array.from({ length: 12 }, (_, i) => `juror${String(i + 1).padStart(2, '0')}`)]);
    const jurors = courtSeats(c, people, 'player_a').filter((s) => s.mark.startsWith('juror'));
    expect(jurors).toHaveLength(12);
    expect(jurors[11]).toEqual({ castId: '_juror12', person: 'juror12', mark: 'juror12' });
  });

  it('seats every juror in a 3D person the cast has built', async () => {
    const cast = (await import('../art/people/cast.json')).default as { people: { id: string }[] };
    const ids = new Set(cast.people.map((p) => p.id));
    for (let i = 1; i <= 12; i++) expect(ids.has(`juror${String(i).padStart(2, '0')}`)).toBe(true);
  });

  it("robes King's Bench and not the Provincial Court", () => {
    expect(robedCourt('kingsbench')).toBe(true);
    expect(robedCourt('provincial')).toBe(false);
  });

  it("gives every King's Bench judge and counsel a 3D person with a gown", async () => {
    const cast = (await import('../art/people/cast.json')).default as { people: { id: string; robe?: boolean }[] };
    const robed = new Set(cast.people.filter((p) => p.robe).map((p) => p.id));
    const kb = readdirSync('cases').filter((d) => d.startsWith('d3-') || d.startsWith('c3-'));
    expect(kb.length).toBeGreaterThan(0);
    for (const dir of kb) {
      const c = (await import(`../cases/${dir}/case.json`)).default as unknown as CaseFile;
      if (courtRoom(c) !== 'kingsbench') continue;
      expect(robed.has(c.judge.id), `${dir} judge ${c.judge.id}`).toBe(true);
      const opponent = c.counsel.opponent;
      expect(robed.has(opponent), `${dir} counsel ${opponent}`).toBe(true);
    }
    expect(robed.has('player_a') && robed.has('player_b')).toBe(true);
  });
});
