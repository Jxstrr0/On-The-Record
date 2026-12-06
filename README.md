# On the Record

A courtroom career game by Longlight Interactive. Work hand-written cases
from intake to verdict in the province of Northmark. Every verdict goes on
your record, and your record is your career: junior lawyer, to your own
firm, to the bench.

**Version 1.0, released 6 December 2026**: 118 hand-written cases across
four stages, both chairs (defence and Crown), and Bench mode after the
career. Listed on https://longlight.games/ since 4 December 2026.

## For Kelbo: editing guide

- `docs/HANDOFF.md` is the plan. `docs/STATUS.md` says what's built.
- `cases/` holds one folder per case (`case.json`); you can edit dialogue
  there without touching code. A new career picks the defence or the Crown
  on the title; the docket opens each case after the one before it is
  finished.
- `VERSION` is the build number players see. Changing it on `main` makes a
  GitHub Release.
- `CREDITS.md` lists every outside asset and its licence.
- The 3D test (courtroom corner and one talking witness) is at
  https://ontherecord.longlight.games/?proof=1, also linked from the title
  card. Its scenes are built by the Python scripts in `art/` (see
  `art/README.md`), never by hand in Blender.

## Running it

Every merge to `main` deploys to https://ontherecord.longlight.games/.
On a computer: `npm ci`, then `npm run dev` to play locally, or
`npm run check` to run every check the robots run.

© 2026 Kelbo / Longlight Interactive
