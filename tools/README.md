# Tools

- `check-repo.mjs`: privacy and housekeeping scan, run by the Check workflow.
- `bots.ts`: balance bots. `node tools/bots.ts cases/<id>/case.json --runs 500`
  plays the case with every skill level and investigation strategy and prints
  win, partial and loss rates.
- `lead-sets.ts`: how forgiving an investigation is. `node tools/lead-sets.ts cases/<id>/case.json [more] [--each]`
  tries every set of leads a player can end up with after spending all their prep days, gives each its best theory, and prints "blind" (what a player picking leads by their teasers wins, a partial counting 0.4) and the share of lead sets that win at least half the time. `--each` lists every set.
- `bench.ts`: Bench mode balance. `node tools/bench.ts --runs 20 [--each]`
  sits every trial case from the bench with four judge bots (making the judge-alone findings, charging the juries, stepping in and voting in the Court of Appeal too) and prints how
  often each judge's judgments stand, survive with a harmless error, or are
  overturned, and how many rulings a trial asks for. It ends with ten bench careers per judge: how many are promoted out of each trial court on time or late, and how many of their Court of Appeal votes got the result right. Before that, the appeals from other judges: how often each docket slot gets the kind of appeal it calls for, and how each judge votes on them.

- `shots.cjs`: screenshot tour of the text prototype (needs Playwright).
- `pack.mjs`: compresses the Blender exports in `art/out/tmp/raw/` into `public/proof/`, with the phone copies (see `art/README.md`). Shares `pack-lib.mjs` with `repack.mjs`.
- `repack.mjs`: squeezes the files already in `public/proof/` again (people with meshopt's filters, and the phone copies) without Blender's raw exports.
- `look-shots.cjs`: the pictures on the career screen's Look tab, one per player look (`public/looks/<id>.webp`), rendered in the game through `?lookshot=<id>`. Start `npm run dev -- --port 8124` first (needs Playwright).
- `board-portraits.cjs`: the portraits pinned on the case board (`public/board/<name>.webp`), made the same way as the look pictures.
- `proof-shots.cjs`: screenshots of the 3D test (`?proof=1`) at phone and desktop sizes.
- `icons.cjs`: the app icons. `python3 art/icon/make.py && node tools/icons.cjs`
  draws the arms of Northmark and writes `public/favicon.svg` and
  `public/icons/*.png` (needs Playwright).

The case validator lives in `game/rules/validate.ts` and runs in the tests.
- `voice-sheet.ts`: a case's voice script sheet and credit estimate.
  `node tools/voice-sheet.ts d1-01-porch-light` writes
  `cases/d1-01-porch-light/voice-sheet.csv` (see `cases/README.md`).
- `voice-import.ts`: after a generation run, brings the picked takes in.
  `node tools/voice-import.ts results.json --audio <mp3 dir> --assets ../longlight-assets`
  checks each line's words against the script, writes their word timings to
  `public/voice/timings.json`, copies the mp3s into the asset repo's
  `files/ontherecord/voice/`, and prints the CREDITS.md rows. Spends nothing.
