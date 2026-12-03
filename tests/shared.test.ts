// Shared files: one second-chance case, played from either chair.
import { describe, expect, it } from 'vitest';
import { expand, forChair, isShared } from '../game/rules/shared.ts';
import type { SharedCaseFile } from '../game/rules/types.ts';

const chairBits = (player: 'claim' | 'defence', opponent: string, lead: string) => ({
  playerParty: player,
  cast: [
    { id: 'player', name: 'You', role: 'counsel' },
    { id: opponent, name: opponent, role: 'the other side' },
  ],
  counsel: { player: 'player', opponent },
  intake: { charge: 'Theft', summary: 'A file.', client: 'acc', prepDays: 2, lines: [`x.intake.${opponent}.01`] },
  opponent: { id: opponent, style: 'grinder', knows: [], themes: [] },
  investigation: { start: [], leads: [{ id: lead, label: lead, kind: 'records', days: 1, teaser: '', summary: '', reveals: [] }] },
  theories: [],
  memento: { id: 'm', name: 'm', description: '' },
});

const file = {
  id: 'x-01', title: 'R. v. X', kind: 'criminal', court: 'provincial', path: 'shared', stage: 1, difficulty: 2, verdictBy: 'judge',
  cast: [{ id: 'acc', name: 'Accused', role: 'the accused' }, { id: 'w', name: 'Witness', role: 'a witness' }],
  judge: { id: 'okafor', patience: 60, strictness: 0.5, errorRate: 0.1 },
  issues: [{ id: 'taking', name: 'Taking', question: '?', start: 60 }],
  witnesses: [{ id: 'w', calledBy: 'claim', sympathetic: false, composure: 50, credibility: 50,
    direct: [{ id: 'd1', topic: 't', lines: ['x.direct.claim.01', 'x.direct.w.01'], effects: { taking: 5 } }],
    cross: [{ id: 'c1', kind: 'question', topic: 't', lines: ['x.cross.defence.01', 'x.cross.w.01'], effects: { taking: -5 }, excludedBy: 'keep-out' }] }],
  evidence: [], closing: [],
  lines: [
    { id: 'x.direct.claim.01', speaker: 'claim', text: 'Crown asks.' },
    { id: 'x.direct.w.01', speaker: 'w', text: 'Witness answers.' },
    { id: 'x.cross.defence.01', speaker: 'defence', text: 'Defence asks.' },
    { id: 'x.cross.w.01', speaker: 'w', text: 'Witness answers again.' },
    { id: 'x.intake.feist.01', speaker: 'feist', text: 'Feist hands it over.' },
    { id: 'x.intake.crake.01', speaker: 'crake', text: 'Crake hands it over.' },
  ],
  chairs: {
    defence: { ...chairBits('defence', 'crake', 'd-lead'), issueStart: { taking: 70 } },
    crown: { ...chairBits('claim', 'feist', 'c-lead'), motions: [{ id: 'keep-out', label: 'Keep it out', argument: '', requires: [] }] },
  },
} as unknown as SharedCaseFile;

describe('shared files', () => {
  it('knows a shared file', () => expect(isShared(file)).toBe(true));

  it('gives counsel lines to whoever sits in that chair', () => {
    const d = forChair(file, 'defence');
    const c = forChair(file, 'crown');
    const who = (f: typeof d, id: string) => f.lines.find((l) => l.id === id)?.speaker;
    expect(who(d, 'x.cross.defence.01')).toBe('player');
    expect(who(d, 'x.direct.claim.01')).toBe('crake');
    expect(who(c, 'x.direct.claim.01')).toBe('player');
    expect(who(c, 'x.cross.defence.01')).toBe('feist');
    expect(who(d, 'x.direct.w.01')).toBe('w');
  });

  it("takes each chair's own parts, cast and issue starts", () => {
    const d = forChair(file, 'defence');
    const c = forChair(file, 'crown');
    expect([d.path, d.playerParty, c.path, c.playerParty]).toEqual(['defence', 'defence', 'crown', 'claim']);
    expect(d.investigation.leads.map((l) => l.id)).toEqual(['d-lead']);
    expect(c.investigation.leads.map((l) => l.id)).toEqual(['c-lead']);
    expect(d.cast.map((m) => m.id)).toEqual(['acc', 'w', 'player', 'crake']);
    expect(d.issues[0]!.start).toBe(70);
    expect(c.issues[0]!.start).toBe(60);
    expect('chairs' in d).toBe(false);
  });

  it("drops a motion's exclusion in the chair that can't argue it", () => {
    expect(forChair(file, 'crown').witnesses[0]!.cross[0]!.excludedBy).toBe('keep-out');
    expect('excludedBy' in forChair(file, 'defence').witnesses[0]!.cross[0]!).toBe(false);
  });

  it("keeps only the lines a chair's file uses", () => {
    const d = forChair(file, 'defence');
    expect(d.lines.map((l) => l.id)).toContain('x.intake.crake.01');
    expect(d.lines.map((l) => l.id)).not.toContain('x.intake.feist.01');
  });

  it('expands a shared file into both chairs and leaves others alone', () => {
    expect(expand(file).map((f) => f.path)).toEqual(['defence', 'crown']);
    const plain = forChair(file, 'crown');
    expect(expand(plain)).toEqual([plain]);
  });
});
