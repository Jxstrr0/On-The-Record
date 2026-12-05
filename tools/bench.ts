// Bench mode balance: sit every case from the bench with each judge bot and
// report how the judgments fare on appeal (docs/BENCH.md).
//   node tools/bench.ts [--runs 20] [--case <id>] [--each]
// Plain Node (Node 22 runs TypeScript directly). --each prints a line per case.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { benchable, judgeSitting, sitCase, type JudgePolicy } from '../game/rules/bench.ts';
import { benchPlans, benchProgress, finishReview, finishSitting, newBench, REVIEW_PREFIX, reviewDocket, startReview, startSitting } from '../game/rules/benchcareer.ts';
import { botVote, PLAYER, Review } from '../game/rules/review.ts';
import { Rng } from '../game/rules/rng.ts';
import { Catalog, type DocketManifest } from '../game/rules/catalog.ts';
import { expand } from '../game/rules/shared.ts';
import { TUNING } from '../game/rules/tuning.ts';
import type { CaseFile, SharedCaseFile } from '../game/rules/types.ts';

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const RUNS = Number(arg('--runs') ?? 20);
const only = arg('--case');
const each = process.argv.includes('--each');

const DIR = new URL('../cases/', import.meta.url).pathname;
const cases: CaseFile[] = readdirSync(DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(DIR, d.name, 'case.json')))
  // A shared (second-chance) file is the same trial from the bench: sit it once.
  .map((d) => expand(JSON.parse(readFileSync(join(DIR, d.name, 'case.json'), 'utf8')) as CaseFile | SharedCaseFile)[0] as CaseFile)
  .filter((c) => benchable(c) && (!only || c.id === only));

const policies = Object.keys(TUNING.bench.bots) as JudgePolicy[];
const pct = (n: number, d: number): string => `${d ? Math.round((100 * n) / d) : 0}%`.padStart(5);

console.log(`${cases.length} cases, ${RUNS} sittings each per judge\n`);
console.log('judge      stands harmless overturned  rulings/trial  motions/trial  appealed');
for (const policy of policies) {
  const tally = { standing: 0, harmless: 0, overturned: 0, rulings: 0, motions: 0, n: 0 };
  // Judge-alone trials on their own: how the findings and reasons fared.
  const alone = { n: 0, standing: 0, findings: 0, findingsRight: 0, reasons: 0, reasonsSound: 0 };
  // Jury trials on their own: how the charge fared.
  const jury = { n: 0, standing: 0, overturned: 0, clean: 0, need: 0, given: 0, wrong: 0 };
  // The Court of Appeal seat: the written appeals the player presides over.
  const seat = { n: 0, standing: 0, overturned: 0, grounds: 0, groundsRight: 0, dissents: 0 };
  // Running the courtroom: moments to step in, and the right calls.
  const steps = { moments: 0, right: 0 };
  for (const c of cases) {
    const per = { standing: 0, harmless: 0, overturned: 0, rulings: 0 };
    for (let i = 0; i < RUNS; i++) {
      const s = sitCase(c, `bench:${c.id}:${i}`, policy);
      const sc = s.state.score!;
      tally[sc.standing]++;
      per[sc.standing]++;
      tally.rulings += sc.rulings;
      per.rulings += sc.rulings;
      tally.motions += sc.motions;
      tally.n++;
      if (c.verdictBy === 'panel') {
        seat.n++;
        if (sc.standing === 'standing') seat.standing++;
        if (sc.standing === 'overturned') seat.overturned++;
        seat.grounds += sc.findings;
        seat.groundsRight += sc.findingsRight;
        if (s.trial?.state.verdict?.panel?.dissent === c.judge.id) seat.dissents++;
      } else if (sc.findings) {
        alone.n++;
        if (sc.standing === 'standing') alone.standing++;
        alone.findings += sc.findings;
        alone.findingsRight += sc.findingsRight;
        alone.reasons += sc.reasons;
        alone.reasonsSound += sc.reasonsSound;
      }
      steps.moments += sc.stepIns;
      steps.right += sc.stepInsRight;
      if (sc.charge) {
        jury.n++;
        if (sc.standing === 'standing') jury.standing++;
        if (sc.standing === 'overturned') jury.overturned++;
        if (sc.chargeGiven === sc.charge && !sc.chargeWrong) jury.clean++;
        jury.need += sc.charge;
        jury.given += sc.chargeGiven;
        jury.wrong += sc.chargeWrong;
      }
    }
    if (each) console.log(`  ${policy.padEnd(8)} ${c.id.padEnd(28)} stands ${pct(per.standing, RUNS)} overturned ${pct(per.overturned, RUNS)} rulings ${(per.rulings / RUNS).toFixed(1)}`);
  }
  const appealed = tally.harmless + tally.overturned;
  console.log(
    `${policy.padEnd(10)} ${pct(tally.standing, tally.n)}   ${pct(tally.harmless, tally.n)}     ${pct(tally.overturned, tally.n)}        ${(tally.rulings / tally.n).toFixed(1).padStart(5)}          ${(tally.motions / tally.n).toFixed(1).padStart(5)}   ${pct(appealed, tally.n)}`,
  );
  if (alone.n)
    console.log(
      `           judge alone: stands ${pct(alone.standing, alone.n)}, findings borne out ${pct(alone.findingsRight, alone.findings)}, reasons on the evidence ${pct(alone.reasonsSound, alone.reasons)}`,
    );
  if (seat.n)
    console.log(
      `           court of appeal: right result ${pct(seat.n - seat.overturned, seat.n)}, every ground right ${pct(seat.standing, seat.n)}, grounds voted right ${pct(seat.groundsRight, seat.grounds)}, outvoted ${pct(seat.dissents, seat.n)}`,
    );
  console.log(`           courtroom: ${(steps.moments / tally.n).toFixed(1)} moments to step in a trial, ${pct(steps.right, steps.moments)} called right`);
  if (jury.n)
    console.log(
      `           jury: stands ${pct(jury.standing, jury.n)}, overturned ${pct(jury.overturned, jury.n)}, charge without a slip ${pct(jury.clean, jury.n)}, needed instructions given ${pct(jury.given, jury.need)}, wrong ones per charge ${(jury.wrong / jury.n).toFixed(2)}`,
    );
}

// The bench career (docs/BENCH.md section 3): each judge sits the courts in
// order, ten careers each, and how far it gets on time.
if (!only) {
  const files = readdirSync(DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(DIR, d.name, 'case.json')))
    .map((d) => JSON.parse(readFileSync(join(DIR, d.name, 'case.json'), 'utf8')) as CaseFile | SharedCaseFile);
  const catalog = new Catalog(files, JSON.parse(readFileSync(join(DIR, 'career', 'docket.json'), 'utf8')) as DocketManifest);
  const plans = benchPlans(catalog);

  // Appeals from other judges (game/rules/review.ts): each docket slot heard
  // RUNS times, each from a trial below of its own.
  const docket = reviewDocket(catalog);
  const hit: Record<string, number> = {};
  for (const slot of docket) {
    for (let i = 0; i < RUNS; i++) {
      const r = new Review(catalog.file(slot.caseId, 'defence')!, `bench-review-${i}`, slot.target);
      const kind = r.strength === 'none' ? 'slight' : r.strength;
      hit[kind === slot.target ? 'as planned' : 'other'] = (hit[kind === slot.target ? 'as planned' : 'other'] ?? 0) + 1;
    }
  }
  console.log(`\nappeals from other judges: ${docket.length} on the docket, ${pct(hit['as planned'] ?? 0, docket.length * RUNS)} of hearings the kind of appeal the slot calls for`);
  for (const policy of policies) {
    const t = { n: 0, right: 0, clean: 0, outvoted: 0 };
    for (const slot of docket) {
      for (let i = 0; i < RUNS; i++) {
        const r = new Review(catalog.file(slot.caseId, 'defence')!, `bench-review-${i}`, slot.target);
        const v = r.vote(botVote(r, new Rng(`${r.seed}::vote::${policy}`), TUNING.bench.bots[policy]));
        t.n++;
        if (v.score.result) t.right++;
        if (v.score.standing === 'standing') t.clean++;
        if (v.dissent === PLAYER) t.outvoted++;
      }
    }
    console.log(`${policy.padEnd(10)} right result ${pct(t.right, t.n)}, every ground right ${pct(t.clean, t.n)}, outvoted ${pct(t.outvoted, t.n)}`);
  }

  const careers = Math.max(1, Math.min(10, RUNS));
  console.log(`\nbench career (${careers} each): promoted out of Provincial Court at review / after the second-chance files / late, then the same out of King's Bench, then Court of Appeal votes with the right result`);
  for (const policy of policies) {
    const n = { p1: 0, p1cleared: 0, p1late: 0, p2: 0, p2cleared: 0, p2late: 0, appeals: 0, right: 0 };
    for (let k = 0; k < careers; k++) {
      const bench = newBench();
      bench.sat = k * 1000;
      for (let guard = 0; guard < 200; guard++) {
        const next = benchProgress(bench, plans).next;
        if (!next) break;
        if (next.id.startsWith(REVIEW_PREFIX)) {
          const r = startReview(bench, catalog, next.id)!;
          r.vote(botVote(r, new Rng(`${r.seed}::vote::${policy}`), TUNING.bench.bots[policy]));
          finishReview(bench, r);
          continue;
        }
        finishSitting(bench, judgeSitting(startSitting(bench, catalog.file(next.id, 'defence')!), policy));
      }
      const p = benchProgress(bench, plans);
      if (p.stage >= 2) (p.late.includes(1) ? n.p1late++ : p.cleared.includes(1) ? n.p1cleared++ : n.p1++);
      if (p.stage >= 3) (p.late.includes(2) ? n.p2late++ : p.cleared.includes(2) ? n.p2cleared++ : n.p2++);
      for (const e of bench.record) {
        if (!plans[2]?.cases.some((c) => c.id === e.caseId)) continue;
        n.appeals++;
        if (e.standing !== 'overturned') n.right++;
      }
    }
    console.log(`${policy.padEnd(10)} ${n.p1} / ${n.p1cleared} / ${n.p1late}    ${n.p2} / ${n.p2cleared} / ${n.p2late}    ${n.right} of ${n.appeals}`);
  }
}
