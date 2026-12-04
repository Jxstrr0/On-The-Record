// Job files for the voice lines outside the cases (game/voice/extras.ts):
// the career's moments, the hiring lines, the bench's lines, the bench
// counsel's calls and the office chatter.
//   node tools/voice-extras.ts [--out ../longlight-assets/voice-jobs] [--group career,firm]
// Writes one job per group (extras-<group>.json, one entry per file, a line
// with three takes is three entries) for the Voice recorder workflow in
// Jxstrr0/longlight-assets, leaving out files already in
// public/voice/timings.json, and prints the files and a credit estimate.
// Nothing here spends credits: the recorder does, and only by hand.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { benchable } from '../game/rules/bench.ts';
import { expand } from '../game/rules/shared.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';
import { extraKeys, extraLines, sentText, type ExtraLine } from '../game/voice/extras.ts';

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const out = arg('--out');
const only = arg('--group')?.split(',');

const DIR = 'cases';
const cases: CaseFile[] = readdirSync(DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(DIR, d.name, 'case.json')))
  .map((d) => expand(JSON.parse(readFileSync(join(DIR, d.name, 'case.json'), 'utf8')) as CaseFile | SharedCaseFile)[0] as CaseFile)
  .filter((c) => benchable(c));
const voices = JSON.parse(readFileSync('cases/voices.json', 'utf8')) as { characters: Record<string, { voice_id?: string }> };
const timed = new Set(Object.keys((JSON.parse(readFileSync('public/voice/timings.json', 'utf8')) as { lines: Record<string, unknown> }).lines));

const jobs = new Map<string, { key: string; voice_id: string; text: string }[]>();
let missing = 0;
for (const l of extraLines(cases) as ExtraLine[]) {
  if (only && !only.includes(l.group)) continue;
  const voice = voices.characters[l.speaker]?.voice_id;
  if (!voice) {
    console.log(`No voice cast for ${l.speaker} (${l.key})`);
    missing++;
    continue;
  }
  for (const key of extraKeys(l)) {
    if (timed.has(key)) continue;
    const list = jobs.get(l.group) ?? [];
    list.push({ key, voice_id: voice, text: sentText(l) });
    jobs.set(l.group, list);
  }
}

// First takes first, then second takes, then thirds: two takes of one line
// recorded at the same moment are refused by ElevenLabs as already running.
const takeOf = (key: string): number => Number(/\.t(\d)$/.exec(key)?.[1] ?? 1);
for (const list of jobs.values()) list.sort((a, b) => takeOf(a.key) - takeOf(b.key));

let total = 0;
for (const [group, list] of jobs) {
  const chars = list.reduce((a, x) => a + x.text.length, 0);
  const credits = Math.round(chars * 1.016) + list.length;
  total += credits;
  console.log(`${group}: ${list.length} files, ${chars} characters, about ${credits} credits`);
  if (out) writeFileSync(join(out, `extras-${group}.json`), JSON.stringify(list, null, 1) + '\n');
}
console.log(`Total about ${total} credits${missing ? `; ${missing} lines have no voice` : ''}.`);
if (missing) process.exitCode = 1;
