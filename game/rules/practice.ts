// Your own firm (stage 4): the firm phase after each verdict.
// docs/HANDOFF.md section 5 ("Firm"), docs/TRIAL-RULES.md "Your own firm",
// docs/bible/STAGE4.md. Pure: no storage, no DOM, no clock, no Math.random.
//
// - Focus. Before the first stage 4 file the founder picks what the firm is
//   known for: criminal, corporate or injury. Files in that area come in
//   with a day more to prepare (the referral arrives early), the firm's
//   associates do better on them, and wins in it count more toward firm
//   health.
// - Clients. Each slot offers two clients (game/rules/firm.ts `pick`). The
//   founder takes one; the other goes to the firm (delegated).
// - Delegate. The passed client goes to the best associate already on staff
//   for that area, or to a contract lawyer while the firm has none. The
//   result is rolled once from the career's firm seed, so it never changes.
// - Hire. After each of the founder's stage 4 verdicts, one hire from a
//   small staff written in advance (cases/career/firm.json `practice`), or
//   nobody. Everyone hired stays and brings their perk to every file after.
// - Firm health. One number: the founder's stage 4 results, the associates'
//   results, the staff and the focus. It moves the founder's title from
//   Founder to Named partner to Managing partner. No billing screen.
//
// Everything is worked out from the career every time, like the docket, so
// nothing here needs a save migration.

import type { Career } from './career.ts';
import { firmOf, type Colleague, type Slot } from './firm.ts';
import { stream } from './rng.ts';
import { TUNING } from './tuning.ts';
import type { CaseFile, Perk } from './types.ts';
import type { Outcome } from './verdict.ts';

export type Area = 'criminal' | 'corporate' | 'injury';
export const AREAS: Area[] = ['criminal', 'corporate', 'injury'];

export interface Staff {
  id: string;
  name: string;
  /** "associate", "investigator", "paralegal". */
  kind: 'associate' | 'investigator' | 'paralegal';
  role: string;
  /** Associates: the areas they take delegated files in, and how good they are (as a Colleague). */
  areas?: Area[];
  skill?: number;
  /** What they bring to every one of the founder's files after they're hired. */
  perk?: Perk;
  /** One plain sentence for the hiring card. */
  pitch: string;
  /** Line ids for their interview (cases/career/firm.json `lines`). */
  lines: string[];
}

export interface PracticeData {
  /** The stage the founder's own firm opens at. */
  opensAt: number;
  /** Who takes a delegated file while the firm has no associate for its area. */
  contract: Colleague;
  staff: Staff[];
  /** A line each for the focus picker. */
  focus: Record<Area, { label: string; pitch: string }>;
}

export interface FirmFile {
  id: string;
  difficulty: number;
  area: Area;
}

/** The practice area of a file: written on the file, or criminal for a criminal case and injury for a civil one. */
export function areaOf(c: Pick<CaseFile, 'kind' | 'area'>): Area {
  return c.area ?? (c.kind === 'criminal' ? 'criminal' : 'injury');
}

export function focusOf(career: Career): Area | undefined {
  return firmOf(career).focus;
}

export function canChooseFocus(career: Career, stage: number, data: PracticeData): boolean {
  return stage >= data.opensAt && !focusOf(career);
}

/** Pick the firm's focus, once. Returns false if it's already chosen. */
export function chooseFocus(career: Career, area: Area): boolean {
  if (!AREAS.includes(area)) throw new Error(`No practice area "${area}"`);
  if (focusOf(career)) return false;
  career.firm = { ...firmOf(career), focus: area };
  return true;
}

/** The longest firm name, in characters. */
export const FIRM_NAME_MAX = 40;

/**
 * A typed firm name, tidied: one line, single spaces, no control characters,
 * at most FIRM_NAME_MAX characters. Empty when nothing usable is left.
 */
export function cleanFirmName(raw: string): string {
  const one = raw.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/\s+/g, ' ').trim();
  return [...one].slice(0, FIRM_NAME_MAX).join('').trim();
}

/** The firm's name, once the founder has given it one. Voiced lines never say it; they say "the firm". */
export function firmName(career: Career): string | undefined {
  const name = cleanFirmName(firmOf(career).name ?? '');
  return name || undefined;
}

/** Name the firm, or rename it (it can change any time). Returns false for a name with nothing usable in it. */
export function nameFirm(career: Career, raw: string): boolean {
  const name = cleanFirmName(raw);
  if (!name) return false;
  career.firm = { ...firmOf(career), name };
  return true;
}

/** The staff hired so far, in the order of the slots they were hired after (up to and including `before`, if given). */
export function hired(career: Career, data: PracticeData, slots: Slot[], before?: string): Staff[] {
  const hires = firmOf(career).hires ?? {};
  const out: Staff[] = [];
  for (const slot of slots) {
    if (slot.id === before) break;
    const id = hires[slot.id];
    const s = id ? data.staff.find((x) => x.id === id) : undefined;
    if (s) out.push(s);
  }
  return out;
}

/** Staff still available to hire. */
export function hireable(career: Career, data: PracticeData): Staff[] {
  const taken = new Set(Object.values(firmOf(career).hires ?? {}));
  return data.staff.filter((s) => !taken.has(s.id));
}

/**
 * The firm phase waiting after a slot: the founder's file in it is done and
 * no hire (or "nobody") is recorded for it yet. Returns that slot.
 */
export function pendingPhase(career: Career, slots: Slot[], data: PracticeData, picked: (slot: Slot) => string | undefined): Slot | undefined {
  const hires = firmOf(career).hires ?? {};
  const done = new Set(career.record.map((e) => e.caseId));
  // Once every hire is made there's nothing left to decide.
  if (!hireable(career, data).length) return undefined;
  return slots.find((slot) => {
    const mine = picked(slot);
    return !!mine && done.has(mine) && !(slot.id in hires);
  });
}

/** Record the firm phase after a slot: a hire, or nobody (null). Returns false if it was already recorded. */
export function hire(career: Career, slotId: string, staffId: string | null, data: PracticeData): boolean {
  const firm = firmOf(career);
  if (firm.hires && slotId in firm.hires) return false;
  if (staffId !== null && !hireable(career, data).some((s) => s.id === staffId)) throw new Error(`"${staffId}" can't be hired`);
  career.firm = { ...firm, hires: { ...(firm.hires ?? {}), [slotId]: staffId ?? '' } };
  return true;
}

/** Who takes the delegated file of a slot: the best associate on staff for its area before that slot, or the contract lawyer. */
export function delegateFor(career: Career, data: PracticeData, slots: Slot[], slotId: string, area: Area): Colleague {
  const team = hired(career, data, slots, slotId).filter((s) => s.kind === 'associate' && s.areas?.includes(area));
  const best = team.sort((a, b) => (b.skill ?? 0) - (a.skill ?? 0))[0];
  return best ? { id: best.id, name: best.name, skill: best.skill ?? data.contract.skill } : data.contract;
}

/** How the firm did with a delegated file. Fixed by the firm seed; the focus helps. */
export function delegatedResult(career: Career, file: FirmFile, who: Colleague): Outcome {
  const seed = firmOf(career).seed ?? 'firm';
  const rng = stream(`${seed}::${file.id}`, 'delegate');
  const bonus = focusOf(career) === file.area ? TUNING.practice.focusSkill : 0;
  const win = Math.max(0.1, Math.min(0.9, who.skill + bonus - file.difficulty * TUNING.firm.perDifficulty));
  if (rng.chance(win)) return 'win';
  return rng.chance(TUNING.firm.partial) ? 'partial' : 'loss';
}

/** The perks the firm's staff bring to a stage 4 file (hired before its slot). */
export function staffPerks(career: Career, data: PracticeData, slots: Slot[], slotId: string | undefined, area: Area | undefined): Perk[] {
  const perks = hired(career, data, slots, slotId).flatMap((s) => (s.perk ? [s.perk] : []));
  // A file in the firm's focus comes in early: one more prep day.
  if (area && focusOf(career) === area) perks.push('prep-day');
  return perks;
}

export interface Health {
  value: number;
  title: 'Founder' | 'Named partner' | 'Managing partner';
}

/**
 * Firm health: the founder's stage 4 results, the associates' results, the
 * staff and the focus, from a starting value, kept between 0 and 100.
 */
export function firmHealth(
  career: Career,
  data: PracticeData,
  mine: { id: string; area: Area }[],
  delegated: { area: Area; outcome: Outcome }[],
): Health {
  const P = TUNING.practice;
  const focus = focusOf(career);
  let v = P.start;
  for (const f of mine) {
    const e = career.record.find((r) => r.caseId === f.id);
    if (!e) continue;
    v += P.mine[e.outcome];
    if (e.outcome === 'win' && focus === f.area) v += P.focusWin;
  }
  for (const d of delegated) v += P.delegated[d.outcome];
  v += Object.values(firmOf(career).hires ?? {}).filter((id) => id && data.staff.some((s) => s.id === id)).length * P.hire;
  const value = Math.max(0, Math.min(100, Math.round(v)));
  const title = value >= P.managing ? 'Managing partner' : value >= P.named ? 'Named partner' : 'Founder';
  return { value, title };
}

/** The ids a stage 4 file can gate scenes on: "firm:focus:<area>", "firm:staff:<staff id>". */
export function practiceIds(career: Career, data: PracticeData, slots: Slot[], slotId: string | undefined): string[] {
  const focus = focusOf(career);
  return [...(focus ? [`firm:focus:${focus}`] : []), ...hired(career, data, slots, slotId).map((s) => `firm:staff:${s.id}`)];
}
