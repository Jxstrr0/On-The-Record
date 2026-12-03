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
