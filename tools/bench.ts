// Bench mode balance: sit every case from the bench with each judge bot and
// report how the judgments fare on appeal (docs/BENCH.md).
//   node tools/bench.ts [--runs 20] [--case <id>] [--each]
// Plain Node (Node 22 runs TypeScript directly). --each prints a line per case.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { benchable, sitCase, type JudgePolicy } from '../game/rules/bench.ts';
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
  // Running the courtroom: moments to step in, and the right calls.
  const steps = { moments: 0, right: 0 };
  for (const c of cases) {
    const per = { standing: 0, harmless: 0, overturned: 0, rulings: 0 };
    for (let i = 0; i < RUNS; i++) {
      const s = sitCase(c, `bench-${i}`, policy);
      const sc = s.state.score!;
      tally[sc.standing]++;
      per[sc.standing]++;
      tally.rulings += sc.rulings;
      per.rulings += sc.rulings;
      tally.motions += sc.motions;
      tally.n++;
      if (sc.findings) {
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
  console.log(`           courtroom: ${(steps.moments / tally.n).toFixed(1)} moments to step in a trial, ${pct(steps.right, steps.moments)} called right`);
  if (jury.n)
    console.log(
      `           jury: stands ${pct(jury.standing, jury.n)}, overturned ${pct(jury.overturned, jury.n)}, charge without a slip ${pct(jury.clean, jury.n)}, needed instructions given ${pct(jury.given, jury.need)}, wrong ones per charge ${(jury.wrong / jury.n).toFixed(2)}`,
    );
}
