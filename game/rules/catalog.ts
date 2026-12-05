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
// - The catalogue keeps a card per case (game/rules/meta.ts), not the whole
//   file: the game hands it the cards and loads a full case only when it is
//   opened. Tools and tests can hand it full files instead; then `file()`
//   gives a full case back too.

import type { Career, CareerPath } from './career.ts';
import type { DocketCase, SlotInfo } from './docket.ts';
import { colleagueResult, firmMemory, passed, picked, playedBefore, type FirmData, type Slot } from './firm.ts';
import { TUNING } from './tuning.ts';
import { areaOf, delegatedResult, delegateFor, firmHealth, pendingPhase, practiceIds, staffPerks, type Area, type Health } from './practice.ts';
import type { Outcome } from './verdict.ts';
import type { StageCase, StagePlan } from './promotion.ts';
import { forChair, isShared } from './shared.ts';
import { isMeta, metaFor, metaOf, type AnyMeta, type CaseMeta } from './meta.ts';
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

/** A file the player passed, who took it and how they did. */
export interface PassedFile {
  slot: string;
  id: string;
  title: string;
  stage: number;
  area: Area;
  by: string;
  outcome: Outcome;
  /** Stage 4: sent outside the firm over a conflict of interest (the file's `referredTo`); not the firm's result. */
  referred?: boolean;
}

export class Catalog {
  private cards = new Map<string, AnyMeta>();
  /** Full files, when the catalogue was handed them (tools and tests). */
  private files = new Map<string, AnyFile>();
  readonly docket: DocketManifest;
  readonly packs: PackManifest[];
  readonly firm: FirmData | undefined;

  constructor(files: (AnyFile | AnyMeta)[], docket: DocketManifest, packs: PackManifest[] = [], firm?: FirmData) {
    this.docket = docket;
    this.packs = packs;
    this.firm = firm;
    for (const f of files) {
      if (this.cards.has(f.id)) throw new Error(`Two case files share the id "${f.id}"`);
      if (isMeta(f)) this.cards.set(f.id, f);
      else {
        this.cards.set(f.id, metaOf(f));
        this.files.set(f.id, f);
      }
    }
  }

  /** The card of the case a career on this path plays (a shared file from its own chair). */
  get(id: string, path: CareerPath): CaseMeta | undefined {
    const m = this.cards.get(id);
    return m ? metaFor(m, path) : undefined;
  }

  /** The full case a career on this path plays, if the catalogue was handed full files (tools and tests). */
  file(id: string, path: CareerPath): CaseFile | undefined {
    const f = this.files.get(id);
    if (!f) return undefined;
    return isShared(f) ? forChair(f, path) : f;
  }

  private need(id: string, path: CareerPath): CaseMeta {
    const c = this.get(id, path);
    if (!c) throw new Error(`docket.json names "${id}", which has no case file`);
    return c;
  }

  /** Every case a career on this path can open: its stages, both files of each slot, its second-chance files and packs. */
  all(path: CareerPath): CaseMeta[] {
    const ids = new Set<string>();
    for (const p of ['defence', 'crown'] as CareerPath[]) for (const s of this.docket.paths[p] ?? []) for (const e of s.cases) for (const id of typeof e === 'string' ? [e] : e) ids.add(id);
    for (const list of Object.values(this.docket.secondChance)) for (const id of list) ids.add(id);
    for (const pack of this.packs) for (const id of pack.cases) ids.add(id);
    return [...ids].map((id) => this.get(id, path)).filter((c): c is CaseMeta => !!c);
  }

  /** The slots of a stage that offer two files. */
  slots(path: CareerPath, stage: number): Slot[] {
    const s = this.docket.paths[path]?.find((x) => x.stage === stage);
    return (s?.cases ?? []).flatMap((e, i) => (typeof e === 'string' ? [] : [{ id: `${stage}-${i + 1}`, options: e }]));
  }

  allSlots(path: CareerPath): Slot[] {
    return (this.docket.paths[path] ?? []).flatMap((s) => this.slots(path, s.stage));
  }

  /**
   * The files the player passed: who took each and how they did. In stages 1
   * and 2 an early colleague (`FirmData.early`), in stage 3 a colleague; from
   * stage 4, the founder's own firm (an associate, or a contract lawyer while
   * there's none: game/rules/practice.ts).
   */
  passedFiles(career: Career): PassedFile[] {
    const path = career.path;
    const slots = this.allSlots(path);
    const practice = this.firm?.practice;
    const out: PassedFile[] = [];
    for (const slot of slots) {
      const theirs = passed(career, slot);
      if (!theirs) continue;
      const c = this.need(theirs, path);
      const area = areaOf(c);
      if (practice && c.stage >= practice.opensAt) {
        // A conflict of interest: the file goes to outside counsel, at a contract lawyer's odds, and isn't the firm's.
        const referred = !!c.referredTo;
        const who = referred ? { id: 'referral', name: c.referredTo!, skill: practice.contract.skill } : delegateFor(career, practice, slots, slot.id, area);
        const outcome = delegatedResult(career, { id: c.id, difficulty: c.difficulty, area }, who);
        out.push({ slot: slot.id, id: c.id, title: c.title, stage: c.stage, area, by: who.name, outcome, ...(referred ? { referred } : {}) });
        continue;
      }
      const colleague = this.firm?.early?.[String(c.stage)]?.[path] ?? this.firm?.colleagues[path];
      if (!colleague) continue;
      // A slot played before it offered two files keeps one fixed result, whatever seed the career gets later.
      const seed = playedBefore(career, slot) ? 'played-before' : undefined;
      out.push({ slot: slot.id, id: c.id, title: c.title, stage: c.stage, area, by: colleague.name, outcome: colleagueResult(career, c.id, c.difficulty, colleague, seed) });
    }
    return out;
  }

  /** The slot a case is offered in, if it's one of a pair. */
  slotOf(path: CareerPath, caseId: string): Slot | undefined {
    return this.allSlots(path).find((s) => s.options.includes(caseId));
  }

  /** Stage 4: the slot whose firm phase (a hire, or nobody) is waiting, if any. */
  firmPhase(career: Career): Slot | undefined {
    const practice = this.firm?.practice;
    if (!practice) return undefined;
    const slots = this.allSlots(career.path).filter((s) => s.options.some((id) => this.need(id, career.path).stage >= practice.opensAt));
    return pendingPhase(career, slots, practice, (slot) => picked(career, slot));
  }

  /** Stage 4: the founder's firm health and title (game/rules/practice.ts). */
  health(career: Career): Health | undefined {
    const practice = this.firm?.practice;
    if (!practice) return undefined;
    const path = career.path;
    const mine = this.allSlots(path)
      .map((slot) => picked(career, slot))
      .filter((id): id is string => !!id)
      .map((id) => this.need(id, path))
      .filter((c) => c.stage >= practice.opensAt)
      .map((c) => ({ id: c.id, area: areaOf(c) }));
    const delegated = this.passedFiles(career).filter((f) => f.stage >= practice.opensAt && !f.referred);
    return firmHealth(career, practice, mine, delegated);
  }

  /** Each stage of this career's path, with picked slots resolved, for game/rules/promotion.ts. */
  plans(career: Career): StagePlan[] {
    const path = career.path;
    const brief = (c: CaseMeta): StageCase => ({ id: c.id, title: c.title, difficulty: c.difficulty });
    return (this.docket.paths[path] ?? []).map((s) => ({
      stage: s.stage,
      planned: s.planned,
      cases: s.cases.map((e, i) => (typeof e === 'string' ? brief(this.need(e, path)) : this.slotCase(career, { id: `${s.stage}-${i + 1}`, options: e }))),
      secondChance: (this.docket.secondChance[String(s.stage)] ?? []).map((id) => brief(this.need(id, path))),
      ...(s.stage === TUNING.ending.finalStage ? { final: true } : {}),
    }));
  }

  private slotCase(career: Career, slot: Slot): StageCase {
    const path = career.path;
    const files = slot.options.map((id) => this.need(id, path));
    const info: SlotInfo = {
      id: slot.id,
      options: files.map((c) => ({ id: c.id, title: c.title, difficulty: c.difficulty, charge: c.intake.charge, summary: c.intake.summary, ...(c.referredTo ? { referredTo: c.referredTo } : {}) })),
    };
    const mine = picked(career, slot);
    const theirs = this.passedFiles(career).find((f) => f.slot === slot.id);
    if (mine && theirs) info.passed = { id: theirs.id, title: theirs.title, outcome: theirs.outcome, by: theirs.by };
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
      cases: pack.cases.map((id) => this.get(id, career.path)).filter((c): c is CaseMeta => !!c && (c.path === career.path || c.path === 'shared')).map((c) => ({ id: c.id, title: c.title })),
    }));
  }

  /** The firm's part of a case's memory: the mentor's perk and ids, the colleagues' results. */
  firmMemory(career: Career, c: Pick<CaseMeta, 'id' | 'stage' | 'kind' | 'area'>): Pick<Memory, 'ids' | 'perks'> {
    if (!this.firm) return { ids: [], perks: [] };
    const base = firmMemory(career, c.stage, this.firm, this.passedFiles(career));
    const practice = this.firm.practice;
    if (!practice || c.stage < practice.opensAt) return base;
    // Stage 4: the staff hired before this file's slot, and the firm's focus.
    const slots = this.allSlots(career.path);
    const slot = this.slotOf(career.path, c.id)?.id;
    return {
      ids: [...base.ids, ...practiceIds(career, practice, slots, slot)],
      perks: [...(base.perks ?? []), ...staffPerks(career, practice, slots, slot, areaOf(c))],
    };
  }
}
