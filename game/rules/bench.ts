// Bench mode: the player is the judge (docs/BENCH.md).
//
// A sitting runs one existing case from the bench:
//   1. Pretrial motions: each side may bring one of the case's motions. The
//      judge grants or denies each. A motion with its basis (every item of its
//      `requires` held by the side that brings it) should be granted; one
//      without should be denied.
//   2. The trial: AI counsel play both tables (game/rules/opponent.ts). When
//      counsel object, the trial waits for the judge to sustain or overrule
//      (game/rules/trial.ts, the `bench` option).
//   3. Judge alone, the findings: the issues board stays hidden. The judge
//      reads the bench book (what each witness said and each exhibit, by
//      issue, with the side it helps but no numbers), finds each issue proved
//      or not, and gives one or two reasons for each finding. A finding the
//      evidence can't support, or a reason that isn't evidence (an answer that
//      was struck, a point counsel never proved), is an error. A jury trial
//      skips this: the jury decides (the charge comes in step 3 of the plan).
//   4. The appeal: the side that lost looks at the judge's errors and appeals
//      on the strongest. The appeal court asks the question it asks of every
//      trial judge (game/rules/appeal.ts): without the error, would the result
//      have been different?
//   5. The score: the judgment stands, stands with a harmless error noted, or
//      is overturned.
//
// Everything is seeded from the sitting's seed, so a sitting replays exactly.

import { admittedItems, excludedItems, itemEffects, midSentence, quoted, shiftMove, type Move, type Strength } from './appeal.ts';
import { chargeJury, corrected, instructions, modelCharge, needed, WRONG, type Instruction, type InstructionId } from './charge.ts';
import { CaseRun } from './caserun.ts';
import { hearing } from './jury.ts';
import { Rng, stream } from './rng.ts';
import { TUNING } from './tuning.ts';
import { rightRulingReason, Trial, type BenchRuling, type StepChoice, type StepIn, type TrialError, type TrialState } from './trial.ts';
import type { CaseFile, CounselStyle, Effects, Motion, Party, Prep } from './types.ts';
import { decideVerdict, threshold, verdictFromFindings, type Verdict } from './verdict.ts';
import { hasPanel } from './panel.ts';

export type SittingStage = 'motions' | 'trial' | 'done';

/** A motion's ruling went the wrong way (only a judge on the bench makes these). */
export interface MotionError {
  kind: 'motion-granted-without-basis' | 'motion-denied-with-basis';
  motion: string;
  /** The side the error hurt. */
  against: Party;
}

/**
 * A judge-alone finding went wrong (docs/BENCH.md section 6): a finding the
 * evidence can't support, or a reason that relies on something that isn't
 * evidence. Following appeal law, the Crown can't appeal an acquittal only
 * because the judge weighed the evidence differently: a criminal acquittal
 * is never "unreasonable", though a bad reason for one is still an error.
 */
export interface FindingError {
  kind: 'unreasonable-finding' | 'reason-not-evidence';
  issue: string;
  /** The reason relied on (reason-not-evidence only). */
  reason?: string;
  /** The side the error hurt. */
  against: Party;
}

/**
 * The jury charge went wrong (docs/BENCH.md section 5): an instruction the
 * trial needed was left out, or a wrong one was given.
 */
export interface ChargeError {
  kind: 'charge-missing' | 'charge-wrong';
  instruction: InstructionId;
  /** The side the error hurt. */
  against: Party;
  /** That side raised it at the pre-charge conference, and the judge charged the jury this way anyway. */
  raised?: boolean;
}

/**
 * Running the courtroom went wrong (docs/BENCH.md section 4): a line of
 * questions cut off that was going somewhere, a recess refused that the
 * rules allow or granted that they don't, counsel warned without cause, or
 * so many step-ins against one side that the trial looks unfair.
 */
export interface StepInError {
  kind: 'cut-off' | 'recess-refused' | 'recess-granted' | 'warned-without-cause' | 'unfair-trial';
  /** Cut off: the question. */
  item?: string;
  witness?: string;
  /** The side the error hurt. */
  against: Party;
}

export type BenchError = TrialError | MotionError | FindingError | ChargeError | StepInError;

/** The judge's finding on one issue, and the reasons for it (ids from `reasonOptions`). */
export interface Finding {
  issue: string;
  proved: boolean;
  reasons: string[];
}

/** One line of the bench book: something that is in evidence, and the side it helps on an issue. */
export interface BookEntry {
  /** The record id ("said:<line>", "impeached:<line>", "exhibit:<id>", "broken:<witness>"). */
  id: string;
  /** The witness's name, or "Exhibit". */
  who: string;
  label: string;
  helps: Party;
}

/** The bench book's page for one issue. No numbers: the board stays hidden until the appeal. */
export interface BookPage {
  issue: string;
  name: string;
  question: string;
  entries: BookEntry[];
}

/**
 * A reason the judge can give for a finding. The list mixes the evidence with
 * things that aren't evidence, and nothing on it says which is which: the
 * bench book does.
 */
export interface ReasonOption {
  id: string;
  /** Who it comes from: a witness, "Exhibit", counsel, or "" for the burden of proof. */
  who: string;
  label: string;
}

/** A motion brought before the judge, and what the side bringing it can point to. */
export interface BenchMotion {
  id: string;
  party: Party;
  label: string;
  argument: string;
  /** Knowledge ids of the motion's basis that the side holds. */
  held: string[];
  /** Knowledge ids of its basis that the side doesn't hold. */
  missing: string[];
  /** Set once the judge has ruled. */
  granted?: boolean;
}

/** One ground of the appeal from the judge's ruling. */
export interface BenchGround {
  /** Index into the sitting's errors. */
  error: number;
  title: string;
  strength: Strength;
}

export interface BenchAppeal {
  appellant: Party;
  grounds: BenchGround[];
  /** How strong the appeal is as a whole: its strongest ground, or the errors taken together if that's stronger. */
  strength?: Strength;
  chance: number;
  allowed: boolean;
  /** The appeal court's reasons, one paragraph. */
  reasons: string;
}

/**
 * How the judgment fared: standing (no appeal, or nothing in it), harmless
 * (appealed, an error found but it made no difference), overturned.
 */
export type Standing = keyof typeof TUNING.bench.score;

export interface BenchScore {
  standing: Standing;
  points: number;
  /** Objections ruled on, and how many were the right call. */
  rulings: number;
  right: number;
  /** Right calls the judge picked a reason for, and how many had the right one (a wrong reason costs TUNING.bench.wrongReason of the points each). */
  rulingReasons: number;
  rulingReasonsRight: number;
  /** Motions ruled on, and how many were the right call. */
  motions: number;
  motionsRight: number;
  /** Judge alone: findings made, and how many the board bears out (a close call counts either way). */
  findings: number;
  findingsRight: number;
  /** Judge alone: reasons given, and how many rest on the evidence (or, for a finding of not proved, the burden). */
  reasons: number;
  reasonsSound: number;
  /** A jury trial: the instructions the trial needed, how many the charge gave, and the wrong ones it gave. */
  charge: number;
  chargeGiven: number;
  chargeWrong: number;
  /** Running the courtroom: moments the judge could step in, how many were the right call, and the step-ins made against each side. */
  stepIns: number;
  stepInsRight: number;
  fairness: Record<Party, number>;
}

export interface SittingState {
  caseId: string;
  seed: string;
  stage: SittingStage;
  /** The style of the counsel in the player's usual chair. */
  chair: CounselStyle;
  /** That counsel's preparation (the other side has its brief in the case file). */
  prep: Prep;
  motions: BenchMotion[];
  /** The judge's own errors outside the trial's objections: motions, then findings or the charge. */
  errors: (MotionError | FindingError | ChargeError)[];
  trial: TrialState | null;
  /** Judge alone: the findings and their reasons, once made. */
  findings?: Finding[] | null;
  /** A jury trial: the instructions the judge gave the jury, once charged. */
  charge?: InstructionId[] | null;
  /** A jury trial: the pre-charge conference, once held (counsel on the draft charge). */
  conference?: Conference | null;
  appeal: BenchAppeal | null;
  score: BenchScore | null;
}

const other = (p: Party): Party => (p === 'claim' ? 'defence' : 'claim');
const STYLES: CounselStyle[] = ['grinder', 'showman', 'technician'];

/** Can this case be sat from the bench? Trials only: the Court of Appeal seat comes later (docs/BENCH.md step 6). */
export function benchable(c: CaseFile): boolean {
  // The Court of Appeal's hearings are sat with the player presiding (step 6).
  return c.verdictBy === 'panel' ? hasPanel(c) : c.court !== 'appeal';
}

/**
 * The preparation of the counsel in the player's usual chair, built the way
 * the balance bots prepare (tools/bots.ts): most sittings follow the useful
 * leads cheapest first and take the fullest theory; the rest follow leads at
 * random. So some days that side comes in well prepared, some days not.
 */
export function benchPrep(c: CaseFile, seed: string): Prep {
  const rng = stream(seed, 'bench-prep');
  const planned = rng.chance(TUNING.bench.plannedPrep);
  const run = new CaseRun(c, `${seed}::bench`);
  run.begin();
  while (run.state.stage === 'investigation') {
    const leads = run.availableLeads();
    if (leads.length === 0) {
      run.endInvestigation();
      break;
    }
    const pick = planned ? [...leads].sort((a, b) => Number(!!a.deadEnd) - Number(!!b.deadEnd) || a.days - b.days)[0]! : rng.pick(leads);
    run.follow(pick.id);
  }
  const theories = run.availableTheories();
  const theory = planned ? theories[theories.length - 1] : rng.pick(theories);
  if (!theory) throw new Error(`No theory available in ${c.id}`);
  run.chooseTheory(theory.id);
  const prep = run.prep();
  return { found: prep.found, theory: prep.theory, granted: [], disclosed: prep.disclosed ?? [] };
}

/** What a side knows going into the trial (as the trial works it out: game/rules/trial.ts `knows`). */
function knowsFor(c: CaseFile, prep: Prep, party: Party): Set<string> {
  return new Set(party === c.playerParty ? prep.found : [...c.opponent.knows, ...(prep.disclosed ?? [])]);
}

/**
 * The motions counsel bring. Each side brings at most one of its own: one it
 * has the basis for, most of the time; failing that, sometimes one it holds
 * part of the basis for, and now and then one it has nothing for.
 */
export function bringMotions(c: CaseFile, prep: Prep, seed: string): BenchMotion[] {
  const rng = stream(seed, 'bench-motions');
  const out: BenchMotion[] = [];
  for (const party of ['claim', 'defence'] as Party[]) {
    const known = knowsFor(c, prep, party);
    const own = c.motions
      .filter((m) => (m.party ?? c.playerParty) === party)
      .map((m) => describe(m, party, known))
      .sort((a, b) => a.missing.length - b.missing.length || b.held.length - a.held.length);
    const best = own[0];
    if (!best) continue;
    const chance = best.missing.length === 0 ? TUNING.bench.bringBacked : best.held.length > 0 ? TUNING.bench.bringWeak : TUNING.bench.bringBare;
    if (rng.chance(chance)) out.push(best);
  }
  return out;
}

function describe(m: Motion, party: Party, known: Set<string>): BenchMotion {
  return {
    id: m.id,
    party,
    label: m.label,
    argument: m.argument,
    held: m.requires.filter((r) => known.has(r)),
    missing: m.requires.filter((r) => !known.has(r)),
  };
}

/** Does the motion have its basis? (Then granting it is right.) */
export function backed(m: BenchMotion): boolean {
  return m.missing.length === 0;
}

/** The objection waiting for the judge, and the right call (for bots and tests; never shown before the ruling). */
/** Does the judge pick the reason for each ruling in this case? From TUNING.bench.reasonsFrom; in easier cases the ground fills it in. */
export function asksReason(c: CaseFile): boolean {
  return c.difficulty >= TUNING.bench.reasonsFrom;
}

export function pendingRuling(t: Trial): { asker: Party; item: string; ground: string; right: boolean } | null {
  const p = t.state.pending;
  const stand = t.state.stand;
  if (!t.bench || !p?.ground || !stand) return null;
  const w = t.witness(stand);
  const item = p.kind === 'testimony' ? w.direct.find((x) => x.id === p.id) : w.cross.find((x) => x.id === p.id);
  // Sustaining is right only when the question is improper on the ground named.
  return { asker: p.asker, item: p.id, ground: p.ground, right: item?.objection === p.ground };
}

export class BenchSitting {
  readonly c: CaseFile;
  state: SittingState;
  private trialObj: Trial | null = null;

  /** A trial below that came up on appeal (game/rules/review.ts): its appeal is filed whatever its strength. */
  private readonly below: boolean;

  constructor(c: CaseFile, seed: string, saved?: SittingState, opts: { chair?: CounselStyle; below?: boolean } = {}) {
    if (!benchable(c)) throw new Error(`${c.id} can't be sat from the bench yet`);
    this.c = c;
    this.below = !!opts.below;
    if (saved) {
      this.state = saved;
      if (saved.trial) this.trialObj = new Trial(c, this.trialPrep(), seed, saved.trial);
      return;
    }
    const chair = opts.chair ?? stream(seed, 'bench-chair').pick(STYLES);
    const prep = benchPrep(c, seed);
    this.state = {
      caseId: c.id,
      seed,
      stage: 'motions',
      chair,
      prep,
      motions: bringMotions(c, prep, seed),
      errors: [],
      trial: null,
      findings: null,
      charge: null,
      appeal: null,
      score: null,
    };
  }

  /** Motions still waiting for a ruling. */
  unruled(): BenchMotion[] {
    return this.state.motions.filter((m) => m.granted === undefined);
  }

  /** Grant or deny a motion. A wrong call is an error against the side it hurt. */
  ruleMotion(id: string, grant: boolean): void {
    if (this.state.stage !== 'motions') throw new Error('Motions are ruled on before the trial');
    const m = this.unruled().find((x) => x.id === id);
    if (!m) throw new Error(`Motion "${id}" isn't waiting for a ruling`);
    m.granted = grant;
    if (grant && !backed(m)) this.state.errors.push({ kind: 'motion-granted-without-basis', motion: m.id, against: other(m.party) });
    if (!grant && backed(m)) this.state.errors.push({ kind: 'motion-denied-with-basis', motion: m.id, against: m.party });
  }

  private trialPrep(): Prep {
    return { ...this.state.prep, granted: this.state.motions.filter((m) => m.granted).map((m) => m.id) };
  }

  /** Open the trial, once every motion has a ruling. */
  startTrial(): Trial {
    if (this.state.stage !== 'motions') throw new Error('The trial has already begun');
    if (this.unruled().length) throw new Error('Rule on every motion first');
    this.state.stage = 'trial';
    this.trialObj = new Trial(this.c, this.trialPrep(), this.state.seed, undefined, { chair: this.state.chair });
    this.state.trial = this.trialObj.state;
    this.update();
    return this.trialObj;
  }

  get trial(): Trial {
    if (!this.trialObj) throw new Error('No trial yet');
    return this.trialObj;
  }

  /** Call after each ruling: once the verdict is in, the appeal is heard and the sitting scored. */
  update(): void {
    const t = this.trialObj;
    if (!t) return;
    this.state.trial = t.state;
    if (this.state.stage !== 'trial' || !t.state.verdict) return;
    this.state.stage = 'done';
    this.state.appeal = t.panel ? null : hearAppeal(this.c, t.state, this.errors(), this.state.prep, this.state.findings ?? undefined, this.below);
    this.state.score = score(this.c, this.state);
  }

  /** The bench book: the evidence so far, by issue (judge alone, but it reads the same in any trial). */
  book(): BookPage[] {
    return benchBook(this.c, this.trial.state);
  }

  /** The reasons on offer for a finding on this issue. */
  reasons(issue: string): ReasonOption[] {
    return reasonOptions(this.trial, issue, this.state.seed);
  }

  /**
   * Judge alone: find each issue proved or not, with one or two reasons for
   * each finding. The findings become the verdict; the appeal follows.
   */
  find(findings: Finding[]): void {
    const t = this.trial;
    if (t.prompt !== 'findings' && t.prompt !== 'vote') throw new Error('No findings to make now');
    const max = TUNING.bench.findings.maxReasons;
    for (const issue of this.c.issues) {
      const f = findings.filter((x) => x.issue === issue.id);
      if (f.length !== 1) throw new Error(`Make one finding on "${issue.id}"`);
      const { proved, reasons } = f[0] as Finding;
      if (reasons.length < 1 || reasons.length > max || new Set(reasons).size !== reasons.length) throw new Error(`Give 1 to ${max} different reasons on "${issue.id}"`);
      const offered = new Set(this.reasons(issue.id).map((o) => o.id));
      for (const r of reasons) if (!offered.has(r)) throw new Error(`"${r}" isn't a reason on offer for "${issue.id}"`);
      if (proved && reasons.includes(BURDEN)) throw new Error('The burden of proof is a reason for a finding of not proved');
      if (!proved && reasons.includes(AGREED)) throw new Error('"Never in dispute" is a reason for a finding of proved');
    }
    if (findings.length !== this.c.issues.length) throw new Error('One finding per issue');
    this.state.findings = findings.map((f) => ({ issue: f.issue, proved: f.proved, reasons: [...f.reasons] }));
    const proved = Object.fromEntries(this.state.findings.map((f) => [f.issue, f.proved]));
    // At the Court of Appeal there is no appeal from the player's vote: how it holds up is the score.
    if (t.prompt === 'vote') t.vote(proved);
    else {
      this.state.errors.push(...findingErrors(this.c, t.state, this.state.findings));
      t.deliver(proved);
    }
    this.update();
  }

  /** A jury trial: the instructions on offer for the charge, in the order they're listed. */
  instructions(): Instruction[] {
    return instructions(this.c, this.state.seed);
  }

  /** The model charge the charge screen starts from (game/rules/charge.ts). */
  modelCharge(): InstructionId[] {
    return modelCharge(this.c);
  }

  /**
   * A jury trial: hold the pre-charge conference on this draft (ids from
   * `instructions()`). Counsel say what they'd add or take out; the judge
   * then charges the jury with whatever they decide. Held once a sitting.
   */
  conference(draft: InstructionId[]): Submission[] {
    const t = this.trial;
    if (t.prompt !== 'charge') throw new Error('No jury to charge now');
    if (this.state.conference) return this.state.conference.submissions;
    const offered = new Set(this.instructions().map((i) => i.id));
    for (const id of draft) if (!offered.has(id)) throw new Error(`"${id}" isn't an instruction on offer`);
    const submissions = precharge(this.c, t.state, draft, this.state.seed);
    this.state.conference = { draft: [...draft], submissions };
    return submissions;
  }

  /**
   * A jury trial: charge the jury with these instructions (ids from
   * `instructions()`). An instruction the trial needed that is left out, or
   * a wrong one given, is an error; the jury then decides under the charge
   * it was given, and the appeal follows.
   */
  charge(ids: InstructionId[]): void {
    const t = this.trial;
    if (t.prompt !== 'charge') throw new Error('No jury to charge now');
    const offered = new Set(this.instructions().map((i) => i.id));
    for (const id of ids) if (!offered.has(id)) throw new Error(`"${id}" isn't an instruction on offer`);
    if (new Set(ids).size !== ids.length) throw new Error('Give each instruction once');
    this.state.charge = [...ids];
    // An error the side it hurt raised at the conference was put to the judge, and the judge went on anyway.
    const said = this.state.conference?.submissions ?? [];
    const raised = (e: ChargeError): boolean => said.some((x) => x.party === e.against && x.instruction === e.instruction && x.ask === (e.kind === 'charge-missing' ? 'add' : 'remove'));
    this.state.errors.push(...chargeErrors(this.c, t.state, ids).map((e) => (raised(e) ? { ...e, raised: true } : e)));
    t.charge(ids);
    this.update();
  }

  /** Every error the judge made: motions, findings or the charge, then the trial's objections, then stepping in. */
  errors(): BenchError[] {
    const t = this.state.trial;
    return [...this.state.errors, ...(t?.errors ?? []), ...(t ? stepInErrors(t) : [])];
  }

  rulings(): BenchRuling[] {
    return this.state.trial?.bench?.rulings ?? [];
  }
}

// -----------------------------------------------------------------------------
// Judge alone: the bench book, the reasons and the findings

/** The reason "the side with the burden hasn't proved it": only for a finding of not proved. */
export const BURDEN = 'burden';
/**
 * The reason "it was never really in dispute": only for a finding of proved,
 * and sound only when the case opened with that issue already past the bar
 * (the facts the file starts from). Otherwise it relies on nothing in evidence.
 */
export const AGREED = 'agreed';

/** Did the case open with this issue already past the bar? */
function undisputed(c: CaseFile, issue: string): boolean {
  return (c.issues.find((i) => i.id === issue)?.start ?? 0) >= threshold(c);
}

function castName(c: CaseFile, id: string): string {
  return c.cast.find((m) => m.id === id)?.name ?? id;
}

/** What a record id put in evidence: who gave it, what it was, and how it moved the issues. */
function recordItem(c: CaseFile, rec: string): { who: string; label: string; effects: Effects } | null {
  const at = rec.indexOf(':');
  if (at < 0) return null;
  const tag = rec.slice(0, at);
  const id = rec.slice(at + 1);
  if (tag === 'exhibit') {
    const e = c.evidence.find((x) => x.id === id);
    return e ? { who: 'Exhibit', label: e.name, effects: e.effects } : null;
  }
  if (tag === 'broken') {
    const w = c.witnesses.find((x) => x.id === id);
    return w?.broken ? { who: castName(c, w.id), label: 'what came out when the witness broke down', effects: w.broken.effects } : null;
  }
  if (tag !== 'said' && tag !== 'impeached') return null;
  for (const w of c.witnesses) {
    const line = w.direct.find((x) => x.id === id) ?? w.cross.find((x) => x.id === id);
    if (line) return { who: castName(c, w.id), label: line.topic, effects: line.effects };
  }
  return null;
}

const helps = (d: number | undefined): Party | null => (!d ? null : d > 0 ? 'claim' : 'defence');

/**
 * The bench book: everything in evidence, in the order it came in, on a page
 * for each issue it bears on, with the side it helps there. No numbers: the
 * issues board stays hidden until the appeal (Kelbo, 4 December 2026).
 */
export function benchBook(c: CaseFile, trial: TrialState): BookPage[] {
  const pages: BookPage[] = c.issues.map((i) => ({ issue: i.id, name: i.name, question: i.question, entries: [] }));
  for (const rec of trial.record) {
    const item = recordItem(c, rec);
    if (!item) continue;
    for (const page of pages) {
      const side = helps(item.effects[page.issue]);
      if (side) page.entries.push({ id: rec, who: item.who, label: item.label, helps: side });
    }
  }
  return pages;
}

/** Counsel's name for a side, on the reasons list. */
function counselFor(c: CaseFile, party: Party): string {
  if (party === 'claim') return c.kind === 'criminal' ? 'Crown counsel' : "The plaintiff's counsel";
  return c.kind === 'criminal' ? 'Defence counsel' : "The defendant's counsel";
}

/**
 * The reasons on offer for a finding on one issue, in a seeded order: the
 * evidence on that issue (from the bench book), mixed with things that look
 * like it but aren't evidence: answers the judge struck, and points counsel
 * put in their briefs but never proved. Last comes the burden of proof.
 */
export function reasonOptions(t: Trial, issue: string, seed: string): ReasonOption[] {
  const c = t.c;
  const trial = t.state;
  const out: ReasonOption[] = [];
  const heard = new Set(trial.record);
  for (const e of benchBook(c, trial).find((p) => p.issue === issue)?.entries ?? []) out.push({ id: e.id, who: e.who, label: e.label });
  // Answers that were objected to and struck: they read like evidence, and aren't.
  for (const r of trial.bench?.rulings ?? []) {
    const id = `said:${r.item}`;
    if (!r.sustained || heard.has(id) || out.some((o) => o.id === id)) continue;
    const item = recordItem(c, id);
    if (item && helps(item.effects[issue])) out.push({ id, who: item.who, label: item.label });
  }
  // At the Court of Appeal, the submissions counsel made on this ground that
  // the record bears out. (At trial, what counsel say is never a reason.)
  for (const m of c.verdictBy === 'panel' ? (trial.bench?.points ?? []) : []) {
    const p = m.proved ? c.closing.find((x) => x.id === m.id && x.issue === issue) : undefined;
    if (p && !out.some((o) => o.id === `point:${p.id}`)) out.push({ id: `point:${p.id}`, who: counselFor(c, p.party), label: p.label });
  }
  // Points that never got on the record: argument, not evidence. A couple at most.
  const rng = stream(seed, `bench-reasons:${issue}`);
  const points = c.closing.filter((p) => p.issue === issue && !t.supported(p.party, p.needs));
  for (let n = 0; n < 2 && points.length; n++) {
    const p = points.splice(Math.floor(rng.next() * points.length), 1)[0]!;
    out.push({ id: `point:${p.id}`, who: counselFor(c, p.party), label: p.label });
  }
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  const burden =
    c.verdictBy === 'panel'
      ? "The appellant hasn't shown an error that could have changed the result"
      : c.kind === 'criminal'
        ? 'The Crown has not proved it beyond a reasonable doubt'
        : 'The plaintiff has not proved it on the balance of probabilities';
  out.push({ id: AGREED, who: '', label: 'It was never really in dispute' });
  out.push({ id: BURDEN, who: '', label: burden });
  return out;
}

/** What the reason id refers to, in words, for the appeal court. */
function reasonWords(c: CaseFile, trial: TrialState, id: string): string {
  if (id === AGREED) return 'the issue never being in dispute, when it was';
  if (id.startsWith('point:')) {
    const p = c.closing.find((x) => x.id === id.slice('point:'.length));
    return p ? `"${p.label}", a point that was never proved` : 'a point that was never proved';
  }
  const item = recordItem(c, id);
  if (!item) return 'something that is not evidence';
  // An exhibit goes by its name; an answer by the question's topic, in quotes.
  const what = (lead: string): string => (id.startsWith('exhibit:') ? midSentence(item.label) : id.startsWith('broken:') ? item.label : `${lead}${quoted(item.label)}`);
  return trial.record.includes(id) ? what(`${item.who}'s answer on `) : `${what(`${item.who}'s answer on `)}, which was struck`;
}

/**
 * The errors in a set of findings. A finding past `close` points from the bar
 * on the wrong side is unreasonable (except a criminal acquittal: the Crown
 * can't appeal the weighing of the evidence). A reason that isn't in the
 * record (nor the burden of proof) relies on something that isn't evidence.
 */
export function findingErrors(c: CaseFile, trial: TrialState, findings: Finding[]): FindingError[] {
  const bar = threshold(c);
  const { close } = TUNING.bench.findings;
  const heard = new Set(trial.record);
  const out: FindingError[] = [];
  for (const f of findings) {
    const p = trial.proof[f.issue] ?? 0;
    const against: Party = f.proved ? 'defence' : 'claim';
    if (f.proved ? p < bar - close : c.kind === 'civil' && p >= bar + close) out.push({ kind: 'unreasonable-finding', issue: f.issue, against });
    for (const r of f.reasons) {
      const sound = r === BURDEN || (r === AGREED ? undisputed(c, f.issue) : heard.has(r) || onRecord(c, trial, r));
      if (!sound) out.push({ kind: 'reason-not-evidence', issue: f.issue, reason: r, against });
    }
  }
  return out;
}

// -----------------------------------------------------------------------------
// The appeal from the bench

/** How good a result is for a side: higher is better. */
function rank(party: Party, v: Pick<Verdict, 'result'>): number {
  return v.result === 'partial' ? 1 : v.result === party ? 2 : 0;
}

// -----------------------------------------------------------------------------
// The jury charge

/** How a bloc's vote sits for a side: higher is better. */
function voteRank(party: Party, v: string): number {
  const r = v === 'lesser' ? 1 : v === 'guilty' ? 2 : 0;
  return party === 'claim' ? r : 2 - r;
}

/** The jury's verdict under a charge, from a board and a jury as heard (both left as they are). */
function chargedVerdict(c: CaseFile, trial: TrialState, proof: Record<string, number>, jury: NonNullable<TrialState['jury']>, given: readonly InstructionId[]): Verdict {
  const charged = chargeJury(c, trial, jury, given);
  return decideVerdict(c, proof, charged.jury, charged.vote);
}

/**
 * Which way an error leans with nothing else to go on: most gaps in a
 * charge hurt the accused; counsel's unproved points help whoever made them;
 * an impeachment taken as proof helps the side that impeached.
 */
function chargeLean(c: CaseFile, trial: TrialState, id: InstructionId): Party {
  const sum = (effects: Effects[]): number => effects.reduce((n, e) => n + Object.values(e).reduce((a, d) => a + d, 0), 0);
  if (id === 'not-evidence') {
    const deltas = (trial.bench?.points ?? []).filter((p) => !p.proved).map((p) => c.closing.find((x) => x.id === p.id)).filter((x) => !!x);
    return sum(deltas.map((x) => ({ [x.issue]: x.delta }))) > 0 ? 'defence' : 'claim';
  }
  if (id === 'prior') {
    const lines = trial.record.filter((r) => r.startsWith('impeached:')).map((r) => c.witnesses.flatMap((w) => w.cross).find((x) => `impeached:${x.id}` === r));
    return sum(lines.filter((x) => !!x).map((x) => x.effects)) > 0 ? 'defence' : 'claim';
  }
  return 'defence';
}

/**
 * What went wrong in a charge: each needed instruction left out, each wrong
 * one given. Each error is against the side that would have done better
 * with it put right; if neither would, the side it leans against.
 * Instructions given that this trial didn't need (say, the right to silence
 * when the accused testified) are surplus, not errors.
 */
export function chargeErrors(c: CaseFile, trial: TrialState, given: readonly InstructionId[]): ChargeError[] {
  const has = new Set(given);
  const errs: { kind: ChargeError['kind']; instruction: InstructionId }[] = [
    ...[...needed(c, trial)].filter((id) => !has.has(id)).map((id) => ({ kind: 'charge-missing' as const, instruction: id })),
    ...WRONG.filter((id) => has.has(id)).map((id) => ({ kind: 'charge-wrong' as const, instruction: id })),
  ];
  if (!errs.length || !trial.jury) return errs.map((e) => ({ ...e, against: chargeLean(c, trial, e.instruction) }));
  const jury = trial.jury;
  const actual = chargedVerdict(c, trial, trial.proof, jury, given);
  return errs.map((e) => {
    const fixed = chargedVerdict(c, trial, trial.proof, jury, corrected(given, [e]));
    const gain = (p: Party): boolean => rank(p, fixed) > rank(p, actual);
    const against: Party = gain('defence') ? 'defence' : gain('claim') ? 'claim' : chargeLean(c, trial, e.instruction);
    return { ...e, against };
  });
}

// -----------------------------------------------------------------------------
// The pre-charge conference

/**
 * What one side says about the judge's draft charge at the pre-charge
 * conference: add an instruction, or take one out. Counsel are usually right
 * and sometimes not: a side may ask for what suits it rather than what the
 * law needs, so the judge still decides.
 */
export interface Submission {
  party: Party;
  instruction: InstructionId;
  ask: 'add' | 'remove';
  /** What counsel say, in one or two sentences. */
  text: string;
}

/** The conference, once held: the draft counsel saw and what they said. */
export interface Conference {
  draft: InstructionId[];
  submissions: Submission[];
}

/** Is a submission right in law: an instruction this trial needs added, or a wrong one taken out? */
export function soundSubmission(c: CaseFile, trial: TrialState, s: Submission): boolean {
  if (s.ask === 'remove') return WRONG.includes(s.instruction);
  return needed(c, trial).has(s.instruction);
}

const SIDE = (c: CaseFile, p: Party): string => (p === 'claim' ? (c.kind === 'criminal' ? 'The Crown' : 'The plaintiff') : c.kind === 'criminal' ? 'The defence' : 'The defendant');

/** What counsel say for each submission (the side's name goes first). */
function submissionText(c: CaseFile, s: Omit<Submission, 'text'>): string {
  const side = SIDE(c, s.party);
  const theirs = s.party === 'claim' ? "the defence's" : "the Crown's";
  if (s.ask === 'add') {
    switch (s.instruction) {
      case 'burden':
        return `${side} asks for the presumption of innocence and proof beyond a reasonable doubt. No jury should retire without it.`;
      case 'elements':
        return `${side} asks you to tell the jury what the Crown has to prove, one element at a time.`;
      case 'lesser':
        return `${side} asks you to leave the lesser offence to the jury: ${c.lesser?.label.toLowerCase() ?? 'the included offence'}. The evidence leaves room for it.`;
      case 'not-evidence':
        return `${side} asks you to remind the jury that closing addresses are not evidence. Parts of ${theirs} closing went further than any witness did.`;
      case 'prior':
        return `${side} asks for a limiting instruction on the earlier statement put to the witness. It goes to whether to believe the witness, not to what happened.`;
      case 'silence':
        return `${side} asks you to tell the jury the accused had every right not to testify, and that it can't count against them.`;
      case 'account':
        return `${side} asks for the instruction on the accused's evidence: if they believe it, or it leaves them in doubt, they must acquit.`;
      case 'wrong-prefer':
        return `${side} asks you to put it plainly: this comes down to whose account the jury prefers, the accused's or the Crown witnesses'.`;
      case 'wrong-silence':
        return `${side} asks you to tell the jury they can consider that the accused never offered an explanation.`;
      case 'wrong-likely':
        return `${side} asks you to tell the jury they may convict if they think it likely the accused did it.`;
    }
  }
  switch (s.instruction) {
    case 'wrong-likely':
      return `${side} objects to telling the jury they may convict if guilt is likely. Likely is not beyond a reasonable doubt.`;
    case 'wrong-silence':
      return `${side} objects to inviting the jury to ask why the accused didn't explain. The accused had the right to stay silent, and the jury can't hold it against them.`;
    case 'wrong-prefer':
      return `${side} objects to asking the jury which story they prefer. A criminal trial isn't a contest between two accounts: the question is reasonable doubt.`;
    case 'account':
      return `${side} asks you to leave out the instruction on the accused's evidence. The jury heard the accused like any other witness and can weigh that evidence the same way.`;
    case 'prior':
      return `${side} asks you to leave out the instruction on the earlier statement. The jury watched the witness change the story and can draw their own conclusions.`;
    case 'not-evidence':
      return `${side} asks you not to single out the closings. The jury knows the difference between argument and evidence.`;
    default:
      return `${side} asks you to leave out the instruction on ${s.instruction}.`;
  }
}

/**
 * The pre-charge conference (docs/BENCH.md section 15): counsel see the
 * judge's draft before the jury does, as a judge holds one before charging
 * in a real trial. The side an instruction helps asks for it when it's
 * missing (`askMissing`); the defence objects to a wrong one in the draft
 * (`objectWrong`); and now and then (`misguided`) one side asks for what
 * suits it instead: to take out an instruction the trial needs, or to add
 * one that misstates the law. Seeded, so the same draft hears the same
 * submissions.
 */
export function precharge(c: CaseFile, trial: TrialState, draft: readonly InstructionId[], seed: string): Submission[] {
  const k = TUNING.bench.precharge;
  const rng = stream(seed, 'bench-precharge');
  const has = new Set(draft);
  const need = needed(c, trial);
  const out: Omit<Submission, 'text'>[] = [];
  for (const id of need) if (!has.has(id) && rng.chance(k.askMissing)) out.push({ party: chargeLean(c, trial, id), instruction: id, ask: 'add' });
  for (const id of WRONG) if (has.has(id) && rng.chance(k.objectWrong)) out.push({ party: 'defence', instruction: id, ask: 'remove' });
  if (rng.chance(k.misguided)) {
    const model = new Set(modelCharge(c));
    const testified = need.has('account');
    const misguided: Omit<Submission, 'text'>[] = [
      // the side an instruction doesn't help asks for it to go
      ...[...need].filter((id) => has.has(id) && !model.has(id)).map((id) => ({ party: other(chargeLean(c, trial, id)), instruction: id, ask: 'remove' as const })),
      // the Crown asks for a wrong one that suits it
      ...(testified ? (['wrong-prefer'] as const) : (['wrong-silence'] as const)).filter((id) => !has.has(id)).map((id) => ({ party: 'claim' as Party, instruction: id, ask: 'add' as const })),
    ].filter((m) => !out.some((o) => o.instruction === m.instruction));
    if (misguided.length) out.push(rng.pick(misguided));
  }
  // The Crown speaks first, then the defence.
  out.sort((a, b) => (a.party === b.party ? 0 : a.party === 'claim' ? -1 : 1));
  return out.map((s) => ({ ...s, text: submissionText(c, s) }));
}

// -----------------------------------------------------------------------------
// Running the courtroom

/** Step-ins the judge made against each side. */
export function fairnessCount(trial: TrialState): Record<Party, number> {
  const n = { claim: 0, defence: 0 };
  for (const x of trial.bench?.stepIns ?? []) if (x.against) n[x.against]++;
  return n;
}

/**
 * The errors in running the courtroom: each wrong step-in, against the side
 * it hurt (a missed one is a lost point on the score, not a ground), and,
 * once the trial is over, the fairness count: `many` step-ins against one
 * side and `gap` more than against the other is a ground of its own,
 * however right each step-in was, as an appeal court asks whether the judge
 * entered the arena.
 */
export function stepInErrors(trial: TrialState): StepInError[] {
  const out: StepInError[] = [];
  const kind = (x: StepIn): StepInError['kind'] =>
    x.kind === 'move-on' ? 'cut-off' : x.kind === 'warn' ? 'warned-without-cause' : x.choice === 'refuse' ? 'recess-refused' : 'recess-granted';
  for (const x of trial.bench?.stepIns ?? []) {
    if (x.right || !x.against) continue;
    out.push({ kind: kind(x), against: x.against, ...(x.item ? { item: x.item } : {}), ...(x.witness ? { witness: x.witness } : {}) });
  }
  if (trial.verdict) {
    const n = fairnessCount(trial);
    const { many, gap } = TUNING.bench.fairness;
    for (const p of ['claim', 'defence'] as Party[]) if (n[p] >= many && n[p] - n[other(p)] >= gap) out.push({ kind: 'unfair-trial', against: p });
  }
  return out;
}

/** The words for a step-in error's ground of appeal. */
function stepInTitle(c: CaseFile, e: StepInError): string {
  // mid-sentence: "the plaintiff's counsel", "defence counsel" (the Crown keeps its capital)
  const who = counselFor(c, e.against).replace(/^The /, 'the ').replace(/^Defence/, 'defence');
  const name = e.witness ? castName(c, e.witness) : 'the witness';
  switch (e.kind) {
    case 'cut-off':
      return `The judge cut off ${who} before ${itemEffects(c, e.item ?? '')?.label ?? 'a line of questions'}, which was going somewhere`;
    case 'recess-refused':
      return `The judge refused ${who} the recess the rules allow for ${name}`;
    case 'recess-granted':
      return `The judge gave ${name} a second recess the rules don't allow`;
    case 'warned-without-cause':
      return `The judge warned ${who} in front of the court without cause`;
    case 'unfair-trial':
      return `The judge stepped in against ${who} so often that the trial was unfair`;
  }
}

/** The words for a charge error's ground of appeal. */
function chargeTitle(c: CaseFile, e: ChargeError): string {
  const ins = instructions(c, '').find((i) => i.id === e.instruction);
  if (e.kind === 'charge-wrong') return `The jury was wrongly told: “${ins?.text ?? e.instruction}”`;
  const label = ins ? ins.label.charAt(0).toLowerCase() + ins.label.slice(1) : e.instruction;
  return `The charge to the jury left out ${label}`;
}

/** What each error changes: effects to take back out (-1) or put back in (+1). */
export function changes(c: CaseFile, trial: TrialState, e: BenchError, prep: Prep): Move[] {
  const out: Move[] = [];
  const add = (id: string, sign: 1 | -1): void => {
    const item = itemEffects(c, id);
    if (item) out.push({ effects: item.effects, sign });
  };
  switch (e.kind) {
    case 'good-objection-overruled':
      add(e.item, -1); // the answer came in and shouldn't have
      break;
    case 'bad-objection-sustained':
      add(e.item, 1); // a proper answer was kept out
      break;
    case 'motion-denied-with-basis':
      for (const id of excludedItems(c, e.motion, trial)) add(id, -1);
      for (const id of stayedOut(c, e, prep)) add(id, 1);
      out.push(...shiftMove(c, e.motion, 1));
      break;
    case 'motion-granted-without-basis':
      for (const id of keptOut(c, e.motion, prep)) add(id, 1);
      // What only came in because of the ruling goes back out.
      for (const id of admittedItems(c, e.motion, other(e.against), () => true)) if (heardAt(trial, id)) add(id, -1);
      out.push(...shiftMove(c, e.motion, -1));
      break;
    case 'cut-off':
      if (e.item) add(e.item, 1); // the question would have been asked
      break;
    case 'unfair-trial':
      // Without the judge in the arena, every line cut off against that side would have been asked.
      for (const x of trial.bench?.stepIns ?? []) if (x.kind === 'move-on' && x.against === e.against && x.item) add(x.item, 1);
      break;
  }
  return out;
}

/** Did this answer, line or exhibit come in at trial? */
const heardAt = (trial: TrialState, id: string): boolean => trial.entered.includes(id) || trial.record.includes(`said:${id}`) || trial.record.includes(`impeached:${id}`);

/** What a wrongly refused motion kept out that the side bringing it could have used. */
function stayedOut(c: CaseFile, e: MotionError, prep: Prep): string[] {
  const known = knowsFor(c, prep, e.against);
  return admittedItems(c, e.motion, e.against, (needs) => needs.every((n) => known.has(n)));
}

/** What a motion kept out that the side it hurt could have put in (it had what each item needs). */
function keptOut(c: CaseFile, motion: string, prep: Prep): string[] {
  const out: string[] = [];
  const can = (party: Party, req: string[] | undefined): boolean => {
    const known = knowsFor(c, prep, party);
    return (req ?? []).every((r) => known.has(r));
  };
  for (const w of c.witnesses) {
    for (const t of w.direct) if (t.excludedBy === motion && can(w.calledBy, t.requires)) out.push(t.id);
    for (const x of w.cross) if (x.excludedBy === motion && can(other(w.calledBy), x.requires)) out.push(x.id);
  }
  for (const e of c.evidence) if (e.excludedBy === motion && can(e.side, e.requires)) out.push(e.id);
  return out;
}

/**
 * Decide the case again with the errors undone, from the appellant's side.
 * With a jury, the evidence errors are taken out of (or put back into) the
 * board and the jury decides again. Judge alone, the judge's own findings
 * stand unless the corrected evidence can no longer support one (it was
 * within reach of the bar, and now isn't), or the finding is itself under
 * appeal and the evidence doesn't bear it out: then it goes the other way.
 */
function weigh(c: CaseFile, trial: TrialState, appellant: Party, errs: BenchError[], prep: Prep, findings?: Finding[]): Strength {
  // (A jury charged from the bench decides again under the charge it was
  // given, with any charge errors under appeal put right.)
  if (!trial.verdict) return 'none';
  const moves = errs.flatMap((e) => changes(c, trial, e, prep));
  const proof = { ...trial.proof };
  const jury = trial.jury ? (JSON.parse(JSON.stringify(trial.jury)) as typeof trial.jury) : undefined;
  const moved = new Set<string>();
  for (const { effects, sign, opening } of moves) {
    for (const [issue, raw] of Object.entries(effects)) {
      if (!(issue in proof)) continue;
      const d = raw * sign;
      proof[issue] = Math.max(0, Math.min(100, (proof[issue] as number) + d));
      if (Math.abs(d) >= TUNING.appeal.material) moved.add(issue);
      for (const b of c.jury?.blocs ?? []) {
        const s = jury?.[b.id];
        if (s && issue in s.proof) s.proof[issue] = Math.max(0, Math.min(100, (s.proof[issue] as number) + d * (opening ? 1 : hearing(b, s, issue))));
      }
    }
  }
  // The curative proviso: an error that moved the evidence a long way still
  // made no real difference when, put right, the issue would sit far from the
  // bar either way (the evidence was overwhelming). Material only when an
  // issue it moved would have ended near the bar.
  const bar = threshold(c);
  const near = [...moved].some((issue) => Math.abs((proof[issue] ?? 0) - bar) < TUNING.bench.overwhelming);
  // Judge alone, the reasons show what the judge relied on: evidence wrongly
  // let in that no finding rests on made no real difference. (A jury gives
  // no reasons, so with a jury nobody can tell.) Evidence wrongly kept out
  // the judge never weighed at all, so it still counts.
  const material = near && (!findings || errs.some((e) => e.kind !== 'good-objection-overruled' && (e.kind !== 'motion-denied-with-basis' || stayedOut(c, e, prep).length > 0)) || relied(c, trial, errs, findings));
  let again: Verdict;
  let flipped = false;
  let far = false;
  if (findings) {
    const { close, unreasonable } = TUNING.bench.findings;
    const holds = (proved: boolean, p: number): boolean => (proved ? p >= bar - close : p < bar + close);
    const appealed = new Set(errs.filter(isFindingError).map((e) => e.issue));
    const proved: Record<string, boolean> = {};
    for (const f of findings) {
      const was = holds(f.proved, trial.proof[f.issue] ?? 0);
      const now = holds(f.proved, proof[f.issue] ?? 0);
      const flip = appealed.has(f.issue) ? !now : was && !now;
      proved[f.issue] = flip ? !f.proved : f.proved;
      if (flip) {
        flipped = true;
        if (Math.abs((proof[f.issue] ?? 0) - bar) >= unreasonable) far = true;
      }
    }
    again = verdictFromFindings(c, proved);
  } else if (trial.bench?.charge && jury) {
    const charge = errs.filter(isChargeError);
    again = chargedVerdict(c, trial, proof, jury, corrected(trial.bench.charge, charge));
    if (charge.length) {
      // The jury might have gone the other way: a bloc's vote moves toward the appellant.
      const was = trial.verdict.jury?.votes ?? {};
      const shift = Object.entries(again.jury?.votes ?? {}).some(([b, v]) => voteRank(appellant, v) > voteRank(appellant, was[b] ?? v));
      // A misdirection on reasonable doubt goes to the heart of a criminal trial: never only slight.
      // Nor is an error counsel raised at the conference and the judge let stand: the judge was told.
      const core = charge.some((e) => e.instruction === 'burden' || e.instruction === 'wrong-likely' || e.raised);
      if (rank(appellant, again) > rank(appellant, trial.verdict)) return 'decisive';
      if (shift || core || material) return 'material';
      return 'slight';
    }
  } else {
    again = decideVerdict(c, proof, jury);
  }
  if (rank(appellant, again) > rank(appellant, trial.verdict)) return moves.length || far ? 'decisive' : 'material';
  // A trial that looks unfair is never only slight.
  if (material || flipped || errs.some((e) => e.kind === 'unfair-trial')) return 'material';
  // An evidence error that changed nothing (say, a motion over evidence that never came in) is no ground at all.
  return moves.length || errs.some(isFindingError) || errs.some(isStepInError) ? 'slight' : 'none';
}

/** Does any finding rest on evidence that one of these errors let in? */
function relied(c: CaseFile, trial: TrialState, errs: BenchError[], findings: Finding[]): boolean {
  const letIn = new Set(errs.flatMap((e) => (e.kind === 'good-objection-overruled' ? [e.item] : e.kind === 'motion-denied-with-basis' ? excludedItems(c, e.motion, trial) : [])));
  return findings.some((f) => f.reasons.some((r) => letIn.has(r.slice(r.indexOf(':') + 1))));
}

const isMotionError = (e: BenchError): e is MotionError => e.kind === 'motion-granted-without-basis' || e.kind === 'motion-denied-with-basis';
const isFindingError = (e: BenchError): e is FindingError => e.kind === 'unreasonable-finding' || e.kind === 'reason-not-evidence';
const isChargeError = (e: BenchError): e is ChargeError => e.kind === 'charge-missing' || e.kind === 'charge-wrong';
const STEP_KINDS: readonly string[] = ['cut-off', 'recess-refused', 'recess-granted', 'warned-without-cause', 'unfair-trial'];
const isStepInError = (e: BenchError): e is StepInError => STEP_KINDS.includes(e.kind);

function title(c: CaseFile, e: BenchError, trial: TrialState): string {
  if (isChargeError(e)) return chargeTitle(c, e);
  if (isStepInError(e)) return stepInTitle(c, e);
  if (isFindingError(e)) {
    const name = quoted(c.issues.find((i) => i.id === e.issue)?.name ?? e.issue);
    if (e.kind === 'unreasonable-finding') return `The finding on ${name} can't be supported by the evidence`;
    return `The reasons on ${name} rely on ${reasonWords(c, trial, e.reason ?? '')}, which is not evidence`;
  }
  if (!isMotionError(e)) {
    const label = itemEffects(c, e.item)?.label ?? 'a question';
    return `The objection to ${label} should have been ${e.kind === 'good-objection-overruled' ? 'sustained' : 'overruled'}`;
  }
  const m = c.motions.find((x) => x.id === e.motion);
  const label = m ? m.label.charAt(0).toLowerCase() + m.label.slice(1) : 'the motion';
  return `The motion to ${label} should have been ${e.kind === 'motion-denied-with-basis' ? 'granted' : 'denied'}`;
}

const ORDER: Record<Strength, number> = { decisive: 3, material: 2, slight: 1, none: 0 };

/**
 * The losing side appeals on the errors that hurt it, strongest first (up to
 * TUNING.appeal.maxGrounds). A hung jury is a mistrial, so there is nothing to
 * appeal. After a split result (a lesser offence, a partial award) the side
 * hurt more by the judge's errors appeals. No errors against the loser: no
 * appeal. On a slight ground alone the loser files only sometimes
 * (TUNING.bench.appealSlight), unless `filed` (a trial below that is
 * already before the Court of Appeal).
 */
export function hearAppeal(c: CaseFile, trial: TrialState, errors: BenchError[], prep?: Prep, findings?: Finding[], filed = false): BenchAppeal | null {
  const v = trial.verdict;
  if (!v || v.jury?.hung) return null;
  const base: Prep = prep ?? { found: [], theory: '', granted: [] };
  const groundsFor = (party: Party): BenchGround[] =>
    errors
      .map((e, i) => ({ e, i }))
      .filter(({ e }) => e.against === party)
      .map(({ e, i }) => ({ error: i, title: title(c, e, trial), strength: weigh(c, trial, party, [e], base, findings) }))
      // An error that changed nothing is no ground at all: counsel leave it out.
      .filter((g) => g.strength !== 'none')
      .sort((a, b) => ORDER[b.strength] - ORDER[a.strength])
      .slice(0, TUNING.appeal.maxGrounds);
  let appellant: Party;
  if (v.result === 'partial') {
    const best = (p: Party): number => Math.max(-1, ...groundsFor(p).map((g) => ORDER[g.strength]));
    appellant = best('defence') >= best('claim') ? 'defence' : 'claim';
  } else {
    appellant = other(v.result);
  }
  const grounds = groundsFor(appellant);
  if (!grounds.length) return null;
  const lead = grounds[0] as BenchGround;
  // Several small errors can add up: the court also asks whether, taken
  // together, they could have changed the result.
  const all = errors.filter((e) => e.against === appellant);
  const together = grounds.length > 1 ? weigh(c, trial, appellant, all, base, findings) : lead.strength;
  const cumulative = ORDER[together] > ORDER[lead.strength];
  const strength = cumulative ? together : lead.strength;
  // On a slight ground alone, counsel advise most clients that an appeal
  // isn't worth what it costs: the side files with this chance.
  if (strength === 'slight' && !filed && !stream(trial.seed, 'bench-appeal-filed').chance(TUNING.bench.appealSlight)) return null;
  const chance = TUNING.appeal.chance[strength];
  const allowed = stream(trial.seed, 'bench-appeal').chance(chance);
  return { appellant, grounds, strength, chance, allowed, reasons: reasons(c, appellant, lead, strength, allowed, cumulative) };
}

function reasons(c: CaseFile, appellant: Party, lead: BenchGround, strength: Strength, allowed: boolean, cumulative: boolean): string {
  const point = lead.title.charAt(0).toLowerCase() + lead.title.slice(1);
  const who = appellant === 'claim' ? (c.kind === 'criminal' ? 'the Crown' : 'the plaintiff') : c.kind === 'criminal' ? 'the accused' : 'the defendant';
  if (allowed) {
    const what = cumulative ? 'the errors, taken together' : 'the error';
    const why = strength === 'decisive' ? `Without ${what}, the result would have been different.` : `The court cannot be sure the result would have been the same without ${what}.`;
    return `The appeal by ${who} is allowed: ${point}${cumulative ? ', and that was not the only error' : ''}. ${why} The judgment is set aside.`;
  }
  return `The appeal by ${who} is dismissed. The court agrees that ${point}, but ${cumulative ? 'even taken together, the errors' : 'the error'} made no difference to the result.`;
}

/** Is this reason on the record: evidence heard, or at the Court of Appeal a submission the record bears out? */
function onRecord(c: CaseFile, trial: TrialState | null, r: string): boolean {
  if (!trial) return false;
  if (r.startsWith('point:')) return c.verdictBy === 'panel' && (trial.bench?.points ?? []).some((p) => p.proved && `point:${p.id}` === r);
  return trial.record.includes(r);
}

/**
 * At the Court of Appeal nobody reviews the player's vote, so the score asks
 * how it holds up against the hearing: the right result (allowed if any
 * ground reached the bar, with a close call counting either way), with every
 * ground voted as the hearing bears out and every reason on the record
 * (standing); the right result with a slip on the way (harmless); or the
 * wrong result (overturned).
 */
function seatStanding(c: CaseFile, s: SittingState, groundsRight: number, reasonsSound: number, reasons: number): Standing {
  const findings = s.findings ?? [];
  const proof = s.trial?.proof ?? {};
  const bar = threshold(c);
  const { close } = TUNING.bench.findings;
  const allows = findings.some((f) => f.proved);
  const top = Math.max(...c.issues.map((i) => proof[i.id] ?? 0));
  const right = Math.abs(top - bar) < close || allows === top >= bar;
  if (!right) return 'overturned';
  return groundsRight === findings.length && reasonsSound === reasons ? 'standing' : 'harmless';
}

/** The sitting's score: the judgment's standing, and how many rulings were right. */
export function score(c: CaseFile, s: SittingState): BenchScore {
  const rulings = s.trial?.bench?.rulings ?? [];
  const ruled = s.motions.filter((m) => m.granted !== undefined);
  const findings = s.findings ?? [];
  const bar = threshold(c);
  const proof = s.trial?.proof ?? {};
  const reasons = findings.flatMap((f) => f.reasons.map((r) => (r === BURDEN ? !f.proved : r === AGREED ? f.proved && undisputed(c, f.issue) : onRecord(c, s.trial, r))));
  const findingsRight = findings.filter((f) => {
    const p = proof[f.issue] ?? 0;
    return Math.abs(p - bar) < TUNING.bench.findings.close || f.proved === p >= bar;
  }).length;
  const reasonsSound = reasons.filter(Boolean).length;
  const standing: Standing =
    c.verdictBy === 'panel' ? seatStanding(c, s, findingsRight, reasonsSound, reasons.length) : !s.appeal ? 'standing' : s.appeal.allowed ? 'overturned' : 'harmless';
  const steps = (s.trial?.bench?.stepIns ?? []).filter((x) => x.kind !== 'ask');
  const given = new Set(s.charge ?? []);
  const need = s.charge && s.trial ? [...needed(c, s.trial)] : [];
  // A right ruling for the wrong reason still stands, but costs a little.
  const reasoned = rulings.filter((r) => r.right && r.reason !== undefined);
  const wrongReasons = reasoned.filter((r) => !r.reasonRight).length;
  return {
    standing,
    points: Math.round(c.difficulty * TUNING.pointsPerDifficulty * TUNING.bench.score[standing] * Math.max(0, 1 - TUNING.bench.wrongReason * wrongReasons)),
    rulings: rulings.length,
    right: rulings.filter((r) => r.right).length,
    rulingReasons: reasoned.length,
    rulingReasonsRight: reasoned.length - wrongReasons,
    motions: ruled.length,
    motionsRight: ruled.filter((m) => m.granted === backed(m)).length,
    findings: findings.length,
    findingsRight,
    reasons: reasons.length,
    reasonsSound,
    charge: need.length,
    chargeGiven: need.filter((id) => given.has(id)).length,
    chargeWrong: WRONG.filter((id) => given.has(id)).length,
    stepIns: steps.length,
    stepInsRight: steps.filter((x) => x.right).length,
    fairness: s.trial ? fairnessCount(s.trial) : { claim: 0, defence: 0 },
  };
}

// -----------------------------------------------------------------------------
// Judge bots, for balance (tools/bench.ts) and tests

export type JudgePolicy = keyof typeof TUNING.bench.bots;

/** Sit a whole case with a judge bot that makes the right call with its policy's chance. */
export function sitCase(c: CaseFile, seed: string, policy: JudgePolicy, chair?: CounselStyle): BenchSitting {
  return judgeSitting(new BenchSitting(c, seed, undefined, chair ? { chair } : {}), policy);
}

/** A judge bot sits a sitting to the end, from wherever it stands. */
export function judgeSitting(sitting: BenchSitting, policy: JudgePolicy): BenchSitting {
  return judgeSittingAt(sitting, TUNING.bench.bots[policy], policy);
}

/**
 * A judge who makes the right call with chance `accuracy` sits a sitting to
 * the end. The judge bots use it, and so do the AI trial judges whose
 * judgments come up to the Court of Appeal (game/rules/review.ts), at their
 * own error rate. `name` keeps each judge's rolls on a stream of its own.
 */
export function judgeSittingAt(sitting: BenchSitting, accuracy: number, name: string): BenchSitting {
  const seed = sitting.state.seed;
  const rng = new Rng(`${seed}::judge::${name}`);
  const call = (right: boolean): boolean => (rng.chance(accuracy) ? right : !right);
  // Reasons roll on a stream of their own, so picking them leaves every call the same.
  const why = new Rng(`${seed}::reasons::${name}`);
  if (sitting.state.stage === 'motions') {
    for (const m of sitting.unruled()) sitting.ruleMotion(m.id, call(backed(m)));
    sitting.startTrial();
  }
  const t = sitting.trial;
  for (let guard = 0; guard < 500 && t.prompt !== 'done'; guard++) {
    if (t.prompt === 'findings' || t.prompt === 'vote') {
      sitting.find(botFindings(sitting, rng, accuracy));
      continue;
    }
    if (t.prompt === 'charge') {
      // A draft, then counsel on it, then the charge: each submission taken
      // up when it's right with the judge's chance (its own stream, so every
      // other call stays the same).
      const draft = new Set(botCharge(sitting, rng, accuracy));
      const heed = new Rng(`${seed}::conference::${name}`);
      for (const sub of sitting.conference([...draft])) {
        const follow = heed.chance(accuracy) ? soundSubmission(sitting.c, t.state, sub) : !soundSubmission(sitting.c, t.state, sub);
        if (!follow) continue;
        if (sub.ask === 'add') draft.add(sub.instruction);
        else draft.delete(sub.instruction);
      }
      sitting.charge([...draft]);
      continue;
    }
    if (t.prompt === 'step-in') {
      t.act({ type: 'step-in', choice: botStep(t, rng, call) });
      sitting.update();
      continue;
    }
    const p = pendingRuling(t);
    if (!p) throw new Error('Bench trial stopped without an objection to rule on');
    const sustain = call(p.right);
    t.act({ type: 'rule', sustain, ...(asksReason(sitting.c) ? { reason: botReason(t, sustain, why, accuracy) } : {}) });
    sitting.update();
  }
  if (t.prompt !== 'done') throw new Error('Bench trial did not finish');
  sitting.update();
  return sitting;
}

/**
 * A judge bot's findings: each issue found the way the board leans with its
 * policy's chance, and each finding given one reason: with the same chance,
 * evidence that helps the side found for (or the burden, for not proved);
 * otherwise any reason on the list.
 */
function botFindings(sitting: BenchSitting, rng: Rng, p: number): Finding[] {
  const c = sitting.c;
  const t = sitting.trial;
  const bar = threshold(c);
  const book = sitting.book();
  return c.issues.map((issue) => {
    const leans = (t.state.proof[issue.id] ?? 0) >= bar;
    const proved = rng.chance(p) ? leans : !leans;
    const side: Party = proved ? 'claim' : 'defence';
    const options = sitting.reasons(issue.id).filter((o) => o.id !== (proved ? BURDEN : AGREED));
    const good = (book.find((x) => x.issue === issue.id)?.entries ?? []).filter((e) => e.helps === side).map((e) => e.id);
    // At the Court of Appeal: the submissions on this ground the record bore out, for the side voted for.
    for (const m of c.verdictBy === 'panel' ? (t.state.bench?.points ?? []) : []) {
      const pt = m.proved ? c.closing.find((x) => x.id === m.id && x.issue === issue.id) : undefined;
      if (pt && helps(pt.delta) === side) good.push(`point:${pt.id}`);
    }
    if (!proved) good.push(BURDEN);
    else if (undisputed(c, issue.id)) good.push(AGREED);
    const reason = good.length && rng.chance(p) ? rng.pick(good) : rng.pick(options).id;
    return { issue: issue.id, proved, reasons: [reason] };
  });
}

/**
 * A judge bot's charge: each instruction the trial needs, given with its
 * policy's chance; each wrong one, given with the rest; the others (surplus,
 * harmless) at even odds.
 */
function botCharge(sitting: BenchSitting, rng: Rng, p: number): InstructionId[] {
  const need = needed(sitting.c, sitting.trial.state);
  const model = new Set(sitting.modelCharge());
  return sitting
    .instructions()
    .map((i) => i.id)
    // The model charge is already in place, and stays; the rest is the judge's call.
    .filter((id) => model.has(id) || rng.chance(need.has(id) ? p : WRONG.includes(id) ? 1 - p : 0.5));
}

/** A judge bot's reason for its ruling: the right one with its policy's chance, otherwise another on the list. */
function botReason(t: Trial, sustain: boolean, rng: Rng, p: number): string {
  const options = t.rulingReasons(sustain).map((r) => r.id);
  const pending = t.state.pending!;
  const right = rightRulingReason(pending.kind, pending.ground!, sustain);
  const wrong = options.filter((id) => id !== right);
  return rng.chance(p) || !wrong.length ? right : rng.pick(wrong);
}

/** A judge bot's call on a moment to step in: the right one with its policy's chance. */
function botStep(t: Trial, rng: Rng, call: (right: boolean) => boolean): StepChoice {
  const step = t.state.bench?.step;
  if (!step) throw new Error('No moment to step in');
  if (step.kind === 'move-on') return call(step.should) ? 'move-on' : 'let-go';
  if (step.kind === 'recess') return call(step.allowed) ? 'grant' : 'refuse';
  if (step.kind === 'ask') return 'ask'; // a question is never the wrong call
  const warn = (p: Party): StepChoice => (p === 'claim' ? 'warn-claim' : 'warn-defence');
  if (step.qualify.length) return call(true) ? warn(step.qualify[0] as Party) : 'carry-on';
  return call(true) ? 'carry-on' : warn(rng.pick(['claim', 'defence'] as Party[]));
}
