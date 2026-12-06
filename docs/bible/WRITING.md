# Writing guide

How On the Record sounds. Read before writing a case.

## Tone

Grounded drama with dry wit. People are tired, cold, decent, frightened,
petty, funny. Nobody monologues. The law is plain-spoken: a witness says
"I take them off for the television", not "I was not wearing corrective
lenses at the material time". The jokes are small and come from character.

## Canadian spelling and usage

Colour, honour, defence, centre, licence (noun), cheque, neighbour, grey,
travelled. Minus thirty-eight, not -38°F. Toque, parka, plug in the car,
the Flats, the river. "Your Honour" in Provincial Court.

## A case in 10 to 15 minutes

- 3 issues in stage 1 (up to 5 later), 2 or 3 witnesses a side.
- 6 to 9 leads, 3 to 5 prep days. At least one dead end, at least one lead
  that unlocks another.
- Two or three theories. One needs no investigation; the others reward it.
- Every witness has one thing they're sure of, one thing they're wrong
  about, and one thing they're hiding or protecting.
- At least one improper question per side (hearsay, leading, speculation,
  relevance) that a sharp player can spot from the wording alone.
- One impeachment per case at least, built on something found in
  investigation, usable only after the witness commits to the story.
- A sympathetic witness who must not be bullied, and a way to win without
  pressing them.

## Lines

- Questions are one sentence. Answers are one to three.
- The player never says their own name and nobody says it to them.
- Player lines are voiced twice; keep them tight.
- Emotions: neutral, stern, worried, smug, angry, upset. Tag only when it
  isn't neutral.
- Line ids: `<case>.<scene>.<speaker>.<nn>` (`d1-01.cross.becker.03`).
- Write the improper version of a question so the ground is in the words:
  hearsay ("What did he tell you?"), leading ("You saw him, didn't you?"),
  speculation ("Why do you think he did it?"), relevance (a personal jab
  that has nothing to do with the issues).

## Numbers

Effects are proof points on a 0 to 100 meter; 75 is "beyond reasonable
doubt". A routine answer moves an issue 2 to 6; a key answer 8 to 10; an
impeachment or a broken witness 8 to 12. Tune with `node tools/bots.ts`:
an expert who prepared well should win most of the time, an average player
about half, a passive one almost never.

Then check how forgiving the investigation is with `node tools/lead-sets.ts`:
it tries every set of leads a player can end up with and reports "blind",
roughly what a player who picks leads by their teasers wins. A case where one
wrong lead loses the trial reads as unfair, however well it plays for the
bots that know the dead ends. The curve (balance passes, 6 December 2026):
about 75 to 80 blind at difficulty 1, 70 at 2, 65 at 3, 60 at 4 and 55 at
5, each harder than the one before. The night clerk (c1-06) sits lower on
purpose: leaning on "I tossed it" loses (playtest round 2), so judge it by
its routes. A lead's cost in days is part of its text ("Two days
gone."), and so is the prep total when a line names it: change them together,
and never change a recorded line's words.

## Continuity

Update `docs/continuity.md` in the same PR as the case: who appeared, what
they now know, how they stand with the player.
