// Bring recorded lines into the game after a generation run.
//   node tools/voice-import.ts <results.json> [--assets ../longlight-assets] [--audio <dir>]
// results.json is a list of what each picked take came back with:
//   [{ "key": "d1-01.cross.becker.01", "voice": "Nana Margaret", "model": "eleven_v4", "duration": 3.1,
//      "words": [{ "word": "Not", "start": 0, "end": 0.2 }, ...] }, ...]
// (the connector returns word start/end times with each finished take).
// A key can also be one of the career, bench and office extras (game/voice/extras.ts).
//
// For each line it checks the key is a real voiced line, drops audio tags
// such as [worried] from the words, checks the words spell the line's text,
// and writes the entry into public/voice/timings.json. With --audio and
// --assets it also copies <audio dir>/<key>.mp3 into the asset repo's
// files/ontherecord/voice/, ready for a pull request there. A key that is
// already timed is a re-recording: it gets `rev` and a new file name
// (`<key>.r2.mp3`, voiceFile in game/voice/lines.ts). It prints a
// CREDITS.md row per line. Nothing here spends credits.
import { copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { expand } from '../game/rules/shared.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';
import { voiceFile, voiceTexts } from '../game/voice/lines.ts';
import { extraLines } from '../game/voice/extras.ts';
import { baseKeyOf } from '../game/voice/plan.ts';

interface Word {
  word: string;
  start: number;
  end: number;
}
interface Result {
  key: string;
  voice: string;
  duration: number;
  words: Word[];
  model?: string;
  credits?: number;
}

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const file = process.argv[2];
if (!file || file.startsWith('--')) {
  console.log('Usage: node tools/voice-import.ts <results.json> [--assets ../longlight-assets] [--audio <dir>]');
  process.exit(1);
}

/** Letters and digits only, for comparing what was said with the script. */
export function plain(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

const cases = readdirSync('cases', { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(`cases/${d.name}/case.json`))
  .flatMap((d) => expand(JSON.parse(readFileSync(`cases/${d.name}/case.json`, 'utf8')) as CaseFile | SharedCaseFile));
const texts = voiceTexts(cases);
// The career, bench and office extras (game/voice/extras.ts) live outside the cases.
for (const l of extraLines(cases)) if (!texts.has(l.key)) texts.set(l.key, { text: l.text, speaker: l.speaker });
const results = JSON.parse(readFileSync(file, 'utf8')) as Result[];
const timingsPath = 'public/voice/timings.json';
const timings = JSON.parse(readFileSync(timingsPath, 'utf8')) as { about: string; lines: Record<string, unknown> };
const assets = arg('--assets');
const audio = arg('--audio');
const now = new Date();
const today = `${now.getDate()} ${now.toLocaleString('en-CA', { month: 'long' })} ${now.getFullYear()}`;

let bad = 0;
for (const r of results) {
  // A library take (`<key>.t2`) has the same text as its line.
  const line = texts.get(baseKeyOf(r.key));
  if (!line) {
    console.error(`${r.key}: not a voiced line in any case`);
    bad++;
    continue;
  }
  // Audio tags come back as words on some models; they aren't spoken.
  const words = r.words.filter((w) => !/^\[.*\]$/.test(w.word.trim())).map((w) => ({
    word: w.word.trim(),
    start: Math.round(w.start * 1000) / 1000,
    end: Math.round(w.end * 1000) / 1000,
  }));
  // The words must spell the script, one per space-separated word. Then
  // they take the script's exact spelling and punctuation, so the game can
  // match them to the line's text.
  const tokens = line.text.split(' ');
  if (tokens.length !== words.length || words.some((w, i) => plain(w.word) !== plain(tokens[i] ?? ''))) {
    console.error(`${r.key}: the words don't match the script.\n  script: ${line.text}\n  heard:  ${words.map((w) => w.word).join(' ')}`);
    bad++;
    continue;
  }
  words.forEach((w, i) => (w.word = tokens[i] ?? w.word));
  // A line recorded again (its key is already timed) gets the next revision,
  // and its file a new name, so browsers holding the old take fetch the new one.
  const before = timings.lines[r.key] as { rev?: number } | undefined;
  const rev = before ? (before.rev ?? 1) + 1 : undefined;
  timings.lines[r.key] = { voice: r.voice, text: line.text, duration: Math.round(r.duration * 100) / 100, words, ...(rev ? { rev } : {}) };
  if (audio && assets) copyFileSync(`${audio}/${r.key}.mp3`, `${assets}/files/ontherecord/voice/${voiceFile(r.key, rev)}.mp3`);
  console.log(`| ${voiceFile(r.key, rev)} (${line.speaker}) | ElevenLabs voice "${r.voice}"${r.model ? `, ${r.model}` : ''} | ${today}${r.credits ? `, ${r.credits} credits` : ''} | |`);
}

// Keep the file in a stable order, one recording per line: small diffs, and under the repo's 5 MB limit.
timings.lines = Object.fromEntries(Object.entries(timings.lines).sort(([a], [b]) => a.localeCompare(b)));
const entries = Object.entries(timings.lines).map(([key, t]) => `    ${JSON.stringify(key)}: ${JSON.stringify(t)}`);
writeFileSync(timingsPath, `{\n  "about": ${JSON.stringify(timings.about)},\n  "lines": {\n${entries.join(',\n')}\n  }\n}\n`);
console.log(`\n${results.length - bad} imported, ${bad} refused.`);
if (bad) process.exit(1);
