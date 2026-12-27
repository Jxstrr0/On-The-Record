// A small stand-in for Longlight's cloud saves service, with its rules for one
// code at a time: every answer says when the copy came in (`receivedAt`), and a
// PUT that says which copy it means to replace (`over`) is refused with a 409
// when another is there. The real one is Kelbo.Website `.github/worker/saves.js`.
export type Service = (url: string, init?: { method?: string; body?: string }) => Promise<Response>;

export function savesService(): Service {
  const rows = new Map<string, { savedAt: number; receivedAt: number; code: string }>();
  const reply = (body: unknown, status = 200): Response => new Response(JSON.stringify(body), { status });
  return async (url, init) => {
    const had = rows.get(url);
    if (init?.method !== 'PUT') return had ? reply(had) : reply({ error: 'no save for this code' }, 404);
    const { savedAt, code, over } = JSON.parse(init.body ?? '') as { savedAt: number; code: string; over?: number };
    if (over !== undefined && !Number.isSafeInteger(over)) return reply({ error: 'not a save for this game' }, 400);
    if (had?.code === code) return reply({ ok: true, savedAt, receivedAt: had.receivedAt, unchanged: true });
    if (over !== undefined && over !== (had?.receivedAt ?? 0)) return reply({ error: 'another copy is there', receivedAt: had?.receivedAt ?? 0 }, 409);
    const receivedAt = Date.now();
    rows.set(url, { savedAt, receivedAt, code });
    return reply({ ok: true, savedAt, receivedAt });
  };
}
