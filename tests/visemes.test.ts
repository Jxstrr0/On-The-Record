import { describe, expect, it } from 'vitest';
import { visemeTrack } from '../game/render/visemes.ts';

describe('visemeTrack', () => {
  it('gives longer lines more time, and pauses at full stops', () => {
    const short = visemeTrack('No way.');
    const long = visemeTrack("Drivers don't leave their phones. It's how they get paid.");
    expect(long.duration).toBeGreaterThan(short.duration * 3);
  });

  it('closes the lips for p, b and m', () => {
    const track = visemeTrack('Mm.');
    const peak = Math.max(...[0.06, 0.08, 0.1, 0.12].map((t) => track.at(t)?.PP ?? 0));
    expect(peak).toBeGreaterThan(0.5);
  });

  it('reads digits as words', () => {
    expect(visemeTrack('11:38').duration).toBeGreaterThan(visemeTrack('ok').duration);
  });

  it('ends after the line', () => {
    const track = visemeTrack('Not to the metre, no.');
    expect(track.at(track.duration + 0.01)).toBeNull();
    expect(track.at(0.3)).not.toBeNull();
  });

  it('keeps every weight between 0 and 1', () => {
    const track = visemeTrack('The Swiftbite jacket. Red, with the logo.');
    for (let t = 0; t < track.duration; t += 0.01) {
      for (const v of Object.values(track.at(t) ?? {})) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('visemeTrack with recorded timings', () => {
  const words = [
    { word: 'Get', start: 0, end: 0.2 },
    { word: 'paid.', start: 1.0, end: 1.4 },
  ];

  it('lasts as long as the recording', () => {
    expect(visemeTrack('Get paid.', words).duration).toBeCloseTo(1.55, 5);
  });

  it('puts each word where the voice says it', () => {
    const track = visemeTrack('Get paid.', words);
    // "paid" opens on p: lips closed near the start of the word, not before.
    expect(track.at(1.03)?.PP ?? 0).toBeGreaterThan(0.5);
    expect(track.at(0.6)?.PP ?? 0).toBe(0);
    // In the gap between words the mouth rests.
    expect(Object.values(track.at(0.6) ?? {}).every((v) => v === 0)).toBe(true);
  });

  it('matches every timed line in public/voice to its case text', async () => {
    const { readFileSync, readdirSync } = await import('node:fs');
    const timings = JSON.parse(readFileSync('public/voice/timings.json', 'utf8')) as {
      lines: Record<string, { text: string; words: { word: string; start: number; end: number }[] }>;
    };
    const texts = new Map<string, string>();
    for (const dir of readdirSync('cases', { withFileTypes: true })) {
      if (!dir.isDirectory()) continue;
      let raw: string;
      try {
        raw = readFileSync(`cases/${dir.name}/case.json`, 'utf8');
      } catch {
        continue;
      }
      JSON.stringify(JSON.parse(raw), (k, v: unknown) => {
        if (v && typeof v === 'object' && 'id' in v && 'text' in v) {
          const line = v as { id: unknown; text: unknown };
          if (typeof line.id === 'string' && typeof line.text === 'string') texts.set(line.id, line.text);
        }
        return v;
      });
    }
    for (const [id, line] of Object.entries(timings.lines)) {
      expect(texts.get(id), id).toBe(line.text);
      expect(line.words.map((w) => w.word).join(' ')).toBe(line.text);
      for (const w of line.words) expect(w.end).toBeGreaterThanOrEqual(w.start);
    }
  });
});
