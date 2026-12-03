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

export interface Lesser {
  /** If these issues are proved but the full charge isn't, the result is partial. */
  issues: string[];
  label: string; // "Guilty of the lesser offence of mischief"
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
  verdictBy: 'judge' | 'jury';
  intake: {
    charge: string;
    summary: string;
    client: string; // cast id
    prepDays: number;
  };
  cast: CastMember[];
  /** Cast ids for the player's counsel and the other side's. */
  counsel: { player: string; opponent: string };
  judge: Judge;
  opponent: OpposingCounsel;
  issues: Issue[];
  theories: Theory[];
  witnesses: Witness[];
  evidence: Evidence[];
  closing: ClosingPoint[];
  lesser?: Lesser;
  lines: ScriptLine[];
  /** Optional overrides for the action-point budget per phase. */
  ap?: Partial<Record<'case' | 'closing', number>>;
  memento: { id: string; name: string; description: string };
}

/** What the player brings to trial from investigation and pretrial. */
export interface Prep {
  /** Knowledge ids found during investigation. */
  found: string[];
  theory: string;
  /** Motion ids the judge granted before trial. */
  granted: string[];
}
