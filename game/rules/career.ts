// The career: the record of finished cases, and the case in progress.
// Pure data and functions (no storage, no DOM): the interface saves it on
// the device and turns it into a save code to move between phone and PC.
//
// Save code: "OTR1:" + the career as base64url JSON + "." + an 8-character
// checksum, so a code that lost a few characters in copying is refused
// instead of loading half a career.

import type { CaseResult, RunState } from './caserun.ts';
import type { CourtNote } from './memory.ts';
import type { FirmState } from './firm.ts';
import { cyrb128 } from './rng.ts';

export type CareerPath = 'defence' | 'crown';

export interface RecordEntry {
  caseId: string;
  title: string;
  outcome: CaseResult['outcome'];
  label: string;
  via: CaseResult['via'];
  points: number;
  /** The office memento this case left (win or lose). */
  memento: string;
  /** How the player behaved in front of the judge (trials only), for judge memory. */
  court?: CourtNote;
}

export interface SavedRun {
  caseId: string;
  seed: string;
  state: RunState;
  /** True once this playthrough's result went on the record (so an appeal updates it). */
  counted?: boolean;
}

export interface Career {
  v: 1;
  path: CareerPath;
  stage: number;
  /** One entry per case: the first time it was finished. Replays are practice. */
  record: RecordEntry[];
  run: SavedRun | null;
  /** Stage 3 on: the files picked, the junior mentored (game/rules/firm.ts). */
  firm?: FirmState;
}

export const SAVE_PREFIX = 'OTR1:';

export function newCareer(path: CareerPath = 'defence'): Career {
  return { v: 1, path, stage: 1, record: [], run: null };
}

/** A career picks its path at the start, and can switch until it has a
 *  finished case or a case in progress. */
export function canChoosePath(career: Career): boolean {
  return career.record.length === 0 && career.run === null;
}

export function choosePath(career: Career, path: CareerPath): boolean {
  if (!canChoosePath(career)) return false;
  career.path = path;
  return true;
}

/** Add a finished case. Returns false (and changes nothing) when the case
 *  is already on the record: replays never rewrite a career. */
export function addToRecord(career: Career, entry: RecordEntry): boolean {
  if (career.record.some((e) => e.caseId === entry.caseId)) return false;
  career.record.push(entry);
  return true;
}

/** An appeal changed the result of a case this career already recorded. */
export function updateRecord(career: Career, entry: RecordEntry): void {
  const i = career.record.findIndex((e) => e.caseId === entry.caseId);
  if (i >= 0) career.record[i] = entry;
}

export function onRecord(career: Career, caseId: string): RecordEntry | undefined {
  return career.record.find((e) => e.caseId === caseId);
}

export interface Tally {
  wins: number;
  partials: number;
  losses: number;
  points: number;
}

export function tally(career: Career): Tally {
  const t: Tally = { wins: 0, partials: 0, losses: 0, points: 0 };
  for (const e of career.record) {
    if (e.outcome === 'win') t.wins++;
    else if (e.outcome === 'partial') t.partials++;
    else t.losses++;
    t.points += e.points;
  }
  return t;
}

// ---- Save codes ------------------------------------------------------------

function checksum(body: string): string {
  const h = cyrb128(`otr:${body}`);
  return ((h.a >>> 0).toString(36) + (h.b >>> 0).toString(36)).slice(0, 8).padEnd(8, '0');
}

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): string {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeSave(career: Career): string {
  const body = toBase64Url(JSON.stringify(career));
  return `${SAVE_PREFIX}${body}.${checksum(body)}`;
}

export type DecodeResult = { ok: true; career: Career } | { ok: false; reason: string };

/** Read a save code. Spaces and line breaks (from copying out of a chat or
 *  an email) are ignored. */
export function decodeSave(code: string): DecodeResult {
  const clean = code.replace(/\s+/g, '');
  if (!clean.startsWith(SAVE_PREFIX)) return { ok: false, reason: 'That isn’t an On the Record save code (it should start with OTR1:).' };
  const rest = clean.slice(SAVE_PREFIX.length);
  const dot = rest.lastIndexOf('.');
  if (dot < 0) return { ok: false, reason: 'The code is cut short. Copy the whole thing and try again.' };
  const body = rest.slice(0, dot);
  if (checksum(body) !== rest.slice(dot + 1)) return { ok: false, reason: 'The code doesn’t check out: part of it is missing or changed. Copy it again.' };
  let data: unknown;
  try {
    data = JSON.parse(fromBase64Url(body));
  } catch {
    return { ok: false, reason: 'The code couldn’t be read.' };
  }
  const career = data as Career;
  if (!career || career.v !== 1 || !Array.isArray(career.record) || (career.path !== 'defence' && career.path !== 'crown')) {
    return { ok: false, reason: 'This save is from a version of the game this build can’t read.' };
  }
  return { ok: true, career };
}

/** File name for a downloaded backup (reserved in CLAUDE.md). */
export function backupFileName(isoDate: string): string {
  return `on-the-record-backup-${isoDate.slice(0, 10)}.txt`;
}
