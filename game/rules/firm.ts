// The firm, light (stage 3): pick your files, mentor a junior.
// docs/HANDOFF.md section 5, "Firm"; docs/TRIAL-RULES.md "The firm".
// Pure: no storage, no DOM, no clock, no Math.random.
//
// - Every stage 3 slot offers two files (Kelbo, 3 December 2026). The player
//   takes one; a colleague takes the other and resolves it by skill. The
//   colleague's result is worked out from the career's firm seed, so it never
//   changes, and it never counts toward the player's record.
// - Stages 1 and 2 offer two files in their middle slots too (Kelbo, 4
//   December 2026), so a replay sees new cases. The file the player passes
//   goes to an early colleague (`FirmData.early`: Ruiz, the fellow articling
//   student, or Achterberg down the hall). A career saved before a slot
//   became a pair already played one of its files: that file counts as its
//   pick (`picked`).
// - At the start of stage 3 the player picks one junior to mentor. The junior
//   sits second chair and brings one perk to every case from then on.
//
// Everything is worked out from the career every time, like the docket, so
// nothing here needs a save migration.

import type { Career, CareerPath } from './career.ts';
import { stream } from './rng.ts';
import { TUNING } from './tuning.ts';
import type { Perk } from './types.ts';
import type { Outcome } from './verdict.ts';
import type { PracticeData } from './practice.ts';

export interface Junior {
  id: string;
  name: string;
  role: string;
  perk: Perk;
  /** One plain sentence on what they bring, for the picker. */
  pitch: string;
  /** Line ids for their introduction (cases/career/firm.json). */
  lines: string[];
}

export interface Colleague {
  id: string;
  name: string;
  /** 0 to 1: their chance of winning a difficulty-0 file (see TUNING.firm). */
  skill: number;
}

export interface FirmData {
  juniors: Record<CareerPath, Junior[]>;
  colleagues: Record<CareerPath, Colleague>;
  /** Stages before the firm opens (1 and 2): who takes the file the player passes, by stage. */
  early?: Record<string, Record<CareerPath, Colleague>>;
  /** The stage the firm opens at. */
  opensAt: number;
  lines: { id: string; speaker: string; text: string; emotion?: string }[];
  /** Stage 4: the founder's own firm (game/rules/practice.ts). */
  practice?: PracticeData;
}

/** The career's firm choices. Optional on old saves. */
export interface FirmState {
  /** A seed for the colleagues' results, set when the first file is picked. */
  seed?: string;
  /** The junior the player mentors (a Junior id). */
  mentor?: string;
  /** Slot id ("3-1") -> the case id the player took. */
  picks?: Record<string, string>;
  /** Stage 4 (game/rules/practice.ts): what the founder's firm is known for. */
  focus?: 'criminal' | 'corporate' | 'injury';
  /** Stage 4: slot id -> the staff member hired after it ("" for nobody). */
  hires?: Record<string, string>;
  /** Stage 4: the name the founder gave the firm (game/rules/practice.ts nameFirm). */
  name?: string;
}

/** One stage slot that offers two files. */
export interface Slot {
  id: string;
  options: [string, string];
}

export function firmOf(career: Career): FirmState {
  return career.firm ?? {};
}

/** The case the player took in a slot, if they've chosen. */
export function picked(career: Career, slot: Slot): string | undefined {
  const id = firmOf(career).picks?.[slot.id];
  if (id && slot.options.includes(id)) return id;
  return playedBefore(career, slot);
}

/**
 * A file of the slot that this career already played or has in progress
 * without picking it: a career saved before the slot offered two files. It
 * counts as the pick, so the slot never asks again.
 */
export function playedBefore(career: Career, slot: Slot): string | undefined {
  if (firmOf(career).picks?.[slot.id]) return undefined;
  return slot.options.find((id) => career.record.some((e) => e.caseId === id) || career.run?.caseId === id);
}

/** Take one file of a slot. A slot can't be changed once picked. Returns false if it was already chosen. */
export function pick(career: Career, slot: Slot, caseId: string, seed: string): boolean {
  if (!slot.options.includes(caseId)) throw new Error(`"${caseId}" isn't offered in slot ${slot.id}`);
  if (picked(career, slot)) return false;
  const firm = (career.firm ??= {});
  firm.seed ??= seed;
  firm.picks = { ...(firm.picks ?? {}), [slot.id]: caseId };
  return true;
}

/** The other file of a slot: the one the colleague took. */
export function passed(career: Career, slot: Slot): string | undefined {
  const mine = picked(career, slot);
  return mine ? slot.options.find((id) => id !== mine) : undefined;
}

/**
 * How the colleague did with a file the player passed. Fixed by the firm
 * seed; `seed` overrides it (a slot picked before pairs existed uses a fixed
 * one, so its result doesn't change when the career's seed is set later).
 */
export function colleagueResult(career: Career, caseId: string, difficulty: number, colleague: Colleague, seed = firmOf(career).seed ?? 'firm'): Outcome {
  const rng = stream(`${seed}::${caseId}`, 'colleague');
  const win = Math.max(0.1, Math.min(0.9, colleague.skill - difficulty * TUNING.firm.perDifficulty));
  if (rng.chance(win)) return 'win';
  return rng.chance(TUNING.firm.partial) ? 'partial' : 'loss';
}

export function canChooseMentor(career: Career, stage: number, data: FirmData): boolean {
  return stage >= data.opensAt && !firmOf(career).mentor;
}

export function chooseMentor(career: Career, juniorId: string, data: FirmData): boolean {
  if (!data.juniors[career.path].some((j) => j.id === juniorId)) throw new Error(`No junior "${juniorId}" on this path`);
  if (firmOf(career).mentor) return false;
  career.firm = { ...firmOf(career), mentor: juniorId };
  return true;
}

export function mentorOf(career: Career, data: FirmData): Junior | undefined {
  const id = firmOf(career).mentor;
  return id ? data.juniors[career.path].find((j) => j.id === id) : undefined;
}

/**
 * What the firm adds to a case's memory: the mentor's perk (for cases at the
 * stage the firm opens or later) and ids a case file can gate scenes on:
 * "firm:mentor:<junior id>", "firm:colleague:<case id>:<outcome>" (how the
 * colleague, or in stage 4 the firm's associate, did with a passed file).
 */
export function firmMemory(
  career: Career,
  caseStage: number,
  data: FirmData,
  passedFiles: { id: string; outcome: Outcome }[],
): { ids: string[]; perks: Perk[] } {
  const ids: string[] = [];
  const perks: Perk[] = [];
  const mentor = mentorOf(career, data);
  if (mentor) {
    ids.push(`firm:mentor:${mentor.id}`);
    if (caseStage >= data.opensAt) perks.push(mentor.perk);
  }
  for (const f of passedFiles) ids.push(`firm:colleague:${f.id}`, `firm:colleague:${f.id}:${f.outcome}`);
  return { ids, perks };
}
