import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dressed, visitorIn, type Casting } from '../game/casting.ts';
import { moodFor, nextGaze, type Gaze } from '../game/render/visitor.ts';
import { expand } from '../game/rules/shared.ts';
import type { CaseFile, Emotion, SharedCaseFile } from '../game/rules/types.ts';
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
  // every file in cases/ (a shared one gives a file per chair)
  const files = readdirSync('cases')
    .filter((d) => existsSync(`cases/${d}/case.json`))
    .flatMap((d) => expand(json<CaseFile | SharedCaseFile>(`cases/${d}/case.json`)));
  const scenes = files.flatMap((f) => [f.intake, ...f.investigation.leads].filter((s) => s.inOffice).map((s) => ({ f, ids: s.lines ?? [] })));

  it('has a 3D body, and its light phone copy, for everyone who comes in', () => {
    expect(scenes.length).toBeGreaterThan(4);
    for (const { f, ids } of scenes) {
      const who = visitorIn(f, ids);
      expect(who, `${f.id}: ${ids[0]}`).toBeTruthy();
      const { person } = dressed(who!, people, casting);
      expect(people.has(person), `${f.id}: ${who}`).toBe(true);
      expect(existsSync(`public/proof/people/${person}_small.glb`), person).toBe(true);
    }
  });

  it('brings in one person at a time', () => {
    for (const { f, ids } of scenes) {
      const talkers = new Set(ids.map((id) => f.lines.find((l) => l.id === id)!.speaker).filter((s) => s !== f.counsel.player));
      expect(talkers.size, `${f.id}: ${ids[0]}`).toBe(1);
    }
  });

  it('sits everyone in stages 1 and 2 at the intake, but for the two make-or-break files a pair hands over', () => {
    expect(files.filter((f) => f.stage <= 2 && !f.intake.inOffice).map((f) => f.id)).toEqual(['c2-10-bodycam', 'd2-10-the-cabinet']);
  });

  it('has the chair and its three cameras in the stage 1 and 2 offices', () => {
    for (const room of ['office1', 'office1c', 'office2', 'office2c']) {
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
