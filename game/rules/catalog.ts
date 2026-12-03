// The catalogue: every case the game knows, and the order a career plays them.
// Pure (no storage, no DOM, no bundler): the interface hands it the case files
// and manifests it loaded (game/cases.ts), and tests hand it the same files
// read from disk.
//
// - `cases/career/docket.json` lists each path's stages in play order. A
//   stage entry is a case id, or a pair of ids: a slot that offers two files
//   (stage 3 on, game/rules/firm.ts). Second-chance files are listed by stage.
// - Packs (`packs/<pack id>/pack.json`, docs/CASE-FORMAT.md "Packs") add their
//   own cases as extra files: they open at a stage, sit outside the stage
//   reviews, and need no change to the main career. That's how a DLC case
//   pack drops in.

import type { Career, CareerPath } from './career.ts';
import type { DocketCase, SlotInfo } from './docket.ts';
import { colleagueResult, firmMemory, passed, picked, type FirmData, type Slot } from './firm.ts';
import type { StageCase, StagePlan } from './promotion.ts';
import { forChair, isShared } from './shared.ts';
import type { CaseFile, Memory, SharedCaseFile } from './types.ts';

export type SlotEntry = string | [string, string];

export interface DocketManifest {
  paths: Record<CareerPath, { stage: number; planned: number; cases: SlotEntry[] }[]>;
  /** Stage -> its second-chance files (shared, played from the career's own chair). */
  secondChance: Record<string, string[]>;
}

export interface PackManifest {
  id: string;
  title: string;
  description: string;
  /** The career stage at which the pack's files open. */
  opensAt: number;
  /** Case ids in play order. Path cases show on their own path; shared files on both. */
  cases: string[];
}

export interface PackSection {
  pack: PackManifest;
  open: boolean;
  cases: DocketCase[];
}

type AnyFile = CaseFile | SharedCaseFile;

export class Catalog {
  private files = new Map<string, AnyFile>();
  readonly docket: DocketManifest;
  readonly packs: PackManifest[];
  readonly firm: FirmData | undefined;

  constructor(files: AnyFile[], docket: DocketManifest, packs: PackManifest[] = [], firm?: FirmData) {
    this.docket = docket;
    this.packs = packs;
    this.firm = firm;
    for (const f of files) {
      if (this.files.has(f.id)) throw new Error(`Two case files share the id "${f.id}"`);
      this.files.set(f.id, f);
    }
  }

  /** The case a career on this path plays (a shared file from its own chair). */
  get(id: string, path: CareerPath): CaseFile | undefined {
    const f = this.files.get(id);
    if (!f) return undefined;
    return isShared(f) ? forChair(f, path) : f;
  }

  private need(id: string, path: CareerPath): CaseFile {
    const c = this.get(id, path);
    if (!c) throw new Error(`docket.json names "${id}", which has no case file`);
    return c;
  }

  /** Every case a career on this path can open: its stages, both files of each slot, its second-chance files and packs. */
  all(path: CareerPath): CaseFile[] {
    const ids = new Set<string>();
    for (const p of ['defence', 'crown'] as CareerPath[]) for (const s of this.docket.paths[p] ?? []) for (const e of s.cases) for (const id of typeof e === 'string' ? [e] : e) ids.add(id);
    for (const list of Object.values(this.docket.secondChance)) for (const id of list) ids.add(id);
    for (const pack of this.packs) for (const id of pack.cases) ids.add(id);
    return [...ids].map((id) => this.get(id, path)).filter((c): c is CaseFile => !!c);
  }

  /** The slots of a stage that offer two files. */
  slots(path: CareerPath, stage: number): Slot[] {
    const s = this.docket.paths[path]?.find((x) => x.stage === stage);
    return (s?.cases ?? []).flatMap((e, i) => (typeof e === 'string' ? [] : [{ id: `${stage}-${i + 1}`, options: e }]));
  }

  allSlots(path: CareerPath): Slot[] {
    return (this.docket.paths[path] ?? []).flatMap((s) => this.slots(path, s.stage));
  }

  /** The files a colleague took because the player picked the other one. */
  colleagueFiles(career: Career): { id: string; difficulty: number }[] {
    return this.allSlots(career.path)
      .map((slot) => passed(career, slot))
      .filter((id): id is string => !!id)
      .map((id) => ({ id, difficulty: this.need(id, career.path).difficulty }));
  }

  /** Each stage of this career's path, with picked slots resolved, for game/rules/promotion.ts. */
  plans(career: Career): StagePlan[] {
    const path = career.path;
    const brief = (c: CaseFile): StageCase => ({ id: c.id, title: c.title, difficulty: c.difficulty });
    return (this.docket.paths[path] ?? []).map((s) => ({
      stage: s.stage,
      planned: s.planned,
      cases: s.cases.map((e, i) => (typeof e === 'string' ? brief(this.need(e, path)) : this.slotCase(career, { id: `${s.stage}-${i + 1}`, options: e }))),
      secondChance: (this.docket.secondChance[String(s.stage)] ?? []).map((id) => brief(this.need(id, path))),
    }));
  }

  private slotCase(career: Career, slot: Slot): StageCase {
    const path = career.path;
    const files = slot.options.map((id) => this.need(id, path));
    const info: SlotInfo = {
      id: slot.id,
      options: files.map((c) => ({ id: c.id, title: c.title, difficulty: c.difficulty, charge: c.intake.charge, summary: c.intake.summary })),
    };
    const mine = picked(career, slot);
    const theirs = passed(career, slot);
    const colleague = this.firm?.colleagues[path];
    if (mine && theirs && colleague) {
      const other = this.need(theirs, path);
      info.passed = { id: other.id, title: other.title, outcome: colleagueResult(career, other.id, other.difficulty, colleague), by: colleague.name };
    }
    if (mine) {
      const c = this.need(mine, path);
      return { id: c.id, title: c.title, difficulty: c.difficulty, slot: info };
    }
    return { id: `choice:${slot.id}`, title: 'Choose your next file', difficulty: Math.max(...files.map((c) => c.difficulty)), slot: info };
  }

  /** Extra files from packs, for this career. */
  packSections(career: Career, stage: number): PackSection[] {
    return this.packs.map((pack) => ({
      pack,
      open: stage >= pack.opensAt,
      cases: pack.cases.map((id) => this.get(id, career.path)).filter((c): c is CaseFile => !!c && (c.path === career.path || c.path === 'shared')).map((c) => ({ id: c.id, title: c.title })),
    }));
  }

  /** The firm's part of a case's memory: the mentor's perk and ids, the colleagues' results. */
  firmMemory(career: Career, c: CaseFile): Pick<Memory, 'ids' | 'perks'> {
    if (!this.firm) return { ids: [], perks: [] };
    return firmMemory(career, c.stage, this.firm, this.colleagueFiles(career));
  }
}
