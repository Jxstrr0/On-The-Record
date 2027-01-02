// The courtroom behind the trial's menus: works out who sits where from the
// case file, then follows the trial log, playing each new event in turn
// (camera cut, lip-sync, voice when recorded). The trial screen shows each
// one in its subtitle box as it plays (onShow), and its choices once
// everything has played (onIdle).
//
// The log stays the record of everything said; the 3D room is only a show
// of it. With 3D off, or no WebGL or files, the same events step through
// the subtitle box as text, one tap at a time, over a plain backdrop.

import type { Trial, TrialEvent } from '../rules/trial.ts';
import type { CaseFile } from '../rules/types.ts';
import { el, whenSeen } from './dom.ts';
import { peopleLists } from './guest.ts';
import { dressed, partyInCourt, type Casting, type Gallery, type GallerySeat, type Juries, type JurySeat } from '../casting.ts';
import type { Look } from '../render/person.ts';
import { counselLook, lookFor, myLook } from '../looks.ts';
import { voiceKey } from '../voice/lines.ts';
import { playTake, preset, primeVoice, recordedTakes, stopVoice } from '../voice/player.ts';
import { groupOf, loadWords } from '../voice/timings.ts';
import { ASK_TEXT, askKey, benchCounselKey, benchSide, clerkKey } from '../voice/extras.ts';
import { STOCK } from '../rules/stock.ts';
import type { Party } from '../rules/types.ts';
import { preload, preloadMusic, setLoops, setMusic, sfx } from '../sound/engine.ts';
import { courtLoops, REST_SECS, type MusicId } from '../sound/mix.ts';
import { threshold } from '../rules/verdict.ts';
import { lessMotion, settings } from '../settings.ts';
import { NoGraphics, whenBack } from '../net.ts';
import { centre, showLoading, type Open } from './loading.ts';
import { prefetchRoom } from './prefetch.ts';

type View = import('../render/court.ts').CourtView;
/** Mirrors Seat in render/court.ts (kept here so this file loads without three.js). */
export interface Seat {
  castId: string;
  person: string;
  mark: string;
  /** a pool body's clothes and hair for this character (game/casting.ts) */
  look?: Look;
}

/** localStorage key for the 3D view switch ("off" to hide it); the same
 *  switch as "3D scenes" in Settings (game/settings.ts). */
const VIEW_KEY = 'otr.view3d';

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function store(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode: the switch just won't be remembered.
  }
}

/** Which baked courtroom a case is heard in. */
export function courtRoom(c: CaseFile): string {
  if (c.court === 'appeal') return 'appeal';
  return c.court === 'kings-bench' ? 'kingsbench' : 'provincial';
}

/** The court's clerk, by court (cases/career/bench-voice.json). */
const CLERK_COURT: Record<string, string> = { provincial: 'provincial', kingsbench: 'kings-bench', appeal: 'appeal' };

/** This court's clerk's key for a line ('open', 'recess', ...), when it's recorded. */
function clerkLine(c: CaseFile, line: string): string | null {
  const key = clerkKey(CLERK_COURT[courtRoom(c)] ?? '', line);
  return key && recordedTakes(key).length ? key : null;
}

/** The 3D room will show in court (3D on in Settings, and the phone isn't saving data). */
export function courtShows(): boolean {
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return stored(VIEW_KEY) !== 'off' && !conn?.saveData;
}

/**
 * Before court (the pretrial screen): fetch the clerk's opening lines, so the
 * trial's first sounds start on time when the player walks in, then the
 * courtroom and the people who'll be in it, for as long as `wanted`.
 */
export function primeCourtOpening(c: CaseFile, wanted: () => boolean): void {
  if (!courtShows()) return;
  primeVoice(['open', 'seated'].map((l) => clerkLine(c, l)));
  void castFor(c, false).then(
    (seats) => prefetchRoom(courtRoom(c), seats.map((s) => s.person), () => wanted() && courtShows()),
    () => {}, // no connection: the room fetches them itself
  );
}

/** Who sits where in this case's courtroom, with the lists it takes to know that. */
async function castFor(c: CaseFile, bench: boolean): Promise<Seat[]> {
  const list = <T extends object>(file: string): Promise<T> =>
    fetch(`${import.meta.env.BASE_URL}proof/people/${file}.json`)
      .then((r) => r.json() as Promise<T>)
      .catch(() => ({}) as T);
  const [{ people, casting }, juries, gallery] = await Promise.all([
    peopleLists(),
    // who sits on each jury; without it the jury box is empty
    list<Juries>('juries'),
    // who watches from the public gallery; without it the benches are bare
    list<Gallery>('gallery'),
  ]);
  // the player's look: at their counsel table, or on the bench in the
  // judge's seat (their chair's counsel then wears an original look)
  const me = myLook();
  return courtSeats(c, people, bench ? counselLook(me.id) : me.id, casting, juries[c.id] ?? [], gallery[c.id] ?? [], bench ? me.id : undefined, lookFor(me));
}

/** Counsel and the bench are robed in King's Bench and the Court of
 *  Appeal; the Provincial Court sits in suits. */
export function robedCourt(room: string): boolean {
  return room !== 'provincial';
}

/** The jury's seats: each bloc takes the next seats in the box, front row
 *  first, in the order the case lists them (a bloc of three is three
 *  people side by side). Returns the cast ids per bloc id. */
export function jurySeats(c: CaseFile): Map<string, string[]> {
  const out = new Map<string, string[]>();
  if (c.verdictBy !== 'jury' || courtRoom(c) !== 'kingsbench') return out;
  let n = 0;
  for (const b of c.jury?.blocs ?? []) {
    const ids: string[] = [];
    for (let i = 0; i < b.size && n < 12; i++) ids.push(`_juror${++n}`);
    out.set(b.id, ids);
  }
  return out;
}

/** The bench: the judge alone, or a Court of Appeal panel with the
 *  presiding justice in the middle ("judge") and the other two in the order
 *  the case lists them, on the gallery's left ("judge2") then right
 *  ("judge3"). Returns cast ids and marks. */
export function benchSeats(c: CaseFile): { castId: string; mark: string }[] {
  const others = (c.panel?.justices ?? []).map((j) => j.id).filter((id) => id !== c.judge.id);
  return [{ castId: c.judge.id, mark: 'judge' }, ...others.slice(0, 2).map((id, i) => ({ castId: id, mark: `judge${i + 2}` }))];
}

/** Who sits where for a case: the bench (benchSeats), each side's counsel
 *  at their table (the Crown or claimant on the right, nearest the witness
 *  box), the accused beside the defence (a civil client beside their own
 *  counsel), the clerk and sheriff, and every
 *  witness waiting to be called. Only people with a 3D model are seated;
 *  the rest are heard, not seen. `look` is the player's look, for their
 *  counsel table; on the bench (Bench mode) `chair` is the player's look
 *  instead, in the judge's seat, and `look` is one of the original two.
 *  `mine` is how the player changed their own look (game/looks.ts). */
export function courtSeats(
  c: CaseFile,
  people: Set<string>,
  look: string,
  casting: Casting = {},
  jury: JurySeat[] = [],
  gallery: GallerySeat[] = [],
  chair?: string,
  mine: Look = {},
): Seat[] {
  const person = (id: string) => (id === 'player' ? look : id);
  // the player's own hair colour, skin tone and beard (game/looks.ts) go
  // with their own look: at their table, or in the judge's seat
  const own = (): Pick<Seat, 'look'> => (Object.keys(mine).length ? { look: mine } : {});
  // A witness, accused or client without their own person borrows a pool
  // body, dressed in their own colours (art/people/casting.json).
  const cast = (castId: string, mark: string): Seat => ({ castId, mark, ...dressed(castId, people, casting) });
  const crown = c.playerParty === 'claim' ? c.counsel.player : c.counsel.opponent;
  const defence = c.playerParty === 'claim' ? c.counsel.opponent : c.counsel.player;
  const seats: Seat[] = [
    // in Bench mode the player's own look takes the judge's seat (`chair`)
    ...benchSeats(c).map((b) => (chair && b.mark === 'judge' ? { ...b, person: chair, ...own() } : { ...b, person: b.castId })),
    { castId: crown, person: person(crown), mark: 'crown', ...(crown === 'player' && !chair ? own() : {}) },
    { castId: defence, person: person(defence), mark: 'defence', ...(defence === 'player' && !chair ? own() : {}) },
    { castId: '_clerk', person: 'clerk', mark: 'clerk' },
    { castId: '_sheriff', person: 'sheriff', mark: 'sheriff' },
  ];
  // the accused in the dock, or a civil client beside their counsel at the
  // second chair (who counts: partyInCourt)
  const party = partyInCourt(c, (id) => seats.some((s) => s.castId === id));
  if (party) seats.push(cast(party.id, party.civil ? (c.playerParty === 'claim' ? 'crown2' : 'defence2') : 'accused'));
  for (const w of c.witnesses) {
    if (!seats.some((s) => s.castId === w.id)) seats.push(cast(w.id, 'witness'));
  }
  // the twelve in the jury box, as art/people/juries.json seats them for
  // this case (without an entry the box stays empty)
  for (const ids of jurySeats(c).values()) {
    for (const id of ids) {
      const n = Number(id.slice('_juror'.length));
      const j = jury[n - 1];
      if (j) seats.push({ castId: id, person: j.body, mark: `juror${n}`, look: { top: j.top, bottom: j.bottom, hair: j.hair } });
    }
  }
  // the public watching from the gallery (art/people/gallery.json), each on
  // their own gallery place
  gallery.forEach((g, i) => {
    seats.push({ castId: `_gallery${i + 1}`, person: g.body, mark: `gallery${g.seat}`, look: { top: g.top, bottom: g.bottom, hair: g.hair } });
  });
  return seats.filter((s) => people.has(s.person));
}

export interface StageEvents {
  /** An event starts playing: show it in the subtitle box. `skipped`: the
   *  player skipped ahead, so what moved belongs to everything skipped, not
   *  to this line (playtest round 2, finding 22). `upTo` counts the
   *  log entries it reveals: the event itself and the unplayed ones after it
   *  (the proof and patience it moved), so the scores change in step with it. */
  onShow: (e: TrialEvent, upTo: number, skipped?: boolean) => void;
  /** Nothing left to play: the player's move can show. */
  onIdle: () => void;
  /** How far to lift the speaker up the screen (tall screens, under the panels). */
  lift: () => number;
  /** Where the panels leave the room showing (screen pixels), so each shot
   *  keeps its speaker in view (render/framing.ts). */
  gap?: () => Open | null;
  /**
   * Bench mode (docs/BENCH.md): the player is the judge. The bench's lines
   * (speaker "bench", BENCH_SPEAKER in game/rules/trial.ts) are said from the
   * judge's seat by the player's own look (robed in a robed court), and
   * seen from the judge's chair (the "chair" cameras, render/court.ts);
   * the chair's counsel table gets the other look, so it isn't the player's
   * own face. When it's the player's call, the camera looks out from the
   * chair.
   */
  bench?: boolean;
}

/** The kinds of log events that play in the subtitle box (the rest are in the log). */
function plays(e: TrialEvent): boolean {
  // A ruling ("Overruled") isn't a card of its own: the judge has just said
  // it, with the reason (playtest round 2, finding 25). It shows with that line.
  return e.kind === 'line' || e.kind === 'verdict' || e.kind === 'phase' || e.kind === 'note' || (e.kind === 'jury' && !!e.cue);
}

/**
 * The big moments of a trial land with a beat (Kelbo's pick, 9 December
 * 2026): the camera pushes in, a word is stamped over the room, and a thump
 * goes under the recorded line. Objections, the rulings on them, and an
 * impeachment. The words are in the subtitles too, so the stamp is only
 * there for the eye.
 */
interface Beat {
  word: string;
  kind: 'objection' | 'sustained' | 'overruled' | 'impeached';
  /** How far the lens narrows (1 = as framed). */
  punch: number;
  /** A thump under it, when the ruling's own sound doesn't already land it. */
  thump?: boolean;
  /** Cut to this camera first (a note has no speaker to cut to). */
  cut?: string;
}

function beatFor(e: TrialEvent): Beat | null {
  if (e.kind === 'line') {
    if (e.text.startsWith('Objection, Your Honour')) return { word: 'Objection!', kind: 'objection', punch: 0.78, thump: true };
    if (e.text === STOCK.sustained) return { word: 'Sustained', kind: 'sustained', punch: 0.84 };
    if (e.text === STOCK.overruled) return { word: 'Overruled', kind: 'overruled', punch: 0.92 };
    return null;
  }
  if (e.kind === 'note' && e.text.includes('credibility drops')) return { word: 'Impeached', kind: 'impeached', punch: 0.8, thump: true, cut: 'witness' };
  return null;
}

/** A short buzz on phones that can (Android) under a stamp or the verdict; none with effects off or reduced motion. */
function buzz(pattern: number | number[]): void {
  if (settings.sfx === 0 || lessMotion()) return;
  navigator.vibrate?.(pattern);
}

/** Time to read a line of text that isn't spoken (with the 3D room on). */
function readingMs(text: string): number {
  return Math.min(6000, 1200 + text.length * 35);
}

export class CourtStage {
  readonly el: HTMLElement;
  private c: CaseFile;
  private view: View | null = null;
  private opening = false;
  private closed = false;
  private seen = 0;
  private queue: { e: TrialEvent; from: number; upTo: number }[] = [];
  /** Who was on the stand at the last move (footsteps when it changes). */
  private stand: string | null = null;
  private playing = false;
  /** Bumped on every step, so a timer from a skipped line does nothing. */
  private step = 0;
  private trial: Trial | null = null;
  /** A camera held still (the verdict page): no more lines play. */
  private held: string | null = null;
  private events: StageEvents;
  /** A phone turned on its side changes how high the speaker should sit. */
  private onResize = (): void => this.refit();
  /** The verdict's music and the gallery's answer have been fetched ahead. */
  private verdictAhead = false;

  constructor(c: CaseFile, events: StageEvents) {
    this.c = c;
    this.events = events;
    // The subtitle box carries the words; the room is decoration for screen readers.
    this.el = el('div', { class: 'stage stage--set', 'aria-hidden': 'true' }, el('div', { class: 'stage__scrim' }));
    if (this.live) void this.open();
    window.addEventListener('resize', this.onResize);
    // The room's hum (with the public gallery's murmur where there's a gallery)
    // and the trial's music, quiet until the case tightens (trialBed).
    setLoops(courtLoops(courtRoom(c), this.gallery));
    // Everything the trial plays on cue, fetched now so each lands on its moment:
    // the effects, the gallery's, the two higher music beds (the low one starts
    // straight away, streamed) and the clerk's lines.
    preload(['shot.allrise', 'shot.gavel', 'shot.gavel2', 'shot.sustained', 'shot.overruled', 'shot.stamp', 'shot.exhibit', 'shot.steps.wood', 'shot.chair', 'shot.papers', 'shot.gasp']);
    if (this.gallery) preload(['shot.gallery.hush', 'shot.gallery.stir', 'shot.gallery.whisper', 'shot.gallery.gasp.small']);
    preloadMusic(['music.trial.mid', 'music.trial.high']);
    primeVoice(['open', 'seated', 'recess'].map((l) => this.clerk(l)));
  }

  /**
   * Fetch the voices of the next few lines while the room plays this one, so
   * each starts on its cue and the mouth and voice start together. Only with
   * the room showing: with 3D off the lines are read, not heard.
   */
  private primeAhead(): void {
    if (!this.view) return;
    const keys: string[] = [];
    for (const { e } of this.queue.slice(0, 3)) {
      if (e.kind === 'ruling' || e.kind === 'note' || e.kind === 'phase' || e.kind === 'jury' || !e.speaker) continue;
      const key = this.voiceFor(e, this.events.bench && e.speaker === 'bench' ? this.c.judge.id : e.speaker);
      if (key) keys.push(key);
    }
    if (!keys.length) return;
    primeVoice(keys);
    // and their word timings, so the mouth doesn't wait on them either
    void loadWords(keys.flatMap((k) => [k, `${k}.t2`, `${k}.t3`]));
  }

  /** Closings have started: fetch the verdict's stings and the gallery's answer to it. */
  private verdictComing(): void {
    if (this.verdictAhead) return;
    this.verdictAhead = true;
    preloadMusic(['music.verdict.win', 'music.verdict.partial', 'music.verdict.loss']);
    if (this.gallery) preload(['shot.murmur', 'shot.verdict.split', 'shot.verdict.shock', 'shot.verdict.relief', 'shot.gallery.sob', 'shot.gallery.outburst', 'shot.gallery.leave']);
    primeVoice(['adjourn', 'order'].map((l) => this.clerk(l)));
  }

  /**
   * The trial's music follows the issues board: openings and the first side's
   * case start low, the second side's case sits in the middle and closings at
   * the top, and any issue within ten points of its bar lifts it one step.
   */
  private trialBed(t: Trial): MusicId {
    const p = t.state.phase;
    let level = p === 'closing' || p === 'verdict' ? 2 : p === 'defence-case' ? 1 : 0;
    const bar = threshold(this.c);
    const values = Object.values(t.state.proof);
    if (values.length && Math.min(...values.map((v) => Math.abs(v - bar))) <= 10) level = Math.min(2, level + 1);
    return (['music.trial.low', 'music.trial.mid', 'music.trial.high'] as const)[level] as MusicId;
  }

  /** The effects under what a step reveals: rulings, exhibits, a witness breaking, the gavel. */
  private soundsFor(e: TrialEvent, from: number, upTo: number): void {
    const log = this.trial?.state.log ?? [];
    for (let i = from; i < upTo; i++) {
      const x = log[i] as TrialEvent | undefined;
      if (!x) continue;
      if (x.kind === 'ruling') sfx(x.text === 'Sustained' ? 'shot.sustained' : 'shot.overruled', { delay: 0.2 });
      else if (x.kind === 'note' && x.text.endsWith('entered as an exhibit.')) {
        sfx('shot.exhibit');
        if (this.gallery) sfx('shot.gallery.whisper', { delay: 0.9 });
      } else if (x.kind === 'note' && x.text.endsWith('breaks down.')) sfx('shot.gasp', { delay: 0.3 });
      // An impeachment lands: a sharp breath from the seats.
      else if (x.kind === 'note' && this.gallery && x.text.includes('credibility drops')) sfx('shot.gallery.gasp.small', { delay: 0.2 });
    }
    if (e.kind === 'phase') {
      if (e.text === 'Openings') {
        // Court in session: all rise as the clerk opens court, the gavel, then
        // "Please be seated" (without the clerk's recording, just the room).
        // The gallery's murmur dies away first.
        if (this.gallery) sfx('shot.gallery.hush');
        sfx('shot.allrise', { delay: this.gallery ? 0.6 : 0 });
        const open = this.clerk('open');
        const seated = this.clerk('seated');
        if (open && playTake(open, () => {
          sfx('shot.gavel');
          if (seated) window.setTimeout(() => !this.closed && playTake(seated), 700);
        })) return;
        sfx('shot.gavel', { delay: 3.2 });
      } else sfx('shot.papers', { level: 0.7 });
    } else if (e.kind === 'verdict') {
      // The music falls away for the verdict, which lands on the gavel.
      setMusic(null);
      sfx('shot.gavel2', { delay: 0.4 });
    }
  }

  /** A public gallery sits in this court (not in the Court of Appeal). */
  private get gallery(): boolean {
    return this.c.court !== 'appeal';
  }

  /** This court's clerk's key for a line ('open', 'recess', ...), when it's recorded. */
  private clerk(line: string): string | null {
    return clerkLine(this.c, line);
  }

  /** The counsel for a side, as cast in this case. */
  private counselFor(p: Party): string {
    return p === this.c.playerParty ? this.c.counsel.player : this.c.counsel.opponent;
  }

  /**
   * The voice file for a line. On the bench the player's old table is someone
   * else (docs/BENCH.md): its stock lines (objections, calls, resting) take the
   * bench counsel's voice for its side instead of the player's.
   */
  private voiceFor(e: TrialEvent, speaker: string): string | undefined {
    if (!e.lineId) return undefined;
    const own = `stock.${this.c.counsel.player}.`;
    if (this.events.bench && speaker === this.c.counsel.player && e.lineId.startsWith(own)) return benchCounselKey(benchSide(this.c.playerParty), e.lineId.slice(own.length));
    return voiceKey(e.lineId, speaker, this.c.counsel.player, preset());
  }

  /** On the bench, after "Move on, Counsel.": the counsel told to move on says so. */
  private movedOnBy(): string | null {
    const last = this.trial?.state.bench?.stepIns?.at(-1);
    if (!last || last.kind !== 'move-on' || last.choice !== 'move-on' || !last.against) return null;
    return this.counselFor(last.against);
  }

  /**
   * After the verdict is read: the gallery's answer to it (relief at an
   * acquittal or a claim dismissed, shock at a conviction or a finding of
   * liability, a split murmur at a partial result; a sob and an outburst
   * and the clerk calling for order at a conviction), then the clerk
   * adjourns court and the seats empty. The appeal court only adjourns.
   */
  verdictSounds(v: { result: 'claim' | 'defence' | 'partial' }): void {
    const adjourn = this.clerk('adjourn');
    const close = (delay: number) =>
      window.setTimeout(() => {
        if (this.closed) return;
        if (adjourn) playTake(adjourn);
        if (this.gallery) sfx('shot.gallery.leave', { delay: 1.8 });
      }, delay * 1000);
    if (!this.gallery) {
      close(2.5);
      return;
    }
    // Under every reaction, the murmur swelling as the room takes it in.
    sfx('shot.murmur', { delay: 0.8, level: 0.6 });
    if (v.result === 'partial') {
      sfx('shot.verdict.split', { delay: 0.8 });
      close(5);
      return;
    }
    const forClaim = v.result === 'claim';
    sfx(forClaim ? 'shot.verdict.shock' : 'shot.verdict.relief', { delay: 0.8 });
    if (forClaim && this.c.kind === 'criminal') {
      sfx('shot.gallery.sob', { delay: 2.2 });
      sfx('shot.gallery.outburst', { delay: 3.4 });
      const order = this.clerk('order');
      if (order) window.setTimeout(() => !this.closed && playTake(order), 4800);
      close(8);
    } else close(5);
  }

  /** 3D on in Settings (the same switch as the office and home screen). */
  private get live(): boolean {
    return courtShows();
  }

  /** True while lines are still playing (the choices wait). */
  get busy(): boolean {
    return this.playing;
  }

  /** True when the room is showing (lines move on by themselves). */
  get shown(): boolean {
    return !!this.view;
  }

  /** Start following a trial from this log entry (earlier ones are history). */
  begin(t: Trial, from: number): void {
    this.trial = t;
    this.seen = Math.max(0, Math.min(from, t.state.log.length));
  }

  private async open(): Promise<void> {
    if (this.view || this.opening || this.closed) return;
    this.opening = true;
    this.clearFailed();
    const loading = showLoading(this.el, courtRoom(this.c), 'Opening the courtroom…', () => this.events.gap?.() ?? null);
    try {
      const base = import.meta.env.BASE_URL;
      const c = this.c;
      const bench = !!this.events.bench;
      const [{ CourtView }, seats] = await Promise.all([import('../render/court.ts'), castFor(c, bench)]);
      const view = await CourtView.open({
        base,
        room: courtRoom(c),
        robed: robedCourt(courtRoom(c)),
        seats,
        judge: c.judge.id,
        bench,
        onProgress: loading.tell,
        // the word timings of this case's own lines (their ids start with the case's short id)
        voiceGroups: [...new Set(c.lines.map((l) => groupOf(l.id)))],
        counsel: {
          crown: c.playerParty === 'claim' ? c.counsel.player : c.counsel.opponent,
          defence: c.playerParty === 'claim' ? c.counsel.opponent : c.counsel.player,
        },
      });
      // Left, or 3D switched off, while it loaded.
      if (this.closed || !this.live) {
        view.dispose();
        return;
      }
      this.view = view;
      this.tries = 0;
      // The phone took the graphics back and never returned them: open the room
      // again. The line it was on waits for a tap meanwhile.
      view.onGone = () => {
        this.dropView();
        void this.open();
      };
      this.el.prepend(view.el);
      view.setLift(this.events.lift());
      if (this.events.gap) view.setGap(this.events.gap);
      // ?debug3d lets the screenshot tests drive the camera by hand.
      if (new URLSearchParams(location.search).has('debug3d')) Object.assign(window, { otrCourt: view });
      view.preload();
      if (this.trial) view.setStand(this.trial.state.stand);
      if (this.held) view.cut(this.held);
      // A line shown before the room arrived was waiting for a tap: now the
      // room plays on by itself, so move on after a beat.
      else if (this.playing) {
        const step = this.step;
        if (settings.pace === 'play') window.setTimeout(() => step === this.step && this.next(), 1200);
      } else if (this.events.bench) view.toChair();
      requestAnimationFrame(() => this.el.classList.add('stage--ready'));
    } catch (e) {
      // No WebGL or no files: the trial goes on as text over the plain backdrop,
      // with a line in the courtroom's place saying so (not a blank window).
      if (this.closed || !this.live) return;
      this.showFailed(e instanceof NoGraphics);
    } finally {
      this.opening = false;
      loading.done();
    }
  }

  /** Let the room go; the trial carries on as text. */
  private dropView(): void {
    this.view?.dispose();
    this.view = null;
    this.el.classList.remove('stage--ready');
    // A line that was waiting on the room's voice now waits for a tap.
    this.step++;
  }

  /** The note shown in the courtroom's place when the 3D room couldn't start. */
  private failedNote: HTMLElement | null = null;
  /** How often the room has failed to load in a row, and the next try by itself. */
  private tries = 0;
  private cancelRetry = (): void => {};

  /** Say in the courtroom's window that the 3D room couldn't start, and how to
   *  carry on. A browser that can't draw it is told so; a download that failed
   *  is tried again when the connection is back, or when the player asks. */
  private showFailed(noGraphics: boolean): void {
    this.clearFailed();
    const note = el('p', { class: 'stage__failed' });
    if (noGraphics) {
      note.append(
        el('b', {}, 'The 3D courtroom couldn’t start in this browser.'),
        ' The trial goes on as text. For the room, try Chrome or Safari with hardware acceleration on, or turn off 3D scenes in Settings.',
      );
    } else {
      // Twice in a row, with a connection, usually means a newer version of the game replaced the files.
      const reload = this.tries > 0 && navigator.onLine;
      const again = (): void => {
        this.tries++;
        void this.open();
      };
      const b = el('button', { class: 'btn btn--small', type: 'button' }, reload ? 'Reload the game' : 'Try again');
      b.addEventListener('click', () => (reload ? location.reload() : again()));
      note.append(el('b', {}, 'The courtroom didn’t download.'), ' The trial goes on as text, and the room opens when your connection is back. ', b);
      this.cancelRetry = whenBack(again, this.tries);
    }
    this.failedNote = note;
    this.el.append(note);
    this.el.classList.add('stage--failed');
    // The room is only for the eye, but this is for everyone.
    this.el.removeAttribute('aria-hidden');
    this.placeFailed();
  }

  private clearFailed(): void {
    this.cancelRetry();
    this.failedNote?.remove();
    this.failedNote = null;
    this.el.classList.remove('stage--failed');
    this.el.setAttribute('aria-hidden', 'true');
  }

  /** Keep the note in the gap between the trial's panels (out of the way when there's hardly any). */
  private placeFailed(): void {
    if (this.failedNote) centre(this.failedNote, this.events.gap?.() ?? null, 'stage__failed--tight');
  }

  /** Hold one camera behind a page that isn't the trial (the verdict): nothing more plays. */
  hold(shot: string, t?: Trial): void {
    this.held = shot;
    setMusic(null);
    if (t) this.trial = t;
    this.queue = [];
    this.step++;
    this.playing = false;
    this.view?.hush();
    this.view?.setLift(this.events.lift());
    this.view?.cut(shot);
  }

  /** Turn the room on or off from the trial (the same switch as Settings). */
  setLive(on: boolean): void {
    store(VIEW_KEY, on ? 'on' : 'off');
    this.clearFailed();
    this.tries = 0;
    if (on) void this.open();
    else this.dropView();
  }

  /** The screen was resized (a phone turned): re-aim the lift. */
  refit(): void {
    this.view?.setLift(this.events.lift());
    this.placeFailed();
  }

  /** Called after every move: queue the new events and play them in order. */
  follow(t: Trial): void {
    this.trial = t;
    const log = t.state.log;
    if (this.seen > log.length) this.seen = 0;
    // Each playing event reveals everything up to the next one that plays.
    const fresh: { e: TrialEvent; from: number; upTo: number }[] = [];
    let from = this.seen;
    for (let i = this.seen; i < log.length; i++) {
      const e = log[i] as TrialEvent;
      if (plays(e)) {
        fresh.push({ e, from, upTo: i + 1 });
        from = i + 1;
      } else if (fresh.length) (fresh[fresh.length - 1] as { upTo: number }).upTo = i + 1;
    }
    // A new witness walks to the stand and sits.
    const stand = t.state.stand ?? null;
    if (stand && stand !== this.stand && this.seen > 0) {
      sfx('shot.steps.wood');
      sfx('shot.chair', { delay: 2.2 });
      // The seats turn to watch the new witness.
      if (this.gallery) sfx('shot.gallery.stir', { delay: 0.4, level: 0.8 });
    }
    // The gallery holds its breath through closings and the verdict.
    const phase = t.state.phase;
    setLoops(courtLoops(courtRoom(this.c), this.gallery, phase === 'closing' || phase === 'verdict'));
    this.stand = stand;
    if (!this.held && !t.state.verdict) setMusic(this.trialBed(t), REST_SECS.trial);
    this.seen = log.length;
    this.view?.setStand(t.state.stand);
    this.queue.push(...fresh);
    if (phase === 'closing' || phase === 'verdict') this.verdictComing();
    this.primeAhead();
    if (!this.playing) this.next();
  }

  /** Move on to the next event now (the player tapped the subtitle box). */
  skip(): void {
    if (!this.playing) return;
    this.view?.hush();
    stopVoice();
    this.next();
  }

  /** Skip everything still waiting: show the last thing said, then the choices. */
  skipAll(): void {
    if (!this.playing) return;
    this.view?.hush();
    stopVoice();
    // The verdict, if it's waiting, is what the player skipped to; otherwise the last thing said.
    const waiting = [...this.queue].reverse();
    const said = waiting.find(({ e }) => e.kind === 'verdict') ?? waiting.find(({ e }) => e.kind === 'line');
    const upTo = this.trial?.state.log.length ?? 0;
    this.queue = [];
    if (said) {
      this.events.onShow(said.e, upTo, true);
      // The camera goes with it, so the picture is of whoever the words belong to.
      if (said.e.kind === 'line' && said.e.speaker) this.view?.lookAt(this.speakerOf(said.e.speaker), this.trial?.state.exam === 'cross');
      else this.view?.cut('wide');
    }
    this.next();
  }

  /** Whose face a line belongs to: on the bench, the player's own lines are the judge's. */
  private speakerOf(id: string): string {
    return this.events.bench && id === 'bench' ? this.c.judge.id : id;
  }

  /** The game menu is open: the line being said ends, and the next one waits. */
  private paused = false;
  private waiting = false;

  pause(on: boolean): void {
    this.paused = on;
    if (on || !this.waiting) return;
    this.waiting = false;
    this.next();
  }

  private next(): void {
    if (this.paused) {
      this.waiting = true;
      return;
    }
    const step = ++this.step;
    const item = this.queue.shift();
    if (!item) {
      this.playing = false;
      // Bench mode: the player's call, seen from their chair
      if (this.events.bench && !this.held) this.view?.toChair();
      this.events.onIdle();
      return;
    }
    const e = item.e;
    this.playing = true;
    this.placeFailed();
    this.primeAhead();
    this.soundsFor(e, item.from, item.upTo);
    this.events.onShow(e, item.upTo);
    const view = this.view;
    // With 3D off, the player taps to move on (skip()), like turning a page.
    if (!view) return;
    // "Wait for me" in Settings: every line holds until Next (read when the line ends, so a change counts at once).
    const after = (ms: number) => settings.pace === 'play' && window.setTimeout(() => whenSeen(() => step === this.step && this.next()), ms);
    const beat = beatFor(e);
    if (beat) this.stamp(beat);
    if (e.kind === 'verdict') buzz([40, 90, 80]);
    if (e.kind === 'phase') {
      view.cut('wide');
      // A new part of the trial says how many actions each side gets: time to read it.
      after(e.budget ? 5000 : 1400);
      return;
    }
    if (e.kind === 'jury') {
      // The jury box: the bloc (or everyone) reacts.
      const blocs = jurySeats(this.c);
      const ids = e.bloc === 'all' || !e.bloc ? [...blocs.values()].flat() : (blocs.get(e.bloc) ?? []);
      if (e.cue) view.react(ids, e.cue);
      after(2200);
      return;
    }
    if (e.kind === 'ruling' || e.kind === 'note' || !e.speaker) {
      if (beat?.cut) {
        view.cut(beat.cut);
        view.punchIn(beat.punch);
      }
      after(readingMs(e.text));
      return;
    }
    const speaker = this.speakerOf(e.speaker);
    const cross = this.trial?.state.exam === 'cross';
    const voice = this.voiceFor(e, speaker);
    const done = view.speak(speaker, e.text, { ...(voice ? { voice } : {}), ...(e.emotion ? { emotion: e.emotion } : {}), cross, ...(beat ? { punch: beat.punch } : {}) });
    // What the room says back: the clerk calls the recess the judge just
    // granted; on the bench, counsel told to move on acknowledge it.
    const reply = (): Promise<void> | null => {
      if (step !== this.step || e.kind !== 'line') return null;
      if (e.text === STOCK.recess) {
        const key = this.clerk('recess');
        return key ? new Promise((r) => void playTake(key, () => r())) : null;
      }
      const by = this.events.bench && e.text === 'Move on, Counsel.' ? this.movedOnBy() : null;
      if (!by) return null;
      const side = by === this.c.counsel.player ? benchSide(this.c.playerParty) : undefined;
      return view.speak(by, ASK_TEXT.moveOn, { voice: askKey(by, 'moveOn', side) });
    };
    // Let each line breathe a moment before the next one; never hang on a
    // voice that doesn't finish.
    // (With the phone locked the voice is only waiting, so the count starts again on return.)
    const limit = (r: () => void): void => void window.setTimeout(() => (document.hidden ? whenSeen(() => limit(r)) : r()), 20000);
    const cap = <T,>(p: Promise<T>) => Promise.race([p, new Promise<void>(limit)]);
    void cap(done).then(() => {
      const more = reply();
      if (more) void cap(more).then(() => after(350));
      else after(350);
    });
  }

  /** A big moment's word, stamped over the room for a moment (see Beat). */
  private stamp(beat: Beat): void {
    this.el.querySelector('.beat')?.remove();
    const word = el('p', { class: `beat beat--${beat.kind}` }, beat.word);
    // The issue strip and its buttons sit over the room, and on a phone they reach
    // lower than the stamp's usual place: keep the word clear of them.
    const bar = this.el.parentElement?.querySelector('.trial__top')?.getBoundingClientRect();
    if (bar) word.style.top = `max(22%, ${Math.round(bar.bottom - this.el.getBoundingClientRect().top + 16)}px)`;
    this.el.append(word);
    buzz(35);
    if (beat.thump) sfx('shot.stamp', { level: 0.8 });
    window.setTimeout(() => word.remove(), 2200);
  }

  close(): void {
    this.closed = true;
    this.clearFailed();
    window.removeEventListener('resize', this.onResize);
    this.queue = [];
    this.step++;
    stopVoice();
    this.view?.dispose();
    this.view = null;
    this.el.remove();
  }
}
