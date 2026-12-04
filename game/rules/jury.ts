// Juries: twelve people in three or four blocs, each hearing the trial its own way.
// King's Bench, from stage 3 (docs/HANDOFF.md section 4, docs/TRIAL-RULES.md "Juries").
// Pure: no DOM, no clock, no randomness.
//
// The issues board is the evidence: what a careful judge would make of it.
// Each bloc keeps its own copy of the board and takes in only part of every
// move, depending on how closely it's listening (attention). It also leans
// one way or the other (lean, in proof points, positive toward the side
// carrying the burden), and what counsel do in front of it moves both: a
// bullied witness turns a jury, an exhibit wakes it up, a dull hour loses it.
// At the verdict each bloc decides every issue from its own copy plus its
// lean, and a criminal jury must be unanimous.

import { TUNING } from './tuning.ts';
import type { CaseFile, Effects, JuryBloc, JurorTrait, Party } from './types.ts';

const J = TUNING.jury;

export interface BlocState {
  attention: number;
  /** Proof points, positive toward the side carrying the burden. */
  lean: number;
  /** This bloc's own copy of the issues board. */
  proof: Record<string, number>;
}

export type JuryState = Record<string, BlocState>;

/** How a bloc votes on a criminal charge. */
export type Vote = 'guilty' | 'lesser' | 'not-guilty';

/** What the jurors are visibly doing, for the log and the 3D jury box. */
export type JuryCue = 'lean-in' | 'restless' | 'notes' | 'frown' | 'nod';

export interface JuryMove {
  bloc: string;
  cue: JuryCue;
  /** For frown and nod: the side they're reacting to. */
  toward?: Party;
}

const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));
const round1 = (n: number): number => Math.round(n * 10) / 10;
const has = (b: JuryBloc, t: JurorTrait): boolean => b.traits?.includes(t) ?? false;

export function hasJury(c: CaseFile): boolean {
  return c.verdictBy === 'jury' && !!c.jury?.blocs.length;
}

/** Every bloc starts from the board as the trial opens. */
export function initJury(c: CaseFile, proof: Record<string, number>, attentionBonus = 0): JuryState {
  const out: JuryState = {};
  for (const b of c.jury?.blocs ?? []) {
    out[b.id] = { attention: clamp(b.attention + attentionBonus, J.attention.min, J.attention.max), lean: clamp(b.lean, -J.lean.max, J.lean.max), proof: { ...proof } };
  }
  return out;
}

/** The share of a move on this issue that a bloc takes in. */
export function hearing(b: JuryBloc, s: BlocState, issue: string): number {
  const share = J.hearFloor + (1 - J.hearFloor) * (s.attention / 100);
  return share * (b.listens.includes(issue) ? J.listenBonus : 1);
}

/** The board moved: each bloc takes in its share. */
export function hear(c: CaseFile, jury: JuryState, applied: Effects): void {
  for (const b of c.jury?.blocs ?? []) {
    const s = jury[b.id];
    if (!s) continue;
    for (const [issue, d] of Object.entries(applied)) {
      if (!(issue in s.proof)) continue;
      s.proof[issue] = clamp(round1((s.proof[issue] as number) + d * hearing(b, s, issue)), 0, 100);
    }
  }
}

/**
 * Something happened in front of the jury. Returns the visible reactions
 * worth showing (attention crossing into leaning in or drifting off, a lean
 * that moved by a point or more).
 */
export function react(c: CaseFile, jury: JuryState, ev: JuryEvent): JuryMove[] {
  const moves: JuryMove[] = [];
  for (const b of c.jury?.blocs ?? []) {
    const s = jury[b.id];
    if (!s) continue;
    const { attention, lean } = change(b, ev);
    const before = s.attention;
    s.attention = clamp(round1(s.attention + attention), J.attention.min, J.attention.max);
    if (lean && ev.by) {
      const signed = ev.by === 'claim' ? lean : -lean;
      s.lean = clamp(round1(s.lean + signed), -J.lean.max, J.lean.max);
      if (Math.abs(lean) >= 1) moves.push({ bloc: b.id, cue: lean > 0 ? 'nod' : 'frown', toward: ev.by });
    }
    if (before < J.attention.leaning && s.attention >= J.attention.leaning) moves.push({ bloc: b.id, cue: 'lean-in' });
    else if (before >= J.attention.drifting && s.attention < J.attention.drifting) moves.push({ bloc: b.id, cue: 'restless' });
    else if ((ev.kind === 'exhibit' || ev.kind === 'impeach') && attention > 0 && !moves.some((m) => m.bloc === b.id)) moves.push({ bloc: b.id, cue: 'notes' });
  }
  return moves;
}

/** The things a jury notices. `by` is the side that did it. */
export type JuryEvent =
  | { kind: 'question'; by: Party; wasted: boolean }
  | { kind: 'exhibit'; by: Party }
  | { kind: 'impeach'; by: Party }
  | { kind: 'press'; by: Party; landed: boolean; bullying: boolean }
  | { kind: 'broken'; by: Party }
  | { kind: 'overruled'; by: Party }
  | { kind: 'recess'; by: Party }
  | { kind: 'rest'; by: Party; banked: number }
  | { kind: 'theme'; by: Party; issues: string[] }
  | { kind: 'closing'; by: Party; issue: string; proved: boolean };

/** Attention change, and lean change toward the side that acted (negative: against it). */
function change(b: JuryBloc, ev: JuryEvent): { attention: number; lean: number } {
  const A = J.attention;
  const L = J.lean;
  switch (ev.kind) {
    case 'question':
      return { attention: A.question * (has(b, 'restless') ? 2 : 1) + (ev.wasted ? A.wasted : 0), lean: 0 };
    case 'exhibit':
      return { attention: A.exhibit + (has(b, 'practical') ? A.practical : 0), lean: 0 };
    case 'impeach':
      return { attention: A.impeach, lean: L.impeach * (has(b, 'sceptical') ? 2 : 1) };
    case 'press':
      if (!ev.landed) return { attention: 0, lean: -L.failedPress };
      return { attention: A.press, lean: ev.bullying ? -L.bullying * (has(b, 'soft') ? 2 : 1) : 0 };
    case 'broken':
      return { attention: A.broken, lean: 0 };
    case 'overruled':
      return { attention: A.overruled, lean: 0 };
    case 'recess':
      return { attention: A.recess, lean: 0 };
    case 'rest':
      return { attention: A.restPerAP * ev.banked, lean: 0 };
    case 'theme': {
      const hit = ev.issues.some((i) => b.listens.includes(i));
      return { attention: hit ? A.theme : 0, lean: hit ? L.theme : 0 };
    }
    case 'closing':
      if (!ev.proved) return { attention: 0, lean: -L.unproven };
      return { attention: 0, lean: b.listens.includes(ev.issue) ? L.closingPoint : 0 };
  }
}

/** What one bloc makes of an issue: its own copy of the board plus its lean. */
export function perceived(s: BlocState, issue: string): number {
  return (s.proof[issue] ?? 0) + s.lean;
}

/**
 * How the judge's charge changes the vote (Bench mode, game/rules/charge.ts).
 * A trial with counsel in every chair is charged properly: no change.
 */
export interface ChargeVote {
  /** Points off every bloc's bar. */
  barDrop: number;
  /** No lesser offence was left to the jury: guilty or not guilty only. */
  noLesser: boolean;
}

/** How one bloc votes on a criminal charge. */
export function vote(c: CaseFile, s: BlocState, bar: number, charge?: ChargeVote): Vote {
  const b = bar - (charge?.barDrop ?? 0);
  const proved = (id: string): boolean => perceived(s, id) >= b;
  if (c.issues.every((i) => proved(i.id))) return 'guilty';
  if (c.lesser && c.lesser.issues.every(proved)) {
    if (!charge?.noLesser) return 'lesser';
    // Never told it could find the lesser offence: a bloc near enough on
    // everything convicts rather than let the accused walk; one further off acquits.
    const near = c.issues.every((i) => perceived(s, i.id) >= b - TUNING.bench.charge.compromise);
    return near ? 'guilty' : 'not-guilty';
  }
  return 'not-guilty';
}

export interface JuryVerdict {
  votes: Record<string, Vote>;
  /** The jury can't agree: a mistrial. */
  hung: boolean;
  /** Which way it went: as a judge's verdict would put it. */
  result: 'claim' | 'defence' | 'partial';
  /** For each issue, whether every juror found it proved. */
  proved: Record<string, boolean>;
}

/** A criminal jury must be unanimous: guilty, the lesser offence, not guilty, or hung. */
export function juryVerdict(c: CaseFile, jury: JuryState, bar: number, charge?: ChargeVote): JuryVerdict {
  const votes: Record<string, Vote> = {};
  for (const b of c.jury?.blocs ?? []) votes[b.id] = vote(c, jury[b.id] as BlocState, bar, charge);
  const all = Object.values(votes);
  const b = bar - (charge?.barDrop ?? 0);
  const proved: Record<string, boolean> = {};
  for (const i of c.issues) proved[i.id] = Object.values(jury).every((s) => perceived(s, i.id) >= b);
  if (all.every((v) => v === 'guilty')) return { votes, hung: false, result: 'claim', proved };
  if (all.every((v) => v === 'not-guilty')) return { votes, hung: false, result: 'defence', proved };
  if (c.lesser && all.every((v) => v !== 'not-guilty')) return { votes, hung: false, result: 'partial', proved };
  return { votes, hung: true, result: 'partial', proved };
}

/** Plain words for the jury box card, when the meters are hidden or as a caption. */
export function attentionWord(s: BlocState): string {
  if (s.attention >= J.attention.leaning) return 'leaning in';
  if (s.attention < J.attention.drifting) return 'drifting';
  return 'listening';
}

export function leanWord(s: BlocState, kind: CaseFile['kind']): string {
  if (s.lean >= 3) return kind === 'criminal' ? 'leaning to the Crown' : 'leaning to the plaintiff';
  if (s.lean <= -3) return kind === 'criminal' ? 'leaning to the defence' : 'leaning to the defendant';
  return 'open';
}

const CUE_TEXT: Record<JuryCue, string> = {
  'lean-in': 'lean in',
  restless: 'shift in their seats',
  notes: 'write something down',
  frown: 'frown at',
  nod: 'nod along with',
};

/** The same, for one person (a justice of the Court of Appeal). */
const CUE_TEXT_ONE: Record<JuryCue, string> = {
  'lean-in': 'leans in',
  restless: 'shifts in their seat',
  notes: 'writes something down',
  frown: 'frowns at',
  nod: 'nods along with',
};

/** One line for the log: "The three retirees in the front row lean in." `sideName` gives "the Crown", "the defence". */
export function cueText(b: JuryBloc, m: JuryMove, sideName: (p: Party) => string): string {
  const who = b.label.charAt(0).toUpperCase() + b.label.slice(1);
  const verb = (b.size === 1 ? CUE_TEXT_ONE : CUE_TEXT)[m.cue];
  return m.toward && (m.cue === 'frown' || m.cue === 'nod') ? `${who} ${verb} ${sideName(m.toward)}.` : `${who} ${verb}.`;
}
