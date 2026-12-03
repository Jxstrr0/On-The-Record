// Loads every case file and manifest the game ships with, for the catalogue
// (game/rules/catalog.ts). Adding a case never needs an edit here: drop its
// folder into cases/ and list it in cases/career/docket.json. A pack of extra
// files is a folder in packs/ with a pack.json and its case folders
// (docs/CASE-FORMAT.md, "Packs").
import docket from '../cases/career/docket.json';
import firm from '../cases/career/firm.json';
import { Catalog, type DocketManifest, type PackManifest } from './rules/catalog.ts';
import type { FirmData } from './rules/firm.ts';
import type { CaseFile, SharedCaseFile } from './rules/types.ts';

type Loaded = { default: unknown };
const caseFiles = import.meta.glob<Loaded>(['../cases/*/case.json', '../packs/*/*/case.json'], { eager: true });
const packFiles = import.meta.glob<Loaded>('../packs/*/pack.json', { eager: true });

export const FIRM = firm as unknown as FirmData;

export const CATALOG = new Catalog(
  Object.values(caseFiles).map((m) => m.default as CaseFile | SharedCaseFile),
  docket as unknown as DocketManifest,
  Object.values(packFiles).map((m) => m.default as PackManifest),
  FIRM,
);
