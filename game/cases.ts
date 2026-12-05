// Loads the case catalogue the game ships with (game/rules/catalog.ts).
// Adding a case never needs an edit here: drop its folder into cases/ and
// list it in cases/career/docket.json. A pack of extra files is a folder in
// packs/ with a pack.json and its case folders (docs/CASE-FORMAT.md, "Packs").
//
// The first download carries only each case's card (game/rules/meta.ts),
// made from the case files when the game is built (the `case-cards` plugin
// in vite.config.ts). A case's full file is its own small download, fetched
// when the case is opened (`loadCase`), so the menu doesn't wait for every
// case's script.
import docket from '../cases/career/docket.json';
import firm from '../cases/career/firm.json';
import cards from 'virtual:otr-case-cards';
import { Catalog, type DocketManifest, type PackManifest } from './rules/catalog.ts';
import type { CareerPath } from './rules/career.ts';
import type { FirmData } from './rules/firm.ts';
import { forChair, isShared } from './rules/shared.ts';
import type { CaseFile, SharedCaseFile } from './rules/types.ts';

type Loaded = { default: unknown };
// Not eager: each case file becomes its own download, fetched on demand.
const caseFiles = import.meta.glob<Loaded>(['../cases/*/case.json', '../packs/*/*/case.json']);
const packFiles = import.meta.glob<Loaded>('../packs/*/pack.json', { eager: true });

export const FIRM = firm as unknown as FirmData;

export const CATALOG = new Catalog(
  cards.map((c) => c.meta),
  docket as unknown as DocketManifest,
  Object.values(packFiles).map((m) => m.default as PackManifest),
  FIRM,
);

/** Case id -> where its file is, as the glob above names it. */
const where = new Map(cards.map((c) => [c.meta.id, c.file]));
const fetched = new Map<string, Promise<CaseFile | SharedCaseFile>>();

function fetchFile(id: string): Promise<CaseFile | SharedCaseFile> {
  const have = fetched.get(id);
  if (have) return have;
  const load = caseFiles[where.get(id) ?? ''];
  if (!load) return Promise.reject(new Error(`No case file for "${id}"`));
  const p = load().then((m) => m.default as CaseFile | SharedCaseFile);
  // A failed download (offline, or a new version replaced the file) can be tried again.
  p.catch(() => fetched.delete(id));
  fetched.set(id, p);
  return p;
}

/** The full case a career on this path plays (a shared file from its own chair). */
export async function loadCase(id: string, path: CareerPath): Promise<CaseFile> {
  const f = await fetchFile(id);
  return isShared(f) ? forChair(f, path) : f;
}

/** Start fetching a case the player is likely to open next; errors are ignored (opening it tries again). */
export function prefetchCase(id: string | undefined): void {
  if (id && where.has(id)) fetchFile(id).catch(() => {});
}
