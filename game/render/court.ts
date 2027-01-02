// The 3D courtroom for a trial: the baked room (the Provincial Court, or
// King's Bench from stage 3, with its jury), the people in it at their marks, and a camera that cuts to whoever is speaking, like
// television coverage of a hearing.
//
// The trial screen (game/ui/play.ts) owns the rules and the text. It tells
// this view who is on the stand and who says what; this view only shows it.
// Loaded on demand, so the text game never downloads three.js.

import * as THREE from 'three';
import { lessMotion, voiceVolume } from '../settings.ts';
import { playVoice, stopVoice, voiceSrc } from '../voice/player.ts';
import type { Emotion } from '../rules/types.ts';
import { Person, type Look, type Reaction } from './person.ts';
import { Progress, whenBack } from '../net.ts';
import { addLiveLight, FramePace, loadRoom, makeLoaders, makeRenderer, roomManifest, warm, watchGraphics, type Mark, type RoomCamera, type RoomManifest } from './room.ts';
import { visemeTrack } from './visemes.ts';
import { isRecorded, loadGroup, loadWords, wordsOf, wordsReady } from '../voice/timings.ts';
import { driftPose, frameShot, planDrift, screenWindow, SETTLE_SECS, type Drift, type ScreenGap } from './framing.ts';

/** Recorded lines live on the studio's asset host, named by line ID
 *  (Kelbo OK'd loading voice from there on 3 December 2026). */

/** Someone in the room: their id in the case, the 3D person who plays them,
 *  and where they sit or stand (a mark in the room's manifest). Witnesses
 *  use the mark "witness" and only appear while on the stand. */
export interface Seat {
  castId: string;
  person: string;
  mark: string;
  /** a pool body's clothes and hair for this character */
  look?: Look;
}

export interface CourtOptions {
  base: string;
  room?: string;
  /** A robed court (King's Bench): the judge and counsel wear gowns. */
  robed?: boolean;
  seats: Seat[];
  /** The case's judge and the two counsel (cast ids). */
  judge: string;
  counsel: { crown: string; defence: string };
  /**
   * Bench mode (docs/BENCH.md section 8): the player is the judge. The
   * bench's lines and the player's calls are seen from the judge's chair
   * (the "chair" cameras), and the player's own person, in the judge's seat,
   * is hidden while the camera is in their eyes.
   */
  bench?: boolean;
  /** Groups of voice keys to fetch word timings for up front, besides the courtroom library (the case id). */
  voiceGroups?: string[];
  /** How much of the room and its people is in, from 0 to 1. */
  onProgress?: (share: number) => void;
}

type Cam = RoomCamera & { aspect?: number };

const isJuror = (s: Seat): boolean => s.mark.startsWith('juror');
/** The public in the gallery (court-stage.ts courtSeats, art/people/gallery.json). */
const isSpectator = (s: Seat): boolean => s.mark.startsWith('gallery');
/** The marks whose people are robed in a robed court: the bench and the bar. */
const ROBED_MARK = /^(judge|crown|defence)\d*$/;
/** The bench view's cameras (art/court/*.py): from the judge's chair, out at the well, the witness box or the jury. */
const isChair = (shot: string): boolean => shot === 'chair' || shot.startsWith('chair_');

/**
 * A touch wider than the room files draw them (Kelbo, 8 Dec 2026: "zoom the
 * court cam out a touch"): every shot's lens is widened by this share of
 * tan(fov / 2), the tight close-ups (a long lens) the most, so more of the
 * room shows round whoever is speaking.
 */
const WIDER = { close: 1.16, wide: 1.06 };
/** A shot drawn narrower than this (degrees) is a close-up. */
const CLOSE_FOV = 34;
/**
 * The slow drift while a shot holds (framing.ts planDrift): how far the
 * camera travels along its arc (metres) and how much a wide shot pushes in,
 * reached after `secs`. The view from the judge's chair is the player's own
 * eyes, so it drifts least.
 */
const DRIFT = {
  close: { travel: 0.32, push: 0, secs: 14 },
  wide: { travel: 1, push: 0.05, secs: 18 },
  chair: { travel: 0.18, push: 0, secs: 16 },
};
/** Keep the camera this far (metres) off a wall when it drifts. */
const WALL_ROOM = 0.25;

export class CourtView {
  readonly el: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 0.05, 60);
  private target = new THREE.Vector3();
  private cams = new Map<string, Cam>();
  private shot: Cam | null = null;
  private marks: Record<string, Mark>;
  private people = new Map<string, Person>();
  private pending = new Map<string, Promise<Person | null>>();
  private seats: Map<string, Seat>;
  private opts: CourtOptions;
  private loaders: ReturnType<typeof makeLoaders>;
  private stand: string | null = null;
  /** Counsel standing at the lectern (a room with a "lectern" mark: the
   *  Court of Appeal); everyone else at the bar sits at their table. */
  private atLectern: string | null = null;
  private speaker: string | null = null;
  private timer = new THREE.Timer();
  private resize: ResizeObserver;
  private disposed = false;
  private tmp = new THREE.Vector3();
  /** Seconds since the view opened, for the glances. */
  private time = 0;
  /** How far the shot's subject is lifted on tall screens, clear of the trial's panels (0 = as designed). */
  private lift = 0;
  /** Who the shot is of (cast ids): kept whole inside the gap the panels leave (framing.ts). */
  private subjects: string[] = [];
  /** Where the panels leave the room showing, asked on each framing. */
  private gap: (() => ScreenGap | null) | null = null;
  /** The gap as last framed, and when to look again (seconds on this.time). */
  private lastGap = '';
  private nextGapCheck = 0;
  /** The framing the camera eases to when the screen changes mid-shot. */
  private aim = { q: new THREE.Quaternion(), at: new THREE.Vector3(), fov: 40, easing: false };
  /** What the screen shows: the framed camera above, carried along its slow drift (drawn each frame). */
  private eye = new THREE.PerspectiveCamera(40, 1, 0.05, 60);
  /** The shot's drift, when it started (seconds on this.time), how long it
   *  takes, and which way the last one went (cuts take turns). */
  private drift: { plan: Drift | null; start: number; secs: number; dir: 1 | -1 } = { plan: null, start: 0, secs: 14, dir: 1 };
  /** The drift as shown: it follows the plan, easing over when the plan
   *  changes mid-shot (the panels moved) rather than jumping; set at once on
   *  a cut. */
  private shown: Drift & { snap: boolean } = { pivot: new THREE.Vector3(), angle: 0, push: 0, snap: true };
  /** A quick push-in on a big moment (an objection, a ruling, an impeachment):
   *  the lens narrows to `to` (1 = as framed) and eases there; every cut
   *  starts back at 1. */
  private punch = { now: 1, to: 1 };
  /** The room itself (no people), to keep a drifting camera off its walls. */
  private room: THREE.Object3D | null = null;
  private ray = new THREE.Raycaster();
  /** Players who asked their system for less motion get still cameras. */
  private get still(): boolean {
    return lessMotion();
  }

  private constructor(el: HTMLElement, canvas: HTMLCanvasElement, opts: CourtOptions, manifest: RoomManifest) {
    this.el = el;
    this.opts = opts;
    // a spectator needs a gallery place in this room (an older room file has none)
    this.seats = new Map(opts.seats.filter((s) => !isSpectator(s) || manifest.marks?.[s.mark]).map((s) => [s.castId, s]));
    this.renderer = makeRenderer(canvas);
    this.loaders = makeLoaders(this.renderer, opts.base);
    this.marks = manifest.marks ?? {};
    for (const c of manifest.cameras) this.cams.set(c.name, c);
    this.scene.background = new THREE.Color('#d9dde3');
    const w = this.marks.witness?.feet ?? [0, 0, 0];
    addLiveLight(this.scene, new THREE.Vector3(...w), this.renderer);
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(el);
  }

  /** Build the view. Resolves once the room and the people always in it
   *  (judge, counsel, accused) are loaded. Rejects if WebGL or the files
   *  aren't available; the caller then stays text-only. */
  static async open(opts: CourtOptions): Promise<CourtView> {
    const canvas = document.createElement('canvas');
    canvas.className = 'court__canvas';
    const el = document.createElement('div');
    el.className = 'court';
    el.append(canvas);
    const dir = `${opts.base}proof/court/`;
    const room = opts.room ?? 'provincial';
    const manifest = await roomManifest<RoomManifest>(dir, room);
    const view = new CourtView(el, canvas, opts, manifest);
    const progress = new Progress(opts.onProgress);
    const [group] = await Promise.all([
      loadRoom(view.renderer, view.loaders, dir, manifest, progress),
      view.loadTimings(),
      // Witnesses, jurors and the gallery come in the background (preload).
      ...opts.seats.filter((s) => s.mark !== 'witness' && !isJuror(s) && !isSpectator(s)).map((s) => progress.track(() => view.bring(s.castId))),
    ]).catch((e: unknown) => {
      view.dispose();
      throw e;
    });
    view.scene.add(group);
    view.room = group;
    view.cut('wide');
    view.start();
    return view;
  }

  /** The word timings of the courtroom library (every trial uses it) and of this case's own lines. */
  private async loadTimings(): Promise<void> {
    await Promise.all(['stock', ...(this.opts.voiceGroups ?? [])].map(loadGroup));
  }

  /** Load someone's 3D person (once) and put them at their mark. */
  private bring(castId: string): Promise<Person | null> {
    const have = this.pending.get(castId);
    if (have) return have;
    const seat = this.seats.get(castId);
    if (!seat) return Promise.resolve(null);
    const p = Person.load(this.loaders.loader, `${this.opts.base}proof/`, seat.person, seat.look)
      .then(async (person) => {
        // One at a time, between frames: a jury arriving together would freeze the room.
        await (this.queue = this.queue.then(() => warm(this.renderer, person.body, this.camera, this.scene, () => this.disposed, this.stopWatching ? undefined : 0)));
        if (this.disposed) {
          person.dispose();
          return null;
        }
        const mark = this.marks[seat.mark];
        if (mark) person.place(mark.feet, mark.face, mark.seated, mark.back);
        person.setRobe(!!this.opts.robed && ROBED_MARK.test(seat.mark));
        if (this.opts.bench && castId === this.opts.judge && this.shot && isChair(this.shot.name)) person.body.visible = false;
        this.people.set(castId, person);
        // Witnesses wait outside until called.
        if (seat.mark !== 'witness' || this.stand === castId) this.scene.add(person.body);
        // the shot was waiting on them: frame it now they're here
        if (this.subjects.includes(castId) && person.body.parent) this.fit(true);
        return person;
      })
      .catch(() => {
        // Their chair is empty for now: ask again once the connection is back.
        this.pending.delete(castId);
        if (!this.disposed) this.missing.add(castId);
        this.callAgain();
        return null;
      });
    this.pending.set(castId, p);
    return p;
  }

  /** People getting ready for the room, in turn. */
  private queue: Promise<void> = Promise.resolve();
  /** People who didn't download. */
  private missing = new Set<string>();
  private stopWaiting: (() => void) | null = null;
  private calls = 0;

  /** Fetch whoever is missing once the connection is back. */
  private callAgain(): void {
    if (this.disposed || this.stopWaiting || !this.missing.size) return;
    this.stopWaiting = whenBack(() => {
      this.stopWaiting = null;
      const ids = [...this.missing];
      this.missing.clear();
      for (const id of ids) void this.bring(id).then((p) => p && this.seatLate(id, p));
    }, this.calls++);
  }

  /** Someone who arrived late may already be on the stand: put them in the box. */
  private seatLate(castId: string, p: Person): void {
    const box = this.marks.witness;
    if (this.stand !== castId || !box) return;
    p.place(box.feet, box.face, box.seated, box.back);
    this.scene.add(p.body);
    if (this.subjects.includes(castId)) this.fit(true);
  }

  /** Load the jury, then every witness, then the public gallery, in the
   *  background, so the box fills while the trial opens and calling a
   *  witness is instant. */
  preload(): void {
    for (const s of this.seats.values()) if (isJuror(s)) void this.bring(s.castId);
    for (const s of this.seats.values()) if (s.mark === 'witness') void this.bring(s.castId);
    for (const s of this.seats.values()) if (isSpectator(s)) void this.bring(s.castId);
  }

  /** When someone in the gallery next stirs (seconds on this.time). */
  private nextStir = 8;

  /** Now and then one of the public shifts in their seat, nods or leans in.
   *  Only the gallery: in the jury box those are clues (game/rules/jury.ts),
   *  so jurors move only on their cues. */
  private stir(): void {
    if (this.time < this.nextStir) return;
    this.nextStir = this.time + 6 + Math.random() * 14;
    const ids = [...this.seats.values()].filter(isSpectator).map((s) => s.castId);
    const p = this.people.get(ids[Math.floor(Math.random() * ids.length)] ?? '');
    if (!p?.body.parent || p === this.people.get(this.speaker ?? '')) return;
    const moves: Reaction[] = ['restless', 'restless', 'nod', 'lean-in'];
    p.react(moves[Math.floor(Math.random() * moves.length)]!);
  }

  /** Jurors react (game/rules/jury.ts cues): cut to the jury box and play
   *  it on the ones named, a beat apart so they don't move as one. */
  react(castIds: string[], cue: Reaction): void {
    if (this.cams.has('jury')) this.cut('jury');
    castIds.forEach((id, i) => {
      const p = this.people.get(id);
      if (p) window.setTimeout(() => p.react(cue), i * 90 + Math.random() * 120);
    });
  }

  /** Put a witness in the box (or empty it with null). Someone who sits in
   *  the room (the accused, testifying) walks to the box and back. */
  setStand(castId: string | null): void {
    if (castId === this.stand) return;
    const oldId = this.stand;
    const old = oldId ? this.people.get(oldId) : undefined;
    if (old && oldId) {
      old.stop();
      const seat = this.seats.get(oldId);
      const home = seat ? this.marks[seat.mark] : undefined;
      if (seat && seat.mark !== 'witness' && home) old.place(home.feet, home.face, home.seated, home.back);
      else old.body.removeFromParent();
    }
    this.stand = castId;
    if (!castId) return;
    void this.bring(castId).then((p) => {
      if (!p || this.stand !== castId) return;
      const box = this.marks.witness;
      // a witness box is stood in; the Court of Appeal's witness table is sat at
      if (box) p.place(box.feet, box.face, box.seated, box.back);
      this.scene.add(p.body);
      if (this.subjects.includes(castId)) this.fit(true);
    });
  }

  /** Someone says a line: cut to them, move their mouth, play the voice.
   *  Resolves when they've finished (sound and mouth). */
  /** `voice` is the recording's file key (see voiceKey in voice/lines.ts). */
  speak(castId: string, text: string, opts: { voice?: string; emotion?: Emotion; cross?: boolean; punch?: number } = {}): Promise<void> {
    // A line whose word timings haven't been fetched yet (each case's are
    // their own small file, game/voice/timings.ts): fetch them, then speak.
    const keys = opts.voice ? [opts.voice, `${opts.voice}.t2`, `${opts.voice}.t3`] : [];
    if (!keys.every(wordsReady)) return loadWords(keys).then(() => this.speakNow(castId, text, opts, keys));
    return this.speakNow(castId, text, opts, keys);
  }

  /** Cut to whoever has the floor, without a word from them (the player skipped ahead). */
  lookAt(castId: string, cross = false): void {
    this.speaker = castId;
    if (castId === this.opts.counsel.crown || castId === this.opts.counsel.defence) this.lastCounsel = castId;
    this.toLectern(castId);
    const shot = this.shotFor(castId, cross);
    // a speaker with no camera of their own is the wide shot's subject
    this.cut(shot, shot === 'bench_wide' ? [castId] : undefined);
  }

  /** speak, once the line's word timings are here (or couldn't be fetched: then the mouth guesses). */
  private speakNow(castId: string, text: string, opts: { voice?: string; emotion?: Emotion; cross?: boolean; punch?: number }, keys: string[]): Promise<void> {
    for (const p of this.people.values()) p.stop();
    this.lookAt(castId, opts.cross);
    if (opts.punch) this.punchIn(opts.punch);
    const person = this.people.get(castId);
    // Library lines (objections, rulings) have up to three takes: pick one.
    const takes = keys.filter((k) => isRecorded(k) && wordsOf(k));
    const voice = takes[Math.floor(Math.random() * takes.length)];
    const words = voice ? wordsOf(voice) : undefined;
    if (!person || !person.body.parent) {
      // Heard, not seen (a clerk, counsel off camera): the recording plays
      // with no mouth to follow it; without one, give the caption time to be read.
      if (words && voice && voiceVolume() > 0) return new Promise((done) => void playVoice(voice, () => done()));
      const ms = visemeTrack(text, words).duration * 1000;
      return new Promise((done) => window.setTimeout(done, ms));
    }
    // Voices off in Settings: the mouth still follows the recorded timing, silently.
    const url = words && voice && voiceVolume() > 0 ? voiceSrc(voice) : undefined;
    return new Promise((done) => {
      person.say(text, words, url, opts.emotion);
      person.onDone = done;
    });
  }

  /** The camera for a speaker. Counsel are seen face-on during direct and
   *  over their shoulder at the witness during cross. */
  private shotFor(castId: string, cross: boolean): string {
    if (castId === this.opts.judge) return this.opts.bench ? this.chairShot() : 'judge';
    // the other justices of a panel each have their own close shot
    const mark = this.seats.get(castId)?.mark ?? '';
    if (/^judge\d+$/.test(mark) && this.cams.has(mark)) return mark;
    if (castId === this.stand) return 'witness';
    const side = castId === this.opts.counsel.crown ? 'crown' : castId === this.opts.counsel.defence ? 'defence' : null;
    if (side && this.marks.lectern) return this.stand && cross ? 'lectern_cross' : 'lectern';
    if (side) return this.stand && cross ? `${side}_cross` : side;
    return 'bench_wide';
  }

  /** Bench mode: the view from the judge's chair. Turned to the witness box
   *  while someone is on the stand, otherwise out over the counsel tables
   *  (a room without the bench view keeps the judge's own shot). */
  private chairShot(): string {
    if (this.stand && this.cams.has('chair_witness')) return 'chair_witness';
    return this.cams.has('chair') ? 'chair' : 'judge';
  }

  /** Bench mode: it's the player's call. Look out from the chair: at the
   *  jury for the charge, otherwise as for the bench's own lines. */
  toChair(at?: 'jury'): void {
    if (!this.opts.bench) return;
    this.cut(at === 'jury' && this.cams.has('chair_jury') ? 'chair_jury' : this.chairShot());
  }

  /** In a room with a lectern, counsel who speak step up to it, and whoever
   *  was there goes back to their seat (the camera cut hides the move). */
  private toLectern(castId: string): void {
    const lectern = this.marks.lectern;
    const { crown, defence } = this.opts.counsel;
    if (!lectern || (castId !== crown && castId !== defence) || castId === this.atLectern) return;
    const prev = this.atLectern ? this.people.get(this.atLectern) : undefined;
    const home = this.atLectern ? this.marks[this.seats.get(this.atLectern)?.mark ?? ''] : undefined;
    if (prev && home) prev.place(home.feet, home.face, home.seated, home.back);
    const p = this.people.get(castId);
    if (p) p.place(lectern.feet, lectern.face, false);
    this.atLectern = p ? castId : null;
  }

  /** Everyone stops talking (the player skipped ahead). */
  hush(): void {
    for (const p of this.people.values()) p.stop();
    stopVoice();
  }

  /**
   * Lift the shot's subject up the screen by a share of its height (0 to
   * 0.6), for tall screens where the trial's panels cover the bottom. A view
   * offset, so the room's cameras don't change (as OfficeView.setLift).
   */
  setLift(s: number): void {
    this.lift = Math.min(0.6, Math.max(0, s));
    this.fit();
  }

  /** Where the trial's panels leave the room showing (screen pixels), so
   *  each shot keeps its subject in that gap. */
  setGap(gap: () => ScreenGap | null): void {
    this.gap = gap;
    this.fit();
  }

  /** Cut to a named camera. `subjects` are who the shot is of (cast ids);
   *  by default the person the camera was made for (subjectsFor). */
  cut(name: string, subjects?: string[]): void {
    const c = this.cams.get(name) ?? this.cams.get('wide');
    if (!c) return;
    this.shot = c;
    // the camera is in the player's eyes: hide their own body from it
    const me = this.opts.bench ? this.people.get(this.opts.judge) : undefined;
    if (me) me.body.visible = !isChair(c.name);
    this.subjects = subjects ?? this.subjectsFor(c.name);
    this.punch.now = 1;
    this.punch.to = 1;
    // a new shot drifts afresh, the other way from the last
    this.drift.start = this.time;
    this.drift.dir = this.drift.dir === 1 ? -1 : 1;
    this.fit(true);
  }

  /** Push in on this shot for a big moment (`scale` under 1 narrows the lens:
   *  0.8 is a fifth closer). Still cameras (reduced motion) stay as framed. */
  punchIn(scale: number): void {
    if (this.still) return;
    this.punch.to = scale;
  }

  /** Who a camera is of, when the cut doesn't say: the judge for "judge",
   *  the witness for the witness box and for counsel's cross shots, and so
   *  on. Wide shots and the jury box have no one subject. */
  private subjectsFor(shot: string): string[] {
    const at = (mark: string) => [...this.seats.values()].filter((s) => s.mark === mark).map((s) => s.castId);
    if (shot === 'judge') return [this.opts.judge];
    if (/^judge\d+$/.test(shot)) return at(shot);
    if (shot === 'panel') return [this.opts.judge, ...at('judge2'), ...at('judge3')];
    if (shot === 'witness' || shot.endsWith('_cross')) return this.stand ? [this.stand] : [];
    if (shot === 'crown' || shot === 'defence') return [this.opts.counsel[shot]];
    if (shot === 'lectern') return this.atLectern ? [this.atLectern] : [];
    if (shot === 'dock') return at('accused');
    // from the chair: whoever is at the lectern, or counsel who last spoke
    // (a judge looks at who's talking; on a narrow phone both tables don't
    // fit), or both counsel tables before either has
    if (shot === 'chair') {
      if (this.atLectern) return [this.atLectern];
      const { crown, defence } = this.opts.counsel;
      return this.lastCounsel ? [this.lastCounsel] : [crown, defence];
    }
    if (shot === 'chair_witness') return this.stand ? [this.stand] : [];
    return [];
  }

  /** Size the canvas, and widen the lens on a tall phone screen so a shot
   *  framed for a wide screen still shows most of what it should; then
   *  frame its people (framing.ts). `snap` on a cut; otherwise the camera
   *  eases to the new framing (the panels changed, the phone turned). */
  private fit(snap = false): void {
    const was = { q: this.camera.quaternion.clone(), at: this.camera.position.clone(), fov: this.camera.fov };
    const w = this.el.clientWidth || 1;
    const h = this.el.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    // With a lift the camera draws a taller virtual screen and shows only
    // its lower part, so the subject rides up by half the extra height.
    this.camera.aspect = w / (h * (1 + this.lift));
    if (this.lift > 0) this.camera.setViewOffset(w, h * (1 + this.lift), 0, h * this.lift, w, h);
    else this.camera.clearViewOffset();
    const c = this.shot;
    if (c) {
      const designed = c.aspect ?? 16 / 9;
      const wider = c.fov < CLOSE_FOV ? WIDER.close : WIDER.wide;
      const v = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(c.fov) / 2) * wider);
      // keep at least 80% of the designed horizontal view
      const hDesigned = 2 * Math.atan(Math.tan(v / 2) * designed);
      const need = 2 * Math.atan(Math.tan((hDesigned * 0.8) / 2) / aspect);
      const fov = Math.min(Math.max(v, need), THREE.MathUtils.degToRad(75));
      // the taller virtual screen needs a wider lens to keep the same scale
      this.camera.fov = THREE.MathUtils.radToDeg(this.lift > 0 ? 2 * Math.atan(Math.tan(fov / 2) * (1 + this.lift)) : fov);
      this.camera.position.set(...c.position);
      this.target.set(...c.target);
      this.camera.lookAt(this.target);
    }
    this.camera.updateProjectionMatrix();
    if (c) this.frame(snap, was);
  }

  /** Point the camera so the shot's subjects sit whole in the gap the
   *  panels leave and nobody's face is half cut off (framing.ts). */
  private frame(snap: boolean, was: { q: THREE.Quaternion; at: THREE.Vector3; fov: number }): void {
    const heads = new Map<string, THREE.Vector3>();
    for (const [id, p] of this.people) {
      if (!p.body.parent || !p.body.visible) continue;
      p.body.updateMatrixWorld(true);
      heads.set(id, p.headPosition(new THREE.Vector3()));
    }
    const subjects = this.subjects.filter((id) => heads.has(id));
    const r = frameShot({
      camera: this.camera,
      subjects: subjects.map((id) => heads.get(id)!),
      others: [...heads].filter(([id]) => !subjects.includes(id)).map(([, h]) => h),
      window: screenWindow(this.el.getBoundingClientRect(), this.gap?.() ?? null),
    });
    this.aim.q.copy(r.quaternion);
    this.aim.at.copy(r.position);
    this.aim.fov = r.fov;
    this.aim.easing = !snap;
    if (snap) this.shown.snap = true;
    this.planDrift(r, subjects.map((id) => heads.get(id)!), [...heads].filter(([id]) => !subjects.includes(id)).map(([, h]) => h));
    if (snap) {
      this.camera.quaternion.copy(r.quaternion);
      this.camera.position.copy(r.position);
      this.camera.fov = r.fov;
    } else {
      this.camera.quaternion.copy(was.q);
      this.camera.position.copy(was.at);
      this.camera.fov = was.fov;
    }
    this.camera.updateProjectionMatrix();
  }

  /** Work out the shot's slow drift from its framing (framing.ts planDrift):
   *  round the subjects' heads, or round the middle of what a wide shot
   *  looks at. */
  private planDrift(pose: { quaternion: THREE.Quaternion; position: THREE.Vector3; fov: number }, subjects: THREE.Vector3[], others: THREE.Vector3[]): void {
    const c = this.shot;
    this.drift.plan = null;
    if (!c || this.still) return;
    const kind = isChair(c.name) ? DRIFT.chair : c.fov < CLOSE_FOV || subjects.length ? DRIFT.close : DRIFT.wide;
    this.drift.secs = kind.secs;
    let pivot: THREE.Vector3;
    if (subjects.length) {
      pivot = new THREE.Vector3();
      for (const h of subjects) pivot.add(h);
      pivot.divideScalar(subjects.length);
    } else pivot = new THREE.Vector3(...c.target);
    // from the judge's chair the player turns their head, not walks: the pivot is their own eyes, a little behind
    if (isChair(c.name)) pivot = new THREE.Vector3(0, 0, 1).applyQuaternion(pose.quaternion).multiplyScalar(0.6).add(pose.position);
    this.drift.plan = planDrift({
      camera: this.camera,
      subjects,
      others,
      window: screenWindow(this.el.getBoundingClientRect(), this.gap?.() ?? null),
      pose,
      pivot,
      travel: kind.travel,
      push: kind.push,
      prefer: this.drift.dir,
      clear: (from, to) => this.clear(from, to),
    });
  }

  /** Nothing of the room (a wall, a pillar, the bench) between two points, with a little room to spare. */
  private clear(from: THREE.Vector3, to: THREE.Vector3): boolean {
    if (!this.room) return true;
    const d = to.clone().sub(from);
    const len = d.length();
    if (len < 1e-4) return true;
    this.ray.set(from, d.divideScalar(len));
    this.ray.far = len + WALL_ROOM;
    return this.ray.intersectObject(this.room, true).length === 0;
  }

  /** Where the screen looks this frame: the framed camera, carried along the drift. */
  private aimEye(dt: number): void {
    const cam = this.camera;
    const eye = this.eye;
    eye.position.copy(cam.position);
    eye.quaternion.copy(cam.quaternion);
    eye.fov = cam.fov;
    eye.aspect = cam.aspect;
    // where the drift has got to: quickest at the cut, easing to a stop
    const plan = this.drift.plan;
    const u = Math.min(1, Math.max(0, (this.time - this.drift.start) / this.drift.secs));
    const s = Math.sin((u * Math.PI) / 2);
    const shown = this.shown;
    const k = shown.snap ? 1 : 1 - Math.exp(-dt * 6);
    shown.snap = false;
    if (plan) shown.pivot.lerp(plan.pivot, k);
    shown.angle += ((plan ? plan.angle * s : 0) - shown.angle) * k;
    shown.push += ((plan ? plan.push * s : 0) - shown.push) * k;
    if (shown.angle !== 0 || shown.push !== 0) eye.fov = driftPose(shown, 1, cam, eye.position, eye.quaternion);
    // the push-in on a big moment: quick to arrive, then held until the next cut
    const pn = this.punch;
    pn.now += (pn.to - pn.now) * (1 - Math.exp(-dt * 7));
    if (Math.abs(pn.now - 1) > 1e-4) eye.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(eye.fov) / 2) * pn.now));
    const v = cam.view;
    if (v?.enabled) eye.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, v.width, v.height);
    else if (eye.view?.enabled) eye.clearViewOffset();
    eye.updateProjectionMatrix();
  }

  /** The panels open and close as the trial goes (the moves, a drawer):
   *  a few times a second, check the gap and reframe when it moved. */
  private watchGap(): void {
    if (!this.gap || this.time < this.nextGapCheck) return;
    this.nextGapCheck = this.time + 0.25;
    const g = this.gap();
    const key = g ? `${Math.round(g.top / 8)}:${Math.round(g.bottom / 8)}` : '';
    if (key === this.lastGap) return;
    this.lastGap = key;
    this.fit();
  }

  /** One frame of easing to a new framing. */
  private ease(dt: number): void {
    if (!this.aim.easing) return;
    const k = 1 - Math.exp(-dt * 6);
    this.camera.quaternion.slerp(this.aim.q, k);
    this.camera.position.lerp(this.aim.at, k);
    this.camera.fov += (this.aim.fov - this.camera.fov) * k;
    this.camera.updateProjectionMatrix();
    const near = this.camera.position.distanceToSquared(this.aim.at) < 1e-6;
    if (near && this.camera.quaternion.angleTo(this.aim.q) < 1e-3 && Math.abs(this.aim.fov - this.camera.fov) < 0.01) this.aim.easing = false;
  }

  /** Who each person looks at: the speaker, or the witness, or the judge,
   *  and now and then someone else for a moment (see glance). */
  private aimEyes(): void {
    const judge = this.people.get(this.opts.judge);
    const stand = this.stand ? this.people.get(this.stand) : undefined;
    const speaker = this.speaker ? this.people.get(this.speaker) : undefined;
    for (const [id, p] of this.people) {
      if (!p.body.parent) continue;
      let look: Person | undefined;
      if (speaker && speaker !== p) look = speaker;
      else if (id === this.stand) look = this.people.get(this.questioner() ?? '') ?? judge;
      else look = stand ?? judge;
      look = this.glance(id, p === speaker) ?? look;
      if (!look || look === p) {
        p.lookAt = null;
        continue;
      }
      p.lookAt = (p.lookAt ?? new THREE.Vector3()).copy(look.headPosition(this.tmp));
    }
  }

  /** Each person's glances: who they're glancing at, until when, and when
   *  the next one comes. */
  private glances = new Map<string, { at: string | null; until: number; next: number }>();

  /** Now and then a person looks at someone else for a second or two (the
   *  judge, a counsel, the witness), then back: a room where everyone
   *  stares at one face looks like waxworks. Whoever is speaking glances
   *  less often, at the judge or the jury. Only people who matter to the
   *  hearing are glanced at, never off into space: a juror looking away is
   *  how the jury shows boredom (Person.react 'restless'). */
  private glance(id: string, speaking: boolean): Person | undefined {
    let g = this.glances.get(id);
    if (!g) {
      g = { at: null, until: 0, next: this.time + 3 + Math.random() * 10 };
      this.glances.set(id, g);
    }
    if (this.time >= g.next) {
      const pick = speaking
        ? [this.opts.judge, ...this.jurorIds()]
        : [this.opts.judge, this.opts.counsel.crown, this.opts.counsel.defence, this.stand];
      const choices = pick.filter((c): c is string => !!c && c !== id && c !== this.speaker && !!this.people.get(c)?.body.parent);
      g.at = choices[Math.floor(Math.random() * choices.length)] ?? null;
      g.until = this.time + 0.8 + Math.random() * 1.7;
      g.next = g.until + (speaking ? 8 : 5) + Math.random() * 10;
    }
    return this.time < g.until && g.at ? this.people.get(g.at) : undefined;
  }

  private jurorIds(): string[] {
    return [...this.seats.values()].filter(isJuror).map((s) => s.castId);
  }

  /** The counsel who last spoke: the witness's questioner, and who the bench view from the chair keeps in the picture. */
  private lastCounsel: string | null = null;
  private questioner(): string | null {
    if (this.speaker === this.opts.counsel.crown || this.speaker === this.opts.counsel.defence) this.lastCounsel = this.speaker;
    return this.lastCounsel;
  }

  /** The phone took the graphics away and never gave them back: the owner opens the room again. */
  onGone: (() => void) | null = null;
  private stopWatching: (() => void) | null = null;

  /** Nobody is speaking, and the camera has settled into its slow drift: the room only breathes (FramePace). */
  private quiet(): boolean {
    if (this.aim.easing || Math.abs(this.punch.to - this.punch.now) > 1e-3 || this.time - this.drift.start < SETTLE_SECS) return false;
    for (const p of this.people.values()) if (p.speaking) return false;
    return true;
  }

  private start(): void {
    const pace = new FramePace(this.renderer);
    this.stopWatching = watchGraphics(this.renderer, this.scene, () => undefined, () => this.onGone?.());
    this.renderer.setAnimationLoop((now) => {
      // People still arriving make for slow frames that say nothing about the device.
      if (this.disposed || !pace.due(now, this.people.size < this.pending.size, this.quiet())) return;
      this.timer.update();
      const dt = Math.min(this.timer.getDelta(), 0.1);
      this.time += dt;
      this.aimEyes();
      this.stir();
      this.watchGap();
      this.ease(dt);
      this.aimEye(dt);
      for (const p of this.people.values()) if (p.body.parent) p.update(dt);
      this.renderer.render(this.scene, this.eye);
    });
  }

  dispose(): void {
    this.disposed = true;
    this.stopWatching?.();
    this.stopWaiting?.();
    this.renderer.setAnimationLoop(null);
    this.resize.disconnect();
    for (const p of this.people.values()) p.dispose();
    this.people.clear();
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const m = mesh.material as THREE.MeshBasicMaterial;
      for (const t of [m.map, m.lightMap]) t?.dispose();
      m.dispose();
    });
    this.renderer.dispose();
    // Hand the graphics back now: a browser only allows so many at once, and a career opens many rooms.
    this.renderer.forceContextLoss();
    this.el.remove();
  }
}
