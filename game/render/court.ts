// The 3D courtroom for a trial: the baked room (the Provincial Court, or
// King's Bench from stage 3, with its jury), the people in it at their marks, and a camera that cuts to whoever is speaking, like
// television coverage of a hearing.
//
// The trial screen (game/ui/play.ts) owns the rules and the text. It tells
// this view who is on the stand and who says what; this view only shows it.
// Loaded on demand, so the text game never downloads three.js.

import * as THREE from 'three';
import { VOICE_HOST } from '../voice/lines.ts';
import { voiceVolume } from '../settings.ts';
import type { Emotion } from '../rules/types.ts';
import { Person, type Look, type Reaction } from './person.ts';
import { addLiveLight, loadRoom, makeLoaders, makeRenderer, type Mark, type RoomCamera, type RoomManifest } from './room.ts';
import { visemeTrack, type WordTiming } from './visemes.ts';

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
}

type Cam = RoomCamera & { aspect?: number };

const isJuror = (s: Seat): boolean => s.mark.startsWith('juror');
/** The public in the gallery (court-stage.ts courtSeats, art/people/gallery.json). */
const isSpectator = (s: Seat): boolean => s.mark.startsWith('gallery');
/** The marks whose people are robed in a robed court: the bench and the bar. */
const ROBED_MARK = /^(judge|crown|defence)\d*$/;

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
  private timings = new Map<string, WordTiming[]>();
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
    const manifest = (await fetch(`${dir}${room}.json`).then((r) => {
      if (!r.ok) throw new Error('No courtroom');
      return r.json();
    })) as RoomManifest;
    const view = new CourtView(el, canvas, opts, manifest);
    const [group] = await Promise.all([
      loadRoom(view.renderer, view.loaders, dir, manifest),
      view.loadTimings(),
      // Witnesses, jurors and the gallery come in the background (preload).
      ...opts.seats.filter((s) => s.mark !== 'witness' && !isJuror(s) && !isSpectator(s)).map((s) => view.bring(s.castId)),
    ]);
    view.scene.add(group);
    view.cut('wide');
    view.start();
    return view;
  }

  private async loadTimings(): Promise<void> {
    try {
      const t = (await fetch(`${this.opts.base}voice/timings.json`).then((r) => r.json())) as {
        lines: Record<string, { words: WordTiming[] }>;
      };
      for (const [id, line] of Object.entries(t.lines)) this.timings.set(id, line.words);
    } catch {
      // No recorded lines: every line uses guessed timing.
    }
  }

  /** Load someone's 3D person (once) and put them at their mark. */
  private bring(castId: string): Promise<Person | null> {
    const have = this.pending.get(castId);
    if (have) return have;
    const seat = this.seats.get(castId);
    if (!seat) return Promise.resolve(null);
    const p = Person.load(this.loaders.loader, `${this.opts.base}proof/`, seat.person, seat.look)
      .then((person) => {
        if (this.disposed) {
          person.dispose();
          return null;
        }
        const mark = this.marks[seat.mark];
        if (mark) person.place(mark.feet, mark.face, mark.seated);
        person.setRobe(!!this.opts.robed && ROBED_MARK.test(seat.mark));
        this.people.set(castId, person);
        // Witnesses wait outside until called.
        if (seat.mark !== 'witness' || this.stand === castId) this.scene.add(person.body);
        return person;
      })
      .catch(() => null);
    this.pending.set(castId, p);
    return p;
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
      if (seat && seat.mark !== 'witness' && home) old.place(home.feet, home.face, home.seated);
      else old.body.removeFromParent();
    }
    this.stand = castId;
    if (!castId) return;
    void this.bring(castId).then((p) => {
      if (!p || this.stand !== castId) return;
      const box = this.marks.witness;
      // a witness box is stood in; the Court of Appeal's witness table is sat at
      if (box) p.place(box.feet, box.face, box.seated);
      this.scene.add(p.body);
    });
  }

  /** Someone says a line: cut to them, move their mouth, play the voice.
   *  Resolves when they've finished (sound and mouth). */
  /** `voice` is the recording's file key (see voiceKey in voice/lines.ts). */
  speak(castId: string, text: string, opts: { voice?: string; emotion?: Emotion; cross?: boolean } = {}): Promise<void> {
    for (const p of this.people.values()) p.stop();
    this.speaker = castId;
    this.toLectern(castId);
    this.cut(this.shotFor(castId, opts.cross ?? false));
    const person = this.people.get(castId);
    // Library lines (objections, rulings) have up to three takes: pick one.
    const takes = opts.voice ? [opts.voice, `${opts.voice}.t2`, `${opts.voice}.t3`].filter((k) => this.timings.has(k)) : [];
    const voice = takes[Math.floor(Math.random() * takes.length)];
    const words = voice ? this.timings.get(voice) : undefined;
    if (!person || !person.body.parent) {
      // Heard, not seen: give the caption time to be read.
      const ms = visemeTrack(text, words).duration * 1000;
      return new Promise((done) => window.setTimeout(done, ms));
    }
    // Voices off in Settings: the mouth still follows the recorded timing, silently.
    const url = words && voice && voiceVolume() > 0 ? `${VOICE_HOST}${voice}.mp3` : undefined;
    return new Promise((done) => {
      person.say(text, words, url, opts.emotion);
      person.onDone = done;
    });
  }

  /** The camera for a speaker. Counsel are seen face-on during direct and
   *  over their shoulder at the witness during cross. */
  private shotFor(castId: string, cross: boolean): string {
    if (castId === this.opts.judge) return 'judge';
    // the other justices of a panel each have their own close shot
    const mark = this.seats.get(castId)?.mark ?? '';
    if (/^judge\d+$/.test(mark) && this.cams.has(mark)) return mark;
    if (castId === this.stand) return 'witness';
    const side = castId === this.opts.counsel.crown ? 'crown' : castId === this.opts.counsel.defence ? 'defence' : null;
    if (side && this.marks.lectern) return this.stand && cross ? 'lectern_cross' : 'lectern';
    if (side) return this.stand && cross ? `${side}_cross` : side;
    return 'bench_wide';
  }

  /** In a room with a lectern, counsel who speak step up to it, and whoever
   *  was there goes back to their seat (the camera cut hides the move). */
  private toLectern(castId: string): void {
    const lectern = this.marks.lectern;
    const { crown, defence } = this.opts.counsel;
    if (!lectern || (castId !== crown && castId !== defence) || castId === this.atLectern) return;
    const prev = this.atLectern ? this.people.get(this.atLectern) : undefined;
    const home = this.atLectern ? this.marks[this.seats.get(this.atLectern)?.mark ?? ''] : undefined;
    if (prev && home) prev.place(home.feet, home.face, home.seated);
    const p = this.people.get(castId);
    if (p) p.place(lectern.feet, lectern.face, false);
    this.atLectern = p ? castId : null;
  }

  /** Everyone stops talking (the player skipped ahead). */
  hush(): void {
    for (const p of this.people.values()) p.stop();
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

  /** Cut to a named camera. */
  cut(name: string): void {
    const c = this.cams.get(name) ?? this.cams.get('wide');
    if (!c) return;
    this.shot = c;
    this.camera.position.set(...c.position);
    this.target.set(...c.target);
    this.camera.lookAt(this.target);
    this.fit();
  }

  /** Size the canvas, and widen the lens on a tall phone screen so a shot
   *  framed for a wide screen still shows most of what it should. */
  private fit(): void {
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
      const v = THREE.MathUtils.degToRad(c.fov);
      // keep at least 80% of the designed horizontal view
      const hDesigned = 2 * Math.atan(Math.tan(v / 2) * designed);
      const need = 2 * Math.atan(Math.tan((hDesigned * 0.8) / 2) / aspect);
      const fov = Math.min(Math.max(v, need), THREE.MathUtils.degToRad(75));
      // the taller virtual screen needs a wider lens to keep the same scale
      this.camera.fov = THREE.MathUtils.radToDeg(this.lift > 0 ? 2 * Math.atan(Math.tan(fov / 2) * (1 + this.lift)) : fov);
    }
    this.camera.updateProjectionMatrix();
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

  /** The counsel who last spoke, as the witness's questioner. */
  private lastCounsel: string | null = null;
  private questioner(): string | null {
    if (this.speaker === this.opts.counsel.crown || this.speaker === this.opts.counsel.defence) this.lastCounsel = this.speaker;
    return this.lastCounsel;
  }

  private start(): void {
    this.renderer.setAnimationLoop(() => {
      if (this.disposed) return;
      this.timer.update();
      const dt = Math.min(this.timer.getDelta(), 0.1);
      this.time += dt;
      this.aimEyes();
      this.stir();
      for (const p of this.people.values()) if (p.body.parent) p.update(dt);
      this.renderer.render(this.scene, this.camera);
    });
  }

  dispose(): void {
    this.disposed = true;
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
    this.el.remove();
  }
}
