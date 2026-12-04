# Stage 4 case bible (draft)

The plan for career stage 4, where both paths meet: the player's own defence
firm, King's Bench major trials and the Court of Appeal. **Draft, written 3
December 2026.** Sections marked *Open* wait on Kelbo. Everything else
follows `docs/HANDOFF.md` sections 2 and 5, and the same rules as stage 3
(`docs/bible/STAGE3.md`).

## What changes in stage 4

| | Stage 3 | Stage 4 |
| --- | --- | --- |
| Role | Partner / Senior Crown | **Founder**, then named partner, then managing partner. Both paths now run their own defence firm. The Crown-path player's old colleagues (Crake, Duquette, Achterberg) are now across the aisle |
| Court | King's Bench, judge or jury | King's Bench major trials (jury), then the **Court of Appeal** (three judges, no witnesses, no jury) |
| Files | Two per slot, take one | **8 slots of two clients** (Kelbo, 3 December 2026): 16 written, 8 played. Choosing a client is the founder's real job; the client passed goes to an associate |
| Writing | 20 per path | 16 **shared** files: written once and played from the defence chair on both paths. Recall scenes differ by path, because a Crown-path player relied on Hask for three stages and a defence-path player fought him |
| Firm | Pick a file, mentor a junior | The full firm phase, one to two minutes after each verdict (below) |
| Difficulty | 3 to 5 | 5 throughout. Slot 8 is the career's make-or-break |
| Office | Corner office | The firm's top-floor suite (3D thread) |

## The firm phase (built, 0.68.0.0)

As built: `game/rules/practice.ts`, the "Your firm" card on the docket, rules in `docs/TRIAL-RULES.md` "Your own firm". Staff: Orla Ishikawa (criminal associate, second chair), Obi Abara (corporate and injury associate), Zofia Brandao (investigator, ex-Carrow Police Major Crimes, a prep day), Lucien Halasz (paralegal, ex-court reporter, reads the room). One change from the plan below: the focus can't change which files arrive, since all 16 are written as fixed pairs, so it gives files in its area a prep day more, helps the associates on them and makes wins in it worth more firm health. Case files can tag their `area` (corporate files must; criminal and civil default to criminal and injury).

The plan, from `docs/HANDOFF.md` section 5. After each verdict, the player gets one short screen with four choices. It is never a billing screen.

- **Hire.** A small staff, each written in advance, voiced and with a perk: two associates, an investigator, a paralegal. Proposal: you can hire one person after each slot, and everyone who has been hired stays.
- **Delegate.** The file the player passes in a slot goes to an associate. Their result comes from the career seed and their skill, as Duquette's and Ruiz's did in stage 3, and it feeds into firm reputation.
- **Clients.** Each slot's pair of files arrives as two retainers. Taking one is the slot choice.
- **Focus.** Criminal, corporate or injury. This changes which earned files arrive in slots 5 to 7.
- **Firm health.** One number: the player's record plus the associates' records. Reaching certain levels promotes the player from founder to named partner, and from named partner to managing partner.

## The Court of Appeal (built, 0.66.0.0)

A new hearing type for slots 6 to 8, built on the trial engine (`game/rules/panel.ts`; rules in `docs/TRIAL-RULES.md`, "The Court of Appeal"; format in `docs/CASE-FORMAT.md`). This time the player argues the appeal.

- **No witnesses.** The record is fixed. The player builds grounds from the trial transcript and argues them in front of a three-judge panel.
- **The panel asks questions.** Each judge has a concern, so the player has to answer it, not just recite their argument.
- **Fresh evidence.** One exception allows witnesses: a fresh-evidence application, the one way to bring new facts on an appeal. That fits the story thread below.
- **The decision.** The panel can rule 3 to 0, 2 to 1 (a dissent the player can read), or 1 to 2.

## Court of Appeal cast

Four justices sit in rotating panels of three. The Chief Justice presides
whenever she sits. Each one cares about something different, which is what
the bench card shows the player (`panel.justices[].listens`).

| Justice | Cares about | In court |
| --- | --- | --- |
| **Chief Justice Margaret Strathearn** | Whether the error changed the result | Courteous, brisk, asks the last question and the hardest. Presides in slots 6 and 8 |
| **Justice Anders Holmgren** | The jury charge, word for word | A former trial judge. Reads the transcript aloud back to counsel |
| **Justice Ravi Kalsi** | Science and experts | A former Legal Aid lawyer. Kind to appellants, merciless to junk evidence |
| **Justice Irina Ivanova** | Finality and the trial judge's view | A former Crown. Defers to juries unless shown why not; the likeliest dissent |

## Slots

All sixteen are shared files, written once and played from the defence
chair on both paths (`path: "shared"`). Recall scenes tell the paths apart
with `past:` ids (a defence-path player has fought these Crowns; a Crown-path
player sat beside them). Difficulty 5 throughout. Prosecutors: Crake,
Duquette, Achterberg. Civil opponents: Marr, Strand. Working titles and
names, checked when each case is written. Written so far: slot 1 (0.69.0.0), slot 2 (0.70.0.0), slot 3 (0.71.0.0), slot 4 (0.72.0.0), slot 5 (0.73.0.0), slot 6 (0.74.0.0), slot 7 (0.75.0.0), slot 8 (0.76.0.0). All 16 written.

| Slot | Court | File A | File B |
| --- | --- | --- | --- |
| 1 | King's Bench | `s4-01a-the-antifreeze` *R. v. Arneson*: first-degree murder; a man dies of ethylene glycol poisoning and his wife is charged. The toxicologist, the timeline of his symptoms, and the life insurance (Fairweather, Crake; jury) | `s4-01b-the-waiting-room` *Sabourin v. Westbank General*: civil, medical negligence; a woman sent home from emergency with "anxiety" has a stroke the next morning. The player sues the hospital and the doctor (Rao, Marr; judge) |
| 2 | King's Bench | `s4-02a-the-lining` *R. v. Quillan*: importing cocaine; four kilos in the lining of a suitcase at Carrow International, and a courier who says it wasn't her bag (Venn, Duquette; jury) | `s4-02b-the-terminal` *Lockhart v. Prairie Gate Grain*: civil, wrongful dismissal; a grain terminal's safety manager is fired a week after reporting dust levels. Corporate work (Fairweather, Strand; judge) |
| 3 | King's Bench | `s4-03a-the-takeover` *R. v. Castellane*: insider trading; a mining executive's brother-in-law buys shares four days before a takeover. Phone records, a lake cabin weekend, and what was said on the dock (Rao, Achterberg; jury) | `s4-03b-the-heater` *Roebuck v. Hearthline Appliances*: civil, product liability; a space heater fire burns a seven-year-old. Did the tip-over switch fail, or was it under a blanket? (Venn, Marr; judge) |
| 4 | King's Bench | `s4-04a-the-fever` *R. v. Ellwood*: manslaughter by failing to provide the necessaries of life; a mother kept her feverish toddler home on a doctor's "ear infection" and her mother-in-law's remedies, and he died of meningitis (Fairweather, Duquette; jury) | `s4-04b-the-brothers` *Aucoin v. Aucoin*: civil, shareholder oppression; two brothers' trucking company, and the one who froze the other out after their father died. Corporate work (Rao, Strand; judge) |
| 5 | King's Bench | `s4-05a-no-body` *R. v. Gunnarson*: first-degree murder with no body; a woman vanishes after a fight about money, her husband's truck was cleaned the next morning, and her phone last pinged on the tower over the landfill road, which also covers the truck stop where the overnight coach stops (Venn, Crake; jury) | `s4-05b-the-midway` *Kittredge v. Prairie Fair Rides*: civil, negligence; a fairground ride's arm fails at the Carrow Summer Fair and six riders are hurt, tried together with a 16-year-old runner's claim as the lead case. The operator, the inspector and the maintenance log (Fairweather, Marr; judge) |
| 6 | Court of Appeal | `s4-06a-the-charge` *R. v. Fontenot* (appeal): a roofer convicted of second-degree murder after a fight at the Railhead tavern (a pool cue, one punch, a fall against a steel table, two kicks). Three grounds: the charge asked whether he could form the intent, not whether he did, and repeated the error when the jury asked (manslaughter substituted, a partial result); self-defence kept from the jury although the pathologist couldn't say whether the fall or the kicks killed (new trial); the trial Crown's uncorrected comment on his silence (new trial). No fresh evidence (Strathearn, Holmgren, Ivanova; Achterberg for the Crown) | `s4-06b-the-acquittal` *R. v. Mireault* (Crown appeal): the player defends the acquittals of a grain farmer near Greyhorn on attempted murder and pointing a firearm, in a fence-line feud. Three Crown grounds: the confession kept out after "plenty of time for that" (new trial); the firearms examiner's "to the exclusion of all other firearms" kept out (new trial); the wrong test on the pointing count (a new trial on that count only, a partial result). The player is the respondent and must hold all three (Strathearn, Kalsi, Ivanova; Duquette for the Crown) |
| 7 | Court of Appeal | `s4-07a-the-pour-pattern` *R. v. Gaudry* (appeal, fresh evidence): Armand Gaudry's hardware and feed store in Pellam burned on an April night; the roof fell on Dale Hamelin, a volunteer firefighter searching for him because his truck was still out back. Convicted of arson and manslaughter on retired deputy fire marshal Clement Rusnak's "pour trail" and "I eliminated every accidental cause"; eight months from statutory release, he wants his name back. Fresh evidence (Dr. Kirby, returning from d3-04b; Rusnak in reply) if the player brings her review and the guide published after the trial. Grounds: the fire science (new trial); Rusnak's "set by someone with a key" and "the fire tells you who's lying" with no warning to the jury (new trial); nothing left without the trail (acquittal) (Holmgren presiding, Kalsi, Ivanova; Crake for the Crown) | `s4-07b-the-aquifer` *Corbel Resources v. Village of Merrin* (civil appeal, corporate): the firm's biggest corporate client appeals Justice Rao's $9.4 million judgment for Merrin's benzene-closed well. Grounds: "materially contributed to the risk" instead of but-for, when the other possible source is the village's own landfill (new trial); the village's letter naming Corbel's line more than two years before it sued (action dismissed); a treatment plant already budgeted and punitive damages without findings (reduced to $6.3 million, partial). The paying file (Strathearn, Holmgren, Kalsi; Strand for the village) |
| 8 | Court of Appeal / King's Bench | **Make-or-break.** `s4-08a-the-corner` *R. v. Penhallow* (appeal, fresh evidence): eight years ago, in the stage 1 years, Darnell Penhallow, then 23, was convicted of robbing the Tannery Street Confectionery and beating the clerk, Esther Mercredi, then 71. Cst. Jordan Reyes stopped him on Gault Street twelve minutes later and showed him to her through a cruiser window ("spontaneous identification", the way Hask's field-training binder taught at page 14). Nine years; he served six. A review of old robbery exhibits sent the grey cap the robber dropped for a new test, and the profile matched Dwight Maddock, who lived two doors from the store. Hask's own notebook holds an anonymous tip naming Maddock the morning after, marked "NFA". Fresh evidence (Dr. Kavita Raman, Mrs. Mercredi; Reyes and Hask for the Crown) if the player brings the profile, the old test's limits and Reyes's "we've got him". Grounds: the DNA (acquittal, the hardest); the show-up and the charge on it (new trial); the tip never disclosed (new trial) (Strathearn presiding, Kalsi, Ivanova; Crake for the Crown) | **Make-or-break.** `s4-08b-the-notes` *R. v. Reyes*: the same DNA hit leads the Northmark Police Review Office (investigator Adaeze Nkemelu) to charge Reyes with obstructing justice: his notes called the show-up a "spontaneous identification", and Mrs. Mercredi now says he told her "we've got him" before she looked. Issues: what he said at the window, whether the note was false, and whether he meant to mislead. His defence is that he wrote what Hask taught him to write: the binder, Hask's week 6 evaluation ("use show-up language, p. 14"), and all 41 of his own show-up notes, plus 23 other constables from Hask's courses, in the same words. Hask is the witness who decides it. The Crown offers a plea, resignation and an 18-month conditional sentence (Venn, Achterberg; jury) |

Slot 8 is the career's make-or-break whichever client is taken. File A
frees the man Hask's method convicted; file B defends the officer who
carried the method out. Either way Hask is on the stand where his
reputation counts for nothing. Slot 8 is the one slot where the firm can't
act for both: file A cross-examines Reyes as the officer who got it wrong,
and file B defends him. So the client passed doesn't go to an associate; it
goes outside the firm (`referredTo` in the case file: Legal Aid Northmark's
appeal office takes Penhallow, Gideon Marr takes Reyes for the police
association). The docket says so before the choice, and the referred file's
result is remembered but doesn't count toward firm health.

**How the paths differ in slot 8.** Defence path: the player beat (or lost
to) Reyes's show-up in their first case (d1-01), so Reyes knows them as the
lawyer who caught it. Crown path: the player put Reyes on the stand in their
first case (c1-01) and relied on Hask's files for three stages; Crake, now
across the aisle, reminds them. Both are recall scenes on `past:` ids.

## Hask in stage 4

On both paths, Hask's habits have been planted since stage 1. His record so far:
- Stage 3: the "NFA" tip (c3-10a), the paid agent (c3-06b), the Mr. Big script (c3-07a, d3-10a) and the cell move (d3-07a).
- Stage 4: those habits reach a courtroom where his reputation does not count. He is never a cartoon villain, and he always says "I listen. That's all."
- Reyes is the witness who changes the most over the career. Stage 4 is where he tells the panel what "close it on the street" meant.

## Open (ask Kelbo, a few at a time)

1. ~~Stage 4's shape~~: 8 slots of two clients (Kelbo, 3 December 2026).
2. Endings: built (0.77.0.0) as three, by firm title, with late promotions capping it and the slot 8 client speaking last (`game/rules/ending.ts`, `cases/career/endings.json`, rules in `docs/TRIAL-RULES.md` "The ending"). This is the option recommended to Kelbo on 4 December 2026, waiting on his pick; the other options were four endings by the slot 8 choice, or one ending with a long epilogue.
3. Firm name: built (0.77.0.0) as a name the player types, shown on the docket and in the ending, never voiced (recommended to Kelbo on 4 December 2026, waiting on his pick). The 3D suite's reception wall can show it once the stage 4 suite is built.
