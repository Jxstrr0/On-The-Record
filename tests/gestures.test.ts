// Hand gestures in time with a line (game/render/gestures.ts): the plan
// follows what's said, lands on the word that matters, never overlaps
// itself, and is the same every time the line is said.
import { describe, expect, it } from 'vitest';
import { envelope, planGestures, type Gesture } from '../game/render/gestures.ts';
import { wordTimes } from '../game/render/visemes.ts';

const plan = (text: string) => planGestures(text, wordTimes(text));

describe('wordTimes', () => {
  it('guesses when each word is said, in order, keeping the punctuation', () => {
    const words = wordTimes('No, counsel. Sit down.');
    expect(words.map((w) => w.word)).toEqual(['No,', 'counsel.', 'Sit', 'down.']);
    for (let i = 1; i < words.length; i++) expect(words[i]!.start).toBeGreaterThanOrEqual(words[i - 1]!.end);
  });

  it('uses recorded timings when there are some', () => {
    const rec = [{ word: 'Yes', start: 0.1, end: 0.4 }];
    expect(wordTimes('Yes.', rec)).toBe(rec);
  });
});

describe('planGestures', () => {
  it('is the same every time a line is said', () => {
    const line = 'You told the police you were by the door. Is that right, or were you somewhere else?';
    expect(plan(line)).toEqual(plan(line));
  });

  it('sweeps a flat hand on the "no" of a phrase', () => {
    // try a few lines: about one phrase in four goes by with no gesture
    const lines = [
      'No, counsel, I will not allow that question in front of this jury.',
      'She never once said she saw the man leave through the back door.',
      'I did not see anything at all that night from where I was standing.',
      'He didn’t go back inside the building after the fire alarm sounded.',
    ];
    const cuts = lines.flatMap((l) => plan(l).filter((g) => g.kind === 'cut').map((g) => ({ g, words: wordTimes(l) })));
    expect(cuts.length).toBeGreaterThan(0);
    for (const { g, words } of cuts) {
      const at = words.find((w) => w.start === g.stroke);
      expect(at?.word.toLowerCase().replace(/[^a-z’']/g, '')).toMatch(/^(no|not|never|didn['’]t)$/);
    }
  });

  it('never starts a gesture before the last one is done, and keeps each in order', () => {
    const lines = [
      'The Crown says the accused was in the lane at nine. You heard the clerk. You saw the footage. That is not a coincidence.',
      'I was at home. My brother was there, and my neighbour saw my car in the driveway all evening.',
      'Members of the jury, the question is simple: are you sure? If you are not sure, you must acquit.',
    ];
    for (const l of lines) {
      const gs: Gesture[] = plan(l);
      for (const g of gs) {
        expect(g.start).toBeLessThan(g.stroke);
        expect(g.stroke).toBeLessThan(g.end);
        expect(g.size).toBeGreaterThanOrEqual(0.8);
        expect(g.size).toBeLessThanOrEqual(1.2);
      }
      for (let i = 1; i < gs.length; i++) expect(gs[i]!.start, l).toBeGreaterThanOrEqual(gs[i - 1]!.end);
    }
  });

  it('leaves a short line alone', () => {
    expect(plan('Yes.')).toEqual([]);
    expect(plan('Objection.')).toEqual([]);
  });
});

describe('envelope', () => {
  const g: Gesture = { kind: 'open', hand: 'both', start: 1, stroke: 1.4, end: 3, size: 1 };
  it('rises to the stroke, holds, and falls back by the end', () => {
    expect(envelope(g, 0.5)).toBe(0);
    expect(envelope(g, 1.2)).toBeGreaterThan(0);
    expect(envelope(g, 1.2)).toBeLessThan(1);
    expect(envelope(g, 2)).toBe(1);
    expect(envelope(g, 2.8)).toBeLessThan(1);
    expect(envelope(g, 3)).toBe(0);
  });

  it('peaks a beat on its word', () => {
    const beat: Gesture = { kind: 'beat', hand: 'right', start: 1, stroke: 1.2, end: 1.55, size: 1 };
    expect(envelope(beat, 1.2)).toBeCloseTo(1, 5);
    expect(envelope(beat, 1.1)).toBeLessThan(1);
    expect(envelope(beat, 1.4)).toBeLessThan(1);
  });
});
