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

describe('a face of their own on a shared pool body', () => {
  it('gives the same character the same face every time, and others another', async () => {
    const { identityWeights } = await import('../game/render/person.ts');
    // Fixed numbers: art/people/faces.py draws the same ones, and a change here
    // would quietly change every witness's face.
    expect(identityWeights('pruden', 8)).toEqual([0.206, -0.764, -0.489, 0.215, 0.395, 0.251, 0.578, 0.871]);
    expect(identityWeights('pruden', 8)).toEqual(identityWeights('pruden', 8));
    expect(identityWeights('brisbois', 8)).not.toEqual(identityWeights('pruden', 8));
  });

  it('keeps every weight inside its shape range', async () => {
    const { identityMix, identityWeights } = await import('../game/render/person.ts');
    const ranges: [number, number][] = [[-1, 1], [-0.5, 1], [-0.5, 1]];
    for (const seed of ['a', 'b', 'reyes', 'okafor', 'dupuis', 'becker', 'szabo', 'x1', 'x2', 'x3']) {
      for (const w of identityWeights(seed, 9)) expect(Math.abs(w)).toBeLessThanOrEqual(1);
      identityMix(seed, ranges).forEach((w, i) => {
        expect(w).toBeGreaterThanOrEqual(ranges[i]![0]);
        expect(w).toBeLessThanOrEqual(ranges[i]![1]);
      });
    }
  });

  it('applies the mix to the face shapes by name and copies it to the followers', async () => {
    const { identityMix } = await import('../game/render/person.ts');
    const skin = shaped(8000, ['AA_VI_10_aa', 'ID_01_NoseSize', 'ID_04_Jaw']);
    const brows = shaped(200, ['ID_04_Jaw', 'ID_01_NoseSize']);
    const { face, followers } = faceMeshes([skin, brows]);
    const names = ['ID_01_NoseSize', 'ID_04_Jaw'];
    const mix = identityMix('becker', [[-1, 1], [-0.5, 1]]);
    names.forEach((n, i) => (face!.morphTargetInfluences![face!.morphTargetDictionary![n]!] = mix[i]!));
    follow(face!.morphTargetInfluences!, followers);
    expect(brows.morphTargetInfluences).toEqual([mix[1], mix[0]]);
  });
});
