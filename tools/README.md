# Tools

- `check-repo.mjs`: privacy and housekeeping scan, run by the Check workflow.
- `bots.ts`: balance bots. `node tools/bots.ts cases/<id>/case.json --runs 500`
  plays the case with every skill level and investigation strategy and prints
  win, partial and loss rates.

- `shots.cjs`: screenshot tour of the text prototype (needs Playwright).
- `pack.mjs`: compresses the Blender exports in `art/out/tmp/raw/` into `public/proof/` (see `art/README.md`).
- `proof-shots.cjs`: screenshots of the 3D test (`?proof=1`) at phone and desktop sizes.

The case validator lives in `game/rules/validate.ts` and runs in the tests.
Coming: lip-sync bake and voice sheet tools.
