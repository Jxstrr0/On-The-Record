# Packs: extra files

A pack is a set of extra cases that drops into the game without touching the
main career (docs/CASE-FORMAT.md, "Packs"). It's how a DLC case pack ships.

```
packs/<pack id>/
  pack.json          id, title, description, opensAt (a career stage), cases (ids in play order)
  <case id>/case.json   one folder per case, the same format as cases/
  <case id>/voice-sheet.csv
```

- Pack cases show on the title screen as their own section once the career
  reaches `opensAt`. They go on the record when finished but sit outside the
  stage reviews, so they never change a promotion.
- A case with `"path": "defence"` or `"crown"` shows on that path only; a
  shared file (`"path": "shared"`) plays from either chair.
- Cast new speakers in `cases/voices.json` and add mementos and continuity
  notes as for any case. The tests check pack cases like every other case.
