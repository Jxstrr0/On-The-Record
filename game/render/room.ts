// Shared loading for the baked rooms (art/court/*.py, packed by
// tools/pack.mjs): the renderer, the loaders, and the room itself drawn
// unlit with its lightmap (surface texture × baked light), like Lombard.

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { NoGraphics, Progress, retry } from '../net.ts';
import { lighterFiles, settings } from '../settings.ts';

export interface Mark {
  feet: THREE.Vector3Tuple;
  face: THREE.Vector3Tuple;
  seated: boolean;
  /** A seated mark with a backrest: how far behind the mark (metres) the
   *  backrest's front face is, so the person sits clear of it. */
  back?: number;
}

export interface RoomCamera {
  name: string;
  position: THREE.Vector3Tuple;
  target: THREE.Vector3Tuple;
  fov: number;
}

export interface RoomManifest {
  lightmapScale: number;
  baked: boolean;
  /** lightmapSmall and propsSmall: the baked light and the props' textures
   *  at half size, for phones (tools/pack-lib.mjs). */
  files: { glb: string; lightmap: string; lightmapSmall?: string; props?: string; propsSmall?: string };
  marks?: Record<string, Mark>;
  cameras: RoomCamera[];
}

export function makeRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    throw new NoGraphics('No WebGL');
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, settings.detail === 'sharp' ? Infinity : learned));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // The same tone curve as the Cycles previews (AgX at +0.74 EV, and
  // 2^0.74 ≈ 1.67), so the game looks like the art build. ACES, used before,
  // crushed dark colours (carpets, gowns) to near black.
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.67;
  return renderer;
}

/** The sharpest picture this device has kept up with so far (FramePace), for the next room. */
let learned = Infinity;

/** Slower than this on average (ms a frame, about 40 a second) and the picture gives up some sharpness. */
const SLOW_MS = 25;
/** How long each measurement runs, in ms of frames. */
const WINDOW_MS = 1500;
/** Screens faster than about 105 Hz draw every second frame: a courtroom looks the same, and the phone stays cool. */
const SOONEST_MS = 9.5;
/** While nobody speaks and the camera holds, a room draws about 30 times a second, as the start screen does: half the work, and a cooler phone. */
const QUIET_MS = 29;
/** A quiet frame slower than this says the device can't manage even that: then it is judged as usual. */
const QUIET_SLOW_MS = 42;

/**
 * Keeps a room moving smoothly on a slow device: while frames come slower
 * than SLOW_MS it first gives up the panels' frosted glass, then draws at a
 * lower resolution, a step at a time, down to half.
 * If a step doesn't help (the phone itself is holding frames back, as in
 * low-power mode) it is undone and the picture stays sharp. Never with 3D
 * detail on Sharp: that player asked for sharp.
 */
export class FramePace {
  private last = 0;
  private sum = 0;
  private frames = 0;
  private settled = false;
  private before: { ratio: number; ms: number } | null = null;
  private readonly floor: number;
  private readonly renderer: THREE.WebGLRenderer;

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
    this.floor = Math.max(0.75, Math.min(window.devicePixelRatio, 2) / 2);
  }

  /** Call once a frame, before drawing: false to sit this one out. `busy`: still loading, so don't judge by it.
   *  `quiet`: nobody is speaking and the camera holds, so fewer frames will do. */
  due(now: number, busy = false, quiet = false): boolean {
    const ms = now - this.last;
    if (ms < (quiet ? QUIET_MS : SOONEST_MS)) return false;
    this.last = now;
    // Back from a hidden tab, in the middle of a load, or held back on purpose: start measuring again.
    if (busy || ms > 250 || (quiet && ms < QUIET_SLOW_MS)) {
      this.sum = 0;
      this.frames = 0;
      return true;
    }
    this.sum += ms;
    this.frames++;
    if (this.sum >= WINDOW_MS) {
      this.judge(this.sum / this.frames);
      this.sum = 0;
      this.frames = 0;
    }
    return true;
  }

  private judge(ms: number): void {
    if (this.settled || settings.detail === 'sharp') return;
    const ratio = this.renderer.getPixelRatio();
    if (this.before && ms > this.before.ms * 0.92) {
      // No faster for being softer: put it back and leave it.
      this.use(this.before.ratio);
      this.settled = true;
      return;
    }
    this.before = null;
    if (ms <= SLOW_MS) return;
    // The panels' frosted glass blurs the moving room again every frame: first let that go (style.css).
    const page = document.documentElement.dataset;
    if (!page.glass) {
      page.glass = 'plain';
      return;
    }
    if (ratio <= this.floor) return;
    this.before = { ratio, ms };
    this.use(Math.max(this.floor, ratio * 0.8));
  }

  private use(ratio: number): void {
    learned = ratio;
    this.renderer.setPixelRatio(ratio);
  }
}

/** How long a lost picture may take to come back before the room is opened again, in ms. */
const LOST_MS = 4000;

/**
 * A phone can take the graphics away while the game is in the background.
 * three.js sets itself up again when they come back, but the soft light on
 * people was drawn on the graphics card and comes back black: `restored` makes
 * it again. Some phones never hand them back: then `gone` opens the room anew.
 */
export function watchGraphics(renderer: THREE.WebGLRenderer, scene: THREE.Scene, restored: () => void, gone: () => void): () => void {
  const canvas = renderer.domElement;
  let timer = 0;
  const wait = (): void => {
    window.clearTimeout(timer);
    // Out of sight the browser may hold on to them: count from when the player is back.
    timer = window.setTimeout(() => (document.hidden ? wait() : gone()), LOST_MS);
  };
  const back = (): void => {
    window.clearTimeout(timer);
    softLight(scene, renderer);
    restored();
  };
  canvas.addEventListener('webglcontextlost', wait);
  canvas.addEventListener('webglcontextrestored', back);
  return () => {
    window.clearTimeout(timer);
    canvas.removeEventListener('webglcontextlost', wait);
    canvas.removeEventListener('webglcontextrestored', back);
  };
}

/** Send a model's pictures to the graphics card and build its shaders now, one
 *  at a time between frames, so it doesn't stop the room the moment it appears. */
export async function warm(renderer: THREE.WebGLRenderer, body: THREE.Object3D, camera: THREE.Camera, scene: THREE.Scene, off: () => boolean, restMs = 12): Promise<void> {
  const textures = new Set<THREE.Texture>();
  body.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    for (const mat of m ? [m].flat() : []) for (const v of Object.values(mat)) if (v instanceof THREE.Texture) textures.add(v);
  });
  for (const t of textures) {
    if (off()) return;
    renderer.initTexture(t);
    if (restMs) await new Promise((next) => setTimeout(next, restMs));
  }
  if (!off()) await renderer.compileAsync(body, camera, scene).catch(() => undefined);
}

/**
 * One texture transcoder for the whole game. Each KTX2Loader starts its own
 * web workers and keeps them until disposed, and every 3D screen used to make
 * a new one, so changing screens piled up workers (and three.js warned about
 * "multiple active KTX2 loaders"; playtest round 2, finding 34). What it
 * detects is the device's texture support, the same for every screen's
 * renderer, so the first renderer's answer serves them all.
 */
let sharedKtx2: KTX2Loader | null = null;

export function makeLoaders(renderer: THREE.WebGLRenderer, base: string): { loader: GLTFLoader; ktx2: KTX2Loader } {
  const ktx2 = (sharedKtx2 ??= new KTX2Loader().setTranscoderPath(`${base}basis/`).detectSupport(renderer));
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx2);
  return { loader, ktx2 };
}

export function roomMaterial(src: THREE.MeshStandardMaterial, lightmap: THREE.Texture | null, scale: number): THREE.Material {
  const extras = src.userData as { kind?: string };
  // A tinted texture arrives with the tint as its base colour factor.
  const color = src.color.clone();
  switch (extras.kind) {
    case 'glass':
      return new THREE.MeshStandardMaterial({ color, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.15, depthWrite: false });
    case 'unlit':
      // light fittings, and the view out of a window. Both sides draw: the
      // corner office's curved view is seen from inside its curve.
      return new THREE.MeshBasicMaterial({ color, map: src.map, toneMapped: false, side: THREE.DoubleSide });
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

/** A room's file list. */
export function roomManifest<T extends RoomManifest>(dir: string, room: string): Promise<T> {
  return retry(async () => {
    const r = await fetch(`${dir}${room}.json`);
    if (!r.ok) throw new Error(`No room "${room}"`);
    return (await r.json()) as T;
  });
}

/** Load a baked room (and its props, if it has any) into one group. */
export async function loadRoom(
  renderer: THREE.WebGLRenderer,
  loaders: { loader: GLTFLoader; ktx2: KTX2Loader },
  dir: string,
  manifest: RoomManifest,
  progress = new Progress(),
): Promise<THREE.Group> {
  const { loader, ktx2 } = loaders;
  // Phones take the half-size light (the same picture, a quarter of the
  // pixels) and the props with half-size textures.
  const small = lighterFiles();
  const light = (small && manifest.files.lightmapSmall) || manifest.files.lightmap;
  const propsFile = (small && manifest.files.propsSmall) || manifest.files.props;
  const [room, lightmap, props] = await Promise.all([
    progress.track((on) => retry(() => loader.loadAsync(`${dir}${manifest.files.glb}`, on))),
    manifest.baked ? progress.track((on) => retry(() => ktx2.loadAsync(`${dir}${light}`, on))) : Promise.resolve(null),
    propsFile ? progress.track((on) => retry(() => loader.loadAsync(`${dir}${propsFile}`, on))) : Promise.resolve(null),
  ]).catch((e: unknown) => {
    // The transcoder keeps a failed start of its own for good: make a new one next time.
    sharedKtx2?.dispose();
    sharedKtx2 = null;
    throw e;
  });
  if (lightmap) {
    lightmap.channel = 1;
    lightmap.flipY = false;
    lightmap.colorSpace = THREE.SRGBColorSpace;
  }
  const group = new THREE.Group();
  const converted = new Map<THREE.Material, THREE.Material>();
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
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
    if (map) map.anisotropy = aniso;
    if (mat.transparent) mesh.renderOrder = 2;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
  });
  group.add(room.scene);
  if (props) {
    // Props are lit live (they're small and the lightmap can't hold them).
    props.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const m = mesh.material as THREE.MeshStandardMaterial;
      m.metalness = Math.min(m.metalness, 0.3);
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
    });
    group.add(props.scene);
  }
  return group;
}

/** Light for the people and props (the room ignores it: it is unlit).
 *  The sun matches the bake's: low, from the clerestory on the left. */
export function addLiveLight(scene: THREE.Scene, focus: THREE.Vector3, renderer: THREE.WebGLRenderer): void {
  const hemi = new THREE.HemisphereLight('#fff3e2', '#8f8a82', 1.6);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight('#ffe6c7', 2.2);
  const sunDir = new THREE.Vector3(0.86, -0.62, -0.3).normalize();
  sun.position.copy(focus).addScaledVector(sunDir, -10);
  sun.target.position.copy(focus);
  scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#dfe8ff', 0.6);
  fill.position.set(focus.x + 2, focus.y + 3, focus.z + 6);
  fill.target.position.copy(focus);
  scene.add(fill, fill.target);
  softLight(scene, renderer);
}

/** A soft environment for skin and fabric sheen. */
function softLight(scene: THREE.Scene, renderer: THREE.WebGLRenderer): void {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  pmrem.dispose();
}
