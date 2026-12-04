import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { aimed, faceMeshes, follow, fromClip } from '../game/render/person.ts';

/** A mesh with face shapes, as GLTFLoader makes them. */
function shaped(vertices: number, names: string[]): THREE.Mesh {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(vertices * 3), 3));
  const m = new THREE.Mesh(g);
  m.morphTargetDictionary = Object.fromEntries(names.map((n, i) => [n, i]));
  m.morphTargetInfluences = names.map(() => 0);
  return m;
}

describe('face shapes across a person in many parts', () => {
  it('drives the biggest part and copies its weights to the others by name', () => {
    const lashes = shaped(250, ['AK_10_EyeBlinkRight', 'AK_09_EyeBlinkLeft']);
    const skin = shaped(8000, ['AK_09_EyeBlinkLeft', 'AK_10_EyeBlinkRight', 'AA_VI_10_aa']);
    const shoes = shaped(900, ['Other']);
    const { face, followers } = faceMeshes([lashes, skin, shoes]);
    expect(face).toBe(skin);
    const inf = skin.morphTargetInfluences!;
    inf[0] = 0.8; // left blink
    inf[1] = 0.3;
    inf[2] = 1;
    follow(inf, followers);
    expect(lashes.morphTargetInfluences).toEqual([0.3, 0.8]);
    expect(shoes.morphTargetInfluences).toEqual([0]);
  });
});

describe('look-at on a bone the clip holds still', () => {
  it('starts from the clip pose each frame instead of adding up turns', () => {
    const eye = new THREE.Object3D();
    const rest = eye.quaternion.clone();
    const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.2);
    for (let frame = 0; frame < 5; frame++) {
      // the mixer leaves the bone alone (its value never changes)
      fromClip(eye);
      eye.quaternion.multiply(turn);
      aimed(eye);
    }
    expect(eye.quaternion.angleTo(rest)).toBeCloseTo(0.2, 5);
  });

  it('takes a new clip pose when the mixer writes one', () => {
    const head = new THREE.Object3D();
    const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.1);
    fromClip(head);
    head.quaternion.multiply(turn);
    aimed(head);
    const clip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.3);
    head.quaternion.copy(clip); // the mixer's new value
    fromClip(head);
    expect(head.quaternion.angleTo(clip)).toBeCloseTo(0, 6);
  });
});
