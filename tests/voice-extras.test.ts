// The career, bench and office extras (game/voice/extras.ts): every line has
// a cast voice, keys follow the file naming, and what the game asks for at
// a moment (a clerk's line, an ask, a vote, the appeal's answer, who can be
// overheard) maps to a line that exists.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  appealKey,
  appealResult,
  askKey,
  benchCounselKey,
  chatterFor,
  clerkKey,
  extraKeys,
  extraLines,
  sentText,
  spoken,
  voteKeys,
} from '../game/voice/extras.ts';

const voices = JSON.parse(readFileSync('cases/voices.json', 'utf8')) as { characters: Record<string, { status?: string; voice_id?: string; shortlist?: { voice_id: string }[] }> };
const lines = extraLines();
const keys = new Set(lines.map((l) => l.key));

describe('voice extras', () => {
  it('gives every line a cast voice and a unique key', () => {
    expect(keys.size).toBe(lines.length);
    for (const l of lines) {
      const who = voices.characters[l.speaker];
      expect(who?.voice_id ?? who?.shortlist?.[0]?.voice_id, `${l.key} (${l.speaker})`).toBeTruthy();
    }
  });

  it('names takes like the library: the key, then .t2 and .t3', () => {
    const l = lines.find((x) => x.takes === 3)!;
    expect(extraKeys(l)).toEqual([l.key, `${l.key}.t2`, `${l.key}.t3`]);
    expect(sentText({ text: 'Two more files.', emotion: 'stern' })).toBe('[stern] Two more files.');
    expect(sentText({ text: 'Signed.', emotion: 'neutral' })).toBe('Signed.');
  });

  it('has a clerk for every court, and only King’s Bench calls the jury', () => {
    for (const court of ['provincial', 'kings-bench', 'appeal']) {
      for (const line of ['open', 'seated', 'adjourn']) expect(keys.has(clerkKey(court, line) ?? ''), `${court} ${line}`).toBe(true);
    }
    expect(clerkKey('kings-bench', 'jury')).toBe('stock.clerk.kingsbench.jury');
    expect(clerkKey('provincial', 'jury')).toBeNull();
    expect(clerkKey('appeal', 'recess')).toBeNull();
  });

  it('voices the player’s old table on the bench, by side', () => {
    expect(keys.has(benchCounselKey('crown', 'object.hearsay'))).toBe(true);
    expect(keys.has(benchCounselKey('defence', 'rest.defendant'))).toBe(true);
    expect(keys.has(askKey('bench.crown', 'recess', 'crown'))).toBe(true);
    expect(keys.has(askKey('feist', 'moveOn'))).toBe(true);
  });

  it('reads out the other justices’ votes', () => {
    expect(voteKeys({ player: 'allow', holmgren: 'allow', kalsi: 'dismiss' }, 'player', 'kalsi')).toEqual(['stock.holmgren.vote.agree', 'stock.kalsi.vote.dissent']);
    expect(voteKeys({ player: 'dismiss', ivanova: 'allow', kalsi: 'allow' }, 'player', null)).toEqual(['stock.ivanova.vote.allow', 'stock.kalsi.vote.allow']);
    // Justices without recorded votes say nothing.
    expect(voteKeys({ player: 'allow', someone: 'allow' }, 'player', null)).toEqual([]);
    for (const k of voteKeys({ player: 'allow', holmgren: 'dismiss', kalsi: 'allow', ivanova: 'dismiss' }, 'player', null)) expect(keys.has(k), k).toBe(true);
  });

  it('answers an appeal on the player’s judgment', () => {
    expect(appealResult({ allowed: true, grounds: [{ strength: 'decisive' }] })).toBe('allowed');
    expect(appealResult({ allowed: false, grounds: [{ strength: 'slight' }, { strength: 'none' }] })).toBe('harmless');
    expect(appealResult({ allowed: false, grounds: [{ strength: 'none' }] })).toBe('dismissed');
    for (const r of ['allowed', 'harmless', 'dismissed'] as const) expect(keys.has(appealKey(r))).toBe(true);
  });

  it('overhears the right people in each office', () => {
    const speakers = (at: string, who?: string[]) => [...new Set(chatterFor(at, who).map((l) => l.speaker))].sort();
    expect(speakers('office-defence-1')).toEqual(['amadi', 'ostrander']);
    expect(speakers('office-crown-3')).toEqual(['crake', 'duquette', 'vance']);
    expect(speakers('junior', ['kwan'])).toEqual(['kwan']);
    expect(speakers('staff', ['abara', 'halasz'])).toEqual(['abara', 'halasz']);
    for (const l of chatterFor('staff')) expect(keys.has(l.key)).toBe(true);
  });

  it('reads police ranks out in full for a call', () => {
    expect(spoken('Det. Sgt. Hask')).toBe('Detective Sergeant Hask');
    expect(spoken('Cst. Reyes')).toBe('Constable Reyes');
  });
});
