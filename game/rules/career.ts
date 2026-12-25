// The career: the record of finished cases, and the case in progress.
// Pure data and functions (no storage, no DOM): the interface saves it on
// the device and turns it into a save code to move between phone and PC.
//
// Save code: "OTR1:" + the career as base64url JSON + "." + an 8-character
// checksum, so a code that lost a few characters in copying is refused
// instead of loading half a career.

import type { CaseResult, RunState } from './caserun.ts';
import type { CourtNote } from './memory.ts';
import type { BenchCareer, BenchEntry } from './benchcareer.ts';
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
  /** Bench mode, once the career is over: the judge's career (game/rules/benchcareer.ts). */
  bench?: BenchCareer;
}

export const SAVE_PREFIX = 'OTR1:';
/** The longest pasted code read at all, in characters. */
export const MAX_CODE = 5_000_000;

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
  // A long career's code is well under a megabyte; anything this size is not a save.
  if (code.length > MAX_CODE) return { ok: false, reason: 'That code is far too big to be an On the Record save.' };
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
  const career = tidyCareer(data);
  if (!career) return { ok: false, reason: 'This save is from a version of the game this build can’t read.' };
  return { ok: true, career };
}

// ---- The cloud copy ----------------------------------------------------------
// Cloud backup (game/ui/cloud.ts) keeps both chairs: each career's own save
// code, joined by a "$", which no code contains. Each part is read back
// through decodeSave, so a cloud copy passes every check a pasted code does.

const CLOUD_JOIN = '$';

/** Both chairs' save codes as one cloud copy. */
export function joinCloudCopy(careers: Career[]): string {
  return careers.map(encodeSave).join(CLOUD_JOIN);
}

export type CloudCopyResult = { ok: true; careers: Career[] } | { ok: false; reason: string };

/** Read a cloud copy: one career per chair, at most one each. */
export function readCloudCopy(text: string): CloudCopyResult {
  if (typeof text !== 'string' || text.length > MAX_CODE) return { ok: false, reason: 'That copy is far too big to be an On the Record save.' };
  const parts = text.split(CLOUD_JOIN);
  if (parts.length > 2) return { ok: false, reason: 'That copy holds more careers than the game has chairs.' };
  const careers: Career[] = [];
  for (const part of parts) {
    const r = decodeSave(part);
    if (!r.ok) return r;
    if (careers.some((c) => c.path === r.career.path)) return { ok: false, reason: 'That copy holds the same chair twice.' };
    careers.push(r.career);
  }
  return { ok: true, careers };
}

// ---- Save safety -----------------------------------------------------------
// A save can come from anyone (a pasted code, a hand-edited phone), so it is
// rebuilt field by field before the game uses it. Only the fields the game
// knows are kept, every text is cut to a sane length, numbers must be real
// and in range, and a key named __proto__ or constructor never comes across.
// A real save passes through unchanged.

const MAX_STAGE = 4;
const MAX_RECORD = 300;
const ID = /^[A-Za-z0-9_-]{1,60}$/;
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const OUTCOMES = new Set(['win', 'partial', 'loss']);
const VIAS = new Set(['trial', 'deal', 'withdrawn', 'appeal']);
const FOCUSES = new Set(['criminal', 'corporate', 'injury']);

function isObj(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}
function text(x: unknown, max = 200): string | undefined {
  return typeof x === 'string' ? x.slice(0, max) : undefined;
}
function num(x: unknown, lo: number, hi: number): number | undefined {
  return typeof x === 'number' && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : undefined;
}
/** A small id -> id table (firm picks and hires), rebuilt with plain keys only. */
function idTable(x: unknown, allowEmpty: boolean): Record<string, string> | undefined {
  if (!isObj(x)) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(x).slice(0, 100)) {
    if (BAD_KEYS.has(k) || !ID.test(k) || typeof v !== 'string') continue;
    if (v === '' ? allowEmpty : ID.test(v)) out[k] = v;
  }
  return out;
}

function tidyEntry(x: unknown): RecordEntry | null {
  if (!isObj(x)) return null;
  const caseId = text(x.caseId, 60);
  const points = num(x.points, -1000, 1000);
  if (!caseId || !ID.test(caseId) || !OUTCOMES.has(x.outcome as string) || !VIAS.has(x.via as string) || points === undefined) return null;
  const entry: RecordEntry = {
    caseId,
    title: text(x.title) ?? '',
    outcome: x.outcome as RecordEntry['outcome'],
    label: text(x.label) ?? '',
    via: x.via as RecordEntry['via'],
    points,
    memento: text(x.memento, 60) ?? '',
  };
  if (isObj(x.court)) {
    const c = x.court;
    entry.court = { patience: num(c.patience, -1000, 1000) ?? 0, bullied: num(c.bullied, 0, 1000) ?? 0, overruled: num(c.overruled, 0, 1000) ?? 0 };
  }
  return entry;
}

function tidyFirm(x: unknown): FirmState | undefined {
  if (!isObj(x)) return undefined;
  const firm: FirmState = {};
  const seed = text(x.seed, 100);
  if (seed !== undefined) firm.seed = seed;
  const mentor = text(x.mentor, 60);
  if (mentor && ID.test(mentor)) firm.mentor = mentor;
  const picks = idTable(x.picks, false);
  if (picks) firm.picks = picks;
  if (FOCUSES.has(x.focus as string)) firm.focus = x.focus as FirmState['focus'];
  const hires = idTable(x.hires, true);
  if (hires) firm.hires = hires;
  const name = text(x.name, 60);
  if (name !== undefined) firm.name = name;
  return firm;
}

const STAGES = new Set(['intake', 'investigation', 'pretrial', 'trial', 'done']);
const OFFERS = new Set(['none', 'open', 'declined', 'accepted']);
const MAX_LIST = 500;
const isNum = (x: unknown): boolean => typeof x === 'number' && Number.isFinite(x);
const strList = (x: unknown): boolean => Array.isArray(x) && x.length <= MAX_LIST && x.every((v) => typeof v === 'string');
const objList = (x: unknown): boolean => Array.isArray(x) && x.length <= MAX_LIST && x.every(isObj);
const strOrNull = (x: unknown): boolean => x === null || typeof x === 'string';

const PHASES = new Set(['opening', 'claim-case', 'defence-case', 'closing', 'verdict']);
const numRec = (x: unknown): boolean => isObj(x) && Object.values(x).every(isNum);
const boolRec = (x: unknown): boolean => isObj(x) && Object.values(x).every((v) => typeof v === 'boolean');
/** Both sides' numbers are there and real (the trial screen prints them: "Patience NaN" otherwise). */
const sides = (x: unknown): boolean => isObj(x) && isNum(x.claim) && isNum(x.defence);

/** A trial in progress has the parts the trial screen reads at once (game/rules/trial.ts `TrialState`).
 *  Red-team round, 9 Dec 2026: `trial: null` or `{}` on a case at the trial stage killed Continue. */
function trialShapeOk(t: unknown, caseId: unknown): boolean {
  if (!isObj(t) || t.caseId !== caseId || typeof t.seed !== 'string') return false;
  const r = t.rng;
  if (!isObj(r) || !isNum(r.a) || !isNum(r.b) || !isNum(r.c) || !isNum(r.d)) return false;
  if (!PHASES.has(t.phase as string) || !numRec(t.proof) || !sides(t.ap) || !sides(t.patience)) return false;
  if (!isObj(t.themes) || !Object.values(t.themes).every(strList)) return false;
  if (!isObj(t.witnesses) || !Object.values(t.witnesses).every((w) => isObj(w) && isNum(w.composure) && isNum(w.credibility) && strList(w.heard) && strList(w.used) && strList(w.closedGroups))) return false;
  if (!strList(t.entered) || !strList(t.record) || !boolRec(t.recessUsed) || !boolRec(t.rested) || !boolRec(t.closed)) return false;
  if (!strOrNull(t.stand) || !(t.exam === null || t.exam === 'direct' || t.exam === 'cross')) return false;
  if (!(t.pending === null || isObj(t.pending)) || !objList(t.errors) || !Array.isArray(t.log) || !(t.verdict === null || isObj(t.verdict))) return false;
  return true;
}

/** The parts of a case in progress the screens read straight away have the
 *  right kind of value. A broken one (from a hand-made code) is dropped, so
 *  Continue can't stop on an error; the finished cases are kept. */
function runShapeOk(s: Record<string, unknown>): boolean {
  const r = s.rng;
  if (!isObj(r) || !isNum(r.a) || !isNum(r.b) || !isNum(r.c) || !isNum(r.d)) return false;
  if (!STAGES.has(s.stage as string) || !isNum(s.daysLeft)) return false;
  if (!strList(s.found) || !strList(s.followed) || !strList(s.granted)) return false;
  if (!objList(s.notes) || !(s.notes as Record<string, unknown>[]).every((n) => typeof n.text === 'string')) return false;
  if (!strOrNull(s.theory) || !strOrNull(s.motion) || typeof s.motionRuled !== 'boolean') return false;
  if (!OFFERS.has(s.offer as string) || !objList(s.errors)) return false;
  if (!(s.trial === null || trialShapeOk(s.trial, s.caseId)) || !(s.result === null || isObj(s.result))) return false;
  if (s.stage === 'trial' && s.trial === null) return false;
  return true;
}

/** A case in progress is only kept when it names a case and has a state to resume. */
export function tidyRun(x: unknown): SavedRun | null {
  if (!isObj(x) || !isObj(x.state)) return null;
  const caseId = text(x.caseId, 60);
  const seed = text(x.seed, 100);
  if (!caseId || !ID.test(caseId) || seed === undefined || x.state.caseId !== caseId) return null;
  if (!runShapeOk(x.state)) return null;
  const run: SavedRun = { caseId, seed, state: x.state as unknown as RunState };
  if (x.counted === true) run.counted = true;
  return run;
}

const JUDGMENTS = new Set(['standing', 'harmless', 'overturned']);
const SITTING_STAGES = new Set(['motions', 'trial', 'done']);
const CHAIRS = new Set(['grinder', 'showman', 'technician']);

function tidyBenchEntry(x: unknown): BenchEntry | null {
  if (!isObj(x)) return null;
  const caseId = text(x.caseId, 60);
  const points = num(x.points, 0, 1000);
  if (!caseId || !ID.test(caseId) || !JUDGMENTS.has(x.standing as string) || points === undefined) return null;
  const f = isObj(x.fairness) ? x.fairness : {};
  const rulings = Math.round(num(x.rulings, 0, 1000) ?? 0);
  return {
    caseId,
    title: text(x.title) ?? '',
    standing: x.standing as BenchEntry['standing'],
    points,
    rulings,
    right: Math.min(rulings, Math.round(num(x.right, 0, 1000) ?? 0)),
    fairness: { claim: Math.round(num(f.claim, 0, 1000) ?? 0), defence: Math.round(num(f.defence, 0, 1000) ?? 0) },
  };
}

/** What one side said at the pre-charge conference (game/rules/bench.ts `Submission`). */
const submissionOk = (x: Record<string, unknown>): boolean =>
  (x.party === 'claim' || x.party === 'defence') && (x.ask === 'add' || x.ask === 'remove') && typeof x.instruction === 'string' && typeof x.text === 'string' && x.text.length <= 400;

/** A sitting in progress is kept only when its state has the shape the bench reads straight away (as `runShapeOk` does for a case). */
function tidySitting(x: unknown): BenchCareer['sitting'] {
  if (!isObj(x) || !isObj(x.state)) return null;
  const caseId = text(x.caseId, 60);
  const seed = text(x.seed, 100);
  const st = x.state;
  if (!caseId || !ID.test(caseId) || seed === undefined || st.caseId !== caseId || st.seed !== seed) return null;
  if (!SITTING_STAGES.has(st.stage as string) || !CHAIRS.has(st.chair as string)) return null;
  if (!isObj(st.prep) || !strList(st.prep.found) || typeof st.prep.theory !== 'string') return null;
  if (!objList(st.motions) || !objList(st.errors)) return null;
  if (!(st.trial === null || (isObj(st.trial) && st.trial.caseId === caseId && isObj(st.trial.rng) && isObj(st.trial.proof) && strList(st.trial.record)))) return null;
  if (st.stage !== 'motions' && st.trial === null) return null;
  // The pre-charge conference, once held: the draft and what counsel said, as lists.
  if (st.conference != null && !(isObj(st.conference) && strList(st.conference.draft) && objList(st.conference.submissions) && (st.conference.submissions as Record<string, unknown>[]).every(submissionOk))) return null;
  return { caseId, seed, state: st as unknown as NonNullable<BenchCareer['sitting']>['state'] };
}

/** The bench's scene names (MOMENT_KEY in game/rules/benchcareer.ts, kept here so the save code needs nothing from the bench at load). */
const BENCH_MOMENT = /^(appointed|complete|review-[12]:(promoted|passed-over|late|cleared))$/;

function tidyBench(x: unknown): BenchCareer | undefined {
  if (!isObj(x)) return undefined;
  const record: BenchEntry[] = [];
  const seen = new Set<string>();
  for (const raw of Array.isArray(x.record) ? x.record.slice(0, MAX_RECORD) : []) {
    const e = tidyBenchEntry(raw);
    if (!e || seen.has(e.caseId)) continue;
    seen.add(e.caseId);
    record.push(e);
  }
  // The scenes already played: only names the bench knows, each once.
  const scenes = strList(x.seen) ? [...new Set((x.seen as string[]).filter((k) => BENCH_MOMENT.test(k)))].slice(0, 16) : undefined;
  return { record, sitting: tidySitting(x.sitting), sat: Math.round(num(x.sat, 0, 1e9) ?? record.length), ...(scenes ? { seen: scenes } : {}) };
}

/** Rebuild a career read from storage or a save code. Returns null when it
 *  isn't a career this build can read at all. */
export function tidyCareer(data: unknown): Career | null {
  if (!isObj(data) || data.v !== 1 || !Array.isArray(data.record)) return null;
  if (data.path !== 'defence' && data.path !== 'crown') return null;
  const record: RecordEntry[] = [];
  const seen = new Set<string>();
  for (const raw of data.record.slice(0, MAX_RECORD)) {
    const e = tidyEntry(raw);
    if (!e || seen.has(e.caseId)) continue;
    seen.add(e.caseId);
    // Builds before 0.91 recorded a Crown's allowed appeal in the defence's
    // words (playtest round 2, finding 21): the Crown appeals an acquittal.
    if (data.path === 'crown' && e.via === 'appeal' && e.label === 'Appeal allowed. The conviction is set aside.') e.label = 'Appeal allowed. The acquittal is set aside.';
    record.push(e);
  }
  const stage = Math.round(num(data.stage, 1, MAX_STAGE) ?? 1);
  const career: Career = { v: 1, path: data.path, stage, record, run: tidyRun(data.run) };
  const firm = tidyFirm(data.firm);
  if (firm) career.firm = firm;
  const bench = tidyBench(data.bench);
  if (bench) career.bench = bench;
  return career;
}

/** File name for a downloaded backup (reserved in CLAUDE.md). */
export function backupFileName(isoDate: string): string {
  return `on-the-record-backup-${isoDate.slice(0, 10)}.txt`;
}
