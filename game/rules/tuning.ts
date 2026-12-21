// Every tuning number for the trial, in one place.
// These are starting values from docs/HANDOFF.md section 4, to be tuned with
// the balance bots (tools/bots.ts). Change them here, never inline.

import type { CounselStyle, CrossKind } from './types.ts';

export const TUNING = {
  /** Proof needed to decide an issue for the side carrying the burden. */
  threshold: {
    criminal: 75, // beyond reasonable doubt
    civil: 50, // balance of probabilities
  },

  /** Action-point cost of each action. */
  cost: {
    question: 1,
    press: 2,
    impeach: 2,
    exhibit: 1,
    object: 1,
    recess: 3,
    put: 1,
    rest: 0,
    closingPoint: 1,
  } satisfies Record<CrossKind | 'exhibit' | 'object' | 'recess' | 'put' | 'rest' | 'closingPoint', number>,

  /** Action points each side gets per phase. */
  ap: {
    caseBase: 3, // per side, per witness phase
    perWitness: 2, // plus this for each witness in the phase
    closing: 3,
    /** Patience above or below 50 adds or removes 1 AP per this many points. */
    patienceStep: 20,
  },

  patience: {
    max: 100,
    /** Lost for an objection the judge overrules (scaled up by strictness). */
    wrongObjection: 5,
    /** The same in stage 1, where players learn the grounds (playtest round 1, finding 6). */
    wrongObjectionStage1: 3,
    /** Gained when an objection is sustained. */
    goodObjection: 1,
    /** Lost for a question that moves nothing. */
    wastedQuestion: 2,
    /** Lost when a press fails and the witness holds firm. */
    failedPress: 2,
    /** Lost for pressing a sympathetic witness hard (bullying). */
    bullying: 6,
    /** Lost for a closing point that isn't on the record. */
    unprovenPoint: 5,
    /** Gained per unspent AP when resting early. */
    restPerAP: 2,
    /** Strictness 1 multiplies penalties by this much (strictness 0 by 1). */
    strictScale: 1.6,
  },

  press: {
    /** Chance a press lands on a fully composed witness... */
    baseChance: 0.6,
    /** ...rising by this much as their composure drops to zero. */
    shakenBonus: 0.35,
    /** Share of the effect that swings the other way when a press fails. */
    backlash: 0.25,
  },

  /** "Put it to them": a denied press, answered with a fact the player found. */
  put: {
    /** Credibility the witness loses for having denied it. */
    credibility: 10,
  },

  /** A chosen theme multiplies a side's own helpful effects on its issues. */
  themeBonus: 1.2,
  /**
   * Opposing counsel's direct follows the witness's story: among questions
   * worth at least this share of its best one, it asks the earliest in the
   * file (game/rules/opponent.ts). 1 would be pure value order, 0 pure file order.
   */
  storyOrder: 0.6,
  /** Share of a closing point's delta that swings back when it isn't proved. */
  unprovenBackfire: 0.5,
  /** Recess restores this much composure to the witness on the stand. */
  recessComposure: 40,

  /** Opposing counsel behaviour by style. */
  styles: {
    grinder: { objectRate: 0.6, accuracy: 0.85, frivolous: 0.02, riskTaste: 0.2, pressTaste: 0.8, reserve: 1 },
    showman: { objectRate: 0.4, accuracy: 0.75, frivolous: 0.05, riskTaste: 0.7, pressTaste: 1.4, reserve: 1 },
    technician: { objectRate: 0.85, accuracy: 0.95, frivolous: 0.01, riskTaste: 0.1, pressTaste: 0.9, reserve: 2 },
  } satisfies Record<CounselStyle, StyleTuning>,

  /**
   * How much opposing counsel fancies the improper questions written for them
   * (`bench` in a case file) in a career trial, by style: an ordinary question
   * worth the same is 1. Over 1, they try it before better ones, so the
   * player has something to object to.
   */
  tryOn: { grinder: 3, showman: 4, technician: 2.5 } satisfies Record<CounselStyle, number>,

  /** Appeals (game/rules/appeal.ts). */
  appeal: {
    /** Chance the appeal is allowed, by the strongest ground argued. */
    chance: { decisive: 0.85, material: 0.35, slight: 0.1, none: 0 },
    /** Taken off for each ground that isn't an error at all. */
    badGround: 0.15,
    maxChance: 0.9,
    maxGrounds: 3,
    /** An error that moved an issue this much is material. */
    material: 5,
    /** "Unreasonable verdict" is only arguable when an issue cleared the bar by this little. */
    closeCall: 3,
  },

  /** Judge and rival memory (game/rules/memory.ts). */
  memory: {
    /** A judge's standing moves 1 point per this much patience gained or lost in a trial... */
    patiencePerPoint: 4,
    /** ...by at most this much per trial. */
    maxPerCase: 5,
    /** Added for a clean trial: no bullying, no wrong objections, patience kept. */
    cleanTrial: 2,
    /** Taken off a judge's standing for a trial where the player bullied a sympathetic witness. */
    bullyPenalty: 4,
    /** Standing at which a judge respects (or is wary of) the player. */
    respect: 5,
    /** A judge's standing changes their starting patience with the player by at most this much. */
    maxPatience: 12,
    /** A rival beaten this many times stops learning more. */
    maxRivalWins: 3,
    /** Per player win against them: how much more often a rival objects, and on the right ground. */
    rivalObject: 0.05,
    rivalAccuracy: 0.02,
    /** A rival beaten this many times offers a deal one find sooner. */
    rivalDealAfter: 2,
  },

  /** Juries (game/rules/jury.ts), King's Bench from stage 3. */
  jury: {
    /** Jurors on a criminal jury. Every one must agree. */
    criminalSize: 12,
    /** A bloc paying no attention at all still takes in this share of what moves... */
    hearFloor: 0.4,
    /** ...and a bloc listening for an issue takes in a little more of it. */
    listenBonus: 1.15,
    attention: {
      min: 10,
      max: 100,
      /** Every question answered (restless blocs lose this much again). */
      question: -1,
      /** A question that moves nothing. */
      wasted: -2,
      /** An exhibit entered (practical blocs gain `practical` more). */
      exhibit: 5,
      practical: 3,
      /** An impeachment that lands. */
      impeach: 6,
      /** A press that lands. */
      press: 3,
      /** A witness breaking down. */
      broken: 8,
      /** An objection the judge overrules as wrong. */
      overruled: -2,
      /** A recess: a break and some air. */
      recess: 15,
      /** Each unused AP when a side rests early. */
      restPerAP: 1,
      /** An opening theme on an issue the bloc listens for. */
      theme: 6,
      /** Above this a bloc leans in; below `drifting` it shifts in its seats. */
      leaning: 70,
      drifting: 35,
    },
    lean: {
      /** A bloc's lean never passes this, either way. */
      max: 12,
      /** An opening theme on an issue the bloc listens for, toward that side. */
      theme: 1.5,
      /** Pressing a sympathetic witness hard, against the side that did it (soft blocs: twice). */
      bullying: 3,
      /** A press that fails, against the side that tried it. */
      failedPress: 1,
      /** An impeachment that lands, toward the side that made it (sceptical blocs: twice). */
      impeach: 1,
      /** A proved closing point on an issue the bloc listens for. */
      closingPoint: 1,
      /** A closing point that isn't on the record, against the side that made it. */
      unproven: 2,
    },
    /** From this difficulty the jury's meters are hidden: read them from the jurors. */
    hideMetersFrom: 4,
    /** The jury-reader perk: every bloc starts this much more attentive. */
    readerAttention: 10,
  },

  /** The Court of Appeal (game/rules/panel.ts), stage 4. */
  panel: {
    /** Justices on a panel. A majority decides. */
    size: 3,
    /** How far a justice must accept a ground (their own board plus lean) to allow the appeal on it. */
    bar: 60,
    /** Share of an unsupported answer's effects that swings back against the side that gave it. */
    answerBackfire: 0.5,
    /** Lean lost with the asking justice for an answer the record doesn't support. */
    unsupportedSway: 3,
  },

  /** The firm (game/rules/firm.ts): stage 3's file choices and mentored junior. */
  firm: {
    /** A colleague's chance of winning a file of difficulty d is skill - d x perDifficulty. */
    perDifficulty: 0.12,
    /** Chance a file the colleague doesn't win ends in a deal or partial rather than a loss. */
    partial: 0.5,
  },

  /** The founder's own firm (game/rules/practice.ts), stage 4. */
  practice: {
    /** Firm health when the firm opens, out of 100. */
    start: 40,
    /** For each of the founder's own stage 4 results. */
    mine: { win: 8, partial: 3, loss: -5 },
    /** And a win in the firm's focus counts this much more. */
    focusWin: 2,
    /** For each delegated file's result. */
    delegated: { win: 4, partial: 1, loss: -3 },
    /** For each person on staff. */
    hire: 2,
    /** A delegated file in the firm's focus: added to the associate's chance of winning. */
    focusSkill: 0.1,
    /** Firm health that makes the founder a named partner, then managing partner. */
    named: 65,
    managing: 85,
    /** Prep days a file gains from perks, at most (a junior who digs, an investigator, the focus). */
    maxPrepDays: 2,
  },

  /** Endings (game/rules/ending.ts). */
  ending: {
    /** The career's last stage: when it's over, the career ends. */
    finalStage: 4,
    /** The highest title each number of late promotions still allows (0 late, 1 late, 2 or more). */
    capByLate: ['managing', 'named', 'founder'] as const,
  },

  /** Promotion (game/rules/promotion.ts): the share of a stage's possible points needed to move up. */
  promotion: {
    share: 0.5,
  },

  /** Bench mode: the player as judge (game/rules/bench.ts, docs/BENCH.md). */
  bench: {
    /** How the counsel in the player's usual chair prepared: the share of sittings with a planned prep (the rest follow leads at random). */
    plannedPrep: 0.6,
    /** Pretrial motions. Each side brings at most one: a motion it has a basis for with this chance, */
    bringBacked: 0.9,
    /** one it holds only part of the basis for with this chance, */
    bringWeak: 0.5,
    /** and one it holds none of with this chance. */
    bringBare: 0.15,
    /** In front of the player's bench, counsel object to an improper question at least this often, */
    objectRate: 0.8,
    /** and to a proper question at least this often (an objection the judge should overrule). */
    frivolous: 0.12,
    /** and both tables test a new judge with improper questions at least this readily (a style's riskTaste). */
    riskTaste: 0.6,
    /** The side that lost files an appeal on slight grounds alone this often (counsel advise against most of them; decisive and material ones are always filed). */
    appealSlight: 0.1,
    /** An evidence error is material only if, put right, an issue it moved would sit within this many points of the bar; further out, the evidence was overwhelming and the error slight (the curative proviso). */
    overwhelming: 10,
    /** Of a court's points on offer, the share a judge needs to move up on time (a judgment that stands is the norm, so the bar sits above the lawyer's half). */
    promotionShare: 0.7,
    /** From this case difficulty the judge picks the reason for each ruling; in easier cases the ground fills it in (docs/BENCH.md section 3). */
    reasonsFrom: 3,
    /** A right ruling with the wrong reason still stands, but takes this share off the sitting's points (each). */
    wrongReason: 0.05,
    /** The judge bots (tools/bench.ts): the chance each rules right. */
    bots: { perfect: 1, careful: 0.95, average: 0.75, random: 0.5 },
    /** A judgment's share of the points: no appeal (or nothing to appeal), upheld with a harmless error noted, overturned. */
    score: { standing: 1, harmless: 0.6, overturned: 0 },
    /**
     * Judge-alone findings (docs/BENCH.md section 6). Within `close` points of
     * the bar a finding stands either way; past it, a finding against the
     * board is unreasonable, and a material ground of appeal, until it is
     * `unreasonable` points out, where it becomes a decisive one. Each
     * finding rests on 1 to `maxReasons` reasons.
     */
    findings: { close: 5, unreasonable: 15, maxReasons: 2 },
    /**
     * The jury charge (docs/BENCH.md section 5, game/rules/charge.ts). What a
     * gap or a wrong instruction does to the jury: points off the bar with no
     * burden of proof (`noBurden`) or "if it is likely, convict" (`likely`);
     * lean toward the Crown with no elements (`elements`), no word on the
     * accused's silence (`silence`) or the wrong one (`silenceWrong`); the
     * share of the accused's evidence lost with no instruction on it
     * (`account`) or "which story you prefer" (`preferWrong`); the share of an
     * impeachment taken as proof with no limit on it (`prior`); how far an
     * unproved closing point sways a jury told nothing (`sway`, on top of
     * undoing its backfire). With no lesser offence left to them, a bloc that
     * would have found the lesser convicts when every issue is within
     * `compromise` of the bar, and acquits otherwise. In bench closings each
     * side makes one point the record doesn't bear out with `overreach`.
     */
    charge: {
      noBurden: 8,
      likely: 12,
      elements: 4,
      silence: 3,
      silenceWrong: 5,
      account: 0.3,
      preferWrong: 0.45,
      prior: 0.5,
      sway: 0.5,
      compromise: 10,
      overreach: 0.35,
    },
    /**
     * Running the courtroom (docs/BENCH.md section 4). "Move on, Counsel" is
     * right for a question that would move `trivial` points or fewer; the
     * trial also pauses on every press and, so a pause never gives the answer
     * away, on this share of other questions (`decoy`). Counsel who have had
     * their recess ask for a second one this often (`secondRecess`). A side
     * that asks `warnAfter` improper questions nobody objects to should be
     * warned.
     */
    stepIn: { trivial: 1, decoy: 0.1, secondRecess: 0.5, warnAfter: 2 },
    /**
     * The pre-charge conference (docs/BENCH.md section 15): counsel see the
     * draft charge first. The side a missing instruction helps asks for it
     * this often (`askMissing`); the defence objects to a wrong one this
     * often (`objectWrong`); and this often one side asks for something that
     * suits it rather than the law (`misguided`).
     */
    precharge: { askMissing: 0.6, objectWrong: 0.85, misguided: 0.35 },
    /**
     * The fairness count: `many` step-ins against one side, and `gap` more
     * than against the other, make "the judge's interventions made the trial
     * unfair" a ground of appeal, however right each one was.
     */
    fairness: { many: 5, gap: 3 },
  },

  /** Record points = difficulty x this x the outcome's weight. */
  pointsPerDifficulty: 10,
  outcomeWeight: {
    win: 1,
    appealWin: 0.6,
    partial: 0.4,
    loss: 0,
    /** A Crown withdrawal of a charge that could have been proved, or before
     *  the file was investigated: a quarter of a partial (playtest round 2, finding 27). */
    withdrawnProvable: 0.1,
  },

  /** Withdrawing a charge (Crown path): when it counts as a fair withdrawal. */
  withdraw: {
    /** The file counts as investigated once this share of the prep days is spent (or no lead is left to follow). */
    investigated: 0.5,
    /** Fair when careful (expert) play would convict less often than this, on what the Crown found. */
    prospect: 0.5,
    /** Trials played to judge the prospect, per theory. */
    trials: 8,
  },
} as const;

export interface StyleTuning {
  /** Chance of objecting to an improper question. */
  objectRate: number;
  /** Chance of naming the right ground when objecting. */
  accuracy: number;
  /** Chance of objecting to a proper question anyway. */
  frivolous: number;
  /** 0 to 1: willingness to ask improper questions for a bigger effect. */
  riskTaste: number;
  /** Multiplier on how much they like pressing. */
  pressTaste: number;
  /** AP held back for objections during the other side's turns. */
  reserve: number;
}
