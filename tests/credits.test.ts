// The in-game credits come from CREDITS.md (game/ui/credits-data.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseCredits } from '../game/ui/credits-data.ts';

const md = readFileSync(new URL('../CREDITS.md', import.meta.url), 'utf8');

describe('credits', () => {
  const sections = parseCredits(md);

  it('has a section for every table in CREDITS.md', () => {
    const titles = sections.map((s) => s.title);
    for (const t of ['Fonts', 'Studio', '3D, textures, audio', 'Voice', 'Code']) expect(titles).toContain(t);
  });

  it('credits every font, model and library with its licence', () => {
    const rows = sections.flatMap((s) => s.rows);
    expect(rows.find((r) => r.name === 'Space Grotesk')).toMatchObject({ by: 'Florian Karsten' });
    expect(rows.find((r) => r.name === 'three.js')).toMatchObject({ licence: 'MIT' });
    expect(rows.some((r) => r.name.includes('Rocketbox') || r.by?.includes('Rocketbox'))).toBe(true);
  });

  it('never shows a visitor a file path', () => {
    for (const r of sections.flatMap((s) => s.rows)) expect(`${r.name} ${r.by ?? ''}`).not.toMatch(/\b(public|art|game)\/\S+\//);
  });

  it('folds the voice log into one row per voice, with its count', () => {
    const voice = sections.find((s) => s.title === 'Voice')!;
    const names = voice.rows.map((r) => r.name);
    expect(new Set(names).size).toBe(names.length);
    const logged = md.split('\n').filter((l) => /^\| [a-z0-9-]+\.[^|]*\| ElevenLabs/.test(l)).length;
    const counted = voice.rows.reduce((n, r) => n + Number(/(\d+) line/.exec(r.by ?? '')?.[1] ?? 0), 0);
    expect(counted).toBe(logged);
  });

  it('reads a small table and drops Markdown marks', () => {
    const out = parseCredits('## Things\n\nIntro.\n\n| Asset | Author | Licence |\n| --- | --- | --- |\n| `a.glb` | **Me** | CC0 |\n');
    expect(out).toEqual([{ title: 'Things', rows: [{ name: 'a.glb', by: 'Me', licence: 'CC0' }] }]);
  });
});
