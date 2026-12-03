# Trial rules (as built)

How the trial engine in `game/rules/` plays, in plain words. The design is
`docs/HANDOFF.md` section 4; every number below lives in
`game/rules/tuning.ts` and is a starting value for the balance bots to tune.

## The issues board

Every case has three to five **issues** (identity, intent, breach, ...). Each
has a **proof meter** from 0 to 100, always measured from the side that
carries the burden: the Crown in a criminal case, the plaintiff in a civil one.

- **Criminal:** the Crown must get *every* issue to **75** ("beyond reasonable
  doubt"). The defence wins by keeping *any one* below it. If the case has a
  lesser offence and only its issues are proved, the result is partial.
- **Civil:** each issue is decided at **50** (balance of probabilities). Win
  them all for full judgment, some for a partial award, none and the claim is
  dismissed.

The meters start where investigation left them: each issue's authored start,
plus the shift from the theory the player picked in pretrial.

## Phases

1. **Openings.** The player picks two themes from their theory. Opposing
   counsel picks two of its own. A side's helpful effects on its theme issues
   count **20% more** for the rest of the trial, including closing.
2. **The Crown's (or plaintiff's) case.** Their witnesses, one at a time:
   direct examination by the side that called them, then cross-examination by
   the other side.
3. **The defence's case.** The same for the defence's witnesses. A witness
   can only be called if the side found them (for the player, in
   investigation).
4. **Closing.** The defence closes first. Each side makes points from its
   list, one action point each. A point lands only if what it needs is **on
   the record** (said in court, entered as an exhibit, or an impeachment). An
   unproven point backfires: half its effect swings the other way and the
   judge loses patience.
5. **Verdict.** The judge decides each issue against the bar. Juries arrive
   at King's Bench (stage 3).

## Action points

Each side gets its own action points (AP) per phase: 3 plus 2 per witness in
a witness phase, 3 in closing. A patient judge gives more: every 20 points of
patience above 50 adds 1 AP, every 20 below takes 1 away.

| Action | Cost | What it does |
| --- | --- | --- |
| Question | 1 | Direct: elicit testimony. Cross: a line of questioning. Moves an issue a little, scaled by the witness's credibility. A question that moves nothing wastes the court's time (−2 patience). |
| Press | 2 | Push a weak point. Lands 60% of the time on a calm witness, up to 95% on a rattled one. Lands: a big swing and composure damage; a sympathetic witness costs −6 patience (bullying). Fails: the witness holds firm, a quarter of the effect swings back, −2 patience. |
| Enter exhibit | 1 | Put evidence on the record. The right witness must be on the stand. |
| Impeach | 2 | Confront the witness with a prior statement or an exhibit found in investigation. Only after they've said the thing it contradicts. Big swing, credibility drops, and part of everything they said earlier is taken back. |
| Object | 1 | Before the answer: pick the ground (hearsay, relevance, leading, speculation). Right ground: sustained, the answer is struck (+1 patience). Wrong ground or a proper question: overruled, −5 patience. |
| Recess | 3 | Once per trial, while your own witness is on the stand: +40 composure. |
| Rest | 0 | End your part of the phase early. Each unused AP banks +2 patience. |

A witness whose **composure** reaches zero **breaks**: out comes the
contradiction the writer gave them. **Credibility** scales how much their
answers move the board.

A struck improper question is used up, but a proper version of it (same
group) can still be asked. That's the risk of leading your own witness: a
bigger effect if it gets through, a wasted AP if it doesn't.

## Playing the Crown

The same rules, from the other chair. The Crown carries the burden: every
issue must end at 75 or more. Three things differ:

- **Disclosure.** What the Crown finds that could help the defence goes to
  the defence (`disclose` on a lead). A careful Crown still investigates,
  and prepares for what it hands over.
- **Withdrawing.** Before trial the Crown may withdraw a charge it can't
  prove. It counts as a partial result.
- **Pleas.** The defence offers the plea; taking it is a partial result.

## The judge

Patience starts per judge (0 to 100) and is kept separately for each counsel.
Strict judges punish mistakes more (up to 1.6×). A judge who runs out of
patience cuts counsel off for the rest of the phase. Judges sometimes
**wrongly overrule** a good objection; the engine logs it as an appealable
error for the appeal hearing.

## Appeals

After a lost trial the player gets one appeal (`game/rules/appeal.ts`). The
grounds on offer are every judge's error that hurt the player (a good
objection wrongly overruled, a motion with a basis wrongly denied), plus two
that sound tempting but aren't errors: "the verdict was unreasonable" (only
arguable when an issue cleared the bar by 3 points or less) and "the judge
was against your client". Pick up to three.

The panel asks one question: without the mistake, would the verdict have
been different? The engine takes the tainted evidence's effects back out of
the final proof and decides the case again:

| Strength | Means | Chance the appeal is allowed |
| --- | --- | --- |
| Decisive | The verdict flips without it | 85% |
| Material | It moved an issue by 5 or more | 35% |
| Slight | It barely mattered | 10% |
| None | Not an error at all | 0% |

The chance comes from the strongest ground argued, minus 15 points for each
ground that isn't an error (padding an appeal costs you). The roll comes
from the case seed's `appeal` stream. An allowed appeal is an appeal win:
60% of a trial win's record points. The player can also accept the verdict.

## Opposing counsel

Same rules, same costs, own AP. Styles:

| Style | Objects to improper questions | Right ground | Takes risks | Likes pressing |
| --- | --- | --- | --- | --- |
| Grinder | 60% | 85% | low | a little less |
| Showman | 40% | 75% | high | much more |
| Technician | 85% | 95% | very low | about even |

It spreads its points across the witnesses still to come, values its weakest
issue most (or, for the defence, the issue closest to falling), keeps an AP
or two back for objections, never closes on a point it didn't
prove, and calls a recess to protect a shaken witness who is hiding
something.

## Bots

`game/rules/bots.ts` plays any case for the player with four policies:
expert, average, random and passive. Tests check that every policy reaches a
verdict, that trials replay exactly from a seed, and that skill wins more
often than doing nothing.

## Memory: judges and rivals remember you

The recurring cast keeps a standing with the player across a career
(`game/rules/memory.ts`). Nothing extra is saved: each record entry carries a
short note of how the player behaved in front of the judge, and standing is
worked out from the record every time, so an appeal that changes a result
changes the standing too. A replay of a case never counts.

**Judges.** Each trial moves a judge's standing by the patience the player
gained or lost (1 point per 4, at most 5 either way), plus 2 for a clean
trial (no bullying, no overruled objections, patience kept), minus 4 for
bullying a sympathetic witness. At 5 or more the judge **respects** the
player; at −5 or less they're **wary**. The standing moves the judge's
starting patience with the player in the next case before them, by up to 12
points either way (patience also sets action points).

**Rivals.** Opposing counsel counts the player's wins, losses and deals
against them (an appeal win counts). A rival the player has beaten studies
them: 5% more likely to object to an improper question and 2% more likely
to pick the right ground, per win, up to three. A rival beaten twice offers
its deal one find sooner.

**Remembered scenes.** Both sides know memory ids, so a case can gate
lines, leads, testimony and offers on them, and its `recall` scenes play
after the intake, before the openings, or after the result:

| Id | Means |
| --- | --- |
| `memory:<judge>:met`, `:respect`, `:wary`, `:bully` | Met before; respects the player; wary of them; saw them bully a witness |
| `memory:<rival>:met`, `:beaten`, `:beaten-twice`, `:lost`, `:deal` | Met before; the player beat them (once, twice); they beat the player; the player took their deal |
| `past:<case id>`, `past:<case id>:<win, partial or loss>` | An earlier case on the record, and how it ended |

The career screen lists everyone who remembers the player and how they
stand, in plain words. Numbers are in `TUNING.memory`.

## Promotion

Each stage ends in a review (`game/rules/promotion.ts`), worked out from the
record like everything else:

- **Promoted** if the stage's cases earned at least half the points they
  could have (`TUNING.promotion.share`) **and** the last case of the stage,
  the make-or-break, was won (an appeal win counts; a deal or a withdrawal
  doesn't).
- Otherwise **passed over**: the stage's second-chance files open, and once
  both are finished (win or lose) the player is **promoted late**. The career
  remembers late promotions; they limit the endings in stage 4.
- Never fired. The next stage opens only once its predecessor's review lets
  the player through, and a stage that isn't fully written yet has no review.

Stage titles and the review scenes (Ostrander and Amadi on the defence path,
Crake on the Crown path) are in `cases/career/stages.json`.
