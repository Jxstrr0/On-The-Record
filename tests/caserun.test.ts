import { describe, expect, it } from 'vitest';
import { playTrial } from '../game/rules/bots.ts';
import { CaseRun } from '../game/rules/caserun.ts';
import { validateCase } from '../game/rules/validate.ts';
import { MINI } from './fixtures/mini-case.ts';

describe('investigation', () => {
  it('spends prep days and reveals knowledge', () => {
    const run = new CaseRun(MINI, 's');
    run.begin();
    expect(run.availableLeads().map((l) => l.id)).not.toContain('get-receipt');
    run.follow('pal');
    expect(run.state.daysLeft).toBe(2);
    expect(run.state.found).toContain('lead:pal');
    expect(run.availableLeads().map((l) => l.id)).toContain('get-receipt');
    run.follow('get-receipt');
    expect(run.state.found).toContain('ev:receipt');
  });

  it('knows the prep days it began with, a career’s extra one included', () => {
    const run = new CaseRun(MINI, 's', undefined, { patience: 0, rivalWins: 0, ids: [], perks: ['prep-day'] });
    expect(run.prepDays).toBe(4);
    run.begin();
    run.follow('pal');
    expect([run.state.daysLeft, run.prepDays]).toEqual([3, 4]);
  });

  it('moves to pretrial when the days run out', () => {
    const run = new CaseRun(MINI, 's');
    run.begin();
    run.follow('canvass');
    run.follow('glasses');
    expect(run.state.stage).toBe('pretrial');
    expect(run.state.offer).toBe('none');
  });

  it('makes an offer when the defence found enough', () => {
    const run = new CaseRun(MINI, 's');
    run.begin();
    for (const id of ['pal', 'get-receipt', 'statement']) run.follow(id);
    expect(run.state.stage).toBe('pretrial');
    expect(run.state.offer).toBe('open');
    run.acceptOffer();
    // The record reads as a result, not the offer's command (playtest round 2, finding 33).
    expect(run.state.result).toEqual({ outcome: 'partial', label: 'Plea to a lesser offence.', points: 8, via: 'deal' });
  });
});

describe('pretrial', () => {
  it('grants a motion only with a basis', () => {
    const a = new CaseRun(MINI, 's');
    a.begin();
    a.endInvestigation();
    expect(a.bringMotion('exclude-photo')).toBe(false);
    const b = new CaseRun(MINI, 's');
    b.begin();
    b.follow('statement');
    b.endInvestigation();
    expect(b.bringMotion('exclude-photo')).toBe(true);
    expect(() => b.bringMotion(null)).toThrow();
  });

  it('a granted motion keeps the evidence out of the trial', () => {
    const run = new CaseRun(MINI, 's');
    run.begin();
    run.follow('statement');
    run.endInvestigation();
    run.bringMotion('exclude-photo');
    run.chooseTheory('wrong-man');
    run.startTrial();
    const t = playTrial(MINI, run.prep(), 's', 'expert');
    expect(t.state.entered).not.toContain('photo');
  });

  it('runs intake to verdict and records points', () => {
    const run = new CaseRun(MINI, 'full');
    run.begin();
    run.follow('pal');
    run.follow('get-receipt');
    run.follow('glasses');
    run.chooseTheory('wrong-man');
    const t = run.startTrial();
    t.act({ type: 'themes', ids: ['dark', 'elsewhere'] });
    for (let i = 0; i < 500 && t.prompt !== 'done'; i++) {
      if (t.prompt === 'objection') t.act({ type: 'allow' });
      else if (t.prompt === 'call') t.act(t.choices()[0]!.action);
      else if (t.prompt === 'closing') t.act({ type: 'close', ids: [] });
      else t.act({ type: 'finish' });
      run.update();
    }
    expect(run.state.stage).toBe('done');
    expect(run.state.result?.via).toBe('trial');
    const saved = JSON.parse(JSON.stringify(run.state));
    const again = new CaseRun(MINI, 'full', saved);
    expect(again.state.result).toEqual(run.state.result);
  });

  it('only the Crown can withdraw', () => {
    const run = new CaseRun(MINI, 's');
    run.begin();
    run.endInvestigation();
    expect(run.canWithdraw()).toBe(false);
    const crown = new CaseRun({ ...MINI, playerParty: 'claim' }, 's');
    crown.begin();
    crown.endInvestigation();
    crown.withdraw();
    expect(crown.state.result?.via).toBe('withdrawn');
  });
});

describe('validator', () => {
  it('passes the test case (non-strict: it is deliberately small)', () => {
    const r = validateCase(MINI, { strict: false });
    expect(r.errors).toEqual([]);
  });

  it("refuses a theory that shifts proof against the player's own side", () => {
    const bad = structuredClone(MINI);
    bad.theories[0]!.shift = { identity: 3 };
    expect(validateCase(bad, { strict: false }).errors.some((e) => e.includes('against the player'))).toBe(true);
    bad.theories[0]!.shift = { identity: -3 };
    expect(validateCase(bad, { strict: false }).errors.some((e) => e.includes('against the player'))).toBe(false);
  });

  it('catches broken references', () => {
    const broken = structuredClone(MINI);
    broken.lines = broken.lines.filter((l) => l.id !== 'a-eye-saw');
    broken.witnesses[0]!.direct[0]!.effects = { nope: 3 };
    broken.witnesses[0]!.cross[1]!.requires = ['fact:never'];
    broken.investigation.leads.push({ id: 'far', label: 'Far', kind: 'expert', days: 9, teaser: '', summary: '', reveals: ['fact:x'] });
    const r = validateCase(broken, { strict: false });
    expect(r.errors.join('\n')).toMatch(/a-eye-saw/);
    expect(r.errors.join('\n')).toMatch(/"nope"/);
    expect(r.errors.join('\n')).toMatch(/fact:never/);
    expect(r.errors.join('\n')).toMatch(/Lead "far" needs 9 days/);
  });

  it('enforces the full rules in strict mode', () => {
    const r = validateCase(MINI);
    expect(r.errors.join('\n')).toMatch(/3 to 5 issues/);
  });
});

describe('Crown disclosure', () => {
  // The same mini case played from the Crown's side: the neighbour's glasses
  // help the defence, so finding them means handing them over.
  const CROWN = {
    ...MINI,
    playerParty: 'claim' as const,
    path: 'crown' as const,
    investigation: {
      ...MINI.investigation,
      leads: MINI.investigation.leads.map((l) => (l.id === 'glasses' ? { ...l, disclose: { ids: ['fact:glasses'], note: 'Her eyesight.' } } : l)),
    },
  };

  it('hands the defence what the Crown finds', () => {
    const run = new CaseRun(CROWN, 's');
    run.begin();
    expect(run.disclosed()).toEqual([]);
    run.follow('glasses');
    expect(run.disclosed()).toEqual(['fact:glasses']);
    expect(run.state.notes.at(-1)?.disclosed).toBe('Her eyesight.');
    run.endInvestigation();
    run.chooseTheory('wrong-man');
    run.bringMotion(null);
    run.declineOffer();
    const t = run.startTrial();
    expect(t.knows('defence').has('fact:glasses')).toBe(true);
    expect(t.knows('claim').has('fact:glasses')).toBe(true);
  });

  it('discloses nothing for leads not followed', () => {
    const run = new CaseRun(CROWN, 's');
    run.begin();
    run.follow('pal');
    run.endInvestigation();
    run.chooseTheory('wrong-man');
    run.bringMotion(null);
    run.declineOffer();
    expect(run.startTrial().knows('defence').has('fact:glasses')).toBe(false);
  });

  it('only the Crown or plaintiff discloses', () => {
    const bad = { ...CROWN, playerParty: 'defence' as const };
    expect(validateCase(bad).errors.join(' ')).toMatch(/only the Crown or plaintiff discloses/);
    expect(validateCase(CROWN).errors.join(' ')).not.toMatch(/discloses/);
  });
});
