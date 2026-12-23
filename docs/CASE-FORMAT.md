# Case file format

Each case is one folder in `cases/`, named by its id (`cases/d1-01-porch-light/`),
holding `case.json`. The engine reads it as-is: dialogue, numbers and
structure can all change without touching code. The types are in
`game/rules/types.ts`; the validator is `game/rules/validate.ts` and runs on
every case in every PR (`tests/cases.test.ts`).

## Proof and effects

Proof is always measured for the side that carries the burden (the Crown, or
the plaintiff), 0 to 100. Every `effects` block is a change in proof:
`{ "identity": 8 }` helps the Crown prove identity, `{ "identity": -8 }` helps
the defence. Criminal issues are proved at 75, civil at 50.

## Knowledge ids

One flat set of strings ties the case together:

| Shape | Comes from |
| --- | --- |
| `lead:<lead id>` | following that lead |
| `ev:<name>`, `fact:<name>` | a lead's `reveals`, or `investigation.start` |
| `said:<testimony or cross id>` | that answer being given in court |
| `exhibit:<evidence id>` | that exhibit being entered |
| `impeached:<cross id>` | that impeachment landing |
| `broken:<witness id>` | that witness breaking |
| `granted:<motion id>` | the judge granting that motion; both sides know it at trial. Use it for a motion that lets evidence in (say, similar-fact evidence), where `excludedBy` keeps evidence out |
| `memory:<cast id>:<tag>`, `past:<case id>[:<outcome>]` | the career: what judges and rivals remember, and earlier cases (docs/TRIAL-RULES.md, "Memory") |
| `firm:mentor:<junior id>`, `firm:colleague:<case id>[:<outcome>]` | stage 3 on: the junior the player mentors, and how the colleague did with a file the player passed (docs/TRIAL-RULES.md, "The firm") |

`requires` lists ids that must all be known. Closing points use `needs`,
which may only list record ids (`said:`, `exhibit:`, `impeached:`,
`broken:`): a point lands only if it is actually on the record.

## Top level

| Field | Meaning |
| --- | --- |
| `id`, `title` | `"d1-01-porch-light"`, `"R. v. Marchuk"` |
| `kind` | `criminal` or `civil` |
| `court` | `provincial`, `kings-bench`, `appeal` |
| `playerParty` | `defence` or `claim` (Crown or plaintiff) |
| `path`, `stage`, `difficulty` | `defence`/`crown`/`shared`, 1 to 4, 1 to 5 |
| `area` | optional, stage 4: the practice area for the founder's firm, `criminal`, `corporate` or `injury`. Default: criminal for a criminal case, injury for a civil one (`docs/TRIAL-RULES.md` "Your own firm") |
| `referredTo` | optional, stage 4: who takes the file if the founder passes it and the firm can't act on it, because acting on both files of the slot would be a conflict of interest (slot 8: the firm can't defend Reyes and cross-examine him for Penhallow). The file goes outside the firm at a contract lawyer's odds, and its result doesn't count toward firm health |
| `verdictBy` | `judge` or `jury` |
| `intake` | `charge`, `summary`, `client` (cast id), `prepDays`, optional `lines` and `variants`: other versions of the intake scene, each `requires`, optional `unless`, `lines`. The first variant whose `requires` the career remembers (and none of its `unless`) plays instead of `lines`. Use it when the scene mentions a file the player may have skipped (an earlier file pair) |
| `cast` | everyone who speaks: `id`, `name`, `role`, `recurring` |
| `counsel` | cast ids of the player's counsel and the other side's |
| `judge` | `id`, `patience` (0 to 100), `strictness` (0 to 1), `errorRate` (0 to 1) |
| `opponent` | `id`, `style` (`grinder`, `showman`, `technician`), `knows` (ids it can use in cross), `themes` |
| `issues` | 3 to 5: `id`, `name`, `question`, `start` |
| `investigation` | `start` (ids known at intake, including disclosure) and `leads` |
| `motions` | pretrial motions: `id`, `label`, `argument`, `requires`, lines. Most keep something out (lines and exhibits name it in `excludedBy`); one that lets something in is named as `granted:<id>` in a witness's or line's `requires`. Optional `shift` (issue: points) moves where the proof starts when it's granted, for a motion that guts the other side's case: the lines attacking the excluded evidence go with it, so winning must be worth more than they were |
| `offer` | optional plea or settlement: offered when the player found `pressure.needed` of `pressure.ids`. `label` is the choice ("Take a plea to careless driving"); the result page turns it into what happened ("Plea to careless driving."). Add `result` when it doesn't turn over cleanly ("Give a statement" becomes `"result": "Charges stayed for a sworn statement"`) |
| `theories` | 2 or 3: `id`, `label`, `summary`, `themes` (2 or more), optional `shift` and `requires` |
| `witnesses` | see below |
| `evidence` | `id`, `name`, `description`, `side`, `through` (witness ids), `effects`, optional `requires`, `excludedBy`, `lines` |
| `closing` | points: `id`, `party`, `label`, `issue`, `delta`, `needs`, `lines` |
| `lesser` | optional: `issues` that alone give a partial result, and its `label` |
| `outcomes` | line ids for the scene after the result: `win`, `partial`, `loss`, on the Crown path `withdrawn` (plays instead of `partial` when the Crown withdraws, since `partial` is usually the deal), and on a jury case with a lesser offence `hung` (plays instead of `partial` when the jury can't agree, since `partial` is the lesser verdict). Write them so they fit any route the player took |
| `lines` | every scripted line: `id`, `speaker`, `text`, `emotion` |
| `recall` | optional scenes that play only when the career remembers something: `at` (`intake`, `trial` or `result`), `requires`, optional `unless`, `lines`. Every matching scene plays, in file order, so use `unless` to keep them apart |
| `memento` | what the case leaves in the office: `id`, `name`, `description` |
| `jury` | King's Bench criminal trials with `"verdictBy": "jury"`: the blocs (see "Jury" below) |

In a criminal file played from the defence chair where the client can take the stand, at least one defence closing argument needs the client's own direct testimony (`said:<client's testimony>`): staying silent costs the accused nothing, but some arguments only land if they testify (Kelbo, 4 December 2026). `tests/playtest-r1.test.ts` checks it.

An exhibit's witness lines play only from the witness on the stand. If any witness speaks for an exhibit, every witness in its `through` list needs a line of their own, and each speaking witness must be in `through` (the validator checks both).

## Leads

`id`, `label`, `kind` (`interview`, `records`, `scene`, `expert`), `days`,
`teaser` (shown before), `summary` (the file note after), `requires`,
`reveals`, `lines`, `inOffice` (below), and `deadEnd: true` for a lead that goes nowhere on
purpose. Leads must cost more days in total than the case allows: the player
can't follow everything.

**Someone in the office.** `"inOffice": true` on a lead (or on `intake`) says
the scene happens at your desk: whoever speaks first, other than the player,
sits in the visitor's chair in 3D and says their own lines. Leave it off when
you call them or go to them ("Come in, come in, you'll freeze"). A line's
`emotion` sets how they sit and where they look, and they wear it from the
question that leads to it. `"tell": true` on a line makes them look away and
shift as they finish: they're leaving something out. Players with 3D off never
see it, so a tell must never be the only clue. Run `node tools/casting.ts`
after marking a scene, in case the visitor has no body yet. Every stage 1
and 2 case uses this; the stage 3 and 4 offices still need a `visitor` mark
and cameras in the room's manifest.

**Disclosure (Crown path).** The Crown must disclose what it finds. A lead
can carry `disclose: { "ids": [...], "note": "..." }`: following it also hands
the defence those knowledge ids, so defence cross-examination lines that
require them become possible. The player knows them too, so write a Crown
line that prepares for each one (a direct question that takes the sting
out). `note` is what the player is told went over
("Nell's new statement: she saw the thief mostly from behind"). Only a case
where the player is the Crown or plaintiff may disclose; the validator warns
when a Crown case has no disclosing lead, because investigating should cost
the Crown something.

## The case board

Optional `investigation.board`: what pins up on the 3D case board as leads are
followed (`game/rules/board.ts`, drawn by `game/render/case-board.ts`). Only
the stage 1 and 2 offices have a place for it so far (`pinboard` in the room's
manifest). With 3D off the notes stay a list, and still say what they're tied
to. It never changes what the player knows.

- `pins`: one for every lead (`id` is the lead's), plus any with `start: true`
  that the file comes with (an `id` of its own, and a `note` with the full
  text). `kind` is `photo` (a print; `photo` names `public/board/<photo>.webp`,
  the first of `lines` is its caption), `note` (handwritten) or `page` (typed,
  headed by `title`). `title` is also its button, so keep it short; `lines` are
  a few words each, up to about seven on a page and four on a note.
- `strings`: `from`, `to` and `why`. A string shows only once both pins are up.
  `why` says what connects them in one sentence, using only what those two
  pins tell the player.

New portraits: add the person to `tools/board-portraits.cjs`. New places: add a
scene to `art/office/board_photos.py`.

## Witnesses

| Field | Meaning |
| --- | --- |
| `id` | also their cast id |
| `calledBy` | `claim` or `defence` |
| `sympathetic` | pressing them hard costs goodwill |
| `composure`, `credibility` | 1 to 100 |
| `requires` | the calling side must know these to call them |
| `direct` | testimony: `id`, `topic` (button label), `lines` (question then answer), `effects`, optional `objection` (the ground it's improper on), `group`, `requires`, `excludedBy` |
| `cross` | lines: `id`, `kind` (`question`, `press`, `impeach`), `topic`, `lines`, `effects`, `composure` or `credibility` damage, `objection`, `group`, `requires`, `after` (impeach: the testimony it contradicts), `holdLines` (press: when the witness holds firm), `put` (press: see below) |
| `broken` | `lines` and `effects` when their composure hits zero |

Two questions with the same `group` cover the same ground: once one is
answered, the other closes. Use it for a leading version (bigger effect,
`objection: "leading"`) and a proper one.

### "Put it to them"

A press the player can make may carry `put: { "needs": [...], "line": "<id>" }`.
If the witness denies it and the player holds everything in `needs` (usually a
`fact:`), they can confront the witness: `line` is counsel's question, and the
press's own `lines` after its first give the answer, so write the question to
lead into it. Name the proof plainly ("The meter says 2:14.
Look at it."). Text only, no voice. Line ids are `<press id>-put`. The
validator checks the press is one the player asks and that `needs` can be found.

### Bench-only questions

`"bench": true` on a testimony or a cross line makes it a **bench-only
question** (`docs/BENCH.md`): an improper question that only AI counsel ask.
In Bench mode either side may try it; in a career trial only opposing counsel
does, for the player to object to. So it does move a case's balance: check
with `tools/lead-sets.ts` after writing one. The validator checks that each one:

- has an `objection` (the ground it's improper on);
- on cross, is a plain `question`, and not `leading` (counsel may lead on
  cross);
- isn't something any closing, requirement or impeachment depends on.

Writing them (four or so per case, two for each side where the witnesses
allow):

- **Improper on one ground, clearly.** A judge who knows the four grounds
  should be able to tell from the words. Leading: the question puts the
  answer in the side's own witness's mouth on a point in dispute.
  Hearsay: the witness repeats what someone said outside court, to prove
  it's true. Speculation: what someone else was thinking, or a guess past
  what the witness could know. Relevance: nothing to do with the issues
  (old history, character for its own sake).
- **Worth the risk.** Counsel ask it because it pays more than the proper
  question (about +5 to +8 on its issue), so an overruled objection costs
  the other side something real.
- **True to the case.** The answer is what that witness would say, in
  their voice, and adds no fact the rest of the case contradicts.
- A leading version of an existing question shares its `group`, so if it's
  heard, the proper version closes; if it's struck, the proper one is still
  there to ask.
- Line ids use the `bench` scene: `<case>.bench.<speaker>.<n>`. They're
  text only (never key voice moments).

## Line ids

Line ids are the voice file names: lowercase letters, digits, dots and
dashes, unique within the case. Convention: `<case>.<scene>.<speaker>.<n>`,
for example `d1-01.direct.okafor.03`. The validator checks every line is
used, exists, and is spoken by someone in the cast.

## Shared files (second chance)

A second-chance file is played by a player passed over at the end of a
stage, from their own chair: the defence path defends it, the Crown path
prosecutes the same file. It's written once, with `"path": "shared"`, and
`game/rules/shared.ts` (`forChair`) turns it into an ordinary case for each
chair.

- **At the top, shared by both chairs:** `id`, `title`, `kind`, `court`,
  `stage`, `difficulty`, `verdictBy`, `cast` (the accused, the witnesses,
  the judge), `judge`, `issues`, `witnesses`, `evidence`, `closing`,
  optional `lesser`, and every line in `lines`.
- **In `chairs.defence` and `chairs.crown`:** what only that side has:
  `playerParty`, `cast` (the player, a colleague, the other side's counsel),
  `counsel`, `intake`, `opponent` (with its own `knows` and `themes`),
  `investigation`, `theories`, `memento`, and optionally `title`,
  `outcomes`, `motions`, `offer`, `recall` and `judge`. `issueStart` sets an
  issue's start for that chair only, for balance.
- **Counsel's lines** in witnesses, evidence and closing points use the
  party as the speaker: `claim` for the Crown's questions, `defence` for the
  defence's. Each chair gives them to the player or to that chair's
  opposing counsel. Line ids follow the same pattern
  (`sc1-01.cross.defence.03`).
- A line or witness the player's side needs must be reachable from that
  chair's leads; what the other side needs goes in that chair's
  `opponent.knows`.
- Motions belong to one chair. An `excludedBy` naming a motion only one
  chair has is dropped in the other chair, where that evidence simply comes
  in.
- Each chair is validated and balanced as its own case:
  `tests/cases.test.ts` checks both, and `node tools/bots.ts
  cases/<id>/case.json` runs both (`--chair crown` for one).
- List the file under its stage in `secondChance` in `cases/career/docket.json`.

## Jury

A King's Bench criminal case with `"verdictBy": "jury"` and `"court":
"kings-bench"` writes its own jury: `jury.blocs`, three or four groups of
jurors who hear the trial the same way (docs/TRIAL-RULES.md, "Juries").
Civil trials stay judge alone.

| Field | Meaning |
| --- | --- |
| `id` | short and unique in the case (not `all`) |
| `label` | how they read in the log: "the two farmers from past Greyhorn" (lower case; the game capitalises it at the start of a line) |
| `size` | jurors in the bloc; a case's blocs add up to 12 |
| `lean` | where they start, in proof points: positive toward the Crown, negative toward the defence. Keep it between −4 and 4; the most it can ever reach is 12 |
| `attention` | 10 to 100 at the start: how much of each move they take in |
| `listens` | issue ids they pay most attention to: they take in a little more of each move on those, and a theme on one of them wakes them up and wins them a little |
| `traits` | any of `soft` (bullying a sympathetic witness costs twice as much), `practical` (exhibits hold them), `sceptical` (impeachments move them further), `restless` (they drift faster) |
| `description` | optional: a line for the jury box card |

Write the blocs for the case: who would really be on a Carrow jury for it,
and what they'd listen for. `docs/bible/STAGE3.md` has the house rules.

## Court of Appeal (stage 4)

A Court of Appeal file has `"court": "appeal"` and `"verdictBy": "panel"`,
and writes its own `panel` (docs/TRIAL-RULES.md, "The Court of Appeal"). It
uses the same fields as a trial, read a little differently:

- **`claim` is the appellant, `defence` the respondent.** The player is
  usually the appellant, appealing a conviction; on a Crown appeal of an
  acquittal the player is the respondent (`"playerParty": "defence"`).
- **Issues are the grounds of appeal**, two to five. `start` is how far the
  court accepts the ground before anyone speaks. `remedy` says what the
  court orders if it allows the appeal on that ground: `acquittal`,
  `new-trial` (the default) or `substitute` (a lesser verdict or sentence: a
  partial result), with an optional `label` for the words read out.
- **Investigation is reading the record**: the transcript, the exhibits,
  trial counsel's file, and the leads the trial missed. On appeal the record
  is what the player has read, so a submission's `needs` (and an answer's)
  may name anything investigation finds; the respondent's may name anything
  in `opponent.knows`.
- **Theories are the factum's lead arguments**, and their themes are the
  grounds argued first. A theme on a ground a justice cares about wins that
  justice a little.
- **The one motion is usually the fresh-evidence application.** Witnesses
  are heard only if it's granted: give each one `"requires":
  ["granted:<motion id>"]`. A file with no fresh evidence has no witnesses.
- **Closing points are the oral submissions.** The appellant makes theirs
  first, then the respondent.
- No `lesser`, no `jury`, and no appeal from the decision.

`panel.justices` is exactly three:

| Field | Meaning |
| --- | --- |
| `id` | a cast id; `judge.id` (the presiding justice) must be one of the three |
| `lean` | where they start, in proof points: positive toward the appellant. Keep it between −4 and 4; the most it can reach is 12 |
| `listens` | the grounds this justice cares about most (shown to the player, and a theme or submission on them moves this justice more) |
| `dissent` | line ids this justice reads when the court splits and they are in the minority. Write it to work either way the court went, or name the side they'd have taken |

`panel.questions` are the questions from the bench. Each follows one
submission (`after`, a closing point id; one question per submission) and
is put to the side that made it:

| Field | Meaning |
| --- | --- |
| `id` | unique in the case |
| `justice` | the justice who asks |
| `after` | the submission it interrupts |
| `lines` | the question |
| `answers` | two or more: `id`, `label` (the button), `lines`, `effects`, optional `needs` (what the answer leans on; if the side can't support it, it backfires) and `sway` (how the asking justice takes it: lean toward the answering side, negative for an answer that costs goodwill) |

Write at least one answer that's right only if the player read the right
part of the record, and one honest concession that gives a little ground
but keeps the justice's respect. The respondent answers on its own, with the
best answer it can support.

## The docket, file pairs and packs

`cases/career/docket.json` holds each path's stages in play order. A stage
entry is a case id, or a pair `["d3-01a-...", "d3-01b-..."]`: a slot that
offers two files (the middle slots of stages 1 and 2, and every slot from
stage 3 on). The player takes one and a colleague takes the other; both files
of a pair share the slot's difficulty. Write each file of a pair so it stands
alone: the player may never see its partner. A later case that mentions one
file of a pair must hang that line on `past:<case id>` and give the other
file its own line (a `recall` entry or an intake `variant`), or a general
one.

**Packs** (extra files, the way a DLC pack ships) live in
`packs/<pack id>/`: a `pack.json` (`id`, `title`, `description`, `opensAt` a
career stage, `cases` in play order) and one folder per case in the usual
format. Pack cases appear in their own section once the career reaches
`opensAt`, go on the record, and sit outside the stage reviews. A pack case
can be a path case or a shared file. See `packs/README.md`.
