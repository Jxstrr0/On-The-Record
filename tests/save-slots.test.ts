// Each path keeps its own career on the device (player experience
// suggestion 5): game/ui/save.ts files them under otr.career.defence and
// otr.career.crown, with otr.slot naming the one in play.
import { beforeEach, describe, expect, it } from 'vitest';
import { CaseRun } from '../game/rules/caserun.ts';
import { newCareer, type Career } from '../game/rules/career.ts';
import { MINI } from './fixtures/mini-case.ts';
import { activePath, clearRun, clearSlot, cloud, cloudCopy, keepQuick, kept, loadCareer, loadQuick, loadRun, loadSlot, onSaveTrouble, saveCareer, saveRun, slotSummaries, useSlot } from '../game/ui/save.ts';

/** A plain in-memory stand-in for the browser's localStorage. */
class MemoryStorage {
  private m = new Map<string, string>();
  get length(): number {
    return this.m.size;
  }
  key(i: number): string | null {
    return [...this.m.keys()][i] ?? null;
  }
  getItem(k: string): string | null {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    this.m.set(k, String(v));
  }
  removeItem(k: string): void {
    this.m.delete(k);
  }
  clear(): void {
    this.m.clear();
  }
  keys(): string[] {
    return [...this.m.keys()].sort();
  }
}

let store: MemoryStorage;
beforeEach(() => {
  store = new MemoryStorage();
  (globalThis as { localStorage?: unknown }).localStorage = store;
});

const played = (path: Career['path'], n: number): Career => {
  const c = newCareer(path);
  for (let i = 0; i < n; i++) c.record.push({ caseId: `${path[0]}1-0${i + 1}`, title: `Case ${i + 1}`, outcome: 'win', label: 'Won', via: 'trial', points: 10, memento: '' });
  return c;
};

describe('save slots', () => {
  it('starts on a fresh Defence career with nothing written', () => {
    expect(activePath()).toBe('defence');
    expect(loadCareer().record).toHaveLength(0);
    expect(store.keys().filter((k) => k.startsWith('otr.career'))).toEqual([]);
  });

  it('keeps the two careers apart and switches between them', () => {
    saveCareer(played('defence', 3));
    saveCareer(played('crown', 1));
    expect(activePath()).toBe('crown');
    expect(loadCareer().record).toHaveLength(1);
    useSlot('defence');
    expect(loadCareer().path).toBe('defence');
    expect(loadCareer().record).toHaveLength(3);
    expect(loadSlot('crown').record).toHaveLength(1);
    expect(slotSummaries().map((s) => [s.path, s.finished, s.started])).toEqual([
      ['defence', 3, true],
      ['crown', 1, true],
    ]);
  });

  it('starting one path over leaves the other alone', () => {
    saveCareer(played('defence', 3));
    saveCareer(played('crown', 2));
    saveCareer(newCareer('crown'));
    expect(loadSlot('crown').record).toHaveLength(0);
    expect(loadSlot('defence').record).toHaveLength(3);
  });

  it('moves the old one-career save into its path, once, without overwriting', () => {
    store.setItem('otr.career.v1', JSON.stringify(played('crown', 2)));
    expect(activePath()).toBe('crown');
    expect(loadCareer().record).toHaveLength(2);
    expect(store.getItem('otr.career.v1')).toBeNull();

    // A slot that already holds a career is never replaced by an old save.
    store.setItem('otr.career.v1', JSON.stringify(played('crown', 5)));
    expect(loadSlot('crown').record).toHaveLength(2);
  });

  it('carries the text prototype’s case in progress into the Defence slot', () => {
    const run = new CaseRun(MINI, 's');
    store.setItem('otr.run.v1', JSON.stringify({ caseId: MINI.id, seed: 's', state: run.state }));
    expect(loadSlot('defence').run?.caseId).toBe(MINI.id);
    expect(store.getItem('otr.run.v1')).toBeNull();
  });

  it('skips a career filed under the wrong path and a broken one', () => {
    store.setItem('otr.career.crown', JSON.stringify(played('defence', 4)));
    expect(loadSlot('crown').record).toHaveLength(0);
    expect(loadSlot('crown').path).toBe('crown');
    store.setItem('otr.career.defence', '{not json');
    expect(loadSlot('defence').record).toHaveLength(0);
  });

  it('keeps a case in its own chair while another tab has the other one in play', () => {
    const run = new CaseRun(MINI, 's');
    const open = { caseId: MINI.id, seed: 's', state: run.state };
    saveCareer({ ...played('crown', 1), run: { ...open, caseId: 'theirs', state: { ...run.state, caseId: 'theirs' } } });
    saveCareer(played('defence', 1));
    useSlot('crown'); // the other tab
    saveRun('defence', open);
    expect(loadRun('defence', MINI.id)?.seed).toBe('s');
    expect(loadSlot('crown').run?.caseId).toBe('theirs');
    saveCareer(played('defence', 2), false);
    clearRun('defence');
    expect(loadSlot('defence').run).toBeNull();
    expect(loadSlot('crown').run?.caseId).toBe('theirs');
    expect(loadSlot('crown').record).toHaveLength(1);
    expect(activePath()).toBe('crown');
  });

  it('clears only its own key and touches nothing outside otr.', () => {
    store.setItem('someone.else', 'keep');
    saveCareer(played('defence', 1));
    saveCareer(played('crown', 1));
    clearSlot('crown');
    expect(store.getItem('someone.else')).toBe('keep');
    expect(store.getItem('otr.career.crown')).toBeNull();
    expect(store.keys().every((k) => k.startsWith('otr.') || k === 'someone.else')).toBe(true);
  });
});

describe('storage that says no, or hands back a broken save', () => {
  it('plays on from memory and says so when nothing can be written', () => {
    const said: string[] = [];
    const write = store.setItem.bind(store);
    store.setItem = () => {
      throw new Error('full');
    };
    saveCareer(played('crown', 2));
    expect(activePath()).toBe('crown');
    expect(loadCareer().record).toHaveLength(2);
    expect(kept()).toBe(false);
    onSaveTrouble((what) => said.push(what));
    expect(said).toContain('unkept');
    // Room again: the next save goes to the phone and memory steps aside.
    store.setItem = write;
    saveCareer(played('crown', 3));
    expect(kept()).toBe(true);
    expect(JSON.parse(store.getItem('otr.career.crown') ?? '{}').record).toHaveLength(3);
  });

  it('puts a save it can’t read aside before a new one replaces it', () => {
    const cut = '{"v":1,"path":"defence","stage":3,"record":[{"caseId":"d1-01';
    const said: string[] = [];
    store.setItem('otr.career.defence', cut);
    expect(loadCareer().record).toHaveLength(0);
    onSaveTrouble((what) => said.push(what));
    expect(said).toContain('unread');
    saveCareer(newCareer('defence'));
    saveCareer(played('defence', 1));
    expect(store.getItem('otr.career.defence.unread')).toBe(cut);
    expect(loadCareer().record).toHaveLength(1);
  });
});

describe('a quick case or the case of the day, part-way', () => {
  const at = (seed: string) => {
    const run = new CaseRun(MINI, seed);
    run.begin();
    return { caseId: MINI.id, seed, state: run.state };
  };

  it('keeps both places apart, and forgets each on its own', () => {
    keepQuick('quick', at('q'));
    keepQuick('daily', at('day-1'));
    expect(loadQuick('quick', MINI.id)?.state.stage).toBe('investigation');
    expect(loadQuick('daily', MINI.id, 'day-1')?.seed).toBe('day-1');
    keepQuick('quick', null);
    expect(loadQuick('quick', MINI.id)).toBeNull();
    expect(loadQuick('daily', MINI.id, 'day-1')).not.toBeNull();
    keepQuick('daily', null);
    expect(store.getItem('otr.quick')).toBeNull();
  });

  it("never hands over another day's case, another case, or a broken one", () => {
    keepQuick('daily', at('day-1'));
    expect(loadQuick('daily', MINI.id, 'day-2')).toBeNull();
    expect(loadQuick('daily', 'other-case', 'day-1')).toBeNull();
    for (const bad of ['{', 'null', '7', '{"quick":{"caseId":"x"}}', JSON.stringify({ quick: { ...at('q'), state: { caseId: MINI.id, stage: 'trial', trial: null } } })]) {
      store.setItem('otr.quick', bad);
      expect(loadQuick('quick', MINI.id)).toBeNull();
    }
  });

  it('never touches a career or the cloud copy', () => {
    keepQuick('quick', at('q'));
    expect(loadCareer().run).toBeNull();
    expect(cloudCopy()).toBeNull();
  });
});

describe('cloud backup with a career here that can’t be read', () => {
  it('waits, so the copy up there keeps that career', async () => {
    const sent: string[] = [];
    let there: { code: string; receivedAt: number } | null = null;
    const settled = () => new Promise((r) => setTimeout(r, 20)); // the look, the copy and the answer
    const fetchBefore = globalThis.fetch;
    globalThis.fetch = (async (_url: string, o?: { method?: string; body?: string }) => {
      if (o?.method !== 'PUT') return there ? { ok: true, status: 200, json: async () => there } : { ok: false, status: 404, json: async () => null };
      sent.push((JSON.parse(o.body ?? '{}') as { code: string }).code);
      there = { code: sent[sent.length - 1]!, receivedAt: sent.length };
      return { ok: true, status: 200, json: async () => ({ receivedAt: sent.length }) };
    }) as unknown as typeof fetch;
    try {
      saveCareer(played('crown', 1));
      saveCareer(played('defence', 3));
      cloud.setOn(true);
      await settled();
      expect(sent).toHaveLength(1);
      const both = sent[0]!;
      expect(both.split('$')).toHaveLength(2);

      // The Defence career is cut short on this phone; the player goes on in the Crown's chair.
      store.setItem('otr.career.defence', store.getItem('otr.career.defence')!.slice(0, 40));
      saveCareer(played('crown', 2));
      cloud.now();
      await settled();
      expect(there!.code).toBe(both);

      // A new career takes the damaged one's place: backups go on.
      saveCareer(played('defence', 1));
      cloud.now();
      await settled();
      expect(sent).toHaveLength(2);
    } finally {
      cloud.setOn(false);
      globalThis.fetch = fetchBefore;
    }
  });
});
