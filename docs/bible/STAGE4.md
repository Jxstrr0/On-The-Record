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
| Files | Two per slot, take one | *Open (decision card, 3 Dec):* recommended 8 slots of two files (16 written, 8 played). Choosing a client is the founder's real job |
| Writing | 20 per path | 16 **shared** files: written once and played from the defence chair on both paths. Recall scenes differ by path, because a Crown-path player relied on Hask for three stages and a defence-path player fought him |
| Firm | Pick a file, mentor a junior | The full firm phase, one to two minutes after each verdict (below) |
| Difficulty | 3 to 5 | 5 throughout. Slot 8 is the career's make-or-break |
| Office | Corner office | The firm's top-floor suite (3D thread) |

## The firm phase (engine work)

From `docs/HANDOFF.md` section 5. After each verdict, the player gets one short screen with four choices. It is never a billing screen.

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

## Slots (proposal, pending the decision card)

| Slot | Court | Shape |
| --- | --- | --- |
| 1 to 5 | King's Bench | Major jury trials and one big civil file per pair. Former colleagues prosecute: Crake, Duquette, Achterberg |
| 6, 7 | Court of Appeal | Appeals of other lawyers' trials, so the player learns the panel |
| 8 | Court of Appeal | **Make-or-break: Hask's methods on trial.** A fresh-evidence appeal of an old conviction. The conviction rested on one of Reyes's corner show-up identifications from the stage 1 years, done "the way Sergeant Hask trained us". The real culprit's DNA has turned up. Hask testifies on the application. Both paths reach it, and the recall scenes differ by path |

## Hask in stage 4

On both paths, Hask's habits have been planted since stage 1. His record so far:
- Stage 3: the "NFA" tip (c3-10a), the paid agent (c3-06b), the Mr. Big script (c3-07a, d3-10a) and the cell move (d3-07a).
- Stage 4: those habits reach a courtroom where his reputation does not count. He is never a cartoon villain, and he always says "I listen. That's all."
- Reyes is the witness who changes the most over the career. Stage 4 is where he tells the panel what "close it on the street" meant.

## Open (ask Kelbo, a few at a time)

1. Stage 4's shape: 8 slots of two files, or 16 played in order (decision card sent 3 December).
2. Endings: how many, and what decides them (firm health, record, late promotions).
3. Whether the player names the firm, and whether that name appears on the 3D suite's reception wall.
