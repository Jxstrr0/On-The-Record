// Shot framing: nudge a room camera so the people in a shot are seen
// properly on whatever screen the game is played on. Each room camera was
// designed for a wide screen with nothing over it; on a phone the trial's
// panels cover the top and bottom, and a portrait screen crops the sides.
//
// The camera turns and widens its lens rather than moving, and as little as
// possible:
//   - the shot's subject (whoever is speaking, the witness under
//     cross-examination) must be inside the window the panels leave, head
//     and shoulders down to mid-chest;
//   - nobody else's face may be half cut off by the edge of the screen: each
//     head is either wholly in the picture or wholly out of it (a big face
//     cut in half counts for more than a small one at the back of the room);
//   - nobody nearer the camera may block the subject's face (an
//     over-the-shoulder shot on a narrow phone puts counsel's head right
//     over the witness): turning can't fix that, so only then does the
//     camera step sideways, up to 45 cm;
//   - then the closer to the designed shot the better.
// It tries a grid of small turns (up to 12 degrees each way) and lens
// widenings (up to half again), coarse then fine, and keeps the cheapest.
// It runs once per cut,
// so the maths is kept flat (no objects made per try).
//
// Pure three.js maths, no DOM: court.ts calls it on each cut.

import * as THREE from 'three';

/** The part of the screen the room shows through, as normalised device
 *  coordinates of the canvas (-1 bottom to 1 top). */
export interface FrameWindow {
  top: number;
  bottom: number;
}

/** The gap the panels leave, in screen pixels (from the top of the page). */
export interface ScreenGap {
  top: number;
  bottom: number;
}

/**
 * Draw a bigger virtual screen and show only its lower part (`lift`, a share
 * of the height) or right part (`shift`, a share of the width), so what the
 * camera looks at rides up or to the left, clear of the panels.
 */
export function virtualScreen(cam: THREE.PerspectiveCamera, w: number, h: number, lift: number, shift: number): void {
  const fw = w * (1 + shift);
  const fh = h * (1 + lift);
  cam.aspect = fw / fh;
  if (lift > 0 || shift > 0) cam.setViewOffset(fw, fh, w * shift, h * lift, w, h);
  else cam.clearViewOffset();
}

/** The gap as a FrameWindow on a canvas at `rect`. A gap too thin to frame
 *  anyone in (a phone on its side with the panels open) counts as the
 *  whole screen: the people show through the panels' glass. */
export function screenWindow(rect: { top: number; height: number }, gap: ScreenGap | null): FrameWindow | undefined {
  if (!gap || rect.height <= 0) return undefined;
  const y = (px: number) => Math.min(1, Math.max(-1, 1 - (2 * (px - rect.top)) / rect.height));
  const win = { top: y(gap.top), bottom: y(gap.bottom) };
  return win.top - win.bottom < 0.3 ? undefined : win;
}

export interface FrameInput {
  /** The camera as the shot designed it: position, aim, lens, aspect and
   *  any view offset already set (it is not changed). */
  camera: THREE.PerspectiveCamera;
  /** Head positions (the head bone, at the top of the neck) of the shot's
   *  subjects: kept whole inside the window. */
  subjects: THREE.Vector3[];
  /** Head positions of everyone else in the room. */
  others: THREE.Vector3[];
  window?: FrameWindow;
}

export interface Framing {
  quaternion: THREE.Quaternion;
  position: THREE.Vector3;
  fov: number;
  /** What it settled on, for tests and the debug view. */
  yaw: number;
  pitch: number;
  scale: number;
  /** metres stepped sideways (camera right) */
  step: number;
  cost: number;
}

/** A head: from the chin to the top of the skull and a little each side,
 *  measured from the head bone. */
const HEAD = { up: 0.22, down: 0.05, side: 0.1, mid: 0.08 };
/** Someone nearer blocks with their head and the shoulders round it. */
const BLOCK = 1.6;
/** A subject: the top of the head (with a little room) down to mid-chest,
 *  shoulder to shoulder (at shoulder height). */
const SUBJECT = { up: 0.26, down: 0.55, side: 0.28, shoulder: -0.2 };
/** How far inside the window's edges a subject stays (device units). */
const MARGIN = 0.05;
/** Nearer than this (metres) is behind the camera. */
const NEAR = 0.05;

// a coarse grid first, then the turns either side of the best of it
const YAWS = [0, -4, 4, -8, 8, -12, 12];
const PITCHES = [0, -4, 4, -8, 8, -11, 11];
const FINE = [-2, 0, 2];
const SCALES = [1, 1.1, 1.2, 1.35, 1.5];
const STEPS = [-0.15, 0.15, -0.3, 0.3, -0.45, 0.45];
/** Never wider than this (vertical, degrees) on the camera as drawn. */
const MAX_FOV = 80;

/** Points kept as flat x, y, z triples: per subject its four box corners
 *  (top, bottom, left shoulder, right shoulder); per other its head's four
 *  sides, then the same grown (for blocking). */
let pts = new Float64Array(0);
/** Each point's place on screen for the try in hand: x, y, and its depth in
 *  front of the camera (at or under NEAR: behind it). */
let scr = new Float64Array(0);

/** The visible part of the lens, in units of tan(fov / 2), from the
 *  camera's view offset (a lift: three.js draws part of a bigger screen). */
interface Lens {
  left: number;
  width: number;
  top: number;
  height: number;
}
function lensOf(camera: THREE.PerspectiveCamera): Lens {
  const v = camera.view;
  let left = -camera.aspect;
  let width = 2 * camera.aspect;
  let top = 1;
  let height = 2;
  if (v?.enabled) {
    left += (v.offsetX * width) / v.fullWidth;
    top -= (v.offsetY * height) / v.fullHeight;
    width *= v.width / v.fullWidth;
    height *= v.height / v.fullHeight;
  }
  return { left, width, top, height };
}

const M = new THREE.Matrix4();
const QY = new THREE.Quaternion();
const QP = new THREE.Quaternion();
const Q = new THREE.Quaternion();
const AXIS_Y = new THREE.Vector3(0, 1, 0);
const AXIS_X = new THREE.Vector3(1, 0, 0);

/** Put the first n points on screen for one try: the camera at (cx, cy, cz)
 *  turned by Q, its lens `tan` (tan of half the vertical field of view). */
function project(n: number, cx: number, cy: number, cz: number, tan: number, lens: Lens): void {
  M.makeRotationFromQuaternion(Q);
  const e = M.elements;
  // world to camera is the rotation's transpose: its columns become rows
  const r0 = e[0]!, r1 = e[1]!, r2 = e[2]!;
  const u0 = e[4]!, u1 = e[5]!, u2 = e[6]!;
  const b0 = e[8]!, b1 = e[9]!, b2 = e[10]!;
  for (let i = 0; i < n; i++) {
    const x = pts[3 * i]! - cx;
    const y = pts[3 * i + 1]! - cy;
    const z = pts[3 * i + 2]! - cz;
    const depth = -(b0 * x + b1 * y + b2 * z);
    const d = depth > NEAR ? depth : NEAR;
    scr[3 * i] = (2 * ((r0 * x + r1 * y + r2 * z) / d / tan - lens.left)) / lens.width - 1;
    scr[3 * i + 1] = (2 * ((u0 * x + u1 * y + u2 * z) / d / tan - (lens.top - lens.height))) / lens.height - 1;
    scr[3 * i + 2] = depth;
  }
}

/** The box round points i to i + 3 on screen as [x0, x1, y0, y1] (into
 *  `out`), or false if any is behind the camera. */
const BOX = [0, 0, 0, 0];
function box(i: number, out: number[]): boolean {
  out[0] = Infinity;
  out[1] = -Infinity;
  out[2] = Infinity;
  out[3] = -Infinity;
  for (let k = i; k < i + 4; k++) {
    if (scr[3 * k + 2]! <= NEAR) return false;
    const x = scr[3 * k]!;
    const y = scr[3 * k + 1]!;
    if (x < out[0]!) out[0] = x;
    if (x > out[1]!) out[1] = x;
    if (y < out[2]!) out[2] = y;
    if (y > out[3]!) out[3] = y;
  }
  return true;
}

/** The cost of the try in hand, and how much of it is a subject's face
 *  blocked by someone nearer. */
function score(subjects: number, others: number, win: FrameWindow): { cost: number; blocked: number } {
  let cost = 0;
  let blocked = 0;
  for (let k = 0; k < 4 * subjects; k++) {
    if (scr[3 * k + 2]! <= NEAR) {
      cost += 5000;
      continue;
    }
    const x = scr[3 * k]!;
    const y = scr[3 * k + 1]!;
    const out = Math.max(0, y - (win.top - MARGIN)) + Math.max(0, win.bottom + MARGIN - y) + Math.max(0, Math.abs(x) - (1 - MARGIN));
    if (out > 0) cost += 1000 + 1000 * out;
  }
  const first = 4 * subjects;
  for (let o = 0; o < others; o++) {
    const at = first + 8 * o;
    if (!box(at, BOX)) {
      // wholly behind the camera is fine; partly is a face cut off
      let behind = 0;
      for (let k = at; k < at + 4; k++) if (scr[3 * k + 2]! <= NEAR) behind++;
      if (behind < 4) cost += 40;
      continue;
    }
    const [x0, x1, y0, y1] = BOX as [number, number, number, number];
    const inside = x0 >= -1 && x1 <= 1 && y0 >= -1 && y1 <= 1;
    const outside = x1 < -1 || x0 > 1 || y1 < -1 || y0 > 1;
    // a face cut by the screen's edge: the bigger it is, the worse
    if (!inside && !outside) cost += 40 * Math.min(1, (y1 - y0) / 0.12);
  }
  // someone nearer over a subject's face: the face runs from the top of the
  // subject's box down to shoulder height, a head wide
  for (let s = 0; s < subjects; s++) {
    const top = 4 * s;
    const depth = scr[3 * top + 2]!;
    if (depth <= NEAR) continue;
    const fx = scr[3 * top]!;
    const fy1 = scr[3 * top + 1]!;
    const fy0 = scr[3 * (top + 2) + 1]!;
    const half = (Math.abs(scr[3 * (top + 3)]! - scr[3 * (top + 2)]!) * HEAD.side) / (2 * SUBJECT.side);
    const area = Math.max(1e-6, 2 * half * (fy1 - fy0));
    for (let o = 0; o < others; o++) {
      const at = first + 8 * o + 4;
      if (!box(at, BOX) || scr[3 * at + 2]! > depth - 0.3) continue; // not nearer
      const w = Math.min(fx + half, BOX[1]!) - Math.max(fx - half, BOX[0]!);
      const h = Math.min(fy1, BOX[3]!) - Math.max(fy0, BOX[2]!);
      if (w > 0 && h > 0) blocked += 400 * Math.min(1, (w * h) / area);
    }
  }
  return { cost: cost + blocked, blocked };
}

/** Lay the input's heads out flat in `pts` (see pts), measured sideways
 *  along the room's floor from the designed camera's right. Returns how
 *  many points there are. */
function lay(input: FrameInput): number {
  const base = input.camera;
  base.updateMatrixWorld(true);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(base.quaternion).setY(0);
  if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
  right.normalize();
  const n = 4 * input.subjects.length + 8 * input.others.length;
  if (pts.length < 3 * n) {
    pts = new Float64Array(3 * n);
    scr = new Float64Array(3 * n);
  }
  let i = 0;
  const put = (h: THREE.Vector3, side: number, up: number) => {
    pts[i++] = h.x + right.x * side;
    pts[i++] = h.y + up;
    pts[i++] = h.z + right.z * side;
  };
  for (const h of input.subjects) {
    put(h, 0, SUBJECT.up);
    put(h, 0, -SUBJECT.down);
    put(h, -SUBJECT.side, SUBJECT.shoulder);
    put(h, SUBJECT.side, SUBJECT.shoulder);
  }
  for (const h of input.others) {
    for (const g of [1, BLOCK]) {
      put(h, 0, HEAD.up * g);
      put(h, 0, -HEAD.down * g);
      put(h, -HEAD.side * g, HEAD.mid);
      put(h, HEAD.side * g, HEAD.mid);
    }
  }
  return n;
}

/** Find the framing for a shot (see the top of the file). */
export function frameShot(input: FrameInput): Framing {
  const base = input.camera;
  const win = input.window ?? { top: 1, bottom: -1 };
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(base.quaternion).setY(0);
  if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
  right.normalize();
  const n = lay(input);
  const lens = lensOf(base);
  const tanBase = Math.tan(THREE.MathUtils.degToRad(base.fov) / 2);
  let best: Framing | null = null;
  let bestBlocked = 0;
  const tryOne = (step: number, scale: number, yaw: number, pitch: number): void => {
    const fov = THREE.MathUtils.radToDeg(2 * Math.atan(tanBase * scale));
    if (scale > 1 && fov > MAX_FOV) return;
    const steer = 2 * (Math.abs(yaw) + Math.abs(pitch)) + 60 * (scale - 1) + 100 * Math.abs(step);
    if (best && steer >= best.cost) return;
    // turn about the room's up (so the horizon never tilts), then tip
    // about the camera's own sideways axis
    QY.setFromAxisAngle(AXIS_Y, THREE.MathUtils.degToRad(yaw));
    QP.setFromAxisAngle(AXIS_X, THREE.MathUtils.degToRad(pitch));
    Q.copy(QY).multiply(base.quaternion).multiply(QP);
    const cx = base.position.x + right.x * step;
    const cz = base.position.z + right.z * step;
    project(n, cx, base.position.y, cz, tanBase * scale, lens);
    const s = score(input.subjects.length, input.others.length, win);
    const cost = steer + s.cost;
    if (best && cost >= best.cost) return;
    best = { quaternion: Q.clone(), position: new THREE.Vector3(cx, base.position.y, cz), fov, yaw, pitch, scale, step, cost };
    bestBlocked = s.blocked;
  };
  const search = (step: number): void => {
    for (const scale of SCALES) for (const pitch of PITCHES) for (const yaw of YAWS) tryOne(step, scale, yaw, pitch);
  };
  search(0);
  // step sideways only when a face is still blocked: turning can't unblock it
  if (bestBlocked > 0) for (const step of STEPS) search(step);
  // then the turns either side of the best
  const coarse = best!;
  for (const dp of FINE) for (const dy of FINE) if (dp || dy) tryOne(coarse.step, coarse.scale, coarse.yaw + dy, coarse.pitch + dp);
  return best!;
}

// ---------------------------------------------------------------------------
// The slow drift (Kelbo, 8 Dec 2026: "pan around a bit to give the courtroom
// more vibe and seem bigger").
//
// While a shot holds, the camera arcs slowly round a point: the speaker's
// head on a close shot (so they stay put on screen while the room behind
// them slides past, which is what makes a set feel deep), or the middle of
// the room on a wide one, where it also pushes in a little. It moves one
// way, quickest at the cut, and eases to a stop; the next cut goes the other
// way. It only goes where the framing rules still hold at the far end and
// halfway: the subject whole in the gap, no face newly cut by the edge or
// covered by someone nearer, and the camera never through anyone's head
// (court.ts also keeps it off the walls).

/** How long after a cut the picture still counts as moving (seconds); then the drift is slow enough for a quiet room's fewer frames (room.ts FramePace). */
export const SETTLE_SECS = 1.5;

/** How a shot drifts: an arc of `angle` radians (about the room's up,
 *  positive turns the camera to its left) round `pivot`, and a push in that
 *  narrows the lens by `push` (a share of tan(fov / 2)), both reached at
 *  the end of the drift. */
export interface Drift {
  pivot: THREE.Vector3;
  angle: number;
  push: number;
}

export interface DriftInput extends FrameInput {
  /** The framed pose the drift starts from (frameShot's answer). */
  pose: { quaternion: THREE.Quaternion; position: THREE.Vector3; fov: number };
  pivot: THREE.Vector3;
  /** How far the camera travels sideways at most (metres along the arc). */
  travel: number;
  push: number;
  /** Which way to try first: 1 arcs to the camera's left, -1 to its right. */
  prefer: 1 | -1;
  /** Whether the camera may move in a straight line between two points (no wall in the way). */
  clear?: (from: THREE.Vector3, to: THREE.Vector3) => boolean;
}

/** The camera's pose part way (`s`, 0 to 1) through a drift, written into
 *  `pos` and `quat` (from the start pose); returns the lens. */
export function driftPose(
  drift: Drift,
  s: number,
  start: { quaternion: THREE.Quaternion; position: THREE.Vector3; fov: number },
  pos: THREE.Vector3,
  quat: THREE.Quaternion,
): number {
  const a = drift.angle * s;
  const c = Math.cos(a);
  const sn = Math.sin(a);
  const dx = start.position.x - drift.pivot.x;
  const dz = start.position.z - drift.pivot.z;
  pos.set(drift.pivot.x + c * dx + sn * dz, start.position.y, drift.pivot.z - sn * dx + c * dz);
  QY.setFromAxisAngle(AXIS_Y, a);
  quat.copy(QY).multiply(start.quaternion);
  const tan = Math.tan(THREE.MathUtils.degToRad(start.fov) / 2) * (1 - drift.push * s);
  return THREE.MathUtils.radToDeg(2 * Math.atan(tan));
}

/** A head nearer the camera's path than this (metres, across the floor) is
 *  one the camera would pass through. */
const HEAD_ROOM = 0.45;

/** Plan the drift for a framed shot, or null if it can't move anywhere
 *  without breaking the framing rules. */
export function planDrift(input: DriftInput): Drift | null {
  const win = input.window ?? { top: 1, bottom: -1 };
  const n = lay(input);
  const lens = lensOf(input.camera);
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const costAt = (drift: Drift, s: number): number => {
    const fov = driftPose(drift, s, input.pose, pos, quat);
    Q.copy(quat);
    project(n, pos.x, pos.y, pos.z, Math.tan(THREE.MathUtils.degToRad(fov) / 2), lens);
    return score(input.subjects.length, input.others.length, win).cost;
  };
  const start: Drift = { pivot: input.pivot, angle: 0, push: 0 };
  const before = costAt(start, 0);
  const reach = Math.hypot(input.pose.position.x - input.pivot.x, input.pose.position.z - input.pivot.z);
  if (reach < 0.5) return null;
  const heads = [...input.subjects, ...input.others];
  const roomy = (p: THREE.Vector3) => heads.every((h) => Math.hypot(h.x - p.x, h.z - p.z) >= HEAD_ROOM);
  const mid = new THREE.Vector3();
  for (const share of [1, 0.6, 0.35]) {
    for (const dir of [input.prefer, -input.prefer]) {
      const drift: Drift = { pivot: input.pivot, angle: (dir * input.travel * share) / reach, push: input.push * share };
      // the far end and halfway: no worse than where it starts
      if (costAt(drift, 1) > before + 1 || costAt(drift, 0.5) > before + 1) continue;
      driftPose(drift, 0.5, input.pose, mid, quat);
      driftPose(drift, 1, input.pose, pos, quat);
      if (!roomy(mid) || !roomy(pos)) continue;
      if (input.clear && (!input.clear(input.pose.position, mid) || !input.clear(mid, pos))) continue;
      return drift;
    }
  }
  return null;
}
