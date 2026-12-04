import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import firm from '../cases/career/firm.json';

// The stage 4 suite seats the firm's staff at their desks (OfficeView.setStaff),
// by the ids in cases/career/firm.json.
describe('the staff in the stage 4 suite', () => {
  const staff = (firm as { practice: { staff: { id: string }[] } }).practice.staff.map((s) => s.id);
  const suite = JSON.parse(readFileSync('public/proof/court/office4.json', 'utf8')) as { marks?: Record<string, { seated: boolean }> };

  it('has a seat at a desk for everyone the firm can hire', () => {
    expect(staff.length).toBeGreaterThan(0);
    for (const id of staff) expect(suite.marks?.[id]?.seated, id).toBe(true);
  });

  it('has a 3D person for everyone the firm can hire', () => {
    for (const id of staff) {
      expect(existsSync(`public/proof/people/${id}.json`), id).toBe(true);
      expect(existsSync(`public/proof/people/${id}.glb`), id).toBe(true);
    }
  });
});
