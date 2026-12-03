// Balance bots: play a case many times and report how it goes.
//   node tools/bots.ts cases/<id>/case.json [--runs 500] [--chair defence|crown]
// Plain Node (Node 22 runs TypeScript directly). Prints win, partial and
// loss rates for each player skill and investigation strategy, plus average
// final proof per issue, so a case can be tuned without playing it by hand.
import { readFileSync } from 'node:fs';
import { botAction, type Policy } from '../game/rules/bots.ts';
import { CaseRun } from '../game/rules/caserun.ts';
import { Rng } from '../game/rules/rng.ts';
import { forChair, isShared } from '../game/rules/shared.ts';
import type { CaseFile, Chair, SharedCaseFile } from '../game/rules/types.ts';

const file = process.argv[2];
if (!file) {
  console.log('Usage: node tools/bots.ts cases/<id>/case.json [--runs 500]');
  process.exit(1);
}
const runsArg = process.argv.indexOf('--runs');
const RUNS = runsArg > 0 ? Number(process.argv[runsArg + 1]) : 500;
const chairArg = process.argv.indexOf('--chair');
const raw = JSON.parse(readFileSync(file, 'utf8')) as CaseFile | SharedCaseFile;
// A shared (second-chance) file plays from each chair in turn, or the one asked for.
const chairs: Chair[] = chairArg > 0 ? [process.argv[chairArg + 1] as Chair] : ['defence', 'crown'];
const files: CaseFile[] = isShared(raw) ? chairs.map((ch) => forChair(raw, ch)) : [raw];

type PrepStrategy = 'none' | 'random' | 'planned';

/** Play one case end to end. Returns the run. */
export function playCase(c: CaseFile, seed: string, prep: PrepStrategy, policy: Policy): CaseRun {
  const run = new CaseRun(c, seed);
  const rng = new Rng(`${seed}::prep`);
  run.begin();
  // Investigation.
  while (run.state.stage === 'investigation') {
    const leads = run.availableLeads();
    if (prep === 'none' || leads.length === 0) {
      run.endInvestigation();
      break;
    }
    // "planned": cheapest leads that something actually uses first, dead ends last.
    const pick = prep === 'random' ? rng.pick(leads) : [...leads].sort((a, b) => Number(!!a.deadEnd) - Number(!!b.deadEnd) || a.days - b.days)[0]!;
    run.follow(pick.id);
  }
  // Pretrial: the last theory available (later theories usually need more prep), the first motion with a basis.
  const theories = run.availableTheories();
  run.chooseTheory((prep === 'random' ? rng.pick(theories) : theories[theories.length - 1]!).id);
  const motion = run.motions().find((m) => m.requires.every((r) => run.state.found.includes(r)));
  run.bringMotion(policy === 'passive' ? null : (motion?.id ?? null));
  run.declineOffer();
  const t = run.startTrial();
  const brng = new Rng(`${seed}::bot`);
  for (let i = 0; i < 2000 && t.prompt !== 'done'; i++) {
    t.act(botAction(t, policy, brng));
    run.update();
  }
  return run;
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('bots.ts')) {
  for (const c of files) {
    console.log(`${c.title}${isShared(raw) ? ` (${c.path} chair)` : ''}: ${RUNS} runs per row\n`);
    console.log('prep     policy    win   partial loss  avg proof by issue');
    for (const prep of ['none', 'random', 'planned'] as PrepStrategy[]) {
      for (const policy of ['expert', 'average', 'random', 'passive'] as Policy[]) {
        const tally = { win: 0, partial: 0, loss: 0 };
        const proof: Record<string, number> = {};
        for (let i = 0; i < RUNS; i++) {
          const run = playCase(c, `bot-${i}`, prep, policy);
          tally[run.state.result!.outcome]++;
          for (const [k, v] of Object.entries(run.state.trial!.proof)) proof[k] = (proof[k] ?? 0) + v / RUNS;
        }
        const pct = (n: number): string => `${Math.round((n / RUNS) * 100)}%`.padEnd(6);
        const issues = Object.entries(proof).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', ');
        console.log(`${prep.padEnd(8)} ${policy.padEnd(9)} ${pct(tally.win)}${pct(tally.partial)}  ${pct(tally.loss)}${issues}`);
      }
    }
    console.log('');
  }
}
