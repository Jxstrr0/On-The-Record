// Fixes from playtest round 1 (4 December 2026), checked on the real case files.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Trial } from '../game/rules/trial.ts';
import type { CaseFile, Prep } from '../game/rules/types.ts';
import { REASON, STOCK } from '../game/rules/stock.ts';
import { TUNING } from '../game/rules/tuning.ts';
import { debrief, isEmpty } from '../game/rules/debrief.ts';

const load = (id: string): CaseFile => JSON.parse(readFileSync(new URL(`../cases/${id}/case.json`, import.meta.url), 'utf8')) as CaseFile;

/** Every knowledge id the case can give, so every move is open. */
function fullPrep(c: CaseFile): Prep {
  const found = [...new Set([...c.investigation.start, ...c.investigation.leads.flatMap((l) => [`lead:${l.id}`, ...l.reveals])])];
  const theory = c.theories.find((t) => (t.requires ?? []).every((r) => found.includes(r)))!;
  return { found, theory: theory.id, granted: [] };
}

/** Let the trial run, passing on every choice, until `stop` holds. */
function until(t: Trial, stop: (t: Trial) => boolean): void {
  if (t.prompt === 'themes') t.act({ type: 'themes', ids: t.theory.themes.slice(0, t.themeCount).map((x) => x.id) });
  for (let i = 0; i < 500 && !stop(t) && t.prompt !== 'done'; i++) {
    if (t.prompt === 'objection') t.act({ type: 'allow' });
    else if (t.prompt === 'call') t.act({ type: 'rest' });
    else if (t.prompt === 'closing') t.act({ type: 'close', ids: [] });
    else t.act({ type: 'finish' });
  }
}

describe('pinning a witness before an impeachment (finding 3)', () => {
  const c = load('d1-01-porch-light');

  it("lets the player ask Mrs. Becker what he wore when the Crown didn't, then use the 911 call", () => {
    const t = new Trial(c, fullPrep(c), 'pin-1');
    until(t, (x) => x.prompt === 'cross' && x.state.stand === 'becker');
    expect(t.prompt).toBe('cross');
    // As if the Crown never asked it (it often doesn't).
    const ws = t.ws('becker');
    t.state.record = t.state.record.filter((id) => id !== 'said:becker-jacket');
    ws.used = ws.used.filter((id) => id !== 'becker-jacket');
    ws.heard = ws.heard.filter((id) => id !== 'becker-jacket');
    expect(t.choices().some((ch) => ch.action.type === 'cross' && ch.action.id === 'becker-911')).toBe(false);
    const pin = t.choices().find((ch) => ch.action.type === 'pin');
    expect(pin?.label).toBe('What he was wearing');
    expect(pin?.tag).toBe('pin');
    const ap = t.state.ap.defence;
    t.act(pin!.action);
    expect(t.state.ap.defence).toBe(ap - 1);
    expect(t.state.record).toContain('said:becker-jacket');
    expect(t.state.log.some((e) => e.kind === 'note' && e.text.includes('you can impeach it'))).toBe(true);
    expect(t.choices().some((ch) => ch.action.type === 'cross' && ch.action.id === 'becker-911')).toBe(true);
    expect(t.choices().some((ch) => ch.action.type === 'pin')).toBe(false);
  });

  it('is never offered without the impeachment found, nor to opposing counsel', () => {
    const prep = fullPrep(c);
    const t = new Trial(c, { ...prep, found: prep.found.filter((f) => f !== 'ev:911-call') }, 'pin-2');
    until(t, (x) => x.prompt === 'cross' && x.state.stand === 'becker');
    t.state.record = t.state.record.filter((id) => id !== 'said:becker-jacket');
    t.ws('becker').used = t.ws('becker').used.filter((id) => id !== 'becker-jacket');
    expect(t.pinnable('becker', 'defence')).toEqual([]);
    expect(t.pinnable('becker', 'claim')).toEqual([]);
  });
});

describe('exhibits speak through the witness on the stand (finding 2)', () => {
  it('the accused, not Ms. Abernathy, describes the phone video when he enters it', () => {
    const c = load('d1-03-last-call');
    const t = new Trial(c, fullPrep(c), 'exhibit-1');
    until(t, (x) => x.prompt === 'call' && x.state.phase === 'defence-case');
    t.act({ type: 'call', witness: 'thibodeau' });
    expect(t.choices().some((ch) => ch.action.type === 'exhibit' && ch.action.id === 'phone-video')).toBe(true);
    const from = t.state.log.length;
    t.act({ type: 'exhibit', id: 'phone-video' });
    const said = t.state.log.slice(from).filter((e) => e.kind === 'line').map((e) => e.speaker);
    expect(said).toContain('thibodeau');
    expect(said).not.toContain('abernathy');
  });
});

describe('nothing vanishes without a word (finding 4)', () => {
  it('says when the defence has no witnesses to call', () => {
    const c = load('d1-02-bottom-rack');
    const t = new Trial(c, { found: c.investigation.start, theory: c.theories.find((x) => !x.requires?.length)!.id, granted: [] }, 'empty-1');
    until(t, (x) => x.state.phase === 'closing');
    expect(t.state.log.some((e) => e.kind === 'note' && e.text.startsWith('You have no witnesses to call'))).toBe(true);
  });

  it('says when a question goes because the same ground was covered', () => {
    const c = load('d1-01-porch-light');
    const t = new Trial(c, fullPrep(c), 'group-1');
    until(t, (x) => x.prompt === 'call' && x.state.phase === 'defence-case');
    t.act({ type: 'call', witness: 'dupuis' });
    t.act({ type: 'ask', id: 'dupuis-didnt' });
    while (t.prompt === 'objection') t.act({ type: 'allow' });
    expect(t.state.log.some((e) => e.kind === 'note' && e.text === '"That he didn\'t touch the truck" is covered: same ground as that answer.')).toBe(true);
  });
});

describe('the log reads properly (finding 15)', () => {
  it('starts notes with a capital and never doubles quotes', () => {
    const c = load('d1-02-bottom-rack');
    const t = new Trial(c, fullPrep(c), 'log-1');
    until(t, () => false);
    for (const e of t.state.log.filter((x) => x.kind === 'note')) {
      expect(e.text[0]).toBe(e.text[0]!.toUpperCase());
      expect(e.text).not.toMatch(/""|“"|"”/);
    }
  });
});

describe('nothing gives away facts the player never found (finding 7)', () => {
  const c = load('d1-01-porch-light');

  it('a closing argument shows only if the player could have proved it', () => {
    const prep = fullPrep(c);
    const bare = new Trial(c, { ...prep, found: prep.found.filter((f) => f !== 'fact:tv-glasses') }, 'earn-1');
    const glasses = c.closing.find((p) => p.id === 'd-glasses')!;
    const uniform = c.closing.find((p) => p.id === 'd-uniform')!;
    expect(bare.earnable('defence', glasses.needs)).toBe(false);
    expect(bare.earnable('defence', uniform.needs)).toBe(true);
    const full = new Trial(c, prep, 'earn-2');
    expect(full.earnable('defence', glasses.needs)).toBe(true);
  });

  it('a motion is backed only once its facts are found', async () => {
    const { CaseRun } = await import('../game/rules/caserun.ts');
    const run = new CaseRun(c, 'motion-1');
    run.begin();
    const m = run.motions().find((x) => x.id === 'exclude-showup')!;
    expect(run.backed(m)).toBe(false);
    run.follow('ask-reyes');
    expect(run.backed(m)).toBe(true);
  });
});

describe('the judge says why (finding 6)', () => {
  const c = load('d1-01-porch-light');

  /** Object on a wrong ground to the Crown's first proper question; returns the log after it and the patience lost. */
  function wrongObjection(file: CaseFile) {
    const t = new Trial(file, fullPrep(file), 'reason-1');
    let found = false;
    until(t, (x) => {
      if (x.prompt !== 'objection' || !x.state.pending) return false;
      const w = x.witness(x.state.stand!);
      const item = [...w.direct, ...w.cross].find((d) => d.id === x.state.pending!.id);
      return (found = !item?.objection);
    });
    expect(found).toBe(true);
    const before = t.state.patience.defence;
    const from = t.state.log.length;
    t.act({ type: 'object', ground: 'hearsay' });
    return { log: t.state.log.slice(from), lost: before - t.state.patience.defence, t };
  }

  it('gives a one-line reason after every ruling', () => {
    const { log } = wrongObjection(c);
    const said = log.filter((e) => e.kind === 'line').map((e) => e.text);
    expect(said).toContain(STOCK.overruled);
    expect(said[said.indexOf(STOCK.overruled) + 1]).toBe(REASON.wrongGround.hearsay);
    // A whole trial: every ruling is followed by its reason.
    const t = new Trial(c, fullPrep(c), 'reason-2');
    until(t, () => false);
    const lines = t.state.log.filter((e) => e.kind === 'line');
    lines.forEach((e, i) => {
      if (e.text === STOCK.sustained) expect(Object.values(REASON.sustained)).toContain(lines[i + 1]?.text);
      if (e.text === STOCK.overruled) expect(lines[i + 1]?.speaker).toBe(c.judge.id);
    });
  });

  it('costs less patience for a wrong objection in stage 1', () => {
    expect(c.stage).toBe(1);
    const { lost } = wrongObjection(c);
    const strict = 1 + (TUNING.patience.strictScale - 1) * c.judge.strictness;
    expect(lost).toBe(Math.round(TUNING.patience.wrongObjectionStage1 * strict));
    const later = wrongObjection({ ...c, stage: 2 });
    expect(later.lost).toBe(Math.round(TUNING.patience.wrongObjection * strict));
  });
});

describe('what you missed (finding 9)', () => {
  it('lists unfollowed leads, unproved arguments and unused impeachments', async () => {
    const { CaseRun } = await import('../game/rules/caserun.ts');
    const c = load('d1-01-porch-light');
    const run = new CaseRun(c, 'debrief-1');
    run.begin();
    // Nothing followed.
    run.endInvestigation();
    const d0 = debrief(c, run.state);
    expect(d0.leads.length).toBeGreaterThan(0);
    expect(d0.leads.every((l) => !l.deadEnd)).toBe(true);
    expect(d0.leads.length).toBeLessThanOrEqual(4);
  });

  it('finds the unused 911 call after a trial that never used it', () => {
    const c = load('d1-01-porch-light');
    const t = new Trial(c, fullPrep(c), 'debrief-2');
    until(t, () => false);
    const state = { found: fullPrep(c).found, followed: c.investigation.leads.map((l) => l.id), trial: t.state } as unknown as Parameters<typeof debrief>[1];
    const d = debrief(c, state);
    expect(d.leads).toEqual([]);
    expect(d.impeachments.some((m) => m.line.id === 'becker-911' && m.found)).toBe(true);
    expect(d.arguments.length).toBeGreaterThan(0);
    expect(d.arguments.every((a) => a.missing.every((n) => !t.state.record.includes(n)))).toBe(true);
    expect(isEmpty(d)).toBe(false);
  });
});

describe("the client's own story (finding 8)", () => {
  // Kelbo, 4 December 2026: staying silent costs the accused nothing, but some
  // defence arguments only land if the client testifies. Every criminal file
  // played from the defence chair, where the client can take the stand, has at
  // least one closing argument that needs the client's own testimony.
  it('every defence criminal file has an argument only the client can unlock', async () => {
    const { readdirSync, existsSync } = await import('node:fs');
    const { expand } = await import('../game/rules/shared.ts');
    const root = new URL('../cases/', import.meta.url);
    const files = readdirSync(root, { withFileTypes: true })
      .filter((d) => d.isDirectory() && existsSync(new URL(`${d.name}/case.json`, root)))
      .flatMap((d) => expand(JSON.parse(readFileSync(new URL(`${d.name}/case.json`, root), 'utf8'))));
    const missing: string[] = [];
    let checked = 0;
    for (const c of files) {
      if (c.kind !== 'criminal' || c.playerParty !== 'defence') continue;
      const client = c.witnesses.find((w) => w.id === c.intake.client && w.calledBy === 'defence');
      if (!client) continue;
      checked++;
      const own = new Set(client.direct.map((t) => `said:${t.id}`));
      if (!c.closing.some((p) => p.party === 'defence' && p.needs.some((n) => own.has(n)))) missing.push(c.id);
    }
    expect(checked).toBeGreaterThan(30);
    expect(missing).toEqual([]);
  });
});
