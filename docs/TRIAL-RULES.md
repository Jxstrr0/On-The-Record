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
5. **Verdict.** The judge decides each issue against the bar, or, at King's
   Bench from stage 3, the jury does (see "Juries").

## Action points

Each side gets its own action points (AP) per phase: 3 plus 2 per witness in
a witness phase, 3 in closing. A patient judge gives more: every 20 points of
patience above 50 adds 1 AP, every 20 below takes 1 away.

On screen they are called **actions** (dots that empty as you spend them, and
"1 action" on each move's button). Each phase's log entry carries both sides'
budget and how it was worked out (`TrialEvent.budget`), and every patience
change is logged with why (`kind: 'tally'`), so the trial screen can show
"Patience −5 · objection overruled" under the ruling that caused it
(`game/ui/scores.ts`).

| Action | Cost | What it does |
| --- | --- | --- |
| Question | 1 | Direct: elicit testimony. Cross: a line of questioning. Moves an issue a little, scaled by the witness's credibility. A question that moves nothing wastes the court's time (−2 patience). |
| Press | 2 | Push a weak point. Lands 60% of the time on a calm witness, up to 95% on a rattled one. Lands: a big swing and composure damage; a sympathetic witness costs −6 patience (bullying). Fails: the witness holds firm, a quarter of the effect swings back, −2 patience. |
| Enter exhibit | 1 | Put evidence on the record. The right witness must be on the stand. |
| Put it to them | 1 | Cross only, player only. When a witness denies a press and the player found the fact that proves it (`put` on the press), confront them with it. It always lands: the press's own answer and full effect, no bullying penalty, and 10 off their credibility (`TUNING.put`). Shown first, with a "Proof" tag. |
| Impeach | 2 | Confront the witness with a prior statement or an exhibit found in investigation. Only after they've said the thing it contradicts, in their own testimony. Big swing, credibility drops, and part of everything they said earlier is taken back. |
| Pin | 1 | Cross only, player only. When you hold an impeachment but the other side never asked the question it needs, ask it yourself: the witness gives the answer they'd have given on direct, it goes on the record, and the impeachment opens (playtest round 1, finding 3). Shown with a "Pin" tag. |
| Object | 1 | Before the answer: pick the ground (hearsay, relevance, leading, speculation). Right ground: sustained, the answer is struck (+1 patience). Wrong ground or a proper question: overruled, −5 patience (−3 in stage 1, where players learn the grounds). The judge gives a one-line reason after every ruling (`REASON` in `game/rules/stock.ts`). |
| Recess | 3 | Once per trial, while your own witness is on the stand: +40 composure. |
| Rest | 0 | End your part of the phase early. Each unused AP banks +2 patience. Mid-examination the screen first says what you'd give up (`restGivesUp`), unless nothing is left to lose; so does closing your case with nobody called. |

A witness whose **composure** reaches zero **breaks**: out comes the
contradiction the writer gave them. **Credibility** scales how much their
answers move the board.

A struck improper question is used up, but a proper version of it (same
group) can still be asked. That's the risk of leading your own witness: a
bigger effect if it gets through, a wasted AP if it doesn't. When an answer covers the same ground as another
question in its group, that question goes, and the log says so ("... is
covered: same ground as that answer.").

An exhibit's lines play only from the witness on the stand: each witness in
its `through` list speaks for it in their own words, and counsel's lines
play either way.

**Nothing vanishes without a word.** The log says when a side has no
actions left to cross-examine, and when a side has no witnesses to call. A
closing argument shows only if the player could have proved it (everything
it needs is on the record or comes from something they found), and each one
is marked "On the record" or "Not yet" with what's missing, at closing and in
the On the record drawer during the trial (Kelbo chose this over letting an
exhibit count, 4 December 2026). A motion the player's notes don't back yet
says so before they bring it.

**The client's own story.** In a criminal trial, not calling the accused
costs nothing: silence can't count against them. But every defence file has
at least one closing argument that needs the client's own testimony, so
calling them is a real choice between that argument and the risk of the
Crown's cross (Kelbo, 4 December 2026).

After a trial, a "What you missed" page (`game/rules/debrief.ts`) lists leads
never followed, arguments that never got on the record and impeachments never
used. It follows a loss and is a button after a win or partial.

## Playing the Crown

The same rules, from the other chair. The Crown carries the burden: every
issue must end at 75 or more. Three things differ:

- **Disclosure.** What the Crown finds that could help the defence goes to
  the defence (`disclose` on a lead). A careful Crown still investigates,
  and prepares for what it hands over.
- **Withdrawing.** Before trial the Crown may withdraw a charge it can't
  prove. It counts as a partial result, at full partial points only when
  it's fair: the file was investigated (half the prep days spent, or no
  lead left to follow) and careful play on what was found would still lose
  more often than not (`CaseRun.prospect`, expert bots, `TUNING.withdraw`).
  Dropping a provable charge, or one never looked into, earns a quarter of
  that (`TUNING.outcomeWeight.withdrawnProvable`; Kelbo, 4 December 2026).
- **Pleas.** The defence offers the plea; taking it is a partial result.

## The judge

Patience starts per judge (0 to 100) and is kept separately for each counsel.
Strict judges punish mistakes more (up to 1.6×). A judge who runs out of
patience cuts counsel off for the rest of the phase. Judges sometimes
**wrongly overrule** a good objection; the engine logs it as an appealable
error for the appeal hearing. The judge always gives a reason, a wrong
call included ("Your objection is noted for the record").

Two rules from playtest round 2 (Kelbo, 4 December 2026):

- **Stage 1 teaches objections.** The player's first right objection of
  each stage 1 trial always stands; the judge can err only after that.
- **Late motions.** Evidence one of the player's motions would have kept
  out can be objected to at trial (any ground) when the motion was never
  argued: with the motion's basis found, the judge keeps it out then. A
  motion argued and denied before trial isn't heard again (no penalty);
  with no basis, it's an overruled objection.

## Appeals

After a lost trial the player gets one appeal (`game/rules/appeal.ts`). The
grounds on offer are every judge's error that hurt the player (a good
objection wrongly overruled, a motion with a basis wrongly denied), plus two
that sound tempting but aren't errors: "the verdict was unreasonable" (only
arguable when an issue cleared the bar by 3 points or less) and "the judge
was against your client". Pick up to three.

The panel asks one question: without the mistake, would the verdict have
been different? The engine takes the tainted evidence's effects back out of
the final proof, puts back what a wrongly refused motion kept out (evidence
the player had, and the motion's own shift), and decides the case again:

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

It asks its own witness's questions in story order: among the questions
worth nearly as much as its best one (at least `storyOrder`, 0.6, of it), it
asks the one that comes first in the file. Opposing counsel never pins: it
impeaches only what your witness actually said.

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
  both are finished the player is **promoted late**. The career remembers
  late promotions; they limit the ending (below). Win both and the late mark
  is cleared: promoted on time, no limit on the ending (`Progress.cleared`;
  Kelbo, 4 December 2026).
- The docket shows the stage's points against its bar as it goes
  ("80 of 150 points, 75 needed"), and tags the make-or-break on the docket
  and on any plea offer for it.
- Never fired. The next stage opens only once its predecessor's review lets
  the player through, and a stage that isn't fully written yet has no review.

Stage titles and the review scenes (Ostrander and Amadi on the defence path,
Crake on the Crown path) are in `cases/career/stages.json`.

## Juries

King's Bench criminal trials from stage 3 go to a jury of twelve
(`game/rules/jury.ts`). The issues board still shows the evidence: what a
careful judge would make of it. The jury hears the same trial in three or
four **blocs**, each written for the case ("the retirees in the front row",
"the two farmers from past Greyhorn"), and each with:

- **Attention**, 10 to 100. Every move on the board reaches a bloc only in
  part: 40% at no attention at all, rising to 100% at full attention, and a
  little more on the issues the bloc listens for. Each bloc keeps its own
  copy of the board.
- **Lean**, in proof points toward one side, at most 12 either way.

What moves them (numbers in `TUNING.jury`):

| In court | Attention | Lean |
| --- | --- | --- |
| A question | −1 (restless blocs −2); −2 more if it moved nothing | |
| An exhibit | +5 (practical blocs +8) | |
| An impeachment | +6 | 1 toward the side that made it (sceptical blocs 2) |
| A press that lands | +3 | on a sympathetic witness, 3 against the side that pressed (soft blocs 6) |
| A press that fails | | 1 against the side that pressed |
| A witness breaks | +8 | |
| A wrong objection overruled | −2 | |
| A recess | +15 | |
| Resting early | +1 per unused AP | |
| An opening theme on an issue the bloc listens for | +6 | 1.5 toward that side |
| A closing point | | proved, on an issue they listen for: 1 toward that side; not on the record: 2 against |

**The verdict.** Each bloc decides every issue from its own copy of the
board plus its lean. A criminal jury must be **unanimous**: every bloc
guilty is a conviction, every bloc not guilty an acquittal, every bloc at
least the lesser offence a conviction on it, and anything else a **hung
jury**: a mistrial, which counts as a partial result for either side.

**Reading the jury.** The jury box under the issues board shows each bloc's
attention and lean up to difficulty 3 (`TUNING.jury.hideMetersFrom`). From
difficulty 4 the meters are hidden: watch the jurors instead (the log
says who leans in, who drifts, who frowns at whom), unless the player
mentors the junior who reads juries. The same reactions drive the jurors in
the 3D jury box.

**Appeals** after a jury verdict take the tainted evidence back out of each
bloc's copy of the board, in the share that bloc took in, and ask the
jury's question again.

## The Court of Appeal

Stage 4's appeals are heard by three justices (`game/rules/panel.ts`),
on the trial engine:

- **The grounds are the issues.** The meter on a ground is how far the court
  accepts it. The appellant needs just **one** ground made out; the
  respondent must hold every ground below the bar. The bar is 60
  (`TUNING.panel.bar`): not proof beyond a reasonable doubt, but persuading
  the court.
- **Each justice** hears the hearing like a jury bloc of one who never stops
  listening: their own copy of the board, a lean (toward the appellant or
  the respondent, at most 12), and the grounds they care about most, shown
  on the bench card. A theme or a proved submission on one of those grounds
  wins that justice a little (the jury numbers). From difficulty 4 the leans
  are hidden: watch who nods and who frowns.
- **The hearing.** Openings are the factum's lead arguments. Witnesses are
  heard only on a granted fresh-evidence application (the appellant's, then
  the respondent's). Then the **submissions**: the appellant first, then the
  respondent. A submission lands only if the record supports it (on appeal,
  whatever the side read in preparing); otherwise it backfires as at trial.
- **Questions from the bench.** A justice may stop counsel right after a
  submission with a question. The player picks an answer. One the record
  supports moves the board and sways the justice who asked; one it doesn't
  backfires (half its effect the other way, −5 patience) and costs 3 lean
  with that justice. The respondent answers its questions with the best
  answer it can support.
- **The decision.** Each justice allows the appeal if any ground, on their
  own board plus their lean, reaches 60. Two of three decide. The order is
  the strongest remedy among the grounds a majority accepted: an acquittal,
  then a new trial, then a substituted verdict or sentence (a partial
  result). A court that allows the appeal on different grounds, none with a
  majority, orders a new trial. A split court reads the dissent.
- **No appeal** from the Court of Appeal, and no withdrawing.

## The firm

**Early file pairs** (stages 1 and 2, 4 December 2026). Slots 2 to 5 of
stage 1 and 2 to 9 of stage 2 also offer two files. The slot's first and
last files stay fixed (the tutorial, the make-or-break, the stage finale).
The file the player passes goes to an early colleague (`firm.json`
`early`): Benedikt Ruiz on the defence path, Desmond Achterberg (a senior Crown) on
the Crown path, at their stage's skill, rolled
from the firm seed the same way as below. A career saved before the pairs
existed keeps the files it already played (`playedBefore`).

Stage 3 opens the firm, light (`game/rules/firm.ts`, `cases/career/firm.json`):

- **Two files per slot** (Kelbo, 3 December 2026). Each stage 3 slot puts two
  files on the player's desk. They take one; a colleague (Benedikt Ruiz on
  the defence path, Rafael Duquette on the Crown path) takes the other. The
  colleague's chance of winning is their skill (0.9) minus 0.12 per point of
  difficulty, rolled once from the career's firm seed, so it never changes.
  It never counts toward the player's record. Cases can remember it:
  `firm:colleague:<case id>:<win, partial or loss>`.
- **A junior to mentor.** Before the first stage 3 file the player picks one
  of three juniors. They sit second chair from then on and bring one perk to
  every case from stage 3 on:

| Perk | What it does |
| --- | --- |
| `prep-day` | One more prep day on every file |
| `second-chair` | One more action point in each witness phase |
| `jury-reader` | The jury's meters stay visible at any difficulty, and every bloc starts 10 points more attentive |

Cases can gate scenes on `firm:mentor:<junior id>`. Everything is worked out
from the career (its firm seed, picks and mentor), so nothing else is saved.

## Your own firm

Stage 4: both paths found their own defence firm (`game/rules/practice.ts`,
`cases/career/firm.json` `practice`). The docket shows a "Your firm" card:

- **Clients.** Each slot offers two clients (Kelbo, 3 December 2026). The
  founder takes one; the firm takes the other.
- **Delegate.** The passed client goes to the best associate already on staff
  for its area (criminal, corporate or injury), or to a contract lawyer
  (skill 0.6) while the firm has none. The result is rolled once from the
  firm seed like a stage 3 colleague's, so it never changes, and cases can
  remember it the same way (`firm:colleague:<case id>:<outcome>`).
- **Conflict.** A file with `referredTo` can't go to the firm if it's passed,
  because acting on both files of the slot would be a conflict of interest
  (slot 8: the firm can't defend Cst. Reyes and cross-examine him for
  Darnell Penhallow). The choice card says so, the file goes to the outside
  counsel it names at the contract lawyer's odds, and its result doesn't
  count toward firm health.
- **Focus.** Before the first stage 4 file the founder chooses, once, what
  the firm is known for. Files in that area get one more prep day (the
  referral arrives early), the firm's associates add 0.1 to their chance on
  them, and the founder's wins in it add 2 more firm health. (The plan had
  the focus change which files arrive; with the 16 files written as fixed
  pairs, it shapes how the firm does with them instead.)
- **Hire.** After each of the founder's stage 4 verdicts, the next pair stays
  shut until the founder hires one of the four staff written in advance, or
  nobody. Everyone hired stays and helps on every file after:

| Who | Kind | What they bring |
| --- | --- | --- |
| Orla Ishikawa | Associate, criminal (0.85) | `second-chair` on the founder's files |
| Obi Abara | Associate, corporate and injury (0.85) | Takes those files you pass, and wins more of them |
| Zofia Brandao | Investigator | `prep-day` |
| Lucien Halasz | Paralegal | `jury-reader`: the jury's and the bench's leans stay visible |

  Perks add at most 2 prep days in all (a mentored junior, the investigator,
  the focus).
- **Firm health.** One number out of 100, starting at 40: each of the
  founder's stage 4 results (win +8, partial +3, loss −5), each delegated
  result (+4, +1, −3) and each hire (+2). At 65 the founder becomes a named
  partner, at 85 managing partner. No billing screen. Tuning in
  `TUNING.practice`.

Cases can gate scenes on `firm:focus:<area>` and `firm:staff:<id>` (staff
hired before the file's slot).

- **Name.** The founder can type a name for the firm on the "Your firm" card
  (up to 40 characters, one line) and change it any time. It heads the card
  and appears in the ending. Voiced lines never say it; they say "the firm".

## The ending

Stage 4 is the last stage, so it has no promotion and no second-chance
files: once its make-or-break is on the record, the career ends
(`game/rules/ending.ts`, scenes in `cases/career/endings.json`). There are
three endings, one for each title the firm reached:

- **Managing partner**, **Named partner** or **Founder**, from firm health
  at the end of stage 4.
- **Late promotions cap it.** One late promotion (stages 1 to 3) and the top
  ending is out of reach; two or more and the founder stays a founder. The
  ending says when firm health earned more than the cap allowed.
- **Slot 8 has the last word.** The client the founder took in the
  make-or-break (Darnell Penhallow or Cst. Reyes) speaks last, with a line
  for a win and one for anything else (a partial result or a hung jury is
  not a win).

Each ending is a paragraph about what became of the firm (with its name, if
it has one) and a scene with the player's old mentor (Celeste Amadi on the
defence path, Margot Vance on the Crown path). The record stays as it is,
and every case can still be replayed for practice.

## Bench mode (being built)

The player as judge (`game/rules/bench.ts`, plan `docs/BENCH.md`). Steps 1
to 6 of the plan are in the engine, with no screens yet:

- **A sitting.** Any case can be sat from the bench: every trial, and the
  five written appeals, where the player presides (below). AI counsel take both tables: the case's own
  opposing counsel, and in the player's usual chair a counsel with a seeded
  style (grinder, showman or technician) and a seeded preparation. Most
  sittings that chair follows the useful leads; the rest it follows them at
  random (`TUNING.bench.plannedPrep`), so some trials come in well prepared
  and some don't.
- **Motions.** Each side may bring one of the case's motions: one it has
  the basis for (90%), one it holds part of the basis for (50%), or one it
  has nothing for (15%). The judge grants or denies each. Granting one
  without its basis, or denying one with it, is an error against the side
  it hurt.
- **Objections.** The trial stops only when counsel object. The judge
  sustains or overrules (`{ type: 'rule', sustain, reason? }`). Overruling a proper
  objection, or sustaining one the question didn't deserve, is an error.
  From case difficulty 3 (`TUNING.bench.reasonsFrom`) the judge also gives
  the reason, from three that `rulingReasons(sustain)` offers in a seeded
  order: the right one for that call (the ground's stock reason; to
  overrule leading on cross, that counsel may lead on cross), one that
  misreads the law (`MISREAD` in `game/rules/stock.ts`: "it can be answered
  yes or no, so it's leading"), and one from another ground. The judge
  says the reason picked. A right call with the wrong reason still stands
  and is no ground of appeal, but takes 5% off the sitting's points
  (`TUNING.bench.wrongReason`). In easier cases the ground fills it in.
  The judge's random `errorRate` is off: the only errors are the player's.
  In front of the bench both tables object to improper questions at least
  80% of the time and to proper ones at least 12% of the time, and risk
  improper questions more readily (`TUNING.bench`), so there's something to
  sustain and something to overrule.
- **Bench-only questions.** Some cases carry improper questions marked
  `"bench": true` (`docs/CASE-FORMAT.md`). AI counsel may ask them in front
  of the player's bench. In a career trial only opposing counsel tries them,
  about one a trial, for the player to object to (`TUNING.tryOn`, by style);
  the player is never offered one.
  The judge is silent, like the player as counsel: rulings are text only
  (speaker `bench`).
- **Running the courtroom.** The trial also stops at moments the judge
  can step in (prompt `step-in`, action `{ type: 'step-in', choice }`):
  - **"Move on, Counsel."** Before every press, every question that would
    move the board 1 point or less, and, so a pause gives nothing away, 10%
    of other questions. Moving on is right for a question that moves
    nothing, and for pressing a sympathetic witness once the cross has
    already landed a point against them. The question is never asked and
    costs nothing. Cutting off anything else is an error against the side
    asking (on appeal the question is put back in).
  - **Recesses.** On the bench counsel ask, and the judge grants or
    refuses. A side gets one, for its own rattled witness; having had it,
    counsel ask for a second half the time. Refusing one the rules allow
    is an error against that side; granting a second is an error against
    the other.
  - **Warnings.** When a witness steps down after any improper question,
    the judge may warn either side or carry on. A side that has asked 2
    improper questions nobody objected to should be warned; once warned it
    asks no more. Warning a side that hasn't is an error against it.
  - **The fairness count.** Every step-in against a side (moving on,
    refusing a recess, a warning, a second recess for the other side) goes
    on its count. 5 or more against one side, and 3 more than against the
    other, is a ground of its own, "the judge stepped in so often that the
    trial was unfair", however right each one was: never only slight
    (`TUNING.bench.stepIn`, `TUNING.bench.fairness`). A missed step-in
    costs a point on the score but is no ground.
- **Judge alone: the findings.** In a judge-alone trial the issues board
  stays hidden and the trial stops at the end (prompt `findings`). The
  judge reads the **bench book** (`book()`): everything in evidence, in the
  order it came in, on a page for each issue it bears on, with the side it
  helps but no numbers. The judge then finds each issue proved or not
  (`find`), with one or two reasons each from the list `reasons(issue)`
  offers: the evidence on that issue, mixed with answers the judge struck
  and points counsel never proved (up to two), then "It was never really
  in dispute" (for proved) and the burden of proof (for not proved). The
  findings become the verdict. Errors, each against the side the finding
  hurt:
  - **An unreasonable finding:** more than 5 points from the bar on the
    wrong side (`TUNING.bench.findings.close`). A criminal acquittal is
    never unreasonable: the Crown can't appeal the weighing of the evidence.
  - **A reason that isn't evidence:** a struck answer, a point never proved,
    or "never in dispute" for an issue the case didn't open past the bar.
  On appeal a finding goes the other way only if the evidence can't bear it
  out (with any evidence errors undone). If that changes the result, the
  ground is decisive when the board sits 15 or more points from the bar,
  material when closer; a finding the evidence still supports makes a bad
  reason slight. A jury trial skips the findings: the judge charges the jury.
- **A jury: the charge.** In a criminal jury trial the trial stops after
  the closings (prompt `charge`). The judge builds the charge (`charge`),
  starting from the model charge (`modelCharge`: the burden, the elements
  and the lesser offence when there is one, what every jury hears)
  from the list `instructions()` offers in a seeded order
  (`game/rules/charge.ts`): the burden of proof, what the Crown must prove
  (each issue's question), the lesser offence (only when the case has one),
  what counsel say is not evidence, an earlier statement that differs from
  the testimony, the accused's right not to testify, the accused's
  evidence, and three that sound right but are wrong ("if it is likely,
  you may convict", "why the accused didn't explain", "which story you
  prefer"). The trial needs the burden and the elements always, the lesser
  offence when there is one, "not evidence" when counsel made a closing
  point the record didn't bear out, the earlier-statement limit when a
  witness was impeached, and the instruction on silence or on the
  accused's evidence, depending on whether the accused testified. In front
  of the bench each side overreaches in closing 35% of the time: it adds
  one point it can't support, which backfires as usual. Instructions the
  trial didn't need are harmless surplus. The jury heard the trial as
  always; the charge decides what each bloc makes of it, on a copy
  (`TUNING.bench.charge`):
  - no burden of proof: the bar drops 8; "if it is likely": 12 more;
  - no elements: every bloc leans 4 toward the Crown; no word on silence
    when the accused didn't testify: 3; "why didn't the accused explain": 5;
  - no instruction on the accused's evidence: the blocs lose 30% of what
    they took from it; "which story you prefer": 45%;
  - no earlier-statement limit: each impeachment counts again at half, as
    proof of what happened;
  - no "not evidence": a point counsel couldn't support sways the blocs
    instead of backfiring;
  - no lesser offence: a bloc that would have found it convicts when every
    issue is within 10 of the bar, and acquits otherwise.

  **The pre-charge conference.** Before the jury hears it, counsel see the
  draft (`conference`, held once; `precharge` in `game/rules/bench.ts`),
  as a judge confers with counsel before charging in a real trial. The
  side a missing instruction helps asks for it 60% of the time; the
  defence objects to a wrong one in the draft 85% of the time; and 35% of
  the time one side asks for something that suits it instead of the law
  (to take out an instruction the trial needs, or for the Crown to add
  "which story you prefer" or "why the accused didn't explain")
  (`TUNING.bench.precharge`). The judge then charges with whatever they
  decide. An error the side it hurt raised at the conference, and the
  judge let stand, is never only slight on appeal: the judge was told.

  A proper charge changes nothing. Each needed instruction left out, and
  each wrong one given, is an error against the side that would have done
  better with it put right (if neither, most gaps lean against the
  accused, "not evidence" against the side that didn't overreach, the
  earlier-statement limit against the side whose witness was impeached).
  On appeal the jury decides again with the error put right: decisive if
  the result changes, material if any bloc's vote moves toward the
  appellant, slight otherwise. A misdirection on reasonable doubt (no
  burden, or "if it is likely") is never only slight.
- **The appeal.** The losing side appeals on the judge's errors against it,
  strongest first. Each is weighed as in a career appeal: undo it (take the
  answer back out, or put the kept-out answer back in), decide again, and
  see if the result changes for the appellant. Several errors are also
  weighed together. The chance comes from the strongest (decisive 85%,
  material 35%, slight 10%). A hung jury is a mistrial: nothing to appeal.
  Three limits, as an appeal court applies them:
  - **The curative proviso.** An evidence error that moved an issue 5
    points or more is material only if, put right, that issue would sit
    within 10 points of the bar (`TUNING.bench.overwhelming`); further out
    the evidence was overwhelming and the error slight.
  - **Judge alone, the reasons show what mattered.** Evidence wrongly let
    in (an objection overruled, a motion denied) that no finding rests on
    made no real difference: slight. A jury gives no reasons, so with a
    jury it still counts, and evidence wrongly kept out counts either way.
  - **Worth appealing.** An error that changed nothing is no ground at
    all. On slight grounds alone the losing side files only 10% of the
    time (`TUNING.bench.appealSlight`); counsel advise against the rest.
    A trial below that comes up at the Court of Appeal is always filed.
- **The score.** The judgment stands (no appeal: full points), stands with
  a harmless error noted (60%) or is overturned (0), times difficulty as in
  the career. Plus rulings right out of rulings made, objections and
  motions apiece, judge alone the findings the board bears out and the
  reasons that rest on the evidence, with a jury the needed instructions
  given and the wrong ones given, and the moments to step in called right.
- **The bench career** (`game/rules/benchcareer.ts`). It opens once the
  lawyer's career is over, whatever its ending, and starts in Provincial
  Court: all 32 stage 1 and 2 cases from both paths, the two paths taking
  turns, ending on the Crown path's stage 2 make-or-break. Then the Court
  of King's Bench: every stage 3 and 4 trial (both files of each pair).
  Then the Court of Appeal: 15 appeals, two from other judges' trials
  before each of the five written appeals, the last written appeal its
  make-or-break; after it, the bench career is over. Promotion follows
  the career's rules with the bench's own bar: 70% of the points on offer
  (`TUNING.bench.promotionShare`; most judgments stand, so the lawyer's
  half would wave a judge who guesses through), and the court's last case
  upheld (standing, or upheld with a harmless error). Passed over, the
  judge sits that court's second-chance files (stages 1 and 2, or 3), then
  moves up late; never fired. A case counts the first time it's sat; later
  sittings are practice. The bench record keeps each judgment's standing
  and points, rulings right and the fairness count. It's saved in the
  career as `bench` (record, the sitting in progress, sittings started),
  tidied field by field like the rest of the save.
- **The Court of Appeal seat.** In a written appeal the player is the
  presiding justice and sits with the case's other two justices, who hear
  the hearing as before. When the presiding justice's turn to question
  counsel comes, the player puts the question or passes; a question put is
  answered and can move the grounds, a question passed never is. Questions
  aren't calls with a right answer, so they stay off the step-in score.
  At the end the player votes on each ground, accepting it or not, with a
  reason from the hearing for each (the bench book's points, plus the
  submissions counsel made out on that ground). Accepting any ground is a
  vote to allow. The player's vote is one of three: with the other two
  split, it decides; outvoted, it's the dissent, read out. Nobody reviews
  the Court of Appeal, so the vote itself is scored. The right result is
  allowing if the strongest ground reached the bar on the hearing, and
  dismissing if it didn't; a ground within a few points of the bar can go
  either way. The right result with every ground and reason sound stands;
  the right result with a slip on the way is a harmless error; the wrong
  result is overturned (no points).
- **Appeals from other judges** (`game/rules/review.ts`). Ten trials,
  spread evenly through both trial courts' dockets, come up on appeal. The
  engine plays the trial below from the bench with the case's own trial
  judge at their error rate, so they make real mistakes, and the side that
  lost appeals on the errors against it, as it would from the player's own
  judgment. Each docket slot calls for a kind of appeal (four decisive,
  four slight, two material), and the trial below is the first of up to 40
  seeds that gives one; the same seed always gives the same trial, so
  nothing needs saving before the vote. The player presides with two of
  Justices Holmgren, Kalsi and Ivanova, reads the record (each issue's
  proof against the bar) and the grounds (what undoing each error would
  change), and votes on each ground: could it have changed the result?
  Accepting any ground is a vote to allow. The two justices each allow with
  the appeal's usual chance. A decisive ground should be accepted, a slight
  one rejected, and a material one is a judgment call either way; the
  appeal as a whole is judged the same way, the errors taken together. The
  score is as for the written appeals: the right result with every ground
  right stands, a slip is harmless, the wrong result is overturned. A case
  counts the first time; later hearings are practice, each with a trial of
  its own.
- **Judge bots.** `node tools/bench.ts --runs 20` sits every case with four
  judges (right 100%, 95%, 75% and 50% of the time) and prints how their
  judgments fare and how many rulings each trial asks for.
