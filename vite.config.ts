// Vite builds the game into dist/, which the deploy workflow publishes.
// base './' keeps every link relative, so the build works at any address.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vitest/config';
import { metaOf } from './game/rules/meta.ts';
import type { CaseFile, SharedCaseFile } from './game/rules/types.ts';

// The four-number version players see lives in VERSION (see CLAUDE.md).
const version = readFileSync(new URL('./VERSION', import.meta.url), 'utf8').trim();
const ROOT = new URL('./', import.meta.url).pathname;

/**
 * The case cards (game/rules/meta.ts): the few facts the menus need about
 * every case, made from the case files here so the game's first download
 * doesn't carry every case's script. game/cases.ts imports them as
 * `virtual:otr-case-cards` and loads a full case only when it is opened.
 */
function caseCards(): Plugin {
  const ID = 'virtual:otr-case-cards';
  const folders = (dir: string): string[] => (existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : []);
  return {
    name: 'otr-case-cards',
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    load(id) {
      if (id !== `\0${ID}`) return undefined;
      // The same folders as the glob in game/cases.ts: cases/*/ and packs/*/*/.
      const dirs = [...folders('cases').map((n) => `cases/${n}`), ...folders('packs').flatMap((p) => folders(`packs/${p}`).map((n) => `packs/${p}/${n}`))];
      const cards = dirs
        .filter((d) => existsSync(join(ROOT, d, 'case.json')))
        .map((d) => {
          const path = join(ROOT, d, 'case.json');
          this.addWatchFile(path);
          return { file: `../${d}/case.json`, meta: metaOf(JSON.parse(readFileSync(path, 'utf8')) as CaseFile | SharedCaseFile) };
        });
      return `export default ${JSON.stringify(cards)};`;
    },
  };
}

/**
 * The voice list, split for the game's download (game/voice/timings.ts).
 * public/voice/timings.json (about 5 MB) stays the source the voice tools
 * write; the build adds voice/recorded.json (the recorded keys, and the
 * revision of any line recorded again) and
 * voice/words/<group>.json (one group's word timings: the part of the key
 * before the first dot, such as a case id or "stock").
 */
function voiceSplit(): Plugin {
  return {
    name: 'otr-voice-split',
    apply: 'build',
    generateBundle() {
      const file = join(ROOT, 'public/voice/timings.json');
      if (!existsSync(file)) return;
      const t = JSON.parse(readFileSync(file, 'utf8')) as { lines: Record<string, { words: unknown; rev?: number }> };
      // Lines recorded more than once are served under a new file name (voiceFile).
      const revs: Record<string, number> = {};
      const groups = new Map<string, Record<string, unknown>>();
      for (const [key, line] of Object.entries(t.lines)) {
        const g = key.split('.')[0] ?? key;
        if (!/^[A-Za-z0-9_-]+$/.test(g)) throw new Error(`Voice key "${key}" makes an unsafe file name`);
        if (!groups.has(g)) groups.set(g, {});
        groups.get(g)![key] = line.words;
        if (line.rev) revs[key] = line.rev;
      }
      this.emitFile({ type: 'asset', fileName: 'voice/recorded.json', source: JSON.stringify({ keys: Object.keys(t.lines), revs }) });
      for (const [g, words] of groups) this.emitFile({ type: 'asset', fileName: `voice/words/${g}.json`, source: JSON.stringify(words) });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [caseCards(), voiceSplit()],
  define: {
    __GAME_VERSION__: JSON.stringify(version),
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
