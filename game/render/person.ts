// One person in a 3D scene: a packed Rocketbox character (people/<id>.glb
// and its manifest, built by art/people/build.py and tools/pack.mjs) with
// motion capture clips, lip-sync, blinks, an expression, and eyes and head
// that turn towards whoever they're looking at.
//
// Used by the courtroom (court.ts). Everything here runs per frame from
// update(); nothing touches the rules engine.

import * as THREE from 'three';
import type { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { visemeTrack, wordTimes, type VisemeKey, type WordTiming } from './visemes.ts';
import { Hands, planGestures } from './gestures.ts';
import type { Emotion } from '../rules/types.ts';
import { retry } from '../net.ts';
import { lighterFiles, voiceVolume } from '../settings.ts';
import { stopLine, watchVoice } from '../sound/engine.ts';
import { ON_ITCH } from '../ui/on-itch.ts';

export interface PersonManifest {
  glb: string;
  /** The same person with half-size textures, for phones (tools/pack-lib.mjs). */
  small?: string;
  morphs: string[];
  clips: string[];
  /** The gown's mesh, for people who appear in a robed court (build.py add_robe). */
  robe?: string;
  /** A pool body's clothes and hair mask (art/people/looks.py). */
  looks?: LooksManifest;
  /** A MakeHuman pool body's identity shapes (art/people/makehuman.py
   *  IDENTITY): face shapes mixed per character so each has their own face. */
  identity?: string[];
  /** How far each identity shape may go: [low, high], low below 0. */
  identityRange?: [number, number][];
  bones: { head: string; neck: string; leftEye: string; rightEye: string; spine?: string };
}

export interface LooksManifest {
  /** A Rocketbox pool body: <id>_looks.png, the body texture's mask on the
   *  left half, the head's on the right; red = top, green = bottom, blue = hair */
  mask?: string;
  /** material names: body, head and (if the hair can change) the hair cards */
  materials?: { body: string; head: string; hair?: string };
  /** A MakeHuman pool body (art/people/makehuman.py): every garment is its
   *  own material, so each region is a list of whole materials, no mask */
  parts?: { top?: string[]; bottom?: string[]; hair?: string[]; brows?: string[]; beard?: string[] };
  /** each region's average linear brightness in the original texture; a
   *  region that's missing can't change colour */
  lum: { top?: number; collar?: number; bottom?: number; hair?: number; backHair?: number; hairCards?: number; brows?: number; beard?: number };
  /** A player look (makehuman.py player_looks): the player can change its
   *  hair colour and skin tone and take its beard off (dressPlayer). */
  player?: PlayerLooks;
}

export interface PlayerLooks {
  /** <id>_scalp.png over the skin texture: red where hair covers the skin,
   *  green where the beard does; the game paints those in their colour */
  scalp: string;
  /** the skin texture's average colour, linear RGB, bare skin only */
  skin: [number, number, number];
  /** the hair and beard colours it was built with */
  hair: string;
  beard?: string;
  /** it has a beard, but goes without one unless the player turns it on */
  beardOff?: boolean;
}

/** A character's clothes and hair, as #rrggbb (art/people/casting.json).
 *  A player look also takes a skin tone and whether the beard shows. */
export interface Look {
  top?: string;
  bottom?: string;
  hair?: string;
  skin?: string;
  beard?: boolean;
  /** Who the body is playing (their cast id): seeds the mix of the body's
   *  identity shapes, so the same character always has the same face and
   *  everyone else on that body has another (`identityWeights`). */
  face?: string;
}

/**
 * A character's own face on a shared pool body: a weight from -1 to 1 for
 * each of the body's identity shapes, drawn from their cast id. Most land
 * near the middle and a few go further, as faces do. The same id always
 * gives the same face.
 */
export function identityWeights(seed: string, count: number): number[] {
  // FNV-1a for the seed, then mulberry32 for the draws: small and fixed, so a
  // face never changes between builds. (The rules engine has its own streams;
  // this is only how a face looks.)
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 0x01000193);
  let a = h >>> 0;
  const next = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    // the sum of two draws leans to the middle (a triangle from -1 to 1)
    out.push(Math.round((next() + next() - 1) * 1000) / 1000);
  }
  return out;
}

/** A character's weights for a body's identity shapes: each draw from -1 to 1
 *  (`identityWeights`) stretched to that shape's range, so a draw of -1 on a
 *  shape whose range is [-0.5, 1] gives -0.5. */
export function identityMix(seed: string, ranges: ([number, number] | undefined)[]): number[] {
  return identityWeights(seed, ranges.length).map((x, i) => {
    const [lo, hi] = ranges[i] ?? [-1, 1];
    return x < 0 ? -x * lo : x * hi;
  });
}

/** How high a seated person's hip joint is above the floor, at most. */
const SEATED_HIPS = 0.62;
/** How far in front of the chair's centre a seated person's toes may reach. */
const FEET_REACH = 0.42;
/**
 * A seated person's back, hair and elbows stay this far (metres) in front
 * of the chair's backrest (a mark's `back`), and are moved forward at most
 * BACK_SHIFT to manage it. Long hair and the backs of MakeHuman bodies went
 * through the gallery pews' backrests (Kelbo, 8 Dec 2026).
 */
const BACK_CLEAR = 0.025;
const BACK_SHIFT = 0.16;
/** Every how-many vertices are looked at to find how far back someone reaches. */
const BACK_STRIDE = 5;

const VISEME_MORPHS: Record<VisemeKey, string> = {
  sil: 'AA_VI_00_Sil', PP: 'AA_VI_01_PP', FF: 'AA_VI_02_FF', TH: 'AA_VI_03_TH', DD: 'AA_VI_04_DD',
  kk: 'AA_VI_05_KK', CH: 'AA_VI_06_CH', SS: 'AA_VI_07_SS', nn: 'AA_VI_08_nn', RR: 'AA_VI_09_RR',
  aa: 'AA_VI_10_aa', E: 'AA_VI_11_E', I: 'AA_VI_12_I', O: 'AA_VI_13_O', U: 'AA_VI_14_U',
};

/** The six expressions (docs/HANDOFF.md section 7) as face-shape weights.
 *  Kept light: these sit under the lip-sync and must never fight it. */
const EXPRESSIONS: Record<Emotion, Record<string, number>> = {
  neutral: {},
  stern: { AK_01_BrowDownLeft: 0.45, AK_02_BrowDownRight: 0.45, AK_36_MouthPressLeft: 0.25, AK_37_MouthPressRight: 0.25 },
  worried: { AK_03_BrowInnerUp: 0.6, AK_30_MouthFrownLeft: 0.2, AK_31_MouthFrownRight: 0.2 },
  smug: { AK_44_MouthSmileLeft: 0.4, AK_45_MouthSmileRight: 0.15, AK_19_EyeSquintLeft: 0.25, AK_20_EyeSquintRight: 0.25 },
  angry: { AK_01_BrowDownLeft: 0.75, AK_02_BrowDownRight: 0.75, AK_19_EyeSquintLeft: 0.3, AK_20_EyeSquintRight: 0.3, AK_36_MouthPressLeft: 0.3, AK_37_MouthPressRight: 0.3 },
  upset: { AK_03_BrowInnerUp: 0.75, AK_30_MouthFrownLeft: 0.45, AK_31_MouthFrownRight: 0.45, AK_21_EyeWideLeft: 0.15, AK_22_EyeWideRight: 0.15 },
};

/** glTF node names replace spaces and dots; match three's sanitising. */
function boneNode(name: string): string {
  return THREE.PropertyBinding.sanitizeNodeName(name);
}

/** How long a recorded line may take to start before the person says it without sound, in ms. */
const VOICE_WAIT_MS = 4000;

export class Person {
  readonly id: string;
  readonly body: THREE.Object3D;
  private face: THREE.Mesh | null = null;
  /** The person's other meshes with face shapes (lashes, brows, teeth and
   *  hair on a MakeHuman person; a Rocketbox person's lashes), each with
   *  where its shapes sit in the face's list. They copy the face's weights. */
  private followers: Follower[] = [];
  private morph = new Map<string, number>();
  /** This character's identity shapes: [morph index, weight] (`identityWeights`). */
  private identity: [number, number][] = [];
  private bones: { head: THREE.Object3D | null; leftEye: THREE.Object3D | null; rightEye: THREE.Object3D | null };
  private mixer: THREE.AnimationMixer;
  private actions: Record<string, THREE.AnimationAction> = {};
  private current: THREE.AnimationAction | undefined;
  private speech: ReturnType<typeof visemeTrack> | null = null;
  private speechStart = 0;
  private voice: HTMLAudioElement | null = null;
  private expression: Record<string, number> = {};
  private shown: Record<string, number> = {};
  private nextBlink = 1 + Math.random() * 3;
  private blinkStart = -1;
  private clock = 0;
  private seated = false;
  /** Where to look: a point in the world, or null to look ahead. The head
   *  and eyes follow it smoothly (see steerGaze), not in one jump. */
  lookAt: THREE.Vector3 | null = null;
  /** Where the eyes and the head point now. The eyes catch up with lookAt
   *  in a tenth of a second, the head over about half a second, as people
   *  do: the eyes lead and the head follows. */
  private eyeGaze = new THREE.Vector3();
  private headGaze = new THREE.Vector3();
  /** 0 = looking straight ahead, 1 = fully on the target. */
  private gazeWeight = 0;
  /** lookAt as it was last frame, to notice when it jumps to someone else. */
  private lastLook = new THREE.Vector3();
  /** A short pause before following a new target, different every time,
   *  so a room of people never turns in step. */
  private gazeHold = 0;
  /** How far the head turns towards what the eyes look at: a share of the
   *  angle, up to a limit (radians). Someone at a desk looks down at their
   *  work with more of the head than a juror glances. */
  headTurn = { share: 0.5, limit: 0.45 };
  /** How far this person leans forward from the upper back (radians; below 0
   *  leans back), eased there: how someone sits, where react() is a moment. */
  lean = 0;
  private leaning = 0;
  /** Hold the head up this much more than the clip does (radians), for a talk
   *  up close: the seated clip looks a little down, as people do in court. */
  chin = 0;
  /** How quickly this person's head turns (some are brisker than others). */
  private headRate = 2.5 + Math.random() * 2.5;
  /** The eyes' small flicks around the face they're looking at. */
  private flick = new THREE.Vector3();
  private nextFlick = Math.random() * 2;
  /** Called once when a line finishes (sound and mouth). */
  onDone: (() => void) | null = null;
  /** A juror's visible reaction (see react()), and when it started. */
  private reaction: { cue: Reaction; start: number; side: number } | null = null;
  private spine: THREE.Object3D | null = null;
  /** The gown, collar and tabs: hidden unless the court is a robed one. */
  private robe: THREE.Object3D | null = null;
  /** A pool body's clothes mask, when dressed as a character. */
  private mask: THREE.Texture | null = null;
  /** The arms, for hand gestures in time with a line (gestures.ts). */
  private hands: Hands | null = null;
  /** How far into the line the voice (or the guessed timing) is, seconds. */
  private speechAt = -1;

  private constructor(id: string, gltf: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, manifest: PersonManifest) {
    this.id = id;
    this.body = gltf.scene;
    const shaped: THREE.Mesh[] = [];
    this.body.traverse((o) => {
      const mesh = o as THREE.SkinnedMesh;
      if (!mesh.isMesh) return;
      mesh.frustumCulled = false;
      if (mesh.morphTargetDictionary && Object.keys(mesh.morphTargetDictionary).length) shaped.push(mesh);
      const m = mesh.material as THREE.MeshStandardMaterial;
      const kind = (m.userData as { kind?: string }).kind;
      if (kind === 'cutout') {
        // Hair cards and lashes: alpha-tested so they sort correctly.
        m.transparent = false;
        m.alphaTest = 0.4;
        m.alphaToCoverage = true;
        m.side = THREE.DoubleSide;
        m.depthWrite = true;
      }
      if (kind === 'robe') {
        // Keep the roughness built in (wool, and glossier silk facings);
        // both sides, so the inside of a sleeve is never a hole.
        m.side = THREE.DoubleSide;
      } else m.roughness = kind === 'skin' ? 0.55 : 0.75;
      m.metalness = 0;
    });
    if (manifest.robe) {
      this.robe = this.body.getObjectByName(boneNode(manifest.robe)) ?? null;
      if (this.robe) this.robe.visible = false;
    }
    ({ face: this.face, followers: this.followers } = faceMeshes(shaped));
    const dict = (this.face?.morphTargetDictionary ?? {}) as Record<string, number>;
    for (const [k, v] of Object.entries(dict)) this.morph.set(k, v);
    this.bones = {
      head: this.body.getObjectByName(boneNode(manifest.bones.head)) ?? null,
      leftEye: this.body.getObjectByName(boneNode(manifest.bones.leftEye)) ?? null,
      rightEye: this.body.getObjectByName(boneNode(manifest.bones.rightEye)) ?? null,
    };
    // The upper spine, for leaning in (Rocketbox's Biped name unless the
    // manifest names another).
    this.spine = this.body.getObjectByName(boneNode(manifest.bones.spine ?? 'Bip01 Spine2')) ?? null;
    const hands = new Hands(this.body);
    this.hands = hands.ready ? hands : null;
    this.mixer = new THREE.AnimationMixer(this.body);
    for (const name of manifest.clips) {
      const c = gltf.animations.find((a) => a.name === name);
      if (c) this.actions[name] = this.mixer.clipAction(c);
    }
    this.current = this.actions.listen ?? this.actions.idle;
    // Start each person at a different point in the clip so a room of
    // people never breathes in step.
    if (this.current) {
      this.current.play();
      this.current.time = Math.random() * this.current.getClip().duration;
    }
  }

  /** Load a person. A pool body (one with a looks mask) can be dressed as a
   *  particular character: their top, bottom and hair colours. A player
   *  look is always dressed (its scalp is painted in the game), in the
   *  player's own hair colour, skin tone and beard if given. */
  static async load(loader: GLTFLoader, dir: string, id: string, look?: Look): Promise<Person> {
    const manifest = await retry(() => readManifest(dir, id));
    // Phones take the copy with half-size textures. A player look has none
    // (tools/pack-lib.mjs hasSmall): the look picker shows it up close.
    const file = (lighterFiles() && manifest.small) || manifest.glb;
    const gltf = await retry(() => loader.loadAsync(`${dir}people/${file}`));
    const person = new Person(id, gltf, manifest);
    if (manifest.looks && (look || manifest.looks.player)) person.mask = await dressPerson(person.body, dir, manifest.looks, look ?? {});
    if (look?.face && manifest.identity?.length) person.setFace(look.face, manifest.identity, manifest.identityRange);
    return person;
  }

  /** Give a pool body this character's own face: their mix of its identity shapes. */
  setFace(seed: string, names: string[], ranges: [number, number][] = []): void {
    const weights = identityMix(seed, names.map((_, i) => ranges[i]));
    this.identity = names.flatMap((n, i) => {
      const at = this.morph.get(n);
      return at === undefined ? [] : [[at, weights[i] ?? 0] as [number, number]];
    });
    // a still view (no update yet) shows the face too
    const inf = this.face?.morphTargetInfluences;
    if (inf) {
      for (const [at, w] of this.identity) inf[at] = w;
      follow(inf, this.followers);
    }
  }

  /** Stand (or sit) at a spot, facing a point (three.js coordinates).
   *  Seated people use the seated clip for everything they do. `back`: how
   *  far behind a seated mark the chair's backrest starts (metres), if the
   *  room file says; they are kept in front of it. */
  place(feet: THREE.Vector3Tuple, face: THREE.Vector3Tuple, seated = false, back?: number): void {
    this.body.position.set(...feet);
    this.body.lookAt(face[0], feet[1], face[2]);
    this.seated = seated && 'sit' in this.actions;
    this.fadeTo(this.seated ? 'sit' : 'listen', 0);
    if (this.seated) {
      // pose them once (a still view shows them seated), then fit the chair
      this.update(0.01);
      this.settleInChair(feet, face);
      if (back !== undefined) this.clearBackrest(feet, face, back);
    }
  }

  /**
   * Keep a seated person out of the backrest behind them: find how far
   * behind the chair's centre their body, hair and arms reach in the seated
   * pose (every few vertices, as posed), and if that is into the backrest,
   * sit them further forward on the seat.
   */
  private clearBackrest(mark: THREE.Vector3Tuple, face: THREE.Vector3Tuple, back: number): void {
    this.body.updateMatrixWorld(true);
    const behind = new THREE.Vector3(mark[0] - face[0], 0, mark[2] - face[2]).normalize();
    const origin = new THREE.Vector3(...mark);
    const v = new THREE.Vector3();
    let reach = -Infinity;
    this.body.traverseVisible((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const count = mesh.geometry.getAttribute('position')?.count ?? 0;
      for (let i = 0; i < count; i += BACK_STRIDE) {
        // posed by the skeleton (and face shapes) as drawn
        mesh.getVertexPosition(i, v);
        v.applyMatrix4(mesh.matrixWorld).sub(origin);
        reach = Math.max(reach, v.dot(behind));
      }
    });
    const over = reach - (back - BACK_CLEAR);
    if (Number.isFinite(over) && over > 0) this.body.position.addScaledVector(behind, -Math.min(over, BACK_SHIFT));
  }

  /**
   * The seated clip was made for one body; on a taller or shorter one the
   * hips end up in front of the chair and the feet off the floor. Lower the
   * person until their feet rest on the floor, then slide them back until
   * their hips are over the chair (a seated mark is the chair's centre, at
   * floor height).
   */
  private settleInChair(mark: THREE.Vector3Tuple, face: THREE.Vector3Tuple): void {
    this.body.updateMatrixWorld(true);
    let pelvis: THREE.Object3D | null = null;
    let lowest = Infinity;
    const toes: THREE.Object3D[] = [];
    const at = new THREE.Vector3();
    this.body.traverse((o) => {
      if (!(o as THREE.Bone).isBone) return;
      if (/^(pelvis|Bip01[ _]Pelvis)$/i.test(o.name)) pelvis = o;
      if (/foot|ball|toe/i.test(o.name)) lowest = Math.min(lowest, o.getWorldPosition(at).y);
      if (/ball|toe/i.test(o.name)) toes.push(o);
    });
    // an ankle sits about 8 cm off the floor
    const floor = mark[1];
    if (Number.isFinite(lowest) && lowest > floor + 0.09) this.body.position.y -= lowest - floor - 0.08;
    if (pelvis) {
      this.body.updateMatrixWorld(true);
      const hips = (pelvis as THREE.Object3D).getWorldPosition(at);
      this.body.position.x += mark[0] - hips.x;
      this.body.position.z += mark[2] - hips.z;
      // Rocketbox's clip sits as if on a high stool (hips 82 cm up): on an
      // ordinary chair (seat about 48 cm) that looks half standing. Bring
      // the hips down to the seat; the feet go a little through the floor,
      // where a desk, a jury box front or the row in front hides them.
      if (hips.y > floor + SEATED_HIPS) this.body.position.y -= hips.y - floor - SEATED_HIPS;
      // Some bodies sit with their feet far out (MakeHuman's legs on the
      // Rocketbox clip): sit them further back in the chair, so their toes
      // stay out of the desk or the jury box front.
      this.body.updateMatrixWorld(true);
      const ahead = new THREE.Vector3(face[0] - mark[0], 0, face[2] - mark[2]).normalize();
      let reach = 0;
      for (const toe of toes) reach = Math.max(reach, toe.getWorldPosition(at).sub(new THREE.Vector3(...mark)).dot(ahead));
      if (reach > FEET_REACH) this.body.position.addScaledVector(ahead, FEET_REACH - reach);
    }
  }

  /** Put the gown on or take it off (King's Bench and the Court of Appeal
   *  are robed; the Provincial Court isn't). People without one ignore it. */
  setRobe(on: boolean): void {
    if (this.robe) this.robe.visible = on;
  }

  get hasRobe(): boolean {
    return this.robe !== null;
  }

  setExpression(e: Emotion | undefined): void {
    this.expression = EXPRESSIONS[e ?? 'neutral'];
  }

  /** Say a line: the talk clip, the mouth, and the recorded audio if any. */
  say(text: string, words?: WordTiming[], audioUrl?: string, emotion?: Emotion): void {
    this.stop();
    this.setExpression(emotion);
    this.speech = visemeTrack(text, words);
    this.speechStart = this.clock;
    this.hands?.play(planGestures(text, wordTimes(text, words)));
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.volume = voiceVolume();
      watchVoice(audio);
      this.voice = audio;
      // If it can't play, drop it and run the silent mouth from now.
      const giveUp = () => {
        if (this.voice !== audio) return;
        this.voice = null;
        this.speechStart = this.clock;
      };
      audio.addEventListener('error', giveUp);
      audio.play().catch(giveUp);
      // On a stalled connection neither happens: don't leave them standing there with their mouth shut.
      setTimeout(() => {
        if (this.voice !== audio || audio.currentTime > 0 || document.hidden) return;
        giveUp();
        stopLine(audio);
      }, VOICE_WAIT_MS);
    }
    this.fadeTo('talk');
  }

  /** True while a line is being said. */
  get speaking(): boolean {
    return this.speech !== null;
  }

  /** Stop talking at once (anyone waiting on the line is told it ended). */
  stop(): void {
    this.hands?.stop();
    stopLine(this.voice);
    this.voice = null;
    if (this.speech) {
      this.speech = null;
      this.fadeTo('listen');
    }
    const done = this.onDone;
    this.onDone = null;
    done?.();
  }

  private fadeTo(name: string, seconds = 0.6): void {
    const next = this.actions[this.seated ? 'sit' : name];
    if (!next || next === this.current) return;
    next.reset().play();
    if (this.current) {
      if (seconds > 0) next.crossFadeFrom(this.current, seconds, false);
      else this.current.stop();
    }
    this.current = next;
  }

  private set(name: string, w: number, inf: number[]): void {
    const i = this.morph.get(name);
    if (i !== undefined) inf[i] = w;
  }

  update(dt: number): void {
    this.clock += dt;
    const t = this.clock;
    this.mixer.update(dt);
    const inf = this.face?.morphTargetInfluences;
    if (inf) {
      inf.fill(0);
      // Who they are first: their own face on a shared body (setFace).
      for (const [at, w] of this.identity) inf[at] = w;
      // Expression, eased in and out so faces don't snap between lines.
      const k = 1 - Math.exp(-dt * 4);
      const names = new Set([...Object.keys(this.shown), ...Object.keys(this.expression)]);
      for (const n of names) {
        const v = (this.shown[n] ?? 0) + ((this.expression[n] ?? 0) - (this.shown[n] ?? 0)) * k;
        this.shown[n] = v;
        this.set(n, v, inf);
      }
      if (this.speech) {
        // A recorded line follows the audio's own clock: mouth at rest while
        // it loads, closed once it ends. Without audio, the person's clock.
        let at = t - this.speechStart;
        if (this.voice) at = this.voice.ended ? Infinity : this.voice.currentTime > 0 ? this.voice.currentTime : -1;
        this.speechAt = at;
        const weights = at < 0 ? {} : this.speech.at(at);
        if (weights) {
          for (const [key, v] of Object.entries(weights)) this.set(VISEME_MORPHS[key as VisemeKey], v, inf);
        } else {
          this.speech = null;
          this.voice = null;
          this.hands?.stop();
          this.fadeTo('listen');
          const done = this.onDone;
          this.onDone = null;
          done?.();
        }
      }
      // Blinks every two to six seconds, each about 0.15 s.
      if (t > this.nextBlink && this.blinkStart < 0) this.blinkStart = t;
      let blink = 0;
      if (this.blinkStart >= 0) {
        const p = (t - this.blinkStart) / 0.16;
        blink = p < 0.5 ? p * 2 : Math.max(0, 2 - p * 2);
        if (p >= 1) {
          this.blinkStart = -1;
          this.nextBlink = t + 2 + Math.random() * 4;
        }
      }
      this.set('AK_09_EyeBlinkLeft', blink, inf);
      this.set('AK_10_EyeBlinkRight', blink, inf);
    }
    // hands in time with the line; seated people get the full size (their
    // clip only breathes), standing ones a smaller one over the talk clip
    const nod = this.hands ? this.hands.apply(this.body, this.speech ? this.speechAt : -1, this.seated ? 1 : 0.55, this.seated) : 0;
    this.leaning += (this.lean - this.leaning) * (1 - Math.exp(-dt * 2));
    if (this.chin || Math.abs(this.leaning) > 1e-3) {
      // the head stays level, so a lean doesn't tip the eyes at the floor
      V3.set(1, 0, 0).applyQuaternion(this.body.quaternion);
      turnWorld(this.spine, V3, this.leaning);
      turnWorld(this.bones.head, V3, -this.leaning * 0.9 - this.chin);
    }
    this.steerGaze(dt);
    if (this.gazeWeight > 0) {
      const w = this.gazeWeight;
      this.body.updateMatrixWorld(true);
      this.aim(this.bones.head, this.headGaze, this.headTurn.share * w, this.headTurn.limit);
      this.bones.head?.updateMatrixWorld(true);
      this.aim(this.bones.leftEye, this.eyeGaze, w, 0.3);
      this.aim(this.bones.rightEye, this.eyeGaze, w, 0.3);
    }
    this.applyReaction(inf);
    // a small nod on a stressed word
    if (nod > 0) turnWorld(this.bones.head, V3.set(1, 0, 0).applyQuaternion(this.body.quaternion), 0.07 * nod);
    if (inf) follow(inf, this.followers);
  }

  /** Move the eyes' and the head's aim towards lookAt. When lookAt jumps
   *  (someone else starts speaking), wait a moment, often blink, then turn:
   *  the eyes first, the head after. Between jumps the eyes flick a few
   *  centimetres around the face, as eyes never quite hold still. */
  private steerGaze(dt: number): void {
    const target = this.lookAt;
    if (!target) {
      this.gazeWeight = Math.max(0, this.gazeWeight - dt * 1.5);
      return;
    }
    if (this.gazeWeight === 0) {
      // the first look (or after looking ahead): start on the target and
      // ease the turn in by weight
      this.eyeGaze.copy(target);
      this.headGaze.copy(target);
    } else if (target.distanceToSquared(this.lastLook) > 0.25) {
      this.gazeHold = 0.08 + Math.random() * 0.32;
      if (Math.random() < 0.6) this.nextBlink = Math.min(this.nextBlink, this.clock + this.gazeHold);
    }
    this.lastLook.copy(target);
    this.gazeWeight = Math.min(1, this.gazeWeight + dt * 2);
    if (this.gazeHold > 0) {
      this.gazeHold -= dt;
      return;
    }
    if (this.clock > this.nextFlick) {
      const reach = 0.02 * Math.max(1, this.body.position.distanceTo(target));
      this.flick.set(Math.random() - 0.5, (Math.random() - 0.5) * 0.6, Math.random() - 0.5).multiplyScalar(reach * 2);
      this.nextFlick = this.clock + 0.4 + Math.random() * 1.6;
    }
    this.eyeGaze.lerp(V4.copy(target).add(this.flick), 1 - Math.exp(-dt * 22));
    this.headGaze.lerp(target, 1 - Math.exp(-dt * this.headRate));
  }

  /** Turn a bone (in world space) by part of the angle between the body's
   *  facing and the target, limited so it never cranks round. */
  private aim(bone: THREE.Object3D | null, at: THREE.Vector3, share: number, limit: number): void {
    if (!bone) return;
    fromClip(bone);
    bone.getWorldPosition(V1);
    V2.copy(at).sub(V1).normalize();
    V3.set(0, 0, 1).applyQuaternion(this.body.quaternion);
    Q1.setFromUnitVectors(V3, V2);
    const angle = 2 * Math.acos(Math.min(1, Math.abs(Q1.w)));
    const t = Math.min(1, limit / Math.max(angle, 1e-4)) * share;
    Q1.slerp(Q2.identity(), 1 - t);
    bone.getWorldQuaternion(Q2);
    bone.parent?.getWorldQuaternion(Q3);
    bone.quaternion.copy(Q3.invert().multiply(Q1).multiply(Q2));
    aimed(bone);
  }

  /** A small visible reaction, as jurors give (game/rules/jury.ts JuryCue):
   *  lean in, fidget and look away, look down to take notes, frown, or nod.
   *  It plays over whatever the body is doing and fades out by itself. */
  react(cue: Reaction): void {
    this.reaction = { cue, start: this.clock, side: Math.random() < 0.5 ? -1 : 1 };
  }

  /** How far into its reaction a person is: 0 to 1 and back, over its length. */
  private reactionWeight(): number {
    const r = this.reaction;
    if (!r) return 0;
    const t = this.clock - r.start;
    const length = REACTION_SECONDS[r.cue];
    if (t >= length) {
      this.reaction = null;
      return 0;
    }
    const ease = (x: number) => x * x * (3 - 2 * x);
    return ease(Math.min(1, t / 0.35, (length - t) / 0.6));
  }

  /** Lay the reaction over the pose, after the clip and the eyes. */
  private applyReaction(inf: number[] | undefined): void {
    const r = this.reaction;
    const w = this.reactionWeight();
    if (!r || w <= 0) return;
    const t = this.clock - r.start;
    V3.set(1, 0, 0).applyQuaternion(this.body.quaternion);
    switch (r.cue) {
      case 'lean-in':
        turnWorld(this.spine, V3, 0.14 * w);
        turnWorld(this.bones.head, V3, 0.06 * w);
        break;
      case 'notes':
        turnWorld(this.bones.head, V3, 0.42 * w);
        break;
      case 'nod':
        // two small nods, then still
        turnWorld(this.bones.head, V3, 0.16 * w * Math.max(0, Math.sin(t * 9)) * (t < 1.4 ? 1 : 0));
        break;
      case 'restless':
        // a look off to one side and a shift of the shoulders
        turnWorld(this.bones.head, V1.set(0, 1, 0), 0.45 * w * r.side);
        turnWorld(this.spine, V1.set(0, 1, 0), 0.08 * w * r.side);
        break;
      case 'frown':
        turnWorld(this.bones.head, V3, -0.05 * w);
        break;
    }
    if (inf && r.cue === 'frown') {
      for (const n of ['AK_01_BrowDownLeft', 'AK_02_BrowDownRight', 'AK_30_MouthFrownLeft', 'AK_31_MouthFrownRight']) this.set(n, 0.7 * w, inf);
    }
    if (inf && r.cue === 'nod') {
      for (const n of ['AK_44_MouthSmileLeft', 'AK_45_MouthSmileRight']) this.set(n, 0.25 * w, inf);
    }
  }

  /** Where the head is, for cameras and other people's eyes. */
  headPosition(out: THREE.Vector3): THREE.Vector3 {
    if (this.bones.head) return this.bones.head.getWorldPosition(out);
    return out.copy(this.body.position).add(V1.set(0, 1.6, 0));
  }

  dispose(): void {
    this.stop();
    this.mixer.stopAllAction();
    this.body.removeFromParent();
    this.body.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      // every texture the material holds, and the bones' own (an office sees many people come and go)
      const m = mesh.material as THREE.MeshStandardMaterial;
      for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
      m.dispose();
      if (mesh instanceof THREE.SkinnedMesh) mesh.skeleton.dispose();
    });
    this.mask?.dispose();
  }
}

// ---- clothes and hair colours -------------------------------------------
//
// A pool body plays a different witness in each case, so its clothes and
// hair take that character's colours. The mask (art/people/looks.py) says
// how much each texel is top, bottom or hair; there the texture's own
// colour is swapped for the new one, scaled by how much lighter or darker
// that texel is than the region's average, so folds, seams and stitching
// stay. Skin, shoes, belts, stripes and the like keep their colour.

let packed: Promise<Record<string, PersonManifest>> | null = null;

/** A person's manifest: a file each, except in the itch.io copy, where
 *  scripts/itch-zip.mjs packs them all into people/all.json (itch takes at
 *  most 1,000 files). */
async function readManifest(dir: string, id: string): Promise<PersonManifest> {
  const read = async <T>(file: string): Promise<T> => {
    const r = await fetch(`${dir}people/${file}.json`);
    if (!r.ok) throw new Error(`No 3D person "${id}"`);
    return (await r.json()) as T;
  };
  if (!ON_ITCH) return read<PersonManifest>(id);
  packed ??= read<Record<string, PersonManifest>>('all').catch((e: unknown) => {
    packed = null; // offline just now: ask again next time
    throw e;
  });
  const manifest = (await packed)[id];
  if (!manifest) throw new Error(`No 3D person "${id}"`);
  return manifest;
}

/** Dress a loaded person (its glTF scene) as a character: loads the mask
 *  and recolours the materials. Returns the mask, for dispose(); null when
 *  there was nothing to change or the mask didn't load (they keep the
 *  body's own clothes, which is fine). */
export async function dressPerson(root: THREE.Object3D, dir: string, looks: LooksManifest, look: Look): Promise<THREE.Texture | null> {
  // a player look is always dressed: the game paints its scalp
  if (looks.player) return dressPlayer(root, dir, looks, looks.player, look);
  if (!look.top && !look.bottom && !look.hair) return null;
  if (looks.parts) {
    dressParts(root, looks.parts, looks.lum, look);
    return null;
  }
  if (!looks.mask || !looks.materials) return null;
  const materials = looks.materials;
  const mask = await retry(() => new THREE.TextureLoader().loadAsync(`${dir}people/${looks.mask}`)).catch(() => null);
  if (!mask) return null;
  mask.flipY = false; // the same UV layout as the glTF's own textures
  mask.colorSpace = THREE.NoColorSpace;
  mask.generateMipmaps = false;
  mask.minFilter = THREE.LinearFilter;
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const m = mesh.material as THREE.MeshStandardMaterial;
    if (m.name === materials.body) dressMaterial(m, looks, look, mask, 0);
    else if (m.name === materials.head) dressMaterial(m, looks, look, mask, 0.5);
    else if (m.name === materials.hair && look.hair && looks.lum.hairCards) dressHairCards(m, looks.lum.hairCards, look.hair);
  });
  return mask;
}

const LUMA = '0.2126, 0.7152, 0.0722';

/** Brightness relative to the region's average, on a perceptual scale (so
 *  dark fabrics keep the same depth of folds as light ones), back to
 *  linear. Clamped so a white zip on black cloth can't blow out, and
 *  softened (k under 1): a dark original's highlights are strong next to
 *  its average, which overdoes them in a lighter colour (hair most). */
const SHADE = /* glsl */ `
float lookShade(vec3 c, float avg, float k) {
  float l = pow(max(dot(c, vec3(${LUMA})), 1e-5), 1.0 / 2.2);
  return pow(clamp(l / pow(max(avg, 1e-5), 1.0 / 2.2), 0.0, 2.0), 2.2 * k);
}
`;
const CLOTH_K = '0.85';
/** Skin keeps nearly all its light and shade when moved to another tone. */
const SKIN_K = '0.9';
const HAIR_K = '0.8';
/** Hair reads lighter on the model than its swatch (the cards catch the
 *  light), so it's painted a little darker. */
const HAIR_GAIN = 0.8;

function dressMaterial(m: THREE.MeshStandardMaterial, looks: LooksManifest, look: Look, mask: THREE.Texture, offset: number): void {
  const region = (hex: string | undefined, avg: number | undefined) =>
    hex && avg ? { colour: new THREE.Color(hex), avg, on: 1 } : { colour: new THREE.Color(), avg: 1, on: 0 };
  // the head texture's top is the neckline, its hair the head's; the body
  // texture's hair is any painted down the back
  const head = offset > 0;
  const top = region(look.top, head ? looks.lum.collar : looks.lum.top);
  const bottom = region(look.bottom, head ? undefined : looks.lum.bottom);
  const hair = region(look.hair, head ? looks.lum.hair : looks.lum.backHair);
  if (!top.on && !bottom.on && !hair.on) return;
  const uniforms = {
    lookMask: { value: mask },
    lookOffset: { value: offset },
    lookTop: { value: top.colour },
    lookBottom: { value: bottom.colour },
    lookHair: { value: hair.colour.multiplyScalar(HAIR_GAIN) },
    lookAvg: { value: new THREE.Vector3(top.avg, bottom.avg, hair.avg) },
    lookOn: { value: new THREE.Vector3(top.on, bottom.on, hair.on) },
  };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform sampler2D lookMask;
uniform float lookOffset;
uniform vec3 lookTop, lookBottom, lookHair, lookAvg, lookOn;
${SHADE}`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
{
  vec2 luv = clamp(vMapUv, 0.0, 1.0);
  vec3 w = texture2D(lookMask, vec2(luv.x * 0.5 + lookOffset, luv.y)).rgb * lookOn;
  vec3 c = diffuseColor.rgb;
  diffuseColor.rgb = mix(diffuseColor.rgb, lookTop * lookShade(c, lookAvg.x, ${CLOTH_K}), w.r);
  diffuseColor.rgb = mix(diffuseColor.rgb, lookBottom * lookShade(c, lookAvg.y, ${CLOTH_K}), w.g);
  diffuseColor.rgb = mix(diffuseColor.rgb, lookHair * lookShade(c, lookAvg.z, ${HAIR_K}), w.b);
}`,
      );
  };
  m.customProgramCacheKey = () => 'look-mask';
  m.needsUpdate = true;
}

/** The hair cards are all hair: no mask, just the new colour. */
function dressHairCards(m: THREE.MeshStandardMaterial, avg: number, hex: string): void {
  const uniforms = { lookHair: { value: new THREE.Color(hex).multiplyScalar(HAIR_GAIN) }, lookAvg: { value: avg } };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec3 lookHair;\nuniform float lookAvg;\n${SHADE}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb = lookHair * lookShade(diffuseColor.rgb, lookAvg, ${HAIR_K});`);
  };
  m.customProgramCacheKey = () => 'look-hair';
  m.needsUpdate = true;
}

/** A MakeHuman pool body: each listed material takes its region's colour
 *  whole, keeping its folds or strands (lookShade). Brows follow the hair, a
 *  shade darker. */
function dressParts(root: THREE.Object3D, parts: NonNullable<LooksManifest['parts']>, lum: LooksManifest['lum'], look: Look): void {
  const waist = waistLift(root, parts);
  const jobs: { names: string[] | undefined; hex: string | undefined; avg: number | undefined; k: string; gain: number; lift?: number }[] = [
    { names: parts.top, hex: look.top, avg: lum.top, k: CLOTH_K, gain: 1, lift: waist?.top },
    { names: parts.bottom, hex: look.bottom, avg: lum.bottom, k: CLOTH_K, gain: 1, lift: waist?.bottom },
    { names: parts.hair, hex: look.hair, avg: lum.hair, k: HAIR_K, gain: HAIR_GAIN },
    { names: parts.brows, hex: look.hair, avg: lum.brows, k: HAIR_K, gain: HAIR_GAIN * 0.85 },
  ];
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const m = mesh.material as THREE.MeshStandardMaterial;
    if (m.name === 'skin' && look.top && (waist || !parts.bottom)) dressUnder(mesh as THREE.SkinnedMesh, m, look.top, look.bottom ?? look.top, !!parts.bottom);
    const job = jobs.find((j) => j.names?.includes(m.name));
    if (job?.hex && job.avg) dressWhole(m, job.avg, job.hex, job.k, job.gain, job.lift);
  });
}

/** The skin under the clothes takes their colour: a seated waist opens gaps
 *  between a shirt and trousers, and cloth shows there instead of a bare
 *  stomach. Which skin is covered comes from the bones that move it (the
 *  chest and arms stay skin, for necklines and short sleeves; under a dress
 *  so do the thighs). */
function dressUnder(mesh: THREE.SkinnedMesh, m: THREE.MeshStandardMaterial, top: string, bottom: string, trousers: boolean): void {
  if (!mesh.isSkinnedMesh) return;
  const { skinIndex, skinWeight } = mesh.geometry.attributes;
  if (!skinIndex || !skinWeight) return;
  const kinds = mesh.skeleton.bones.map((b) => (/^spine_0[12]/.test(b.name) ? 1 : /^pelvis/.test(b.name) || (trousers && /^thigh/.test(b.name)) ? 2 : 0));
  const under = new Float32Array(skinIndex.count * 2);
  for (let i = 0; i < skinIndex.count; i++)
    for (let k = 0; k < 4; k++) {
      const kind = kinds[skinIndex.getComponent(i, k)];
      if (kind) under[i * 2 + kind - 1]! += skinWeight.getComponent(i, k);
    }
  mesh.geometry.setAttribute('under', new THREE.BufferAttribute(under, 2));
  const uniforms = { underTop: { value: new THREE.Color(top) }, underBottom: { value: new THREE.Color(bottom) } };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 under;\nvarying vec2 vUnder;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvUnder = under;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 underTop, underBottom;\nvarying vec2 vUnder;')
      .replace('#include <map_fragment>', '#include <map_fragment>\nif (vUnder.x + vUnder.y > 0.5) diffuseColor.rgb = vUnder.x > vUnder.y ? underTop : underBottom;');
  };
  m.customProgramCacheKey = () => 'look-under';
  m.needsUpdate = true;
}

/** How far each garment is drawn towards the camera at the waist (metres).
 *  A sweater hangs over the trousers; a tee or a polo is tucked in (a seated
 *  polo's own hem comes out ragged).
 *  Sitting down folds the waist and what's underneath pokes through, so the
 *  outer one is drawn over the inner one, and both over the skin. Null for
 *  suits and dresses (nothing pokes) and under a lab coat or overalls. */
function waistLift(root: THREE.Object3D, parts: NonNullable<LooksManifest['parts']>): { top: number; bottom: number } | null {
  let covered = false;
  root.traverse((o) => (covered ||= /^(labcoat|overalls)/.test(((o as THREE.Mesh).material as THREE.Material | undefined)?.name ?? '')));
  if (covered) return null;
  const top = parts.top?.[0] ?? '';
  if (/^(sweater|turtleneck)/.test(top)) return { top: 0.025, bottom: 0.012 };
  if (/^(tee_tucked|polo)/.test(top)) return { top: 0.012, bottom: 0.05 };
  return null;
}

function dressWhole(m: THREE.MeshStandardMaterial, avg: number, hex: string, k: string, gain: number, lift = 0): void {
  const uniforms = { lookColour: { value: new THREE.Color(hex).multiplyScalar(gain) }, lookAvg: { value: avg }, lookLift: { value: lift } };
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec3 lookColour;\nuniform float lookAvg;\n${SHADE}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb = lookColour * lookShade(diffuseColor.rgb, lookAvg, ${k});`);
    // only the depth moves, so it wins over what's under it without changing shape
    if (lift)
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float lookLift;').replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vec4 nearer = projectionMatrix * vec4(mvPosition.xyz * (1.0 - lookLift / length(mvPosition.xyz)), 1.0);
gl_Position.z = nearer.z / nearer.w * gl_Position.w;`,
      );
  };
  m.customProgramCacheKey = () => `look-whole-${k}${lift ? '-lift' : ''}`;
  m.needsUpdate = true;
}

/** A player look (makehuman.py player_looks): the skin moved to the chosen
 *  tone, the skin under the hair and beard painted their colour (the
 *  strands are cut off sharply, so bare skin between them would show), the
 *  hair, brows and beard recoloured, and the beard shown or hidden. Returns
 *  the scalp mask, for dispose(). Without the mask the skin is left as it
 *  is (the hair still shows; only its gaps look thinner). */
async function dressPlayer(root: THREE.Object3D, dir: string, looks: LooksManifest, player: PlayerLooks, look: Look): Promise<THREE.Texture | null> {
  const hair = look.hair ?? player.hair;
  // the beard follows a new hair colour; otherwise its own
  const beardHex = look.hair ?? player.beard ?? player.hair;
  const beardOn = !!looks.parts?.beard && (look.beard ?? !player.beardOff);
  if (look.hair && looks.parts) {
    const p = looks.parts;
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const m = mesh.material as THREE.MeshStandardMaterial;
      if (p.hair?.includes(m.name) && looks.lum.hair) dressWhole(m, looks.lum.hair, hair, HAIR_K, HAIR_GAIN);
      else if (p.brows?.includes(m.name) && looks.lum.brows) dressWhole(m, looks.lum.brows, hair, HAIR_K, HAIR_GAIN * 0.85);
      else if (p.beard?.includes(m.name) && looks.lum.beard) dressWhole(m, looks.lum.beard, beardHex, HAIR_K, HAIR_GAIN);
    });
  }
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && looks.parts?.beard?.includes((mesh.material as THREE.Material).name)) mesh.visible = beardOn;
  });
  const scalp = await new THREE.TextureLoader().loadAsync(`${dir}people/${player.scalp}`).catch(() => null);
  const skinTone = look.skin ? new THREE.Color(look.skin) : null;
  if (!scalp && !skinTone) return null;
  if (scalp) {
    scalp.flipY = false; // the same UV layout as the glTF's own textures
    scalp.colorSpace = THREE.NoColorSpace;
    scalp.generateMipmaps = false;
    scalp.minFilter = THREE.LinearFilter;
  }
  // painted as the build would (makehuman.py: 0.75 of the colour, in sRGB)
  const paint = (hex: string) => {
    const srgb = new THREE.Color(hex).getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace);
    return new THREE.Color().setRGB(srgb.r * 0.75, srgb.g * 0.75, srgb.b * 0.75, THREE.SRGBColorSpace);
  };
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const m = mesh.material as THREE.MeshStandardMaterial;
    if (m.name !== 'skin' || m.userData.dressed) return;
    m.userData.dressed = true;
    const uniforms = {
      lookScalp: { value: scalp },
      lookScalpOn: { value: new THREE.Vector2(scalp ? 1 : 0, scalp && beardOn ? 1 : 0) },
      lookHair: { value: paint(hair) },
      lookBeard: { value: paint(beardHex) },
      lookSkin: { value: skinTone ?? new THREE.Color() },
      lookSkinAvg: { value: new THREE.Vector3(...player.skin) },
      lookSkinOn: { value: skinTone ? 1 : 0 },
    };
    m.userData.look = uniforms;
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform sampler2D lookScalp;
uniform vec2 lookScalpOn;
uniform vec3 lookHair, lookBeard, lookSkin, lookSkinAvg;
uniform float lookSkinOn;
${SHADE}`,
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
{
  vec3 c = diffuseColor.rgb;
  if (lookSkinOn > 0.5) {
    // the new tone at the skin's own light and dark, keeping some of its
    // hue changes (lips, cheeks, knuckles) relative to its average
    float la = max(dot(lookSkinAvg, vec3(${LUMA})), 1e-4);
    float lc = max(dot(c, vec3(${LUMA})), 1e-5);
    vec3 hue = clamp((c / lc) / (lookSkinAvg / la), 0.6, 1.6);
    c = lookSkin * lookShade(c, la, ${SKIN_K}) * mix(vec3(1.0), hue, 0.6);
  }
  vec2 s = texture2D(lookScalp, clamp(vMapUv, 0.0, 1.0)).rg * lookScalpOn;
  c = mix(c, lookHair, s.r);
  c = mix(c, lookBeard, s.g);
  diffuseColor.rgb = c;
}`,
        );
    };
    m.customProgramCacheKey = () => 'look-player';
    m.needsUpdate = true;
  });
  return scalp;
}

export type Reaction = 'lean-in' | 'restless' | 'notes' | 'frown' | 'nod';
const REACTION_SECONDS: Record<Reaction, number> = { 'lean-in': 4, restless: 3, notes: 3.2, frown: 2.6, nod: 2 };

/** Turn a bone by an angle about an axis given in world space. */
function turnWorld(bone: THREE.Object3D | null, axis: THREE.Vector3, angle: number): void {
  if (!bone || !angle) return;
  bone.getWorldQuaternion(Q2);
  Q1.setFromAxisAngle(axis, angle).multiply(Q2);
  if (bone.parent) bone.parent.getWorldQuaternion(Q3);
  else Q3.identity();
  bone.quaternion.copy(Q3.invert().multiply(Q1));
  bone.updateMatrixWorld(true);
}

const V1 = new THREE.Vector3();
const V2 = new THREE.Vector3();
const V3 = new THREE.Vector3();
const V4 = new THREE.Vector3();
const Q1 = new THREE.Quaternion();
const Q2 = new THREE.Quaternion();
const Q3 = new THREE.Quaternion();

/** The pose a bone had from its clip before the look-at turned it, and the
 *  turn it was given. three.js only writes a bone when the clip's value
 *  changes, so a bone the clip holds still (a MakeHuman person's eyes) keeps
 *  last frame's turn; without this each frame would turn it again. */
const AIMED = new WeakMap<THREE.Object3D, { base: THREE.Quaternion; turned: THREE.Quaternion }>();

/** Before turning a bone: put back its clip pose if the clip left it alone. */
export function fromClip(bone: THREE.Object3D): void {
  const s = AIMED.get(bone);
  if (s && bone.quaternion.equals(s.turned)) bone.quaternion.copy(s.base);
  if (s) s.base.copy(bone.quaternion);
  else AIMED.set(bone, { base: bone.quaternion.clone(), turned: new THREE.Quaternion(NaN) });
}

/** After turning it: remember the turn. */
export function aimed(bone: THREE.Object3D): void {
  AIMED.get(bone)?.turned.copy(bone.quaternion);
}

/** A mesh that copies the face's shape weights, and where each of its own
 *  shapes sits in the face's list (-1: the face has none of that name). */
export interface Follower {
  mesh: THREE.Mesh;
  from: number[];
}

/** Of a person's meshes with face shapes, the face is the one with the most
 *  vertices; the rest (lashes, brows, teeth, hair) follow it. A MakeHuman
 *  person is one mesh in many parts, every part with the face shapes. */
export function faceMeshes(shaped: THREE.Mesh[]): { face: THREE.Mesh | null; followers: Follower[] } {
  const size = (m: THREE.Mesh) => m.geometry.getAttribute('position')?.count ?? 0;
  const face = shaped.reduce<THREE.Mesh | null>((best, m) => (!best || size(m) > size(best) ? m : best), null);
  const dict = (face?.morphTargetDictionary ?? {}) as Record<string, number>;
  const followers: Follower[] = [];
  for (const mesh of shaped) {
    if (mesh === face) continue;
    const from: number[] = [];
    for (const [k, i] of Object.entries(mesh.morphTargetDictionary ?? {})) from[i] = dict[k] ?? -1;
    followers.push({ mesh, from });
  }
  return { face, followers };
}

/** Copy the face's weights onto its followers. */
export function follow(inf: number[], followers: Follower[]): void {
  for (const { mesh, from } of followers) {
    const out = mesh.morphTargetInfluences;
    if (!out) continue;
    for (let i = 0; i < from.length; i++) {
      const j = from[i] ?? -1;
      out[i] = j >= 0 ? (inf[j] ?? 0) : 0;
    }
  }
}
