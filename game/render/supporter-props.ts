// The Longlight Supporter's thank-you in the office: a framed certificate on
// the wall beside the record (or, in chambers, where the record would be)
// and a brass nameplate on the desk. Built in code over the baked room, so
// the room's files stay the same for everyone, and placed from the room's
// own manifest (the case file on the desk, the record wall), so every
// office and chambers gets them without a per-room table.
//
// Looks only: nothing here changes how a case plays. The certificate shows
// the official logo file from public/brand/ (drawn as it is, never redrawn).

import * as THREE from 'three';

type V3 = THREE.Vector3Tuple;

export interface SupporterRoom {
  objects: { name: string; at: V3 }[];
  cameras: { name: string; position?: V3; target?: V3 }[];
  record?: { origin: V3; normal: V3; width: number; height: number };
  judgments?: { slots: V3[]; normal: V3 };
}

/** Sizes in metres. A touch larger than life, as the mementos are, so they read on a phone. */
const CERT = { w: 0.4, h: 0.3, depth: 0.022 };
const PLATE = { w: 0.26, h: 0.065, base: 0.03 };

const BRASS = '#b8913f';

function camera(room: SupporterRoom, name: string): { pos: THREE.Vector3; target: THREE.Vector3 } | null {
  const c = room.cameras.find((x) => x.name === name);
  if (!c?.position || !c.target) return null;
  return { pos: new THREE.Vector3(...c.position), target: new THREE.Vector3(...c.target) };
}

/** Where the certificate hangs and which way it faces, or null when the room has no wall for it. */
export function certificatePlace(room: SupporterRoom): { at: THREE.Vector3; normal: THREE.Vector3; lean: number } | null {
  const rec = room.record;
  if (rec) {
    const normal = new THREE.Vector3(...rec.normal).normalize();
    // Centred over the record board, where the record shot and the wide shot both see it.
    const at = new THREE.Vector3(...rec.origin)
      .add(new THREE.Vector3(0, rec.height + 0.08 + CERT.h / 2, 0))
      .addScaledVector(normal, CERT.depth / 2 + 0.004);
    return { at, normal, lean: 0 };
  }
  // Chambers: standing on the judgments' bookcase, on the shelf above the
  // highest the bound volumes use (so it never sits in a judgment's place),
  // leaning back a little the way a frame on a shelf does.
  const jud = room.judgments;
  if (!jud?.slots.length) return null;
  const ys = [...new Set(jud.slots.map((v) => v[1]))].sort((a, b) => a - b);
  const step = ys.length > 1 ? ys[ys.length - 1]! - ys[ys.length - 2]! : 0.37;
  const mid = jud.slots.reduce((m, v) => m.add(new THREE.Vector3(...v)), new THREE.Vector3()).divideScalar(jud.slots.length);
  const normal = new THREE.Vector3(...jud.normal).normalize();
  const at = mid.setY(ys[ys.length - 1]! + step + CERT.h / 2 + 0.005);
  return { at, normal, lean: 0.1 };
}

/** Where the nameplate stands on the desk and which way it faces. */
export function nameplatePlace(room: SupporterRoom): { at: THREE.Vector3; facing: THREE.Vector3 } | null {
  const file = room.objects.find((o) => o.name === 'casefile');
  const shot = camera(room, 'desk');
  if (!file || !shot) return null;
  const c = new THREE.Vector3(...file.at);
  // Facing the desk chair (where the desk shot looks from), along the desk's far edge.
  const facing = shot.pos.clone().sub(c).setY(0).normalize();
  const at = c.clone().addScaledVector(facing, -0.3);
  at.y = c.y - 0.012;
  return { at, facing };
}

/** The certificate's face: ivory paper, a thin border, the logo and a few lines. */
function certificateTexture(base: string, onReady: () => void): THREE.CanvasTexture {
  const w = 1024;
  const h = Math.round((w * CERT.h) / CERT.w);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (!g) return tex;
  const font = (weight: number, px: number) => `${weight} ${px}px "Space Grotesk", system-ui, sans-serif`;
  const paint = (logo: HTMLImageElement | null) => {
    g.fillStyle = '#faf9f5';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#7b3fc4';
    g.lineWidth = 10;
    g.strokeRect(34, 34, w - 68, h - 68);
    g.strokeStyle = '#b48ce8';
    g.lineWidth = 3;
    g.strokeRect(54, 54, w - 108, h - 108);
    g.textAlign = 'center';
    g.fillStyle = '#141413';
    g.font = font(700, 64);
    g.fillText('Certificate of Thanks', w / 2, 170);
    g.font = font(500, 34);
    g.fillStyle = '#3d3a35';
    g.fillText('presented to a Longlight Supporter', w / 2, 236);
    g.fillText('for helping keep these games free', w / 2, 284);
    if (logo) {
      const lw = 360;
      const lh = (lw * logo.naturalHeight) / Math.max(1, logo.naturalWidth);
      g.drawImage(logo, (w - lw) / 2, h - 96 - lh, lw, lh);
    }
    tex.needsUpdate = true;
    onReady();
  };
  paint(null);
  const img = new Image();
  img.onload = () => paint(img);
  img.src = `${base}brand/longlight-logo-light.svg`;
  return tex;
}

/** The nameplate's brass face, engraved. */
function plateTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = Math.round((w * PLATE.h) / PLATE.w);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (!g) return tex;
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#d2a64a');
  grad.addColorStop(0.5, '#a97f2c');
  grad.addColorStop(1, '#7d5c1e');
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(60, 40, 12, 0.6)';
  g.lineWidth = 8;
  g.strokeRect(14, 14, w - 28, h - 28);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  // the biggest letters that fit inside the border
  let px = 104;
  const fit = () => (g.font = `700 ${px}px "Space Grotesk", system-ui, sans-serif`);
  fit();
  while (px > 40 && g.measureText('LONGLIGHT SUPPORTER').width > w * 0.86) {
    px -= 4;
    fit();
  }
  // engraved: a light edge under dark letters
  g.fillStyle = 'rgba(255, 236, 190, 0.55)';
  g.fillText('LONGLIGHT SUPPORTER', w / 2 + 2, h / 2 + 5);
  g.fillStyle = '#3a2a10';
  g.fillText('LONGLIGHT SUPPORTER', w / 2, h / 2 + 2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Build the certificate and nameplate for a room. `onChange` is called when
 * a texture finishes (the logo loads after the first frame), so an idle view
 * can draw again. The caller adds the group and calls dispose when done.
 */
export function buildSupporterProps(room: SupporterRoom, base: string, onChange: () => void): { group: THREE.Group; dispose: () => void } {
  const group = new THREE.Group();
  group.name = 'supporter';

  const cert = certificatePlace(room);
  if (cert) {
    const frame = new THREE.MeshStandardMaterial({ color: '#2b211a', roughness: 0.45, metalness: 0.1 });
    const face = new THREE.MeshStandardMaterial({ map: certificateTexture(base, onChange), roughness: 0.85 });
    // Box faces: +x, -x, +y, -y, +z (the front), -z.
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(CERT.w, CERT.h, CERT.depth), [frame, frame, frame, frame, face, frame]);
    mesh.position.copy(cert.at);
    mesh.lookAt(cert.at.clone().add(cert.normal));
    mesh.rotateX(-cert.lean);
    group.add(mesh);
    // A slim gilt slip round the paper.
    const slip = new THREE.Mesh(
      new THREE.BoxGeometry(CERT.w + 0.03, CERT.h + 0.03, CERT.depth * 0.8),
      new THREE.MeshStandardMaterial({ color: '#7a5a2a', roughness: 0.4, metalness: 0.5 }),
    );
    slip.position.set(0, 0, -0.003);
    mesh.add(slip);
  }

  const plate = nameplatePlace(room);
  if (plate) {
    const holder = new THREE.Group();
    holder.position.copy(plate.at);
    holder.lookAt(plate.at.clone().add(plate.facing));
    const wood = new THREE.MeshStandardMaterial({ color: '#3b2618', roughness: 0.5 });
    const block = new THREE.Mesh(new THREE.BoxGeometry(PLATE.w + 0.02, PLATE.base, 0.07), wood);
    block.position.y = PLATE.base / 2;
    holder.add(block);
    const brass = new THREE.MeshStandardMaterial({ color: BRASS, roughness: 0.3, metalness: 0.6 });
    const face = new THREE.MeshStandardMaterial({ map: plateTexture(), roughness: 0.35, metalness: 0.45 });
    const plateMesh = new THREE.Mesh(new THREE.BoxGeometry(PLATE.w, PLATE.h, 0.006), [brass, brass, brass, brass, face, brass]);
    // leaning back a little, so it reads from the chair
    plateMesh.position.set(0, PLATE.base + PLATE.h / 2 - 0.004, 0.005);
    plateMesh.rotation.x = -0.32;
    holder.add(plateMesh);
    group.add(holder);
  }

  const dispose = () => {
    group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats as THREE.MeshStandardMaterial[]) {
        m.map?.dispose();
        m.dispose();
      }
    });
  };
  return { group, dispose };
}
