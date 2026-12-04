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

describe('roomFor (the set behind the menus)', () => {
  it("gives Bench mode's chambers a room for each court, whatever the lawyer's path", async () => {
    const { roomFor } = await import('../game/ui/scene.ts');
    for (const path of ['defence', 'crown'] as const) {
      expect([1, 2, 3].map((stage) => roomFor({ room: 'chambers', shot: 'wide', path, stage }))).toEqual(['chambers1', 'chambers2', 'chambers3']);
      expect(roomFor({ room: 'office', shot: 'wide', path, stage: 2 })).toBe(officeRoom(path, 2));
    }
  });

  it('has each chambers built and packed, with the bound judgments’ shelves and no record wall', async () => {
    const { readFileSync } = await import('node:fs');
    for (const room of ['chambers1', 'chambers2', 'chambers3']) {
      const m = JSON.parse(readFileSync(`public/proof/court/${room}.json`, 'utf8')) as { record?: unknown; judgments?: { slots: unknown[] }; cameras: { name: string }[] };
      expect(m.record, room).toBeUndefined();
      // room enough for every judgment a bench career gives, and more
      expect(m.judgments?.slots.length ?? 0, room).toBeGreaterThan(100);
      for (const shot of ['room', 'desk', 'record']) expect(m.cameras.some((c) => c.name === shot), `${room} ${shot}`).toBe(true);
    }
  });
});
