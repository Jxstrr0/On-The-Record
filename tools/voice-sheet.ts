// Script sheet for a case's voice lines, plus a credit estimate.
//   node tools/voice-sheet.ts <case id>      e.g. d1-01-porch-light
// Writes cases/<id>/voice-sheet.csv: one row per audio file (a player line
// is two files, one per voice; a library line one per take), with the exact
// text sent to ElevenLabs, the voice from cases/voices.json, the plan from
// game/voice/plan.ts (key, library, bark, text, player) and what's already
// recorded (public/voice/timings.json). Prints totals by character: every
// file, and what the plan still has to make.
//
// The estimate uses the rate measured on 3 December 2026 with the
// connector's estimate_only: about 1.016 credits per character plus about 1
// per line, the same on eleven_v4, eleven_multilingual_v2 and flash. The
// real quote is taken on the exact batch before anything is generated.
import { readFileSync, writeFileSync } from 'node:fs';
import type { CaseFile, Emotion, SharedCaseFile } from '../game/rules/types.ts';
import { PLAYER_PRESETS, voiceKey } from '../game/voice/lines.ts';
import { planCase, takeKeys, takesFor, type PlanOverrides } from '../game/voice/plan.ts';
import { expand } from '../game/rules/shared.ts';

const PER_CHAR = 1.016;
const PER_LINE = 1.1;

interface Shortlisted {
  voice: string;
  voice_id: string;
}
interface Character {
  name: string;
  status: 'shortlist' | 'cast' | 'designed';
  voice?: string;
  voice_id?: string;
  shortlist?: Shortlisted[];
}
interface Voices {
  model: string;
  takes: number;
  characters: Record<string, Character>;
}

/** The audio tag for a line's emotion (eleven_v4 reads tags; older models would speak them). */
const TAG: Record<Emotion, string> = {
  neutral: '',
  stern: '[stern]',
  worried: '[worried]',
  smug: '[smug]',
  angry: '[angry]',
  upset: '[upset]',
};

export function estimateCredits(chars: number, lines = 1): number {
  return Math.ceil(chars * PER_CHAR + lines * PER_LINE);
}

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const id = process.argv[2];
if (!id) {
  console.log('Usage: node tools/voice-sheet.ts <case id>');
  process.exit(1);
}
// A shared second-chance file is played from both chairs: the sheet covers
// both, and a line both chairs hear is listed once.
const chairs = expand(JSON.parse(readFileSync(`cases/${id}/case.json`, 'utf8')) as CaseFile | SharedCaseFile);
const c = chairs[0]!;
const voices = JSON.parse(readFileSync('cases/voices.json', 'utf8')) as Voices;
const timed = new Set(
  Object.keys((JSON.parse(readFileSync('public/voice/timings.json', 'utf8')) as { lines: Record<string, unknown> }).lines),
);

const overrides = JSON.parse(readFileSync('cases/voice-plan.json', 'utf8')) as PlanOverrides;

const header = ['line_id', 'game', 'scene', 'character', 'voice', 'voice_id', 'text', 'prompt', 'model', 'plan', 'file_name', 'chars', 'est_credits', 'status'];
const rows: (string | number)[][] = [];
const byCharacter = new Map<string, { files: number; chars: number; credits: number; todo: number }>();

const listed = new Set<string>();
for (const chair of chairs) {
const playerId = chair.counsel.player;
for (const line of planCase(chair, overrides)) {
  // A player line is one file per preset; a library line one per take; the
  // rest one file. Lines the plan leaves as text still get a row (so the
  // sheet shows the whole script) but count nothing to make.
  const files =
    line.speaker === playerId
      ? PLAYER_PRESETS.map((p) => ({ key: voiceKey(line.id, line.speaker, playerId, p), who: `player.${p}` }))
      : takeKeys(line.id, Math.max(1, takesFor(line.plan))).map((key) => ({ key, who: line.speaker }));
  for (const { key, who } of files) {
    if (listed.has(key)) continue;
    listed.add(key);
    const ch = voices.characters[who];
    const pick = ch?.voice_id ? { voice: ch.voice ?? '', voice_id: ch.voice_id } : ch?.shortlist?.[0];
    // A case may use an emotion the table doesn't know yet ("happy"): pass it
    // through as its own tag rather than printing "undefined".
    const tag = line.emotion ? (TAG[line.emotion] ?? `[${line.emotion}]`) : '';
    const prompt = tag ? `${tag} ${line.text}` : line.text;
    const credits = estimateCredits(prompt.length);
    const done = timed.has(key);
    const planned = takesFor(line.plan) > 0;
    const status = done ? 'generated' : !planned ? line.plan : ch?.status === 'shortlist' ? 'draft' : ch ? 'cast' : 'no voice';
    rows.push([key, 'OTR', line.scene, ch?.name ?? line.speaker, pick?.voice ?? '', pick?.voice_id ?? '', line.text, prompt, voices.model, line.plan, `${key}.mp3`, prompt.length, credits, status]);
    const t = byCharacter.get(who) ?? { files: 0, chars: 0, credits: 0, todo: 0 };
    t.files++;
    t.chars += prompt.length;
    t.credits += credits;
    if (!done && planned) t.todo += credits;
    byCharacter.set(who, t);
  }
}
}

writeFileSync(`cases/${id}/voice-sheet.csv`, [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\n') + '\n');

let files = 0;
let chars = 0;
let credits = 0;
let todo = 0;
console.log(`${c.title} (${id}): voice sheet written to cases/${id}/voice-sheet.csv`);
console.log(`Model ${voices.model}. "still to make" follows the voice plan (game/voice/plan.ts).\n`);
console.log('character        files   chars  credits  still to make');
for (const [who, t] of [...byCharacter].sort((a, b) => b[1].credits - a[1].credits)) {
  console.log(`${who.padEnd(16)} ${String(t.files).padStart(5)} ${String(t.chars).padStart(7)} ${String(t.credits).padStart(8)} ${String(t.todo).padStart(14)}`);
  files += t.files;
  chars += t.chars;
  credits += t.credits;
  todo += t.todo;
}
console.log(`${'total'.padEnd(16)} ${String(files).padStart(5)} ${String(chars).padStart(7)} ${String(credits).padStart(8)} ${String(todo).padStart(14)}`);
