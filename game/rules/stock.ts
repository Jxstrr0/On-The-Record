// Stock courtroom lines the engine speaks for any character: objections,
// rulings, recesses. Each gets a line id of its own so every character can
// later have these voiced once and reused in every case.

import type { Ground } from './types.ts';

export const GROUND_LABEL: Record<Ground, string> = {
  hearsay: 'Hearsay',
  relevance: 'Relevance',
  leading: 'Leading',
  speculation: 'Speculation',
};

/** What each ground means, in plain words: for the judge's ruling and the lawyer's objection. */
export const GROUND_HELP: Record<Ground, string> = {
  hearsay: 'It asks the witness to repeat what someone said outside this court.',
  relevance: 'It has nothing to do with the issues the court must decide.',
  leading: 'It puts the answer in the witness’s mouth. Allowed on cross-examination, not on direct.',
  speculation: 'It asks the witness to guess at something they can’t know.',
};

export const GROUNDS: Ground[] = ['hearsay', 'relevance', 'leading', 'speculation'];

export const STOCK = {
  object: (ground: Ground): string => `Objection, Your Honour. ${GROUND_LABEL[ground]}.`,
  sustained: 'Sustained. The witness will not answer that.',
  overruled: 'Overruled. The witness may answer.',
  recess: 'We will take fifteen minutes. The witness may step down.',
  hold: "I've told you what I know.",
  rested: (who: string): string => `${who} has nothing further at this stage.`,
  callWitness: (name: string): string => `I call ${name}.`,
  noFurther: 'Nothing further for this witness.',
  cutOff: "Counsel, I've heard enough on that. Move along.",
} as const;

/**
 * The judge's one-line reason after a ruling (playtest round 1, finding 6), so
 * each ruling teaches the four grounds. Text only for now: no line id, so
 * nothing new to record (docs/VOICE.md).
 */
export const REASON = {
  /** Sustained on the right ground. */
  sustained: {
    hearsay: "The witness is repeating what someone said outside this court. That's hearsay.",
    relevance: "That has nothing to do with the issues in this trial.",
    leading: "Counsel is putting the answer in the witness's mouth. Ask it properly.",
    speculation: "The witness can't know that. It asks for a guess.",
  } satisfies Record<Ground, string>,
  /** Overruled: the question was fine on the ground given. */
  wrongGround: {
    hearsay: "The witness is telling us what they saw and heard themselves. That isn't hearsay.",
    relevance: 'It goes to the issues in this trial. It is relevant.',
    leading: "The question doesn't suggest its answer. It isn't leading.",
    speculation: "The witness can answer that from what they know. It isn't a guess.",
  } satisfies Record<Ground, string>,
  /** Overruled: leading is allowed on cross-examination. */
  leadingOnCross: 'Counsel may lead on cross-examination.',
  /** Overruled: a proper question on a ground it has (rare: the question was improper on another ground). */
  otherGround: (ground: Ground): string => `Not on ${GROUND_LABEL[ground].toLowerCase()}, Counsel.`,
  /** Overruled although the objection was good: the judge gets it wrong (an
   *  appealable error). "Noted" tells the player it may be worth an appeal. */
  judgeErrs: "I'll allow it. Your objection is noted for the record, Counsel.",
  /** Sustained: evidence a motion would have kept out, the motion never argued before trial (playtest round 2, finding 25). */
  lateMotion: (what: string): string => `Counsel should have moved to ${what} before trial, but the basis is there. I'll hear it now, and it stays out.`,
  /** Overruled: the same point was argued and denied before trial. */
  motionRuled: 'I ruled on that before trial, Counsel. It comes in.',
  /** Overruled: no basis for the motion this objection is really making. */
  noMotionBasis: (what: string): string => `I see nothing that would let me ${what}, Counsel.`,
} as const;

/**
 * Reasons that sound right but misread the law. On the bench, after each
 * ruling the judge picks the reason for it (docs/BENCH.md section 3), and
 * the list offers one of these beside the right one: a ruling that's right
 * for the wrong reason still stands, but costs a little on the score.
 */
export const MISREAD = {
  /** For sustaining an objection on each ground. */
  sustain: {
    hearsay: 'The witness may have misremembered it. That makes it hearsay.',
    relevance: "That answer would hurt one side's case badly. It isn't relevant.",
    leading: "The witness can answer it with a yes or a no. That's leading.",
    speculation: "It asks what the witness was thinking at the time. That's speculation.",
  } satisfies Record<Ground, string>,
  /** For overruling an objection on each ground. */
  overrule: {
    hearsay: 'The witness swears the words were said. That makes it admissible.',
    relevance: 'Counsel may ask a witness about anything at all.',
    leading: 'Counsel may lead their own witness.',
    speculation: "The witness sounds sure of it. That's enough.",
  } satisfies Record<Ground, string>,
} as const;

/** Line id for a stock line, so voice sheets can list them per character. */
export function stockId(speaker: string, key: string): string {
  return `stock.${speaker}.${key}`;
}

/**
 * Keys for the stock lines whose words change with the case, so each wording
 * has its own id (and its own voice file): calling a witness names them, and
 * resting names the side ("The Crown", "The defence", ...).
 */
export const STOCK_KEY = {
  call: (witnessId: string): string => `call.${witnessId}`,
  rest: (partyName: string): string => `rest.${partyName.replace(/^The /, '').toLowerCase()}`,
} as const;
