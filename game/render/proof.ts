// Pipeline proof: the baked courtroom corner and one talking witness.
// Opened with ?proof=1 (or the link on the title card). It loads only when
// asked for, so the text game never downloads three.js.
//
// The room is drawn unlit with its baked lightmap (MeshBasicMaterial: the
// surface texture × the Cycles lighting), like Lombard's shop. The witness
// is lit live by a sky light, the low winter sun and a soft environment, so
// she can move. Mouth shapes come from the text for now (placeholder timing
// until recorded voice lines arrive, which will bring exact timings).

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { el } from '../ui/dom.ts';
import { visemeTrack, type VisemeKey } from './visemes.ts';

interface CornerManifest {
  lightmapScale: number;
  baked: boolean;
  files: { glb: string; lightmap: string };
  witness: [number, number, number];
  cameras: { name: string; position: [number, number, number]; target: [number, number, number]; fov: number }[];
}

interface PersonManifest {
  glb: string;
  morphs: string[];
  clips: string[];
  bones: { head: string; neck: string; leftEye: string; rightEye: string };
}

// Lines from case 1 (Amira Haddad, the night dispatcher, on the stand).
const LINES = [
  'Night dispatcher at Swiftbite Delivery. I keep track of our drivers.',
  'Drop-off confirmed at 1170 Ferry Street, 11:38. Next ping at 11:41, still on Ferry.',
  'Six, seven minutes driving. On foot in that cold, twenty.',
  "Drivers don't leave their phones. It's how they get paid.",
];

const CAMERA_LABELS: Record<string, string> = { counsel: 'From counsel table', close: 'Close-up', wide: 'Wide' };

export async function startProof(root: HTMLElement): Promise<void> {
  const base = import.meta.env.BASE_URL;
  const canvas = el('canvas', { class: 'proof__canvas' }) as HTMLCanvasElement;
  const status = el('p', { class: 'proof__status', role: 'status' }, 'Loading the courtroom…');
  const subtitle = el('p', { class: 'proof__subtitle', 'aria-live': 'polite' });
  const speaker = el('p', { class: 'proof__speaker' }, 'Amira Haddad · night dispatcher');
  const playBtn = el('button', { class: 'btn btn--primary', type: 'button', disabled: '' }, 'Play a line');
  const camBar = el('div', { class: 'proof__cams', role: 'group', 'aria-label': 'Camera' });
  const fps = el('span', { class: 'proof__fps' });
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
        el('div', { class: 'proof__line' }, speaker, subtitle),
        playBtn,
        el('p', { class: 'proof__note' }, 'Pipeline test. No voice yet: the mouth follows the words with placeholder timing.'),
        status,
      ),
    ),
  );

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Matches the Cycles previews (AgX at +0.74 EV ≈ ACES at exposure 1).
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;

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
  let person: PersonManifest;
  try {
    [manifest, person] = await Promise.all([
      fetch(`${dir}court/corner.json`).then((r) => r.json() as Promise<CornerManifest>),
      fetch(`${dir}people/haddad.json`).then((r) => r.json() as Promise<PersonManifest>),
    ]);
  } catch {
    status.textContent = 'Could not load the test files. Check the connection and reload.';
    return;
  }

  const [room, lightmap, witness] = await Promise.all([
    loader.loadAsync(`${dir}court/${manifest.files.glb}`),
    manifest.baked ? ktx2.loadAsync(`${dir}court/${manifest.files.lightmap}`) : Promise.resolve(null),
    loader.loadAsync(`${dir}people/${person.glb}`),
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
  const body = witness.scene;
  body.position.copy(w);
  scene.add(body);
  let face: THREE.Mesh | null = null;
  body.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isMesh) return;
    mesh.frustumCulled = false;
    if (mesh.morphTargetDictionary && Object.keys(mesh.morphTargetDictionary).length) face = mesh;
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
    m.roughness = kind === 'skin' ? 0.55 : 0.75;
    m.metalness = 0;
  });
  const bones = {
    head: body.getObjectByName(boneNode(person.bones.head)) ?? null,
    leftEye: body.getObjectByName(boneNode(person.bones.leftEye)) ?? null,
    rightEye: body.getObjectByName(boneNode(person.bones.rightEye)) ?? null,
  };

  const mixer = new THREE.AnimationMixer(body);
  const clip = (name: string) => witness.animations.find((a) => a.name === name);
  const actions: Record<string, THREE.AnimationAction> = {};
  for (const name of person.clips) {
    const c = clip(name);
    if (c) actions[name] = mixer.clipAction(c);
  }
  let current = actions.listen ?? actions.idle;
  current?.play();
  const fadeTo = (name: string) => {
    const next = actions[name];
    if (!next || next === current) return;
    next.reset().play();
    if (current) next.crossFadeFrom(current, 0.6, false);
    current = next;
  };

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
  // Face the witness towards counsel table (the first camera).
  const first = manifest.cameras[0];
  if (first) body.lookAt(first.position[0], body.position.y, first.position[2]);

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
  const visemeIndex: Record<VisemeKey, number> = {
    sil: morph('AA_VI_00_Sil'), PP: morph('AA_VI_01_PP'), FF: morph('AA_VI_02_FF'), TH: morph('AA_VI_03_TH'),
    DD: morph('AA_VI_04_DD'), kk: morph('AA_VI_05_KK'), CH: morph('AA_VI_06_CH'), SS: morph('AA_VI_07_SS'),
    nn: morph('AA_VI_08_nn'), RR: morph('AA_VI_09_RR'), aa: morph('AA_VI_10_aa'), E: morph('AA_VI_11_E'),
    I: morph('AA_VI_12_I'), O: morph('AA_VI_13_O'), U: morph('AA_VI_14_U'),
  };
  const blinkL = morph('AK_09_EyeBlinkLeft');
  const blinkR = morph('AK_10_EyeBlinkRight');
  const browUp = morph('AK_03_BrowInnerUp');

  let lineIndex = 0;
  let speech: ReturnType<typeof visemeTrack> | null = null;
  let speechStart = 0;
  playBtn.removeAttribute('disabled');
  playBtn.addEventListener('click', () => {
    const text = LINES[lineIndex % LINES.length] ?? '';
    lineIndex++;
    subtitle.textContent = text;
    speech = visemeTrack(text);
    speechStart = timer.getElapsed();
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
  }

  const timer = new THREE.Timer();
  let frames = 0;
  let fpsTime = 0;
  status.textContent = manifest.baked ? '' : 'Room shown without its baked light (geometry check).';
  status.hidden = manifest.baked;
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
        const weights = speech.at(t - speechStart);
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
