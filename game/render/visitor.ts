// Someone in the chair by your desk: a client, a witness or a colleague who
// has come in to talk. The body is the same one they have in court
// (person.ts), so the eyes, the lip-sync and the hand gestures come with it.
// This file adds what an office talk needs: the chair, a camera that cuts
// between them and a wider shot with a slow drift, and a mood that shows in
// how they sit and where they look.
//
// Used by OfficeView (office.ts). Only one visitor is ever loaded at a time,
// so a phone never holds more than one person here.

import * as THREE from 'three';
import type { Emotion } from '../rules/types.ts';
import { driftPose, frameShot, planDrift, screenWindow, SETTLE_SECS, virtualScreen, type Drift, type ScreenGap } from './framing.ts';
import type { Person, Reaction } from './person.ts';
import type { Mark, RoomCamera } from './room.ts';
import { visemeTrack, type WordTiming } from './visemes.ts';

/** A room's chair for visitors (the "visitor" mark in the office's manifest). */
export interface VisitorSpot extends Mark {
  /** The room has no visitor's chair of its own baked in: put one there. */
  chair?: boolean;
}

/** One line of the talk, as the visitor lives it. */
export interface VisitorLine {
  /** The visitor says it; false: they're listening to it. */
  mine: boolean;
  text: string;
  /** Their feeling: saying it, or (listening) in the answer they're about to give. */
  emotion?: Emotion;
  /** There's something they aren't saying: they look away as they finish. */
  tell?: boolean;
  /** The scene's last line: once it's said, the choice is the player's. */
  last?: boolean;
  words?: WordTiming[];
  audio?: string;
}

// ---- mood ----------------------------------------------------------------

/** Where a visitor's eyes go: to you, off to one side, or down at the desk. */
export type Gaze = 'you' | 'away' | 'down';

export interface Mood {
  /** How often each place is looked at (shares, any scale). */
  gaze: Record<Gaze, number>;
  /** How far they lean towards you (radians at the upper back; below 0 leans away). */
  lean: number;
  /** What the body does as this mood arrives. */
  arrives?: Reaction;
  /** How often they shift in their seat, in seconds between times (none: they sit still). */
  fidget?: number;
}

const MOODS: Record<Emotion, Mood> = {
  neutral: { gaze: { you: 8, away: 1.2, down: 0.8 }, lean: 0.03 },
  worried: { gaze: { you: 4.5, away: 2, down: 3.5 }, lean: -0.03, arrives: 'restless', fidget: 5 },
  upset: { gaze: { you: 2.5, away: 1, down: 6.5 }, lean: 0.05, arrives: 'notes', fidget: 9 },
  angry: { gaze: { you: 9.5, away: 0.5, down: 0 }, lean: 0.13, arrives: 'frown' },
  smug: { gaze: { you: 8, away: 2, down: 0 }, lean: -0.07 },
  stern: { gaze: { you: 9.5, away: 0, down: 0.5 }, lean: 0.06 },
};

export function moodFor(emotion: Emotion | undefined): Mood {
  return MOODS[emotion ?? 'neutral'];
}

/** Pick where to look next, never the same place away from you twice in a row. */
export function nextGaze(mood: Mood, now: Gaze, roll: number): Gaze {
  const places = (Object.keys(mood.gaze) as Gaze[]).filter((g) => mood.gaze[g] > 0 && (g === 'you' || g !== now));
  let r = roll * places.reduce((s, g) => s + mood.gaze[g], 0);
  for (const g of places) {
    r -= mood.gaze[g];
    if (r < 0) return g;
  }
  return 'you';
}

/** How long each look lasts, in seconds. */
const LOOK_SECONDS: Record<Gaze, [number, number]> = { you: [2.2, 5], away: [0.8, 1.9], down: [0.9, 2.4] };
/** With something held back, the eyes leave you this far through the line, and stay away this long after it. */
const TELL_AT = 0.6;
const TELL_AFTER = 1.8;

// ---- camera --------------------------------------------------------------

/** The slow drift while a shot holds (framing.ts planDrift), as in court. */
const DRIFT = { travel: 0.2, secs: 14 };
/** After the last line is said, how long until the wider shot (seconds). */
const WIDE_AFTER = 0.9;

/** At least this much of them (metres, head down to chest) shows in the gap between the panels. */
const IN_GAP = 0.9;

interface Pose {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  fov: number;
  lift: number;
}

/** The part of OfficeView's screen the shots are framed for. */
export interface VisitorScreen {
  camera: THREE.PerspectiveCamera;
  el: HTMLElement;
  /** A camera from the room's manifest, and the lens for it on this screen. */
  cam: (name: string) => (RoomCamera & { aspect?: number }) | undefined;
  /** Where the panels leave the room showing (screen pixels). */
  gap: () => ScreenGap | null;
  /** How far the subject moves left on wide screens, clear of the panel on the right. */
  shift: () => number;
  still: boolean;
}

export class Visitor {
  readonly person: Person;
  private screen: VisitorScreen;
  private forward = new THREE.Vector3();
  private right = new THREE.Vector3();
  private feet = new THREE.Vector3();
  private aim = new THREE.Vector3();
  private clock = 0;
  private mood: Mood = MOODS.neutral;
  private gaze: Gaze = 'you';
  private gazeUntil = 2;
  private side: 1 | -1 = 1;
  private nextFidget = Infinity;
  private line: VisitorLine | null = null;
  /** When to look away on a line that holds something back, and until when. */
  private tell: { from: number; to: number } | null = null;
  private wideAt = Infinity;
  /** The shot showing, its framing, and its drift. */
  private shot = '';
  private closeUps = 0;
  private pose: Pose | null = null;
  private to: Pose | null = null;
  private drift: { plan: Drift | null; start: number; dir: 1 | -1; shown: number } = { plan: null, start: 0, dir: 1, shown: 0 };
  private lastGap = '';
  private nextGapCheck = 0;

  constructor(person: Person, mark: Mark, screen: VisitorScreen) {
    this.person = person;
    this.screen = screen;
    person.place(mark.feet, mark.face, true, mark.back);
    this.feet.set(...mark.feet);
    this.forward.set(mark.face[0] - mark.feet[0], 0, mark.face[2] - mark.feet[2]).normalize();
    this.right.set(-this.forward.z, 0, this.forward.x);
    // across a desk the head does more of the looking than in court
    person.headTurn = { share: 0.7, limit: 0.6 };
    person.chin = 0.14;
    person.lookAt = this.aim;
  }

  /** The next line of the talk: theirs to say, or yours to hear. Null: just sitting. */
  hear(line: VisitorLine | null): void {
    const p = this.person;
    p.onDone = null;
    p.stop();
    this.line = line;
    this.tell = null;
    this.wideAt = Infinity;
    const before = this.mood;
    this.mood = moodFor(line?.emotion);
    p.lean = this.mood.lean;
    if (this.mood !== before && this.mood.arrives) p.react(this.mood.arrives);
    this.nextFidget = this.mood.fidget ? this.clock + this.mood.fidget * (0.6 + Math.random() * 0.8) : Infinity;
    // whoever starts speaking, the first look is at each other
    this.look('you');
    if (!line?.mine) {
      if (line) p.setExpression(line.emotion);
      this.cut('visitor_wide');
      return;
    }
    this.cut(this.shot.startsWith('visitor_close') ? this.shot : this.closeUps++ % 2 ? 'visitor_close2' : 'visitor_close');
    p.say(line.text, line.words, line.audio, line.emotion);
    if (line.tell) {
      const secs = visemeTrack(line.text, line.words).duration;
      this.tell = { from: this.clock + secs * TELL_AT, to: this.clock + secs + TELL_AFTER };
    }
    p.onDone = () => {
      if (this.line === line && line.last) this.wideAt = this.clock + WIDE_AFTER + (line.tell ? TELL_AFTER : 0);
    };
  }

  private look(g: Gaze, seconds?: number): void {
    if (g !== 'you' && this.gaze === 'you') this.side = Math.random() < 0.5 ? -1 : 1;
    this.gaze = g;
    const [lo, hi] = LOOK_SECONDS[g];
    this.gazeUntil = this.clock + (seconds ?? lo + Math.random() * (hi - lo));
  }

  private live(): void {
    const t = this.clock;
    if (this.tell && t >= this.tell.from) {
      this.look(Math.random() < 0.5 ? 'down' : 'away', this.tell.to - t);
      this.person.react('restless');
      this.tell = null;
    } else if (t >= this.gazeUntil) this.look(nextGaze(this.mood, this.gaze, Math.random()));
    if (t >= this.nextFidget) {
      this.person.react('restless');
      this.nextFidget = t + (this.mood.fidget ?? 6) * (0.7 + Math.random() * 0.8);
    }
    if (this.gaze === 'you') this.aim.copy(this.screen.camera.position);
    else {
      const away = this.gaze === 'away';
      this.aim
        .copy(this.feet)
        .addScaledVector(this.forward, away ? 1.6 : 0.55)
        .addScaledVector(this.right, (away ? 1.3 : 0.15) * this.side);
      this.aim.y += away ? 1.15 : 0.7;
    }
  }

  // ---- the camera ----

  /** Cut to one of the room's visitor shots (asking for the one showing changes nothing). */
  private cut(name: string): void {
    if (name === this.shot) return;
    this.shot = name;
    this.pose = null;
    this.drift.start = this.clock;
    this.drift.dir = this.drift.dir === 1 ? -1 : 1;
  }

  /** The shot framed for this screen, with their head and shoulders in the gap the panels leave. */
  private frame(): Pose | null {
    const { camera, el, cam } = this.screen;
    const c = cam(this.shot) ?? cam('visitor_close');
    if (!c) return null;
    const w = el.clientWidth || 1;
    const h = el.clientHeight || 1;
    const rect = el.getBoundingClientRect();
    const gap = this.screen.gap();
    const shift = this.screen.shift();
    // tall screens: draw a taller picture and show its lower part, so the
    // subject rides up into the gap (as OfficeView.setLift)
    const middle = gap ? (gap.top + (gap.bottom - gap.top) * 0.45 - rect.top) / h : 0.4;
    const lift = h > w * 1.1 ? Math.min(0.6, Math.max(0, 1 - 2 * middle)) : 0;
    const scratch = new THREE.PerspectiveCamera(c.fov, 1, camera.near, camera.far);
    virtualScreen(scratch, w, h, lift, shift);
    // keep at least 80% of the width the shot was drawn for
    const v = Math.tan(THREE.MathUtils.degToRad(c.fov) / 2);
    let need = (v * (c.aspect ?? 0.9) * 0.8) / (w / h);
    // and enough height for head and chest, however thin the gap (the case
    // file covers most of a phone while a new file is being handed over)
    this.person.body.updateMatrixWorld(true);
    const head = this.person.headPosition(new THREE.Vector3());
    if (gap) need = Math.max(need, (IN_GAP * h) / (2 * head.distanceTo(new THREE.Vector3(...c.position)) * (gap.bottom - gap.top)));
    scratch.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(v, need) * (1 + lift)));
    scratch.position.set(...c.position);
    scratch.lookAt(...c.target);
    scratch.updateProjectionMatrix();
    const window = screenWindow(rect, gap);
    const shot = { camera: scratch, subjects: [head], others: [], ...(window ? { window } : {}) };
    const r = frameShot(shot);
    this.drift.plan = this.screen.still ? null : planDrift({ ...shot, pose: r, pivot: head, travel: DRIFT.travel, push: 0, prefer: this.drift.dir });
    return { position: r.position, quaternion: r.quaternion, fov: r.fov, lift };
  }

  /** The panels changed or the screen turned: ease to a new framing. */
  private watchGap(): void {
    if (this.clock < this.nextGapCheck) return;
    this.nextGapCheck = this.clock + 0.25;
    const g = this.screen.gap();
    const key = `${this.screen.el.clientWidth}x${this.screen.el.clientHeight}:${g ? `${Math.round(g.top / 8)}:${Math.round(g.bottom / 8)}` : ''}`;
    if (key === this.lastGap) return;
    this.lastGap = key;
    if (this.pose) this.to = this.frame() ?? this.to;
  }

  /** Talking, or just cut to a new shot: every frame counts (room.ts FramePace). */
  get moving(): boolean {
    return this.person.speaking || this.clock - this.drift.start < SETTLE_SECS;
  }

  /** One frame: the talk, then the camera. Leaves the office's camera on the shot. */
  update(dt: number): void {
    this.clock += dt;
    if (this.clock >= this.wideAt) {
      this.wideAt = Infinity;
      this.cut('visitor_wide');
    }
    this.live();
    this.person.update(dt);
    this.watchGap();
    if (!this.pose) {
      this.to = this.frame();
      if (!this.to) return;
      this.pose = { ...this.to, position: this.to.position.clone(), quaternion: this.to.quaternion.clone() };
      this.drift.shown = 0;
    }
    const { pose, to } = this;
    if (!to) return;
    const k = 1 - Math.exp(-dt * 6);
    pose.position.lerp(to.position, k);
    pose.quaternion.slerp(to.quaternion, k);
    pose.fov += (to.fov - pose.fov) * k;
    pose.lift += (to.lift - pose.lift) * k;
    const cam = this.screen.camera;
    const w = this.screen.el.clientWidth || 1;
    const h = this.screen.el.clientHeight || 1;
    const shift = this.screen.shift();
    cam.position.copy(pose.position);
    cam.quaternion.copy(pose.quaternion);
    cam.fov = pose.fov;
    virtualScreen(cam, w, h, pose.lift, shift);
    // the drift: quickest at the cut, easing to a stop
    const plan = this.drift.plan;
    const s = Math.sin((Math.min(1, (this.clock - this.drift.start) / DRIFT.secs) * Math.PI) / 2);
    this.drift.shown += ((plan ? plan.angle * s : 0) - this.drift.shown) * k;
    if (plan) driftPose({ ...plan, angle: this.drift.shown }, 1, pose, cam.position, cam.quaternion);
    cam.updateProjectionMatrix();
  }

  /** Out of the room, and quiet; they may be called back in. */
  leave(): void {
    this.hear(null);
    this.person.body.removeFromParent();
  }

  dispose(): void {
    this.person.onDone = null;
    this.person.dispose();
  }
}

// ---- the chair -------------------------------------------------------------

/** A visitor's chair like the ones baked into the later offices
 *  (art/office/stage2.py visitor_chair): a walnut frame, a cloth seat and
 *  back, and a soft shadow under it. Its back is to -z before it's turned. */
export function visitorChair(mark: Mark): THREE.Group {
  const wood = new THREE.MeshStandardMaterial({ color: '#6b4a33', roughness: 0.55 });
  const cloth = new THREE.MeshStandardMaterial({ color: '#7d4a40', roughness: 0.95 });
  const g = new THREE.Group();
  const slab = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, tilt = 0): void => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    mesh.rotation.x = tilt;
    g.add(mesh);
  };
  for (const x of [-0.26, 0.26]) {
    slab(wood, 0.03, 0.64, 0.03, x, 0.32, 0.2);
    slab(wood, 0.03, 0.9, 0.03, x, 0.45, -0.22);
    slab(wood, 0.045, 0.025, 0.46, x, 0.65, 0);
  }
  slab(cloth, 0.5, 0.07, 0.46, 0, 0.44, 0);
  slab(cloth, 0.49, 0.36, 0.045, 0, 0.72, -0.24, -0.12);
  // the shadow on the carpet: the baked light can't hold one for a chair added here
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 6, 32, 32, 32);
    grad.addColorStop(0, 'rgba(0,0,0,0.55)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = 0.006;
  g.add(shade);
  g.position.set(...mark.feet);
  g.lookAt(mark.face[0], mark.feet[1], mark.face[2]);
  return g;
}
