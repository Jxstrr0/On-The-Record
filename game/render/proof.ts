// Pipeline proof: the baked courtroom corner and one talking witness, who
// can be anyone in the recurring cast (people/cast.json, built from
// art/people/cast.json; ?who=<id> picks one, ?robe=1 puts on the King's
// Bench gown for those who have one). ?as=<character> puts a witness from
// the cases on the stand: their pool body in their own clothes
// (people/casting.json).
// Opened with ?proof=1 (or the link on the title card). It loads only when
// asked for, so the text game never downloads three.js.
//
// The room is drawn unlit with its baked lightmap (MeshBasicMaterial: the
// surface texture × the Cycles lighting), like Lombard's shop. The witness
// is lit live by a sky light, the low winter sun and a soft environment, so
// she can move. Mouth shapes come from the text. A line that has been
// recorded plays its audio from the studio's asset host and the mouth
// follows the recording's word timings (public/voice/timings.json), clocked
// by the audio itself so they never drift; the rest use guessed timing.

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { el } from '../ui/dom.ts';
import { voiceFile } from '../voice/lines.ts';
import { visemeTrack, type VisemeKey, type WordTiming } from './visemes.ts';
import { aimed, dressPerson, faceMeshes, follow, fromClip, identityMix, type Follower, type Look, type LooksManifest } from './person.ts';

interface CornerManifest {
  lightmapScale: number;
  baked: boolean;
  files: { glb: string; lightmap: string };
  witness: [number, number, number];
  cameras: { name: string; position: [number, number, number]; target: [number, number, number]; fov: number }[];
}

interface CastEntry {
  id: string;
  name: string;
  role: string;
  line: string;
}

interface PersonManifest {
  glb: string;
  morphs: string[];
  clips: string[];
  bones: { head: string; neck: string; leftEye: string; rightEye: string };
  looks?: LooksManifest;
  identity?: string[];
  identityRange?: [number, number][];
}

// Lines from case 1 (Amira Haddad, the night dispatcher, on the stand).
// Everyone else says the one line in the cast list.
const HADDAD_LINES = [
  'Night dispatcher at Swiftbite Delivery. I keep track of our drivers.',
  'Drop-off confirmed at 1170 Ferry Street, 11:38. Next ping at 11:41, still on Ferry.',
  'Six, seven minutes driving. On foot in that cold, twenty.',
  "Drivers don't leave their phones. It's how they get paid.",
];

/** Recorded lines live on the studio's asset host, named by line ID
 *  (Kelbo OK'd loading voice from there on 3 December 2026). */
const VOICE_HOST = 'https://assets.longlight.games/ontherecord/voice/';

const CAMERA_LABELS: Record<string, string> = { counsel: 'From counsel table', close: 'Close-up', wide: 'Wide' };

export async function startProof(root: HTMLElement): Promise<void> {
  const base = import.meta.env.BASE_URL;
  const canvas = el('canvas', { class: 'proof__canvas' }) as HTMLCanvasElement;
  const status = el('p', { class: 'proof__status', role: 'status' }, 'Loading the courtroom…');
  const subtitle = el('p', { class: 'proof__subtitle', 'aria-live': 'polite' });
  const speaker = el('p', { class: 'proof__speaker' }, '');
  const picker = el('select', { class: 'proof__who', 'aria-label': 'Who is on the stand' }) as HTMLSelectElement;
  const playBtn = el('button', { class: 'btn btn--primary', type: 'button', disabled: '' }, 'Play a line');
  const camBar = el('div', { class: 'proof__cams', role: 'group', 'aria-label': 'Camera' });
  const fps = el('span', { class: 'proof__fps' });
  const GUESSED_NOTE = 'Pipeline test. No voice yet: the mouth follows the words with placeholder timing.';
  const TIMED_NOTE = 'Pipeline test. This line is recorded: turn your sound on. The mouth follows the real voice.';
  const note = el('p', { class: 'proof__note' }, GUESSED_NOTE);
  root.replaceChildren(
    el(
      'main',
      { class: 'proof' },
      canvas,
      el('div', { class: 'proof__top' }, el('a', { class: 'btn btn--quiet', href: './' }, '← Title'), fps),
      el(
        'div',
        { class: 'proof__sheet' },
        camBar,
        el('label', { class: 'proof__pick' }, 'On the stand ', picker),
        el('div', { class: 'proof__line' }, speaker, subtitle),
        playBtn,
        note,
        status,
      ),
    ),
  );

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // The same tone curve as the Cycles previews (AgX at +0.74 EV, and
  // 2^0.74 ≈ 1.67), so the game looks like the art build. ACES, used before,
  // crushed dark colours (carpets, gowns) to near black.
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.67;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#d9dde3');
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envMap;
  scene.environmentIntensity = 0.35;

  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 60);
  const target = new THREE.Vector3();

  // Files are packed by tools/pack.mjs: meshopt geometry, KTX2 textures.
  const ktx2 = new KTX2Loader().setTranscoderPath(`${base}basis/`).detectSupport(renderer);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx2);
  const dir = `${base}proof/`;
  let manifest: CornerManifest;
  let cast: CastEntry[];
  try {
    [manifest, cast] = await Promise.all([
      fetch(`${dir}court/corner.json`).then((r) => r.json() as Promise<CornerManifest>),
      fetch(`${dir}people/cast.json`)
        .then((r) => r.json() as Promise<{ people: CastEntry[] }>)
        .then((c) => c.people),
    ]);
  } catch {
    status.textContent = 'Could not load the test files. Check the connection and reload.';
    return;
  }
  // Recorded lines' word timings, matched by their text. Optional: without
  // the file every line just uses guessed timing.
  const timed = new Map<string, { id: string; words: WordTiming[] }>();
  // id here is the file name (voiceFile): a line recorded again has a new one.
  try {
    const t = (await fetch(`${base}voice/timings.json`).then((r) => r.json())) as {
      lines: Record<string, { text: string; words: WordTiming[]; rev?: number }>;
    };
    for (const [key, line] of Object.entries(t.lines)) timed.set(line.text, { id: voiceFile(key, line.rev), words: line.words });
  } catch {
    // No timings: fine.
  }
  // ?as=<character>: a witness from the cases, in their pool body
  const as = new URLSearchParams(location.search).get('as');
  let dressAs: { id: string; look: Look } | null = null;
  if (as) {
    const casting = (await fetch(`${dir}people/casting.json`)
      .then((r) => r.json())
      .catch(() => ({}))) as Record<string, Look & { body: string }>;
    const c = casting[as];
    if (c) dressAs = { id: c.body, look: { ...c, face: as } };
  }
  const asked = dressAs?.id ?? new URLSearchParams(location.search).get('who');
  const firstId = cast.some((c) => c.id === asked) ? (asked as string) : (cast.find((c) => c.id === 'haddad') ?? cast[0])?.id;
  for (const c of cast) {
    const o = el('option', { value: c.id }, c.name) as HTMLOptionElement;
    o.selected = c.id === firstId;
    picker.append(o);
  }

  const [room, lightmap] = await Promise.all([
    loader.loadAsync(`${dir}court/${manifest.files.glb}`),
    manifest.baked ? ktx2.loadAsync(`${dir}court/${manifest.files.lightmap}`) : Promise.resolve(null),
  ]);

  // --- the room -----------------------------------------------------------
  if (lightmap) {
    lightmap.channel = 1;
    lightmap.flipY = false;
    lightmap.colorSpace = THREE.SRGBColorSpace;
  }
  const converted = new Map<THREE.Material, THREE.Material>();
  room.scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const src = mesh.material as THREE.MeshStandardMaterial;
    let mat = converted.get(src);
    if (!mat) {
      mat = roomMaterial(src, lightmap, manifest.lightmapScale);
      converted.set(src, mat);
    }
    mesh.material = mat;
    // Sharper floor and panels at low angles (most phones allow 8x or more).
    const map = (mat as THREE.MeshBasicMaterial).map;
    if (map) map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    if (mat.transparent) mesh.renderOrder = 2;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
  });
  scene.add(room.scene);

  // --- light for the witness (the room ignores it: it is unlit) ------------
  const hemi = new THREE.HemisphereLight('#fff3e2', '#8f8a82', 1.6);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe6c7', 2.2);
  // Same direction as the bake's sun: low, from the clerestory on the left.
  const sunDir = new THREE.Vector3(0.86, -0.62, -0.3).normalize();
  const w = new THREE.Vector3(...manifest.witness);
  sun.position.copy(w).addScaledVector(sunDir, -10);
  sun.target.position.copy(w);
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#dfe8ff', 0.6);
  fill.position.set(w.x + 2, w.y + 3, w.z + 6);
  fill.target.position.copy(w);
  scene.add(fill, fill.target);

  // --- the witness ----------------------------------------------------------
  // Everything below that depends on who is on the stand; setPerson swaps it.
  let body = new THREE.Group() as THREE.Object3D;
  let face: THREE.Mesh | null = null;
  let followers: Follower[] = [];
  let bones: { head: THREE.Object3D | null; leftEye: THREE.Object3D | null; rightEye: THREE.Object3D | null } = { head: null, leftEye: null, rightEye: null };
  let mixer = new THREE.AnimationMixer(body);
  let actions: Record<string, THREE.AnimationAction> = {};
  let current: THREE.AnimationAction | undefined;
  let lines: string[] = [];
  let lookMask: THREE.Texture | null = null;
  const fadeTo = (name: string) => {
    const next = actions[name];
    if (!next || next === current) return;
    next.reset().play();
    if (current) next.crossFadeFrom(current, 0.6, false);
    current = next;
  };

  async function setPerson(id: string): Promise<void> {
    const entry = cast.find((c) => c.id === id);
    if (!entry) return;
    playBtn.setAttribute('disabled', '');
    status.hidden = false;
    status.textContent = `Bringing in ${entry.name}…`;
    let person: PersonManifest;
    let gltf: Awaited<ReturnType<typeof loader.loadAsync>>;
    try {
      person = (await fetch(`${dir}people/${id}.json`).then((r) => r.json())) as PersonManifest;
      gltf = await loader.loadAsync(`${dir}people/${person.glb}`);
    } catch {
      status.textContent = `Could not load ${entry.name}. Check the connection and try again.`;
      return;
    }
    // Out with the last witness: free their GPU memory.
    mixer.stopAllAction();
    scene.remove(body);
    body.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const m = mesh.material as THREE.MeshStandardMaterial;
      for (const t of [m.map, m.normalMap]) t?.dispose();
      m.dispose();
    });

    body = gltf.scene;
    body.position.copy(w);
    scene.add(body);
    // ?as=: dressed as that character (the first time only; picking someone
    // else from the list brings in the body as it comes)
    lookMask?.dispose();
    lookMask = dressAs && dressAs.id === id && person.looks ? await dressPerson(body, dir, person.looks, dressAs.look) : null;
    // whose face a pool body wears: the ?as= character, or any ?face=<seed>
    const faceSeed = (dressAs && dressAs.id === id ? dressAs.look.face : null) ?? new URLSearchParams(location.search).get('face');
    dressAs = null;
    const shaped: THREE.Mesh[] = [];
    body.traverse((o) => {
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
        // King's Bench gown: shown here only with ?robe=1
        mesh.visible = new URLSearchParams(location.search).get('robe') === '1';
        m.side = THREE.DoubleSide;
      } else m.roughness = kind === 'skin' ? 0.55 : 0.75;
      m.metalness = 0;
    });
    ({ face, followers } = faceMeshes(shaped));
    // a MakeHuman pool body: this character's own mix of its identity shapes
    if (faceSeed && person.identity?.length && face?.morphTargetInfluences) {
      const dict = (face.morphTargetDictionary ?? {}) as Record<string, number>;
      const ranges = person.identityRange ?? [];
      const weights = identityMix(faceSeed, person.identity.map((_, i) => ranges[i]));
      person.identity.forEach((n, i) => {
        const at = dict[n];
        if (at !== undefined) face!.morphTargetInfluences![at] = weights[i] ?? 0;
      });
      follow(face.morphTargetInfluences, followers);
    }
    bones = {
      head: body.getObjectByName(boneNode(person.bones.head)) ?? null,
      leftEye: body.getObjectByName(boneNode(person.bones.leftEye)) ?? null,
      rightEye: body.getObjectByName(boneNode(person.bones.rightEye)) ?? null,
    };
    mixer = new THREE.AnimationMixer(body);
    actions = {};
    for (const name of person.clips) {
      const c = gltf.animations.find((a) => a.name === name);
      if (c) actions[name] = mixer.clipAction(c);
    }
    current = actions.listen ?? actions.idle;
    current?.play();
    // Face the witness towards counsel table (the first camera).
    const first = manifest.cameras[0];
    if (first) body.lookAt(first.position[0], body.position.y, first.position[2]);

    readFace();
    lines = id === 'haddad' ? HADDAD_LINES : [entry.line];
    lineIndex = 0;
    speech = null;
    stopVoice();
    subtitle.textContent = '';
    speaker.textContent = `${entry.name} · ${entry.role}`;
    status.textContent = '';
    status.hidden = true;
    playBtn.removeAttribute('disabled');
    const url = new URL(location.href);
    url.searchParams.set('who', id);
    history.replaceState(null, '', url);
  }
  picker.addEventListener('change', () => void setPerson(picker.value));

  // --- cameras ----------------------------------------------------------------
  const camButtons = manifest.cameras.map((c, i) => {
    const b = el('button', { class: 'chip', type: 'button', 'aria-pressed': i === 0 ? 'true' : 'false' }, CAMERA_LABELS[c.name] ?? c.name);
    b.addEventListener('click', () => setCamera(i));
    camBar.append(b);
    return b;
  });
  function setCamera(i: number): void {
    const c = manifest.cameras[i];
    if (!c) return;
    camera.position.set(...c.position);
    target.set(...c.target);
    camera.fov = c.fov;
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camButtons.forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
  }
  setCamera(0);

  function resize(): void {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(1, height);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  // --- speech, blinks, gaze -------------------------------------------------------
  const morph = (name: string): number => (face?.morphTargetDictionary?.[name] ?? -1);
  let visemeIndex: Record<VisemeKey, number> = {} as Record<VisemeKey, number>;
  let blinkL = -1;
  let blinkR = -1;
  let browUp = -1;
  /** Look up the face shapes on the current witness's mesh. */
  function readFace(): void {
    visemeIndex = {
    sil: morph('AA_VI_00_Sil'), PP: morph('AA_VI_01_PP'), FF: morph('AA_VI_02_FF'), TH: morph('AA_VI_03_TH'),
    DD: morph('AA_VI_04_DD'), kk: morph('AA_VI_05_KK'), CH: morph('AA_VI_06_CH'), SS: morph('AA_VI_07_SS'),
    nn: morph('AA_VI_08_nn'), RR: morph('AA_VI_09_RR'), aa: morph('AA_VI_10_aa'), E: morph('AA_VI_11_E'),
    I: morph('AA_VI_12_I'), O: morph('AA_VI_13_O'), U: morph('AA_VI_14_U'),
    };
    blinkL = morph('AK_09_EyeBlinkLeft');
    blinkR = morph('AK_10_EyeBlinkRight');
    browUp = morph('AK_03_BrowInnerUp');
  }

  let lineIndex = 0;
  let speech: ReturnType<typeof visemeTrack> | null = null;
  let speechStart = 0;
  // The recorded line now playing, if any. While it plays, its own clock
  // drives the mouth; if it can't play (offline, blocked), the mouth
  // carries on with the page clock, silently.
  let voice: HTMLAudioElement | null = null;
  function stopVoice(): void {
    voice?.pause();
    voice = null;
  }
  playBtn.addEventListener('click', () => {
    const text = lines[lineIndex % lines.length] ?? '';
    lineIndex++;
    subtitle.textContent = text;
    const rec = timed.get(text);
    note.textContent = rec ? TIMED_NOTE : GUESSED_NOTE;
    speech = visemeTrack(text, rec?.words);
    speechStart = timer.getElapsed();
    stopVoice();
    if (rec) {
      const audio = new Audio(`${VOICE_HOST}${rec.id}.mp3`);
      voice = audio;
      // If it can't play, drop it and start the silent mouth from now.
      const giveUp = () => {
        if (voice !== audio) return;
        voice = null;
        speechStart = timer.getElapsed();
      };
      audio.addEventListener('error', giveUp);
      audio.play().catch(giveUp);
    }
    fadeTo('talk');
  });

  let nextBlink = 1.5;
  let blinkStart = -1;
  const headWorld = new THREE.Vector3();
  const look = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const qDelta = new THREE.Quaternion();
  const qTmp = new THREE.Quaternion();
  const qParent = new THREE.Quaternion();

  /** Turn a bone (in world space) by part of the angle between the body's
   *  facing and the camera, limited so it never cranks round. */
  function aim(bone: THREE.Object3D | null, share: number, limit: number): void {
    if (!bone) return;
    fromClip(bone);
    bone.getWorldPosition(headWorld);
    look.copy(camera.position).sub(headWorld).normalize();
    forward.set(0, 0, 1).applyQuaternion(body.quaternion);
    qDelta.setFromUnitVectors(forward, look);
    const angle = 2 * Math.acos(Math.min(1, Math.abs(qDelta.w)));
    const t = Math.min(1, limit / Math.max(angle, 1e-4)) * share;
    qDelta.slerp(qTmp.identity(), 1 - t);
    bone.getWorldQuaternion(qTmp);
    bone.parent?.getWorldQuaternion(qParent);
    bone.quaternion.copy(qParent.invert().multiply(qDelta).multiply(qTmp));
    aimed(bone);
  }

  const timer = new THREE.Timer();
  let frames = 0;
  let fpsTime = 0;
  if (firstId) await setPerson(firstId);
  if (!manifest.baked) {
    status.textContent = 'Room shown without its baked light (geometry check).';
    status.hidden = false;
  }
  root.querySelector('.proof')?.setAttribute('data-ready', '');

  renderer.setAnimationLoop(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.1);
    const t = timer.getElapsed();
    mixer.update(dt);

    if (face?.morphTargetInfluences) {
      const inf = face.morphTargetInfluences;
      for (const i of Object.values(visemeIndex)) if (i >= 0) inf[i] = 0;
      if (speech) {
        // A recorded line follows the audio's own clock: mouth at rest while
        // it loads, closed once it ends. Without audio, the page clock.
        let at = t - speechStart;
        if (voice) at = voice.ended ? Infinity : voice.currentTime > 0 ? voice.currentTime : -1;
        const weights = at < 0 ? {} : speech.at(at);
        if (weights) {
          for (const [k, v] of Object.entries(weights)) {
            const i = visemeIndex[k as VisemeKey];
            if (i >= 0) inf[i] = v;
          }
          if (browUp >= 0) inf[browUp] = 0.15;
        } else {
          speech = null;
          if (browUp >= 0) inf[browUp] = 0;
          fadeTo('listen');
        }
      }
      // Blinks every two to six seconds, each about 0.15 s.
      if (t > nextBlink && blinkStart < 0) blinkStart = t;
      let blink = 0;
      if (blinkStart >= 0) {
        const p = (t - blinkStart) / 0.16;
        blink = p < 0.5 ? p * 2 : Math.max(0, 2 - p * 2);
        if (p >= 1) {
          blinkStart = -1;
          nextBlink = t + 2 + Math.random() * 4;
        }
      }
      if (blinkL >= 0) inf[blinkL] = blink;
      if (blinkR >= 0) inf[blinkR] = blink;
      follow(inf, followers);
    }

    // Look at whoever is asking (the camera): mostly eyes, some head.
    body.updateMatrixWorld(true);
    aim(bones.head, 0.5, 0.35);
    bones.head?.updateMatrixWorld(true);
    aim(bones.leftEye, 1, 0.3);
    aim(bones.rightEye, 1, 0.3);

    renderer.render(scene, camera);

    frames++;
    fpsTime += dt;
    if (fpsTime >= 1) {
      fps.textContent = `${Math.round(frames / fpsTime)} fps · ${renderer.info.render.calls} draws`;
      frames = 0;
      fpsTime = 0;
    }
  });
}

/** glTF node names replace spaces and dots; match three's sanitising. */
function boneNode(name: string): string {
  return THREE.PropertyBinding.sanitizeNodeName(name);
}

function roomMaterial(src: THREE.MeshStandardMaterial, lightmap: THREE.Texture | null, scale: number): THREE.Material {
  const extras = src.userData as { kind?: string };
  // A tinted texture arrives with the tint as its base colour factor.
  const color = src.color.clone();
  switch (extras.kind) {
    case 'glass':
      return new THREE.MeshStandardMaterial({ color, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.15, depthWrite: false });
    case 'unlit':
      return new THREE.MeshBasicMaterial({ color, toneMapped: false });
    default:
      return new THREE.MeshBasicMaterial({
        name: src.name,
        color,
        map: src.map,
        lightMap: lightmap,
        // three divides light maps by π; the PNG holds light ÷ scale.
        lightMapIntensity: lightmap ? Math.PI * scale : 1,
      });
  }
}
