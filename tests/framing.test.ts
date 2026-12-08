// Shot framing (game/render/framing.ts): the camera keeps a shot's subject
// inside the gap the trial's panels leave, never half cuts a face, and steps
// aside only when someone nearer blocks the subject's face.
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { driftPose, frameShot, planDrift, screenWindow, type Drift } from '../game/render/framing.ts';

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

describe('planDrift', () => {
  /** The camera as it is part way through a drift. */
  function along(cam: THREE.PerspectiveCamera, d: Drift, s: number): THREE.PerspectiveCamera {
    const c = cam.clone();
    c.fov = driftPose(d, s, cam, c.position, c.quaternion);
    c.updateMatrixWorld(true);
    c.updateProjectionMatrix();
    return c;
  }
  const pose = (cam: THREE.PerspectiveCamera) => ({ quaternion: cam.quaternion, position: cam.position, fov: cam.fov });

  it('arcs round the speaker so they stay put while the room slides past', () => {
    const cam = camera(16 / 9, 30);
    const head = new THREE.Vector3(0, 1.6, -4);
    const d = planDrift({ camera: cam, subjects: [head], others: [], pose: pose(cam), pivot: head, travel: 0.32, push: 0, prefer: 1 })!;
    expect(d).not.toBeNull();
    const end = along(cam, d, 1);
    // the camera really moved, about the travel asked
    expect(end.position.distanceTo(cam.position)).toBeGreaterThan(0.25);
    // the speaker hasn't moved on screen
    const a = head.clone().project(cam);
    const b = head.clone().project(end);
    expect(Math.abs(a.x - b.x)).toBeLessThan(0.01);
    expect(Math.abs(a.y - b.y)).toBeLessThan(0.01);
    // but the wall behind them has
    const wall = new THREE.Vector3(1, 1.6, -12);
    expect(Math.abs(wall.clone().project(cam).x - wall.clone().project(end).x)).toBeGreaterThan(0.05);
  });

  it('goes the other way rather than through someone', () => {
    const cam = camera(16 / 9, 30);
    const head = new THREE.Vector3(0, 1.6, -4);
    // a first try that arcs left would take the camera into this head
    const d0 = planDrift({ camera: cam, subjects: [head], others: [], pose: pose(cam), pivot: head, travel: 0.32, push: 0, prefer: 1 })!;
    const p = along(cam, d0, 1).position;
    const inTheWay = new THREE.Vector3(p.x, 1.6, p.z + 0.3); // just behind where it would end up
    const d = planDrift({ camera: cam, subjects: [head], others: [inTheWay], pose: pose(cam), pivot: head, travel: 0.32, push: 0, prefer: 1 })!;
    expect(d).not.toBeNull();
    expect(Math.sign(d.angle)).toBe(-Math.sign(d0.angle));
  });

  it("never drifts a face half off the edge of the screen", () => {
    const cam = camera(16 / 9, 30);
    const head = new THREE.Vector3(0, 1.6, -4);
    // people across the room behind the speaker, one just inside each edge
    const others = [-1, 1].map((side) => {
      const o = new THREE.Vector3(0, 1.6, -9);
      for (let x = 0; x < 8; x += 0.01) {
        o.x = side * x;
        if (Math.abs(o.clone().add(new THREE.Vector3(side * 0.12, 0, 0)).project(cam).x) >= 0.98) break;
      }
      return o;
    });
    const d = planDrift({ camera: cam, subjects: [head], others, pose: pose(cam), pivot: head, travel: 0.32, push: 0, prefer: 1 });
    if (!d) return;
    for (const s of [0.5, 1]) {
      const c = along(cam, d, s);
      for (const o of others) {
        const xs = [-0.1, 0.1].map((dx) => o.clone().add(new THREE.Vector3(dx, 0.08, 0)).project(c).x);
        const inside = xs.every((x) => x >= -1 && x <= 1);
        const outside = xs.every((x) => x > 1) || xs.every((x) => x < -1);
        expect(inside || outside).toBe(true);
      }
    }
  });

  it('stays still when a wall is in the way both ways', () => {
    const cam = camera(16 / 9, 30);
    const head = new THREE.Vector3(0, 1.6, -4);
    const d = planDrift({ camera: cam, subjects: [head], others: [], pose: pose(cam), pivot: head, travel: 0.32, push: 0, prefer: 1, clear: () => false });
    expect(d).toBeNull();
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
