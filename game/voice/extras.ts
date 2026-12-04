// The voice lines that live outside the cases (docs/VOICE.md, "Career, bench
// and office extras"; Kelbo approved recording them on 4 December 2026):
//   - the career's moments: stage reviews and endings (cases/career/stages.json,
//     endings.json), and the hiring lines (firm.json);
//   - the bench's own world (cases/career/bench-voice.json): the clerks, the
//     counsel at the player's old table, counsel's asks at a step-in moment,
//     the appeal court's answer and the justices' votes;
//   - office chatter (cases/career/office-chatter.json).
// Pure: no page, no audio. The recording tool (tools/voice-extras.ts) and the
// game both read from here, so a key the game plays is always a key that was
// recorded.

import stages from '../../cases/career/stages.json' with { type: 'json' };
import endings from '../../cases/career/endings.json' with { type: 'json' };
import firm from '../../cases/career/firm.json' with { type: 'json' };
import bench from '../../cases/career/bench-voice.json' with { type: 'json' };
import chatter from '../../cases/career/office-chatter.json' with { type: 'json' };
import type { CaseFile, Party } from '../rules/types.ts';

export interface ExtraLine {
  /** The file key (name without .mp3); extra takes add .t2 and .t3. */
  key: string;
  /** A cast id in cases/voices.json. */
  speaker: string;
  text: string;
  emotion?: string;
  /** How many takes are recorded. */
  takes: number;
  /** Which group it belongs to, for the recording jobs. */
  group: 'career' | 'firm' | 'bench' | 'calls' | 'chatter';
}

/** The side a table speaks for, as the bench counsel's voice: Crown (or plaintiff), or defence. */
export type BenchSide = 'crown' | 'defence';
export const benchSide = (p: Party): BenchSide => (p === 'claim' ? 'crown' : 'defence');

type Clerk = { speaker: string; lines: Record<string, string> };
const CLERKS = bench.clerks as Record<string, Clerk>;

/** The clerk of a court ('provincial', 'kings-bench', 'appeal'), and the key of one of their lines. */
export function clerkKey(court: string, line: string): string | null {
  const c = CLERKS[court];
  return c && line in c.lines ? `stock.${c.speaker}.${line}` : null;
}

/** The bench counsel's key for a stock line the player's table says (an objection, resting, a call). */
export function benchCounselKey(side: BenchSide, stockKey: string): string {
  return `bench.${side}.${stockKey}`;
}

/** A counsel's ask at a step-in moment: 'recess', 'recess2' (a second one), 'moveOn' (after a warning). */
export function askKey(speaker: string, ask: 'recess' | 'recess2' | 'moveOn', side?: BenchSide): string {
  return side ? `bench.${side}.${ask}` : `stock.${speaker}.bench.${ask}`;
}

export const ASK_TEXT = bench.asks as Record<'recess' | 'recess2' | 'moveOn', string>;
export const APPEAL_SPEAKER = bench.appeal.speaker;
export const APPEAL_TEXT = bench.appeal.lines as Record<'dismissed' | 'harmless' | 'allowed', string>;
export const appealKey = (result: keyof typeof APPEAL_TEXT): string => `stock.${APPEAL_SPEAKER}.appeal.${result}`;
export const VOTE_TEXT = bench.votes.lines as Record<'dismiss' | 'allow' | 'agree' | 'dissent', string>;
export const voteKey = (justice: string, vote: keyof typeof VOTE_TEXT): string => `stock.${justice}.vote.${vote}`;

export interface ChatterLine {
  key: string;
  speaker: string;
  text: string;
}
type ChatterSpeaker = { at: string[]; lines: Record<string, string> };
const CHATTER = chatter.speakers as Record<string, ChatterSpeaker>;

/** The overheard lines for one place ('office-defence-2', 'junior', 'staff'), for the given speakers if named. */
export function chatterFor(at: string, speakers?: string[]): ChatterLine[] {
  const out: ChatterLine[] = [];
  for (const [speaker, s] of Object.entries(CHATTER)) {
    if (!s.at.includes(at) || (speakers && !speakers.includes(speaker))) continue;
    for (const [key, text] of Object.entries(s.lines)) out.push({ key, speaker, text });
  }
  return out;
}

/** "Det. Cst." and friends, read out in full, as a clerk or counsel says them aloud. */
export function spoken(name: string): string {
  return name
    .replace(/\bDet\. Cst\./g, 'Detective Constable')
    .replace(/\bDet\. Sgt\./g, 'Detective Sergeant')
    .replace(/\bCst\./g, 'Constable')
    .replace(/\bSgt\./g, 'Sergeant')
    .replace(/\bInsp\./g, 'Inspector');
}

/**
 * Every extra voice file. The calls need the cases (one per witness the
 * player's table calls, by side); without them the list leaves calls out.
 */
export function extraLines(cases: CaseFile[] = []): ExtraLine[] {
  const out: ExtraLine[] = [];
  const add = (group: ExtraLine['group'], key: string, speaker: string, text: string, takes: number, emotion?: string) =>
    out.push({ key, speaker, text, takes, group, ...(emotion ? { emotion } : {}) });

  type Said = { id: string; speaker: string; text: string; emotion?: string };
  const castId = (name: string): string => SPEAKER_IDS[name] ?? name;
  for (const l of [...(stages.lines as Said[]), ...(endings.lines as Said[])]) add('career', l.id, castId(l.speaker), l.text, 3, l.emotion);
  for (const l of firm.lines as Said[]) add('firm', l.id, l.speaker, l.text, 3, l.emotion);

  for (const c of Object.values(CLERKS)) for (const [line, text] of Object.entries(c.lines)) add('bench', `stock.${c.speaker}.${line}`, c.speaker, text, 3);
  for (const [side, c] of Object.entries(bench.counsel) as [BenchSide, { speaker: string; rest: Record<string, string> }][]) {
    for (const [k, text] of Object.entries(bench.counselLines)) add('bench', benchCounselKey(side, k), c.speaker, text, 3);
    for (const [who, text] of Object.entries(c.rest)) add('bench', benchCounselKey(side, `rest.${who}`), c.speaker, text, 3);
    for (const [ask, text] of Object.entries(ASK_TEXT)) add('bench', askKey(c.speaker, ask as keyof typeof ASK_TEXT, side), c.speaker, text, 3);
  }
  for (const who of bench.askedBy) for (const [ask, text] of Object.entries(ASK_TEXT)) add('bench', askKey(who, ask as keyof typeof ASK_TEXT), who, text, 3);
  for (const [r, text] of Object.entries(APPEAL_TEXT)) add('bench', appealKey(r as keyof typeof APPEAL_TEXT), APPEAL_SPEAKER, text, 3);
  for (const j of bench.votes.justices) for (const [v, text] of Object.entries(VOTE_TEXT)) add('bench', voteKey(j, v as keyof typeof VOTE_TEXT), j, text, 3);

  const calls = new Map<string, ExtraLine>();
  for (const c of cases) {
    const side = benchSide(c.playerParty);
    const speaker = (bench.counsel as Record<BenchSide, { speaker: string }>)[side].speaker;
    for (const w of c.witnesses.filter((x) => x.calledBy === c.playerParty)) {
      const key = benchCounselKey(side, `call.${w.id}`);
      const name = c.cast.find((m) => m.id === w.id)?.name ?? w.id;
      // The same witness can be written "Det. Cst." in one case and in full in another: said aloud, both are the same.
      if (!calls.has(key)) calls.set(key, { key, speaker, text: `I call ${spoken(name)}.`, takes: 1, group: 'calls' });
    }
  }
  out.push(...calls.values());

  for (const [speaker, s] of Object.entries(CHATTER)) for (const [key, text] of Object.entries(s.lines)) add('chatter', key, speaker, text, 1);
  return out;
}

/** The career files name speakers in full ("Celeste Amadi"); the cast list uses ids. */
const SPEAKER_IDS: Record<string, string> = {
  'Celeste Amadi': 'amadi',
  'Hugh Ostrander': 'ostrander',
  'Fiona Crake': 'crake',
  'Margot Vance': 'vance',
  'Darnell Penhallow': 'darnell',
  'Jordan Reyes': 'reyes',
};

/** The text sent to the voice: the line with its emotion as an audio tag, the way the case lines are sent. */
export function sentText(l: { text: string; emotion?: string }): string {
  return l.emotion && l.emotion !== 'neutral' ? `[${l.emotion}] ${l.text}` : l.text;
}

/** Every file key of a line: the line, then its extra takes. */
export function extraKeys(l: ExtraLine): string[] {
  return Array.from({ length: l.takes }, (_, i) => (i === 0 ? l.key : `${l.key}.t${i + 1}`));
}

/**
 * What each other justice says as the court's vote is read out: a dissenter
 * says so, one who votes with the presiding justice (`chair`) agrees, and
 * one who doesn't says which way they'd go. Keys only for the justices with
 * recorded votes (VOTE justices); the presiding justice speaks first.
 */
export function voteKeys(votes: Record<string, 'allow' | 'dismiss'>, chair: string, dissent: string | null): string[] {
  const justices = new Set(bench.votes.justices);
  const out: string[] = [];
  for (const [j, v] of Object.entries(votes)) {
    if (j === chair || !justices.has(j)) continue;
    out.push(voteKey(j, j === dissent ? 'dissent' : v === votes[chair] ? 'agree' : v));
  }
  return out;
}

/** The appeal court's answer on a trial judgment: allowed; dismissed with an error that didn't matter; or dismissed outright. */
export function appealResult(appeal: { allowed: boolean; grounds: { strength: string }[] }): keyof typeof APPEAL_TEXT {
  if (appeal.allowed) return 'allowed';
  return appeal.grounds.some((g) => g.strength !== 'none') ? 'harmless' : 'dismissed';
}
