import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { officeRoom } from '../game/ui/office-screen.ts';

describe('officeRoom', () => {
  it('gives each stage its own office, dressed for the path', () => {
    expect(officeRoom('defence', 1)).toBe('office1');
    expect(officeRoom('crown', 1)).toBe('office1c');
    expect(officeRoom('defence', 2)).toBe('office2');
    expect(officeRoom('crown', 2)).toBe('office2c');
    expect(officeRoom('defence', 3)).toBe('office3');
    expect(officeRoom('crown', 3)).toBe('office3c');
  });

  it("puts both paths in their own firm's suite in stage 4", () => {
    expect(officeRoom('defence', 4)).toBe('office4');
    expect(officeRoom('crown', 4)).toBe('office4');
  });

  it('only ever names a room that is built and packed', () => {
    for (const path of ['defence', 'crown'] as const) {
      for (const stage of [1, 2, 3, 4]) {
        const room = officeRoom(path, stage);
        expect(existsSync(`public/proof/court/${room}.json`), room).toBe(true);
      }
    }
  });
});
