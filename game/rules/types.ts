// The case file format: what one authored case holds.
// Cases live in cases/<id>/case.json and are read by the engine without any
// code changes. docs/CASE-FORMAT.md explains every field for writers.
//
// Proof is always measured from the side that carries the burden (the Crown in
// a criminal case, the plaintiff in a civil one): 0 means "not proved at all",
// 100 means "proved beyond any doubt". Every effect in a case file is a change
// in proof, so +8 helps the Crown and -8 helps the defence.

/** The side that carries the burden ("claim") or answers it ("defence"). */
export type Party = 'claim' | 'defence';

export type CaseKind = 'criminal' | 'civil';
export type Court = 'provincial' | 'kings-bench' | 'appeal';
export type Ground = 'hearsay' | 'relevance' | 'leading' | 'speculation';
export type Emotion = 'neutral' | 'stern' | 'worried' | 'smug' | 'angry' | 'upset';
export type CounselStyle = 'grinder' | 'showman' | 'technician';

/** Issue id -> change in proof. */
export type Effects = Record<string, number>;

/**
 * Knowledge ids. A flat set of strings such as "ev:receipt" (evidence found),
 * "lead:canvass" (lead followed), "fact:..." (something learned), or ids the
 * trial puts on the record ("said:<testimony>", "exhibit:<evidence>",
 * "impeached:<line>", "broken:<witness>"). Requirements list ids that must all
 * be known.
 */
export type Requires = string[];

/** One scripted line. Its id is also the voice file name. */
export interface ScriptLine {
  id: string;
  speaker: string; // a character id from `cast`
  text: string;
  emotion?: Emotion;
  /**
   * In an office scene (`inOffice`): the speaker is leaving something out, so
   * they look away and shift as they finish. Looks only: never the player's
   * one clue to anything.
   */
  tell?: boolean;
}

export interface CastMember {
  id: string;
  name: string;
  role: string; // "Provincial Court judge", "the accused", ...
  /** Recurring characters carry over between cases (docs/continuity.md). */
  recurring?: boolean;
}

export interface Issue {
  id: string;
  name: string; // "Identity"
  question: string; // "Was it Dale Marchuk at the door?"
  /** Proof when the trial opens, before prep shifts. */
  start: number;
  /**
   * Court of Appeal only: what the panel orders if it allows the appeal on
   * this ground (default: a new trial). The issue is then a ground of appeal,
   * and its proof is how far the panel accepts it.
   */
  remedy?: Remedy;
}

/**
 * What a Court of Appeal orders when it allows an appeal on a ground:
 * acquittal (an acquittal is entered), new-trial (the case goes back for a
 * new trial), substitute (a lesser verdict or sentence replaces the one
 * appealed: a partial result). `label` replaces the default words.
 */
export interface Remedy {
  kind: 'acquittal' | 'new-trial' | 'substitute';
  label?: string;
}

export interface Theme {
  id: string;
  label: string;
  /** Issues this theme makes the judge or jury listen for. */
  issues: string[];
  /** Lines spoken in the opening when this theme is chosen. */
  lines?: string[];
}

export interface Theory {
  id: string;
  label: string;
  summary: string;
  /** Only offered if investigation found these. */
  requires?: Requires;
  themes: Theme[];
  /** Proof shifts applied when the trial opens with this theory. */
  shift?: Effects;
}

/** A question asked in direct examination, and the answer it gets. */
export interface Testimony {
  id: string;
  /** Short label for the button: "What she saw from the porch". */
  topic: string;
  lines: string[]; // question line, then answer line(s)
  effects: Effects;
  /** If set, the question is improper on this ground and can be objected to. */
  objection?: Ground;
  /** Questions in the same group cover the same ground: once one is heard, the rest close. */
  group?: string;
  requires?: Requires;
  /** If this motion is granted, the question can't be asked (its answer is excluded). */
  excludedBy?: string;
  /**
   * An improper question for opposing counsel to try (docs/BENCH.md): on the
   * bench either table's counsel may ask it, and in a career trial only the
   * other side's, for the player to object to. The player is never offered
   * it. It must have an `objection`.
   */
  bench?: boolean;
}

export type CrossKind = 'question' | 'press' | 'impeach';

/** A line of cross-examination. */
export interface CrossLine {
  id: string;
  kind: CrossKind;
  topic: string;
  lines: string[];
  effects: Effects;
  /** Damage to the witness's composure (press) or credibility (impeach). */
  composure?: number;
  credibility?: number;
  objection?: Ground;
  group?: string;
  requires?: Requires;
  /** Impeach only: the witness must already have said this ("said:<testimony id>"). */
  after?: string;
  excludedBy?: string;
  /** Lines when a press fails and the witness holds firm. */
  holdLines?: string[];
  /**
   * Press only: "Put it to them". When the witness denies it and the player
   * holds what `needs` lists, one more action confronts them with it: this
   * line, then the press's own answer. It always lands (docs/TRIAL-RULES.md).
   */
  put?: { needs: Requires; line: string };
  /** Never offered to the player: see `Testimony.bench`. Only a plain question can be one. */
  bench?: boolean;
}

export interface Witness {
  id: string; // also the cast id
  calledBy: Party;
  /** Bullying a sympathetic witness costs goodwill. */
  sympathetic: boolean;
  composure: number; // 0 to 100
  credibility: number; // 0 to 100, scales how much their testimony moves the issues
  direct: Testimony[];
  cross: CrossLine[];
  /** What comes out when their composure breaks: a contradiction. */
  broken?: { lines: string[]; effects: Effects };
  /** Optional: only callable if the side calling them knows these ids. */
  requires?: Requires;
}

export interface Evidence {
  id: string;
  name: string;
  description: string;
  /** The side that would put it on the record. */
  side: Party;
  /** Witnesses who can identify it, so it can be entered while they're on the stand. */
  through: string[];
  effects: Effects;
  /** Lines spoken when it is entered. */
  lines?: string[];
  excludedBy?: string;
  /** Knowledge ids needed before the side can use it (usually its own "ev:" id). */
  requires?: Requires;
}

export interface ClosingPoint {
  id: string;
  party: Party;
  label: string; // "Nobody saw his face"
  issue: string;
  delta: number;
  /** Ids that must be on the record for the point to land. Unproven points backfire. */
  needs: Requires;
  lines?: string[];
}

export interface Judge {
  id: string;
  /** Starting patience with each counsel, 0 to 100. */
  patience: number;
  /** 0 to 1: how harshly wrong objections and wasted time are punished. */
  strictness: number;
  /** 0 to 1: chance of wrongly overruling a good objection (appealable). */
  errorRate: number;
}

export interface OpposingCounsel {
  id: string;
  style: CounselStyle;
  /** What they know going in (knowledge ids), for their own cross-examinations. */
  knows: Requires;
  themes: Theme[];
}

/**
 * What a bloc of jurors is like (docs/TRIAL-RULES.md, "Juries").
 * soft: bullying a sympathetic witness costs twice as much with them.
 * practical: exhibits hold their attention.
 * sceptical: an impeachment moves them further.
 * restless: their attention drifts faster on every question.
 */
export type JurorTrait = 'soft' | 'practical' | 'sceptical' | 'restless';

/** A group of jurors who hear the trial the same way. */
export interface JuryBloc {
  id: string;
  /** Shown in the jury box and in the log: "Three retirees in the front row". */
  label: string;
  /** Jurors in this bloc. A criminal jury's blocs add up to twelve. */
  size: number;
  /** Starting lean in proof points, positive toward the side carrying the burden. */
  lean: number;
  /** Starting attention, 0 to 100. */
  attention: number;
  /** Issues they listen for most closely. */
  listens: string[];
  traits?: JurorTrait[];
  /** A line about them for the jury box card. */
  description?: string;
}

export interface Jury {
  blocs: JuryBloc[];
}

/**
 * One justice of a Court of Appeal panel (docs/TRIAL-RULES.md, "The Court of
 * Appeal"). A justice hears the hearing like a jury bloc of one that never
 * stops listening: their own copy of the board, a lean (positive toward the
 * appellant) and the grounds they care about most.
 */
export interface PanelJustice {
  id: string; // a cast id
  /** Starting lean in proof points, positive toward the appellant. */
  lean: number;
  /** Grounds (issues) this justice cares about most. */
  listens: string[];
  /** Read out after the decision when this justice is the one in the minority. */
  dissent?: string[];
}

/** An answer to a question from the bench. */
export interface PanelAnswer {
  id: string;
  /** Short label for the button. */
  label: string;
  lines: string[];
  effects: Effects;
  /** What the answer leans on: ids the answering side must know (the record, its brief). Unsupported answers backfire. */
  needs?: Requires;
  /** How the asking justice takes it: lean toward the answering side (negative: against it). */
  sway?: number;
}

/** A question one justice puts to counsel right after a submission. */
export interface PanelQuestion {
  id: string;
  /** The justice who asks (a panel justice id). */
  justice: string;
  /** Asked right after this submission (a closing point id); the side that made it answers. */
  after: string;
  /** The question itself. */
  lines: string[];
  answers: PanelAnswer[];
}

/** The Court of Appeal: three justices and the questions they ask. */
export interface Panel {
  justices: PanelJustice[];
  questions: PanelQuestion[];
}

export interface Lesser {
  /** If these issues are proved but the full charge isn't, the result is partial. */
  issues: string[];
  label: string; // "Guilty of the lesser offence of mischief"
}

/**
 * A scene that plays only when the career remembers something: a judge who
 * respects the player, a rival they beat, an earlier case. `requires` and
 * `unless` usually list memory ids ("memory:okafor:wary",
 * "past:d1-01-porch-light:win"), and may list investigation ids too. Every
 * matching scene plays, in file order.
 */
export interface Recall {
  /** Where it plays: after the intake lines, before the openings, or after the result scene. */
  at: 'intake' | 'trial' | 'result';
  requires: Requires;
  unless?: Requires;
  lines: string[];
}

/** A version of the intake scene for a career that remembers something different (`CaseFile.intake.variants`). */
export interface IntakeVariant {
  requires?: Requires;
  unless?: Requires;
  lines: string[];
}

/** What the recurring cast remembers going into a case (game/rules/memory.ts). */
export interface Memory {
  /** Ids both sides know: "memory:<cast id>:<tag>", "past:<case id>:<outcome>". */
  ids: string[];
  /** Change to the judge's starting patience with the player. */
  patience: number;
  /** Times the player has beaten this opposing counsel (they study the player). */
  rivalWins: number;
  /** What the junior the player mentors brings to the case (stage 3 on). */
  perks?: Perk[];
}

export interface CaseFile {
  id: string;
  title: string;
  kind: CaseKind;
  court: Court;
  /** Which side the player argues. */
  playerParty: Party;
  path: 'defence' | 'crown' | 'shared';
  stage: 1 | 2 | 3 | 4;
  difficulty: 1 | 2 | 3 | 4 | 5;
  /**
   * The practice area, for the founder's firm in stage 4 (game/rules/practice.ts).
   * Default: criminal for a criminal case, injury for a civil one.
   */
  area?: 'criminal' | 'corporate' | 'injury';
  /**
   * Stage 4: who takes this file instead of the firm when the founder passes
   * it, because acting on both files of the slot would be a conflict of
   * interest (say, cross-examining a client the firm defends). The file goes
   * outside the firm, and its result doesn't count toward firm health.
   */
  referredTo?: string;
  /** judge: judge alone. jury: King's Bench jury. panel: the Court of Appeal (three justices, majority). */
  verdictBy: 'judge' | 'jury' | 'panel';
  intake: {
    charge: string;
    summary: string;
    client: string; // cast id
    prepDays: number;
    /** The intake scene: the file handed over, the first meeting. */
    lines?: string[];
    /** The scene happens at your desk: whoever speaks sits in the visitor's chair in 3D. */
    inOffice?: boolean;
    /**
     * Other versions of the intake scene for careers that remember something
     * different: the first whose `requires` all hold and whose `unless` none
     * hold plays instead of `lines`. Use it when the briefing assumes an
     * earlier case the player may have passed to a colleague (stages 1 and 2
     * offer two files a slot), e.g. `"unless": ["past:d1-02-bottom-rack"]`.
     */
    variants?: IntakeVariant[];
  };
  /**
   * Scenes after the verdict or deal, by the player's outcome. `withdrawn`
   * plays instead of `partial` when the Crown withdraws the charge, because
   * the partial scene is usually written for the plea deal. `hung` plays
   * instead of `partial` when a jury can't agree, because a case with a
   * lesser offence writes its partial scene for that verdict.
   */
  outcomes?: Partial<Record<'win' | 'partial' | 'loss' | 'withdrawn' | 'hung', string[]>>;
  cast: CastMember[];
  /** Cast ids for the player's counsel and the other side's. */
  counsel: { player: string; opponent: string };
  judge: Judge;
  opponent: OpposingCounsel;
  issues: Issue[];
  investigation: {
    /** Knowledge at intake: the file, and the Crown's disclosure on the defence path. */
    start: string[];
    leads: Lead[];
    /** What pins up on the 3D case board as leads are followed. Without it the board stays plain. */
    board?: CaseBoard;
  };
  motions: Motion[];
  offer?: Offer;
  theories: Theory[];
  witnesses: Witness[];
  evidence: Evidence[];
  closing: ClosingPoint[];
  lesser?: Lesser;
  lines: ScriptLine[];
  /** Scenes that play only when the career remembers something. */
  recall?: Recall[];
  /** The jury, for a case with `verdictBy: "jury"` (King's Bench, criminal). */
  jury?: Jury;
  /**
   * The Court of Appeal panel, for a case with `verdictBy: "panel"`. On
   * appeal, `claim` is the appellant (who must make out a ground) and
   * `defence` the respondent; `c.judge` is the presiding justice. Witnesses
   * are heard only on a fresh-evidence application.
   */
  panel?: Panel;
  /** Optional overrides for the action-point budget per phase. */
  ap?: Partial<Record<'case' | 'closing', number>>;
  memento: { id: string; name: string; description: string };
}

/** The two chairs a career can sit in. */
export type Chair = 'defence' | 'crown';

/**
 * What one chair of a shared file adds: everything only that side sees or
 * says. Its keys replace the shared file's; `cast` is added to the shared
 * cast, and `issueStart` sets an issue's start value for this chair only.
 */
export type ChairPart = Pick<CaseFile, 'playerParty' | 'intake' | 'counsel' | 'opponent' | 'investigation' | 'theories' | 'memento'> &
  Partial<Pick<CaseFile, 'title' | 'outcomes' | 'motions' | 'offer' | 'recall' | 'judge' | 'lesser'>> & {
    cast: CastMember[];
    issueStart?: Record<string, number>;
  };

/**
 * A second-chance file: one case written once and played from either chair
 * (docs/CASE-FORMAT.md, "Shared files"). Lines asked by counsel use the
 * party as the speaker (`claim` or `defence`); `forChair` gives them to the
 * player or to the other side's counsel.
 */
export type SharedCaseFile = Omit<CaseFile, keyof ChairPart | 'path'> & {
  path: 'shared';
  cast: CastMember[];
  chairs: Record<Chair, ChairPart>;
};

export type LeadKind = 'interview' | 'records' | 'scene' | 'expert';

/** One thing to chase during investigation. Every lead costs prep days. */
export interface Lead {
  id: string;
  label: string; // "Talk to the neighbour across the street"
  kind: LeadKind;
  days: number;
  /** Shown before following it, on the case board. */
  teaser: string;
  /** What the file note says once it's done. */
  summary: string;
  /** Knowledge needed before the lead appears. */
  requires?: Requires;
  /** Knowledge gained. "lead:<id>" is always added too. */
  reveals: string[];
  /** Scripted lines played when the lead is followed (a call, a visit). */
  lines?: string[];
  /** The scene happens at your desk: whoever speaks sits in the visitor's
   *  chair in 3D. Leave it off for a call or a visit to them. */
  inOffice?: boolean;
  /** True if it leads nowhere. Writers mark these so the validator knows they're on purpose. */
  deadEnd?: boolean;
  /**
   * Crown path: the Crown must disclose what it finds, so following this lead
   * also hands the defence these knowledge ids (they can use them in court).
   * The player learns them too, so their own lines can prepare for them.
   * `note` tells the player what went over, in plain words.
   */
  disclose?: { ids: string[]; note: string };
}

/** One thing pinned to the 3D case board (game/render/case-board.ts). */
export interface BoardPin {
  /** The lead that finds it, or an id of its own when it's there from the `start`. */
  id: string;
  /** On the board from the first day: what the file came with. */
  start?: boolean;
  /** A print with a caption, a handwritten sheet, or a typed page. */
  kind: 'photo' | 'note' | 'page';
  /** Its short name: a page's heading, and its button under the board. */
  title: string;
  /** What's written on it, a few words a line. */
  lines: string[];
  /** A photo's picture: public/board/<photo>.webp. */
  photo?: string;
  /** A start pin's file note, in full (a lead's pin uses the lead's summary). */
  note?: string;
}

export interface CaseBoard {
  pins: BoardPin[];
  /** Red string between two pins, tied once both are up. `why` says what connects them. */
  strings: { from: string; to: string; why: string }[];
}

export interface Motion {
  id: string;
  label: string; // "Exclude the show-up identification"
  /** Plain-language argument shown to the player. */
  argument: string;
  /** Knowledge that gives the motion a basis. Without it the judge denies it. */
  requires: Requires;
  /** Which side may bring it (default: the player's). */
  party?: Party;
  /**
   * Proof shifts applied when the trial opens with this motion granted: what
   * the evidence it keeps out was holding up. Use it when lines that attack
   * that evidence go out with it (`excludedBy`), so winning the motion is
   * never worse than losing it.
   */
  shift?: Effects;
  /** Lines when granted and when denied. */
  grantedLines?: string[];
  deniedLines?: string[];
}

/** A plea deal or settlement the other side offers before trial. */
export interface Offer {
  label: string; // "Plead to mischief under $5,000, conditional discharge"
  /** How the result reads once taken, when the label doesn't turn into one by itself
   *  ("Give a statement" -> "Charges stayed for a sworn statement"). See dealLabel. */
  result?: string;
  terms: string;
  /** Offered only if the player found at least this many of these ids. */
  pressure: { ids: string[]; needed: number };
  lines?: string[];
}

/** What the player brings to trial from investigation and pretrial. */
export interface Prep {
  /** Knowledge ids found during investigation. */
  found: string[];
  theory: string;
  /** Motion ids the judge granted before trial. */
  granted: string[];
  /** The motion the player argued before trial, granted or not (one per case). */
  motion?: string;
  /** Knowledge the player's side disclosed to the other side (Crown path). */
  disclosed?: string[];
  /** What the judge and opposing counsel remember from earlier cases. */
  memory?: Memory;
  /** Perks from the junior the player mentors (stage 3 on): game/rules/firm.ts. */
  perks?: Perk[];
}

/**
 * What a mentored junior brings to every case (docs/TRIAL-RULES.md, "The firm").
 * prep-day: one more prep day. second-chair: one more action point in each
 * witness phase. jury-reader: the jury's meters stay visible at any difficulty,
 * and every bloc starts a little more attentive.
 */
export type Perk = 'prep-day' | 'second-chair' | 'jury-reader';
