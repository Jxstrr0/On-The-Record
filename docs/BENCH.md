# Bench mode: the plan

The judge expansion (`docs/HANDOFF.md` section 5 and build stage 8). The
player presides over the cases that already exist: rules on objections and
motions, charges juries, decides judge-alone trials, and is scored on whether
those rulings survive appeal. It reuses every case, room and voice line.

Written 4 December 2026. Kelbo made the design choices the same day: a
judge's career from the bottom (section 3), rulings plus running the
courtroom (section 4), the issues board hidden in judge-alone trials, with a
bench book instead (section 6), and improper questions written for the bench
only, so the judge has enough to rule on (section 9).

---

## 1. What it is, in one paragraph

The career ends with the founder's last case. Bench mode is what comes after:
an appointment to the bench (the settled endgame, HANDOFF section 2:
"Managing partner, then a judgeship and a bench mode"). The player sits in
the judge's chair for cases they may have argued themselves, now with AI
counsel at both tables. The skill is no longer winning: it is being right.
Every ruling, every word of a jury charge and every finding can be appealed by
the side it hurt, and the Court of Appeal decides whether it stands.

## 2. The case loop from the bench

The lawyer's five phases become five for the judge. No investigation: judges
don't investigate.

1. **The file.** The charge or claim, the two counsel, the accused or the
   parties, and the difficulty. Read in chambers.
2. **Pretrial motions.** Each side may bring the motions the case already has
   (`motions`, with `party`). The player grants or denies each one. Counsel
   lay out what they rely on: the items of the motion's `requires` they
   actually hold are named ("the warrant and its dates", "the officer's
   notes"), and the ones they don't hold show as gaps ("no evidence about
   when the warrant was signed"). A motion with its basis should be granted;
   one without should be denied. A wrong call either way is an error.
3. **Trial.** Both counsel are AI (`game/rules/opponent.ts`, each with its own
   style). The trial plays as it does now, with one change: when counsel
   object, the trial waits for the player's ruling.
   - **Sustain or overrule.** The question, the ground, and the player's
     call. The engine already knows the right answer for every question in
     every case (`objection` on testimony and cross lines, and leading being
     allowed on cross), so nothing needs writing.
   - Overruling a good objection lets in evidence that shouldn't be there.
     Sustaining a bad one keeps out evidence that should be. Both are errors,
     and each is weighed by how much that answer moved the board.
   - The judge's one-line reason (`REASON` in `game/rules/stock.ts`) becomes
     the player's: after ruling, they pick the reason (or it's filled in from
     the ground at easier difficulties). A right ruling with the wrong reason
     still stands, but costs a little on the score.
   - **Running the courtroom.** See section 4.
4. **The charge or the verdict.**
   - **A jury trial:** the player charges the jury (section 5). The jury then
     decides exactly as it does now, but with the charge the player gave.
   - **A judge-alone trial:** the player decides each issue, proved or not,
     and gives reasons (section 6).
5. **The appeal.** The losing side looks at the record and appeals on the
   player's errors (section 7). The result is the case's score.

### Who sits at the two tables

Each case already names its opposing counsel. The other chair, the one the
player used to sit in, goes to a recurring lawyer from the other path: the
Crown path's cases are full of defence rivals, and the defence path's cases
are full of Crown rivals, so the cast already exists. Their prep is built
the way the balance bots build one, from the case's own leads, seeded per
sitting: some days the defence comes in well prepared, some days not, and
the player has to judge the trial in front of them, not the best possible
one.

The lines that chair says were written for the player, who is silent. To
start, they play as subtitles only, exactly as the player's lines do today.
Voicing them would be a separate quote and a separate yes from Kelbo
(section 10).

## 3. The bench career

**A judge's career, from the bottom** (Kelbo, 4 December 2026).

| Court | Cases | The judge does |
| --- | --- | --- |
| Provincial Court | The stage 1 and 2 cases from both paths (32 criminal and 4 civil, all judge alone) | Motions, objections, verdicts with reasons |
| Court of King's Bench | The stage 3 and 4 trials (33 jury, 20 judge alone) | All of that, plus jury charges |
| Court of Appeal | The 5 written appeals, plus appeals from other judges (below) | One of three justices: questions from the bench, a vote, reasons, a dissent if it comes to that |

- Promotion to the next court comes from a record that holds up on appeal,
  using the same promotion rules as the career (`game/rules/promotion.ts`):
  70% of the points on offer (raised from the career’s half in 0.99.8.0,
  section 14), and the last case of the court upheld.
- Once a court is reached, every case in it can be sat again for practice,
  as career cases can.
- **Appeals from other judges.** The Court of Appeal tier has only 5 written
  appeals, so it also hears appeals from trials judged by the recurring trial
  judges: the engine plays any trial case with an AI judge (their own
  `errorRate`, so they make real mistakes), the losing side appeals, and the
  player sits on the panel. The appeal engine already knows which errors were
  decisive, so the "right" answer exists for all 94 cases without new writing.

Every finished career starts in Provincial Court, whatever its ending. Not
chosen: the ending setting the starting court, or an open docket with no
ladder.

## 4. Running the courtroom

**Rulings, charge and verdict, plus running the courtroom** (Kelbo, 4
December 2026).

Real judges don't just answer objections. With this option the player can
also step in during the trial:

| Step in | When it's right | When it's wrong |
| --- | --- | --- |
| "Move on, Counsel" | A press on a sympathetic witness that has already landed, or a question that moves nothing (it saves the court's time and the witness) | Cutting off a line that was going somewhere |
| Grant or refuse a recess | A rattled witness, once per side | Refusing one the rules allow, or granting a second |
| Warn counsel | A side that keeps asking improper questions nobody objects to | Warning a side that hasn't |

Every step-in goes on a **fairness count** for each side. Too many against
one side, or any against a side that did nothing wrong, gives the other side
a ground of appeal ("the judge's interventions made the trial unfair"), the
same way a real appeal court looks at a trial judge who entered the arena.
So the skill is balance: step in when it's needed, stay out when it isn't.

Not chosen: rulings, motions, the jury charge and judge-alone verdicts only.

## 5. Charging the jury

In a jury trial, the judge's charge is where most real appeals are won. The
charge is built from the trial record, so no case needs new writing.

After the closings, the player assembles the charge from a short list of
instructions, ticking the ones this trial needs and leaving out the ones it
doesn't:

| Instruction | Needed when |
| --- | --- |
| The burden is on the Crown; proof beyond a reasonable doubt; the accused is presumed innocent | Always |
| What the Crown must prove: one paragraph per issue, from each issue's `question` | Always |
| The lesser offence is open to you | The case has a `lesser` |
| What counsel say is not evidence | A closing point was made that the record doesn't support |
| A prior inconsistent statement goes to whether you believe the witness, not to what happened | An impeachment was used |
| You may not hold the accused's silence against them | The accused did not testify |
| If you believe the accused's account, or it leaves you unsure, you must acquit | The accused testified |

And a few that sound right but are wrong, as the appeal screen has today:
"if you think it likely he did it, you may convict", "you may ask yourselves
why the accused didn't explain himself", "you must decide which story you
prefer".

The charge **changes the verdict**, not just the score:

- Missing the lesser offence takes that vote away: each bloc is left with
  guilty or not guilty, and some juries hang or convict that wouldn't have.
- Missing "what counsel say is not evidence" lets a closing point that
  wasn't on the record sway the blocs instead of backfiring.
- Missing the instruction on the accused's account makes the blocs weigh it
  as one story against the Crown's, so it counts for less.
- Missing the silence instruction, or giving the wrong one, leans every bloc
  toward the Crown.
- A wrong standard of proof lowers the blocs' bar.

Then the appeal asks its usual question (section 7): with the right charge,
would the verdict have been different? The numbers live in
`TUNING.bench.charge`.

## 6. Judge-alone verdicts and reasons

In a judge-alone trial, the player is the verdict. They decide each issue
(criminal: proved beyond a reasonable doubt or not; civil: on the balance of
probabilities), then give reasons: for each finding, the one or two things on
the record they rely on.

- A finding the evidence can't support (a conviction on an issue the board
  holds well below the bar, or a civil finding the other way by a wide
  margin) is an **unreasonable verdict**, a ground of appeal.
- A close call (within a few points of the bar) stands either way: that's the
  trial judge's job, and the appeal court leaves it alone.
- A reason that relies on something that isn't evidence (a question the
  player struck, or counsel's argument that never got on the record) is an
  error of law, even if the finding is right. The reasons list offers both,
  mixed in with the real evidence.
- Following real appeal law (simplified, as the rest of the game is), the
  Crown can't appeal an acquittal just because it thinks the judge weighed
  the evidence wrongly. It needs an error of law: a bad ruling, a bad reason.
  So acquittals are safer than convictions, as they are in court.

**The issues board** (Kelbo, 4 December 2026): hidden while the judge
hears the case. Instead, a **bench book** lists what each witness said and
each exhibit, grouped by issue, with which side it helps, but no numbers.
The board appears with the appeal, so the player sees how close they were.
Not chosen: the board shown up to difficulty 3 and hidden from 4, or always
shown.

## 7. The appeal and the score

The appeal engine (`game/rules/appeal.ts`) already answers the one question
that matters: without the error, would the result have been different? Bench
mode adds the judge's own errors to the kinds it weighs:

| Error | Weighed by |
| --- | --- |
| A good objection overruled | Taking that answer's effects back out (as today) |
| A bad objection sustained | Putting the struck answer's effects back in |
| A motion granted without a basis, or denied with one | Putting back, or taking out, the evidence it touched: what it kept out, what it let in, and where it moved the meters |
| A missing or wrong instruction in the charge | Running the jury's vote again with the right charge |
| An unreasonable finding (judge alone) | How far the finding sits from the board |
| A reason that relies on something that isn't evidence | Whether the finding still stands without it |
| Unfair interventions | How lopsided the fairness count is |

The side the errors hurt appeals on its strongest grounds (the AI appeals the
way the player does today, padding counts against it too), and the panel
decides with the same chances: decisive 85%, material 35%, slight 10%. The
roll comes from the case seed, so a sitting replays exactly.

**The score for a case:**

| Result | Points (times difficulty, as in the career) |
| --- | --- |
| No appeal, or the appeal dismissed with no error found | 100% |
| Upheld, but the panel notes a harmless error | 60% |
| Overturned (a new trial or a substituted verdict) | 0 |

Plus two numbers on the bench record: rulings right (out of all rulings) and
the fairness count. The verdict page shows every ruling
with the right call and the judge's reason, like the "What you missed" page
does for lawyers.

## 8. Rooms, cameras and people

- **The bench view.** A new fixed camera in each courtroom from the judge's
  chair: both counsel tables, the witness box, and the jury box in King's
  Bench. Rulings and the charge play from there. The other cameras stay.
- **The player in robes.** The judge in wide shots is the player's own look,
  in the robes already built for each court.
- **Chambers.** The home screen for Bench mode: a judge's chambers in the
  Carrow courthouse, built from an existing room shell with new dressing (as
  the Crown offices reuse the defence rooms). Three versions, one per court,
  each a step up. The record wall becomes a shelf of bound judgments.
- **Colleagues.** The recurring judges and the four Court of Appeal justices
  are already cast and built; they become the player's colleagues and appear
  in chambers scenes and on panels.

## 9. Writing

New writing is small, because the cases already exist:

- The appointment scene (after the ending, a few lines from the player's old
  mentor and the Chief Judge who swears them in).
- One scene per court for each promotion, and one for a judgment overturned.
- A short line from the appeal court for each kind of error, in the voice of
  the existing justices (text first).
- The charge's instruction wordings and the reasons list (stock text, shared
  by every case).
- Who takes the empty chair in each case: a small table in
  `cases/career/bench.json`, checked by the validator.
- **Bench-only questions** (Kelbo's choice, 4 December 2026): about four
  improper questions per case, roughly two for each side, that only AI
  counsel ask and only in front of the player's bench (`"bench": true`,
  rules in `docs/CASE-FORMAT.md`). Since 1.10.0.0 opposing counsel tries them
  in career trials too, for the player to object to. Text only, no voice. Written one stage at a time,
  with a balance check before the next stage.

## 10. Voice and money

Nothing in this plan needs new ElevenLabs credit to be playable. The player
is silent as a judge, as they are as a lawyer, and every stock ruling line
is text today.

Two things could be voiced later, each only after a script sheet, a quote
and Kelbo's yes:

- The chair the player used to sit in, at key moments only (the voice plan's
  rule), in the recurring lawyer's existing voice.
- The new scenes in section 9.

## 11. Engine changes

All in `game/rules/` (pure, seeded, tested):

- `game/rules/bench.ts`: a bench sitting. Builds both counsel's prep, runs the
  `Trial` with both sides on AI, and stops for the player at each ruling.
- `Trial` gains a judge-is-player mode: an objection raises the prompt
  `ruling` with the actions `{ type: 'rule', sustain }`; motions are ruled
  before the trial opens. The judge's `errorRate` is off: the only errors are
  the player's.
- New `TrialError` kinds for the judge's errors (section 7), weighed by
  `appeal.ts`.
- `game/rules/charge.ts`: builds the instruction list from the record and
  applies a charge to the jury's vote.
- Judge-alone findings and reasons, and the reasonableness check.
- The bench career: courts, promotion, the record, the score. Saved as a
  `bench` field in the career (a line in `tidyCareer`, a test in
  `tests/save-safety.test.ts`).
- **Judge bots** for balance: a careful judge, an average one and a random
  one, run over every case. Targets to tune toward: a careful judge upheld
  about 9 times in 10, a random one about 3 in 10.

## 12. Build order

Each step is its own pull request, merged on green:

1. The engine: the player rules on objections and motions; errors; the
   appeal of a judge; judge bots and tests. **Done (0.90.0.0)**, in the
   engine only (screens are step 7). What it found: the cases were written
   for lawyers and hold under one improper question each, so a judge rules
   on about 1.6 objections a trial (`node tools/bench.ts`). Kelbo chose to
   write bench-only questions (section 9).
   - **Bench-only questions, stage 1: done (0.90.2.0).** 48 questions in 13 stage 1
     cases (the 14th already had plenty). In front of a new judge both tables also object to an improper
     question at least 80% of the time, to a proper one 12% of the time, and
     risk improper questions more readily (`TUNING.bench`). Stage 1 now
     gives 2.8 to 4.8 rulings a trial (about 4.2 on average), and about half
     of them should be sustained, so a judge can't win by always saying the
     same thing.
   - **Stage 2: done (0.90.3.0).** 80 questions in 21 of the 22 stage 2
     cases (Swallow already had plenty). About 3.9 rulings a trial, 46%
     of them to be sustained. A lesson for the later stages: counsel with
     only a few action points spend them on their strongest proper
     questions, so a bench-only question works best on cross, where the
     asking side's other choices are weak.
   - **Stage 3: done (0.90.6.0).** 158 questions across all 42 stage 3
     cases and both shared files. About 4.4 rulings a trial, 48% of them
     to be sustained. Where one side is comfortably ahead it hardly
     crosses at all, so in those cases (the fuel tank file) the questions
     go in that side's own direct instead.
   - **Stage 4: done (0.90.7.0).** 35 questions in 9 of the 10 stage 4
     trials (the antifreeze case already had plenty). About 4.0 rulings
     a trial, 46% of them to be sustained. The Court of Appeal hearings
     and the panel case aren't sat from the bench yet, so they have none.
     Every trial in the game now has bench-only questions.
2. Judge-alone verdicts with reasons, and the bench book. **Done
   (0.92.0.0)**, in the engine (`find`, `book()` and `reasons()` in
   `game/rules/bench.ts`; the rules in `docs/TRIAL-RULES.md`, "Bench mode").
   One addition to section 6: besides the burden of proof (for a finding of
   not proved), the reasons list offers "It was never really in dispute"
   (for proved), sound only when the case opened with that issue past the
   bar, so a finding on an issue no witness spoke to still has an honest
   reason. With the judge bots, a careful judge's judge-alone judgments
   stand 89% of the time and a random judge's 20%; each issue offers about
   10 reasons, about 2 of them not evidence.
3. The jury charge. **Done (0.93.0.0)**, in the engine (`charge` and
   `instructions()` in `game/rules/bench.ts`, the instructions and what
   each gap does in `game/rules/charge.ts`; the rules in
   `docs/TRIAL-RULES.md`, "Bench mode"). Two additions to section 5: in
   front of the bench each side sometimes overreaches in closing (35%), so
   "what counsel say is not evidence" is needed in about a third of
   trials; and a misdirection on reasonable doubt is never only a slight
   ground. With the judge bots, a careful judge's jury verdicts stand 75%
   of the time and a random judge's 11%; across every trial a careful
   judge now stands 84% (it was 91%), a random one 17%. The charge adds
   about eight more calls to a jury trial, and a bot that gets each right
   95% of the time slips somewhere in 28% of charges. That is below the 9
   in 10 target for a careful judge; worth checking with real players once
   the charge screen exists (step 7), when the target can be met by the
   screen (say, the model charge as a starting point) or by the numbers.
4. Running the courtroom and the fairness count. **Done (0.94.0.0)**, in
   the engine (the `step-in` prompt in `game/rules/trial.ts`, the errors
   and the fairness count in `game/rules/bench.ts`; the rules in
   `docs/TRIAL-RULES.md`, "Bench mode"). What it found: AI counsel almost
   never waste a question or badger a sympathetic witness on their own, so
   the trial pauses on every press and on a few ordinary questions too,
   and the skill is mostly knowing when to stay out. About 3.8 moments a
   trial: 0.6 where moving on is right, 2.2 where it isn't, 0.7 chances to
   warn counsel, 0.2 recesses. The fairness count is set so a judge who is
   always right never trips it (5 step-ins against one side, 3 more than
   the other); a random judge trips it about 1 trial in 100. Across every
   trial a careful judge now stands 82% of the time and a random one 10%,
   further under the targets (9 and 3 in 10); worth tuning with real
   players once the screens exist.
5. The bench career: courts, promotion, saves, the appointment after the
   ending. **Done (0.95.0.0)**, in the engine (`game/rules/benchcareer.ts`,
   saved as `bench` in the career and tidied in `tidyCareer`; the rules in
   `docs/TRIAL-RULES.md`, "Bench mode"). Provincial Court is the 32 stage 1
   and 2 cases, the two paths taking turns; King's Bench is the 51 stage 3
   and 4 trials; second-chance files are the same ones the career uses. The
   appointment scene itself is writing (step 9); the engine only says when
   the bench opens. With the judge bots, ten careers each: a careful judge
   leaves Provincial Court on time 10 times in 10 and King's Bench 9; an
   average judge 8 and 3; a random judge 2 and none, and moves up late.
6. The Court of Appeal seat: the written appeals and appeals from other
   judges. **Part one done (0.96.0.0)**: the player presides over the five
   written appeals, the Court of Appeal's docket in the bench career (the
   rules in `docs/TRIAL-RULES.md`, "Bench mode"). The player puts or passes
   the presiding justice's questions and votes on each ground with a
   reason; the vote is one of three, and an outvoted player dissents. With
   the judge bots: a careful judge votes for the right result 96% of the
   time and is outvoted 4%; a random one is right 54% (some appeals are
   close enough that either result is sound) and outvoted 48%. **Part two
   done (0.97.0.0)**: appeals from other judges (`game/rules/review.ts`).
   Ten trials, spread through both trial courts, are played below by their
   own trial judge at their error rate; the side that lost appeals; the
   player votes on each ground with two of the other justices. Two come
   before each written appeal, so the Court of Appeal sits 15. Each slot
   calls for a decisive, slight or material appeal, and 92% of hearings
   give the kind called for. With the judge bots: a careful judge votes for
   the right result 95% of the time, an average one 79%, a random one 64%
   (the two material appeals are sound either way).
7. Screens on the menus-over-3D layout (`docs/MENUS.md`): chambers, the bench
   trial, the ruling buttons, the charge builder, the verdict with reasons,
   the appeal result. **First pass done (0.98.0.0)**: "The bench" on the home
   menu once the career is over opens chambers (`game/ui/chambers.ts`); a
   sitting plays in `game/ui/bench-screen.ts` (motions, the trial in the
   courtroom with the rulings and step-ins, findings, charge or vote, the
   result) and appeals from other judges in `game/ui/review-screen.ts`. The
   sitting in progress saves after every call. Every call's buttons look
   the same, so the screen never hints at the right one. The chair's
   counsel wears the other look. **Finished (0.99.8.0)**: the reason
   picked after each ruling (section 3) and the careful judge tuned to
   about 9 in 10 (below).
8. 3D: the bench camera in each courtroom, the player in robes, chambers.
   **Part one done (0.99.0.0)**: the player's own look takes the judge's
   seat (robed where the court is), and three cameras from the chair
   (`chair` over the counsel tables, `chair_witness` turned to the witness
   box, `chair_jury` in King's Bench) carry the bench's lines, every call
   and the decision. One camera can't take in both tables, the witness box
   and the jury from where a judge sits (the box and the jury are each
   about 60 degrees off to the side), so the view turns the way a judge's
   head would. **Part two done (0.99.5.0)**: chambers, the room, in three
   versions (`art/office/chambers.py`), with a bound volume on the shelves
   for each judgment.
9. Writing pass: the scenes in section 9, read for legal sense and
   continuity. **Done (0.99.10.0)**: see section 15.

## 13. Left out, on purpose (ask later)

- **Sentencing.** Real sentencing is a body of law of its own, and the game
  has stayed clear of real-world law. A conviction ends the case, as it does
  for lawyers today. It could come later as its own step if Kelbo wants it.
- **Writing cases for judges.** Bench mode reuses the 94 cases; none are
  written only for it.

## 14. Finishing touches (0.99.8.0)

Kelbo's call (4 December 2026): finish Bench mode before the writing pass.

- **The reason for each ruling** (section 3). From case difficulty 3 the
  ruling takes two taps: Sustained or Overruled, then the reason, from
  three: the right one for that call, one that misreads the law, and one
  that belongs to another ground (`rulingReasons` in
  `game/rules/trial.ts`, the misreadings in `MISREAD`,
  `game/rules/stock.ts`). The judge says the reason picked, so the
  courtroom hears it. A right call for the wrong reason still stands but
  takes 5% off the points each (`TUNING.bench.wrongReason`); the result
  page shows each reason and the right one. In difficulty 1 and 2 cases
  (most of stage 1) the ground fills the reason in, as before. A player's
  own wrong overrule is no longer "noted for the record", which gave it
  away.
- **Tuning toward 9 in 10.** The balance tool had been sitting every case
  on the same few seeds, so each appeal's roll was shared by every case;
  with the game's own seeds (one per case) a careful judge stood 74% of
  the time, not 82%. Four changes, each from how an appeal court or a
  judge really works, brought it to 88% and a random judge to 32% (its 3
  in 10 target), over 20 sittings of every case:
  1. The model charge: the charge screen starts with what every jury
     hears ticked (the burden, the elements, the lesser offence when
     there is one), as a judge starts from the model jury instructions.
     The skill is the rest: what this trial needs, and nothing that
     misstates the law.
  2. The curative proviso: an evidence error is material only if, put
     right, the issue would sit within 10 points of the bar.
  3. Judge alone, evidence wrongly let in that no finding rests on made
     no real difference (a jury gives no reasons, so there it still
     counts).
  4. An error that changed nothing is no ground, and on slight grounds
     alone the losing side appeals 1 time in 10.

  With judgments standing more often, the lawyer's promotion bar (half
  the points on offer) let a judge who guesses every call move up out of
  Provincial Court on time 6 careers in 10. The bench now has its own
  bar, 70% (`TUNING.bench.promotionShare`): over ten careers each, a
  careful judge still moves up out of Provincial Court at the review
  every time (and out of King's Bench 9 times in 10, as before), an
  average one 5 times in 10, a random one never.

  An appeal from other judges whose errors only add up together is now
  scored at the strength of the whole (a vote to allow on any of its
  grounds is sound when together they're decisive), and the result page
  says so. Most of what's left for a careful judge are material errors
  near the bar, which an appeal court would rightly hear; worth checking
  with real players.

## 15. The writing pass and the pre-charge conference (0.99.10.0)

Kelbo's call (5 December 2026): finish Bench mode with the writing pass
(step 9) and tune a careful judge to about 9 in 10.

- **The scenes** (section 9), in `cases/career/bench-scenes.json`, text
  only, each played once as a scene over chambers before the docket
  (`benchMoments` in `game/rules/benchcareer.ts`, saved as `bench.seen`):
  - the appointment: the old mentor (Celeste Amadi on the defence path,
    Margot Vance on the Crown's), then **Chief Judge Claudette Pellerin** of the
    Provincial Court swears the judge in (new; `docs/bible/CAST.md`);
  - each court's review, promoted, passed over, late or cleared:
    Pellerin, then Justice Venn welcoming the judge to King's Bench; Venn,
    then Chief Justice Strathearn welcoming them to the Court of Appeal;
  - the end of the term: Strathearn;
  - a judgment overturned: a word on the result page from the judge's own
    court (Pellerin, Venn, or Strathearn for a vote the hearing didn't
    bear out);
  - a line from the Court of Appeal on the lead ground, one for each kind
    of error, from the justice who writes for the court on it: Ivanova on
    evidence rulings and motions, Holmgren on the charge, Kalsi on running
    the courtroom, Strathearn on findings and reasons.
- **Who takes the empty chair** (section 9): no table needed. Since
  0.99.2.0 the player's old chair is an unnamed counsel for that side with
  its own voice (`bench.crown` and `bench.defence`, docs/VOICE.md), in one
  of the three styles; the file now calls them "counsel in your old chair".
- **Read for legal sense and continuity.** Fixed on the read: the ruling
  reason for relevance spoke as if the judge decides (in a jury trial the
  jury does); the elements instruction now says "proved beyond a
  reasonable doubt" rather than "be sure"; a cut-off ground no longer reads
  "cut off The plaintiff's counsel"; the result page no longer says an
  unappealed error was "none against the side that lost" when it was
  against them but too slight to appeal; an appeal from another judge
  names the party appealing, not its counsel; chambers no longer says
  every King's Bench trial has a jury (35 of 59 do).
- **The pre-charge conference.** A careful judge's misses were mostly in
  the charge (a wrong instruction ticked among eight to ten) and in
  cutting counsel off. Real judges hold a pre-charge conference: counsel
  see the draft and say what they'd change before the jury hears it, and
  an appeal court weighs whether counsel raised it. So the charge screen
  now has a step in the middle: "Hear counsel on the draft" (rules in
  `docs/TRIAL-RULES.md`, "A jury: the charge"). Counsel argue for their
  own side and aren't always right, so the judge still decides. Over 40
  sittings of every case: a careful judge stands 90% (was 88%), jury
  trials 92% (was 87%), charges without a slip 91% (was 75%); a random
  judge 36%, an average one 58%. The bench career is unchanged: a careful
  judge leaves Provincial Court on time 9 careers in 10 and King's Bench
  10, a random one never.
- Considered and left out: letting counsel answer "Move on, Counsel"
  before the judge's last word. It's real courtroom practice and would
  lift a careful judge further (cut-offs are now its biggest miss), but
  it lifts a random judge too, and 90% is the target.

## 16. Screens polish (1.19.1.0)

No rule or score changed. What the screens do now:

- **Chambers.** A court's tab shows its points as a bar with the promotion
  mark, the next four cases with their charges ("Show all" for the rest), then
  the judgments given, newest first. "Watch it again" replays a court review,
  the end of the term and (Record tab) the appointment. A replay saves nothing.
- **The judgment page.** The appeal first, then "Your sitting" (the numbers in
  one list), the board as bars against their marks, and every ruling with
  Right or Wrong in words and a mark. The same ground twice reads once with
  "(twice)". Three votes sit side by side (`votesView`, `chambers.ts`), on the
  Court of Appeal's own pages too.
- **The pre-charge conference.** Each thing counsel ask for can be put in or
  taken out right there.
- **Wording.** A question's topic is a title, not a phrase, so it is always
  quoted (`quoted`, `game/rules/appeal.ts`) and never lower-cased into a
  sentence. An exhibit's name mid-sentence goes through `midSentence`.
