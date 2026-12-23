// The voice pipeline: every line the game can say has an id with a voice
// file name, recorded timings match their script, and case 1's whole cast
// has a voice (or a shortlist) in cases/voices.json.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { playTrial } from '../game/rules/bots.ts';
import { expand } from '../game/rules/shared.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';
import { caseVoiceLines, lineIdOf, PLAYER_PRESETS, voiceFile, voiceKey, voiceTexts } from '../game/voice/lines.ts';
import { baseKeyOf, planCase, takeKeys, takesFor } from '../game/voice/plan.ts';
import { extraLines } from '../game/voice/extras.ts';

const DIR = new URL('../cases/', import.meta.url).pathname;
// Every case folder in cases/, and in each pack of extra files in packs/<pack>/.
const PACKS = new URL('../packs/', import.meta.url).pathname;
const caseDirs = [
  DIR,
  ...(existsSync(PACKS) ? readdirSync(PACKS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => join(PACKS, d.name)) : []),
].flatMap((dir) => readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'case.json'))).map((d) => join(dir, d.name)));
const cases = caseDirs
  .map((d) => ({ name: d }))
  .flatMap((d) => expand(JSON.parse(readFileSync(join(d.name, 'case.json'), 'utf8')) as CaseFile | SharedCaseFile));

describe('voice lines', () => {
  it('names player files per preset and maps them back', () => {
    expect(voiceKey('d1-01.cross.player.01', 'player', 'player', 'p2')).toBe('d1-01.cross.player.01.p2');
    expect(voiceKey('d1-01.cross.becker.01', 'becker', 'player')).toBe('d1-01.cross.becker.01');
    expect(lineIdOf('d1-01.cross.player.01.p2')).toBe('d1-01.cross.player.01');
    expect(lineIdOf('stock.okafor.sustained')).toBe('stock.okafor.sustained');
  });

  for (const c of cases) {
    it(`${c.id} (${c.path}): every spoken trial line has a voice line`, () => {
      const known = new Map(caseVoiceLines(c).map((l) => [l.id, l.text]));
      const found = [...new Set([...c.investigation.start, ...c.investigation.leads.flatMap((l) => [`lead:${l.id}`, ...l.reveals])])];
      for (const policy of ['expert', 'random'] as const) {
        for (let i = 0; i < 5; i++) {
          const theory = c.theories.find((t) => (t.requires ?? []).every((r) => found.includes(r)))!;
          const t = playTrial(c, { found, theory: theory.id, granted: [] }, `voice-${i}`, policy);
          for (const e of t.state.log) {
            if (e.kind !== 'line' || !e.lineId) continue;
            expect(known.get(e.lineId), e.lineId).toBe(e.text);
          }
        }
      }
    });
  }

  it('matches every timed line in public/voice to its script', () => {
    const timings = JSON.parse(readFileSync('public/voice/timings.json', 'utf8')) as {
      lines: Record<string, { text: string; words: { word: string; start: number; end: number }[] }>;
    };
    const texts = voiceTexts(cases);
    // The career, bench and office extras live outside the cases.
    for (const l of extraLines(cases)) if (!texts.has(l.key)) texts.set(l.key, { text: l.text, speaker: l.speaker });
    for (const [key, line] of Object.entries(timings.lines)) {
      expect(texts.get(baseKeyOf(key))?.text, key).toBe(line.text);
      expect(line.words.map((w) => w.word).join(' ')).toBe(line.text);
      for (const w of line.words) expect(w.end).toBeGreaterThanOrEqual(w.start);
    }
  });

  it('gives a line recorded again a new file name', () => {
    expect(voiceFile('c2-03.outcome.crake.04')).toBe('c2-03.outcome.crake.04');
    expect(voiceFile('c2-03.outcome.crake.04', 1)).toBe('c2-03.outcome.crake.04');
    expect(voiceFile('c2-03.outcome.crake.04', 2)).toBe('c2-03.outcome.crake.04.r2');
  });

  it('names library takes and maps them back', () => {
    expect(takeKeys('stock.okafor.sustained', 3)).toEqual(['stock.okafor.sustained', 'stock.okafor.sustained.t2', 'stock.okafor.sustained.t3']);
    expect(baseKeyOf('stock.okafor.sustained.t3')).toBe('stock.okafor.sustained');
    expect(baseKeyOf('d1-01.cross.crake.02')).toBe('d1-01.cross.crake.02');
  });

  for (const c of cases) {
    it(`${c.id}: plans key moments for the cast, never for the silent player`, () => {
      const plan = planCase(c);
      const key = plan.filter((l) => l.plan === 'key');
      // Big beats only (what visitors say in the office is on top): the briefing, the breaks and the verdict at least.
      expect(key.length).toBeGreaterThanOrEqual(10);
      expect(key.length).toBeLessThanOrEqual(35);
      expect(key.some((l) => l.scene === 'outcome')).toBe(true);
      // A witness breaking; in an appeal with no witnesses, the bench's questions.
      expect(key.some((l) => l.scene === (c.witnesses.length ? 'broken' : 'question'))).toBe(true);
      for (const l of plan) {
        if (l.speaker === c.counsel.player) expect(l.plan, l.id).toBe('player');
        if (l.plan === 'library') expect(takesFor(l.plan)).toBe(3);
      }
    });
  }

  it('casts a voice for every line the plan records', () => {
    const voices = JSON.parse(readFileSync('cases/voices.json', 'utf8')) as {
      characters: Record<string, { voice_id?: string }>;
    };
    for (const c of cases) {
      for (const l of planCase(c)) {
        if (takesFor(l.plan) > 0) expect(voices.characters[l.speaker]?.voice_id, `${c.id} ${l.speaker}`).toBeTruthy();
      }
    }
  });

  it("gives case 1's whole cast a voice or a shortlist", () => {
    const voices = JSON.parse(readFileSync('cases/voices.json', 'utf8')) as {
      characters: Record<string, { voice_id?: string; shortlist?: { voice_id: string }[] }>;
    };
    const c = cases.find((x) => x.id === 'd1-01-porch-light')!;
    const speakers = new Set(caseVoiceLines(c).map((l) => l.speaker));
    for (const s of speakers) {
      const who = s === c.counsel.player ? PLAYER_PRESETS.map((p) => `player.${p}`) : [s];
      for (const w of who) {
        const ch = voices.characters[w];
        expect(ch?.voice_id ?? ch?.shortlist?.[0]?.voice_id, w).toBeTruthy();
      }
    }
  });
});
