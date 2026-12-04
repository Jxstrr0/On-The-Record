// Player experience suggestion 4: the buttons say what they do, and everyone's
// role shows. The words behind it, checked here; the screens are in play.ts.
import { describe, expect, it } from 'vitest';
import { roleOf } from '../game/ui/roles.ts';
import { pressChance } from '../game/rules/trial.ts';
import type { CaseFile } from '../game/rules/types.ts';
import c1 from '../cases/c1-01-bike-rack/case.json';
import { readdirSync, existsSync, readFileSync } from 'node:fs';

describe("everyone's role", () => {
  const c = c1 as unknown as CaseFile;
  it('shows a cast member’s written role with a capital first letter', () => {
    expect(roleOf(c, 'bergeron')).toBe('Provincial Court judge');
    expect(roleOf(c, 'pruden')).toBe('The accused, 26, car wash attendant');
  });
  it('shows no role for the player or for someone not in the cast', () => {
    expect(roleOf(c, 'player')).toBe('');
    expect(roleOf(c, 'nobody')).toBe('');
  });
  it('every case gives every cast member a role, and every issue its plain question', () => {
    for (const dir of readdirSync('cases')) {
      const path = `cases/${dir}/case.json`;
      if (!existsSync(path)) continue;
      const file = JSON.parse(readFileSync(path, 'utf8')) as { cast?: { id: string; role?: string }[]; issues?: { id: string; question?: string }[] };
      for (const m of file.cast ?? []) expect(m.role?.trim(), `${dir}: ${m.id}`).toBeTruthy();
      for (const i of file.issues ?? []) expect(i.question?.trim(), `${dir}: issue ${i.id}`).toBeTruthy();
    }
  });
});

describe('the odds on a press', () => {
  it('rises from the base chance on a calm witness to certain once they break', async () => {
    const { pressWords } = await import('../game/ui/play.ts');
    expect(pressChance({ composure: 100, broken: false })).toBeCloseTo(0.6);
    expect(pressChance({ composure: 0, broken: false })).toBeCloseTo(0.95);
    expect(pressChance({ composure: 40, broken: true })).toBe(1);
    expect(pressWords(0.6)).toBe('Fair chance to land (about 6 in 10)');
    expect(pressWords(0.79)).toBe('Good chance to land (about 8 in 10)');
    expect(pressWords(0.95)).toBe('Very likely to land (about 9 in 10)');
    expect(pressWords(1)).toBe("Sure to land: they've broken");
  });
});
