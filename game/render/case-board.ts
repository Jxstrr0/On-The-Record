// The case board in 3D: a cork sheet over the office's glass board, with a
// note, photo or page pinned up for each lead followed and red string
// between the ones that connect. What's up comes from the rules
// (game/rules/board.ts); this only draws it.
//
// Kept light for phones: each paper is one flat picture drawn on a canvas,
// photos are small stills (public/board/), the strings are thin tubes, and
// nothing draws unless something is moving.

import * as THREE from 'three';
import type { BoardPin, CaseBoard } from '../rules/types.ts';
import { lighterFiles } from '../settings.ts';

/** Where a room's case board is (its manifest's `pinboard`): the middle of the cork's face. */
export interface Pinboard {
  centre: THREE.Vector3Tuple;
  normal: THREE.Vector3Tuple;
  width: number;
  height: number;
}

/** What to show: the pins up now, the strings between them, and how many places to lay out. */
export interface BoardShow {
  /** The case it belongs to: another case starts a fresh board, with nothing moving. */
  caseId: string;
  pins: BoardPin[];
  strings: CaseBoard['strings'];
  places: number;
}

/** Each kind of paper's size in metres. */
const SIZE = { photo: [0.31, 0.35], note: [0.3, 0.3], page: [0.285, 0.36] } as const;
/** The place each paper gets, at full size. */
const CELL = [0.42, 0.41] as const;
/** Seconds: how long a paper takes to land, when its strings start, and how long they take to run. */
const LAND = 0.45;
const TIE_AT = 1.7;
const TIE = 0.8;

const HAND = '"Caveat", "Bradley Hand", "Segoe Print", cursive';
const PRINT = '"Public Sans", system-ui, sans-serif';
const TYPED = '"Courier New", ui-monospace, monospace';

let hand: Promise<unknown> | null = null;
/** The handwriting, fetched the first time a board needs it. */
function loadHand(base: string): Promise<unknown> {
  return (hand ??= new FontFace('Caveat', `url(${base}fonts/caveat-latin-600.woff2)`)
    .load()
    .then((f) => document.fonts.add(f))
    .catch(() => undefined));
}

interface Paper {
  pin: BoardPin;
  group: THREE.Group;
  /** The paper's picture and shadow, which land together. */
  sheet: THREE.Group;
  /** Where the string ties on, on the board. */
  tie: THREE.Vector3;
  age: number;
  /** Landed, and drawn that way. */
  done?: boolean;
}

interface Tie {
  key: string;
  group: THREE.Group;
  geometry: THREE.BufferGeometry;
  count: number;
  age: number;
  done?: boolean;
}

export class CaseBoardView {
  readonly group = new THREE.Group();
  private spec: Pinboard;
  private base: string;
  private changed: () => void;
  private caseId = '';
  private papers = new Map<string, Paper>();
  private ties = new Map<string, Tie>();
  private pinHead = new THREE.SphereGeometry(0.0095, 14, 10);
  private pinMat = [new THREE.MeshStandardMaterial({ color: '#b3372a', roughness: 0.3 }), new THREE.MeshStandardMaterial({ color: '#33547f', roughness: 0.3 }), new THREE.MeshStandardMaterial({ color: '#b98a2e', roughness: 0.3 })];
  private stringMat = new THREE.MeshBasicMaterial({ color: '#b3231b', toneMapped: false });
  private stringShade = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false });
  private shade = new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false, toneMapped: false });
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(spec: Pinboard, base: string, changed: () => void) {
    this.spec = spec;
    this.base = base;
    this.changed = changed;
    // The group's own axes: x across the board, y up, z out of it.
    this.group.position.set(...spec.centre);
    this.group.lookAt(new THREE.Vector3(...spec.centre).add(new THREE.Vector3(...spec.normal)));
    const cork = new THREE.Mesh(new THREE.BoxGeometry(spec.width, spec.height, 0.012), new THREE.MeshBasicMaterial({ map: corkTexture(spec.width / spec.height), toneMapped: false }));
    cork.position.z = -0.006;
    this.group.add(cork);
  }

  /** Put up what's new and take down what's gone. New papers land and their
   *  strings run across, unless this is the first look at the case's board. */
  show(b: BoardShow): void {
    const fresh = b.caseId !== this.caseId;
    if (fresh) this.clear();
    this.caseId = b.caseId;
    const still = fresh || this.reduced;
    const up = new Set(b.pins.map((p) => p.id));
    const tied = new Set(b.strings.map(tieKey));
    for (const [key, t] of this.ties) if (!tied.has(key)) this.untie(t);
    for (const [id, p] of this.papers) if (!up.has(id)) this.takeDown(p);
    b.pins.forEach((pin, i) => {
      if (!this.papers.has(pin.id)) this.pinUp(pin, i, b.places, still ? Infinity : 0);
    });
    for (const s of b.strings) {
      const from = this.papers.get(s.from);
      const to = this.papers.get(s.to);
      if (!from || !to || this.ties.has(tieKey(s))) continue;
      // the string runs from the paper that just went up
      this.tie(tieKey(s), ...(from.age <= to.age ? ([from, to] as const) : ([to, from] as const)), still ? Infinity : 0);
    }
    this.update(0);
    this.changed();
  }

  /** Move what's still landing or running on by `dt` seconds. True when
   *  something moved, its last step included (a string waiting to run hasn't). */
  update(dt: number): boolean {
    let moving = false;
    for (const p of this.papers.values()) {
      if (p.done) continue;
      const t = Math.min(1, p.age / LAND);
      const e = 1 - (1 - t) ** 3;
      p.sheet.position.z = 0.35 * (1 - e);
      p.sheet.rotation.z = 0.18 * (1 - e);
      p.sheet.scale.setScalar(1 + 0.15 * (1 - e));
      moving = true;
      p.done = t === 1;
      p.age += dt;
    }
    for (const s of this.ties.values()) {
      if (s.done) continue;
      const t = Math.min(1, Math.max(0, (s.age - TIE_AT) / TIE));
      const e = t * t * (3 - 2 * t);
      // whole rings of the tube only
      s.geometry.setDrawRange(0, Math.floor((s.count * e) / 30) * 30);
      if (t > 0) moving = true;
      s.done = t === 1;
      s.age += dt;
    }
    return moving;
  }

  /** The paper a ray hits, if any. */
  hit(ray: THREE.Raycaster): string | null {
    let best: { id: string; d: number } | null = null;
    for (const p of this.papers.values()) {
      const d = ray.intersectObject(p.sheet, true)[0]?.distance;
      if (d !== undefined && (!best || d < best.d)) best = { id: p.pin.id, d };
    }
    return best?.id ?? null;
  }

  /** What a camera should frame, in world space: one paper, or the whole board. */
  subject(id: string | null): { at: THREE.Vector3; normal: THREE.Vector3; width: number; height: number } {
    const p = id ? this.papers.get(id) : undefined;
    const at = p ? p.group.position.clone() : new THREE.Vector3();
    const [w, h] = p ? SIZE[p.pin.kind].map((n) => n * p.group.scale.x + 0.05) as [number, number] : [this.spec.width, this.spec.height];
    this.group.updateMatrixWorld();
    return { at: this.group.localToWorld(at), normal: new THREE.Vector3(...this.spec.normal), width: w, height: h };
  }

  dispose(): void {
    this.clear();
    this.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.geometry.dispose();
      (m.material as THREE.MeshBasicMaterial).map?.dispose();
      (m.material as THREE.Material).dispose();
    });
    this.pinHead.dispose();
    this.shade.map?.dispose();
    for (const m of [this.shade, this.stringMat, this.stringShade, ...this.pinMat]) m.dispose();
  }

  private clear(): void {
    for (const t of this.ties.values()) this.untie(t);
    for (const p of this.papers.values()) this.takeDown(p);
  }

  private untie(t: Tie): void {
    t.geometry.dispose();
    this.group.remove(t.group);
    this.ties.delete(t.key);
  }

  private takeDown(p: Paper): void {
    p.sheet.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || m.geometry === this.pinHead) return;
      m.geometry.dispose();
      const mat = m.material as THREE.MeshBasicMaterial;
      if (mat === this.shade) return;
      mat.map?.dispose();
      mat.dispose();
    });
    this.group.remove(p.group);
    this.papers.delete(p.pin.id);
  }

  private pinUp(pin: BoardPin, i: number, places: number, age: number): void {
    const n = Math.max(places, i + 1);
    const cols = n <= 6 ? 3 : 4;
    const rows = Math.max(2, Math.ceil(n / cols));
    const cw = (this.spec.width - 0.04) / cols;
    const ch = (this.spec.height - 0.02) / rows;
    const scale = Math.min(1, cw / CELL[0], ch / CELL[1]);
    const [w, h] = SIZE[pin.kind];
    // hung by hand: a little off straight, never the same twice
    const off = (k: number) => (((i * 47 + k * 31) % 11) - 5) / 5;
    const group = new THREE.Group();
    group.position.set(((i % cols) - (cols - 1) / 2) * cw + off(1) * 0.014, ((rows - 1) / 2 - Math.floor(i / cols)) * ch + off(2) * 0.008, 0.002 + i * 0.0006);
    group.rotation.z = off(3) * 0.05;
    group.scale.setScalar(scale);
    const sheet = new THREE.Group();
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.14, h * 1.14), this.shade);
    shadow.position.set(0.006, -0.01, -0.0003);
    const { texture, draw } = paperTexture(pin, w, h, this.base);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
    const head = new THREE.Mesh(this.pinHead, this.pinMat[i % this.pinMat.length]!);
    head.position.set(0, h / 2 - 0.018, 0.011);
    sheet.add(shadow, face, head);
    group.add(sheet);
    this.group.add(group);
    const tie = new THREE.Vector3(0, h / 2 - 0.018, 0).multiplyScalar(scale).applyAxisAngle(new THREE.Vector3(0, 0, 1), group.rotation.z).add(group.position);
    this.papers.set(pin.id, { pin, group, sheet, tie, age });
    // drawn at once, then again when the handwriting and the photo arrive
    void draw().then(() => {
      if (this.papers.has(pin.id)) this.changed();
    });
  }

  private tie(key: string, from: Paper, to: Paper, age: number): void {
    const a = from.tie.clone().setZ(0.016);
    const b = to.tie.clone().setZ(0.016);
    // it hangs a little, more when it's longer
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= 0.02 + a.distanceTo(b) * 0.09;
    const geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 28, 0.0027, 5);
    const string = new THREE.Mesh(geometry, this.stringMat);
    const shadow = new THREE.Mesh(geometry, this.stringShade);
    shadow.position.set(0.003, -0.006, -0.008);
    const group = new THREE.Group();
    group.add(shadow, string);
    this.group.add(group);
    this.ties.set(key, { key, group, geometry, count: geometry.index?.count ?? 0, age });
  }
}

const tieKey = (s: { from: string; to: string }): string => `${s.from} ${s.to}`;

/** A small steady random, so the cork and the papers look the same every time. */
function speckle(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const c = document.createElement('canvas');
  c.width = Math.round(w);
  c.height = Math.round(h);
  return [c, c.getContext('2d')];
}

function toTexture(c: HTMLCanvasElement): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The cork, painted once and kept: thousands of specks is a lot to redo each time a case opens. */
let cork: HTMLCanvasElement | null = null;

function corkTexture(aspect: number): THREE.Texture {
  if (cork) return toTexture(cork);
  const [c, g] = canvas(768, 768 / aspect);
  cork = c;
  if (g) {
    g.fillStyle = '#a27c54';
    g.fillRect(0, 0, c.width, c.height);
    const r = speckle(11);
    for (let i = 0; i < 5200; i++) {
      g.fillStyle = ['rgb(84 56 32 / 0.35)', 'rgb(205 168 122 / 0.4)', 'rgb(128 92 58 / 0.4)'][i % 3]!;
      g.beginPath();
      g.ellipse(r() * c.width, r() * c.height, 1 + r() * 3.2, 0.8 + r() * 1.8, r() * 3, 0, 7);
      g.fill();
    }
    // the window's light from one side, and a soft edge under the frame
    const light = g.createLinearGradient(0, 0, c.width, c.height);
    light.addColorStop(0, 'rgb(20 12 6 / 0.3)');
    light.addColorStop(1, 'rgb(255 240 215 / 0.12)');
    g.fillStyle = light;
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = 'rgb(40 26 14 / 0.55)';
    g.lineWidth = 10;
    g.strokeRect(0, 0, c.width, c.height);
  }
  return toTexture(c);
}

/** A soft dark rectangle: every paper's shadow. */
function shadowTexture(): THREE.Texture {
  const [c, g] = canvas(64, 64);
  if (g) {
    // worked out dot by dot, because Safari has no canvas blur
    const px = g.createImageData(64, 64);
    const edge = (n: number) => {
      const t = Math.min(1, Math.min(n + 0.5, 63.5 - n) / 9);
      return t * t * (3 - 2 * t);
    };
    for (let i = 0; i < 64 * 64; i++) {
      px.data.set([20, 10, 4, 150 * edge(i % 64) * edge(Math.floor(i / 64))], i * 4);
    }
    g.putImageData(px, 0, 0);
  }
  return toTexture(c);
}

/** One paper's picture. `draw` paints it, then again once the handwriting and the photo are in. */
function paperTexture(pin: BoardPin, w: number, h: number, base: string): { texture: THREE.Texture; draw: () => Promise<void> } {
  // Laid out at one size everywhere; phones draw it smaller.
  const k = lighterFiles() ? 0.72 : 1;
  const [c, g] = canvas(w * 1700 * k, h * 1700 * k);
  const texture = toTexture(c);
  const paint = (photo: HTMLImageElement | null) => {
    if (!g) return;
    g.setTransform(k, 0, 0, k, 0, 0);
    PAINT[pin.kind](g, w * 1700, h * 1700, pin, photo);
    texture.needsUpdate = true;
  };
  return {
    texture,
    draw: async () => {
      paint(null);
      if (pin.kind === 'page') return; // all in the game's own type
      const [photo] = await Promise.all([pin.photo ? loadPhoto(`${base}board/${pin.photo}.webp`) : null, loadHand(base)]);
      paint(photo);
    },
  };
}

function loadPhoto(src: string): Promise<HTMLImageElement | null> {
  const img = new Image();
  img.src = src;
  return img.decode().then(
    () => img,
    () => null,
  );
}

type Paint = (g: CanvasRenderingContext2D, w: number, h: number, pin: BoardPin, photo: HTMLImageElement | null) => void;

/** Set the type to `size`, or smaller if the longest of `lines` would run off the paper. */
function type(g: CanvasRenderingContext2D, lines: string[], size: number, font: string, room: number, weight = 600): void {
  g.font = `${weight} ${size}px ${font}`;
  const wide = Math.max(...lines.map((l) => g.measureText(l).width));
  if (wide > room) g.font = `${weight} ${Math.floor((size * room) / wide)}px ${font}`;
}

const PAINT: Record<BoardPin['kind'], Paint> = {
  // an instant print: a white border, a caption in marker underneath
  photo(g, w, h, pin, photo) {
    g.fillStyle = '#efece4';
    g.fillRect(0, 0, w, h);
    const m = w * 0.055;
    const pw = w - m * 2;
    const ph = h * 0.77;
    g.fillStyle = '#3b3f45';
    g.fillRect(m, m, pw, ph);
    if (photo) {
      // fill the frame, cropping what doesn't fit
      const s = Math.max(pw / photo.width, ph / photo.height);
      const sw = pw / s;
      const sh = ph / s;
      g.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) / 2, sw, sh, m, m, pw, ph);
    }
    g.fillStyle = '#1f2733';
    g.textAlign = 'center';
    type(g, pin.lines.slice(0, 1), 62, HAND, w * 0.9);
    g.fillText(pin.lines[0] ?? '', w / 2, h * 0.93);
  },
  // a sheet off a yellow legal pad
  note(g, w, h, pin) {
    g.fillStyle = '#f1df8f';
    g.fillRect(0, 0, w, h);
    const top = h * 0.2;
    const step = (h * 0.94 - top) / Math.max(4, pin.lines.length);
    g.strokeStyle = 'rgb(90 120 160 / 0.4)';
    g.lineWidth = 2;
    for (let y = top; y < h; y += step) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    g.strokeStyle = 'rgb(190 70 60 / 0.5)';
    g.beginPath();
    g.moveTo(w * 0.09, 0);
    g.lineTo(w * 0.09, h);
    g.stroke();
    g.fillStyle = '#1d2f57';
    g.textAlign = 'left';
    type(g, pin.lines, 70, HAND, w * 0.84);
    pin.lines.forEach((l, i) => g.fillText(l, w * 0.13, top + step * (i + 1) - 14));
  },
  // a typed page: a heading, a rule, and what matters on it
  page(g, w, h, pin) {
    g.fillStyle = '#f4f2ec';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#20242b';
    g.textAlign = 'left';
    type(g, [pin.title], 50, PRINT, w * 0.84, 700);
    g.fillText(pin.title, w * 0.08, h * 0.2);
    g.fillRect(w * 0.08, h * 0.235, w * 0.84, 4);
    const step = Math.min(h * 0.105, (h * 0.68) / pin.lines.length);
    type(g, pin.lines, 36, TYPED, w * 0.86, 700);
    pin.lines.forEach((l, i) => g.fillText(l, w * 0.08, h * 0.33 + step * i));
  },
};
