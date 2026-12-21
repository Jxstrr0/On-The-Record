import { describe, expect, it } from 'vitest';
import { playTrial } from '../game/rules/bots.ts';
import { Trial } from '../game/rules/trial.ts';
import { decideVerdict, recordPoints } from '../game/rules/verdict.ts';
import { EMPTY_PREP, FULL_PREP, MINI } from './fixtures/mini-case.ts';

function start(prep = FULL_PREP, seed = 'seed-1') {
  const t = new Trial(MINI, prep, seed);
  t.act({ type: 'themes', ids: ['dark', 'accident'] });
  return t;
}

describe('trial flow', () => {
  it('opens on the theme choice', () => {
    const t = new Trial(MINI, FULL_PREP, 's');
    expect(t.prompt).toBe('themes');
    expect(() => t.act({ type: 'themes', ids: ['dark'] })).toThrow();
  });

  it("moves into the Crown's case after the openings", () => {
    const t = start();
    expect(t.state.phase).toBe('claim-case');
    expect(t.state.stand).toBe('eye');
    expect(['objection', 'cross']).toContain(t.prompt);
  });

  it('plays the same way twice from the same seed and actions', () => {
    const a = playTrial(MINI, FULL_PREP, 'same', 'average');
    const b = playTrial(MINI, FULL_PREP, 'same', 'average');
    expect(a.state.log).toEqual(b.state.log);
    expect(a.state.verdict).toEqual(b.state.verdict);
  });

  it("says each part's actions, and how they were worked out", () => {
    const t = start();
    const phase = t.state.log.find((e) => e.kind === 'phase' && e.budget);
    const b = phase?.budget?.defence;
    expect(b).toBeDefined();
    expect(b?.total).toBe(t.state.ap.defence);
    expect(b?.total).toBe((b?.base ?? 0) + (b?.perWitness ?? 0) * (b?.witnesses ?? 0) + (b?.patience ?? 0) + (b?.junior ?? 0));
  });

  it('logs every patience change, so the log adds up to the patience', () => {
    const t = playTrial(MINI, FULL_PREP, 'tally', 'average');
    for (const party of ['claim', 'defence'] as const) {
      const moved = t.state.log.filter((e) => e.kind === 'tally' && e.party === party).reduce((sum, e) => sum + (e.patience ?? 0), 0);
      expect(Math.round((t.state.patience[party] - moved) * 10) / 10).toBe(Math.round(new Trial(MINI, FULL_PREP, 'tally').state.patience[party] * 10) / 10);
    }
  });

  it('can be saved and resumed mid-trial', () => {
    const t = start();
    const saved = JSON.parse(JSON.stringify(t.state));
    const resumed = new Trial(MINI, FULL_PREP, 'seed-1', saved);
    expect(resumed.prompt).toBe(t.prompt);
    expect(resumed.choices()).toEqual(t.choices());
  });

  it('finishes with a verdict for every policy', () => {
    for (const policy of ['expert', 'average', 'random', 'passive'] as const) {
      for (let i = 0; i < 20; i++) {
        const t = playTrial(MINI, FULL_PREP, `run-${i}`, policy);
        expect(t.state.verdict).not.toBeNull();
        for (const v of Object.values(t.state.proof)) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(100);
        }
      }
    }
  });

  it('rewards skill: the expert wins more often than the passive player', () => {
    let expert = 0;
    let passive = 0;
    for (let i = 0; i < 100; i++) {
      if (playTrial(MINI, FULL_PREP, `skill-${i}`, 'expert').state.verdict?.outcome === 'win') expert++;
      if (playTrial(MINI, FULL_PREP, `skill-${i}`, 'passive').state.verdict?.outcome === 'win') passive++;
    }
    expect(expert).toBeGreaterThan(passive);
  });
});

describe('objections', () => {
  /** Step the trial until the Crown asks the given question. */
  function untilPending(id: string) {
    for (let seed = 0; seed < 200; seed++) {
      const t = start(FULL_PREP, `obj-${seed}`);
      for (let i = 0; i < 20 && t.prompt === 'objection'; i++) {
        if (t.state.pending?.id === id) return t;
        t.act({ type: 'allow' });
      }
    }
    throw new Error(`Crown never asked ${id}`);
  }

  it('sustains the right ground and strikes the answer', () => {
    const t = untilPending('eye-heard');
    const before = t.state.proof.identity;
    t.act({ type: 'object', ground: 'hearsay' });
    expect(t.state.log.some((e) => e.kind === 'ruling' && e.text === 'Sustained')).toBe(true);
    expect(t.state.record).not.toContain('said:eye-heard');
    expect(t.ws('eye').used).toContain('eye-heard');
    expect(t.state.proof.identity).toBeLessThanOrEqual(before as number);
  });

  it('overrules the wrong ground and costs patience', () => {
    const t = untilPending('eye-heard');
    const patience = t.state.patience.defence;
    t.act({ type: 'object', ground: 'leading' });
    expect(t.state.log.some((e) => e.kind === 'ruling' && e.text === 'Overruled')).toBe(true);
    expect(t.state.record).toContain('said:eye-heard');
    expect(t.state.patience.defence).toBeLessThan(patience);
    // ...and logs why, so the screen can say so under the ruling.
    const tally = t.state.log.find((e) => e.kind === 'tally');
    expect(tally).toMatchObject({ party: 'defence', text: 'objection overruled' });
    expect(tally?.patience).toBe(t.state.patience.defence - patience);
  });

  it('overrules an objection to a proper question', () => {
    const t = untilPending('eye-saw');
    t.act({ type: 'object', ground: 'relevance' });
    expect(t.state.record).toContain('said:eye-saw');
  });

  it('logs an appealable error when the judge wrongly overrules', () => {
    // Stage 2: in stage 1 the player's first right objection always stands (playtest round 2).
    const c = { ...MINI, stage: 2 as const, judge: { ...MINI.judge, errorRate: 1 } };
    for (let seed = 0; seed < 200; seed++) {
      const t = new Trial(c, FULL_PREP, `err-${seed}`);
      t.act({ type: 'themes', ids: ['dark', 'accident'] });
      for (let i = 0; i < 20 && t.prompt === 'objection'; i++) {
        if (t.state.pending?.id === 'eye-heard') {
          t.act({ type: 'object', ground: 'hearsay' });
          expect(t.state.errors).toEqual([{ kind: 'good-objection-overruled', against: 'defence', ground: 'hearsay', item: 'eye-heard', witness: 'eye' }]);
          return;
        }
        t.act({ type: 'allow' });
      }
    }
    throw new Error('never reached');
  });
});

describe('cross-examination', () => {
  function crossEye(prep = FULL_PREP) {
    for (let seed = 0; seed < 200; seed++) {
      const t = start(prep, `cross-${seed}`);
      while (t.prompt === 'objection') t.act({ type: 'allow' });
      if (t.prompt === 'cross' && t.state.stand === 'eye' && t.state.record.includes('said:eye-saw')) return t;
    }
    throw new Error('no cross');
  }

  it('locks lines behind what investigation found', () => {
    const bare = crossEye(EMPTY_PREP);
    const ids = bare.availableCross('eye', 'defence').map((x) => x.id);
    expect(ids).toContain('eye-light');
    expect(ids).not.toContain('eye-glasses');
    expect(ids).not.toContain('eye-statement');
    const full = crossEye();
    expect(full.availableCross('eye', 'defence').map((x) => x.id)).toEqual(expect.arrayContaining(['eye-glasses', 'eye-statement']));
  });

  it('impeachment drops credibility and takes back earlier testimony', () => {
    const t = crossEye();
    const cred = t.ws('eye').credibility;
    const before = t.state.proof.identity as number;
    t.act({ type: 'cross', id: 'eye-statement' });
    while (t.prompt === 'objection') t.act({ type: 'allow' });
    expect(t.ws('eye').credibility).toBe(cred - 40);
    expect(t.state.record).toContain('impeached:eye-statement');
    expect(t.state.proof.identity).toBeLessThan(before - 8);
  });

  it('pressing a sympathetic witness costs patience when it lands', () => {
    for (let seed = 0; seed < 50; seed++) {
      const t = crossEye();
      const patience = t.state.patience.defence;
      t.act({ type: 'cross', id: 'eye-glasses' });
      if (t.state.record.includes('said:eye-glasses')) {
        expect(t.state.patience.defence).toBeLessThan(patience);
        expect(t.state.record).toContain('broken:eye');
        return;
      }
    }
    throw new Error('press never landed');
  });
});

describe('defence case and closing', () => {
  it("only lets the player call witnesses they found", () => {
    const t = playTrial(MINI, EMPTY_PREP, 'x', 'expert');
    expect(t.ws('pal').called).toBe(false);
    const u = playTrial(MINI, FULL_PREP, 'x', 'expert');
    expect(u.ws('pal').called).toBe(true);
  });

  it('a leading question struck by objection can be asked properly', () => {
    let tested = false;
    for (let seed = 0; seed < 100 && !tested; seed++) {
      const t = start(FULL_PREP, `lead-${seed}`);
      for (let i = 0; i < 200 && t.state.phase !== 'defence-case'; i++) {
        if (t.prompt === 'objection') t.act({ type: 'allow' });
        else if (t.prompt === 'cross' || t.prompt === 'direct') t.act({ type: 'finish' });
        else break;
      }
      if (t.prompt !== 'call') continue;
      t.act({ type: 'call', witness: 'pal' });
      t.act({ type: 'ask', id: 'pal-lead' });
      if (t.ws('pal').used.includes('pal-lead') && !t.state.record.includes('said:pal-lead')) {
        expect(t.availableTestimony('pal', 'defence').map((x) => x.id)).toContain('pal-where');
        tested = true;
      }
    }
    expect(tested).toBe(true);
  });

  it('unproven closing points backfire', () => {
    const t = playTrial(MINI, EMPTY_PREP, 'close', 'passive');
    expect(t.state.verdict).not.toBeNull();
    const u = new Trial(MINI, EMPTY_PREP, 'close2');
    u.act({ type: 'themes', ids: ['dark', 'accident'] });
    for (let i = 0; i < 500 && u.prompt !== 'closing'; i++) {
      if (u.prompt === 'objection') u.act({ type: 'allow' });
      else u.act({ type: u.prompt === 'call' ? 'rest' : 'finish' });
    }
    const before = u.state.proof.identity as number;
    u.act({ type: 'close', ids: ['c-receipt'] });
    expect(u.state.log.some((e) => e.text.includes("isn't on the record"))).toBe(true);
    expect(u.state.proof.identity).toBeGreaterThanOrEqual(before);
  });
});

describe('a granted motion', () => {
  const c = { ...MINI, motions: MINI.motions.map((m) => ({ ...m, shift: { identity: -8 } })) };
  const won = new Trial(c, { ...FULL_PREP, granted: ['exclude-photo'] }, 's');
  const lost = new Trial(c, FULL_PREP, 's');

  it('moves where the proof starts', () => {
    expect(won.state.proof.identity).toBe((lost.state.proof.identity ?? 0) - 8);
  });

  it('leaves nothing to say about evidence the judge threw out', () => {
    const out = c.evidence.find((e) => e.excludedBy === 'exclude-photo');
    expect(out).toBeDefined();
    expect(lost.earnable(out!.side, [`exhibit:${out!.id}`])).toBe(true);
    expect(won.earnable(out!.side, [`exhibit:${out!.id}`])).toBe(false);
  });
});

describe('put it to them', () => {
  /** The eyewitness denies the first press the player tries, and the player holds (or doesn't) the proof. */
  function denied(found: string[]) {
    const c = structuredClone(MINI);
    const eye = c.witnesses.find((w) => w.id === 'eye')!;
    const press = eye.cross.find((x) => x.kind === 'press')!;
    delete press.requires;
    press.put = { needs: ['fact:glasses'], line: press.lines[0]! };
    for (let i = 0; i < 200; i++) {
      const t = new Trial(c, { ...FULL_PREP, found }, `put-${i}`);
      t.act({ type: 'themes', ids: ['dark', 'accident'] });
      while (t.prompt === 'objection') t.act({ type: 'allow' });
      if (t.prompt !== 'cross' || !t.choices().some((x) => x.action.type === 'cross' && x.action.id === press.id)) continue;
      t.act({ type: 'cross', id: press.id });
      if (t.prompt === 'cross' && !t.state.record.includes(`said:${press.id}`)) return { t, press };
    }
    throw new Error('the witness never denied it');
  }
  const put = (t: Trial) => t.choices().find((x) => x.action.type === 'put');

  it('opens when a witness denies what the player can prove, and always lands', () => {
    const { t, press } = denied(FULL_PREP.found);
    const ap = t.state.ap.defence;
    const cred = t.ws('eye').credibility;
    const proof = t.state.proof.identity!;
    expect(put(t)?.cost).toBe(1);
    t.act(put(t)!.action);
    expect(t.state.ap.defence).toBe(ap - 1);
    expect(t.ws('eye').credibility).toBeLessThan(cred);
    expect(t.state.record).toContain(`said:${press.id}`);
    expect(t.state.proof.identity!).toBeLessThan(proof);
    expect(put(t)).toBeUndefined();
  });

  it("isn't offered to a player who never found the proof", () => {
    const { t, press } = denied(FULL_PREP.found.filter((f) => f !== 'fact:glasses'));
    expect(put(t)).toBeUndefined();
    expect(() => t.act({ type: 'put', id: press.id })).toThrow();
  });
});

describe('verdicts and points', () => {
  it('convicts only when every issue is proved beyond reasonable doubt', () => {
    expect(decideVerdict(MINI, { identity: 80, intent: 76 }).result).toBe('claim');
    expect(decideVerdict(MINI, { identity: 80, intent: 74 }).result).toBe('defence');
    expect(decideVerdict(MINI, { identity: 80, intent: 74 }).outcome).toBe('win');
  });

  it('gives a partial result for a lesser offence', () => {
    const c = { ...MINI, lesser: { issues: ['identity'], label: 'Guilty of a lesser offence' } };
    expect(decideVerdict(c, { identity: 80, intent: 10 }).outcome).toBe('partial');
  });

  it('scores outcome times difficulty', () => {
    expect(recordPoints(3, 'win')).toBe(30);
    expect(recordPoints(3, 'appealWin')).toBe(18);
    expect(recordPoints(3, 'partial')).toBe(12);
    expect(recordPoints(3, 'loss')).toBe(0);
  });
});
