// The 3D office: the career's home screen. A baked room (art/office/*.py)
// with tappable objects (case file, laptop, phone, case board, record wall,
// shelf, door). Tapping one glides the camera there and tells the screen
// what was picked. The record wall hangs a framed result for every case on
// the record.
//
// Loaded on demand, so the text game never downloads three.js.

import * as THREE from 'three';
import { Person } from './person.ts';
import { addLiveLight, loadRoom, makeLoaders, makeRenderer, type Mark, type RoomCamera, type RoomManifest } from './room.ts';

export interface OfficeObject {
  name: string;
  label: string;
  at: THREE.Vector3Tuple;
  radius: number;
  camera: string;
  action: string;
}

interface OfficeManifest extends RoomManifest {
  objects: OfficeObject[];
  record: { origin: THREE.Vector3Tuple; normal: THREE.Vector3Tuple; width: number; height: number };
  /** Places on the shelves for mementos, filled in order (art/office/mementos.py). */
  mementos?: { file: string; slots: { at: THREE.Vector3Tuple; turn: number }[] };
  /** Where the firm's name goes on the reception wall (the stage 4 suite only). */
  sign?: { centre: THREE.Vector3Tuple; normal: THREE.Vector3Tuple; width: number; height: number };
  /** The staff's seats at their desks, by staff id (the stage 4 suite only). */
  marks?: Record<string, Mark>;
}

/** One framed result on the record wall. */
export interface Frame {
  title: string;
  /** "Won", "Partial result", "Lost". */
  outcome: 'win' | 'partial' | 'loss';
  label: string;
  memento: string;
}

type Cam = RoomCamera & { aspect?: number };

const OUTCOME_TEXT = { win: 'WON', partial: 'PARTIAL', loss: 'LOST' } as const;

export class OfficeView {
  readonly el: HTMLElement;
  readonly objects: OfficeObject[];
  /** Called when the player taps an object (after the camera arrives). */
  onPick: ((o: OfficeObject) => void) | null = null;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(45, 1, 0.05, 80);
  private cams = new Map<string, Cam>();
  private shot: Cam | null = null;
  private from = { pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 45 };
  private to = { pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: 45 };
  private glide = 1;
  private target = new THREE.Vector3();
  private timer = new THREE.Timer();
  private resize: ResizeObserver;
  private disposed = false;
  private frames = new THREE.Group();
  private shelf = new THREE.Group();
  private sign: THREE.Mesh | null = null;
  private staff = new Map<string, Person>();
  private staffWanted = new Set<string>();
  private base = '';
  private signText = '';
  private models: Promise<THREE.Object3D | null> | null = null;
  private loaders: ReturnType<typeof makeLoaders> | null = null;
  private dir = '';
  private manifest: OfficeManifest;
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private pointer = new THREE.Vector2();
  private ray = new THREE.Raycaster();
  /** Draw only when something changes (behind the menus the room is still). */
  private idle = false;
  private dirty = true;
  /** How far the shot's subject is lifted on tall screens (0 = as designed). */
  private lift = 0;
  /** How far the shot's subject is moved left on wide screens, clear of a panel on the right. */
  private shift = 0;

  private constructor(el: HTMLElement, canvas: HTMLCanvasElement, manifest: OfficeManifest) {
    this.el = el;
    this.manifest = manifest;
    this.objects = manifest.objects;
    this.renderer = makeRenderer(canvas);
    for (const c of manifest.cameras) this.cams.set(c.name, c);
    this.scene.background = new THREE.Color('#b9c6d6');
    this.scene.add(this.frames, this.shelf);
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(el);
    canvas.addEventListener('click', (e) => this.tap(e));
  }

  /**
   * Open a room. `idle` draws a frame only while the camera glides or the
   * view resizes (the set behind the menus, game/ui/scene.ts); `interactive:
   * false` ignores taps on the room.
   */
  static async open(base: string, room = 'office1', opts: { idle?: boolean; interactive?: boolean } = {}): Promise<OfficeView> {
    const canvas = document.createElement('canvas');
    canvas.className = 'office__canvas';
    const el = document.createElement('div');
    el.className = 'office__view';
    el.append(canvas);
    const dir = `${base}proof/court/`;
    const manifest = (await fetch(`${dir}${room}.json`).then((r) => {
      if (!r.ok) throw new Error('No office');
      return r.json();
    })) as OfficeManifest;
    const view = new OfficeView(el, canvas, manifest);
    view.idle = !!opts.idle;
    if (opts.interactive === false) canvas.style.pointerEvents = 'none';
    const loaders = makeLoaders(view.renderer, base);
    view.loaders = loaders;
    view.dir = dir;
    view.base = base;
    const group = await loadRoom(view.renderer, loaders, dir, manifest);
    view.scene.add(group);
    addLiveLight(view.scene, new THREE.Vector3(0, 1, 0), view.renderer);
    view.go('wide', true);
    view.start();
    return view;
  }

  /** Glide (or cut) to a named camera. */
  go(name: string, cut = false): void {
    const c = this.cams.get(name) ?? this.cams.get('wide');
    if (!c) return;
    this.shot = c;
    this.from.pos.copy(this.camera.position);
    this.from.target.copy(this.target);
    this.from.fov = this.camera.fov;
    this.to.pos.set(...c.position);
    this.to.target.set(...c.target);
    this.to.fov = this.fovFor(c);
    this.glide = cut || this.reduced ? 1 : 0;
    if (this.glide === 1) this.apply(1);
  }

  /**
   * Lift the shot's subject up the screen by a share of its height (0 to
   * 0.6), for tall screens where menus cover the bottom, and/or move it left
   * by a share of the width (0 to 0.6), for wide screens with a panel on the
   * right. Uses a view offset, so the camera's position and framing in the
   * manifest don't change.
   */
  setLift(s: number, shift = 0): void {
    this.lift = Math.min(0.6, Math.max(0, s));
    this.shift = Math.min(0.6, Math.max(0, shift));
    this.fit();
  }

  /** Pick an object by name, as if tapped (for the buttons under the view). */
  pick(name: string): void {
    const o = this.objects.find((x) => x.name === name);
    if (!o) return;
    this.go(o.camera);
    const wait = this.reduced ? 0 : 700;
    window.setTimeout(() => this.onPick?.(o), wait);
  }

  private tap(e: MouseEvent): void {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.pointer, this.camera);
    // nearest object whose sphere the tap passes through
    let best: OfficeObject | null = null;
    let bestDist = Infinity;
    const sphere = new THREE.Sphere();
    const hit = new THREE.Vector3();
    for (const o of this.objects) {
      sphere.set(new THREE.Vector3(...o.at), o.radius);
      if (this.ray.ray.intersectSphere(sphere, hit)) {
        const d = hit.distanceTo(this.ray.ray.origin);
        if (d < bestDist) {
          bestDist = d;
          best = o;
        }
      }
    }
    if (best) this.pick(best.name);
  }

  /** Hang a frame on the record wall for every case on the record. */
  setRecord(frames: Frame[]): void {
    for (const m of [...this.frames.children]) {
      const mesh = m as THREE.Mesh;
      mesh.geometry.dispose();
      for (const mat of mesh.material as THREE.MeshBasicMaterial[]) {
        mat.map?.dispose();
        mat.dispose();
      }
    }
    this.frames.clear();
    const rec = this.manifest.record;
    const cols = 4;
    const fw = 0.46;
    const fh = 0.35;
    const gapX = (rec.width - cols * fw) / (cols + 1);
    const rows = Math.max(1, Math.ceil(frames.length / cols));
    const gapY = Math.max(0.08, (rec.height - rows * fh) / (rows + 1));
    // Frames lie flat on the wall, facing out along its normal.
    const normal = new THREE.Vector3(...rec.normal);
    // Left to right as you face the wall, whichever wall it is.
    const across = new THREE.Vector3(0, 1, 0).cross(normal).normalize();
    const o = new THREE.Vector3(...rec.origin);
    frames.forEach((f, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      // each row is centred on the board, so a short row doesn't hang to one side
      const inRow = Math.min(cols, frames.length - row * cols);
      const x = (col - (inRow - 1) / 2) * (fw + gapX);
      const y = rec.height - gapY - row * (fh + gapY) - fh / 2;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.025), this.frameMaterials(f));
      mesh.position.copy(o).addScaledVector(across, x).add(new THREE.Vector3(0, y, 0)).addScaledVector(normal, 0.0125);
      mesh.lookAt(mesh.position.clone().add(normal));
      // a slight hand-hung tilt
      mesh.rotateZ(((i * 37) % 5 - 2) * 0.004);
      this.frames.add(mesh);
    });
    this.dirty = true;
  }

  /** Put a memento on the shelves for each id, in order. A memento with no
   *  model yet shows as a wrapped parcel. */
  async setMementos(ids: string[]): Promise<void> {
    const spec = this.manifest.mementos;
    if (!spec || !this.loaders) return;
    this.models ??= this.loaders.loader
      .loadAsync(`${this.dir}${spec.file}`)
      .then((g) => g.scene)
      .catch(() => null);
    const models = await this.models;
    if (!models || this.disposed) return;
    // The copies share the models' geometry and materials, so clearing is enough.
    this.shelf.clear();
    ids.slice(0, spec.slots.length).forEach((id, i) => {
      const src = models.getObjectByName(id) ?? models.getObjectByName('parcel');
      if (!src) return;
      // The copy keeps its own transform (packing stores one); the holder places it.
      const copy = src.clone();
      const slot = spec.slots[i]!;
      const holder = new THREE.Group();
      holder.position.set(...slot.at);
      // a little variety in how each was set down
      holder.rotation.set(0, THREE.MathUtils.degToRad(slot.turn + ((i * 53) % 13) - 6), 0);
      // a touch larger than life, so they read on a phone
      holder.scale.setScalar(1.4);
      holder.add(copy);
      copy.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (m) m.metalness = Math.min(m.metalness, 0.3);
      });
      this.shelf.add(holder);
    });
    this.dirty = true;
  }

  /**
   * Write the firm's name on the reception wall, in bronze letters with
   * "Barristers & Solicitors" under it. Does nothing in a room with no sign;
   * an empty name (not chosen yet) leaves the wall bare.
   */
  setSign(name: string): void {
    const spec = this.manifest.sign;
    const text = name.trim();
    if (!spec || text === this.signText) return;
    this.signText = text;
    if (this.sign) {
      this.sign.geometry.dispose();
      const m = this.sign.material as THREE.MeshStandardMaterial;
      m.map?.dispose();
      m.dispose();
      this.scene.remove(this.sign);
      this.sign = null;
    }
    if (text) {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.width, spec.height), signMaterial(text, spec.width / spec.height));
      const normal = new THREE.Vector3(...spec.normal);
      mesh.position.set(...spec.centre).addScaledVector(normal, 0.004);
      mesh.lookAt(mesh.position.clone().add(normal));
      this.sign = mesh;
      this.scene.add(mesh);
    }
    this.dirty = true;
  }

  /**
   * Seat the firm's staff at their desks: one 3D person for each id with a
   * seat in the room (staff not hired yet leave their desk empty). Others
   * already seated who aren't in the list get up and go.
   */
  async setStaff(ids: string[]): Promise<void> {
    const marks = this.manifest.marks ?? {};
    this.staffWanted = new Set(ids.filter((id) => id in marks));
    for (const [id, p] of this.staff) {
      if (this.staffWanted.has(id)) continue;
      p.dispose();
      this.staff.delete(id);
      this.dirty = true;
    }
    const loader = this.loaders?.loader;
    if (!loader) return;
    await Promise.all(
      [...this.staffWanted]
        .filter((id) => !this.staff.has(id))
        .map(async (id) => {
          try {
            const p = await Person.load(loader, `${this.base}proof/`, id);
            // Gone, asked to leave, or already seated by an earlier call while this loaded.
            if (this.disposed || !this.staffWanted.has(id) || this.staff.has(id)) {
              p.dispose();
              return;
            }
            const m = marks[id]!;
            p.place(m.feet, m.face, m.seated);
            // pose them once, so a still view (behind the menus) shows them seated
            p.update(0.01);
            if (m.seated) settleInChair(p.body, m);
            this.staff.set(id, p);
            this.scene.add(p.body);
            this.dirty = true;
          } catch {
            // No 3D person for them yet: the desk stays empty.
          }
        }),
    );
  }

  private frameMaterials(f: Frame): THREE.Material[] {
    const w = 512;
    const h = 390;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    if (g) {
      // black frame, ivory mat, the result printed like a certificate
      g.fillStyle = '#1d1c1a';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#faf9f5';
      g.fillRect(22, 22, w - 44, h - 44);
      g.strokeStyle = '#c9c4b8';
      g.lineWidth = 2;
      g.strokeRect(44, 44, w - 88, h - 88);
      g.fillStyle = f.outcome === 'win' ? '#7b3fc4' : f.outcome === 'partial' ? '#9a7444' : '#5c5f64';
      g.font = '700 64px "Space Grotesk", system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(OUTCOME_TEXT[f.outcome], w / 2, 128);
      g.fillStyle = '#141413';
      g.font = '600 44px "Space Grotesk", system-ui, sans-serif';
      wrap(g, f.title, w / 2, 200, w - 110, 48);
      g.fillStyle = '#5c5f64';
      g.font = '400 28px "Space Grotesk", system-ui, sans-serif';
      wrap(g, f.label, w / 2, 300, w - 110, 32);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const edge = new THREE.MeshBasicMaterial({ color: '#1d1c1a' });
    const face = new THREE.MeshBasicMaterial({ map: tex });
    // BoxGeometry faces: +x, -x, +y, -y, +z (front), -z
    return [edge, edge, edge, edge, face, edge];
  }

  private fovFor(c: Cam): number {
    const w = this.el.clientWidth || 1;
    const h = this.el.clientHeight || 1;
    const aspect = w / h;
    const designed = c.aspect ?? 16 / 9;
    const v = THREE.MathUtils.degToRad(c.fov);
    const hDesigned = 2 * Math.atan(Math.tan(v / 2) * designed);
    const need = 2 * Math.atan(Math.tan((hDesigned * 0.8) / 2) / aspect);
    const fov = Math.min(Math.max(v, need), THREE.MathUtils.degToRad(80));
    // With a lift the field of view spans the taller virtual screen: widen it
    // so the visible part keeps the same scale.
    return THREE.MathUtils.radToDeg(this.lift > 0 ? 2 * Math.atan(Math.tan(fov / 2) * (1 + this.lift)) : fov);
  }

  private fit(): void {
    const w = this.el.clientWidth || 1;
    const h = this.el.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = (w * (1 + this.shift)) / (h * (1 + this.lift));
    // A bigger virtual screen with the top (lift) or left (shift) part cut
    // off: the subject (the centre of the virtual screen) rides up by half
    // the extra height, or left by half the extra width.
    if (this.lift > 0 || this.shift > 0) this.camera.setViewOffset(w * (1 + this.shift), h * (1 + this.lift), w * this.shift, h * this.lift, w, h);
    else this.camera.clearViewOffset();
    this.dirty = true;
    if (this.shot) {
      this.to.fov = this.fovFor(this.shot);
      if (this.glide >= 1) this.apply(1);
    }
    this.camera.updateProjectionMatrix();
  }

  private apply(k: number): void {
    // ease in and out
    const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    this.camera.position.lerpVectors(this.from.pos, this.to.pos, e);
    this.target.lerpVectors(this.from.target, this.to.target, e);
    this.camera.fov = this.from.fov + (this.to.fov - this.from.fov) * e;
    this.camera.lookAt(this.target);
    this.camera.updateProjectionMatrix();
    this.dirty = true;
  }

  private start(): void {
    this.renderer.setAnimationLoop(() => {
      if (this.disposed) return;
      this.timer.update();
      const dt = Math.min(this.timer.getDelta(), 0.1);
      if (this.glide < 1) {
        this.glide = Math.min(1, this.glide + dt / 0.8);
        this.apply(this.glide);
        this.dirty = true;
      }
      // The staff breathe and blink, except behind the menus, where the
      // room only draws when something changes.
      if (!this.idle && this.staff.size) {
        for (const p of this.staff.values()) p.update(dt);
        this.dirty = true;
      }
      if (this.idle && !this.dirty) return;
      this.dirty = false;
      this.renderer.render(this.scene, this.camera);
    });
  }

  dispose(): void {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    for (const p of this.staff.values()) p.dispose();
    this.staff.clear();
    this.resize.disconnect();
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats as THREE.MeshBasicMaterial[]) {
        for (const t of [m.map, m.lightMap]) t?.dispose();
        m.dispose();
      }
    });
    this.renderer.dispose();
    this.el.remove();
  }
}

/**
 * The seated clip was made for one body; on a taller or shorter one the hips
 * end up in front of the chair and the feet off the floor. Lower the person
 * until their feet rest on the floor, then slide them back until their hips
 * are over the chair (the mark is the chair's centre).
 */
function settleInChair(body: THREE.Object3D, mark: Mark): void {
  body.updateMatrixWorld(true);
  let pelvis: THREE.Object3D | null = null;
  let lowest = Infinity;
  const at = new THREE.Vector3();
  body.traverse((o) => {
    if (!(o as THREE.Bone).isBone) return;
    if (/^(pelvis|Bip01 Pelvis)$/i.test(o.name)) pelvis = o;
    if (/foot|ball|toe/i.test(o.name)) lowest = Math.min(lowest, o.getWorldPosition(at).y);
  });
  // an ankle sits about 8 cm off the floor
  if (Number.isFinite(lowest) && lowest > 0.09) body.position.y -= lowest - 0.08;
  if (pelvis) {
    const hips = (pelvis as THREE.Object3D).getWorldPosition(at);
    body.position.x += mark.feet[0] - hips.x;
    body.position.z += mark.feet[2] - hips.z;
  }
}

/** The firm's name as raised bronze letters: the name as large as fits on
 *  one line, a rule, and "Barristers & Solicitors" in small capitals. */
function signMaterial(name: string, aspect: number): THREE.MeshStandardMaterial {
  const w = 2048;
  const h = Math.round(w / aspect);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (g) {
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    let size = Math.round(h * 0.52);
    const font = (px: number) => `600 ${px}px "Space Grotesk", system-ui, sans-serif`;
    g.font = font(size);
    // shrink a long name to fit the wall
    while (size > 40 && g.measureText(name).width > w * 0.94) {
      size -= 4;
      g.font = font(size);
    }
    const base = h * 0.6;
    // a dark edge under the letters reads as depth on the stone
    g.fillStyle = 'rgba(40, 28, 16, 0.55)';
    g.fillText(name, w / 2 + 4, base + 5);
    g.fillStyle = '#8a6a43';
    g.fillText(name, w / 2, base);
    g.fillRect(w * 0.38, h * 0.71, w * 0.24, Math.max(3, h * 0.012));
    g.font = `500 ${Math.round(h * 0.12)}px "Space Grotesk", system-ui, sans-serif`;
    if ('letterSpacing' in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${Math.round(h * 0.03)}px`;
    g.fillText('BARRISTERS & SOLICITORS', w / 2, h * 0.9);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.05, roughness: 0.35, metalness: 0.5 });
}

/** Centred text, wrapped to a width, at most three lines. */
function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, lh: number): void {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (g.measureText(next).width > width && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((l, i) => g.fillText(l, x, y + i * lh));
}
