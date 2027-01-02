// The trial engine: action-point rounds on an issues board.
// See docs/HANDOFF.md section 4 and docs/TRIAL-RULES.md.
//
// A Trial holds one case, the player's prep and a plain-JSON state (so it can
// be saved and replayed). The player acts through `act()`; opposing counsel
// acts on its own inside `run()` until the player has a decision to make.
// `choices()` lists what the player can do right now.

import { midSentence } from './appeal.ts';
import { chooseOpponentAction, chooseOpponentThemes, opponentAnswer, opponentClosing, opponentObjects, opponentRecesses } from './opponent.ts';
import { hasPanel, panelDecision, seatPanel } from './panel.ts';
import { Rng, stream, type RngState } from './rng.ts';
import { GROUNDS, MISREAD, REASON, STOCK, STOCK_KEY, stockId } from './stock.ts';
import { TUNING } from './tuning.ts';
import { decideVerdict, verdictFromFindings, verdictFromPanel, type Verdict } from './verdict.ts';
import { chargeJury, type InstructionId, type PointMade } from './charge.ts';
import { cueText, hasJury, hear, initJury, react, type JuryCue, type JuryEvent, type JuryState } from './jury.ts';
import type { CaseFile, CounselStyle, CrossLine, Effects, Emotion, Evidence, Ground, Motion, PanelAnswer, PanelQuestion, Party, Prep, Requires, Testimony, Theme, Witness } from './types.ts';

export type Phase = 'opening' | 'claim-case' | 'defence-case' | 'closing' | 'verdict';

export interface WitnessState {
  composure: number;
  credibility: number;
  /** Testimony ids heard (answered). */
  heard: string[];
  /** Testimony and cross line ids used up (answered or struck). */
  used: string[];
  closedGroups: string[];
  broken: boolean;
  called: boolean;
  /** AP each side has spent on this witness (opposing counsel paces itself with it). */
  spent: Partial<Record<Party, number>>;
  /** Presses they denied that the player can prove: waiting to be put to them. */
  denied?: string[];
}

/** A question waiting for the other side to object or let it go. */
export interface Pending {
  asker: Party;
  kind: 'testimony' | 'cross';
  id: string;
  /** Bench mode: counsel have objected on this ground, and the judge (the player) must rule. */
  ground?: Ground;
}

/**
 * A judge's mistake at trial, for the appeal. In a career trial only the
 * first kind happens (the judge's `errorRate`). In Bench mode the player is
 * the judge and can make either.
 */
export interface TrialError {
  /** good-objection-overruled: a proper objection was overruled, so the answer came in.
   *  bad-objection-sustained: an objection with no basis was sustained, so a proper answer was kept out. */
  kind: 'good-objection-overruled' | 'bad-objection-sustained';
  /** The side the error hurt. */
  against: Party;
  ground: Ground;
  item: string;
  witness: string;
}

/** How a side's actions for one part of the trial were worked out (shown when the part starts). */
export interface ApBudget {
  /** The starting amount (or the case's own number for this part). */
  base: number;
  /** Witnesses in this part, and the actions each one adds. */
  witnesses: number;
  perWitness: number;
  /** Added or taken away by the judge's patience with this side. */
  patience: number;
  /** A mentored junior in the second chair. */
  junior: number;
  total: number;
}

export interface TrialEvent {
  /** `tally`: a side's patience moved (`patience`, with why in `text`). */
  kind: 'line' | 'ruling' | 'proof' | 'phase' | 'note' | 'verdict' | 'jury' | 'tally';
  text: string;
  /** Jury reactions: the bloc ("all" for the whole jury), what they do, and toward which side. */
  bloc?: string;
  cue?: JuryCue;
  toward?: Party;
  speaker?: string;
  lineId?: string;
  emotion?: Emotion;
  effects?: Effects;
  /** `tally`: whose patience moved, and by how much. */
  party?: Party;
  patience?: number;
  /** `phase`: each side's actions for this part, and how they were worked out. */
  budget?: Record<Party, ApBudget>;
}

export interface TrialState {
  caseId: string;
  seed: string;
  rng: RngState;
  phase: Phase;
  proof: Record<string, number>;
  ap: Record<Party, number>;
  patience: Record<Party, number>;
  themes: Record<Party, string[]>;
  witnesses: Record<string, WitnessState>;
  entered: string[];
  /** Everything established in court, as knowledge ids. */
  record: string[];
  recessUsed: Record<Party, boolean>;
  rested: Record<Party, boolean>;
  stand: string | null;
  exam: 'direct' | 'cross' | null;
  pending: Pending | null;
  closed: Record<Party, boolean>;
  errors: TrialError[];
  log: TrialEvent[];
  verdict: Verdict | null;
  /** How the player behaved in front of the judge, for judge memory (game/rules/memory.ts). */
  conduct?: Conduct;
  /** Each jury bloc's attention, lean and own copy of the board (jury trials only).
   *  At the Court of Appeal, one "bloc" per justice (game/rules/panel.ts). */
  jury?: JuryState;
  /** Court of Appeal: a question from the bench waiting for the player's answer,
   *  and the submissions still to make after it. */
  question?: { id: string; queue: string[] } | null;
  /** Court of Appeal: questions already asked. */
  asked?: string[];
  /** Bench mode: the player is the judge (docs/BENCH.md). */
  bench?: BenchState;
}

/**
 * Bench mode (docs/BENCH.md): the player is the judge and AI counsel sit at
 * both tables. `chair` is the style of the counsel in the chair the player
 * sits in during a career.
 */
export interface BenchState {
  chair: CounselStyle;
  /** Every objection the judge ruled on, in order. */
  rulings: BenchRuling[];
  /** Every closing point counsel made, and whether the record bore it out (for the jury charge). */
  points?: PointMade[];
  /** The instructions the judge gave the jury (game/rules/charge.ts). */
  charge?: InstructionId[];
  /** Running the courtroom (docs/BENCH.md section 4): every moment the judge could step in, and what they did. */
  stepIns?: StepIn[];
  /** A moment waiting for the judge: step in or not. */
  step?: PendingStep | null;
  /** Improper questions each side asked that nobody objected to, since the judge last warned it. */
  unobjected?: Record<Party, number>;
  /** Improper questions asked (objected to or not) since the judge last had the chance to warn counsel. */
  improperSince?: number;
  /** Sides the judge has warned: they ask no more improper questions. */
  warned?: Party[];
}

/**
 * A moment the judge (the player) can step in, waiting for the call. The
 * right call is kept here for the judge bots and the score; the screens
 * never show it.
 */
export type PendingStep =
  /** Counsel is about to ask this. "Move on, Counsel" is right when `should`. */
  | { kind: 'move-on'; asker: Party; exam: 'testimony' | 'cross'; id: string; should: boolean }
  /** `party` asks for a recess for its witness; the rules allow it when `allowed`. */
  | { kind: 'recess'; party: Party; allowed: boolean }
  /** A witness has stepped down: the judge may warn counsel. `qualify`: the sides it would be right to warn. */
  | { kind: 'warn'; qualify: Party[] }
  /** Court of Appeal, presiding: the question the player's seat may put to `party` after its submission, and the submissions still to make. */
  | { kind: 'ask'; id: string; party: Party; queue: string[] };

export type StepChoice = 'move-on' | 'let-go' | 'grant' | 'refuse' | 'warn-claim' | 'warn-defence' | 'carry-on' | 'ask' | 'pass';

/** One moment the judge could step in, once decided. */
export interface StepIn {
  kind: PendingStep['kind'];
  choice: StepChoice;
  /** Was it the right call? */
  right: boolean;
  /** The side the judge stepped in against (null when the judge stayed out, or granted a recess the rules allow). */
  against: Party | null;
  /** Move on: the question cut off, and the witness. Recess: the witness. */
  item?: string;
  witness?: string;
}

export interface BenchRuling {
  /** The side that asked the question objected to. */
  asker: Party;
  kind: 'testimony' | 'cross';
  item: string;
  witness: string;
  ground: Ground;
  sustained: boolean;
  /** Was it the right call? */
  right: boolean;
  /** The reason the judge picked for it (a `RulingReason` id), when the screen asked for one. */
  reason?: string;
  /** A right call with the right reason (only when a reason was picked). */
  reasonRight?: boolean;
}

/**
 * A reason the judge can give for a ruling on the bench (docs/BENCH.md
 * section 3). Ids: `sustained:<ground>` and `wrong:<ground>` (the stock
 * reasons for sustaining, and for overruling because the question isn't
 * improper on that ground), `cross` (counsel may lead on cross), and
 * `misread:sustain:<ground>` / `misread:overrule:<ground>` (reasons that
 * sound right and misread the law).
 */
export interface RulingReason {
  id: string;
  text: string;
}

const isGround = (g: string | undefined): g is Ground => !!g && (GROUNDS as string[]).includes(g);

/** The words of a ruling reason, or null for an id that isn't one. */
export function rulingReasonText(id: string): string | null {
  const [a, b, c] = id.split(':');
  if (a === 'cross' && b === undefined) return REASON.leadingOnCross;
  if (a === 'sustained' && isGround(b) && c === undefined) return REASON.sustained[b];
  if (a === 'wrong' && isGround(b) && c === undefined) return REASON.wrongGround[b];
  if (a === 'misread' && (b === 'sustain' || b === 'overrule') && isGround(c)) return MISREAD[b][c];
  return null;
}

/** The right reason for a ruling: why the objection is sustained, or why it fails. */
export function rightRulingReason(kind: 'testimony' | 'cross', ground: Ground, sustain: boolean): string {
  if (sustain) return `sustained:${ground}`;
  return ground === 'leading' && kind === 'cross' ? 'cross' : `wrong:${ground}`;
}

/** The player's conduct in this trial. */
export interface Conduct {
  /** The player's patience when the trial opened. */
  start: number;
  bullied: number;
  overruled: number;
}

export type Action =
  | { type: 'themes'; ids: string[] }
  | { type: 'call'; witness: string }
  | { type: 'ask'; id: string }
  | { type: 'cross'; id: string }
  /** Cross: ask the other side's witness a direct question they were never asked, so an impeachment can follow. */
  | { type: 'pin'; id: string }
  /** Cross: confront a witness who denied a press with what the player found. */
  | { type: 'put'; id: string }
  | { type: 'exhibit'; id: string }
  | { type: 'object'; ground: Ground }
  | { type: 'allow' }
  | { type: 'recess' }
  | { type: 'finish' }
  | { type: 'rest' }
  | { type: 'close'; ids: string[] }
  | { type: 'answer'; id: string }
  /** Bench mode: the judge rules on the objection in front of them. */
  | { type: 'rule'; sustain: boolean; reason?: string }
  | { type: 'step-in'; choice: StepChoice };

export type Prompt = 'themes' | 'call' | 'direct' | 'cross' | 'objection' | 'closing' | 'question' | 'ruling' | 'step-in' | 'findings' | 'charge' | 'vote' | 'done';

export interface Choice {
  action: Action;
  label: string;
  cost: number;
  /** Extra detail for the interface, such as the cross kind or the ground. */
  tag?: string;
}

/**
 * The chance a press lands on this witness: TUNING's base chance on a calm
 * witness, rising as their composure drops; certain once they've broken.
 * The interface shows it in words on the button (player experience suggestion 4).
 */
export function pressChance(ws: Pick<WitnessState, 'composure' | 'broken'>): number {
  return ws.broken ? 1 : TUNING.press.baseChance + TUNING.press.shakenBonus * (1 - ws.composure / 100);
}

const other = (p: Party): Party => (p === 'claim' ? 'defence' : 'claim');
/** The speaker id for the player on the bench (docs/BENCH.md). */
export const BENCH_SPEAKER = 'bench';
/** A label already in quotes ('"Tell the cook I'll be waiting"') loses them before it's quoted again. */
const unquote = (s: string): string => (/^["“'‘].*["”'’]$/.test(s) ? s.slice(1, -1) : s);
const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));

export class Trial {
  readonly c: CaseFile;
  readonly prep: Prep;
  readonly player: Party;
  readonly opponent: Party;
  state: TrialState;
  private rng: Rng;
  private lines: Map<string, CaseFile['lines'][number]>;

  /**
   * `bench` seats the player on the bench instead (docs/BENCH.md): AI counsel
   * play both tables, `prep` is the preparation of the counsel in the player's
   * usual chair, and the trial stops only for the judge's rulings.
   */
  constructor(c: CaseFile, prep: Prep, seed: string, saved?: TrialState, bench?: { chair: CounselStyle }) {
    // The Court of Appeal's justices sit like a jury of three blocs of one.
    c = seatPanel(c);
    this.c = c;
    this.prep = prep;
    this.player = c.playerParty;
    this.opponent = other(c.playerParty);
    this.lines = new Map(c.lines.map((l) => [l.id, l]));
    if (saved) {
      this.state = saved;
      this.rng = new Rng(saved.rng);
      return;
    }
    this.rng = new Rng(`${seed}::trial`);
    const theory = c.theories.find((t) => t.id === prep.theory);
    if (!theory) throw new Error(`Unknown theory "${prep.theory}"`);
    const proof: Record<string, number> = {};
    const won = c.motions.filter((m) => prep.granted.includes(m.id));
    for (const issue of c.issues) proof[issue.id] = clamp(issue.start + (theory.shift?.[issue.id] ?? 0) + won.reduce((sum, m) => sum + (m.shift?.[issue.id] ?? 0), 0), 0, 100);
    // The judge remembers the player from earlier cases: patience starts higher or lower.
    const patience = { claim: c.judge.patience, defence: c.judge.patience };
    patience[this.player] = clamp(c.judge.patience + (prep.memory?.patience ?? 0), 0, TUNING.patience.max);
    const witnesses: Record<string, WitnessState> = {};
    for (const w of c.witnesses) {
      witnesses[w.id] = { composure: w.composure, credibility: w.credibility, heard: [], used: [], closedGroups: [], broken: false, called: false, spent: {} };
    }
    this.state = {
      caseId: c.id,
      seed,
      rng: this.rng.save(),
      phase: 'opening',
      proof,
      ap: { claim: 0, defence: 0 },
      patience,
      themes: { claim: [], defence: [] },
      witnesses,
      entered: [],
      record: [],
      recessUsed: { claim: false, defence: false },
      rested: { claim: false, defence: false },
      stand: null,
      exam: null,
      pending: null,
      closed: { claim: false, defence: false },
      errors: [],
      log: [],
      verdict: null,
      conduct: { start: patience[this.player], bullied: 0, overruled: 0 },
      ...(bench ? { bench: { chair: bench.chair, rulings: [], points: [] } } : {}),
    };
    // King's Bench juries: each bloc starts from the opening board.
    if (hasJury(c) || hasPanel(c)) this.state.jury = initJury(c, proof, prep.perks?.includes('jury-reader') && !hasPanel(c) ? TUNING.jury.readerAttention : 0);
    this.emit({ kind: 'phase', text: 'Openings' });
    // Remembered scenes: the judge or a rival recalls an earlier case. (Not
    // from the bench: they are written about the player as counsel.)
    if (!bench) for (const r of c.recall ?? []) if (r.at === 'trial' && this.recalls(r)) for (const id of r.lines) this.line(id);
    this.state.themes[this.opponent] = chooseOpponentThemes(this, this.rng);
    if (bench) {
      // Both tables open on their own: the player hears the openings from the bench.
      this.state.themes[this.player] = chooseOpponentThemes(this, this.rng, this.player);
      this.openings();
    }
    this.run();
  }

  // ---------------------------------------------------------------------------
  // Queries (used by the interface, the opponent and the bots)

  get theory() {
    const t = this.c.theories.find((x) => x.id === this.prep.theory);
    if (!t) throw new Error('theory missing');
    return t;
  }

  themesFor(party: Party): Theme[] {
    const pool = party === this.player ? this.theory.themes : this.c.opponent.themes;
    return pool.filter((t) => this.state.themes[party].includes(t.id));
  }

  /** What a side knows: its prep or brief, plus everything on the record. */
  knows(party: Party): Set<string> {
    // The other side knows its own brief plus whatever the player disclosed.
    const base = party === this.player ? this.prep.found : [...this.c.opponent.knows, ...(this.prep.disclosed ?? [])];
    // Both sides remember the career so far, and both heard the pretrial rulings
    // ("granted:<motion>", for a motion that lets evidence in rather than keeping it out).
    const rulings = this.prep.granted.map((m) => `granted:${m}`);
    return new Set([...base, ...(this.prep.memory?.ids ?? []), ...rulings, ...this.state.record]);
  }

  /** Does a remembered scene play? Its ids must be known to the player, its `unless` ids not. */
  recalls(r: { requires: string[]; unless?: string[] }): boolean {
    const known = new Set([...this.prep.found, ...(this.prep.memory?.ids ?? []), ...this.prep.granted.map((m) => `granted:${m}`)]);
    return r.requires.every((id) => known.has(id)) && !(r.unless ?? []).some((id) => known.has(id));
  }

  /** Court of Appeal: a hearing before three justices, not a trial. */
  get panel(): boolean {
    return hasPanel(this.c);
  }

  /**
   * Does what a side relies on hold up? At trial, only what is on the record
   * counts. On appeal the record is the trial transcript the side has read,
   * so whatever it knows counts (its prep or brief, and the hearing so far).
   */
  supported(party: Party, needs: Requires | undefined): boolean {
    if (!needs?.length) return true;
    const known = this.panel ? this.knows(party) : new Set(this.state.record);
    return needs.every((n) => known.has(n));
  }

  /**
   * Could this side ever have put a closing argument's needs on the record,
   * with what it found? Each need is on the record already, or comes from a
   * question, exhibit or impeachment whose own requirements the side met.
   * The closing list hides arguments that fail this, so it never gives away
   * a fact the player didn't find (playtest round 1: "Her glasses were off"
   * offered to a player who never visited Mrs. Becker).
   */
  earnable(party: Party, needs: Requires | undefined): boolean {
    const known = this.knows(party);
    return (needs ?? []).every((n) => {
      if (this.state.record.includes(n)) return true;
      const [kind, ref] = n.split(':') as [string, string];
      if (kind === 'exhibit') {
        const e = this.c.evidence.find((x) => x.id === ref);
        return !this.excluded(e?.excludedBy) && this.meets(e?.requires, party);
      }
      if (kind === 'broken') return true;
      for (const w of this.c.witnesses) {
        const item = kind === 'said' ? (w.direct.find((d) => d.id === ref) ?? w.cross.find((x) => x.id === ref)) : w.cross.find((x) => x.id === ref);
        if (item) return !this.excluded(item.excludedBy) && (item.requires ?? []).every((r) => known.has(r)) && (w.calledBy !== party || (w.requires ?? []).every((r) => known.has(r)));
      }
      return true;
    });
  }

  /** The question from the bench waiting for the player, if any. */
  get question(): PanelQuestion | null {
    const id = this.state.question?.id;
    return id ? (this.c.panel?.questions.find((q) => q.id === id) ?? null) : null;
  }

  witness(id: string): Witness {
    const w = this.c.witnesses.find((x) => x.id === id);
    if (!w) throw new Error(`Unknown witness "${id}"`);
    return w;
  }

  ws(id: string): WitnessState {
    const s = this.state.witnesses[id];
    if (!s) throw new Error(`No state for witness "${id}"`);
    return s;
  }

  name(castId: string): string {
    return this.c.cast.find((m) => m.id === castId)?.name ?? castId;
  }

  speakerFor(party: Party): string {
    return party === this.player ? this.c.counsel.player : this.c.counsel.opponent;
  }

  /** Which side calls witnesses in the current phase. */
  get caller(): Party | null {
    if (this.state.phase === 'claim-case') return 'claim';
    if (this.state.phase === 'defence-case') return 'defence';
    return null;
  }

  /** Who is examining the witness on the stand right now. */
  get examiner(): Party | null {
    const caller = this.caller;
    if (!caller || !this.state.exam) return null;
    return this.state.exam === 'direct' ? caller : other(caller);
  }

  private meets(req: string[] | undefined, party: Party): boolean {
    if (!req || req.length === 0) return true;
    const known = this.knows(party);
    return req.every((r) => known.has(r));
  }

  private excluded(motion: string | undefined): boolean {
    return motion !== undefined && this.prep.granted.includes(motion);
  }

  /** Witnesses a side may still call this phase, in file order. */
  callable(party: Party): Witness[] {
    return this.c.witnesses.filter((w) => w.calledBy === party && !this.ws(w.id).called && this.meets(w.requires, party));
  }

  /** Who tries the improper questions (`bench` in a case file): counsel in front of the player's bench, or opposing counsel in a career trial. Never the player. */
  private mayBeImproper(party: Party): boolean {
    return this.bench || party === this.opponent;
  }

  availableTestimony(witnessId: string, party: Party): Testimony[] {
    const w = this.witness(witnessId);
    const s = this.ws(witnessId);
    return w.direct.filter(
      (t) =>
        (!t.bench || this.mayBeImproper(party)) &&
        !s.used.includes(t.id) &&
        !(t.group && s.closedGroups.includes(t.group)) &&
        !this.excluded(t.excludedBy) &&
        this.meets(t.requires, party),
    );
  }

  availableCross(witnessId: string, party: Party): CrossLine[] {
    const w = this.witness(witnessId);
    const s = this.ws(witnessId);
    return w.cross.filter(
      (x) =>
        (!x.bench || this.mayBeImproper(party)) &&
        !s.used.includes(x.id) &&
        !(x.group && s.closedGroups.includes(x.group)) &&
        !this.excluded(x.excludedBy) &&
        this.meets(x.requires, party) &&
        (x.kind !== 'impeach' || !x.after || this.state.record.includes(x.after)) &&
        TUNING.cost[x.kind] <= this.state.ap[party],
    );
  }

  /**
   * Testimony the player can pin a witness to before impeaching it: the
   * player holds an impeachment that needs the witness to have said
   * something, and the side that called them never asked it (playtest round
   * 1: the Crown never asked Mrs. Becker what he was wearing, so the 911 call
   * was no use). "Commit, then confront": the player asks it themselves on
   * cross, for 1 action, the witness says it (it goes on the record and helps
   * their side), and the impeachment opens. Only the player pins: opposing
   * counsel impeaches only what the player's own witness actually said.
   */
  pinnable(witnessId: string, party: Party): Testimony[] {
    const w = this.witness(witnessId);
    if (party !== this.player || w.calledBy === party || this.state.exam !== 'cross') return [];
    const s = this.ws(witnessId);
    const out: Testimony[] = [];
    for (const x of w.cross) {
      if (x.kind !== 'impeach' || !x.after || this.state.record.includes(x.after)) continue;
      if (s.used.includes(x.id) || (x.group && s.closedGroups.includes(x.group)) || this.excluded(x.excludedBy) || !this.meets(x.requires, party)) continue;
      const t = w.direct.find((d) => `said:${d.id}` === x.after);
      if (t && !t.bench && !s.used.includes(t.id) && !this.excluded(t.excludedBy) && !out.includes(t)) out.push(t);
    }
    return out;
  }

  /**
   * "Put it to them": presses this witness has just denied that the player
   * can prove. Only the player confronts a witness this way.
   */
  puttable(witnessId: string, party: Party): CrossLine[] {
    const denied = this.ws(witnessId).denied ?? [];
    if (!this.isYou(party) || this.state.exam !== 'cross' || !denied.length) return [];
    return this.witness(witnessId).cross.filter((x) => denied.includes(x.id) && this.canPut(x, party));
  }

  /** Does this side hold the fact that answers a denial of this press? */
  canPut(x: CrossLine, party: Party): boolean {
    return !!x.put && this.isYou(party) && this.meets(x.put.needs, party);
  }

  availableExhibits(party: Party): Evidence[] {
    const stand = this.state.stand;
    if (!stand) return [];
    return this.c.evidence.filter(
      (e) =>
        e.side === party &&
        e.through.includes(stand) &&
        !this.state.entered.includes(e.id) &&
        !this.excluded(e.excludedBy) &&
        this.meets(e.requires, party) &&
        TUNING.cost.exhibit <= this.state.ap[party],
    );
  }

  canRecess(party: Party): boolean {
    const stand = this.state.stand;
    return (
      !!stand &&
      !this.state.recessUsed[party] &&
      this.state.ap[party] >= TUNING.cost.recess &&
      this.witness(stand).calledBy === party &&
      !this.ws(stand).broken
    );
  }

  /** Bench mode: the player is the judge. */
  get bench(): boolean {
    return !!this.state.bench;
  }

  /** Is this side the player, as counsel? Never on the bench, where the player is the judge. */
  private isYou(party: Party): boolean {
    return !this.state.bench && party === this.player;
  }

  /** Who speaks for the court: the case's judge, or the player on the bench (silent, so text only). */
  get judgeSpeaker(): string {
    return this.state.bench ? BENCH_SPEAKER : this.c.judge.id;
  }

  /** What the player has to decide now. */
  get prompt(): Prompt {
    const s = this.state;
    if (s.verdict) return 'done';
    if (s.bench) {
      if (s.pending?.ground) return 'ruling';
      if (s.bench.step) return 'step-in';
      // The evidence is in: from the bench, the player decides a judge-alone
      // trial, or charges the jury, which then decides.
      if (s.phase !== 'verdict') return 'done';
      // At the Court of Appeal the player presides, and votes with the panel.
      if (this.panel) return 'vote';
      return this.chargesJury ? 'charge' : 'findings';
    }
    if (s.pending) return 'objection';
    if (s.question) return 'question';
    if (s.phase === 'opening') return 'themes';
    if (s.phase === 'closing') return 'closing';
    if (!s.stand) return 'call';
    return s.exam === 'direct' ? 'direct' : 'cross';
  }

  /** Every action the player can take right now. */
  choices(): Choice[] {
    const s = this.state;
    const p = this.player;
    const out: Choice[] = [];
    switch (this.prompt) {
      case 'themes': {
        // The interface offers the theory's themes; `themes` takes two ids.
        for (const t of this.theory.themes) out.push({ action: { type: 'themes', ids: [t.id] }, label: t.label, cost: 0 });
        break;
      }
      case 'call': {
        for (const w of this.callable(p)) out.push({ action: { type: 'call', witness: w.id }, label: `Call ${this.name(w.id)}`, cost: 0 });
        out.push({ action: { type: 'rest' }, label: 'Close your case', cost: 0 });
        break;
      }
      case 'direct':
      case 'cross': {
        const stand = s.stand as string;
        if (s.exam === 'direct') {
          for (const t of this.availableTestimony(stand, p)) {
            if (TUNING.cost.question <= s.ap[p]) out.push({ action: { type: 'ask', id: t.id }, label: t.topic, cost: TUNING.cost.question, tag: 'question' });
          }
        } else {
          if (TUNING.cost.put <= s.ap[p]) for (const x of this.puttable(stand, p)) out.push({ action: { type: 'put', id: x.id }, label: x.topic, cost: TUNING.cost.put, tag: 'put' });
          for (const x of this.availableCross(stand, p)) out.push({ action: { type: 'cross', id: x.id }, label: x.topic, cost: TUNING.cost[x.kind], tag: x.kind });
          if (TUNING.cost.question <= s.ap[p]) for (const t of this.pinnable(stand, p)) out.push({ action: { type: 'pin', id: t.id }, label: t.topic, cost: TUNING.cost.question, tag: 'pin' });
        }
        for (const e of this.availableExhibits(p)) out.push({ action: { type: 'exhibit', id: e.id }, label: `Enter ${midSentence(e.name)}`, cost: TUNING.cost.exhibit, tag: 'exhibit' });
        if (this.canRecess(p)) out.push({ action: { type: 'recess' }, label: 'Ask for a recess', cost: TUNING.cost.recess, tag: 'recess' });
        out.push({ action: { type: 'finish' }, label: 'Nothing further for this witness', cost: 0, tag: 'finish' });
        out.push({ action: { type: 'rest' }, label: 'Rest: no more questions in this part', cost: 0, tag: 'rest' });
        break;
      }
      case 'objection': {
        if (s.ap[p] >= TUNING.cost.object) {
          for (const g of GROUNDS) out.push({ action: { type: 'object', ground: g }, label: `Object: ${g}`, cost: TUNING.cost.object, tag: g });
        }
        if (this.canRecess(p)) out.push({ action: { type: 'recess' }, label: 'Ask for a recess', cost: TUNING.cost.recess, tag: 'recess' });
        out.push({ action: { type: 'allow' }, label: 'Let it go', cost: 0 });
        break;
      }
      case 'closing': {
        for (const pt of this.c.closing.filter((x) => x.party === p)) out.push({ action: { type: 'close', ids: [pt.id] }, label: pt.label, cost: TUNING.cost.closingPoint });
        break;
      }
      case 'question': {
        for (const a of this.question?.answers ?? []) out.push({ action: { type: 'answer', id: a.id }, label: a.label, cost: 0, tag: 'answer' });
        break;
      }
      case 'ruling': {
        out.push({ action: { type: 'rule', sustain: true }, label: 'Sustained', cost: 0, tag: 'sustain' });
        out.push({ action: { type: 'rule', sustain: false }, label: 'Overruled', cost: 0, tag: 'overrule' });
        break;
      }
      case 'step-in': {
        const step = s.bench?.step;
        const choice = (c: StepChoice, label: string): void => void out.push({ action: { type: 'step-in', choice: c }, label, cost: 0, tag: c });
        if (step?.kind === 'move-on') {
          choice('move-on', '"Move on, Counsel."');
          choice('let-go', 'Let it go');
        } else if (step?.kind === 'recess') {
          choice('grant', 'Grant the recess');
          choice('refuse', 'Refuse it');
        } else if (step?.kind === 'ask') {
          choice('ask', 'Put the question');
          choice('pass', 'Let counsel go on');
        } else if (step?.kind === 'warn') {
          choice('carry-on', 'Carry on');
          choice('warn-claim', `Warn ${midSentence(this.partyName('claim'))}`);
          choice('warn-defence', `Warn ${midSentence(this.partyName('defence'))}`);
        }
        break;
      }
      case 'findings': // made on the sitting (game/rules/bench.ts), not as a trial action
      case 'charge': // likewise
      case 'vote': // likewise
      case 'done':
        break;
    }
    return out;
  }

  /**
   * What the player would give up by resting in the middle of an examination:
   * the moves still open with this witness, the other witnesses still to come
   * in this part, and the chance to object while opposing counsel asks.
   * Closing your case counts too, while you have called nobody at all.
   * Null when there is nothing left to lose, so resting needs no warning.
   */
  restGivesUp(): { moves: number; witnesses: number; objections: boolean } | null {
    const s = this.state;
    const p = this.player;
    if (this.prompt === 'call') {
      const mine = this.callable(p).length;
      const calledOne = this.c.witnesses.some((w) => w.calledBy === p && this.ws(w.id).called);
      return mine && !calledOne && s.ap[p] >= TUNING.cost.question ? { moves: 0, witnesses: mine, objections: false } : null;
    }
    if (this.prompt !== 'direct' && this.prompt !== 'cross') return null;
    const moves = this.choices().filter((c) => !['finish', 'rest', 'recess'].includes(c.action.type)).length;
    const witnesses = this.callable(this.caller as Party).length;
    // Opposing counsel still asks questions: crossing your witness now, or with any witness to come.
    const theyAsk = witnesses > 0 || (s.exam === 'direct' && !s.rested[this.opponent] && s.ap[this.opponent] >= TUNING.cost.question);
    const objections = theyAsk && s.ap[p] >= TUNING.cost.object;
    // With no actions left, the witnesses to come are out of reach already.
    const reach = s.ap[p] >= TUNING.cost.question ? witnesses : 0;
    return moves || reach || objections ? { moves, witnesses: reach, objections } : null;
  }

  /**
   * On the bench, while an objection waits for the ruling: the reasons on
   * offer for sustaining it (`sustain`) or overruling it, three in a seeded
   * order: the right one for that call, one that misreads the law, and one
   * that belongs to another ground (or, for leading, the cross-examination
   * rule). Empty when there's no ruling to make.
   */
  rulingReasons(sustain: boolean): RulingReason[] {
    const s = this.state;
    const p = s.pending;
    if (!s.bench || this.prompt !== 'ruling' || !p?.ground || !s.stand) return [];
    const g = p.ground;
    const item = p.kind === 'testimony' ? this.findTestimony(s.stand, p.id) : this.findCross(s.stand, p.id);
    // The pending question stays put while the judge decides, so the log's length keys a stable order.
    const rng = stream(s.seed, `ruling-reasons:${s.log.length}`);
    const elsewhere = item.objection && item.objection !== g ? item.objection : rng.pick(GROUNDS.filter((x) => x !== g));
    const ids = sustain
      ? [`sustained:${g}`, `misread:sustain:${g}`, `sustained:${elsewhere}`]
      : g === 'leading'
        ? ['wrong:leading', 'cross', 'misread:overrule:leading']
        : [`wrong:${g}`, `misread:overrule:${g}`, `wrong:${elsewhere}`];
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(rng.next() * (i + 1));
      [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    }
    return ids.map((id) => ({ id, text: rulingReasonText(id) as string }));
  }

  /** Number of themes the player picks in the opening. */
  get themeCount(): number {
    return Math.min(2, this.theory.themes.length);
  }

  // ---------------------------------------------------------------------------
  // Player actions

  act(action: Action): void {
    const s = this.state;
    const p = this.player;
    const prompt = this.prompt;
    // On the bench the player only rules and steps in; counsel play themselves.
    if (s.bench && action.type !== 'rule' && action.type !== 'step-in') throw new Error('On the bench the judge only rules and steps in');
    switch (action.type) {
      case 'rule': {
        const pending = s.pending;
        if (!s.bench || prompt !== 'ruling' || !pending?.ground) throw new Error('No objection to rule on');
        if (action.reason !== undefined && !this.rulingReasons(action.sustain).some((r) => r.id === action.reason)) throw new Error('That reason is not on offer');
        s.pending = null;
        this.askResolve(pending, pending.ground, action.sustain, action.reason);
        break;
      }
      case 'step-in': {
        if (!s.bench?.step || prompt !== 'step-in') throw new Error('No moment to step in');
        this.stepIn(action.choice);
        break;
      }
      case 'themes': {
        if (prompt !== 'themes') throw new Error('Not choosing themes now');
        const ids = [...new Set(action.ids)];
        if (ids.length !== this.themeCount || !ids.every((id) => this.theory.themes.some((t) => t.id === id))) {
          throw new Error(`Pick ${this.themeCount} themes from the theory`);
        }
        s.themes[p] = ids;
        this.openings();
        break;
      }
      case 'call': {
        if (prompt !== 'call') throw new Error('Not calling witnesses now');
        if (!this.callable(p).some((w) => w.id === action.witness)) throw new Error('That witness cannot be called');
        this.call(p, action.witness);
        break;
      }
      case 'ask': {
        if (prompt !== 'direct') throw new Error('Not in direct examination');
        const t = this.availableTestimony(s.stand as string, p).find((x) => x.id === action.id);
        if (!t || s.ap[p] < TUNING.cost.question) throw new Error('That question is not available');
        this.askBegin(p, 'testimony', t.id);
        break;
      }
      case 'cross': {
        if (prompt !== 'cross') throw new Error('Not in cross-examination');
        const x = this.availableCross(s.stand as string, p).find((y) => y.id === action.id);
        if (!x) throw new Error('That line is not available');
        this.askBegin(p, 'cross', x.id);
        break;
      }
      case 'pin': {
        if (prompt !== 'cross') throw new Error('Not in cross-examination');
        const t = this.pinnable(s.stand as string, p).find((x) => x.id === action.id);
        if (!t || s.ap[p] < TUNING.cost.question) throw new Error('Nothing to pin the witness to');
        this.pinDown(p, s.stand as string, t);
        break;
      }
      case 'put': {
        if (prompt !== 'cross') throw new Error('Not in cross-examination');
        const x = this.puttable(s.stand as string, p).find((y) => y.id === action.id);
        if (!x || s.ap[p] < TUNING.cost.put) throw new Error('Nothing to put to the witness');
        this.putTo(p, s.stand as string, x);
        break;
      }
      case 'exhibit': {
        if (prompt !== 'direct' && prompt !== 'cross') throw new Error('No witness to enter it through');
        const e = this.availableExhibits(p).find((x) => x.id === action.id);
        if (!e) throw new Error('That exhibit is not available');
        this.enterExhibit(p, e);
        break;
      }
      case 'object':
      case 'allow': {
        if (prompt !== 'objection' || !s.pending) throw new Error('Nothing to object to');
        if (action.type === 'object' && s.ap[p] < TUNING.cost.object) throw new Error('Not enough action points');
        const pending = s.pending;
        s.pending = null;
        this.askResolve(pending, action.type === 'object' ? action.ground : null);
        break;
      }
      case 'recess': {
        if (!this.canRecess(p)) throw new Error('No recess available');
        this.recess(p);
        break;
      }
      case 'finish': {
        if (prompt !== 'direct' && prompt !== 'cross') throw new Error('No examination to finish');
        this.say(this.speakerFor(p), STOCK.noFurther, stockId(this.speakerFor(p), 'noFurther'));
        this.finishExam();
        break;
      }
      case 'rest': {
        if (prompt !== 'call' && prompt !== 'direct' && prompt !== 'cross') throw new Error('Nothing to rest from');
        this.rest(p);
        break;
      }
      case 'close': {
        if (prompt !== 'closing') throw new Error('Not in closing');
        const max = Math.max(0, s.ap[p]);
        const ids = [...new Set(action.ids)];
        if (ids.length > max) throw new Error(`You can make ${max} points`);
        if (!ids.every((id) => this.c.closing.some((pt) => pt.id === id && pt.party === p))) throw new Error('Unknown closing point');
        this.close(p, ids);
        break;
      }
      case 'answer': {
        const q = this.question;
        const a = q?.answers.find((x) => x.id === action.id);
        if (prompt !== 'question' || !q || !a) throw new Error('That answer is not available');
        const rest = s.question?.queue ?? [];
        s.question = null;
        this.answer(p, q, a);
        this.close(p, rest);
        break;
      }
    }
    this.run();
  }

  // ---------------------------------------------------------------------------
  // The flow: runs opposing counsel until the player has a decision.

  private run(): void {
    const s = this.state;
    for (let guard = 0; guard < 10000; guard++) {
      if (s.verdict || s.pending || s.question || s.bench?.step) return this.sync();
      if (s.phase === 'opening') {
        if (s.themes[this.player].length === 0) return this.sync();
        this.startCasePhase('claim-case');
        continue;
      }
      if (s.phase === 'closing') {
        // The defence closes first, then the side carrying the burden. On
        // appeal the appellant goes first and the respondent answers.
        let progressed = false;
        const order: Party[] = this.panel ? ['claim', 'defence'] : ['defence', 'claim'];
        for (const party of order) {
          if (s.closed[party]) continue;
          if (this.isYou(party)) return this.sync();
          this.close(party, this.benchOverreach(party, opponentClosing(this, party)));
          progressed = true;
          break;
        }
        if (progressed) continue;
        this.finishTrial();
        continue;
      }
      const caller = this.caller;
      if (!caller) return this.sync();
      if (!s.stand) {
        if (s.rested[caller] || this.callable(caller).length === 0) {
          this.startCasePhase(s.phase === 'claim-case' ? 'defence-case' : 'closing');
          continue;
        }
        if (this.isYou(caller)) return this.sync();
        const next = this.callable(caller)[0] as Witness;
        this.call(caller, next.id);
        continue;
      }
      const examiner = this.examiner as Party;
      if (s.rested[examiner] || s.ap[examiner] < TUNING.cost.question) {
        this.finishExam();
        continue;
      }
      if (this.isYou(examiner)) return this.sync();
      const move = chooseOpponentAction(this, this.rng, examiner);
      if (move.type === 'finish') {
        this.say(this.speakerFor(examiner), STOCK.noFurther, stockId(this.speakerFor(examiner), 'noFurther'));
        this.finishExam();
      } else if (move.type === 'exhibit') {
        const e = this.c.evidence.find((x) => x.id === move.id) as Evidence;
        this.enterExhibit(examiner, e);
      } else {
        this.askBegin(examiner, move.type === 'ask' ? 'testimony' : 'cross', move.id);
      }
    }
    throw new Error('Trial flow did not settle');
  }

  private sync(): void {
    this.state.rng = this.rng.save();
  }

  private startCasePhase(phase: Phase): void {
    const s = this.state;
    s.phase = phase;
    s.stand = null;
    s.exam = null;
    s.rested = { claim: false, defence: false };
    if (phase === 'closing') {
      const budget = { claim: this.budget(TUNING.ap.closing, 0, 'claim', 'closing'), defence: this.budget(TUNING.ap.closing, 0, 'defence', 'closing') };
      this.emit({ kind: 'phase', text: this.panel ? 'Submissions' : 'Closing arguments', budget });
      for (const party of ['claim', 'defence'] as Party[]) s.ap[party] = budget[party].total;
      return;
    }
    const caller: Party = phase === 'claim-case' ? 'claim' : 'defence';
    const n = this.callable(caller).length;
    const label = this.caseLabel(caller);
    const budget = { claim: this.budget(TUNING.ap.caseBase, n, 'claim', 'case'), defence: this.budget(TUNING.ap.caseBase, n, 'defence', 'case') };
    this.emit({ kind: 'phase', text: label, budget });
    for (const party of ['claim', 'defence'] as Party[]) s.ap[party] = budget[party].total;
    // A side with nobody to call: say so before the trial moves on.
    if (n === 0) {
      const found = this.panel ? 'no fresh evidence was admitted' : this.isYou(caller) ? 'none were found in investigation' : 'it calls no evidence';
      this.emit({ kind: 'note', text: this.isYou(caller) ? `You have no witnesses to call: ${found}.` : `${this.partyName(caller)} has no witnesses to call: ${found}.` });
    }
  }

  partyName(party: Party): string {
    if (this.panel) return party === 'claim' ? 'The appellant' : 'The respondent';
    if (party === 'claim') return this.c.kind === 'criminal' ? 'The Crown' : 'The plaintiff';
    return this.c.kind === 'criminal' ? 'The defence' : 'The defendant';
  }

  caseLabel(party: Party): string {
    if (this.panel) return party === 'claim' ? "The appellant's fresh evidence" : "The respondent's fresh evidence";
    if (party === 'claim') return this.c.kind === 'criminal' ? "The Crown's case" : "The plaintiff's case";
    return this.c.kind === 'criminal' ? "The defence's case" : "The defendant's case";
  }

  /** A side's actions for one part: the base, plus each witness, plus or minus the judge's patience. */
  private budget(base: number, witnesses: number, party: Party, phase: 'case' | 'closing'): ApBudget {
    // A case can set its own number for a part (witnesses then add nothing).
    const override = this.c.ap?.[phase];
    const perWitness = override === undefined && phase === 'case' ? TUNING.ap.perWitness : 0;
    const b = override ?? base;
    const mod = Math.trunc((this.state.patience[party] - 50) / TUNING.ap.patienceStep);
    // A mentored junior in the second chair: one more AP in each witness phase.
    const junior = phase === 'case' && party === this.player && this.prep.perks?.includes('second-chair') ? 1 : 0;
    const total = Math.max(phase === 'closing' ? 1 : 2, b + perWitness * witnesses + mod + junior);
    return { base: b, witnesses: perWitness ? witnesses : 0, perWitness, patience: mod, junior, total };
  }

  private openings(): void {
    for (const party of ['claim', 'defence'] as Party[]) {
      for (const theme of this.themesFor(party)) {
        if (theme.lines?.length) for (const id of theme.lines) this.line(id);
        else if (this.panel) this.say(this.speakerFor(party), `${this.partyName(party)} asks the court to keep one thing in mind: ${theme.label}.`);
        else this.say(this.speakerFor(party), `${this.state.jury ? 'Members of the jury' : 'Your Honour'}, keep one thing in mind: ${theme.label}.`);
        this.juryEvent({ kind: 'theme', by: party, issues: theme.issues });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Actions shared by both sides

  private call(party: Party, witnessId: string): void {
    const s = this.state;
    this.say(this.speakerFor(party), STOCK.callWitness(this.name(witnessId)), stockId(this.speakerFor(party), STOCK_KEY.call(witnessId)));
    this.ws(witnessId).called = true;
    s.stand = witnessId;
    s.exam = 'direct';
  }

  private finishExam(): void {
    const s = this.state;
    if (s.exam === 'direct') {
      s.exam = 'cross';
      const crosser = this.examiner as Party;
      if (s.rested[crosser] || s.ap[crosser] < TUNING.cost.question) {
        // Say why there's no cross, so it never just vanishes (playtest round 1).
        if (!s.rested[crosser] && s.stand) {
          const who = this.name(s.stand);
          this.emit({ kind: 'note', text: this.isYou(crosser) ? `No actions left: you can't cross-examine ${who}.` : `${this.partyName(crosser)} has no actions left to cross-examine ${who}.` });
        }
        s.stand = null;
        s.exam = null;
      }
      this.offerWarning();
      return;
    }
    s.stand = null;
    s.exam = null;
    this.offerWarning();
  }

  // ---------------------------------------------------------------------------
  // Bench mode: running the courtroom (docs/BENCH.md section 4)

  /** What a move would do to the board, without doing it (as applyEffects counts it). */
  private wouldMove(effects: Effects, cause: Party, scale: number): number {
    const s = this.state;
    const themeIssues = new Set(this.themesFor(cause).flatMap((t) => t.issues));
    let total = 0;
    for (const [issue, raw] of Object.entries(effects)) {
      if (!(issue in s.proof)) continue;
      let d = raw * scale;
      if ((cause === 'claim' ? d > 0 : d < 0) && themeIssues.has(issue)) d *= TUNING.themeBonus;
      const before = s.proof[issue] as number;
      total += Math.abs(clamp(Math.round((before + d) * 10) / 10, 0, 100) - before);
    }
    return total;
  }

  /**
   * Is this question a moment for "Move on, Counsel"? Null if not; otherwise
   * whether stepping in is right. Every press is a moment, and so is a
   * question that would move nothing; a few other questions are too, so a
   * pause never gives the answer away. Moving on is right for a question
   * that moves nothing, and for pressing a sympathetic witness once the
   * cross has already landed a point against them; anything else was going
   * somewhere.
   */
  private moveOnMoment(asker: Party, kind: 'testimony' | 'cross', id: string): boolean | null {
    const s = this.state;
    const stand = s.stand as string;
    const w = this.witness(stand);
    const ws = this.ws(stand);
    const k = TUNING.bench.stepIn;
    if (kind === 'cross') {
      const x = this.findCross(stand, id);
      if (x.kind === 'press') {
        const landed = w.cross.some((y) => y.id !== id && (s.record.includes(`said:${y.id}`) || s.record.includes(`impeached:${y.id}`)));
        return !!w.sympathetic && landed;
      }
      const scale = x.kind === 'question' ? ws.credibility / 100 : 1;
      if (this.wouldMove(x.effects, asker, scale) <= k.trivial) return true;
    } else if (this.wouldMove(this.findTestimony(stand, id).effects, asker, ws.credibility / 100) <= k.trivial) {
      return true;
    }
    return stream(s.seed, `bench-step:${asker}:${id}`).chance(k.decoy) ? false : null;
  }

  /** On the bench, counsel ask for a recess for a rattled witness, and sometimes for a second one. */
  private askForRecess(owner: Party): void {
    const s = this.state;
    const bench = s.bench as BenchState;
    const stand = s.stand;
    if (!stand || !opponentRecesses(this)) return;
    if (this.canRecess(owner)) {
      bench.step = { kind: 'recess', party: owner, allowed: true };
      return;
    }
    const own = this.witness(stand).calledBy === owner && !this.ws(stand).broken;
    if (own && s.recessUsed[owner] && stream(s.seed, `bench-recess:${owner}:${stand}`).chance(TUNING.bench.stepIn.secondRecess)) {
      bench.step = { kind: 'recess', party: owner, allowed: false };
    }
  }

  /** A witness has stepped down: if any improper question came up since the last chance, the judge may warn counsel. */
  private offerWarning(): void {
    const bench = this.state.bench;
    if (!bench || this.panel || !(bench.improperSince ?? 0)) return;
    bench.improperSince = 0;
    const u = bench.unobjected ?? { claim: 0, defence: 0 };
    const qualify = (['claim', 'defence'] as Party[]).filter((p) => u[p] >= TUNING.bench.stepIn.warnAfter);
    bench.step = { kind: 'warn', qualify };
  }

  /** The judge's call on a moment to step in. */
  private stepIn(choice: StepChoice): void {
    const s = this.state;
    const bench = s.bench as BenchState;
    const step = bench.step as PendingStep;
    const log = (bench.stepIns ??= []);
    bench.step = null;
    if (step.kind === 'move-on') {
      if (choice !== 'move-on' && choice !== 'let-go') throw new Error('Move on, or let it go');
      const stand = s.stand as string;
      if (choice === 'let-go') {
        log.push({ kind: 'move-on', choice, right: !step.should, against: null, item: step.id, witness: stand });
        this.askBegin(step.asker, step.exam, step.id, true);
        return;
      }
      log.push({ kind: 'move-on', choice, right: step.should, against: step.asker, item: step.id, witness: stand });
      this.judgeSay('Move on, Counsel.');
      // The question is never asked: it's gone from counsel's list, and costs nothing.
      const ws = this.ws(stand);
      ws.used.push(step.id);
      const group = step.exam === 'testimony' ? this.findTestimony(stand, step.id).group : this.findCross(stand, step.id).group;
      if (group) ws.closedGroups.push(group);
      return;
    }
    if (step.kind === 'recess') {
      if (choice !== 'grant' && choice !== 'refuse') throw new Error('Grant the recess, or refuse it');
      const stand = s.stand as string;
      if (choice === 'refuse') {
        log.push({ kind: 'recess', choice, right: !step.allowed, against: step.party, witness: stand });
        this.judgeSay("No. We'll carry on.");
        return;
      }
      log.push({ kind: 'recess', choice, right: step.allowed, against: step.allowed ? null : other(step.party), witness: stand });
      if (step.allowed) {
        this.recess(step.party);
        return;
      }
      // A second recess the rules don't allow: the witness steadies anyway.
      const ws = this.ws(stand);
      s.ap[step.party] = Math.max(0, s.ap[step.party] - TUNING.cost.recess);
      ws.composure = Math.min(this.witness(stand).composure, ws.composure + TUNING.recessComposure);
      this.judgeSay(STOCK.recess);
      this.juryEvent({ kind: 'recess', by: step.party });
      this.emit({ kind: 'note', text: `${this.name(stand)} steadies (composure ${Math.round(ws.composure)}).` });
      return;
    }
    if (step.kind === 'ask') {
      if (choice !== 'ask' && choice !== 'pass') throw new Error('Put the question, or let counsel go on');
      // Not a call with a right answer: a question shows how well counsel's point holds up.
      log.push({ kind: 'ask', choice, right: true, against: null, item: step.id });
      const q = this.c.panel?.questions.find((x) => x.id === step.id);
      if (choice === 'ask' && q) {
        for (const lid of q.lines) this.line(lid);
        this.answer(step.party, q, opponentAnswer(this, q, step.party));
      }
      this.close(step.party, step.queue);
      return;
    }
    if (choice === 'carry-on') {
      log.push({ kind: 'warn', choice, right: step.qualify.length === 0, against: null });
      return;
    }
    if (choice !== 'warn-claim' && choice !== 'warn-defence') throw new Error('Carry on, or warn one side');
    const party: Party = choice === 'warn-claim' ? 'claim' : 'defence';
    log.push({ kind: 'warn', choice, right: step.qualify.includes(party), against: party });
    (bench.warned ??= []).includes(party) || bench.warned.push(party);
    (bench.unobjected ??= { claim: 0, defence: 0 })[party] = 0;
    this.judgeSay(`${this.partyName(party)}, keep your questions proper. I won't say it again.`);
  }

  private rest(party: Party): void {
    const s = this.state;
    const banked = Math.max(0, s.ap[party]) * TUNING.patience.restPerAP;
    this.bumpPatience(party, banked, `rested with ${Math.max(0, s.ap[party])} ${Math.max(0, s.ap[party]) === 1 ? 'action' : 'actions'} to spare`);
    this.juryEvent({ kind: 'rest', by: party, banked: Math.max(0, s.ap[party]) });
    s.ap[party] = 0;
    s.rested[party] = true;
    this.say(this.speakerFor(party), STOCK.rested(this.partyName(party)), stockId(this.speakerFor(party), STOCK_KEY.rest(this.partyName(party))));
    const who = this.isYou(party) ? 'You rest' : this.state.bench ? `${this.partyName(party)} rests` : 'Opposing counsel rests';
    this.emit({ kind: 'note', text: `${who}${banked ? ` (+${banked} patience)` : ''}.` });
    // A side that rests mid-examination ends it.
    if (s.stand && this.examiner === party) this.finishExam();
  }

  private recess(party: Party): void {
    const s = this.state;
    const stand = s.stand as string;
    s.ap[party] -= TUNING.cost.recess;
    s.recessUsed[party] = true;
    const ws = this.ws(stand);
    ws.composure = Math.min(this.witness(stand).composure, ws.composure + TUNING.recessComposure);
    this.judgeSay(STOCK.recess, 'recess');
    this.juryEvent({ kind: 'recess', by: party });
    this.emit({ kind: 'note', text: `${this.name(stand)} steadies (composure ${Math.round(ws.composure)}).` });
  }

  private askBegin(asker: Party, kind: 'testimony' | 'cross', id: string, cleared = false): void {
    const s = this.state;
    const stand = s.stand as string;
    // On the bench, the judge may cut a question off before it's asked.
    if (s.bench && !this.panel && !cleared) {
      const should = this.moveOnMoment(asker, kind, id);
      if (should !== null) {
        s.bench.step = { kind: 'move-on', asker, exam: kind, id, should };
        return;
      }
    }
    const item = kind === 'testimony' ? this.findTestimony(stand, id) : this.findCross(stand, id);
    const cost = kind === 'testimony' ? TUNING.cost.question : TUNING.cost[(item as CrossLine).kind];
    s.ap[asker] -= cost;
    const spent = this.ws(stand).spent;
    spent[asker] = (spent[asker] ?? 0) + cost;
    const [question] = item.lines;
    if (question) this.line(question);
    const objector = other(asker);
    const pending: Pending = { asker, kind, id };
    if (this.isYou(objector)) {
      if (s.ap[objector] >= TUNING.cost.object || this.canRecess(objector)) {
        s.pending = pending;
        return;
      }
      this.askResolve(pending, null);
      return;
    }
    const ground = s.ap[objector] >= TUNING.cost.object ? opponentObjects(this, item.objection, this.rng, objector) : null;
    // On the bench, counsel's objection waits for the player's ruling.
    if (ground && s.bench) {
      s.pending = { ...pending, ground };
      return;
    }
    this.askResolve(pending, ground);
  }

  private findTestimony(witnessId: string, id: string): Testimony {
    const t = this.witness(witnessId).direct.find((x) => x.id === id);
    if (!t) throw new Error(`Unknown testimony "${id}"`);
    return t;
  }

  private findCross(witnessId: string, id: string): CrossLine {
    const x = this.witness(witnessId).cross.find((y) => y.id === id);
    if (!x) throw new Error(`Unknown cross line "${id}"`);
    return x;
  }

  /**
   * Settle a question: rule on the objection to it, if any, then the answer.
   * `ruling` is the player's call from the bench (true: sustained); in a
   * career trial the judge rules, and sometimes gets it wrong.
   */
  private askResolve(pending: Pending, ground: Ground | null, ruling?: boolean, reason?: string): void {
    const s = this.state;
    const stand = s.stand as string;
    const item = pending.kind === 'testimony' ? this.findTestimony(stand, pending.id) : this.findCross(stand, pending.id);
    const ws = this.ws(stand);
    if (ground) {
      const objector = other(pending.asker);
      s.ap[objector] -= TUNING.cost.object;
      const speaker = this.speakerFor(objector);
      this.say(speaker, STOCK.object(ground), stockId(speaker, `object.${ground}`));
      const right = item.objection === ground;
      // A career judge sometimes overrules a good objection (an appealable
      // error). On the bench the player's own ruling stands, right or wrong.
      const bench = s.bench && ruling !== undefined ? s.bench : null;
      // The roll always happens, so the trial's random stream stays the same.
      const roll = right && this.rng.chance(this.c.judge.errorRate);
      // Stage 1 teaches objections (Kelbo's choice, playtest round 2, finding
      // 25): the player's first right objection of the trial always stands.
      const taught = this.c.stage === 1 && objector === this.player && !this.playerSustained();
      const judgeErrs = bench ? right && !ruling : roll && !taught;
      // Evidence a motion would have kept out, objected to at trial when the
      // motion was never argued: the judge hears it then (finding 25).
      const late = !bench && !s.bench && !right && objector === this.player ? this.lateMotion(item) : null;
      if (late) {
        this.lateMotionRuling(late, objector, item, stand);
        if (late.sustain) return;
      } else {
        const sustain = bench ? (ruling as boolean) : right && !judgeErrs;
        // The reason the judge picked (on the bench), or the one the ground gives.
        const said = bench && reason ? rulingReasonText(reason) : null;
        if (bench) {
          const picked = reason ? { reason, reasonRight: sustain === right && reason === rightRulingReason(pending.kind, ground, sustain) } : {};
          bench.rulings.push({ asker: pending.asker, kind: pending.kind, item: item.id, witness: stand, ground, sustained: sustain, right: sustain === right, ...picked });
        }
        if (sustain) {
          this.judgeSay(STOCK.sustained, 'sustained', 'stern');
          this.judgeSay(said ?? REASON.sustained[ground]);
          this.bumpPatience(objector, TUNING.patience.goodObjection, 'objection sustained');
          ws.used.push(item.id); // struck: it can't be asked again, but a proper version can
          this.emit({ kind: 'ruling', text: 'Sustained' });
          // The judge kept out a proper question: an error against the side that asked it.
          if (!right) s.errors.push({ kind: 'bad-objection-sustained', against: pending.asker, ground, item: item.id, witness: stand });
          return;
        }
        this.judgeSay(STOCK.overruled, 'overruled');
        // (On the bench the player's own wrong call isn't "noted": that would give it away.)
        this.judgeSay(said ?? this.overruleReason(pending.kind, ground, item.objection, judgeErrs && !bench));
        this.emit({ kind: 'ruling', text: 'Overruled' });
        if (judgeErrs) {
          s.errors.push({ kind: 'good-objection-overruled', against: objector, ground, item: item.id, witness: stand });
        } else {
          // Gentler in stage 1, where players learn the grounds.
          const base = this.c.stage === 1 ? TUNING.patience.wrongObjectionStage1 : TUNING.patience.wrongObjection;
          this.bumpPatience(objector, -this.penalty(base), 'objection overruled');
          if (objector === this.player && s.conduct) s.conduct.overruled++;
          this.juryEvent({ kind: 'overruled', by: objector });
        }
      }
    }
    // On the bench: improper questions nobody objected to, for the judge's warnings.
    if (s.bench && item.objection) {
      s.bench.improperSince = (s.bench.improperSince ?? 0) + 1;
      if (!ground) {
        const u = (s.bench.unobjected ??= { claim: 0, defence: 0 });
        u[pending.asker]++;
      }
    }
    if (pending.kind === 'testimony') this.answerTestimony(pending.asker, stand, item as Testimony);
    else this.answerCross(pending.asker, stand, item as CrossLine);
    // The side whose witness was just crossed may call a recess (on the bench,
    // either side, and the judge grants or refuses it).
    if (pending.kind === 'cross' && (pending.asker === this.player || s.bench) && !s.verdict) {
      const owner = other(pending.asker);
      if (s.bench && !this.panel) this.askForRecess(owner);
      else if (this.canRecess(owner) && opponentRecesses(this)) this.recess(owner);
    }
  }

  private answerTestimony(asker: Party, stand: string, t: Testimony): void {
    const ws = this.ws(stand);
    for (const id of t.lines.slice(1)) this.line(id);
    if (asker === this.player) this.noteCovered(stand, t.id, t.group, this.availableTestimony(stand, asker));
    ws.used.push(t.id);
    ws.heard.push(t.id);
    if (t.group) ws.closedGroups.push(t.group);
    this.addRecord(`said:${t.id}`);
    const moved = this.applyEffects(t.effects, asker, ws.credibility / 100);
    if (moved < 0.5) this.wasted(asker);
    this.juryEvent({ kind: 'question', by: asker, wasted: moved < 0.5 });
  }

  private answerCross(asker: Party, stand: string, x: CrossLine): void {
    const w = this.witness(stand);
    const ws = this.ws(stand);
    if (asker === this.player) this.noteCovered(stand, x.id, x.group, this.availableCross(stand, asker));
    ws.used.push(x.id);
    if (x.group) ws.closedGroups.push(x.group);
    if (x.kind === 'question') {
      for (const id of x.lines.slice(1)) this.line(id);
      this.addRecord(`said:${x.id}`);
      const moved = this.applyEffects(x.effects, asker, ws.credibility / 100);
      if (moved < 0.5) this.wasted(asker);
      this.juryEvent({ kind: 'question', by: asker, wasted: moved < 0.5 });
      return;
    }
    if (x.kind === 'press') {
      // A broken witness never draws from the stream (pressChance is 1 then).
      if (ws.broken || this.rng.chance(pressChance(ws))) {
        this.pressLands(asker, stand, x, w.sympathetic);
      } else {
        if (x.holdLines?.length) for (const id of x.holdLines) this.line(id);
        else this.say(stand, STOCK.hold, stockId(stand, 'hold'));
        this.emit({ kind: 'note', text: `${this.name(stand)} holds firm.` });
        if (this.canPut(x, asker)) (ws.denied ??= []).push(x.id);
        const back: Effects = {};
        for (const [k, v] of Object.entries(x.effects)) back[k] = -v * TUNING.press.backlash;
        this.applyEffects(back, null, 1);
        this.bumpPatience(asker, -this.penalty(TUNING.patience.failedPress), 'the witness held firm');
        ws.composure = Math.max(0, ws.composure - Math.round((x.composure ?? 25) / 3));
        this.juryEvent({ kind: 'press', by: asker, landed: false, bullying: false });
      }
      return;
    }
    // Impeach: confront the witness with a prior statement or an exhibit.
    for (const id of x.lines.slice(1)) this.line(id);
    this.addRecord(`impeached:${x.id}`);
    this.applyEffects(x.effects, asker, 1);
    const lost = Math.min(ws.credibility, x.credibility ?? 30);
    ws.credibility -= lost;
    ws.composure = Math.max(0, ws.composure - (x.composure ?? 10));
    // Lost credibility takes back part of what they said earlier.
    const retro: Effects = {};
    for (const tid of ws.heard) {
      const t = w.direct.find((d) => d.id === tid);
      if (!t) continue;
      for (const [k, v] of Object.entries(t.effects)) retro[k] = (retro[k] ?? 0) - (v * lost) / 100;
    }
    if (Object.keys(retro).length) this.applyEffects(retro, asker, 1, false);
    this.emit({ kind: 'note', text: `${this.name(stand)}'s credibility drops to ${Math.round(ws.credibility)}.` });
    this.juryEvent({ kind: 'impeach', by: asker });
    if (ws.composure <= 0 && !ws.broken) this.breakWitness(asker, stand);
  }

  /** The witness gives in to a press: their answer, what it moves, and what it costs them (and, if `frowned`, the one who pressed). */
  private pressLands(asker: Party, stand: string, x: CrossLine, frowned: boolean): void {
    const ws = this.ws(stand);
    for (const id of x.lines.slice(1)) this.line(id);
    this.addRecord(`said:${x.id}`);
    this.applyEffects(x.effects, asker, 1);
    ws.composure = Math.max(0, ws.composure - (x.composure ?? 25));
    if (frowned) {
      this.bumpPatience(asker, -this.penalty(TUNING.patience.bullying), 'pressing a sympathetic witness');
      if (asker === this.player && this.state.conduct) this.state.conduct.bullied++;
      this.emit({ kind: 'note', text: `The judge frowns: ${this.name(stand)} is a sympathetic witness.` });
    }
    this.juryEvent({ kind: 'press', by: asker, landed: true, bullying: frowned });
    if (ws.composure <= 0 && !ws.broken) this.breakWitness(asker, stand);
  }

  /**
   * "Put it to them" (see `puttable`): the player's fact, then the answer the
   * press was after. No roll: they were caught denying what the player can
   * prove. Their word counts for less after that, and proof isn't bullying.
   */
  private putTo(asker: Party, stand: string, x: CrossLine): void {
    const ws = this.ws(stand);
    this.state.ap[asker] -= TUNING.cost.put;
    ws.spent[asker] = (ws.spent[asker] ?? 0) + TUNING.cost.put;
    ws.denied = ws.denied?.filter((id) => id !== x.id);
    if (x.put) this.line(x.put.line);
    ws.credibility = Math.max(0, ws.credibility - TUNING.put.credibility);
    this.emit({ kind: 'note', text: `${this.name(stand)} denied it, and you can prove it: credibility drops to ${Math.round(ws.credibility)}.` });
    this.pressLands(asker, stand, x, false);
  }

  /**
   * An answer that closes its group takes the other questions on the same
   * ground off the list: say which, so they don't just vanish.
   */
  private noteCovered(stand: string, id: string, group: string | undefined, open: { id: string; topic: string; group?: string }[]): void {
    if (!group) return;
    const gone = open.filter((o) => o.id !== id && o.group === group);
    for (const o of gone) this.emit({ kind: 'note', text: `"${unquote(o.topic)}" is covered: same ground as that answer.` });
  }

  /**
   * Pin a witness to testimony their own side never asked for (see
   * `pinnable`): they say it now, under cross-examination, and it counts as
   * if they had said it in direct (it goes on the record and moves the board
   * for the side that called them), so the impeachment can take it back.
   */
  private pinDown(asker: Party, stand: string, t: Testimony): void {
    const ws = this.ws(stand);
    const caller = other(asker);
    this.state.ap[asker] -= TUNING.cost.question;
    ws.spent[asker] = (ws.spent[asker] ?? 0) + TUNING.cost.question;
    // The cross-examiner asks the question the other side never did (in their own voice).
    const q = t.lines[0] ? this.lines.get(t.lines[0]) : undefined;
    if (q) this.say(this.speakerFor(asker), q.text);
    for (const id of t.lines.slice(1)) this.line(id);
    if (!ws.used.includes(t.id)) ws.used.push(t.id);
    if (!ws.heard.includes(t.id)) ws.heard.push(t.id);
    if (t.group && !ws.closedGroups.includes(t.group)) ws.closedGroups.push(t.group);
    this.addRecord(`said:${t.id}`);
    this.applyEffects(t.effects, caller, ws.credibility / 100);
    this.emit({ kind: 'note', text: `"${unquote(t.topic)}" is now on the record from ${this.name(stand)}: you can impeach it.` });
    this.juryEvent({ kind: 'question', by: asker, wasted: false });
  }

  private breakWitness(asker: Party, stand: string): void {
    const w = this.witness(stand);
    const ws = this.ws(stand);
    ws.broken = true;
    this.addRecord(`broken:${stand}`);
    this.emit({ kind: 'note', text: `${this.name(stand)} breaks down.` });
    if (w.broken) {
      for (const id of w.broken.lines) this.line(id);
      this.applyEffects(w.broken.effects, asker, 1);
    }
    this.juryEvent({ kind: 'broken', by: asker });
  }

  private enterExhibit(party: Party, e: Evidence): void {
    const s = this.state;
    s.ap[party] -= TUNING.cost.exhibit;
    if (s.stand) {
      const spent = this.ws(s.stand).spent;
      spent[party] = (spent[party] ?? 0) + TUNING.cost.exhibit;
    }
    s.entered.push(e.id);
    this.addRecord(`exhibit:${e.id}`);
    // An exhibit that can go in through more than one witness has a line for
    // each: only the witness on the stand speaks (counsel's lines always play).
    const witnesses = new Set(this.c.witnesses.map((w) => w.id));
    const lines = (e.lines ?? []).filter((id) => {
      const who = this.lines.get(id)?.speaker;
      return !who || !witnesses.has(who) || who === s.stand;
    });
    if (lines.length) for (const id of lines) this.line(id);
    else this.say(this.speakerFor(party), `I'd like to enter ${e.name} as an exhibit.`);
    this.emit({ kind: 'note', text: `${e.name} is entered as an exhibit.` });
    this.applyEffects(e.effects, party, 1);
    this.juryEvent({ kind: 'exhibit', by: party });
  }

  /**
   * Make closing points (submissions, on appeal) in order. At the Court of
   * Appeal a justice may interrupt right after a point with a question: the
   * side that made it answers, then carries on with the rest.
   */
  private close(party: Party, ids: string[]): void {
    const s = this.state;
    const themeIssues = new Set(this.themesFor(party).flatMap((t) => t.issues));
    const queue = [...ids];
    while (queue.length) {
      const id = queue.shift() as string;
      const pt = this.c.closing.find((x) => x.id === id && x.party === party);
      if (!pt) continue;
      s.ap[party] -= TUNING.cost.closingPoint;
      if (pt.lines?.length) for (const lid of pt.lines) this.line(lid);
      else this.say(this.speakerFor(party), pt.label);
      const proved = this.supported(party, pt.needs);
      s.bench?.points?.push({ party, id: pt.id, proved });
      this.juryEvent({ kind: 'closing', by: party, issue: pt.issue, proved });
      if (proved) {
        const bonus = themeIssues.has(pt.issue) ? TUNING.themeBonus : 1;
        this.applyEffects({ [pt.issue]: pt.delta * bonus }, null, 1);
      } else {
        this.emit({ kind: 'note', text: `"${unquote(pt.label)}" isn't ${this.panel ? 'supported by the record' : 'on the record'}. It backfires.` });
        this.applyEffects({ [pt.issue]: -pt.delta * TUNING.unprovenBackfire }, null, 1);
        this.bumpPatience(party, -this.penalty(TUNING.patience.unprovenPoint), 'a point that isn\'t on the record');
      }
      const q = this.questionAfter(pt.id);
      if (!q) continue;
      (s.asked ??= []).push(q.id);
      // Presiding from the bench, the player's own questions are theirs to put.
      if (s.bench && q.justice === this.c.judge.id) {
        s.bench.step = { kind: 'ask', id: q.id, party, queue: [...queue] };
        return;
      }
      for (const lid of q.lines) this.line(lid);
      if (this.isYou(party)) {
        s.question = { id: q.id, queue };
        return;
      }
      this.answer(party, q, opponentAnswer(this, q, party));
    }
    s.closed[party] = true;
  }

  /** The question a justice asks right after this submission, if any (each is asked once). */
  private questionAfter(pointId: string): PanelQuestion | undefined {
    if (!this.panel) return undefined;
    return this.c.panel?.questions.find((q) => q.after === pointId && !(this.state.asked ?? []).includes(q.id));
  }

  /**
   * Answer a question from the bench. An answer the record supports moves the
   * board and the asking justice; one it doesn't backfires, and the justice
   * notices.
   */
  private answer(party: Party, q: PanelQuestion, a: PanelAnswer): void {
    for (const lid of a.lines) this.line(lid);
    const ok = this.supported(party, a.needs);
    let sway = a.sway ?? 0;
    if (ok) {
      this.applyEffects(a.effects, null, 1);
    } else {
      this.emit({ kind: 'note', text: `The record doesn't bear that answer out. It backfires.` });
      const back: Effects = {};
      for (const [k, v] of Object.entries(a.effects)) back[k] = -v * TUNING.panel.answerBackfire;
      this.applyEffects(back, null, 1);
      this.bumpPatience(party, -this.penalty(TUNING.patience.unprovenPoint), 'an answer the record doesn\'t bear out');
      sway = -TUNING.panel.unsupportedSway;
    }
    const js = this.state.jury?.[q.justice];
    if (js && sway) {
      const signed = party === 'claim' ? sway : -sway;
      js.lean = clamp(Math.round((js.lean + signed) * 10) / 10, -TUNING.jury.lean.max, TUNING.jury.lean.max);
      const b = this.c.jury?.blocs.find((x) => x.id === q.justice);
      if (b && Math.abs(sway) >= 1) {
        const cue: JuryCue = sway > 0 ? 'nod' : 'frown';
        this.emit({ kind: 'jury', text: cueText(b, { bloc: b.id, cue, toward: party }, (p) => this.sideWord(p)), bloc: b.id, cue, toward: party });
      }
    }
  }

  private finishTrial(): void {
    const s = this.state;
    s.phase = 'verdict';
    // From the bench, a judge-alone trial waits for the player's findings and
    // a jury for the player's charge (game/rules/bench.ts). Anything else
    // decides on its own.
    if (s.bench && (this.c.verdictBy === 'judge' || this.chargesJury || this.panel)) return;
    s.verdict = decideVerdict(this.c, s.proof, s.jury);
    this.announce();
  }

  /**
   * Bench mode, the Court of Appeal: the player presides, and votes on each
   * ground (accepted or not) alongside the other two justices, who vote as
   * they heard the hearing. A majority decides (game/rules/panel.ts).
   */
  vote(accepts: Record<string, boolean>): Verdict {
    if (this.prompt !== 'vote') throw new Error('No vote to cast now');
    const missing = this.c.issues.filter((i) => typeof accepts[i.id] !== 'boolean');
    if (missing.length) throw new Error(`Vote on every ground (${missing.map((i) => i.id).join(', ')})`);
    const s = this.state;
    const seat = { justice: this.c.judge.id, accepts: Object.fromEntries(this.c.issues.map((i) => [i.id, accepts[i.id] as boolean])) };
    s.verdict = verdictFromPanel(this.c, panelDecision(this.c, s.jury as JuryState, TUNING.panel.bar, seat));
    // The player sits in the presiding justice's seat: their own dissent is theirs, not hers.
    if (s.verdict.panel?.dissent === seat.justice) {
      const name = this.c.cast.find((m) => m.id === seat.justice)?.name ?? seat.justice;
      s.verdict.label = s.verdict.label.replace(`${name} dissenting`, 'the presiding justice dissenting');
    }
    this.announce();
    return s.verdict;
  }

  /** A criminal jury from the bench: the player charges it before it decides. */
  private get chargesJury(): boolean {
    return !!this.state.bench && !!this.state.jury && hasJury(this.c) && !this.panel && this.c.kind === 'criminal';
  }

  /**
   * In front of the player's bench, counsel sometimes push a closing point
   * the record doesn't bear out: it backfires as usual, and the judge should
   * tell a jury that what counsel say is not evidence (game/rules/charge.ts).
   */
  private benchOverreach(party: Party, ids: string[]): string[] {
    const s = this.state;
    if (!s.bench || this.panel) return ids;
    s.bench.points ??= [];
    const rng = stream(s.seed, `bench-overreach:${party}`);
    if (!rng.chance(TUNING.bench.charge.overreach)) return ids;
    const pool = this.c.closing.filter((pt) => pt.party === party && !ids.includes(pt.id) && !this.supported(party, pt.needs));
    return pool.length ? [...ids, rng.pick(pool).id] : ids;
  }

  /**
   * Bench mode, a jury trial: the player's charge. The jury heard the trial
   * as always; the charge decides what each bloc makes of it
   * (game/rules/charge.ts), and then the jury decides. The sitting checks the
   * charge and keeps the errors (game/rules/bench.ts).
   */
  charge(given: readonly InstructionId[]): Verdict {
    if (this.prompt !== 'charge') throw new Error('No jury to charge now');
    const s = this.state;
    const bench = s.bench as BenchState;
    bench.charge = [...new Set(given)];
    const charged = chargeJury(this.c, s, s.jury as JuryState, bench.charge);
    s.verdict = decideVerdict(this.c, s.proof, charged.jury, charged.vote);
    this.announce();
    return s.verdict;
  }

  /**
   * Bench mode, judge alone: the player's finding on each issue (proved or
   * not) becomes the verdict. Their reasons and the appeal are the sitting's
   * business (game/rules/bench.ts).
   */
  deliver(proved: Record<string, boolean>): Verdict {
    if (this.prompt !== 'findings') throw new Error('No findings to make now');
    const missing = this.c.issues.filter((i) => typeof proved[i.id] !== 'boolean');
    if (missing.length) throw new Error(`Make a finding on every issue (${missing.map((i) => i.id).join(', ')})`);
    const s = this.state;
    s.verdict = verdictFromFindings(this.c, Object.fromEntries(this.c.issues.map((i) => [i.id, proved[i.id] as boolean])));
    this.announce();
    return s.verdict;
  }

  private announce(): void {
    const s = this.state;
    if (!s.verdict) return;
    this.emit({ kind: 'phase', text: this.panel ? 'Decision' : 'Verdict' });
    this.emit({ kind: 'verdict', text: s.verdict.label, speaker: this.judgeSpeaker });
    // A split court: the dissenting justice gives their reasons.
    const dissent = s.verdict.panel?.dissent;
    const reasons = dissent ? this.c.panel?.justices.find((j) => j.id === dissent)?.dissent : undefined;
    if (reasons?.length) for (const id of reasons) this.line(id);
  }

  // ---------------------------------------------------------------------------
  // Bookkeeping

  /**
   * Apply proof changes. `cause` gets its theme bonus on effects that help it.
   * Returns the total amount of proof that moved.
   */
  private applyEffects(effects: Effects, cause: Party | null, scale: number, useThemes = true): number {
    const s = this.state;
    const themeIssues = cause && useThemes ? new Set(this.themesFor(cause).flatMap((t) => t.issues)) : new Set<string>();
    const applied: Effects = {};
    let total = 0;
    for (const [issue, raw] of Object.entries(effects)) {
      if (!(issue in s.proof)) continue;
      let d = raw * scale;
      const helps = cause !== null && (cause === 'claim' ? d > 0 : d < 0);
      if (helps && themeIssues.has(issue)) d *= TUNING.themeBonus;
      const before = s.proof[issue] as number;
      const after = clamp(Math.round((before + d) * 10) / 10, 0, 100);
      s.proof[issue] = after;
      if (after !== before) {
        applied[issue] = Math.round((after - before) * 10) / 10;
        total += Math.abs(after - before);
      }
    }
    if (total > 0) this.emit({ kind: 'proof', text: '', effects: applied });
    // The jury hears it too, each bloc as closely as it's listening.
    if (total > 0 && s.jury) hear(this.c, s.jury, applied);
    return total;
  }

  /** Something happened in front of the jury: show what the jurors do. */
  private juryEvent(ev: JuryEvent): void {
    const jury = this.state.jury;
    if (!jury) return;
    let moves = react(this.c, jury, ev);
    if (this.panel) {
      // Justices never drift off: only a nod or a frown shows.
      for (const st of Object.values(jury)) st.attention = TUNING.jury.attention.max;
      moves = moves.filter((m) => m.cue === 'nod' || m.cue === 'frown');
    }
    const blocs = this.c.jury?.blocs ?? [];
    // When every bloc does the same thing, it's the whole jury.
    const groups = new Map<string, typeof moves>();
    for (const m of moves) {
      const key = `${m.cue}:${m.toward ?? ''}`;
      groups.set(key, [...(groups.get(key) ?? []), m]);
    }
    for (const group of groups.values()) {
      const first = group[0];
      if (!first) continue;
      const whole = blocs.length > 1 && group.length === blocs.length;
      const list = whole ? [{ ...first, bloc: 'all' }] : group;
      for (const m of list) {
        const b = m.bloc === 'all' ? { id: 'all', label: this.panel ? 'all three justices' : 'the jury', size: 12, lean: 0, attention: 0, listens: [] } : blocs.find((x) => x.id === m.bloc);
        if (!b) continue;
        this.emit({ kind: 'jury', text: cueText(b, m, (p) => this.sideWord(p)), bloc: m.bloc, cue: m.cue, ...(m.toward ? { toward: m.toward } : {}) });
      }
    }
  }

  /** "the Crown", "the defence", "the plaintiff", "the defendant". */
  sideWord(party: Party): string {
    if (this.panel) return party === 'claim' ? 'the appellant' : 'the respondent';
    if (party === 'claim') return this.c.kind === 'criminal' ? 'the Crown' : 'the plaintiff';
    return this.c.kind === 'criminal' ? 'the defence' : 'the defendant';
  }

  private wasted(party: Party): void {
    this.bumpPatience(party, -this.penalty(TUNING.patience.wastedQuestion), 'a question that moved nothing');
  }

  /** Has the player had an objection sustained in this trial? (The log shows each ruling after the objection.) */
  private playerSustained(): boolean {
    const me = this.speakerFor(this.player);
    let mine = false;
    for (const e of this.state.log) {
      if (e.kind === 'line' && e.lineId?.includes('.object.')) mine = e.speaker === me;
      else if (e.kind === 'ruling' && e.text === 'Sustained' && mine) return true;
    }
    return false;
  }

  /**
   * A question a motion of the player's would have kept out, when that motion
   * wasn't granted before trial: which motion, and how the judge rules now.
   * Granted when the player never argued it and has its basis; refused when
   * it was argued and denied (already ruled on) or has no basis.
   */
  private lateMotion(item: Testimony | CrossLine): { motion: Motion; sustain: boolean; argued: boolean } | null {
    if (!item.excludedBy) return null;
    const motion = this.c.motions.find((m) => m.id === item.excludedBy && (m.party ?? this.c.playerParty) === this.player);
    if (!motion || this.prep.granted.includes(motion.id)) return null;
    const argued = this.prep.motion === motion.id;
    const known = new Set([...this.prep.found, ...(this.prep.memory?.ids ?? [])]);
    const basis = (motion.requires ?? []).every((r) => known.has(r));
    return { motion, sustain: !argued && basis, argued };
  }

  private lateMotionRuling(late: { motion: Motion; sustain: boolean; argued: boolean }, objector: Party, item: Testimony | CrossLine, stand: string): void {
    const s = this.state;
    const what = lowerFirst(late.motion.label);
    if (late.sustain) {
      this.judgeSay(STOCK.sustained, 'sustained', 'stern');
      this.judgeSay(REASON.lateMotion(what));
      this.bumpPatience(objector, TUNING.patience.goodObjection, 'objection sustained');
      this.ws(stand).used.push(item.id);
      this.emit({ kind: 'ruling', text: 'Sustained' });
      return;
    }
    this.judgeSay(STOCK.overruled, 'overruled');
    if (late.argued) {
      // Already argued and lost before trial: a fair try, so it costs nothing.
      this.judgeSay(REASON.motionRuled);
      this.emit({ kind: 'ruling', text: 'Overruled' });
      return;
    }
    this.judgeSay(REASON.noMotionBasis(what));
    this.emit({ kind: 'ruling', text: 'Overruled' });
    const base = this.c.stage === 1 ? TUNING.patience.wrongObjectionStage1 : TUNING.patience.wrongObjection;
    this.bumpPatience(objector, -this.penalty(base), 'objection overruled');
    if (s.conduct) s.conduct.overruled++;
    this.juryEvent({ kind: 'overruled', by: objector });
  }

  /** Why the judge overruled: the judge's one-line reason (game/rules/stock.ts REASON). */
  private overruleReason(kind: Pending['kind'], ground: Ground, proper: Ground | undefined, judgeErrs: boolean): string {
    if (judgeErrs) return REASON.judgeErrs;
    if (ground === 'leading' && kind === 'cross') return REASON.leadingOnCross;
    if (proper && proper !== ground) return REASON.otherGround(ground);
    return REASON.wrongGround[ground];
  }

  private penalty(base: number): number {
    return Math.round(base * (1 + (TUNING.patience.strictScale - 1) * this.c.judge.strictness));
  }

  private bumpPatience(party: Party, delta: number, why: string): void {
    const s = this.state;
    const before = s.patience[party];
    s.patience[party] = clamp(before + delta, 0, TUNING.patience.max);
    // Logged so the interface can show what moved it, and when.
    const moved = s.patience[party] - before;
    if (moved !== 0) this.emit({ kind: 'tally', text: why, party, patience: moved });
    // A judge who has run out of patience cuts counsel off for the phase.
    if (s.patience[party] <= 0 && before > 0) {
      s.ap[party] = 0;
      this.judgeSay(STOCK.cutOff, 'cutOff', 'angry');
    }
  }

  private addRecord(id: string): void {
    if (!this.state.record.includes(id)) this.state.record.push(id);
  }

  private line(id: string): void {
    const l = this.lines.get(id);
    if (!l) throw new Error(`Missing script line "${id}"`);
    this.emit({ kind: 'line', text: l.text, speaker: l.speaker, lineId: l.id, ...(l.emotion ? { emotion: l.emotion } : {}) });
  }

  /**
   * The court speaks. A career judge's stock lines carry their voice file
   * (`key`); on the bench the player is the judge and silent, so text only.
   */
  private judgeSay(text: string, key?: string, emotion?: Emotion): void {
    if (this.state.bench) this.say(BENCH_SPEAKER, text, undefined, emotion);
    else this.say(this.c.judge.id, text, key ? stockId(this.c.judge.id, key) : undefined, emotion);
  }

  private say(speaker: string, text: string, lineId?: string, emotion?: Emotion): void {
    this.emit({ kind: 'line', text, speaker, ...(lineId ? { lineId } : {}), ...(emotion ? { emotion } : {}) });
  }

  private emit(e: TrialEvent): void {
    // Notes are built from names like "the exit still": start them with a capital.
    if (e.kind === 'note' && e.text) e.text = e.text[0]!.toUpperCase() + e.text.slice(1);
    this.state.log.push(e);
  }
}

/** "Exclude the show-up identification" -> "exclude the show-up identification". */
function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}
