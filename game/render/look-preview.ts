// A small live 3D view of the player's own look, for the look picker on the
// career screen (game/ui/look-picker.ts): the chosen body, breathing, in
// the courtroom's light, with the hair colour, skin tone and beard the
// player picked. "In robes" shows them gowned as on the bench or at the bar
// of a robed court.
//
// ?lookshot=<id> opens it full screen on its own (with &hair=, &skin=,
// &beard=0/1, &robe=1 and &frame=body), for tools/look-shots.cjs, which
// makes the picker's pictures (public/looks/<id>.webp).

import * as THREE from 'three';
import { Person, type Look } from './person.ts';
import { addLiveLight, makeLoaders, makeRenderer } from './room.ts';
import { lessMotion } from '../settings.ts';

export type Frame = 'face' | 'body';

export class LookPreview {
  readonly el: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(24, 1, 0.05, 20);
  private loaders: ReturnType<typeof makeLoaders>;
  person: Person | null = null;
  /** the latest load asked for: an older one that finishes late is dropped */
  private wanted = 0;
  private frame: Frame = 'face';
  private robe = false;
  private raf = 0;
  private last = 0;
  private disposed = false;
  private resize: ResizeObserver;
  /** Called once it has ended itself (its element left the page). */
  onGone: (() => void) | null = null;
  private wasShown = false;

  private base: string;

  constructor(base: string, frame: Frame = 'face') {
    this.base = base;
    this.frame = frame;
    this.el = document.createElement('div');
    this.el.className = 'look-preview';
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    this.el.append(canvas);
    this.renderer = makeRenderer(canvas);
    this.loaders = makeLoaders(this.renderer, base);
    this.scene.background = new THREE.Color('#2a2622');
    addLiveLight(this.scene, new THREE.Vector3(0, 1.4, 0), this.renderer);
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(this.el);
    const tick = (t: number) => {
      if (this.disposed) return;
      // the tab or the screen went: free the GPU
      if (this.el.isConnected) this.wasShown = true;
      else if (this.wasShown) {
        this.dispose();
        this.onGone?.();
        return;
      }
      const dt = this.last ? Math.min(0.1, (t - this.last) / 1000) : 0;
      this.last = t;
      // still for reduced motion: one pose, no breathing
      if (this.person && !lessMotion()) this.person.update(dt);
      this.renderer.render(this.scene, this.camera);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  /** Show a look; resolves once it's on screen (or failed to load). */
  async show(id: string, look: Look): Promise<void> {
    const n = ++this.wanted;
    this.el.dataset.loading = '';
    delete this.el.dataset.ready;
    const p = await Person.load(this.loaders.loader, `${this.base}proof/`, id, look).catch(() => null);
    if (this.disposed || n !== this.wanted) {
      p?.dispose();
      return;
    }
    this.person?.dispose();
    this.person = p;
    delete this.el.dataset.loading;
    if (!p) return;
    p.place([0, 0, 0], [0, 0, 5]);
    p.setRobe(this.robe);
    p.update(0.01);
    this.scene.add(p.body);
    this.fit();
    this.el.dataset.ready = '';
  }

  setRobe(on: boolean): void {
    this.robe = on;
    this.person?.setRobe(on);
  }

  setFrame(frame: Frame): void {
    this.frame = frame;
    this.fit();
  }

  /** Frame the head and shoulders, or the whole person, whatever their height. */
  private fit(): void {
    const w = this.el.clientWidth || 1;
    const h = this.el.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    const head = this.person ? this.person.headPosition(new THREE.Vector3()) : new THREE.Vector3(0, 1.6, 0);
    if (this.frame === 'face') {
      // from the crown of the head down to the chest
      const top = head.y + 0.28;
      const bottom = head.y - 0.4;
      const mid = (top + bottom) / 2;
      const dist = (top - bottom) / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) / Math.min(1, this.camera.aspect * 1.25);
      this.camera.position.set(0.18 * dist, mid + 0.02, dist);
      this.camera.lookAt(0, mid, 0);
    } else {
      const top = head.y + 0.22;
      const mid = top / 2;
      const dist = (top + 0.1) / 2 / Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) / Math.min(1, this.camera.aspect * 1.6);
      this.camera.position.set(0.25 * dist, mid + 0.1, dist);
      this.camera.lookAt(0, mid, 0);
    }
    this.camera.updateProjectionMatrix();
    // eyes on the viewer
    if (this.person) this.person.lookAt = this.camera.position.clone();
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resize.disconnect();
    this.person?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.el.remove();
  }
}

/** ?lookshot=<id>: the preview alone, filling the page, for screenshots. */
export function startLookShot(app: HTMLElement): void {
  const q = new URLSearchParams(location.search);
  const id = q.get('lookshot') ?? 'player_a';
  const view = new LookPreview(import.meta.env.BASE_URL, q.get('frame') === 'body' ? 'body' : 'face');
  view.el.classList.add('look-preview--shot');
  app.replaceChildren(view.el);
  view.setRobe(q.get('robe') === '1');
  const look: Look = {};
  if (q.get('hair')) look.hair = `#${q.get('hair')}`;
  if (q.get('skin')) look.skin = `#${q.get('skin')}`;
  if (q.get('beard')) look.beard = q.get('beard') === '1';
  void view.show(id, look);
  // ?debug3d lets a test look inside
  if (q.has('debug3d')) Object.assign(window, { otrLook: view });
}
