// One case from intake to verdict: intake, investigation, pretrial, trial.
// Like the trial, a CaseRun is a plain-JSON state plus pure rules, so it
// saves, replays and runs under the balance bots.

import { appealGrounds, decideAppeal, type AppealGround, type AppealResult } from './appeal.ts';
import { Rng, type RngState } from './rng.ts';
import { Trial, type TrialError, type TrialState } from './trial.ts';
import { recordPoints, type Outcome } from './verdict.ts';
import type { CourtNote } from './memory.ts';
import { TUNING } from './tuning.ts';
import type { CaseFile, Lead, Memory, Motion, Prep, Recall, Theory } from './types.ts';

export type Stage = 'intake' | 'investigation' | 'pretrial' | 'trial' | 'done';

export interface CaseNote {
  text: string;
  lines?: string[];
  /** What following the lead disclosed to the defence (Crown path). */
  disclosed?: string;
}

export interface RunError {
  kind: 'motion-wrongly-denied';
  motion: string;
}

export interface CaseResult {
  outcome: Outcome;
  label: string;
  points: number;
  via: 'trial' | 'deal' | 'withdrawn' | 'appeal';
}

export interface RunState {
  caseId: string;
  seed: string;
  rng: RngState;
  stage: Stage;
  daysLeft: number;
  found: string[];
  followed: string[];
  notes: CaseNote[];
  theory: string | null;
  motion: string | null;
  motionRuled: boolean;
  granted: string[];
  offer: 'none' | 'open' | 'declined' | 'accepted';
  trial: TrialState | null;
  errors: RunError[];
  result: CaseResult | null;
  /** Set once an appeal has been heard (one per case). */
  appeal?: AppealResult | null;
  /** What the judge and opposing counsel remembered when the case opened. */
  memory?: Memory;
}

export class CaseRun {
  readonly c: CaseFile;
  state: RunState;
  private rng: Rng;
  private trialObj: Trial | null = null;

  constructor(c: CaseFile, seed: string, saved?: RunState, memory?: Memory) {
    this.c = c;
    if (saved) {
      this.state = saved;
      this.rng = new Rng(saved.rng);
      if (saved.trial) this.trialObj = new Trial(c, this.prep(), seed, saved.trial);
      return;
    }
    this.rng = new Rng(`${seed}::case`);
    this.state = {
      caseId: c.id,
      seed,
      rng: this.rng.save(),
      stage: 'intake',
      // A mentored junior who digs, the firm's investigator, a file in the firm's
      // focus: a prep day each, up to TUNING.practice.maxPrepDays (game/rules/firm.ts, practice.ts).
      daysLeft: c.intake.prepDays + Math.min(TUNING.practice.maxPrepDays, (memory?.perks ?? []).filter((p) => p === 'prep-day').length),
      found: [...c.investigation.start],
      followed: [],
      notes: [],
      theory: null,
      motion: null,
      motionRuled: false,
      granted: [],
      offer: 'none',
      trial: null,
      errors: [],
      result: null,
      ...(memory ? { memory } : {}),
    };
  }

  private sync(): void {
    this.state.rng = this.rng.save();
  }

  private expect(stage: Stage): void {
    if (this.state.stage !== stage) throw new Error(`Not in ${stage} (now ${this.state.stage})`);
  }

  /** Close the intake file and start investigating. */
  begin(): void {
    this.expect('intake');
    this.state.stage = 'investigation';
  }

  // --- Investigation ---------------------------------------------------------

  private knows(ids: string[] | undefined): boolean {
    const mem = this.state.memory?.ids ?? [];
    return !ids || ids.every((id) => this.state.found.includes(id) || mem.includes(id));
  }

  /** Remembered scenes that play at this point (game/rules/memory.ts). */
  recallLines(at: Recall['at']): string[] {
    const mem = this.state.memory?.ids ?? [];
    const known = (id: string): boolean => this.state.found.includes(id) || mem.includes(id) || this.state.granted.some((m) => id === `granted:${m}`);
    return (this.c.recall ?? [])
      .filter((r) => r.at === at && r.requires.every(known) && !(r.unless ?? []).some(known))
      .flatMap((r) => r.lines);
  }

  /** How the player behaved in front of the judge, once a trial is over. */
  courtNote(): CourtNote | undefined {
    const t = this.state.trial;
    if (!t?.conduct) return undefined;
    return { patience: Math.round(t.patience[this.c.playerParty] - t.conduct.start), bullied: t.conduct.bullied, overruled: t.conduct.overruled };
  }

  /** Leads that can be followed now (requirements met, not done, affordable). */
  availableLeads(): Lead[] {
    return this.c.investigation.leads.filter(
      (l) => !this.state.followed.includes(l.id) && this.knows(l.requires) && l.days <= this.state.daysLeft,
    );
  }

  /** Leads that are visible but too expensive for the days left. */
  unaffordableLeads(): Lead[] {
    return this.c.investigation.leads.filter(
      (l) => !this.state.followed.includes(l.id) && this.knows(l.requires) && l.days > this.state.daysLeft,
    );
  }

  follow(leadId: string): Lead {
    this.expect('investigation');
    const lead = this.availableLeads().find((l) => l.id === leadId);
    if (!lead) throw new Error(`Lead "${leadId}" is not available`);
    const s = this.state;
    s.daysLeft -= lead.days;
    s.followed.push(lead.id);
    // What the Crown discloses, it knows too: both sides can prepare for it.
    for (const id of [`lead:${lead.id}`, ...lead.reveals, ...(lead.disclose?.ids ?? [])]) if (!s.found.includes(id)) s.found.push(id);
    s.notes.push({ text: lead.summary, ...(lead.lines ? { lines: lead.lines } : {}), ...(lead.disclose ? { disclosed: lead.disclose.note } : {}) });
    if (s.daysLeft <= 0 || this.availableLeads().length === 0) this.toPretrial();
    return lead;
  }

  /** Stop investigating early (or when the days run out). */
  endInvestigation(): void {
    this.expect('investigation');
    this.toPretrial();
  }

  private toPretrial(): void {
    const s = this.state;
    s.stage = 'pretrial';
    const offer = this.c.offer;
    if (offer) {
      const hits = offer.pressure.ids.filter((id) => s.found.includes(id)).length;
      // A rival the player keeps beating is quicker to offer a deal.
      const sooner = (s.memory?.rivalWins ?? 0) >= TUNING.memory.rivalDealAfter ? 1 : 0;
      if (hits >= Math.max(1, offer.pressure.needed - sooner)) s.offer = 'open';
    }
    this.sync();
  }

  // --- Pretrial ---------------------------------------------------------------

  availableTheories(): Theory[] {
    return this.c.theories.filter((t) => this.knows(t.requires));
  }

  chooseTheory(id: string): void {
    this.expect('pretrial');
    if (!this.availableTheories().some((t) => t.id === id)) throw new Error(`Theory "${id}" is not available`);
    this.state.theory = id;
  }

  /** Motions the player may bring (at most one per case). */
  motions(): Motion[] {
    return this.c.motions.filter((m) => (m.party ?? this.c.playerParty) === this.c.playerParty);
  }

  /** Has the player found what a motion needs? (The judge grants it only then, bar a mistake.) */
  backed(m: Motion): boolean {
    return this.knows(m.requires);
  }

  /** Bring one motion, or none. The judge grants it only if it has a basis. */
  bringMotion(id: string | null): boolean {
    this.expect('pretrial');
    const s = this.state;
    if (s.motionRuled) throw new Error('One motion per case');
    s.motionRuled = true;
    if (id === null) return false;
    const m = this.motions().find((x) => x.id === id);
    if (!m) throw new Error(`Motion "${id}" is not available`);
    s.motion = id;
    let granted = this.knows(m.requires);
    if (granted && this.rng.chance(this.c.judge.errorRate)) {
      granted = false;
      s.errors.push({ kind: 'motion-wrongly-denied', motion: id });
    }
    if (granted) s.granted.push(id);
    this.sync();
    return granted;
  }

  acceptOffer(): void {
    this.expect('pretrial');
    if (this.state.offer !== 'open' || !this.c.offer) throw new Error('No offer on the table');
    this.state.offer = 'accepted';
    this.finish('partial', this.c.offer.label, 'deal');
  }

  declineOffer(): void {
    if (this.state.offer === 'open') this.state.offer = 'declined';
  }

  /** Crown only: withdraw a weak charge. An honourable partial result. */
  canWithdraw(): boolean {
    return this.c.playerParty === 'claim' && this.c.kind === 'criminal' && this.c.court !== 'appeal' && this.state.stage === 'pretrial';
  }

  withdraw(): void {
    if (!this.canWithdraw()) throw new Error('Only the Crown can withdraw a charge before trial');
    this.finish('partial', 'The Crown withdraws the charge.', 'withdrawn');
  }

  prep(): Prep {
    const memory = this.state.memory;
    const perks = memory?.perks;
    return { found: [...this.state.found], theory: this.state.theory ?? '', granted: [...this.state.granted], disclosed: this.disclosed(), ...(memory ? { memory } : {}), ...(perks?.length ? { perks } : {}) };
  }

  /** Everything the player's side has had to disclose so far (Crown path). */
  disclosed(): string[] {
    const out = new Set<string>();
    for (const l of this.c.investigation.leads) if (this.state.followed.includes(l.id)) for (const id of l.disclose?.ids ?? []) out.add(id);
    return [...out];
  }

  startTrial(): Trial {
    this.expect('pretrial');
    if (!this.state.theory) throw new Error('Pick a theory of the case first');
    if (!this.state.motionRuled) this.state.motionRuled = true;
    if (this.state.offer === 'open') this.state.offer = 'declined';
    this.state.stage = 'trial';
    this.trialObj = new Trial(this.c, this.prep(), this.state.seed);
    this.state.trial = this.trialObj.state;
    return this.trialObj;
  }

  // --- Trial -------------------------------------------------------------------

  get trial(): Trial {
    if (!this.trialObj) throw new Error('No trial yet');
    return this.trialObj;
  }

  /** Call after each trial action: records the result once the verdict is in. */
  update(): void {
    const t = this.trialObj;
    if (!t) return;
    this.state.trial = t.state;
    const v = t.state.verdict;
    if (v && this.state.stage === 'trial') this.finish(v.outcome, v.label, 'trial');
  }

  /** Errors that happened in this case, for the appeal. */
  errors(): (TrialError | RunError)[] {
    return [...this.state.errors, ...(this.state.trial?.errors ?? [])];
  }

  // --- Appeal --------------------------------------------------------------------

  /** A lost trial can be appealed once. */
  canAppeal(): boolean {
    const s = this.state;
    // The Court of Appeal is the last word in this game: its decisions aren't appealed.
    return s.stage === 'done' && s.result?.via === 'trial' && s.result.outcome === 'loss' && !s.appeal && !!s.trial && this.c.court !== 'appeal';
  }

  appealGrounds(): AppealGround[] {
    if (!this.state.trial) return [];
    return appealGrounds(this.c, this.state.trial, this.errors());
  }

  appeal(picked: string[]): AppealResult {
    if (!this.canAppeal()) throw new Error('Nothing to appeal');
    const result = decideAppeal(this.c, this.state.seed, this.appealGrounds(), picked);
    this.state.appeal = result;
    if (result.allowed) {
      const label = this.c.kind === 'criminal' ? 'Appeal allowed. The conviction is set aside.' : 'Appeal allowed. The judgment is set aside.';
      this.state.result = { outcome: 'win', label, points: recordPoints(this.c.difficulty, 'appealWin'), via: 'appeal' };
    } else if (this.state.result) {
      this.state.result = { ...this.state.result, label: `${this.state.result.label} Appeal dismissed.` };
    }
    return result;
  }

  private finish(outcome: Outcome, label: string, via: CaseResult['via']): void {
    this.state.stage = 'done';
    this.state.result = { outcome, label, points: recordPoints(this.c.difficulty, outcome), via };
    this.sync();
  }
}
