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
| `verdictBy` | `judge` or `jury` |
| `intake` | `charge`, `summary`, `client` (cast id), `prepDays` |
| `cast` | everyone who speaks: `id`, `name`, `role`, `recurring` |
| `counsel` | cast ids of the player's counsel and the other side's |
| `judge` | `id`, `patience` (0 to 100), `strictness` (0 to 1), `errorRate` (0 to 1) |
| `opponent` | `id`, `style` (`grinder`, `showman`, `technician`), `knows` (ids it can use in cross), `themes` |
| `issues` | 3 to 5: `id`, `name`, `question`, `start` |
| `investigation` | `start` (ids known at intake, including disclosure) and `leads` |
| `motions` | pretrial motions: `id`, `label`, `argument`, `requires`, lines. Most keep something out (lines and exhibits name it in `excludedBy`); one that lets something in is named as `granted:<id>` in a witness's or line's `requires` |
| `offer` | optional plea or settlement: offered when the player found `pressure.needed` of `pressure.ids` |
| `theories` | 2 or 3: `id`, `label`, `summary`, `themes` (2 or more), optional `shift` and `requires` |
| `witnesses` | see below |
| `evidence` | `id`, `name`, `description`, `side`, `through` (witness ids), `effects`, optional `requires`, `excludedBy`, `lines` |
| `closing` | points: `id`, `party`, `label`, `issue`, `delta`, `needs`, `lines` |
| `lesser` | optional: `issues` that alone give a partial result, and its `label` |
| `outcomes` | line ids for the scene after the result: `win`, `partial`, `loss`, and on the Crown path `withdrawn` (plays instead of `partial` when the Crown withdraws, since `partial` is usually the deal). Write them so they fit any route the player took |
| `lines` | every scripted line: `id`, `speaker`, `text`, `emotion` |
| `recall` | optional scenes that play only when the career remembers something: `at` (`intake`, `trial` or `result`), `requires`, optional `unless`, `lines`. Every matching scene plays, in file order, so use `unless` to keep them apart |
| `memento` | what the case leaves in the office: `id`, `name`, `description` |

## Leads

`id`, `label`, `kind` (`interview`, `records`, `scene`, `expert`), `days`,
`teaser` (shown before), `summary` (the file note after), `requires`,
`reveals`, `lines`, and `deadEnd: true` for a lead that goes nowhere on
purpose. Leads must cost more days in total than the case allows: the player
can't follow everything.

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

## Witnesses

| Field | Meaning |
| --- | --- |
| `id` | also their cast id |
| `calledBy` | `claim` or `defence` |
| `sympathetic` | pressing them hard costs goodwill |
| `composure`, `credibility` | 1 to 100 |
| `requires` | the calling side must know these to call them |
| `direct` | testimony: `id`, `topic` (button label), `lines` (question then answer), `effects`, optional `objection` (the ground it's improper on), `group`, `requires`, `excludedBy` |
| `cross` | lines: `id`, `kind` (`question`, `press`, `impeach`), `topic`, `lines`, `effects`, `composure` or `credibility` damage, `objection`, `group`, `requires`, `after` (impeach: the testimony it contradicts), `holdLines` (press: when the witness holds firm) |
| `broken` | `lines` and `effects` when their composure hits zero |

Two questions with the same `group` cover the same ground: once one is
answered, the other closes. Use it for a leading version (bigger effect,
`objection: "leading"`) and a proper one.

## Line ids

Line ids are the voice file names: lowercase letters, digits, dots and
dashes, unique within the case. Convention: `<case>.<scene>.<speaker>.<n>`,
for example `d1-01.direct.okafor.03`. The validator checks every line is
used, exists, and is spoken by someone in the cast.
