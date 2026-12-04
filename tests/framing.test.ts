// Shot framing (game/render/framing.ts): the camera keeps a shot's subject
// inside the gap the trial's panels leave, never half cuts a face, and steps
// aside only when someone nearer blocks the subject's face.
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { frameShot, screenWindow } from '../game/render/framing.ts';

/** A camera at eye height looking down the room (-z), on a phone-shaped screen. */
function camera(aspect = 390 / 844, fov = 50): THREE.PerspectiveCamera {
  const c = new THREE.PerspectiveCamera(fov, aspect, 0.05, 60);
  c.position.set(0, 1.6, 0);
  c.lookAt(0, 1.6, -5);
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return c;
}

/** Where a point lands with a framing applied. */
function seen(cam: THREE.PerspectiveCamera, f: ReturnType<typeof frameShot>, p: THREE.Vector3): THREE.Vector3 {
  const c = cam.clone();
  c.quaternion.copy(f.quaternion);
  c.position.copy(f.position);
  c.fov = f.fov;
  c.updateMatrixWorld(true);
  c.updateProjectionMatrix();
  return p.clone().project(c);
}

describe('frameShot', () => {
  it('leaves a shot that already works as it was designed', () => {
    const cam = camera();
    const f = frameShot({ camera: cam, subjects: [new THREE.Vector3(0, 1.45, -4)], others: [] });
    expect([f.yaw, f.pitch, f.scale, f.step]).toEqual([0, 0, 1, 0]);
  });

  it('brings the speaker down out from under the top panels', () => {
    const cam = camera();
    const head = new THREE.Vector3(0, 1.75, -3);
    const window = { top: 0.1, bottom: -0.7 };
    // as designed, the top of their head is behind the panels
    expect(head.clone().setY(2.01).project(cam).y).toBeGreaterThan(window.top);
    const f = frameShot({ camera: cam, subjects: [head], others: [], window });
    expect(seen(cam, f, head.clone().setY(2.01)).y).toBeLessThan(window.top);
    expect(seen(cam, f, head.clone().setY(1.2)).y).toBeGreaterThan(window.bottom);
  });

  it("never leaves someone's face half off the edge of the screen", () => {
    const cam = camera();
    const subject = new THREE.Vector3(0, 1.45, -4);
    // someone at the side, their face right on the screen's edge
    const edge = new THREE.Vector3(0, 1.45, -4);
    for (let x = 0; x < 3; x += 0.01) {
      edge.x = x;
      if (edge.clone().project(cam).x >= 1) break;
    }
    const f = frameShot({ camera: cam, subjects: [subject], others: [edge] });
    const xs = [-0.1, 0.1].map((dx) => seen(cam, f, edge.clone().add(new THREE.Vector3(dx, 0.08, 0))).x);
    const inside = xs.every((x) => x >= -1 && x <= 1);
    const outside = xs.every((x) => x > 1) || xs.every((x) => x < -1);
    expect(inside || outside).toBe(true);
  });

  it("steps aside when a nearer head hides the witness's face", () => {
    const cam = camera();
    const witness = new THREE.Vector3(0, 1.5, -5);
    // counsel's head right between the camera and the witness
    const counsel = new THREE.Vector3(0, 1.45, -1);
    const f = frameShot({ camera: cam, subjects: [witness], others: [counsel] });
    expect(Math.abs(f.step)).toBeGreaterThan(0);
    const step = Math.abs(f.step);
    expect(step).toBeLessThanOrEqual(0.45);
  });
});

describe('screenWindow', () => {
  it('turns the gap between the panels into screen units', () => {
    const w = screenWindow({ top: 0, height: 800 }, { top: 200, bottom: 600 });
    expect(w).toEqual({ top: 0.5, bottom: -0.5 });
  });

  it('ignores a gap too thin to frame anyone in', () => {
    expect(screenWindow({ top: 0, height: 400 }, { top: 180, bottom: 200 })).toBeUndefined();
    expect(screenWindow({ top: 0, height: 400 }, null)).toBeUndefined();
  });
});
