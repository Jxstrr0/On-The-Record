// Lead-set bots: how forgiving a case's investigation is.
//   node tools/lead-sets.ts cases/<id>/case.json [more files] [--runs 30] [--each]
// Plain Node (Node 22 runs TypeScript directly).
//
// tools/bots.ts's "planned" row follows every useful lead and skips dead ends,
// which a player can't do: they only see each lead's teaser. This tool tries
// every set of leads a player can end up with when they spend all their prep
// days, gives each set its best theory, and plays it with the average bot.
// "Blind" is the average score over all those sets (a win counts 1, a partial
// 0.4): about what a player who picks leads by their teasers gets. "Sets won"
// is the share of lead sets that win at least half the time. (Balance pass,
// 6 December 2026: the targets are in docs/bible/WRITING.md, "Numbers".)
import { readFileSync } from 'node:fs';
import { botAction } from '../game/rules/bots.ts';
import { CaseRun } from '../game/rules/caserun.ts';
import { Rng } from '../game/rules/rng.ts';
import { forChair, isShared } from '../game/rules/shared.ts';
import type { CaseFile, Chair, SharedCaseFile } from '../game/rules/types.ts';

/** Every distinct set of leads that ends the investigation, each in an order that can be followed. */
export function leadSets(c: CaseFile): string[][] {
  const done = new Map<string, string[]>();
  const seen = new Set<string>();
  const walk = (path: string[]): void => {
    const key = [...path].sort().join(',');
    if (seen.has(key)) return;
    seen.add(key);
    const run = new CaseRun(c, 'sets');
    run.begin();
    for (const id of path) run.follow(id);
    const leads = run.state.stage === 'investigation' ? run.availableLeads() : [];
    if (!leads.length) done.set(key, path);
    for (const l of leads) walk([...path, l.id]);
  };
  walk([]);
  return [...done.values()];
}

const WEIGHT = { win: 1, partial: 0.4, loss: 0 } as const;

/** Score (0 to 100) of one lead set with one theory, over `runs` trials by the average bot. */
export function setScore(c: CaseFile, path: string[], theory: string, runs: number): number {
  let total = 0;
  for (let i = 0; i < runs; i++) {
    const seed = `sets-${i}`;
    const run = new CaseRun(c, seed);
    run.begin();
    for (const id of path) run.follow(id);
    if (run.state.stage === 'investigation') run.endInvestigation();
    run.chooseTheory(theory);
    const motion = run.motions().find((m) => m.requires.every((r) => run.state.found.includes(r)));
    run.bringMotion(motion?.id ?? null);
    run.declineOffer();
    const t = run.startTrial();
    const rng = new Rng(`${seed}::bot`);
    for (let g = 0; g < 2000 && t.prompt !== 'done'; g++) {
      t.act(botAction(t, 'average', rng));
      run.update();
    }
    total += WEIGHT[run.state.result!.outcome];
  }
  return Math.round((total / runs) * 100);
}

export interface SetReport {
  blind: number;
  setsWon: number;
  sets: { leads: string[]; score: number; theory: string }[];
}

export function leadSetReport(c: CaseFile, runs = 30): SetReport {
  const sets = leadSets(c).map((path) => {
    const run = new CaseRun(c, 'sets');
    run.begin();
    for (const id of path) run.follow(id);
    if (run.state.stage === 'investigation') run.endInvestigation();
    let best = { score: -1, theory: '' };
    for (const th of run.availableTheories()) {
      const score = setScore(c, path, th.id, runs);
      if (score > best.score) best = { score, theory: th.id };
    }
    return { leads: [...path].sort(), ...best };
  });
  const blind = Math.round(sets.reduce((a, s) => a + s.score, 0) / sets.length);
  const setsWon = Math.round((100 * sets.filter((s) => s.score >= 50).length) / sets.length);
  return { blind, setsWon, sets };
}

if (process.argv[1]?.endsWith('lead-sets.ts')) {
  const args = process.argv.slice(2);
  const runsAt = args.indexOf('--runs');
  const runs = runsAt >= 0 ? Number(args[runsAt + 1]) : 30;
  const each = args.includes('--each');
  const files = args.filter((a, i) => a.endsWith('.json') && args[i - 1] !== '--runs');
  if (!files.length) {
    console.log('Usage: node tools/lead-sets.ts cases/<id>/case.json [more] [--runs 30] [--each]');
    process.exit(1);
  }
  console.log('case                         chair     diff  days  blind  sets won');
  for (const file of files) {
    const raw = JSON.parse(readFileSync(file, 'utf8')) as CaseFile | SharedCaseFile;
    const cases: CaseFile[] = isShared(raw) ? (['defence', 'crown'] as Chair[]).map((ch) => forChair(raw, ch)) : [raw];
    for (const c of cases) {
      const r = leadSetReport(c, runs);
      console.log(`${c.id.padEnd(28)} ${String(c.path).padEnd(9)} ${String(c.difficulty).padEnd(5)} ${String(c.intake.prepDays).padEnd(5)} ${`${r.blind}%`.padEnd(6)} ${r.setsWon}% of ${r.sets.length}`);
      if (each) for (const s of [...r.sets].sort((a, b) => a.score - b.score)) console.log(`    ${String(s.score).padStart(3)}%  ${s.theory.padEnd(18)} ${s.leads.join(', ')}`);
    }
  }
}
