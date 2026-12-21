import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dressed, visitorIn, type Casting } from '../game/casting.ts';
import { moodFor, nextGaze, type Gaze } from '../game/render/visitor.ts';
import type { CaseFile, Emotion } from '../game/rules/types.ts';
import { visitorLine } from '../game/ui/guest.ts';
import porch from '../cases/d1-01-porch-light/case.json';

// Someone in the visitor's chair by your desk (game/render/visitor.ts), for the
// scenes a case marks "inOffice".
const c = porch as unknown as CaseFile;
const json = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8')) as T;
const people = new Set(json<{ people: { id: string }[] }>('public/proof/people/cast.json').people.map((p) => p.id));
const casting = json<Casting>('public/proof/people/casting.json');
const tyler = c.investigation.leads.find((l) => l.id === 'meet-tyler')!.lines!;

describe('office visitors', () => {
  it('has a 3D body, and its light phone copy, for everyone who comes in', () => {
    const scenes = [c.intake.lines!, ...c.investigation.leads.filter((l) => l.inOffice).map((l) => l.lines!)];
    expect(scenes.length).toBe(4);
    for (const ids of scenes) {
      const who = visitorIn(c, ids);
      expect(who).toBeTruthy();
      const { person } = dressed(who!, people, casting);
      expect(people.has(person), who!).toBe(true);
      expect(existsSync(`public/proof/people/${person}_small.glb`), person).toBe(true);
    }
  });

  it('has the chair and its three cameras in both stage 1 offices', () => {
    for (const room of ['office1', 'office1c']) {
      const m = json<{ visitor?: { seated: boolean }; cameras: { name: string }[] }>(`public/proof/court/${room}.json`);
      expect(m.visitor?.seated, room).toBe(true);
      const names = m.cameras.map((x) => x.name);
      for (const n of ['visitor_close', 'visitor_close2', 'visitor_wide']) expect(names, room).toContain(n);
    }
  });

  it('shows the feeling of the coming answer while you ask', () => {
    const ask = visitorLine(c, tyler, 1, 'dupuis')!;
    expect(ask.mine).toBe(false);
    expect(ask.emotion).toBe('worried');
    expect(visitorLine(c, tyler, 0, 'dupuis')).toMatchObject({ mine: true, tell: true });
    expect(visitorLine(c, tyler, tyler.length - 1, 'dupuis')).toMatchObject({ mine: true, last: true });
    expect(visitorLine(c, tyler, 99, 'dupuis')).toBeNull();
  });

  it('keeps more eye contact when angry than when worried or upset', () => {
    const share = (e: Emotion) => {
      let now: Gaze = 'you';
      let you = 0;
      for (let i = 0; i < 400; i++) {
        now = nextGaze(moodFor(e), now, ((i * 37) % 400) / 400);
        if (now === 'you') you++;
      }
      return you / 400;
    };
    expect(share('angry')).toBeGreaterThan(share('worried'));
    expect(share('worried')).toBeGreaterThan(share('upset'));
    expect(moodFor('angry').lean).toBeGreaterThan(moodFor('worried').lean);
  });

  it('never looks at the same place away from you twice in a row', () => {
    for (const from of ['away', 'down'] as const) for (let r = 0; r < 1; r += 0.05) expect(nextGaze(moodFor('worried'), from, r)).not.toBe(from);
  });
});
