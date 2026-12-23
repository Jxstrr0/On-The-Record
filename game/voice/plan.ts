// Which lines get recorded. Kelbo chose "key moments only" on 3 December
// 2026: the player is silent, everyone else speaks on a case's big beats,
// and the rest of the script stays as text. Pure: no page, no audio.
//
// Three kinds of recording:
// - "library": stock courtroom lines that recurring judges and counsel say
//   in every case (objections, rulings, "Nothing further"). Recorded once per
//   speaker, in LIBRARY_TAKES takes, so repeats don't sound canned. Take 1 is
//   `<key>.mp3`, the others `<key>.t2.mp3`, `<key>.t3.mp3`.
// - "key": a case's big beats, one take: the briefing, the first lead
//   interview, the judge's pretrial ruling, the first line of the other
//   side's opening and closing, each witness breaking, and the verdict. In
//   the Court of Appeal, where there are usually no witnesses to break, the
//   justices' questions from the bench and the dissent take that place.
//   So does everything a visitor says in the office (`inOffice` leads): they
//   sit across the desk, so moving lips with no voice stand out.
// - "bark": short case-specific stock lines (calling a witness, resting, a
//   witness refusing to say more), one take. Cheap, and heard often.
// Anything else is "text": shown on screen, not recorded.
//
// The player is silent ("player"), but their lines stay on the script sheet
// and their voices stay cast, so they can be recorded later as a drop-in.
//
// cases/voice-plan.json can add or drop lines for one case, by line ID, for
// when the rule above picks the wrong beat.

import type { CaseFile } from '../rules/types.ts';
import { caseVoiceLines, type VoiceLine } from './lines.ts';

export type Plan = 'library' | 'key' | 'bark' | 'text' | 'player';

/** Takes recorded for each library line. */
export const LIBRARY_TAKES = 3;

/** Every non-player line in these scenes is a key moment. */
const ALL_OF: ReadonlySet<string> = new Set(['intake', 'motion', 'broken', 'question', 'dissent', 'outcome']);
/** Only the first non-player line in these scenes is. */
const FIRST_OF: ReadonlySet<string> = new Set(['lead', 'opening', 'closing']);

/** Stock keys that don't depend on the case: the shared library. */
const LIBRARY_KEYS = /^stock\.[^.]+\.(object\.[a-z]+|noFurther|sustained|overruled|recess|cutOff)$/;

export interface PlanOverrides {
  cases: Record<string, { add?: string[]; drop?: string[] }>;
}

export interface PlannedLine extends VoiceLine {
  plan: Plan;
}

/** Every voice line of a case with what's recorded for it. */
export function planCase(c: CaseFile, overrides?: PlanOverrides): PlannedLine[] {
  const player = c.counsel.player;
  const add = new Set(overrides?.cases[c.id]?.add ?? []);
  const drop = new Set(overrides?.cases[c.id]?.drop ?? []);
  const visits = new Set(c.investigation.leads.filter((l) => l.inOffice).flatMap((l) => l.lines ?? []));
  const firstSeen = new Set<string>();
  return caseVoiceLines(c).map((l) => {
    let plan: Plan;
    if (l.speaker === player) plan = 'player';
    else if (l.scene === 'stock') plan = LIBRARY_KEYS.test(l.id) ? 'library' : 'bark';
    else if (ALL_OF.has(l.scene) || visits.has(l.id)) plan = 'key';
    else if (FIRST_OF.has(l.scene) && !firstSeen.has(l.scene)) plan = 'key';
    else plan = 'text';
    if (FIRST_OF.has(l.scene) && l.speaker !== player) firstSeen.add(l.scene);
    if (plan === 'text' && add.has(l.id)) plan = 'key';
    if ((plan === 'key' || plan === 'bark') && drop.has(l.id)) plan = 'text';
    return { ...l, plan };
  });
}

/** How many takes a planned line gets (0: not recorded). */
export function takesFor(plan: Plan): number {
  return plan === 'library' ? LIBRARY_TAKES : plan === 'key' || plan === 'bark' ? 1 : 0;
}

/** File keys for each take of a line: `<key>`, `<key>.t2`, `<key>.t3`. */
export function takeKeys(key: string, takes: number): string[] {
  return Array.from({ length: takes }, (_, i) => (i === 0 ? key : `${key}.t${i + 1}`));
}

/** A take's file key back to the line's key. */
export function baseKeyOf(key: string): string {
  return key.replace(/\.t[2-9]$/, '');
}
