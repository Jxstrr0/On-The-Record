// The voice pipeline: every line the game can say has an id with a voice
// file name, recorded timings match their script, and case 1's whole cast
// has a voice (or a shortlist) in cases/voices.json.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { playTrial } from '../game/rules/bots.ts';
import { expand } from '../game/rules/shared.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';
import { caseVoiceLines, lineIdOf, PLAYER_PRESETS, voiceKey, voiceTexts } from '../game/voice/lines.ts';

const DIR = new URL('../cases/', import.meta.url).pathname;
const cases = readdirSync(DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(DIR, d.name, 'case.json')))
  .flatMap((d) => expand(JSON.parse(readFileSync(join(DIR, d.name, 'case.json'), 'utf8')) as CaseFile | SharedCaseFile));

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
    for (const [key, line] of Object.entries(timings.lines)) {
      expect(texts.get(key)?.text, key).toBe(line.text);
      expect(line.words.map((w) => w.word).join(' ')).toBe(line.text);
      for (const w of line.words) expect(w.end).toBeGreaterThanOrEqual(w.start);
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
