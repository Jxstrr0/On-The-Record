// One person in a 3D scene: a packed Rocketbox character (people/<id>.glb
// and its manifest, built by art/people/build.py and tools/pack.mjs) with
// motion capture clips, lip-sync, blinks, an expression, and eyes and head
// that turn towards whoever they're looking at.
//
// Used by the courtroom (court.ts). Everything here runs per frame from
// update(); nothing touches the rules engine.

import * as THREE from 'three';
import type { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { visemeTrack, type VisemeKey, type WordTiming } from './visemes.ts';
import type { Emotion } from '../rules/types.ts';
import { voiceVolume } from '../settings.ts';

export interface PersonManifest {
  glb: string;
  morphs: string[];
  clips: string[];
  /** The gown's mesh, for people who appear in a robed court (build.py add_robe). */
  robe?: string;
  bones: { head: string; neck: string; leftEye: string; rightEye: string };
}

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

export class Person {
  readonly id: string;
  readonly body: THREE.Object3D;
  private face: THREE.Mesh | null = null;
  private morph = new Map<string, number>();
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
  /** Where to look: a point in the world, or null to look ahead. */
  lookAt: THREE.Vector3 | null = null;
  /** Called once when a line finishes (sound and mouth). */
  onDone: (() => void) | null = null;
  /** A juror's visible reaction (see react()), and when it started. */
  private reaction: { cue: Reaction; start: number; side: number } | null = null;
  private spine: THREE.Object3D | null = null;
  /** The gown, collar and tabs: hidden unless the court is a robed one. */
  private robe: THREE.Object3D | null = null;

  private constructor(id: string, gltf: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, manifest: PersonManifest) {
    this.id = id;
    this.body = gltf.scene;
    this.body.traverse((o) => {
      const mesh = o as THREE.SkinnedMesh;
      if (!mesh.isMesh) return;
      mesh.frustumCulled = false;
      if (mesh.morphTargetDictionary && Object.keys(mesh.morphTargetDictionary).length) this.face = mesh;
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
    const dict = (this.face?.morphTargetDictionary ?? {}) as Record<string, number>;
    for (const [k, v] of Object.entries(dict)) this.morph.set(k, v);
    this.bones = {
      head: this.body.getObjectByName(boneNode(manifest.bones.head)) ?? null,
      leftEye: this.body.getObjectByName(boneNode(manifest.bones.leftEye)) ?? null,
      rightEye: this.body.getObjectByName(boneNode(manifest.bones.rightEye)) ?? null,
    };
    // The upper spine, for leaning in (Rocketbox's Biped name).
    this.spine = this.body.getObjectByName(boneNode('Bip01 Spine2')) ?? null;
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

  static async load(loader: GLTFLoader, dir: string, id: string): Promise<Person> {
    const manifest = (await fetch(`${dir}people/${id}.json`).then((r) => {
      if (!r.ok) throw new Error(`No 3D person "${id}"`);
      return r.json();
    })) as PersonManifest;
    const gltf = await loader.loadAsync(`${dir}people/${manifest.glb}`);
    return new Person(id, gltf, manifest);
  }

  /** Stand (or sit) at a spot, facing a point (three.js coordinates).
   *  Seated people use the seated clip for everything they do. */
  place(feet: THREE.Vector3Tuple, face: THREE.Vector3Tuple, seated = false): void {
    this.body.position.set(...feet);
    this.body.lookAt(face[0], feet[1], face[2]);
    this.seated = seated && 'sit' in this.actions;
    this.fadeTo(this.seated ? 'sit' : 'listen', 0);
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
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.volume = voiceVolume();
      this.voice = audio;
      // If it can't play, drop it and run the silent mouth from now.
      const giveUp = () => {
        if (this.voice !== audio) return;
        this.voice = null;
        this.speechStart = this.clock;
      };
      audio.addEventListener('error', giveUp);
      audio.play().catch(giveUp);
    }
    this.fadeTo('talk');
  }

  /** True while a line is being said. */
  get speaking(): boolean {
    return this.speech !== null;
  }

  /** Stop talking at once (anyone waiting on the line is told it ended). */
  stop(): void {
    this.voice?.pause();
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
        const weights = at < 0 ? {} : this.speech.at(at);
        if (weights) {
          for (const [key, v] of Object.entries(weights)) this.set(VISEME_MORPHS[key as VisemeKey], v, inf);
        } else {
          this.speech = null;
          this.voice = null;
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
    if (this.lookAt) {
      this.body.updateMatrixWorld(true);
      this.aim(this.bones.head, 0.5, 0.45);
      this.bones.head?.updateMatrixWorld(true);
      this.aim(this.bones.leftEye, 1, 0.3);
      this.aim(this.bones.rightEye, 1, 0.3);
    }
    this.applyReaction(inf);
  }

  /** Turn a bone (in world space) by part of the angle between the body's
   *  facing and the target, limited so it never cranks round. */
  private aim(bone: THREE.Object3D | null, share: number, limit: number): void {
    if (!bone || !this.lookAt) return;
    bone.getWorldPosition(V1);
    V2.copy(this.lookAt).sub(V1).normalize();
    V3.set(0, 0, 1).applyQuaternion(this.body.quaternion);
    Q1.setFromUnitVectors(V3, V2);
    const angle = 2 * Math.acos(Math.min(1, Math.abs(Q1.w)));
    const t = Math.min(1, limit / Math.max(angle, 1e-4)) * share;
    Q1.slerp(Q2.identity(), 1 - t);
    bone.getWorldQuaternion(Q2);
    bone.parent?.getWorldQuaternion(Q3);
    bone.quaternion.copy(Q3.invert().multiply(Q1).multiply(Q2));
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
      const m = mesh.material as THREE.MeshStandardMaterial;
      for (const tex of [m.map, m.normalMap]) tex?.dispose();
      m.dispose();
    });
  }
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
const Q1 = new THREE.Quaternion();
const Q2 = new THREE.Quaternion();
const Q3 = new THREE.Quaternion();
