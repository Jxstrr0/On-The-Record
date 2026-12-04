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
//   3. The appeal: the side that lost looks at the judge's errors and appeals
//      on the strongest. The appeal court asks the question it asks of every
//      trial judge (game/rules/appeal.ts): without the error, would the result
//      have been different?
//   4. The score: the judgment stands, stands with a harmless error noted, or
//      is overturned.
//
// Everything is seeded from the sitting's seed, so a sitting replays exactly.

import { excludedItems, itemEffects, type Strength } from './appeal.ts';
import { CaseRun } from './caserun.ts';
import { hearing } from './jury.ts';
import { Rng, stream } from './rng.ts';
import { TUNING } from './tuning.ts';
import { Trial, type BenchRuling, type TrialError, type TrialState } from './trial.ts';
import type { CaseFile, CounselStyle, Effects, Motion, Party, Prep } from './types.ts';
import { decideVerdict, type Verdict } from './verdict.ts';

export type SittingStage = 'motions' | 'trial' | 'done';

/** A motion's ruling went the wrong way (only a judge on the bench makes these). */
export interface MotionError {
  kind: 'motion-granted-without-basis' | 'motion-denied-with-basis';
  motion: string;
  /** The side the error hurt. */
  against: Party;
}

export type BenchError = TrialError | MotionError;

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
  /** Motions ruled on, and how many were the right call. */
  motions: number;
  motionsRight: number;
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
  errors: MotionError[];
  trial: TrialState | null;
  appeal: BenchAppeal | null;
  score: BenchScore | null;
}

const other = (p: Party): Party => (p === 'claim' ? 'defence' : 'claim');
const STYLES: CounselStyle[] = ['grinder', 'showman', 'technician'];

/** Can this case be sat from the bench? Trials only: the Court of Appeal seat comes later (docs/BENCH.md step 6). */
export function benchable(c: CaseFile): boolean {
  return c.court !== 'appeal' && c.verdictBy !== 'panel';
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

  constructor(c: CaseFile, seed: string, saved?: SittingState, opts: { chair?: CounselStyle } = {}) {
    if (!benchable(c)) throw new Error(`${c.id} can't be sat from the bench yet`);
    this.c = c;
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
    this.state.appeal = hearAppeal(this.c, t.state, this.errors(), this.state.prep);
    this.state.score = score(this.c, this.state);
  }

  /** Every error the judge made, motions first. */
  errors(): BenchError[] {
    return [...this.state.errors, ...(this.state.trial?.errors ?? [])];
  }

  rulings(): BenchRuling[] {
    return this.state.trial?.bench?.rulings ?? [];
  }
}

// -----------------------------------------------------------------------------
// The appeal from the bench

/** How good a result is for a side: higher is better. */
function rank(party: Party, v: Pick<Verdict, 'result'>): number {
  return v.result === 'partial' ? 1 : v.result === party ? 2 : 0;
}

/** What each error changes: effects to take back out (-1) or put back in (+1). */
function changes(c: CaseFile, trial: TrialState, e: BenchError, prep: Prep): { effects: Effects; sign: 1 | -1 }[] {
  const out: { effects: Effects; sign: 1 | -1 }[] = [];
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
      break;
    case 'motion-granted-without-basis':
      for (const id of keptOut(c, e.motion, prep)) add(id, 1);
      break;
  }
  return out;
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

/** Decide the case again with the error undone, from the appellant's side. */
function weigh(c: CaseFile, trial: TrialState, appellant: Party, moves: { effects: Effects; sign: 1 | -1 }[]): Strength {
  if (!trial.verdict) return 'none';
  const proof = { ...trial.proof };
  const jury = trial.jury ? (JSON.parse(JSON.stringify(trial.jury)) as typeof trial.jury) : undefined;
  let biggest = 0;
  for (const { effects, sign } of moves) {
    for (const [issue, raw] of Object.entries(effects)) {
      if (!(issue in proof)) continue;
      const d = raw * sign;
      proof[issue] = Math.max(0, Math.min(100, (proof[issue] as number) + d));
      biggest = Math.max(biggest, Math.abs(d));
      for (const b of c.jury?.blocs ?? []) {
        const s = jury?.[b.id];
        if (s && issue in s.proof) s.proof[issue] = Math.max(0, Math.min(100, (s.proof[issue] as number) + d * hearing(b, s, issue)));
      }
    }
  }
  const again = decideVerdict(c, proof, jury);
  if (rank(appellant, again) > rank(appellant, trial.verdict)) return 'decisive';
  if (biggest >= TUNING.appeal.material) return 'material';
  return moves.length ? 'slight' : 'none';
}

const isMotionError = (e: BenchError): e is MotionError => e.kind === 'motion-granted-without-basis' || e.kind === 'motion-denied-with-basis';

function title(c: CaseFile, e: BenchError): string {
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
 * appeal.
 */
export function hearAppeal(c: CaseFile, trial: TrialState, errors: BenchError[], prep?: Prep): BenchAppeal | null {
  const v = trial.verdict;
  if (!v || v.jury?.hung) return null;
  const base: Prep = prep ?? { found: [], theory: '', granted: [] };
  const groundsFor = (party: Party): BenchGround[] =>
    errors
      .map((e, i) => ({ e, i }))
      .filter(({ e }) => e.against === party)
      .map(({ e, i }) => ({ error: i, title: title(c, e), strength: weigh(c, trial, party, changes(c, trial, e, base)) }))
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
  const all = errors.filter((e) => e.against === appellant).flatMap((e) => changes(c, trial, e, base));
  const together = grounds.length > 1 ? weigh(c, trial, appellant, all) : lead.strength;
  const cumulative = ORDER[together] > ORDER[lead.strength];
  const strength = cumulative ? together : lead.strength;
  const chance = TUNING.appeal.chance[strength];
  const allowed = stream(trial.seed, 'bench-appeal').chance(chance);
  return { appellant, grounds, chance, allowed, reasons: reasons(c, appellant, lead, strength, allowed, cumulative) };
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

/** The sitting's score: the judgment's standing, and how many rulings were right. */
export function score(c: CaseFile, s: SittingState): BenchScore {
  const standing: Standing = !s.appeal ? 'standing' : s.appeal.allowed ? 'overturned' : 'harmless';
  const rulings = s.trial?.bench?.rulings ?? [];
  const ruled = s.motions.filter((m) => m.granted !== undefined);
  return {
    standing,
    points: Math.round(c.difficulty * TUNING.pointsPerDifficulty * TUNING.bench.score[standing]),
    rulings: rulings.length,
    right: rulings.filter((r) => r.right).length,
    motions: ruled.length,
    motionsRight: ruled.filter((m) => m.granted === backed(m)).length,
  };
}

// -----------------------------------------------------------------------------
// Judge bots, for balance (tools/bench.ts) and tests

export type JudgePolicy = keyof typeof TUNING.bench.bots;

/** Sit a whole case with a judge bot that makes the right call with its policy's chance. */
export function sitCase(c: CaseFile, seed: string, policy: JudgePolicy, chair?: CounselStyle): BenchSitting {
  const sitting = new BenchSitting(c, seed, undefined, chair ? { chair } : {});
  const rng = new Rng(`${seed}::judge::${policy}`);
  const call = (right: boolean): boolean => (rng.chance(TUNING.bench.bots[policy]) ? right : !right);
  for (const m of sitting.unruled()) sitting.ruleMotion(m.id, call(backed(m)));
  const t = sitting.startTrial();
  for (let guard = 0; guard < 500 && t.prompt !== 'done'; guard++) {
    const p = pendingRuling(t);
    if (!p) throw new Error('Bench trial stopped without an objection to rule on');
    t.act({ type: 'rule', sustain: call(p.right) });
    sitting.update();
  }
  if (t.prompt !== 'done') throw new Error('Bench trial did not finish');
  sitting.update();
  return sitting;
}
