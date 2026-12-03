// The home screen's live backdrop: the empty Provincial Court, seen from the
// gallery, with the camera drifting slowly like a held shot in a film. A
// mouse (on a computer) leans the view a little for depth.
//
// The room is the same baked file the trial uses (art/court/provincial.py),
// so loading it here also warms the browser's cache for the first trial.
// The shots are set here, not in the room's manifest, so rebaking the room
// never moves the home screen. Loaded on demand (game/ui/home.ts).

import * as THREE from 'three';
import { addLiveLight, loadRoom, makeLoaders, makeRenderer, type RoomManifest } from './room.ts';

interface Shot {
  position: THREE.Vector3Tuple;
  target: THREE.Vector3Tuple;
  /** Vertical field of view, degrees. */
  fov: number;
}

/** Wide screens: from the back right of the gallery, the windows' light on
 *  the left, the arms of Northmark to the right of centre (the menu sits on
 *  the left). */
export const WIDE_SHOT: Shot = { position: [2.6, 1.6, 4.4], target: [-1.3, 1.95, -3.4], fov: 40 };
/** Tall screens (phones): straight down the aisle, the arms in the clear
 *  band between the title (top) and the menu (bottom). */
export const TALL_SHOT: Shot = { position: [0.45, 1.55, 5.0], target: [0.1, 2.15, -3.4], fov: 58 };

/** One full sway of the drift, in seconds (slow on purpose). */
const DRIFT = { x: 0.32, y: 0.05, z: 0.22, px: 47, py: 31, pz: 61 };
/** At most this many frames a second: it's a backdrop, not a game. */
const FPS = 30;

export class Backdrop {
  readonly el: HTMLElement;
  private drawn = false;
  private ready: (() => void) | null = null;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 0.05, 80);
  private shot: Shot = WIDE_SHOT;
  private lean = new THREE.Vector2();
  private leanTo = new THREE.Vector2();
  private still: boolean;
  private resize: ResizeObserver;
  private disposed = false;
  private frame = 0;
  private last = 0;
  private start = performance.now();
  private pos = new THREE.Vector3();
  private aim = new THREE.Vector3();

  private constructor(el: HTMLElement, canvas: HTMLCanvasElement, still: boolean) {
    this.el = el;
    this.still = still;
    this.renderer = makeRenderer(canvas);
    // Soft and dim behind the menu: a lower pixel ratio costs nothing visible.
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.scene.background = new THREE.Color('#d9dde3');
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(el);
    window.addEventListener('pointermove', this.onPointer, { passive: true });
    document.addEventListener('visibilitychange', this.onVisible);
  }

  /** Build the backdrop. Rejects if WebGL or the room isn't available; the
   *  home screen then keeps its still picture. `still` draws one frame and
   *  stops (reduced motion). */
  static async open(base: string, still = false): Promise<Backdrop> {
    const canvas = document.createElement('canvas');
    canvas.className = 'backdrop__canvas';
    const el = document.createElement('div');
    el.className = 'backdrop';
    el.append(canvas);
    const dir = `${base}proof/court/`;
    const manifest = (await fetch(`${dir}provincial.json`).then((r) => {
      if (!r.ok) throw new Error('No courtroom');
      return r.json();
    })) as RoomManifest;
    const view = new Backdrop(el, canvas, still);
    const room = await loadRoom(view.renderer, makeLoaders(view.renderer, base), dir, manifest);
    if (view.disposed) return view;
    view.scene.add(room);
    // The room is baked; the chairs and papers on the tables are lit live.
    addLiveLight(view.scene, new THREE.Vector3(0, 1, 0), view.renderer);
    view.fit();
    view.loop(performance.now());
    return view;
  }

  /** Call back once the first frame is on screen (at once if it already is). */
  whenDrawn(done: () => void): void {
    if (this.drawn) done();
    else this.ready = done;
  }

  /** Which shot suits a width and height. */
  static shotFor(w: number, h: number): Shot {
    // Same switch as the layout in style.css (the .home wide-screen rule).
    return w / h < 1.1 || w < 640 ? TALL_SHOT : WIDE_SHOT;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resize.disconnect();
    window.removeEventListener('pointermove', this.onPointer);
    document.removeEventListener('visibilitychange', this.onVisible);
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      for (const m of [mesh.material].flat()) {
        for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
        m.dispose();
      }
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.el.remove();
  }

  private onPointer = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse') return;
    this.leanTo.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  };

  private onVisible = (): void => {
    // Hidden tabs don't draw; pick the drift up where the clock says.
    if (!document.hidden && !this.still && !this.disposed) {
      cancelAnimationFrame(this.frame);
      this.frame = requestAnimationFrame((t) => this.loop(t));
    }
  };

  private fit(): void {
    const w = this.el.clientWidth || 1;
    const h = this.el.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.shot = Backdrop.shotFor(w, h);
    this.camera.fov = this.shot.fov;
    this.camera.updateProjectionMatrix();
    if (this.still) this.draw(0);
  }

  private loop(now: number): void {
    if (this.disposed || document.hidden) return;
    if (!this.still) this.frame = requestAnimationFrame((t) => this.loop(t));
    if (now - this.last < 1000 / FPS - 2) return;
    this.last = now;
    this.draw((now - this.start) / 1000);
    if (!this.drawn) {
      this.drawn = true;
      this.ready?.();
      this.ready = null;
    }
  }

  private draw(t: number): void {
    const s = this.shot;
    const wave = (period: number) => Math.sin((t / period) * Math.PI * 2);
    // Ease toward where the mouse is, so the lean never jerks.
    this.lean.lerp(this.leanTo, 0.04);
    this.pos.set(
      s.position[0] + DRIFT.x * wave(DRIFT.px) + this.lean.x * 0.25,
      s.position[1] + DRIFT.y * wave(DRIFT.py) - this.lean.y * 0.08,
      s.position[2] + DRIFT.z * wave(DRIFT.pz),
    );
    this.aim.set(...s.target);
    this.camera.position.copy(this.pos);
    this.camera.lookAt(this.aim);
    this.renderer.render(this.scene, this.camera);
  }
}
