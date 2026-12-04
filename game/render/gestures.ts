// Hand gestures while someone talks, in time with what they say.
//
// planGestures reads a line and its word timings (recorded, or guessed at
// the mouth's pace) and plans a few gestures, the way people move their
// hands when they speak: one per phrase at most, timed so the hand arrives
// on the word that matters, and some phrases with none at all.
//   - "open": both hands open out, palms up (explaining, listing);
//   - "offer": one hand held out, palm up, towards the listener (a
//     question, "you", "this", "that");
//   - "cut": one hand sweeps out flat, palm down ("no", "never", "didn't");
//   - "self": one hand to the chest ("I", "me", "my" at the start of a phrase);
//   - "beat": a small down-stroke of the hand on a long, stressed word.
// The plan is the same every time a line is said (seeded by its text).
//
// Hands lays a plan over the body's clip each frame, turning the arm bones
// in world space so it works on both skeletons (Rocketbox's "Bip01 L
// UpperArm" and MakeHuman's "upperarm_l"). Standing speakers already move
// their arms in the talk clip, so their gestures are smaller; seated ones
// (the judge, the justices, a seated witness) get the full size, since the
// seated clip only breathes.
//
// planGestures is pure and tested (tests/gestures.test.ts); Hands needs
// three.js but no DOM. Person (person.ts) owns one per person.

import * as THREE from 'three';
import type { WordTiming } from './visemes.ts';

export type GestureKind = 'open' | 'offer' | 'cut' | 'self' | 'beat';

export interface Gesture {
  kind: GestureKind;
  hand: 'left' | 'right' | 'both';
  /** seconds into the line: the hand starts moving, lands, and is back */
  start: number;
  stroke: number;
  end: number;
  /** 0.8 to 1.2: how big this one is */
  size: number;
}

const NEGATIVE = /^(no|not|never|nothing|nobody|none|neither|nor|didn't|don't|doesn't|wasn't|weren't|isn't|aren't|can't|couldn't|won't|wouldn't|hadn't|haven't|hasn't|shouldn't)$/;
const POINTING = /^(this|that|these|those|here|there|exhibit|you|your|yours|yourself)$/;
const SELF = /^(i|i'm|i've|i'd|me|my|myself|we|our|us)$/;

/** A word as it's said: lower case, no punctuation round it, curly
 *  apostrophes made straight. */
function bare(word: string): string {
  return word.toLowerCase().replace(/’/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, '');
}

/** A small seeded random number source, so a line always moves the same way. */
function seeded(text: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The phrases of a line: runs of words broken at punctuation or a pause. */
function phrases(words: WordTiming[]): WordTiming[][] {
  const out: WordTiming[][] = [];
  let cur: WordTiming[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (!next || /[,.;:!?]$/.test(w.word) || next.start - w.end > 0.25) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
}

/** Plan the gestures for a line (see the top of the file). */
export function planGestures(text: string, words: WordTiming[]): Gesture[] {
  const rand = seeded(text);
  const main: 'left' | 'right' = rand() < 0.8 ? 'right' : 'left';
  const other = main === 'right' ? 'left' : 'right';
  const out: Gesture[] = [];
  let free = 0; // when the hands are back and can start again
  for (const ph of phrases(words)) {
    const first = ph[0]!;
    const last = ph[ph.length - 1]!;
    if (ph.length < 2 || last.end - first.start < 0.5) continue;
    // about one phrase in four goes by without a gesture
    if (rand() < 0.25) continue;
    const said = ph.map((w) => bare(w.word));
    const question = /\?$/.test(last.word);
    let kind: GestureKind;
    let at = ph.findIndex((_, i) => NEGATIVE.test(said[i]!));
    if (at >= 0) kind = 'cut';
    else if ((at = said.findIndex((w) => POINTING.test(w))) >= 0) kind = 'offer';
    else if (SELF.test(said[0]!) && rand() < 0.6) {
      kind = 'self';
      at = 0;
    } else if (question) {
      kind = 'offer';
      at = Math.max(0, said.findIndex((w) => w.length >= 5));
    } else if (rand() < 0.55) {
      kind = 'open';
      at = Math.max(0, said.findIndex((w) => w.length >= 5));
    } else {
      // beats on the long words, not too close together
      let lastBeat = -Infinity;
      ph.forEach((w, i) => {
        if (said[i]!.length < 6 || w.start - lastBeat < 0.6 || w.start - 0.2 < free) return;
        lastBeat = w.start;
        out.push({ kind: 'beat', hand: main, start: w.start - 0.2, stroke: w.start, end: w.start + 0.35, size: 0.8 + rand() * 0.4 });
        free = w.start + 0.35;
      });
      continue;
    }
    const stroke = ph[at]!.start;
    const start = Math.max(free + 0.05, stroke - 0.4);
    if (stroke - start < 0.15) continue;
    const end = Math.min(last.end + 0.4, stroke + 1.8);
    const hand = kind === 'open' ? 'both' : rand() < 0.85 ? main : other;
    out.push({ kind, hand, start, stroke, end: Math.max(end, stroke + 0.6), size: 0.8 + rand() * 0.4 });
    free = out[out.length - 1]!.end;
  }
  return out;
}

/** How far into a gesture the hand is: 0 at rest, 1 there. It rises to the
 *  stroke, holds, and falls back over the last 0.45 s; a beat is a quick
 *  pulse that peaks on its word. */
export function envelope(g: Gesture, t: number): number {
  if (t <= g.start || t >= g.end) return 0;
  const ease = (x: number) => x * x * (3 - 2 * x);
  if (g.kind === 'beat') return t < g.stroke ? ease((t - g.start) / (g.stroke - g.start)) : ease(1 - (t - g.stroke) / (g.end - g.stroke));
  const rise = ease(Math.min(1, (t - g.start) / Math.max(0.05, g.stroke - g.start)));
  const fall = ease(Math.min(1, (g.end - t) / 0.45));
  return Math.min(rise, fall);
}

/** One arm's pose on top of the clip, as amounts (about 0 to 1):
 *  lift raises the hand (elbow bends, shoulder comes forward), out swings
 *  it away from the body (negative: across it), palm turns the palm up
 *  (negative: down). */
interface ArmPose {
  lift: number;
  out: number;
  palm: number;
}
const POSES: Record<GestureKind, ArmPose> = {
  open: { lift: 0.7, out: 0.3, palm: 0.9 },
  offer: { lift: 0.85, out: 0.15, palm: 1 },
  cut: { lift: 0.6, out: 0.1, palm: -0.3 },
  self: { lift: 0.8, out: -0.9, palm: 0.9 },
  beat: { lift: 0.35, out: 0.05, palm: 0.3 },
};

interface Arm {
  upper: THREE.Object3D;
  fore: THREE.Object3D;
  hand: THREE.Object3D;
  /** +1 for the left arm, -1 for the right: outward is the body's left or right */
  side: number;
}

const V1 = new THREE.Vector3();
const V2 = new THREE.Vector3();
const FWD = new THREE.Vector3();
const RIGHT = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);
const Q1 = new THREE.Quaternion();
const Q2 = new THREE.Quaternion();
const Q3 = new THREE.Quaternion();

/** Turn a bone about a world axis, keeping its children with it. */
function turn(bone: THREE.Object3D, axis: THREE.Vector3, angle: number): void {
  if (!angle) return;
  bone.getWorldQuaternion(Q2);
  Q1.setFromAxisAngle(axis, angle).multiply(Q2);
  if (bone.parent) bone.parent.getWorldQuaternion(Q3);
  else Q3.identity();
  bone.quaternion.copy(Q3.invert().multiply(Q1));
  bone.updateMatrixWorld(true);
}

/** A person's arms, and the gestures of the line they're saying. */
export class Hands {
  private arms: Arm[] = [];
  private plan: Gesture[] = [];
  /** Whether last frame gave the arms a pose (so this one must take it off). */
  private moved = false;
  /** The clip's own pose of each arm bone this frame, and the pose we gave it
   *  (three.js only writes a bone when the clip changes it, so a bone the
   *  clip holds still would otherwise keep last frame's gesture). */
  private kept = new Map<THREE.Object3D, { base: THREE.Quaternion; given: THREE.Quaternion }>();

  constructor(root: THREE.Object3D) {
    const find = (re: RegExp) => {
      let hit: THREE.Object3D | null = null;
      root.traverse((o) => {
        if (!hit && (o as THREE.Bone).isBone && re.test(o.name)) hit = o;
      });
      return hit as THREE.Object3D | null;
    };
    for (const [side, l, b] of [
      [1, 'L', 'l'],
      [-1, 'R', 'r'],
    ] as const) {
      const upper = find(new RegExp(`^(Bip01_${l}_UpperArm|upperarm_${b})$`));
      const fore = find(new RegExp(`^(Bip01_${l}_Forearm|lowerarm_${b})$`));
      const hand = find(new RegExp(`^(Bip01_${l}_Hand|hand_${b})$`));
      if (upper && fore && hand) this.arms.push({ upper, fore, hand, side });
    }
  }

  /** Whether this body has arms we can move. */
  get ready(): boolean {
    return this.arms.length === 2;
  }

  /** Start a line's gestures (planGestures). */
  play(plan: Gesture[]): void {
    this.plan = plan;
  }

  stop(): void {
    this.plan = [];
  }

  /** Lay the gestures over this frame's pose. `t` is seconds into the line
   *  (the voice's own clock when it's recorded); `size` scales every
   *  gesture (smaller over the standing talk clip). Seated, the shoulder
   *  brings the arm further forward, so the hands rise from the lap to
   *  chest height, over the bench or the desk. Returns how much to nod the
   *  head (a beat's emphasis), 0 to 1. */
  apply(body: THREE.Object3D, t: number, size: number, seated = false): number {
    if (!this.plan.length && !this.moved) return 0;
    this.moved = this.plan.length > 0;
    // put back the clip's pose where the clip left a bone alone
    for (const arm of this.arms)
      for (const bone of [arm.upper, arm.fore, arm.hand]) {
        const k = this.kept.get(bone);
        if (k && bone.quaternion.equals(k.given)) bone.quaternion.copy(k.base);
      }
    let nod = 0;
    const pose = { left: { lift: 0, out: 0, palm: 0 }, right: { lift: 0, out: 0, palm: 0 } };
    for (const g of this.plan) {
      const w = envelope(g, t) * g.size * size;
      if (w <= 0) continue;
      const p = POSES[g.kind];
      // a cut sweeps outwards through its stroke
      const sweep = g.kind === 'cut' ? Math.min(1, Math.max(-0.4, (t - g.stroke) / 0.35)) * 0.5 : 0;
      for (const side of g.hand === 'both' ? (['left', 'right'] as const) : [g.hand]) {
        pose[side].lift += p.lift * w;
        pose[side].out += (p.out + sweep) * w;
        pose[side].palm += p.palm * w;
      }
      if (g.kind === 'beat') nod = Math.max(nod, w * 0.7);
    }
    FWD.set(0, 0, 1).applyQuaternion(body.quaternion).setY(0).normalize();
    // the body's own right (a model faces +z, so its left is +x)
    RIGHT.crossVectors(FWD, UP).normalize();
    for (const arm of this.arms) {
      const p = arm.side > 0 ? pose.left : pose.right;
      for (const bone of [arm.upper, arm.fore, arm.hand]) {
        const k = this.kept.get(bone);
        if (k) k.base.copy(bone.quaternion);
        else this.kept.set(bone, { base: bone.quaternion.clone(), given: new THREE.Quaternion(NaN) });
      }
      if (p.lift || p.out || p.palm) {
        // shoulder: forward a little, and the elbow out
        turn(arm.upper, RIGHT, (seated ? 0.85 : 0.3) * p.lift);
        turn(arm.upper, FWD, arm.side * 0.22 * Math.max(0, p.out));
        // elbow: bend to raise the hand, then swing it out (or in)
        turn(arm.fore, RIGHT, (seated ? 1.2 : 0.95) * p.lift);
        turn(arm.fore, UP, arm.side * 0.55 * p.out);
        // wrist: turn the palm about the forearm
        arm.fore.getWorldPosition(V1);
        arm.hand.getWorldPosition(V2);
        if (V2.distanceToSquared(V1) > 1e-6) turn(arm.hand, V2.sub(V1).normalize(), -arm.side * 1.6 * p.palm);
      }
      for (const bone of [arm.upper, arm.fore, arm.hand]) this.kept.get(bone)!.given.copy(bone.quaternion);
    }
    return nod;
  }
}
