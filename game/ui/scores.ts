// The trial's numbers, as the player has seen them so far.
//
// The rules engine works a whole move out at once, but the courtroom plays
// it line by line. So the issue meters, the judge's patience and the actions
// on screen are worked back from the log to the line that's showing: a
// meter moves when the answer that moved it is heard, not before.
//
// Three numbers play in court:
// - Actions: what each move costs. Every part of the trial (each side's
//   case, then closing) starts with a fresh set; left-overs don't carry on.
// - Issues: how far each one is proved (0 to 100), against the line it must
//   reach. Answers, exhibits, objections and closing arguments move them.
// - Patience: how the judge feels about you. It adds or takes away actions
//   at the start of each part.
// Record points come only from the verdict, and add up on your career.

import type { ApBudget, Trial, TrialEvent } from '../rules/trial.ts';
import type { Party } from '../rules/types.ts';

/** The issue meters as they stood once the first `upTo` log entries had played. */
export function proofAt(t: Trial, upTo: number): Record<string, number> {
  const proof = { ...t.state.proof };
  const log = t.state.log;
  for (let i = Math.max(0, upTo); i < log.length; i++) {
    const e = log[i] as TrialEvent;
    if (e.kind !== 'proof') continue;
    for (const [id, d] of Object.entries(e.effects ?? {})) if (id in proof) proof[id] = (proof[id] as number) - d;
  }
  return proof;
}

/** A side's patience once the first `upTo` log entries had played. */
export function patienceAt(t: Trial, party: Party, upTo: number): number {
  let p = t.state.patience[party];
  const log = t.state.log;
  for (let i = Math.max(0, upTo); i < log.length; i++) {
    const e = log[i] as TrialEvent;
    if (e.kind === 'tally' && e.party === party) p -= e.patience ?? 0;
  }
  return p;
}

/** What moved between two points in the log: each issue's change, and the player's patience changes with why. */
export interface Moved {
  proof: Record<string, number>;
  patience: { delta: number; why: string }[];
}

export function movedIn(t: Trial, from: number, to: number): Moved {
  const out: Moved = { proof: {}, patience: [] };
  const log = t.state.log;
  for (let i = Math.max(0, from); i < Math.min(to, log.length); i++) {
    const e = log[i] as TrialEvent;
    if (e.kind === 'proof') for (const [id, d] of Object.entries(e.effects ?? {})) out.proof[id] = Math.round(((out.proof[id] ?? 0) + d) * 10) / 10;
    if (e.kind === 'tally' && e.party === t.player && e.patience) out.patience.push({ delta: e.patience, why: e.text });
  }
  for (const [id, d] of Object.entries(out.proof)) if (Math.abs(d) < 0.5) delete out.proof[id];
  return out;
}

/** The player's actions for the part of the trial that's on (from its phase entry), if it said. */
export function budgetNow(t: Trial): ApBudget | null {
  const log = t.state.log;
  for (let i = log.length - 1; i >= 0; i--) {
    const e = log[i] as TrialEvent;
    if (e.kind === 'phase') return e.budget?.[t.player] ?? null;
  }
  return null;
}

/** Whether a change to an issue's meter is good for the player (the claim side wants it up). */
export function helps(t: Trial, delta: number): boolean {
  return (t.player === 'claim') === delta > 0;
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** A signed whole number with a real minus sign: +6, −3. */
export function signed(n: number): string {
  const r = Math.round(n);
  return r > 0 ? `+${r}` : r < 0 ? `−${-r}` : '0';
}

/**
 * How the player's actions for a new part were worked out, in words:
 * "9 actions for this part: 3, plus 2 for each of 3 witnesses, plus 1 for
 * the judge's patience."
 */
export function budgetWords(b: ApBudget, closing: boolean, bench: boolean): string {
  const judge = bench ? "the bench's patience" : "the judge's patience";
  const parts: string[] = [String(b.base)];
  if (b.witnesses && b.perWitness) parts.push(`plus ${b.perWitness} for each of ${plural(b.witnesses, 'witness', 'witnesses')}`);
  if (b.patience > 0) parts.push(`plus ${b.patience} for ${judge}`);
  if (b.patience < 0) parts.push(`minus ${-b.patience} for ${judge}`);
  if (b.junior) parts.push(`plus ${b.junior} for your junior`);
  // A part never starts with fewer than its floor, whatever the judge thinks.
  if (b.base + b.perWitness * b.witnesses + b.patience + b.junior < b.total) parts.push(`but never fewer than ${b.total}`);
  const sum = parts.length > 1 ? `: ${parts.join(', ')}` : '';
  const what = closing ? (bench ? 'your submissions' : 'closing') : 'this part';
  return `You get ${plural(b.total, 'fresh action', 'fresh actions')} for ${what}${sum}. Actions left from before don't carry over.`;
}
