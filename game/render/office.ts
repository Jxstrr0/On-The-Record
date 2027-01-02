// The 3D office: the career's home screen. A baked room (art/office/*.py)
// with tappable objects (case file, laptop, phone, case board, record wall,
// shelf, door). Tapping one glides the camera there and tells the screen
// what was picked. The record wall hangs a framed result for every case on
// the record.
//
// Loaded on demand, so the text game never downloads three.js.

import * as THREE from 'three';
import { CaseBoardView, type BoardShow, type Pinboard } from './case-board.ts';
import { Person, type Look } from './person.ts';
import { StaffLife } from './staff-life.ts';
import { Visitor, visitorChair, type VisitorLine, type VisitorSpot } from './visitor.ts';
import { virtualScreen, type ScreenGap } from './framing.ts';
import { Progress } from '../net.ts';
import { addLiveLight, FramePace, loadRoom, makeLoaders, makeRenderer, roomManifest, warm, watchGraphics, type Mark, type RoomCamera, type RoomManifest } from './room.ts';
import { buildSupporterProps } from './supporter-props.ts';
import { lessMotion } from '../settings.ts';
import { isSupporter, onSupporter } from '../ui/supporter.ts';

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
  /** The record wall (the lawyer's offices; chambers have the judgments instead). */
  record?: { origin: THREE.Vector3Tuple; normal: THREE.Vector3Tuple; width: number; height: number };
  /** Where a case's notes and photos pin up (the stage 1 offices so far). */
  pinboard?: Pinboard;
  /** Chambers (art/office/chambers.py): a place on the shelves for each bound judgment, filled in order, the way their spines face, and the volume's size. */
  judgments?: { slots: THREE.Vector3Tuple[]; normal: THREE.Vector3Tuple; size: THREE.Vector3Tuple };
  /** Places on the shelves for mementos, filled in order (art/office/mementos.py). */
  mementos?: { file: string; slots: { at: THREE.Vector3Tuple; turn: number }[] };
  /** Where the firm's name goes on the reception wall (the stage 4 suite only). */
  sign?: { centre: THREE.Vector3Tuple; normal: THREE.Vector3Tuple; width: number; height: number };
  /** The staff's seats at their desks, by staff id (the stage 4 suite only). */
  marks?: Record<string, Mark>;
  /** The chair by the desk for whoever comes in to talk (visitor.ts), seen by
   *  the cameras "visitor_close", "visitor_close2" and "visitor_wide". */
  visitor?: VisitorSpot;
}

/** Who comes in to talk: their cast id, the 3D person who plays them and how they're dressed. */
export interface Guest {
  castId: string;
  person: string;
  look?: Look;
}

/** One bound judgment on the chambers shelves: the court it was given in (1 to 3). */
export interface Volume {
  court: number;
}

/** Each court's binding (navy, oxblood, slate), with a gilt band. */
const BINDING = ['#22324f', '#5e2622', '#2a2a30'];

/** One framed result on the record wall. */
export interface Frame {
  title: string;
  /** "Won", "Partial result", "Lost". */
  outcome: 'win' | 'partial' | 'loss';
  label: string;
  memento: string;
}

/** `exact`: the lens was worked out for this screen, so fovFor doesn't widen it. */
type Cam = RoomCamera & { aspect?: number; exact?: true };

/** The stage 4 shots that look at the staff's desks. */
const STAFF_SHOTS = new Set(['staff', 'reception', 'door']);

/** The shot goBoard works out for the screen, never one from the manifest. */
const BOARD_SHOT = 'caseboard';

/** The shot that looks at the firm's name on the reception wall, and how
 *  far it may back away (metres) so the whole sign fits a narrow phone
 *  screen: it backs into the open floor, which is clear for about 2 m. */
const SIGN_SHOT = 'reception';
const SIGN_BACK_MAX = 1.8;

const OUTCOME_TEXT = { win: 'WON', partial: 'PARTIAL', loss: 'LOST' } as const;

/**
 * How the framed results share the record wall's board (metres): four across
 * at full size while they fit, then more across and smaller, so every case of
 * a career stays on the board.
 */
export function wallGrid(count: number, width: number, height: number): { cols: number; rows: number; fw: number; fh: number; gapX: number; gapY: number } {
  const [w, h, gap] = [0.46, 0.35, 0.04];
  let best = { cols: 4, rows: 1, size: 0 };
  for (let cols = 4; cols <= Math.max(4, count); cols++) {
    const rows = Math.max(1, Math.ceil(count / cols));
    const size = Math.min(1, width / (cols * w + (cols + 1) * gap), height / (rows * h + (rows + 1) * gap));
    if (size > best.size) best = { cols, rows, size };
  }
  const { cols, rows, size } = best;
  const [fw, fh] = [w * size, h * size];
  return { cols, rows, fw, fh, gapX: (width - cols * fw) / (cols + 1), gapY: (height - rows * fh) / (rows + 1) };
}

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
  private volumes = new THREE.Group();
  private sign: THREE.Mesh | null = null;
  private staff = new Map<string, Person>();
  /** What each of the staff is doing at their desk (staff-life.ts). */
  private lives = new Map<string, StaffLife>();
  private staffWanted = new Set<string>();
  private base = '';
  private signText = '';
  private models: Promise<THREE.Object3D | null> | null = null;
  private loaders: ReturnType<typeof makeLoaders> | null = null;
  private dir = '';
  private manifest: OfficeManifest;
  private get reduced(): boolean {
    return lessMotion();
  }
  private pointer = new THREE.Vector2();
  private ray = new THREE.Raycaster();
  /** Draw only when something changes (behind the menus the room is still). */
  private idle = false;
  private dirty = true;
  /** How far the shot's subject is lifted on tall screens (0 = as designed). */
  private lift = 0;
  /** How far the shot's subject is moved left on wide screens, clear of a panel on the right. */
  private shift = 0;
  /** A Longlight Supporter's certificate and nameplate (supporter-props.ts), while shown. */
  private supporterProps: ReturnType<typeof buildSupporterProps> | null = null;
  private stopSupporter: (() => void) | null = null;
  /** The case's notes, photos and string, while a case with a board is open (case-board.ts). */
  private board: CaseBoardView | null = null;
  /** Who's in the visitor's chair, or on their way (one at a time). */
  private visitor: Visitor | null = null;
  private guest: { castId: string; ready: Promise<boolean> } | null = null;
  /** The camera is on the visitor (false: they're loaded, but still outside). */
  private meeting = false;
  /** Where the panels leave the room showing, for framing the visitor. */
  gap: () => ScreenGap | null = () => null;

  private constructor(el: HTMLElement, canvas: HTMLCanvasElement, manifest: OfficeManifest) {
    this.el = el;
    this.manifest = manifest;
    this.objects = manifest.objects;
    this.renderer = makeRenderer(canvas);
    for (const c of manifest.cameras) this.cams.set(c.name, c);
    this.scene.background = new THREE.Color('#b9c6d6');
    this.scene.add(this.frames, this.shelf, this.volumes);
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(el);
    canvas.addEventListener('click', (e) => this.tap(e));
  }

  /**
   * Open a room. `idle` draws a frame only while the camera glides or the
   * view resizes (the set behind the menus, game/ui/scene.ts); `interactive:
   * false` ignores taps on the room.
   */
  static async open(base: string, room = 'office1', opts: { idle?: boolean; interactive?: boolean; onProgress?: (share: number) => void } = {}): Promise<OfficeView> {
    const canvas = document.createElement('canvas');
    canvas.className = 'office__canvas';
    const el = document.createElement('div');
    el.className = 'office__view';
    el.append(canvas);
    const dir = `${base}proof/court/`;
    const manifest = await roomManifest<OfficeManifest>(dir, room);
    const view = new OfficeView(el, canvas, manifest);
    view.idle = !!opts.idle;
    if (opts.interactive === false) canvas.style.pointerEvents = 'none';
    const loaders = makeLoaders(view.renderer, base);
    view.loaders = loaders;
    view.dir = dir;
    view.base = base;
    const group = await loadRoom(view.renderer, loaders, dir, manifest, new Progress(opts.onProgress)).catch((e: unknown) => {
      view.dispose();
      throw e;
    });
    view.scene.add(group);
    if (manifest.visitor?.chair) view.scene.add(visitorChair(manifest.visitor));
    addLiveLight(view.scene, new THREE.Vector3(0, 1, 0), view.renderer);
    // A Longlight Supporter's thank-you, kept in step with the answer.
    view.setSupporter(isSupporter());
    view.stopSupporter = onSupporter((yes) => view.setSupporter(yes));
    view.go('wide', true);
    view.start();
    return view;
  }

  /** Glide (or cut) to a named camera. */
  go(name: string, cut = false): void {
    const c = this.cams.get(name) ?? this.cams.get('wide');
    if (!c) return;
    // away from the visitor it's a cut, not a glide past the chair they left
    if (this.meeting) {
      cut = true;
      this.meeting = false;
      this.visitor?.leave();
      this.fit();
    }
    this.shot = c;
    this.from.pos.copy(this.camera.position);
    this.from.target.copy(this.target);
    this.from.fov = this.camera.fov;
    this.to.fov = this.fovFor(c);
    this.placeFor(c);
    this.glide = cut || this.reduced ? 1 : 0;
    if (this.glide === 1) this.apply(1);
    // walking over to the staff: they look up
    if (STAFF_SHOTS.has(name)) for (const life of this.lives.values()) life.notice();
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

  private aimRay(clientX: number, clientY: number): void {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(this.pointer, this.camera);
  }

  private tap(e: MouseEvent): void {
    this.aimRay(e.clientX, e.clientY);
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

  /** Show or take away a Longlight Supporter's certificate and nameplate. Looks only. */
  setSupporter(on: boolean): void {
    if (this.disposed || on === !!this.supporterProps) return;
    if (on) {
      this.supporterProps = buildSupporterProps(this.manifest, this.base, () => (this.dirty = true));
      this.scene.add(this.supporterProps.group);
    } else if (this.supporterProps) {
      this.scene.remove(this.supporterProps.group);
      this.supporterProps.dispose();
      this.supporterProps = null;
    }
    this.dirty = true;
  }

  /** Is a case's board up? */
  get hasBoard(): boolean {
    return !!this.board;
  }

  /** Pin up a case's notes and photos, or (null) take the board away. Does
   *  nothing in a room with nowhere to pin them. */
  setCaseBoard(show: BoardShow | null): void {
    const spec = this.manifest.pinboard;
    if (!spec || this.disposed) return;
    if (show) {
      if (!this.board) {
        this.board = new CaseBoardView(spec, this.base, () => (this.dirty = true));
        this.scene.add(this.board.group);
      }
      this.board.show(show);
    } else if (this.board) {
      this.scene.remove(this.board.group);
      this.board.dispose();
      this.board = null;
    }
    this.dirty = true;
  }

  /**
   * Glide to the case board, or one paper on it, so that it fills a gap in
   * the menus `gapW` by `gapH` pixels. Set the lift first: it says where on
   * the screen the gap's middle is.
   */
  goBoard(id: string | null, gapW: number, gapH: number, cut = false): void {
    if (!this.board) return;
    const s = this.board.subject(id);
    // pixels per metre at the board, and how much of the room the screen then shows, top to bottom
    const scale = Math.min(gapW / s.width, gapH / s.height) * 0.96;
    const tall = (this.el.clientHeight || 1) / scale;
    // stand back for a 40 degree lens, but never as far as the desks: widen the lens instead
    const away = Math.min(2.5, tall / 2 / Math.tan(THREE.MathUtils.degToRad(20)));
    const at = s.at.clone().addScaledVector(s.normal, away);
    this.cams.set(BOARD_SHOT, { name: BOARD_SHOT, position: at.toArray(), target: s.at.toArray(), fov: THREE.MathUtils.radToDeg(2 * Math.atan(tall / 2 / away)), exact: true });
    this.go(BOARD_SHOT, cut);
  }

  /** The paper on the case board at a point on the screen, if any. */
  boardAt(clientX: number, clientY: number): string | null {
    if (!this.board) return null;
    this.aimRay(clientX, clientY);
    return this.board.hit(this.ray);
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
    if (!rec) return;
    const { cols, fw, fh, gapX, gapY } = wallGrid(frames.length, rec.width, rec.height);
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

  /**
   * Chambers: shelve a bound volume for each judgment, in order, each in its
   * court's binding with a gilt band. Does nothing in a room without the
   * judgments' shelves. More judgments than places fill every place.
   */
  setJudgments(vols: Volume[]): void {
    const spec = this.manifest.judgments;
    // each shelving makes its own volumes and materials: let the last go
    this.volumes.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    });
    this.volumes.clear();
    if (!spec) return;
    const [w, h, d] = spec.size;
    const normal = new THREE.Vector3(...spec.normal);
    const gilt = new THREE.MeshStandardMaterial({ color: '#b39352', roughness: 0.35, metalness: 0.3 });
    const cloth = BINDING.map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
    vols.slice(0, spec.slots.length).forEach((v, i) => {
      const at = spec.slots[i]!;
      // a little variety in height, as bound volumes have
      const vh = h * (1 - ((i * 7) % 5) * 0.012);
      const book = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, vh, d), cloth[Math.min(2, Math.max(0, v.court - 1))]!);
      book.position.set(at[0], at[1] + vh / 2, at[2]);
      book.lookAt(book.position.clone().add(normal));
      // the gilt band across the spine, near the top
      const band = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.014, 0.004), gilt);
      band.position.set(0, vh / 2 - 0.045, d / 2 + 0.001);
      book.add(band);
      this.volumes.add(book);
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
      this.lives.delete(id);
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
            // seated people are posed and fitted to their chair (Person.place)
            p.place(m.feet, m.face, m.seated);
            this.staff.set(id, p);
            this.lives.set(id, new StaffLife(p, m, () => [...this.staff.values()]));
            this.scene.add(p.body);
            this.dirty = true;
          } catch {
            // No 3D person for them yet: the desk stays empty.
          }
        }),
    );
  }

  /**
   * Fetch whoever is about to sit by the desk. They wait outside until meet().
   * Only one is ever kept, so a phone holds one person here: the last one
   * goes when someone else is asked in. Resolves true once they can come in;
   * false when they can't (no chair in this room, no 3D body, or someone else
   * was asked in meanwhile).
   */
  invite(guest: Guest): Promise<boolean> {
    if (this.guest?.castId === guest.castId) return this.guest.ready;
    this.visitor?.dispose();
    this.visitor = null;
    this.meeting = false;
    this.guest = null;
    this.dirty = true;
    const spot = this.manifest.visitor;
    const loader = this.loaders?.loader;
    if (!spot || !loader) return Promise.resolve(false);
    const ready = Person.load(loader, `${this.base}proof/`, guest.person, guest.look).then(
      async (p) => {
        // get the graphics ready now, so the cut to them doesn't stutter
        await warm(this.renderer, p.body, this.camera, this.scene, () => this.disposed);
        if (this.disposed || this.guest?.ready !== ready) {
          p.dispose();
          return false;
        }
        this.visitor = new Visitor(p, spot, {
          camera: this.camera,
          el: this.el,
          cam: (name) => this.cams.get(name),
          gap: () => this.gap(),
          shift: () => this.shift,
          still: this.reduced,
        });
        return true;
      },
      () => false,
    );
    this.guest = { castId: guest.castId, ready };
    return ready;
  }

  /** The visitor is in the chair, and the camera on them, from now until go(). */
  meet(): void {
    if (!this.visitor || this.meeting) return;
    this.meeting = true;
    this.glide = 1;
    this.scene.add(this.visitor.person.body);
    this.visitor.hear(null);
  }

  /** The talk's next line (visitor.ts): the visitor says it or listens to it. */
  talk(line: VisitorLine | null): void {
    if (this.meeting) this.visitor?.hear(line);
  }

  private frameMaterials(f: Frame): THREE.Material[] {
    const w = 512;
    const h = 390;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    if (g) {
      // black frame, ivory mat, the result printed like a certificate (steel blue for a win, brass for a partial, like the record list)
      g.fillStyle = '#1d1c1a';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#faf9f5';
      g.fillRect(22, 22, w - 44, h - 44);
      g.strokeStyle = '#c9c4b8';
      g.lineWidth = 2;
      g.strokeRect(44, 44, w - 88, h - 88);
      g.fillStyle = f.outcome === 'win' ? '#2f5b8a' : f.outcome === 'partial' ? '#7a5716' : '#5c5f64';
      g.font = '700 64px "Source Serif 4", Georgia, serif';
      g.textAlign = 'center';
      g.fillText(OUTCOME_TEXT[f.outcome], w / 2, 128);
      g.fillStyle = '#0f141b';
      g.font = '600 44px "Source Serif 4", Georgia, serif';
      wrap(g, f.title, w / 2, 200, w - 110, 48);
      g.fillStyle = '#5c5f64';
      g.font = '400 28px "Source Serif 4", Georgia, serif';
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
    const need = c.exact ? v : 2 * Math.atan(Math.tan((hDesigned * 0.8) / 2) / aspect);
    const fov = Math.min(Math.max(v, need), THREE.MathUtils.degToRad(80));
    // With a lift the field of view spans the taller virtual screen: widen it
    // so the visible part keeps the same scale.
    return THREE.MathUtils.radToDeg(this.lift > 0 ? 2 * Math.atan(Math.tan(fov / 2) * (1 + this.lift)) : fov);
  }

  /**
   * Where the camera stands for a shot: where the manifest puts it, except
   * that the reception shot steps straight back (keeping its aim) when the
   * screen is too narrow to show the whole sign, so a long firm name isn't
   * cut off at the sides on a phone. Call after `to.fov` is set.
   */
  private placeFor(c: Cam): void {
    this.to.pos.set(...c.position);
    this.to.target.set(...c.target);
    const spec = this.manifest.sign;
    if (c.name !== SIGN_SHOT || !spec) return;
    const w = this.el.clientWidth || 1;
    const h = this.el.clientHeight || 1;
    // half the visible width, per metre away (the lift makes the virtual
    // screen taller than what's shown; `to.fov` spans that taller screen)
    const across = Math.tan(THREE.MathUtils.degToRad(this.to.fov) / 2) * (w / (h * (1 + this.lift)));
    const dir = this.to.target.clone().sub(this.to.pos).normalize();
    const away = new THREE.Vector3(...spec.centre).sub(this.to.pos).dot(dir);
    // the sign's half width plus a little room either side
    const need = (spec.width / 2) * 1.05;
    const back = Math.min(SIGN_BACK_MAX, Math.max(0, need / across - away));
    this.to.pos.addScaledVector(dir, -back);
  }

  private fit(): void {
    const w = this.el.clientWidth || 1;
    const h = this.el.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    // the subject (the centre of the virtual screen) rides up by half the
    // extra height, or left by half the extra width
    virtualScreen(this.camera, w, h, this.lift, this.shift);
    this.dirty = true;
    if (this.shot) {
      this.to.fov = this.fovFor(this.shot);
      this.placeFor(this.shot);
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

  /** The phone took the graphics away and never gave them back: the owner opens the room again. */
  onGone: (() => void) | null = null;
  private stopWatching: (() => void) | null = null;

  private start(): void {
    const pace = new FramePace(this.renderer);
    let boardMoves = false;
    this.stopWatching = watchGraphics(this.renderer, this.scene, () => (this.dirty = true), () => this.onGone?.());
    this.renderer.setAnimationLoop((now) => {
      if (this.disposed) return;
      const ratio = this.renderer.getPixelRatio();
      if (!pace.due(now, false, this.glide >= 1 && !boardMoves && !this.visitor?.moving)) return;
      if (this.renderer.getPixelRatio() !== ratio) this.dirty = true;
      this.timer.update();
      const dt = Math.min(this.timer.getDelta(), 0.1);
      if (this.glide < 1) {
        this.glide = Math.min(1, this.glide + dt / 0.8);
        this.apply(this.glide);
        this.dirty = true;
      }
      boardMoves = this.board?.update(dt) ?? false;
      if (boardMoves) this.dirty = true;
      // The staff breathe and blink, except behind the menus, where the
      // room only draws when something changes.
      if (!this.idle && this.staff.size) {
        const watched = STAFF_SHOTS.has(this.shot?.name ?? '');
        for (const life of this.lives.values()) life.update(dt, this.camera.position, watched);
        for (const p of this.staff.values()) p.update(dt);
        this.dirty = true;
      }
      if (this.meeting && this.visitor) {
        this.visitor.update(dt);
        this.dirty = true;
      }
      // Nothing moved: the picture up is already right. (Staff and visitors set `dirty` themselves.)
      if (!this.dirty) return;
      this.dirty = false;
      this.renderer.render(this.scene, this.camera);
    });
  }

  dispose(): void {
    this.stopSupporter?.();
    this.stopSupporter = null;
    this.disposed = true;
    this.stopWatching?.();
    this.renderer.setAnimationLoop(null);
    this.visitor?.dispose();
    this.visitor = null;
    for (const p of this.staff.values()) p.dispose();
    this.staff.clear();
    this.lives.clear();
    this.board?.dispose();
    this.board = null;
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
    this.renderer.forceContextLoss(); // as in court.ts
    this.el.remove();
  }
}

/** The firm's name as raised bronze letters: the name as large as fits on
 *  one line (or two, for a long name), a rule, and "Barristers & Solicitors"
 *  in small capitals. */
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
    const font = (px: number) => `600 ${px}px "Source Serif 4", Georgia, serif`;
    // the biggest size (from `start`, at most) at which every line fits the wall
    const fit = (lines: string[], start: number): number => {
      let size = start;
      g.font = font(size);
      while (size > 40 && Math.max(...lines.map((l) => g.measureText(l).width)) > w * 0.94) {
        size -= 4;
        g.font = font(size);
      }
      return size;
    };
    let lines = [name];
    let size = fit(lines, Math.round(h * 0.52));
    // a long name that would end up small reads better on two lines: break
    // at the space nearest the middle
    const two = Math.round(h * 0.3);
    const spaces = [...name.matchAll(/ /g)].map((m) => m.index);
    if (size < two && spaces.length) {
      const at = spaces.reduce((a, b) => (Math.abs(b - name.length / 2) < Math.abs(a - name.length / 2) ? b : a));
      const split = [name.slice(0, at), name.slice(at + 1)];
      const size2 = fit(split, two);
      if (size2 > size) [lines, size] = [split, size2];
    }
    g.font = font(size);
    const base = h * 0.6;
    lines.forEach((line, i) => {
      const y = base - (lines.length - 1 - i) * size * 1.05;
      // a dark edge under the letters reads as depth on the stone
      g.fillStyle = 'rgba(40, 28, 16, 0.55)';
      g.fillText(line, w / 2 + 4, y + 5);
      g.fillStyle = '#8a6a43';
      g.fillText(line, w / 2, y);
    });
    g.fillRect(w * 0.38, h * 0.71, w * 0.24, Math.max(3, h * 0.012));
    g.font = `500 ${Math.round(h * 0.12)}px "Source Serif 4", Georgia, serif`;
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
