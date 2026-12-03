# Status

Where On the Record stands. Newest first. The plan is `docs/HANDOFF.md`;
build stages are its section 11.

## Current stage: 1 (pipeline proof) and 2 (bibles and first case), in parallel

The handoff's working order (section 14): repo layout, Lombard review, pipeline
proof, bibles and case file format, then the rules engine and case 1 in text.

| Step | State |
| --- | --- |
| Repo layout, checks, Pages deploy | Done (0.0.1.0) |
| Custom domain ontherecord.longlight.games | DNS live (longlight-assets #107); waiting on GitHub's HTTPS certificate |
| Lombard visual review | Not started |
| Rules engine core (trial, issues board, actions) | Done: `game/rules/`, rules in `docs/TRIAL-RULES.md` |
| Case file format and validator | Done: `docs/CASE-FORMAT.md`, `game/rules/validate.ts`; investigation and pretrial in `game/rules/caserun.ts` |
| Pipeline proof (headless Blender room corner, talking character) | Not started |
| World, cast and writing bibles | First pass: `docs/bible/` |
| Case 1 script, playable in text | Script done: `cases/d1-01-porch-light/` (R. v. Dupuis, 147 lines). Text play next |

## Environment (checked 3 December 2026)

Claude cloud workspace: 4 CPU cores, about 15 GB memory, no GPU. `bpy` 5.3.0
installs from pip on Python 3.13; ffmpeg is installed. `api.polyhaven.com`,
`ambientcg.com` and `extensions.blender.org` answer. MPFB headless not yet
proven.

## Log

- **3 December 2026.** Bibles (world, cast, writing guide), continuity ledger
  filled in, and case 1: *R. v. Dupuis*, a mischief trial on a minus-38 night
  in the Flats. 147 lines, about 9,800 characters. Opposing counsel now
  paces its points across witnesses and values its weakest issue most; each
  side gets 2 AP per witness (was 3). Bot results (400 runs): with no prep
  every policy loses; random prep, expert 81% and average 73%; planned prep,
  expert 86% and average 85%; button-mashing 3 to 6%; passive 0%.

- **3 December 2026.** Investigation (leads, prep days, unlocks, dead ends),
  pretrial (theories, one motion, plea and settlement offers, Crown
  withdrawal), the case validator, balance bot runner `tools/bots.ts`, and a
  test that validates and plays every case in `cases/`.

- **3 December 2026.** Trial engine: case file types, action-point rounds,
  objections, press and impeach, composure and credibility, recess, rest,
  closing from the record, judge patience and appealable errors, opposing
  counsel with three styles, judge-alone verdicts, record points, balance
  bots, 20 engine tests.

- **3 December 2026, 0.0.1.0.** Repo set up: Vite + TypeScript + three.js,
  title card in the Longlight brand, seeded RNG with a purity test, repo check
  (privacy shapes, VERSION, credits), Check and deploy workflow, Release
  workflow.
