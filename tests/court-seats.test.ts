import { describe, expect, it } from 'vitest';
import { courtSeats } from '../game/ui/court-stage.ts';
import type { CaseFile } from '../game/rules/types.ts';
import d1 from '../cases/d1-01-porch-light/case.json';
import c1 from '../cases/c1-01-bike-rack/case.json';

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
});
