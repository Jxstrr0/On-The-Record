// Endings (game/rules/ending.ts), the last stage in promotion, and the firm's name.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { addToRecord, newCareer, type Career, type RecordEntry } from '../game/rules/career.ts';
import { capFor, endingFor, endingLines, TIERS, type EndingScenes } from '../game/rules/ending.ts';
import { cleanFirmName, FIRM_NAME_MAX, firmName, nameFirm } from '../game/rules/practice.ts';
import { progress, type Review, type StagePlan } from '../game/rules/promotion.ts';

const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const SCENES = read('../cases/career/endings.json') as EndingScenes;
const DOCKET = read('../cases/career/docket.json');

const c = (id: string, difficulty = 2) => ({ id, title: id, difficulty });
const finish = (career: Career, caseId: string, outcome: RecordEntry['outcome'], points: number): void =>
  void addToRecord(career, { caseId, title: caseId, outcome, label: '', via: 'trial', points, memento: '' });

const review = (outcome: RecordEntry['outcome'], id = 's4-08a-the-corner'): Review => ({
  stage: 4,
  points: 100,
  max: 400,
  threshold: 200,
  makeOrBreak: c(id, 5),
  result: { caseId: id, title: id, outcome, label: '', via: 'trial', points: 0, memento: '' },
  promoted: false,
  short: true,
  lostMakeOrBreak: outcome !== 'win',
});

describe('endings', () => {
  it('gives the ending for the title firm health earned', () => {
    expect(endingFor(review('win'), { value: 90, title: 'Managing partner' }, [])).toMatchObject({ tier: 'managing', capped: false, won: true });
    expect(endingFor(review('win'), { value: 70, title: 'Named partner' }, [])).toMatchObject({ tier: 'named', capped: false });
    expect(endingFor(review('loss'), { value: 30, title: 'Founder' }, [])).toMatchObject({ tier: 'founder', capped: false, won: false });
  });

  it('lets late promotions cap the ending: one late and the top is out of reach, two and the founder stays a founder', () => {
    expect(capFor([])).toBe('managing');
    expect(capFor([2])).toBe('named');
    expect(capFor([1, 3])).toBe('founder');
    expect(capFor([1, 2, 3])).toBe('founder');
    expect(endingFor(review('win'), { value: 95, title: 'Managing partner' }, [2])).toMatchObject({ tier: 'named', earned: 'managing', capped: true });
    expect(endingFor(review('win'), { value: 95, title: 'Managing partner' }, [1, 2])).toMatchObject({ tier: 'founder', capped: true });
    // A cap above what health earned changes nothing.
    expect(endingFor(review('win'), { value: 40, title: 'Founder' }, [1])).toMatchObject({ tier: 'founder', capped: false });
  });

  it('counts only a win on the make-or-break as won (a partial or a hung jury is not)', () => {
    expect(endingFor(review('partial', 's4-08b-the-notes'), { value: 70, title: 'Named partner' }, []).won).toBe(false);
  });

  it('plays the title scene for the path, then the capped line, then the slot 8 coda', () => {
    const e = endingFor(review('win', 's4-08b-the-notes'), { value: 95, title: 'Managing partner' }, [3]);
    expect(endingLines(SCENES, e, 'crown')).toEqual([...SCENES.tiers.named.scene.crown!, ...SCENES.capped.crown!, ...SCENES.codas['s4-08b-the-notes']!.won]);
    const lost = endingFor(review('loss'), { value: 20, title: 'Founder' }, []);
    expect(endingLines(SCENES, lost, 'defence')).toEqual([...SCENES.tiers.founder.scene.defence!, ...SCENES.codas['s4-08a-the-corner']!.lost]);
  });

  it('has a scene for every title on both paths, a capped line for both, and a coda for both files of the last slot', () => {
    const ids = new Set(SCENES.lines.map((l) => l.id));
    const named: string[] = [];
    for (const t of TIERS) {
      expect(SCENES.tiers[t].epilogue).toMatch(/\{firm\}/);
      for (const path of ['defence', 'crown']) named.push(...(SCENES.tiers[t].scene[path] ?? []));
      for (const path of ['defence', 'crown']) expect(SCENES.tiers[t].scene[path]?.length).toBeGreaterThan(0);
    }
    for (const path of ['defence', 'crown']) {
      expect(SCENES.capped[path]?.length).toBeGreaterThan(0);
      named.push(...SCENES.capped[path]!);
      const stage4 = DOCKET.paths[path].find((s: { stage: number }) => s.stage === 4);
      const last = stage4.cases[stage4.cases.length - 1] as string[];
      for (const id of last) {
        expect(SCENES.codas[id]?.won.length).toBeGreaterThan(0);
        expect(SCENES.codas[id]?.lost.length).toBeGreaterThan(0);
        named.push(...SCENES.codas[id]!.won, ...SCENES.codas[id]!.lost);
      }
    }
    for (const id of named) expect(ids.has(id), id).toBe(true);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9][a-z0-9.-]*$/);
    // No line goes unused.
    expect(new Set(named)).toEqual(ids);
  });
});

describe('the last stage', () => {
  const PLANS: StagePlan[] = [
    { stage: 3, planned: 2, cases: [c('a'), c('b')], secondChance: [c('s1')] },
    { stage: 4, planned: 2, cases: [c('d'), c('e')], secondChance: [], final: true },
  ];

  it('ends the career with an ending instead of a review, whatever the make-or-break', () => {
    const career = newCareer();
    for (const id of ['a', 'b', 'd']) finish(career, id, 'win', 20);
    let p = progress(career, PLANS);
    expect(p.finished).toBeUndefined();
    expect(p.next?.id).toBe('e');
    finish(career, 'e', 'loss', 0);
    p = progress(career, PLANS);
    expect(p.finished).toBe(true);
    expect(p.stage).toBe(4);
    expect(p.late).toEqual([]);
    expect(p.next).toBeUndefined();
    expect(p.sections.filter((s) => s.kind === 'review').map((s) => s.kind === 'review' && s.review.stage)).toEqual([3]);
    const end = p.sections.find((s) => s.kind === 'ending');
    expect(end?.kind === 'ending' && end.review.lostMakeOrBreak).toBe(true);
  });

  it('remembers earlier late promotions for the ending', () => {
    const career = newCareer();
    finish(career, 'a', 'win', 20);
    finish(career, 'b', 'loss', 0);
    finish(career, 's1', 'win', 20);
    for (const id of ['d', 'e']) finish(career, id, 'win', 20);
    const p = progress(career, PLANS);
    expect(p.finished).toBe(true);
    expect(p.late).toEqual([3]);
  });
});

describe('the firm name', () => {
  it('tidies a typed name to one line of single spaces, with no control characters, and a length cap', () => {
    expect(cleanFirmName('  Ward \n &\tPartners  ')).toBe('Ward & Partners');
    expect(cleanFirmName('\u0007')).toBe('');
    expect([...cleanFirmName('x'.repeat(100))]).toHaveLength(FIRM_NAME_MAX);
  });

  it('names the firm, can rename it, and refuses an empty name', () => {
    const career = newCareer();
    expect(firmName(career)).toBeUndefined();
    expect(nameFirm(career, '   ')).toBe(false);
    expect(firmName(career)).toBeUndefined();
    expect(nameFirm(career, 'Gault Street Law')).toBe(true);
    expect(firmName(career)).toBe('Gault Street Law');
    expect(nameFirm(career, 'Tannery Row Defence')).toBe(true);
    expect(firmName(career)).toBe('Tannery Row Defence');
  });

  it('reads a name from an old or edited save safely', () => {
    const career = newCareer();
    career.firm = { name: ' Two\nLines ' };
    expect(firmName(career)).toBe('Two Lines');
  });
});
