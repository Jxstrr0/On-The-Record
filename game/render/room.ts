// Shared loading for the baked rooms (art/court/*.py, packed by
// tools/pack.mjs): the renderer, the loaders, and the room itself drawn
// unlit with its lightmap (surface texture × baked light), like Lombard.

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { lighterFiles } from '../settings.ts';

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
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // The same tone curve as the Cycles previews (AgX at +0.74 EV, and
  // 2^0.74 ≈ 1.67), so the game looks like the art build. ACES, used before,
  // crushed dark colours (carpets, gowns) to near black.
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.67;
  return renderer;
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

/** Load a baked room (and its props, if it has any) into one group. */
export async function loadRoom(
  renderer: THREE.WebGLRenderer,
  loaders: { loader: GLTFLoader; ktx2: KTX2Loader },
  dir: string,
  manifest: RoomManifest,
): Promise<THREE.Group> {
  const { loader, ktx2 } = loaders;
  // Phones take the half-size light (the same picture, a quarter of the
  // pixels) and the props with half-size textures.
  const small = lighterFiles();
  const light = (small && manifest.files.lightmapSmall) || manifest.files.lightmap;
  const propsFile = (small && manifest.files.propsSmall) || manifest.files.props;
  const [room, lightmap, props] = await Promise.all([
    loader.loadAsync(`${dir}${manifest.files.glb}`),
    manifest.baked ? ktx2.loadAsync(`${dir}${light}`) : Promise.resolve(null),
    propsFile ? loader.loadAsync(`${dir}${propsFile}`) : Promise.resolve(null),
  ]);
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
  // A soft environment for skin and fabric sheen.
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
  pmrem.dispose();
}
