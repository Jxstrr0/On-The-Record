# Status

Where On the Record stands. Newest first. The plan is `docs/HANDOFF.md`;
build stages are its section 11.

## Current stage: 1.0, released 6 December 2026

Every build stage in the handoff (section 11) is done, Bench mode included:
118 cases, four career stages on both paths, three endings, the
judge's career after it, voice on every key moment, sound and music, 3D
rooms and people throughout, and lighter downloads on phones. The table
below is how it got here, step by step. What's still open is the handoff's
section 12.

| Step | State |
| --- | --- |
| Repo layout, checks, Pages deploy | Done (0.0.1.0) |
| Custom domain ontherecord.longlight.games | DNS live (longlight-assets #107); waiting on GitHub's HTTPS certificate |
| Lombard visual review | Done: reuse its bake pipeline (lighting-only Cycles lightmap, unlit room at runtime) and Rocketbox |
| Rules engine core (trial, issues board, actions) | Done: `game/rules/`, rules in `docs/TRIAL-RULES.md` |
| Case file format and validator | Done: `docs/CASE-FORMAT.md`, `game/rules/validate.ts`; investigation and pretrial in `game/rules/caserun.ts` |
| Vertical slice in 3D (stage 1 office, Provincial Court, record wall, case 1) | First pass (0.26.0.0): the trial plays in the Provincial Court above the text, and "Go to your desk" opens the stage 1 office with the record wall. Mementos on the shelves (0.31.0.0). The Crown office and a look picker (0.39.0.0). Final-quality light bake of the court and both offices (0.52.1.0). Real desk things with their own close-ups (0.66.1.0). Stage 2 offices, the Court of King's Bench with its jury, robes, and the stage 3 corner office with its view of Carrow (0.77.1.0). Every witness, accused and civil client has a 3D body from a shared pool of 39, each in their own clothes and hair colour (0.80.1.0), seated in both courtrooms (0.81.1.0). New faces from MakeHuman: the build pipeline and a preview person on the 3D test page (0.83.1.0). 24 MakeHuman people join the pool, now 63 bodies, so no body repeats in neighbouring cases (0.83.3.0). Every room rebuilt with its textures fixed, and the Court of Appeal room built and baked (0.83.5.0). Appeals heard in the Court of Appeal, with its four justices in 3D, counsel at the lectern and fresh evidence from the witness box (0.84.0.0). The stage 4 suite, the player's own firm on the top floor: the corner office over Carrow, the boardroom, four staff desks and reception with the firm's name on the wall (0.85.0.0). The staff the player has hired sit at their desks in 3D (0.86.0.0). Carpets that read as carpet, and the game's colours matching the art build (0.86.1.0). Each jury case seats its own twelve jurors from 39 lighter copies of the pool bodies, in their own colours, and everyone seated sits in their chair instead of perching on it (0.87.0.0). MakeHuman people and jurors build on GitHub like the rooms (0.88.1.0). People in court turn to each new speaker naturally and glance around (0.89.3.0). 24 more faces in the pool, now 87 bodies, with jeans, skirts, lab coats and overalls (0.89.5.0), and 57 jurors (0.89.6.0). The firm's staff work, read, chat and look up when the player comes over (0.89.7.0). A few members of the public watch from each courtroom's gallery, more in King's Bench (0.89.8.0). Every court shot frames its people around the trial's panels: the speaker whole in the gap, no face half cut off (0.90.1.0). Hands move as people talk: open palms, an offered hand, a flat "no", a hand to the chest, small beats on the words that matter (0.90.4.0). The firm's name on the reception wall shows whole on a phone, on two lines when it's long (0.90.5.0). Court shots a touch wider, with a slow drift while each shot holds, so the rooms feel bigger (1.0.1.0) |
| Pipeline proof (headless Blender room corner, talking character) | On the live site at `?proof=1`. One test line recorded (3 December); it plays from assets.longlight.games with the mouth on the real timing |
| World, cast and writing bibles | First pass: `docs/bible/` |
| Case 1 script, playable in text | Playable on the live site (0.1.0.0): intake, investigation, pretrial, trial, verdict |
| Saves and save codes (stage 4 item) | Done (0.3.0.0): career record, `OTR1:` codes, backup file. Tidier Saves tab and cloud backup (1.1.0.0) |
| Home screen, settings, credits, app icon | Done (0.45.0.0): live courtroom backdrop, Continue / new career / load / settings / credits / case packs, installable with its own icon |
| Appeals (stage 4 item) | Done (0.4.0.0): one appeal after a lost trial |
| Stage 1 cases (6 per path) | Defence: 6 of 6 (d1-01 to d1-06). Crown: 6 of 6 (c1-01 to c1-06). File pairs in slots 2 to 5 (1.0 prep, 4 December 2026): 4 more per path (d1-02b to d1-05b, c1-02b to c1-05b); the file the player passes goes to an early colleague (Ruiz or Achterberg) |
| Crown path rules (disclosure, withdrawing, path choice) | Done (0.10.0.0) |
| Judge and rival memory (stage 2 item) | Done (0.16.0.0): standing per judge and rival, remembered scenes in cases |
| Promotion between stages (threshold, make-or-break, passed over, late) | Done (0.17.0.0). Shared second-chance files play from either chair (0.41.0.0); stage 1 has both (sc1-01 and sc1-02, 0.43.0.0); stage 2 has both (sc2-01 and sc2-02, 0.79.0.0); stage 3 has both (sc3-01 and sc3-02, King's Bench juries, 0.80.0.0) |
| Stage 2 cases (10 per path) | Defence: 10 of 10 (d2-01 to d2-10). Crown: 10 of 10 (c2-01 to c2-10). File pairs in slots 2 to 9 (1.0 prep, 4 December 2026): 8 more per path (d2-02b to d2-09b, c2-02b to c2-09b); the passed file goes to Ruiz or Achterberg. Voice recorded (0.99.9.1). Plan: `docs/bible/STAGE2.md` |
| Stage 3 systems (King's Bench juries, two files per slot, mentored junior, case packs) | Done (0.44.0.0): `game/rules/jury.ts`, `game/rules/firm.ts`, `game/rules/catalog.ts`; plan `docs/bible/STAGE3.md` |
| Stage 3 cases (two files per slot: 20 per path) | Defence: 20 of 20 (slots 1 to 10). Crown: 20 of 20 (slots 1 to 10) |
| Stage 4 systems (Court of Appeal, firm phase) | Court of Appeal hearing done (0.66.0.0): `game/rules/panel.ts`, three justices, questions from the bench, majority with a dissent, fresh evidence. Firm phase done (0.68.0.0): `game/rules/practice.ts`, focus, hires, the passed client to an associate, firm health and title. Stage 4 cases: all 8 slots written (0.76.0.0); in slot 8 the passed client goes to outside counsel (a conflict of interest), not an associate. Plan `docs/bible/STAGE4.md`. The 3D Court of Appeal room is built (0.84.0.0): the panel on the bench, counsel arguing from the lectern, the four justices in their own faces and gowns |
| Stage 4 cases (8 slots of two shared files: 16, play 8) | All 8 slots (`s4-01a` to `s4-08b`): 16 files. Slot 8, the make-or-break, puts Hask's methods on trial both ways |
| Stage 2 review scenes | Done (0.44.0.0): `cases/career/stages.json` |
| Menus over 3D (no page scroll, panels over the rooms) | Done (0.78.0.0): docket (a case folder over the desk), intake and investigation (subtitles, the case board with tabs), pretrial (offer, theory and motion tabs), career (the record wall). Trial (0.81.0.0): the courtroom full screen with subtitles and move buttons. Verdict (0.82.0.0): three short pages over the judge (or the desk after a deal). Every screen in the plan is done. Plan: `docs/MENUS.md` |
| Voice (key moments, silent player) | Recorded in full (0.90.8.0): case 1 in full, the shared courtroom library (3 takes a line), and the key moments of every case and second-chance file in stages 2 to 4, 3,019 files on the asset host. Extras (0.99.2.0): the stage reviews and endings, hiring lines, court clerks, bench counsel, asks, the appeal court and the justices' votes, office chatter and all 257 witness calls, 718 more files; the courtroom crowd and office talk sounds (0.99.2.1). The 24 stage 1 and 2 file pairs (0.99.9.1): 754 more files. The player stays silent; their voices are cast for later. Plan and how-to: `docs/VOICE.md` |
| Sound and music | Done (0.99.1.0): room tones, 25 effects and 19 pieces of music from ElevenLabs, with Sound effects and Music sliders. How it works: `docs/SOUND.md` |
| Player experience suggestions 1, 3, 5 | Done (0.99.1.0): from stage 2 the objection stop folds into the line (Next or Object); stage reviews and the ending play as scenes; each chair keeps its own career |
| Player experience suggestion 4 (buttons that say what they do) | Done (0.99.4.0): opening themes name the issues they strengthen, each issue shows its plain question (on the issue strip through the openings, always on the Board), a press says its odds in words and warns on a sympathetic witness, and everyone's role shows under their name on their first line, on "Call" buttons and in a Who's who list (case board File tab, the Board) |
| Player looks (how you look in court) | Done (0.99.6.0): twelve looks (two Rocketbox, ten MakeHuman) with hair colour, skin tone and beard on top; the look follows the player to the counsel table, the bench and every scene. `game/looks.ts` |
| Bench mode (build stage 8: the player as judge) | Step 1 in the engine (0.90.0.0), bench-only questions for every trial (stages 1 to 4, 0.90.2.0 to 0.90.7.0), step 2 judge-alone findings with reasons and the bench book (0.92.0.0), step 3 the jury charge (0.93.0.0), step 4 running the courtroom (0.94.0.0), step 5 the bench career and saves (0.95.0.0), step 6 the Court of Appeal seat: the written appeals (0.96.0.0) and appeals from other judges' trials (0.97.0.0); step 7 the screens, first pass (0.98.0.0), step 8 part one the bench view from the judge's chair and the player in the judge's seat (0.99.0.0), step 8 part two chambers, the room (0.99.5.0), finished with the reason for each ruling and tuning (0.99.8.0), step 9 the writing pass and the pre-charge conference (0.99.10.0), from "The bench" on the home menu: `game/rules/bench.ts`, rulings on objections and motions, the appeal and the score, judge bots in `tools/bench.ts`. Plan `docs/BENCH.md`. Kelbo's choices: a judge's career from Provincial Court up, rulings plus running the courtroom, the issues board hidden in judge-alone trials with a bench book, improper questions written for the bench only |
| Story and continuity pass (1.0 prep) | First pass done (0.99.9.2, 5 December 2026): every case on both paths checked by script for names, judges, rivals, file-pair references, path-only references in shared files, "again" and "first" claims that depend on an earlier pick, dates and places, and the recurring cast's lines in the 24 new pairs read through. Text fixes made; the calendar the cases imply is in `docs/continuity.md` ("Dates and the calendar"). Second step (0.99.12.1, 5 December 2026, Kelbo chose it): the five recorded lines with a story slip are fixed and re-recorded (c1-04b.intake.crake.03 said "Walter Feist"; three c2-03 outcome lines assumed Sandvik walked free last time; d3-05b.intake.amadi.01 said "Duquette again" when Duquette may be new), and the names that clashed with other Longlight games are renamed (list in `docs/continuity.md`, "Renamed names"), with the 28 recorded lines that said them re-recorded (seven in Bench mode). Re-recorded lines are served under new file names (`<key>.r2.mp3`) so phones don't keep the old take. |

## Environment (checked 3 December 2026)

Claude cloud workspace: 4 CPU cores, about 15 GB memory, no GPU. `bpy` 5.3.0
installs from pip on Python 3.13; ffmpeg is installed. `api.polyhaven.com`,
`ambientcg.com` and `extensions.blender.org` answer. People come from
Microsoft Rocketbox (Kelbo's choice, 3 December 2026), so MPFB isn't needed.

## Log

- **2 January 2027, 1.20.0.0. Easier to read, lighter to run.** Kelbo: make
  every public game easier to play, then faster on a phone.
  Reading: nothing is set smaller than 12 px at Standard text (the steps, lead
  labels, stamps and case tabs were 9 to 11.5), the two faint labels on the
  manila folder are darker (4.5 to 1 or better), the last small buttons take a
  44 px tap, and at Larger text on a short phone the folder keeps room to read.
  Running: while nobody speaks and the camera only drifts, the courtroom, and
  the office with staff or a visitor in it, draws about 30 pictures a second
  instead of 60 (`quiet` in `FramePace`, `game/render/room.ts`; all of them
  again the moment someone talks or the shot cuts). The trial and bench screens
  are downloads of their own, fetched quietly once the start screen is up: the
  script before the start screen went from 205 to 165 KB. Measured in Chrome
  only, not on a phone.
- **2 January 2027, 1.19.1.1. A damaged career no longer drops out of the
  cloud copy.** When one chair's career on the phone can't be read, cloud
  backup now waits. It used to send a copy with only the other chair in it,
  over the good one the message tells you to load. It goes on once that
  career is loaded again or a new one takes its place.
- **2 January 2027, 1.19.1.0. The later career and Bench mode, finished to
  the opening's standard.** Kelbo: bring the game's interface to itch quality.
  Later career: a Crown file names the accused, with whoever came in on a line
  of its own; the docket's buttons are readable again; the top bar keeps the
  case's name whole on a phone; the Court of Appeal says where a missing point
  was instead of showing its code name; a mixed ruling is announced once; Your
  career splits the record by job; the ending offers the bench and its credits
  roll the player's own cases. Bench mode: chambers shows the points against
  the promotion mark, what's coming with its charge and the judgments given,
  and plays its scenes again; the judgment page has the sitting in numbers,
  each issue as a bar against its mark and every ruling marked right or wrong;
  the charge conference can change the draft on the spot; questions are
  quoted, not folded into the sentence. No rule, score or voice line changed.
- **2 January 2027, 1.19.0.0. Loading, smoothness and access.** A room that is
  still downloading shows its own colours, softly, with a progress bar. The
  courtroom is fetched ahead during pretrial and the office from the start
  screen. Lost connections: every 3D download tries again, people who didn't
  arrive turn up once the connection is back, a courtroom that can't load says
  so with Try again, and a small line says when there's no connection. (Before,
  a room that failed was asked for about 500 times a second.) A phone that
  takes its graphics back gets the room again. On a slow device the picture
  gives up a little sharpness to stay smooth, and a jury takes its seats
  without freezing the room. Screen readers hear each line with who says it and
  what it moved, every screen has its own title, and the focus stays put. Two
  new settings: Less motion, and Sound effects in words (off to start with).
  Full offline play is still not built: it needs Kelbo's yes.
- **1 January 2027, 1.18.0.0. Polish on every screen.** Kelbo asked for the
  game, interface and quality of life to match the best itch.io games. A menu
  button on every screen past the start screen (how to play, sound, text size,
  pace, 3D, feedback, the way out; court waits while it's open). The whole game
  plays from a keyboard. Lines in court can wait for the player. Scenes can go
  back a line, and their box keeps one height, so Next stays put. The browser's
  grey pop-ups are now the game's own questions. Screens fade in over the
  room. Your desk fills the screen like the others. The judge's face shows
  above the verdict on a PC. The game is dark on every device. Rules for new
  screens: `docs/MENUS.md`.
- **29 December 2026, 1.17.2.1. The itch.io copy fits again.** The game had
  grown to 1,168 files and itch takes 1,000, so `scripts/itch-zip.mjs` now
  packs the 186 people manifests into one file (983 files). Only the itch
  copy reads it; nothing changed on ontherecord.longlight.games.

- **27 December 2026, 1.17.2.0. Cloud backup: two phones saving in the same
  moment** (Kelbo picked it for every game, 26 December 2026). Every copy
  sent now says which one it means to replace (`over`), so the saves service
  refuses it when another phone's landed in between. The game then looks
  again and asks which to keep, as before. A lost answer, a second tab or a
  quick close and reopen never asks. A copy that couldn't go as the page was
  put away goes once you're back, without waiting for the next save. Nothing
  on screen changed.
  `tests/cloud-over.test.ts`.

- **26 December 2026, 1.17.1.0. A round of bug fixes.** 26 bugs from the
  studio's bug hunt, the ones that cost progress first.
  - **Your record.** A verdict goes on the record as it comes in, so leaving
    before the result page neither loses a win nor drops a loss. "Play again"
    with an appeal still open, "Start over" and "Restart quick case" ask
    first. A finished practice run no longer shows as a case in progress, and
    leaving one doesn't play the promotion again.
  - **Small phones and larger text.** The trial's buttons can always be
    reached (the page scrolls when it must), and the result pages keep room
    for the words.
  - **Saves.** A case saves to its own chair whatever another tab is doing,
    and a screen left open is drawn again. When the browser won't keep a save
    the game says so and plays on from memory. A career that can't be read is
    copied to `otr.career.<chair>.unread` before a new one replaces it. Cloud
    backup looks before it sends: if another device sent a different career to
    the same code it pauses and asks which to keep. The other chair's career
    is offered on the start screen even before this one starts.
  - **Appeals.** A motion wrongly refused is weighed by everything it would
    have done: evidence it would have let in, impeachments it covers, and its
    own shift. The bench weighs them the same way (`game/rules/appeal.ts`,
    `game/rules/bench.ts`). Withdrawing a charge is judged on its best theory,
    not the one picked.
  - **The same dice everywhere.** Safari sorts in a different order from
    Chrome, so the other side's themes, and every roll after them, came out
    differently there (`rolledSort`, `game/rules/opponent.ts`). Chrome's dice
    are unchanged; new trials in Safari now match them.
  - **The bench.** "Back to court" goes back, and a sitting isn't replaced
    without asking.
  - **Smaller things.** A quick second tap on Next can't play a move, a tick
    keeps the list where it was, the start screen changes over at midnight,
    the prep counter knows the extra day, the record wall fits every case,
    your desk rests while nothing moves, and room tones and finished daily
    pages give their memory back.
- **25 December 2026, 1.17.0.0. A quick case keeps its place.** Kelbo's pick
  from the studio playtest. A quick case or the case of the day left part-way
  (a reload, a closed tab, the ‹ at the top) picks up where it was, and the
  start screen says so; "Restart quick case" starts it over. Kept under
  `otr.quick` on this phone only, read through `tidyRun`, never in a save
  code, a backup or the cloud copy. A new day drops yesterday's place.

- **25 December 2026, 1.16.3.1. A lost case of the day always counts.** From
  the studio playtest. Leaving a lost case of the day by the ‹ at the top, or
  closing the tab on the verdict, dropped the day: no streak, no points. Both
  now count the verdict as it stands, as the buttons at the bottom already did.

- **25 December 2026, 1.16.3.0. What wins, and why you won.** From the studio
  playtest. The verdict page says in a sentence why the case ended as it did
  (`whyWords`; judge-alone trials). The defence's goal reads "finish with any
  one issue below 75", and when every issue starts over the line it says to
  pull one down. Opening themes say "Helps you on", not "Strengthens", since
  the defence wants its issues low. The Theory tab says what a theory does.
  Words only.

- **25 December 2026, 1.16.2.0. Court says what a move costs you.** From the
  studio playtest. Calling a witness with no actions left says you can't ask
  them anything but the other side can (a newcomer lost 14 points that way);
  closing your case with nobody called asks first, like resting; and a
  cross-examination says how many more witnesses your actions must cover.
  Words and one question: no rules, balance or saves changed.

- **23 December 2026, 1.16.1.0. Faces that suit the names.** The case boards
  put a face beside every name, and some didn't go together, so Kelbo asked
  for a recast. 32 people from the stage 1 and 2 boards have another body from
  the pool (`art/people/casting.json`), the same on the board, in the office
  and in court: Joseph Mwangi, Ravi Bhullar, Agatha Morimoto, Danylo Babiuk
  and Mateo Oduya among them. Their voices and lines are the same. People who
  only appear in stages 3 and 4 are as they were.

- **23 December 2026, 1.16.0.0. Real notes and string in every stage 2
  case.** All 36 stage 2 trials now have the pinned case board, on both paths
  (Kelbo's yes covered visitors and boards). Each has its own notes, pages,
  portraits and string. 25 new place pictures
  (`art/office/board_photos_stage2.py`): camera stills with people in them, a
  walk-in cooler, a rotten poplar, a burned garage, a jeweller's counter; and
  82 more portraits of the cast. The shared second-chance files have no
  investigation, so no board. Stages 3 and 4 still need a `pinboard` in their
  offices.

- **23 December 2026, 1.15.0.1. A new voice for Holly Gagne.** ElevenLabs
  switched off her old voice, which left one of her office lines in
  R. v. Wasylyshen silent. Her four recorded lines are done again in one new
  voice (Kelbo's limit 450 credits; 422 characters used), so every stage 2
  visitor now speaks.

- **23 December 2026, 1.15.0.0. People in the office, all of stage 2.** Kelbo
  said yes to stage 2, so all 38 stage 2 files seat their people in the
  clients' chair of the bigger office, on both paths: the intake, and the
  leads where one person talks to you. The stage 2 offices have a `visitor`
  mark and three cameras (`art/office/stage2.py`), and a `pinboard` place for
  the case boards to come. The two make-or-break files (R. v. Kell, R. v.
  Calloway) keep their intake over the desk, because two people hand them
  over. Leads that happen somewhere else (Ms. Morimoto's tea, Mrs. Vold's
  kitchen, the hospital, the sled on its lift) stay over the board. Hugh
  Ostrander has a body, and ten people have better ones: no fringe over an
  eye, no police vest on the tool mark examiner, no bright pink suit on the
  toxicologist. 112 of the 113 lines without a recording are now recorded,
  with the voices these people already had (Kelbo's limit 14,500 credits;
  13,847 characters used). Holly Gagne's second line (R. v. Wasylyshen) is
  silent until she's recast: ElevenLabs switched off her voice.

- **23 December 2026, 1.14.1.0. Every stage 1 visitor speaks.** Kelbo said
  "Record them all" to the 101 office lines that had no recording (limit
  12,000 credits; 11,565 characters used). The voice plan now records whatever
  a visitor says in an `inOffice` lead. New voices for Jas Mann, Jayden Ruel
  and Jace Fournier; Wing Lam and Bev Ostby recast to women, with their three
  older lines recorded again.

- **23 December 2026, 1.14.0.0. Real notes and string in every stage 1
  case.** The case board from R. v. Dupuis is now in the other 19 stage 1
  trials, on both paths (Kelbo: "yeah we can run them in more cases"). Each
  has its own notes, pages, portraits and string, and ten new place pictures
  (`art/office/board_photos.py`): a parkade, an alley, a rink, a snowbank, a
  storm drain. Board portraits are framed from the top of the head and taken
  while the head is level (`tools/board-portraits.cjs`). Two slips in the
  case text are fixed: the Gantry's bar camera counts add up to thirty-one
  (R. v. Varden), and Juno's January licence no longer comes two weeks before
  a September split (R. v. Redekop). The shared second-chance files have no
  investigation, so no board. Stages 2 to 4 still need a `pinboard` in their
  offices.
- **23 December 2026, 1.13.0.0. People in the office, all of stage 1.** Kelbo
  liked the first case ("Look good, load good"), so all 22 stage 1 files (both
  chairs and the shared ones) now seat their people by your desk: the intake,
  and every lead where one person talks to you. Leads that are paperwork, that
  happen somewhere else (the cottage, the perogy truck, Mrs. Ambrose's yard)
  or have two people talking still play over the board. Lead names and teasers
  that said "at her kitchen table" now fit the office. Up close: skin no longer
  shows through at a seated waist (`dressUnder`, `waistLift`,
  `game/render/person.ts`), fair hair only goes on bodies it suits
  (`tools/casting.ts`), and Brightwater, Rourke, Pyne and Ruel have better
  clothes and ages. Six men whose fringe hid an eye have other bodies. Wing Lam and Bev Ostby, women in the text, had men's
  bodies: fixed, and their voices in `cases/voices.json` still need recasting
  before anything of theirs is recorded. About 100 of these lead lines have no
  recording, so those people move their lips silently for now.

- **22 December 2026, 1.12.2.1. Resting asks first.** From the AI playtest:
  "Rest for this phase" ended your cross-examination, and every later one in
  that part, with no warning. The button now reads "Rest: no more questions in
  this part", and a tap says what you'd give up before it happens. It rests
  straight away when nothing is left to lose. No rules, balance or saves
  changed.
- **22 December 2026, 1.12.2.0. Small fixes to how it plays.** The opening
  card says what wins the case first ("To win, keep any one issue below 75"),
  the same words as the Board drawer (`goalWords`, `play.ts`). Lock the phone
  or switch tabs and the line being said stops, the trial and the career's
  scenes wait, and the line carries on from the same word on return
  (`stopLine`, `voiceWaiting` in `sound/engine.ts`; `whenSeen` in `dom.ts`).
  In pretrial, once a tab is settled the big button leads to what's left
  ("Decide on a motion"). The small buttons on the case screens take a
  44 px tap. Android phones buzz under a stamp and the verdict (not with
  effects off or reduced motion). Closing with nothing picked is no longer
  the bright button. No rule, roll or save changed.
- **22 December 2026, 1.12.1.0. Small look and wording fixes.** The app icon
  left the studio's purple and clay for the game's own ink navy and brass
  (`art/icon/make.py`), and so did the framed results on the office wall
  (steel blue for a win, brass for a partial,
  as in the record list) and the firm's name on its wall,
  now in Source Serif 4. On a phone the Quick case and Case of the day buttons
  line up with the big button above them. The file picker on Load a career has
  the game's own button, and a few lines are shorter.
- **22 December 2026, 1.12.0.3. Constable Reyes's own patches.** The
  Rocketbox uniform came with a real country's flag and police badge on the
  sleeves, plain to see since people sit down in the office. They are now
  Carrow Police patches, drawn for the game
  (`art/people/patches/reyes.svg`, `tools/patches.mjs`; the packers put them
  on, so a rebuild keeps them). The other police bodies only say "POLICE".
- **22 December 2026, 1.12.0.2. A day that hasn't come yet.** A phone whose
  clock had been set ahead could keep a case of the day dated in the future,
  and then no real day counted until that date. Such days are now left out
  (`untilToday`, `game/rules/daily.ts`; December security round).
- **22 December 2026, 1.12.0.1. Stamps clear the buttons.** On a phone the
  big court stamps ("Objection!", "Sustained") landed behind the issue strip's
  buttons. A stamp now sits just under them (`stamp`, `court-stage.ts`).
  Computer screens keep the old place. Looks only.
- **21 December 2026, 1.12.0.0. A real case board, one case first.** In
  R. v. Dupuis (d1-01) the office's board is now a cork board (Kelbo: "Do
  1-5, yes start", part 4 of the office ideas). Each lead followed pins up as
  a photo, a handwritten note or a typed page, and red string ties the ones
  that connect, saying why in words ("Tied to Mrs. Becker: ..."). The Notes
  tab is a slim row under the board: tap a note there or on the board to read
  it up close. `investigation.board` in the case file says what goes up
  (`docs/CASE-FORMAT.md`, "The case board"); cases without one look as they
  did. Looks only: no rule, roll or save changed. About 95 KB more to
  download for that case (five stills and a handwriting font), and no new
  3D people.
- **21 December 2026, 1.11.0.0. People in the office, first case.** In
  R. v. Dupuis (d1-01) the people who come to you now sit by your desk and
  say their lines: Celeste Amadi at the intake, Tyler, Constable Reyes and Ray
  Szabo in their leads. The bodies, voices, lip movement and hands are the
  court's. The camera cuts close while they speak and wider while you ask,
  with a slow drift. How they sit and where they look follows the line's
  feeling, starting from your question, and three lines carry a tell. Phones
  load one person at a time, with the light files. No new recordings. Kelbo
  judges this case before it goes to the others; later offices still need
  their visitor cameras. "Meet Tyler at legal aid" is now "Sit down with
  Tyler". Ray Szabo, never in court, was cast (`tools/casting.ts`).

- **21 December 2026, 1.10.0.0.** Objections and confronting (Kelbo's pick
  from the December audit). Opposing counsel now tries an improper question
  about once a trial (it was about one trial in seven), using the ones written
  for Bench mode, so "Object!" is worth listening for. The four grounds have a
  plain-words explainer under them. New move, "Put it to them": when a witness
  denies a press and the player found the proof, one action confronts them with
  it, and it always lands (124 presses in the cases have one). Win rates were
  measured again for every case and 28 were adjusted, so the averages by
  difficulty stay within about four points of where they were.

- **21 December 2026, 1.9.1.0.** Bug sweep from the December audit (Kelbo's
  pick: "Bugs, objections and confronting"). Winning a motion now sticks:
  lines and closing arguments about evidence the judge threw out are gone
  (nine cases), and four motions that gut the other side's case move where the
  proof starts (`shift` on a motion, `docs/CASE-FORMAT.md`). In a phone's
  light mode the dark screens keep their bright brass and steel. "Pinned to
  your notes" waits for the scene to end. Skipping ahead cuts the camera to
  whoever is speaking. Lorraine Becker looks 71, and four witnesses cast on
  bodies too old for them were cast again (`tools/casting.ts` now weighs age
  more). The tick on the issue strip means "going your way" on both sides.
  Closing with no arguments asks first. A quick case and the case of the day
  end with a way into a career. Bigger tap targets.

- **21 December 2026, 1.9.0.3. A share card for links.** A link to the
  game showed as bare text in Discord and messages: the page had no Open
  Graph tags. `index.html` now has them, with the studio site's cover copied
  in as `public/og.jpg` (1280x960). No gameplay change.
- **12 December 2026, 1.9.0.1. The page description says what the game is.**
  The description search engines show for the game (`index.html`) still read
  "A courtroom career game from Longlight Interactive. In development.",
  though 1.0 came out on 6 December 2026. It now reads "A free courtroom
  career game. Work 118 hand-written cases from intake to verdict, for the
  defence or the Crown, and build your record all the way to the bench."
  (Kelbo asked for the fix, 12 December 2026). Nothing changes in play.
- **11 December 2026, 1.9.0.0. Case of the day.** Kelbo picked it from the
  itch.io review ("for OTR, i like the guilty of not / daily"). A **Case of
  the day** door on the start screen, under Quick case, plays one case a
  day: the same case for everyone, with the same rolls (the day seeds the
  trial), drawn from the 56 stage 1 and 2 files of both chairs so every case
  comes up once before any repeats. It plays the way the quick case does
  (`PlayScreen`'s `daily` seat: nothing saved, nothing on a career record),
  and the day changes at midnight on the phone's own clock. The day's first
  verdict counts: it keeps a **day streak** (days finished in a row, win or
  lose) and **daily points** (that verdict's record points) that earn a
  **daily rank**, from Gallery regular through Duty counsel, Docket regular,
  Courthouse fixture and Bencher to King's Counsel. Playing the day's case
  again is practice. The verdict page says where the streak and rank stand
  and has a **Share today's result** button (the phone's share sheet, or a
  copy): the day, the case's title, the result, the last seven days as
  squares, the streak and the rank, and nothing about the player. An appeal
  is decided before the day counts; leaving with one open closes the day on
  the verdict as it stands. Rules in `game/rules/daily.ts` (pure: the date
  comes in as a key), storage and wording in `game/ui/daily.ts`, the door in
  `game/ui/home.ts`, `dailyCase` in `game/main.ts`. The log lives under
  `otr.daily` on this phone only: not a save key, never in a save code, a
  backup or the cloud copy, and rebuilt field by field when read
  (`tidyDaily`). Play counts gain no new note or fact: starting it sends
  `game_started` with how "daily", and its verdict sends `case_finished` as a
  quick case does. 29 tests in `tests/daily.test.ts`. Not done here: a case
  left part-way starts over (as the quick case does), the streak does not
  follow a save code to another phone, and there is no leaderboard (that
  needs a server).
- **11 December 2026, 1.8.0.1. Visits counted under the game's own site.**
  The Cloudflare Web Analytics visit counter at the end of `index.html` used
  Scrapline's site token, so On the Record's visits showed up under Scrapline.
  It now uses On the Record's own Web Analytics site (Kelbo's yes, 11
  December 2026). Nothing changes in play.
- **11 December 2026, 1.8.0.0. Anonymous play counts.** Kelbo asked for
  PostHog play counts in every Longlight game, the way Prairie Engine Works
  does them. `game/ui/analytics.ts` sends short notes to PostHog in its
  cookieless mode, with no PostHog script: the visit, the start screen up
  (and how long it took), leaving the start screen for play (Continue, a new
  career in either chair, the quick case, the bench, and whether it was the
  first career on this phone), a case played to its verdict (won, the
  outcome, how it ended, quick or not), a tap on a Support link, and leaving.
  Only plain numbers, true or false and short words go; never a save, a code,
  a firm name or anything typed, and no id. Only from
  ontherecord.longlight.games, never from the itch copy, and Settings › Help
  and about › Play counts switches it off (`otr.analytics`, not a save key).
  The page policy lets the page post to `https://us.i.posthog.com`. For
  players: anonymous play counts, no cookies; switch them off in Settings.
  Tests in `tests/analytics.test.ts`.
- **11 December 2026, 1.7.0.4. A message when the courtroom can't start, and
  an in-game check on Done investigating.** From Kelbo's play-check of 11
  December. In a browser that can't start WebGL, the trial went on as text
  but the courtroom's window stayed an empty dark band. `CourtStage`
  (`game/ui/court-stage.ts`) now shows a note there (`.stage__failed`,
  centred in the gap between the panels) saying the 3D courtroom couldn't
  start, that the trial goes on as text, and to try Chrome or Safari with
  hardware acceleration on or turn off 3D scenes in Settings. Done
  investigating (and Done reading on appeal) with days and leads left no
  longer opens the browser's own pop-up: the sheet under the board asks
  instead (`confirmEnd` in `game/ui/play.ts`), with Go to pretrial (or Write
  the factum) and Keep investigating (Keep reading on appeal).
- **10 December 2026, 1.7.0.3. No Passport button on the itch copy.** The itch
  zip has no bridge page, so Add to Longlight Passport opened the studio's
  Passport but no stamp could arrive. `canOpenPassport` (`game/ui/passport.ts`)
  is false when `ON_ITCH`. From the red-team round of 9 December.
- **10 December 2026, 1.7.0.2. A bent save can no longer stop Continue.**
  From the red-team round of 9 December. A case in progress at the trial
  stage with no trial, or a trial missing the parts the trial screen reads
  (patience, actions, witnesses, the record), passed `tidyCareer` and left
  Continue stuck on an error. `trialShapeOk` (`game/rules/career.ts`) now
  checks those parts and drops a bent case (the record stays), and `play()`
  and the bench's resume (`game/main.ts`) catch a case that still won't draw
  and open the docket instead. A cloud key whose code isn't text (a bent
  `toString`) no longer stops the game at launch: `cleanCloudCode` takes text
  only, and the key's reader falls back to off. Tests in
  `tests/save-safety.test.ts` and `tests/cloud.test.ts`.
- **9 December 2026, 1.7.0.1. The itch.io copy keeps no cloud code.** From
  the red-team round of 9 December. itch.io is not on the browsers' list of
  sites whose sub-addresses have different owners, and every itch game runs
  from one address, so all itch games share one storage area: another itch
  game could read `otr.cloud` and fetch or overwrite the cloud copy, or plant
  a code of its own so this game sent the careers to a copy it could read. In
  the itch copy `Cloud` now runs with `restoreOnly` (`game/ui/cloud.ts`, set
  from `ON_ITCH` in `game/ui/save.ts`): the key is never read or written,
  nothing is sent, Your career › Saves shows no switch and no code, and
  Restore from cloud uses the typed code once and forgets it. A Supporter
  answer found in storage is ignored there too. ontherecord.longlight.games
  is unchanged. Three new tests in `tests/cloud.test.ts`.
- **9 December 2026, 1.7.0.0. Quick case and the objection beat.** Kelbo
  picked both from the itch.io review. **Quick case** on the start screen
  plays R. v. Dupuis (`d1-01-porch-light`, about 15 minutes) with no career:
  `PlayScreen`'s `quick` seat saves nothing, adds nothing to the record and
  hands no memento to the office; the verdict says so and leads back to the
  start (`QUICK` and `quickCase` in `game/main.ts`). **Objection!** now lands:
  an objection, a ruling and an impeachment each stamp a word over the court
  (`beatFor` and `stamp` in `game/ui/court-stage.ts`, `.beat` in
  `game/style.css`), the camera pushes in on the speaker (`punchIn` in
  `game/render/court.ts`, off with reduced motion), and an objection or an
  impeachment adds the stamp sound. No new voice lines. The asset host now
  allows itch's address, so the itch copy has sound.

- **9 December 2026, 1.6.1.0. Ready for itch.io.** itch plays an uploaded
  game from `html-classic.itch.zone` inside a frame, so `ON_ITCH`
  (`game/ui/on-itch.ts`) steps aside the Supporter check, the sign-in link,
  the why-support lines and Support links (itch has its own Support button),
  and the feedback form, whose "I'm human" check only runs on the game's own
  address (the itch copy points to the itch page's comments instead). Your
  career › Saves says the itch copy's careers are kept apart; a backup code
  or cloud backup moves one (the saves Worker accepts itch's address,
  Kelbo.Website #517). Voices and sound still come from the asset host,
  which needs itch's address on its allowed list. `node scripts/itch-zip.mjs`
  zips `dist/` for upload; `docs/ITCH.md` has the settings.

- **8 December 2026, 1.6.0.0. The courthouse look.** Kelbo felt the game
  read as "made by Claude" next to the top itch.io games, and picked its own
  look and words (the close-the-gap review). The interface leaves the
  Longlight colours and Space Grotesk for a provincial courthouse after
  hours: ink navy, parchment, brass for the Defence chair and the main
  buttons, steel blue for the Crown chair and links, Source Serif 4 titles
  and Public Sans text (both OFL, self-hosted, in `CREDITS.md`). Square
  corners and hairline rules in place of rounded app cards. The start screen
  keeps the shared order, but the extras are a line of links, Saves,
  Settings and Help are one ruled strip, and the studio foot is one line
  (the copyright moved to Settings and Credits, the sign-in link to
  Credits). New start-screen line and why-support lines in the game's own
  voice. Kelbo: clay and purple stay the studio's colours, on studio pieces
  (the logo, the studio line, the Supporter badge and lilac menus).

- **8 December 2026, 1.5.0.0. Why support, in three quiet lines.** Kelbo
  picked three short lines that say why someone might back Longlight, each a
  link to the studio's tip page (`game/ui/support-lines.ts`): one at the foot
  of the start screen, one at the foot of Settings in place of the bare
  Support Longlight link, and one on the verdict after a won case, at most
  once a visit. A Longlight Supporter never sees them: the start screen line
  hides and the other two go back to the plain Support Longlight link.
  Nothing is stored.

- **8 December 2026, 1.4.1.0. The jury chairs face the room.** The King's
  Bench juror chairs were built turned the wrong way round, so each
  backrest stood in front of its juror and the jury shot showed its edge
  across their chests. `juror_chair` (`art/court/kingsbench.py`) now turns
  them to face the witness box, the juror marks carry `back` (0.25 m) so
  jurors sit clear of the backrest like the gallery, and the room is rebaked
  at full quality (Build 3D, kingsbench).

- **8 December 2026, 1.4.0.0. The shared start screen layout.** Kelbo
  asked for one start screen layout in every Longlight game, each keeping its
  own look. The home screen keeps its court, title and big Continue (or Start
  your career), then this game's doors (Your desk, Your record, New career,
  Credits, Case packs, Feedback), then the row every game shares: Saves (Your
  record's Saves tab, or Load a career before there is one; a dot shows how
  safe the careers are, the Settings Saves badge's count), Settings and Help
  (a new "How a case runs" panel, four steps). The foot reads "A Longlight
  Interactive game · v…" and shows the Supporter sign-in link.

- **8 December 2026, 1.3.1.0. The public sit clear of the benches.**
  Kelbo saw long hair going through a gallery bench. The public in each
  court's gallery sat with their backs, hair and elbows inside the bench's
  backrest (on MakeHuman bodies by up to 11 cm). Gallery places now say
  where the backrest is (`back` on the mark, 0.23 m behind it, written by
  `kit.gallery_marks`), and a seated person with one is moved forward on
  the seat until the furthest-back part of them, hair included, is 2.5 cm
  clear of it (`clearBackrest` in `game/render/person.ts`). The papers on
  the counsel tables were already fixed in 0.99.3.0; the site's picture of
  the courtroom was older than that fix.

- **8 December 2026, 1.3.0.0. Settings in the shared Longlight layout.**
  Kelbo asked for one settings layout in every Longlight game, each keeping
  its own look. Settings (home screen) now opens on a Saves card (On this
  phone, Backup code, Cloud backup, each with its state, and a "Safe in N
  places" or "Only on this phone" badge; a row opens Your record › Saves,
  or Load a career before one has started), then folds Sound, Display and
  Help and about, one open at a time, each closed fold saying what is set
  (`settingsPanel` in `game/ui/home.ts`). Nothing new is stored; keep new
  settings in one of those folds.

- **8 December 2026, 1.2.0.0. Longlight Supporter perks.** Kelbo picked
  them: the game asks Longlight's account service whether the player is a
  Longlight Supporter (`game/ui/supporter.ts`, `https://account.longlight.games/api/me`,
  a yes or a no, never an email) and keeps a yes on this phone under
  `otr.supporter` for 60 days while signed out. Supporters get a framed
  Certificate of Thanks over the record board in every office (standing on
  the judgments' bookcase in chambers) and a brass LONGLIGHT SUPPORTER
  nameplate on the desk (`game/render/supporter-props.ts`, built in code
  over the baked rooms and placed from each room's own manifest), lilac
  menus in Settings › Display (`otr.menu`, `applyMenuTheme`: clay and lilac
  swap, so the two chairs stay told apart) and a badge at the foot of the
  home screen. Credits says "Thanks to everyone who supports Longlight." to
  everyone, with a sign-in link for non-Supporters (`game/ui/supporter-line.ts`).
  Looks only: nothing that is free is behind it. The page policy allows the
  one new address.
- **8 December 2026, 1.1.0.0. A tidier Saves tab and cloud backup.** Kelbo
  asked for easier save screens and free cloud saves in every game. Your
  career › Saves is now four parts: On this phone (what each chair holds),
  Backup code (the code with Copy and Save a backup file side by side, then
  paste or pick a file to bring one back), Cloud backup and Start over.
  Cloud backup is off until the player switches it on; then both chairs'
  `OTR1:` codes, joined by a `$`, go to Longlight's shared cloud saves
  Worker (`https://saves.longlight.games/v1/ontherecord/<cloud code>`,
  Kelbo.Website `.github/worker/saves.js`) once the game goes quiet, and
  only when something changed (`game/ui/cloud.ts`, `cloudCopy` in
  `game/ui/save.ts`). Restore from cloud reads each part through
  `decodeSave`, so every save check runs (`readCloudCopy`,
  `game/rules/career.ts`). The 16-character cloud code lives under
  `otr.cloud` on this phone only: never in a save, a code or anything sent.
  The page policy allows the one new address. Tests: `tests/cloud.test.ts`.

- **8 December 2026, 1.0.3.0. A Support Longlight link on the verdict.**
  Kelbo asked for one on every game's end screen. On the verdict's last
  page, where Back to your docket is (always there on a PC), a quiet
  underlined link opens the studio's tip page,
  https://longlight.games/support.html, in a new tab. It is an ordinary
  link built with `el`, so the page policy needs nothing new, and nothing
  in the game depends on it. It is not shown during a case.
- **8 December 2026, 1.0.2.0. Sound keeps up with quick taps.** Kelbo:
  "make sure all the audio syncs and plays if you jump through menus
  snappily and on time". Leaving a screen now stops its voice line, drops
  the effects it hadn't played yet (the gallery's sob after a verdict, the
  stamp on the result) and fades out its sting; before, they carried on
  over the next screen. Fades are shorter (about 1 s), and a room tone or
  music bed you come straight back to picks up where it was instead of a
  second copy starting. Effects play on their moment or not at all (a
  delay used to count from when the file finished downloading). In court
  the next three lines are fetched while one plays, so each starts on its
  cue with the mouth: in a 3D run of case 1 every line played from memory
  except the ones that follow a tap (the player's own question, the first
  line of the opening). The trial's higher music beds and the verdict
  stings are fetched ahead too, and the music no longer swells in the gap
  between two lines. The page policy lets the game fetch from the voice
  folder for this. How it works: `docs/SOUND.md`, "Keeping up with quick
  taps".

- **8 December 2026, 1.0.1.0. A bigger-feeling courtroom.** Kelbo: "zoom
  the court cam out a touch or pan around a bit to give the courtroom more
  vibe and seem bigger". Both. Every court shot is a touch wider than the
  room file draws it (close-ups by about 16%, wide shots 6%), and while a
  shot holds, the camera drifts: it arcs slowly round whoever is speaking,
  so they stay put while the room behind them slides past, and on a wide
  shot it sweeps round the middle of the room and pushes in a little. It
  moves quickest at the cut and eases to a stop after 14 to 18 seconds;
  each cut goes the other way from the last. `planDrift` in
  `game/render/framing.ts` keeps the framing rules at the halfway point and
  the far end (the speaker whole in the gap, no face newly cut off by the
  edge or hidden by someone nearer, never through anyone's head), and
  `CourtView.clear` raycasts the room so the camera never drifts into a
  wall. The view from the judge's chair drifts least, like a turn of the
  head. Players whose phone or computer asks for less motion get still
  cameras. Tuning is `WIDER` and `DRIFT` at the top of
  `game/render/court.ts`.

- **6 December 2026, 1.0.0.0. Version 1.0.** Kelbo: "do 1, 2, 4, and roll
  it into 1.0". The last three pieces went in first: each step of
  difficulty a little harder than the one before (0.99.13.0 and 0.99.14.0),
  lighter downloads on phones and one spelling for each recurring officer
  (0.99.15.0). Nothing else changes in this build: the version number, this
  page, the README and the handoff's open items. The game is the same on
  the live site, and longlight.games lists it as Released.

- **6 December 2026, 0.99.15.0.** Lighter downloads on phones, and one
  spelling for each recurring officer (Kelbo: "do 1, 2, 4, and roll it into
  1.0"; these are 2 and 4). Phones now load light copies of the 3D files:
  each room's baked light at half size (1024 instead of 2048, about 0.65 MB
  instead of 2.2 MB), each room's props and every person with half-size
  textures. Everyone is also packed tighter (meshopt's "high" level, which
  stores normals and the motion clips with filters), so computers save too.
  A trial's 3D, as the wire carries it: Provincial Court (R. v. Dupuis,
  case 1) 13.9 MB before, now 11.8 MB on a computer and 5.8 MB on a
  phone; King's Bench with a jury (R. v. Achebe) 20.7 MB before, now 17.3
  MB and 10.2 MB; the Court of Appeal 18.2 MB before, now 15.4 MB and 8.7
  MB. Checked side by side at phone size: the courtroom, its chairs and
  papers, and close-ups of people look the same. The player's own looks
  keep full textures everywhere: the look picker shows them up close,
  where half-size textures lost a suit's pinstripes. Auto picks the light
  files on a phone-sized screen (shorter side under 600 pixels) or when the
  browser asks to save data; Settings → Display → 3D detail (Auto, Sharp,
  Light) overrides it. `tools/pack.mjs` makes the light copies for every
  new build; `tools/repack.mjs` made them from the files already packed
  (the raw Blender exports aren't kept). The officer whose name had two
  spellings under one recording: Hask is "Detective Sergeant Wendell Hask"
  in all ten cases now. The four recorded calls (Crake, Marr, Duquette,
  Achterberg) all say the full rank, checked by transcribing the audio, so
  the captions now match what's said; the three recordings written "Det.
  Sgt." have their caption text and word timings updated to the spoken
  words. Reyes, Purcell, Brightwater and Ferreira had the same split (only
  in the player's silent lines) and are spelled out the same way. No voice
  credits spent.

- **6 December 2026, 0.99.14.0.** Balance pass on difficulties 1, 2, 4 and
  5, so each step up is a little harder (Kelbo: "do 1, 2, 4, and roll it
  into 1.0"). Measured with `tools/lead-sets.ts` ("blind": a player
  picking leads by their teasers), the averages went from 52 / 47 / 44 /
  57 / 47 (difficulty 1 to 5, before both passes) to 81 / 71 / 65 / 64 /
  57. The stage 4 shared files went from 36 to 53 (R. v. Penhallow, the
  corner, was at 6). Cases below their target got the same levers as
  difficulty 3 (a prep day more where no line names the total, issue
  starting values, the player's evidence on the failing issue counting
  more); the easiest difficulty 4 and 5 cases (up to 96 blind) had starting
  values moved a few points against the player, never below the expert
  bot's 85%. Second-chance files by hand: the parkade's Crown chair gets
  more from the door camera and the key paint (47 to 65), the coat room's
  defence chair starts lower on self-defence (12 to 64), and the auger's
  Crown chair gets more from Gretchen's statement (42 to 53; it still
  needs both Toews and the auction). The night clerk (c1-06) only gets a
  prep day: leaning on "I tossed it" still loses, as Kelbo chose in
  playtest round 2. The two lowest left are second-chance Crown chairs,
  the auger (53) and the balcony (54).

- **6 December 2026, 0.99.13.0.** Balance pass on the difficulty 3 cases
  (Kelbo: "even 3 of 5 seems like a struggle"). The bots in `tools/bots.ts`
  tune a case by following every useful lead, which a player can't do, so a
  new tool, `tools/lead-sets.ts`, plays every set of leads a player can end
  up with. A player picking leads by their teasers won about 44% of the
  difficulty 3 cases, less than at difficulty 4 (57%), and about 33% of the
  Crown ones: most hung on two or three must-have leads, so one wrong pick
  lost the trial (R. v. Semenko, the referee, 7%). After the pass:
  65% on average, Crown 62%, defence 68%, every case 55% or more except the
  Crown chair of the auger second-chance file (42%, five leads for four
  days; one more day would hand over every lead). The levers, case by case:
  a prep day more in ten cases, issue starting values a few points the
  player's way, the player's evidence on the issue that kept failing
  counting 15 to 60% more, and by hand in three cases: the dashcam and the
  bank records give the garage fire a second road to "He set it" (the bank
  records now take a day), the tracker's tag account helps "He knew" and
  the dog text hurts less, and the bus shelter's toxicologist takes one day
  (its note and the player's line now say "A day"). No recorded line
  changed: c1-05 keeps four prep days because Crake's recorded debrief says
  "the four days". Difficulties 1, 2, 4 and 5 haven't had this pass.

- **5 December 2026, 0.99.12.0.** A Feedback form inside the game (1.0
  prep; Kelbo's pick: an in-game form that emails him). "Feedback" on the
  home menu, a third button on the docket's dock, and "Feedback on this
  case" under the verdict open the same form over the screen: what it's
  about (something's wrong, an idea, something I liked), the note, an
  optional name and email, and a box, ticked to start with, to include
  where the player is (the screen, the career's chair, stage and record,
  the build, screen size, main settings and browser), with exactly what
  goes shown under "What's sent with it". It posts to Longlight's
  contact-form Worker, which now takes the game's address too and labels
  those emails "On the Record feedback" (Kelbo.Website PR 449, deployed;
  the Turnstile check lists the game's address). The page policy allows
  Turnstile's script and frame and the Worker, nothing else new.

- **5 December 2026, 0.99.11.0.** Faster loading on phones (1.0 prep). The
  game's first download carried every case's full script (about 1.3 MB
  compressed, 5 MB to unpack), so a phone on a slow connection waited about
  7.6 seconds for the menu. Now it carries a short card per case
  (`game/rules/meta.ts`, made at build time by the `case-cards` plugin in
  `vite.config.ts`), and each case's file is its own download of about
  10 KB, fetched when the case is opened (`loadCase` in `game/cases.ts`;
  the case Continue would open is fetched early). The first download is
  0.16 MB. The voice list (`public/voice/timings.json`, 0.73 MB compressed)
  was fetched whole on the title screen just to know which lines have a
  recording; the build now splits it into `voice/recorded.json` (17 KB) and
  one word-timing file per group of lines (`voice/words/<group>.json`, a
  case's short id or `stock`), fetched by the court as it needs them
  (`game/voice/timings.ts`). The title screen's live room is skipped on 3G
  or slower, like Save-Data. Measured on an emulated mid-range phone: menu
  in about 2 seconds on a slow connection (was 7.6) and 0.6 on 4G (was
  2 to 2.7). A file that fails to download says so, with Try again.

- **5 December 2026, 0.99.10.0.** Bench mode's writing pass and last
  tuning (Kelbo: finish Bench mode). New scenes, text only
  (`cases/career/bench-scenes.json`), each played once over chambers: the
  appointment (the old mentor, then Chief Judge Claudette Pellerin swears the
  judge in), every court's review (promoted, passed over, late or
  cleared), the end of the term, a word from the judge's own court when a
  judgment is overturned, and a line from the Court of Appeal on the lead
  ground for each of the 13 kinds of error. Every bench line reread for
  legal sense; six fixes. The charge screen gains a pre-charge conference:
  counsel see the draft and say what they'd add or take out (usually
  right, sometimes arguing for their own side), and an error counsel
  raised that the judge let stand is never only slight. A careful judge's
  judgments now stand 90% of the time (was 88%), a random judge's 36%.
  `docs/BENCH.md` section 15.

- **5 December 2026, 0.99.9.1.** Voices for the 24 file pairs of stages 1
  and 2. 754 files through the Voice recorder (job
  `voice-jobs/otr-pairs.json`, about 75,300 credits, none failed): each new
  case's key moments, its witnesses' calls and three intake variants in
  d2-04, d2-08 and c2-03. 130 new speakers heard for the first time (39 from
  stage 1, 91 from stage 2). Picks by measurement only.

- **4 December 2026, 0.99.9.0.** Stage 2 file pairs. Slots 2 to 9 of stage
  2 now offer two files on each path, like stage 1's middle slots; the first
  file and the stage finale stay fixed. Sixteen new cases. Defence: Aasland v.
  Hrabok Powersports (a welded snowmobile sold as "no accidents"), Kachur (a
  slash in a Wednesday night hockey game), Grewal v. Gerwing (a rotten poplar
  through a garage roof), Babiuk (a tablet left on a bus), Hiltz (a pickup
  with the wrong kilometres), Nolin (stolen tools in a borrowed trunk),
  Belcourt v. Sundqvist Hill Tubing (linked tubes and a broken ankle) and
  Yakimchuk (a fire behind the Ferry Street Tavern). Crown: Enns (a sawn-off
  catalytic converter), Eberle (a roommate who takes back his sworn video
  statement), Goertzen (a fundraiser for a burned-out family), Semenko
  (threats to a seventeen-year-old referee), Kuzma (blood on a cannabis
  store's broken glass), Charpentier (fake police strobes on two night
  stops), Teichroeb (a sidewalk plow that didn't stop) and Wasylyshen (a
  switched diamond ring). Each has bench-only questions and bot win rates
  close to its partner's. Later scenes that named one file have a line for
  its partner (Crake's recalls in c2-05 to c2-09, d2-10, d3-01b, c3-03b,
  c3-05a). 91 new speakers cast in `cases/voices.json` (no voice reused);
  people added to the casting. The bench career now has 56 Provincial Court
  cases.

- **4 December 2026, 0.99.8.0.** Bench mode finished (Kelbo's call: finish
  it before the writing pass). From case difficulty 3, each ruling takes
  two taps: Sustained or Overruled, then the reason, from three (the
  right one, one that misreads the law, one from another ground). The
  judge says it in court; a right call for the wrong reason still stands
  but takes 5% off the points, and the result page shows each reason and
  the right one. Tuning: the balance tool now sits each case on its own
  seeds, as the game does (a careful judge was really at 74%, not 82%);
  with the model charge as the charge screen's starting point, the
  curative proviso, judge-alone reasons showing what the judge relied on,
  and losing sides skipping most appeals on slight grounds alone, a
  careful judge's judgments stand 88% of the time and a random judge's
  32% (targets 9 and 3 in 10). The bench's promotion bar is now 70% of the
  points, so a guessing judge no longer moves up on time. Appeals from
  other judges whose errors only add up together are scored at the
  strength of the whole. `docs/BENCH.md` section 14.

- **4 December 2026, 0.99.7.0.** Stage 1 file pairs (Kelbo: alternate
  cases so replays stay fresh). Slots 2 to 5 of stage 1 now offer two files
  on each path, like stage 3; the tutorial and the make-or-break stay fixed.
  Eight new cases: Bhullar (a snowblower off Swapline), Fediuk (a note on
  the wrong windshield), Lessard v. Beaulac (a photographer who missed the
  vows) and Redekop (a dog taken back over a fence) for the defence; Varden
  (voids on a bar till), Strathy (concert tickets sold twice), Kovacs (bear
  spray on a tow driver) and Hiebert (a lake cottage break-in) for the
  Crown. Each has bench-only questions and bot win rates close to its
  partner's. The file the player passes goes to Ruiz or Achterberg, rolled
  once from the firm seed. Intake scenes and later callbacks that named one
  file now have a line for its partner (`intake.variants`, `past:<case>`).
  Old saves keep the files they played. 39 new speakers cast, text only for
  now; their voice lines come with stage 2's. The bench career now has 40
  Provincial Court cases.

- **4 December 2026, 0.99.6.0.** More ways to look like yourself (Kelbo:
  neither of the two looks fit him). Ten new player looks from MakeHuman,
  with a real spread of build, height, skin, hair, age and presentation:
  tall and broad with a full beard, long braids, a fade with a beard, a
  petite blunt bob, glasses and a side part, a silver bob, grey hair and
  beard, a braid on a fuller figure, a slight short crop, and a lean goatee.
  On top of any look the player can pick one of ten hair colours, eight
  skin tones and, on the looks with facial hair, beard on or off; it's
  painted in the game, so no new files per choice (`otr.look` the body,
  `otr.look.tweak` the colours, both checked against the lists when read).
  The career screen's Look tab shows a live 3D preview (a still picture
  with 3D off), with an "In robes" switch. The look sits at the player's
  counsel table and, robed, in the judge's seat in Bench mode, with the
  hair, skin and beard carried through. New MakeHuman tools behind it:
  heavier and curvier builds, beards that hold up at a distance, glasses,
  garment recolouring. A headscarf was tried and left out (the free one
  doesn't fit and a hand-made one didn't look right); a beanie and a
  forearm tattoo were left out because court dress hides or forbids them.

- **4 December 2026, 0.99.5.0.** Bench mode, step 8 part two: chambers,
  the room. The chambers screen now sits over the judge's own chambers for
  the court they sit in: a small beige room at the courthouse for the
  Provincial Court (`chambers1`, from office2c's shell), a corner office
  high in the courthouse tower for King's Bench (`chambers2`, office3c's)
  and the same corner in walnut and limestone for the Court of Appeal
  (`chambers3`). A bookcase of bound judgments takes the record wall's
  place, and the game shelves a volume for each judgment in its court's
  binding. The gown hangs on a valet stand in the robed courts. The
  arms of Northmark are on the wall, and the mementos from the lawyer's
  career have their own shelf. Built by `stage2.py --chambers` and
  `stage3.py --chambers [--appeal]` (`art/office/chambers.py`), full bake.
  The rebake also fixes the arms over the Senior Crown's sofa (office3c),
  which were drawn inside out and showed black.

- **4 December 2026, 0.99.4.0.** Buttons that say what they do, everyone's
  role, and witnesses with faces of their own (player experience suggestion
  4, plus the MakeHuman faces Kelbo chose for later). Opening themes show
  "Strengthens: Identity"; issues show their plain question through the
  openings and on the Board, with the themes picked; a press shows its odds
  ("Good chance to land (about 8 in 10)") and "sympathetic: the judge won't
  like it" where that applies; each person's role shows under their name on
  their first line of a scene or trial (Bench mode too), on "Call" buttons,
  and in a Who's who of the people met so far. No rule changes
  (`pressChance` now lives in one place). Each of the 48 MakeHuman pool
  bodies has nine identity face shapes (nose, lips, jaw, chin, cheeks, brows,
  where the features sit, face shape), mixed per character from their cast
  id, so everyone who shares a body has their own face; `art/people/faces.py`
  draws the review sheet. Casting now prefers those bodies: 320 of the 424
  witnesses, accused and clients are on one (was 250), and every everyday
  Rocketbox woman's face plays just one character.

- **4 December 2026, 0.99.3.0.** Clean desk things in the three courtrooms.
  The papers on the counsel tables (seen from the home screen) showed as a
  flickering black-and-white smear: Poly Haven's loose sheets are flat
  planes laid exactly in the table's surface, so the dark baked patch under
  each sheet showed through it. They now sit 1 to 2 mm clear. The pen set
  floated in a stack over a pencil cup sunk to its rim; the pens, a pencil
  and an eraser now lie on the table. Props are exported with normals
  (smooth chairs instead of faceted ones) and packed with full-precision
  positions. Provincial, King's Bench and Court of Appeal rebaked so the
  old pen shadows are gone; home screen stills re-rendered.
- **4 December 2026, 0.99.2.1.** The rest of the extras: the last 25 witness
  calls are recorded (every call on the bench is now spoken), and the 15
  crowd and office talk sounds are on the asset host (cue sheet, credits and
  `docs/SOUND.md` updated). The whole job came in under Kelbo's 45,000
  credit cap.
- **4 December 2026, 0.99.2.0.** Voice and sound extras (Kelbo: "Run all 4",
  capped at 45,000 credits). 693 new voice files: the stage reviews and the
  three endings now play spoken, and the hiring lines have a play button;
  court clerks open court, call recesses and order, and adjourn; on the
  bench the player's old table has its own counsel's voice, counsel ask for
  recesses and agree to move on aloud, the appeal court answers the
  player's judgment and the other justices give their votes; and the office
  has quiet overheard chatter from the people in it. 25 of the 257 witness
  calls wait for what's left of the cap after the crowd sounds. The crowd
  and office talk cues are wired (the gallery hushes, stirs, whispers,
  answers the verdict and leaves; offices get background talk) and play
  once their files are on the asset host. `docs/VOICE.md`, `docs/SOUND.md`.
- **4 December 2026, 0.99.1.0.** Player experience suggestions 1, 2, 3 and
  5 (Kelbo's picks from the suggestions doc).
  - **Sound** (2): Kelbo chose ElevenLabs for all of it, capped at 63,000
    credits; 24,779 were used. Ten room tones and weather beds, 25 effects
    and 19 pieces of music (a theme, one per stage, three trial beds that
    follow the issues board, stings, three endings, credits, the bench),
    on the asset host under `ontherecord/sound/`. Settings gains Sound
    effects and Music sliders. `docs/SOUND.md`.
  - **Objections** (1): stage 1 keeps the full "Object before the answer?"
    prompt on every question (Kelbo's round 2 call). From stage 2 it folds
    into the line: Next lets the witness answer, Object opens the grounds.
    No rule changed.
  - **Promotions and the ending** (3): a stage review plays line by line
    over the office, then the promotion with its sting, the walk into the
    new office and its name plate on the door. The ending plays the
    mentor's scene, a walk through the suite, the record wall and the
    credits. Both stay written on the docket, with "Watch it again".
  - **A career per chair** (5): the Defence and Crown careers keep their
    own saves (`otr.career.defence`, `otr.career.crown`, with `otr.slot`
    naming the one in play; the old `otr.career.v1` moves into its chair's
    slot once). The home menu offers the other career once it has begun,
    and starting over, or loading a code, replaces only that chair's career.

- **4 December 2026, 0.99.0.0.** Bench mode, step 8 part one: the 3D
  bench. In a sitting the player's own look sits in the judge's seat, in
  the robes of King's Bench and the Court of Appeal (a suit in Provincial
  Court, like its judges). New cameras from the judge's chair in every
  courtroom (`chair`, `chair_witness`, and `chair_jury` in King's Bench):
  the bench's own lines and every call the player makes are seen from
  there, out over the counsel tables or turned to the witness box, the
  charge faces the jury, and the player's own body is hidden while the
  camera is in their eyes. On a narrow phone the chair view keeps the
  counsel who last spoke in the picture. The result page closes on the
  player at the bench. Cues from a Court of Appeal panel now read "The
  bench", not "The jury". The cameras are in `art/court/*.py` and written
  into the manifests by hand to match (`--manifest-only` gives the same).

- **4 December 2026, 0.98.0.0.** Bench mode, step 7: the screens, first
  pass. Once the lawyer's career is over, "The bench" on the home menu
  opens chambers: a tab per court, the case that needs you now, every
  judgment with how it fared, and the bench record. A sitting has the
  motions (what each side can point to, grant or deny), the trial in the
  courtroom with Sustained or Overruled and the step-ins in the moves
  panel, a bench book, then the findings with reasons, the jury charge or
  the Court of Appeal vote, and the result with the appeal and every ruling
  marked right or wrong. Appeals from other judges are one page: the
  record, the grounds and the vote. Played through on a phone-sized screen
  in all three courts, with 3D on and off.

- **4 December 2026, 0.97.0.0.** Bench mode, step 6 part two: appeals
  from other judges, in the engine. Ten trials from both trial courts come
  up to the Court of Appeal, played below by the case's own trial judge at
  their error rate, so the mistakes are real ones. The side that lost
  appeals; the player presides with two other justices and votes on each
  ground: could this error have changed the result? Two come before each
  written appeal, so the bench career's last court sits 15 appeals. Step 6
  is done; the screens (step 7) are next.

- **4 December 2026, 0.96.0.0.** Bench mode, step 6 part one: the Court of
  Appeal seat, in the engine. The bench career's last court now has a
  docket: the five written appeals, with the player presiding. The player
  puts or passes the presiding justice's questions, then votes on each
  ground with a reason from the hearing. The vote is one of three: it
  decides a split court, and an outvoted player's dissent is read out.
  Nobody reviews the Court of Appeal, so the vote is scored on whether it
  got the result right. Appeals from the AI judges' trials come next.

- **4 December 2026, 0.95.0.0.** Bench mode, step 5: the judge's career,
  in the engine. Once a lawyer's career is over, the bench opens in
  Provincial Court (the 32 stage 1 and 2 cases from both paths), then the
  Court of King's Bench (the 51 stage 3 and 4 trials), then the Court of
  Appeal (its cases come in step 6). Promotion uses the career's rules: half
  the points on offer and the court's last case upheld on appeal, or the
  second-chance files and up late. The bench career saves with the career,
  checked field by field like the rest of a save. A careful judge bot is
  promoted on time out of both trial courts in 9 careers of 10.

- **4 December 2026, 0.94.0.0.** Bench mode, step 4: running the
  courtroom, in the engine. Besides ruling on objections, the judge can
  now tell counsel to move on (right for a question that moves nothing or
  for badgering a sympathetic witness, wrong for cutting off a line that
  was going somewhere), grant or refuse a recess, and warn a side that
  keeps asking improper questions nobody objects to (once warned, it
  stops). Each wrong step-in is a ground of appeal for the side it hurt,
  and a fairness count makes too many step-ins against one side a ground
  of its own. About four moments a trial; a careful judge calls 97% of
  them right. Screens come in step 7.

- **4 December 2026, 0.93.0.0.** Bench mode, step 3: charging the jury, in
  the engine. After the closings in a jury trial the judge builds the
  charge from a list of instructions: the ones this trial needs (worked out
  from the record: did the accused testify, was a witness impeached, did
  counsel argue a point the evidence didn't support) and three that sound
  right but are wrong. The charge changes what the jury does, not just the
  score: a missing burden of proof lowers the bar, a missing lesser offence
  leaves guilty or not guilty, a wrong word on silence leans the jury to
  the Crown. Each gap or wrong instruction is a ground of appeal, weighed
  by asking whether the jury would have decided differently with it put
  right. A careful judge's jury verdicts stand 75% of the time, a random
  judge's 11%. Screens come in step 7.

- **4 December 2026, 0.92.1.0.** The night clerk (*R. v. Vantassel*, the
  Crown's stage 1 make-or-break) a touch easier (Kelbo). Four numbers: the
  couch video's unchecked timestamp moves Who by 4, not 6; Marr's "Before
  the caution" moves Who by 4 on cross and 3 in closing, not 6 and 5 (it
  still costs the knife 6); "Curved like a hook" in closing is worth 7, not
  6. Bots (1,000 runs each, expert / average): lineup and phone, no car
  statement, 100% / 98% (unchanged); lineup and jacket without the phone
  84% / 64% (was 84% / 43%); leaning on "I tossed it" 17% / 17% (was 0%);
  "I tossed it" with the phone records still 0% (the knife falls); no prep
  0%. The cheapest-first bot row reads the notebook and uses it, so it now
  wins 15% instead of never. Defence case 6 (*R. v. Brandvold*) checked and
  left alone: planned prep wins 80% / 68%, no prep loses. A test in
  `tests/playtest-r2.test.ts` keeps those shapes.
- **4 December 2026, 0.92.0.0.** Bench mode, step 2: judge-alone verdicts
  with reasons, and the bench book, in the engine. In a judge-alone trial
  the issues board stays hidden; the judge reads a bench book of the
  evidence by issue (which side each piece helps, no numbers), finds each
  issue proved or not, and gives one or two reasons from a list that mixes
  the evidence with struck answers and points counsel never proved. A
  finding the evidence can't support, or a reason that isn't evidence, is
  an error the losing side can appeal; a criminal acquittal can only be
  appealed on a bad reason, as in real appeal law. A careful judge's
  judge-alone judgments stand 89% of the time, a random judge's 20%.
  Screens come in step 7.
- **4 December 2026, 0.91.0.0.** Playtest round 2 fixes (Crown path,
  findings 21 to 34), with Kelbo's calls on 25 to 28. A Crown appeal now
  reads from the Crown's side (an acquittal set aside, old saves fixed).
  Stage 1 teaches objections: the first right one of each trial stands;
  evidence a motion covers can be objected to at trial if the motion was
  never argued; the judge always says why. The make-or-break is tagged on
  the docket and the plea offer, the docket shows the stage's points
  against its bar, and the review opens right after the case. A
  withdrawal pays a full partial only when it's fair (investigated, and
  careful play would lose); otherwise a quarter. Win both second-chance
  files and the late mark is cleared (a `cleared` scene per review, text
  only). Starting meters say "what the file already shows". Debrief lists
  only leads you saw and witnesses who testified, with "Show more"; deal
  results read as results ("Plea to ...", `offer.result`); the Log drops
  raw rulings and decimals; "Leads 5 · 2 new"; the appeal grounds page is
  dark glass over the office; "More below" on the verdict; the docket fits
  stage 2 at Large text; long issue and case names wrap at 360 px. One
  shared texture transcoder for every 3D screen (round 2 saw failed loads
  when changing screens; three.js warned of piled-up loaders). Night clerk:
  no "Exactly what Tomasz described" before meeting him, and Marr only
  attacks the knife search once the knife is in evidence.
- **4 December 2026.** Listed on longlight.games (Kelbo), ahead of 1.0,
  as the studio's spotlight game: the `noindex` tag is gone from the page,
  `robots.txt` lets search engines in, and the site's Longlight Passport now
  reads the stamp through `public/passport-stamp.html`. No version change:
  nothing in the game changed.
- **4 December 2026, 0.90.8.0.** Voice: the last 1,215 key-moment files
  (about 119,700 credits, `eleven_v4`, no overage): the defence's stage 3
  cases (`d3-*`), the stage 3 second-chance files, stage 4 and its
  second-chance files. Every key moment in the game is now voiced (3,019
  files, timings in `public/voice/timings.json`, a credit line each). Most
  went through the regular ElevenLabs API with a new by-hand Voice recorder
  workflow in `longlight-assets`, since Flows has a daily cap; same voices,
  model and mp3 settings, and the word timings match. Ben Liang recast to
  Exodus (old voice gone from the library) and Justice Ivanova to Aurora
  (her voice id was broken).
- **4 December 2026, 0.90.7.0.** Bench mode: bench-only questions for
  stage 4, the last stage. 35 improper questions across 9 of the 10
  stage 4 trials, about 4 rulings a trial, about half to be sustained.
  Every trial in the game now gives the judge real rulings to make.

- **4 December 2026, 0.90.6.0.** Bench mode: bench-only questions for
  stage 3. 158 improper questions (hearsay, speculation, leading) written
  across all 42 stage 3 cases and both shared files, so a judge gets about
  4.4 rulings a trial instead of about 2, and about half should be
  sustained. Each line was measured with the judge bots, and lines counsel
  never got round to asking were cut or moved. Career trials never see
  them. Across the whole game a careful judge's judgments now stand 92% of
  the time, a random judge's 36%.

- **4 December 2026, 0.90.5.0.** The firm's name on the stage 4
  reception wall no longer gets cut off at the sides on a phone. The
  reception shot (`placeFor` in `game/render/office.ts`) steps straight
  back, up to 1.8 m into the open floor, when the screen is too narrow to
  show the whole sign, and a long name that would end up small is set on
  two lines, broken at the space nearest the middle (`signMaterial`).
  Wide screens keep the designed shot.
- **4 December 2026, 0.90.4.0.** Hand gestures (Kelbo's "B" on the 3D
  card). Whoever speaks now moves their hands in time with the line:
  `game/render/gestures.ts` plans a few gestures from the words and when
  each is said (recorded timings for voiced lines, else the same guess the
  mouth uses, `wordTimes` in `game/render/visemes.ts`). A flat hand sweeps
  on "no", "not" or "never"; a palm offers on "this", "that", "exhibit" or a
  question; a hand goes to the chest on "I" or "we"; open palms or small
  beats otherwise. About one phrase in four goes by with no gesture, and a
  line always gets the same gestures. They layer over the sitting or
  talking pose on both kinds of skeleton (Rocketbox and MakeHuman), bigger
  when seated so the judge's hands clear the bench, with a small head nod
  on each beat.
- **4 December 2026, 0.90.3.0.** Bench mode: bench-only questions for
  stage 2, 80 of them in 21 of the 22 cases (Swallow already had plenty
  of improper ones). A stage 2 trial from the bench now gives about 3.9
  rulings (was about 2, all of them baseless objections), 46% of them to
  be sustained. Career trials unchanged.
- **4 December 2026, 0.90.2.0.** Bench mode: bench-only questions (Kelbo's
  choice), so a judge has enough to rule on. `"bench": true` on a testimony
  or cross line makes it an improper question that only AI counsel ask, and
  only in front of the player's bench; career trials never offer it, so
  career balance is unchanged. The validator checks each has a ground,
  isn't a leading cross line, and that nothing depends on it (rules in
  `docs/CASE-FORMAT.md`). Written for 13 of the 14 stage 1 cases (48 questions; the last already had plenty of improper ones).
  In front of a new judge both tables object more (80% of improper
  questions, 12% of proper ones) and risk improper questions more readily.
  Stage 1 now gives about 4.2 rulings a trial, about half of them to be
  sustained (was 1.6). Stages 2 to 4 next.
- **4 December 2026, 0.90.1.0.** People framed properly in every court
  shot (Kelbo: no faces or bodies randomly cut off). On each cut,
  `game/render/framing.ts` nudges the room's camera: the speaker (or the
  witness under cross-examination) stays whole, head to mid-chest, inside
  the gap between the trial's top and bottom panels (`trialGap` in
  `game/ui/play.ts`); nobody else's face is left half off the edge of the
  screen; and when a nearer head blocks the witness (counsel's head in the
  over-the-shoulder cross shots on a phone), the camera steps up to 45 cm
  aside. It turns at most 12 degrees and widens the lens at most by half,
  keeping as close to the designed shot as it can, and eases to a new
  framing when the panels open or close. About 10 ms per cut with a full
  King's Bench.
- **4 December 2026, 0.90.0.0.** Bench mode, step 1: the player as judge,
  in the engine (no screens yet). `game/rules/bench.ts` sits any trial case
  from the bench: AI counsel at both tables (the player's usual chair gets
  a seeded style and preparation), each side may bring a motion, and the
  trial stops only for the judge's rulings (`Trial` with the `bench`
  option; `{ type: 'rule', sustain }`). Wrong calls are errors (two new
  kinds, `bad-objection-sustained` and the motion errors), the losing side
  appeals them, and the judgment stands, stands with a harmless error, or
  is overturned. `node tools/bench.ts` sits every case with four judge
  bots. Rules in `docs/TRIAL-RULES.md` "Bench mode". Finding: the cases
  hold under one improper question each, so a judge rules on about 1.6
  objections a trial; how to give the bench more is a question for Kelbo.
  Career trials play exactly as before (the opposing counsel code now takes
  the side it plays, defaulting to the opponent).
- **4 December 2026, 0.89.8.0.** People in the public gallery. Each
  courtroom's gallery benches now have a seat mark on every place
  (`kit.gallery_marks`; King's Bench 64, Provincial 36, Appeal 42), and
  `tools/casting.ts` fills each case's gallery from the 57 light juror
  bodies in their own colours (`art/people/gallery.json`): three to five
  in the Provincial Court, six to nine in King's Bench, two to four in the
  Court of Appeal, front rows first. Never the case's own jurors or a body
  a witness plays, and the cases next to each other show other faces where
  they can (562 spectators in 94 galleries, every juror body used 9 or 10
  times). They load in the background after the witnesses, watch whoever
  is speaking, and now and then one shifts, nods or leans in (the jury
  still moves only on its cues). They show behind counsel in most shots.
- **4 December 2026, 0.89.7.0.** Livelier office staff in the stage 4
  suite. Each of the staff now goes about their day at their desk: working
  at the screen (sometimes leaning in), reading the papers beside them
  (looking down to take notes), glancing at a colleague (sometimes with a
  nod) and looking off to think, each for their own few seconds. When the
  player walks over (the staff, reception or door shot), most of them look
  up at the camera, each after their own moment, and glance up now and then
  while the player stays. There's no typing clip: it's done with where they
  look and the reactions Person already has, with the head doing more of
  the looking than in court (`Person.headTurn`). Only while the office is
  live, not behind the menus (`game/render/staff-life.ts`).
- **4 December 2026, 0.89.6.0.** 18 more jurors, lighter copies of the
  new pool faces (13 women, 5 men; not the lab coats or overalls), so 57 in
  all. Every jury was reseated: all 57 sit somewhere, and no juror now sits
  in a neighbouring jury case (5 did before). Witness casting is unchanged.
  Each new juror is about 560 KB.
- **4 December 2026, 0.89.5.0.** 24 more faces in the witness pool, all
  MakeHuman (CC0): 12 middle-aged women, 6 middle-aged men, 3 older women
  and 3 older men, where faces repeated most (155 middle-aged women had
  shared 9 bodies). Seven more free community garments came with them:
  jeans, cargo pants, a long skirt, a tiered skirt, two lab coats and work
  overalls. A new `coat` part goes over the top and trousers
  (`tuck_under_coat` in `art/people/makehuman.py`, which keeps a shirt's
  sleeves and collar inside by the coat's own surface). Lab coats are the
  `doctor` uniform, and overalls a new `trades` uniform (mechanics,
  electricians, plumbers, foremen and the like), never worn by the accused
  or a client. Every witness, accused, client and jury was recast: 83 of
  the 87 pool bodies are now in use (61 before), the busiest face plays 9
  characters instead of 12, and still no body repeats in neighbouring
  cases. Tried and dropped: a hooded cardigan (the hood stays up), a
  zebra-print dress and a leather tee.
- **4 December 2026, 0.89.4.1.** Save safety (studio security cycle). A
  case in progress inside a pasted code or a hand-edited phone is now checked
  before it's kept: the dice state, stage, days, found and followed lists,
  notes, theory, motion, offer, trial and result must be the right kind of
  value (`runShapeOk` in `game/rules/career.ts`), or that case is dropped and
  the finished cases stay. Before, a broken one made Continue stop silently
  on an error. A code over 5 million characters is refused without being
  read (`MAX_CODE`). Tests in `tests/save-safety.test.ts`, including a real
  case kept at every stage.
- **4 December 2026, 0.89.4.0.** Voice: 498 more key-moment files (59,798
  credits, `eleven_v4`, no overage): the rest of the Crown's stage 3 cases
  (`c3-03a` to `c3-10b`). Audio on the asset host under
  `ontherecord/voice/`, timings in `public/voice/timings.json` (1,804
  lines), a credit line each. Two of `c3-10b`'s shared "hold" lines come
  with the next batch: ElevenLabs' Creator plan stopped at its daily
  generation cap, so the rest records over the next days.
- **4 December 2026, 0.89.3.0.** Livelier people in court. When someone
  new speaks, everyone in the room turns to them as people do: a short pause
  (often with a blink), the eyes first and the head after, each person at
  their own pace, instead of every head snapping round at once. Eyes make
  small flicks around the face they're watching, and every few seconds
  each listener glances at the judge, a counsel or the witness for a second
  or two, then back. Whoever is speaking glances now and then at the judge
  or the jury. Glances only ever go to people in the hearing, never off
  into space, so they can't be mistaken for a juror's "restless" reaction,
  and jurors get no random nods or shifts: those stay the jury's clues
  (`steerGaze` in `game/render/person.ts`, `glance` in
  `game/render/court.ts`).
- **4 December 2026, 0.89.2.0.** Voice: 580 more key-moment files with
  December's credits (53,744 credits, `eleven_v4`): the rest of stage 2
  (`c2-03` to `c2-10`, `d2-06` to `d2-10`), the second-chance files
  `sc1-01` and `sc1-02`, and stage 3's first four cases (`c3-01a` to
  `c3-02b`). Audio on the asset host under `ontherecord/voice/`, timings in
  `public/voice/timings.json`, a credit line each. Solberg (`c2-04`) recast
  to Julie Schneck: her old voice is gone from the library. Note for the
  case writers: the shared line `stock.crake.call.hask` is written "Det.
  Sgt." in one case and "Detective Sergeant" in another; the recording says
  the full rank and its captions follow the game's text.

- **4 December 2026, 0.89.1.0.** The client's own story (Kelbo's fifth pick
  from the playtest). Staying silent still costs the accused nothing, but 22
  defence files that had no argument resting on the client's testimony now
  have one, written from what the client says on the stand (d1-01's "A
  temper, not a plan", for example). Win rates for the bots didn't move; the
  one that did, s4-05a, has its new argument at −2 instead of −3. A test
  keeps every future defence file the same way.

- **4 December 2026, 0.89.0.0.** Four of the playtest's design calls, as
  Kelbo chose them. Closing arguments say "On the record" or "Not yet" with
  what's missing, at closing and in the On the record drawer. The judge gives
  a one-line reason after every ruling (text only, nothing to record), and a
  wrong objection costs 3 patience in stage 1 instead of 5 (the bots' win
  rates on all 16 stage 1 files didn't move). A "What you missed" page
  follows a loss (a button after a win). A phone held sideways shows "Turn
  your phone upright", and the installed app locks upright on phones. The fifth
  pick, the client's own story, followed in 0.89.1.0.

- **4 December 2026, 0.88.1.0.** MakeHuman people build on GitHub. Build 3D
  gains two jobs: `makehuman` (every MakeHuman person: the staff, the
  justices, the MakeHuman pool) and `jurors` (all 39 jurors). Each installs
  MPFB and the CC0 asset packs with `setup_makehuman.py` (pinned and
  checked) first. Thinning MakeHuman clothes to make the files smaller was
  tried and dropped: about 11% smaller, with a visible seam at the collar.
- **4 December 2026, 0.88.0.0.** Playtest round 1 fixes (defence path,
  findings in Kelbo's report). New **Pin** move: when you hold an
  impeachment but the Crown never asked the question it needs, ask it
  yourself on cross (1 action), then impeach. Player only: opposing counsel
  impeaches only what your witness actually said, which keeps the Crown path
  balanced. Exhibits speak through the witness on the stand (Thibodeau now
  describes his own phone video; new lines for Natarajan and Bly in d1-02,
  validator rule added). Opposing counsel asks its questions in story order
  (`TUNING.storyOrder` 0.6; out-of-order directs fell from 56% to 19%); that
  moved one case, so s4-01a's `gave` start went from 85 to 83 (expert 87%,
  average 63%). The log now says when a cross is skipped for lack of
  actions, when a side has no witnesses, and when a question is covered by
  an answer; notes start with a capital and never double quotes. Closing
  arguments you couldn't have proved are hidden, and unbacked motions say
  so. Phone fit: the moves panel scrolls with its button pinned, the camera
  aims at the gap above the panels, the docket's "Open the file" sticks, and
  the duplicate Log button is gone. Also: "New" leads, a confirm before
  leaving investigation early, "Career loaded" after a load, "All lines"
  remembered, the board's help explains every term, and d1-05's recall line
  reads properly. The five design calls (closings, silent client,
  objections, phone rotation, a "what you missed" page) are with Kelbo.

- **4 December 2026, 0.87.0.0.** Jurors from the pool. The same twelve
  jurors used to sit in every jury trial. Now 39 jurors (18 women, 21 men)
  are lighter copies of the everyday pool bodies (`"juror"` entries in
  `art/people/cast.json`; the MakeHuman ones get faces of their own and are
  thinned to about 12,000 vertices), and `tools/casting.ts` seats twelve for
  each jury case in their own colours (`art/people/juries.json`): five to
  seven women, never on a body a witness plays in that case, and as few of
  the same faces as it can in the next jury case. Seated people everywhere
  now sit in their chairs: Rocketbox's seated clip held the hips 82 cm up,
  which looked half standing, so the hips come down to 62 cm and long legs
  sit further back (`Person.place`).

- **4 December 2026, 0.86.1.0.** Carpets that read as carpet. Every carpet
  in the game showed almost black. Two causes: the game's tone curve (ACES)
  crushed dark colours where the Cycles previews use AgX, and the carpet
  photo itself is very dark (it averages about 3.5% brightness), which
  Cycles hid with the carpet's faint shine. The game now uses AgX at the
  previews' exposure, and every carpet uses an evened, grey copy of the
  photo (`kit.even_texture`) so its tint sets the colour. The nine rooms
  with carpet were rebaked, and the home screen's two still pictures re-rendered.

- **4 December 2026, 0.86.0.0.** The firm's staff in 3D. Orla Ishikawa,
  Obi Abara, Zofia Brandao and Lucien Halasz each have a 3D person made with
  MakeHuman, and whoever the player has hired sits at their desk in the
  stage 4 suite (`OfficeView.setStaff`); a desk stays empty until its owner
  is hired. Seated people are settled into their chairs: feet on the floor,
  hips over the seat, whatever their height.

- **4 December 2026, 0.85.0.0.** Stage 4 has its own office: the firm's
  top-floor suite (`art/office/stage4.py`, room "office4", the same for both
  paths). The corner office has glass on two sides over Carrow, with the
  desk, the case board, a sofa, the bookcase of mementos and the record
  wall. Through a glass wall is the boardroom, its long table under the same
  view. Through the door are four staff desks facing the office, and
  reception, where the firm's name the player chose is written in bronze
  letters on a limestone wall, with "Barristers & Solicitors" under it
  (drawn live by `OfficeView.setSign`, so renaming the firm changes it).

- **4 December 2026, 0.84.0.0.** Appeals are heard in the new Court of
  Appeal room instead of the borrowed Provincial Court. The four justices
  (Strathearn, Holmgren, Kalsi and Ivanova) have their own 3D people from
  MakeHuman, in gowns, and the three on each panel sit at the bench with
  their own close-ups. The hearing opens on a shot of the whole panel,
  counsel step up to the lectern to speak, and a fresh-evidence witness sits
  in the small witness box. Robes now fit MakeHuman bodies too
  (`art/people/build.py` takes a rig), and a cast entry can set its own skin
  tone (`skinColour`).

- **4 December 2026, 0.83.5.0.** Every room's textures fixed: the build
  script mapped every surface as if it were a side wall, so floors, ceilings,
  desk tops and back walls showed smeared stripes instead of stone tiles,
  carpet and wood grain (`art/lib/kit.py`). All nine rooms rebuilt at final
  quality, and the home screen's two pictures re-rendered from the new
  Provincial Court. The Court of Appeal room is built and baked
  (`art/court/appeal.py`): a three-section oak bench for the panel, a
  limestone wall under a skylight, a lectern between the counsel tables, a
  seat for the appellant (no dock) and a small witness box for fresh
  evidence. The game starts using it in the next version.
- **4 December 2026, 0.83.4.0.** The Longlight Passport: the career keeps a
  small stamp (cases, wins, partial wins, losses, record points, stage) under
  `otr.passport` every time it saves, and Credits has an **Add to Longlight
  Passport** button. `game/ui/passportStamp.ts` and
  `public/passport-stamp.html` are the studio kit, copied in unchanged but
  for the page's key.

- **4 December 2026, 0.83.3.1.** Studio security setup (no change to play):
  the built page carries a Content-Security-Policy
  (`scripts/page-policy.mjs`), every saved career and pasted code is rebuilt
  field by field before use (`tidyCareer`), the cookieless visit counter is
  on like the other Longlight games, Dependabot proposes one grouped
  update a month (npm and the workflow actions), and `.env` files are
  git-ignored.

- **4 December 2026, 0.83.3.0.** 24 new people with faces of their own
  join the shared witness pool (MakeHuman, free, CC0): old, middle-aged and
  young women and men in sweaters, polos, a turtleneck, a shift dress,
  suits and a skirt suit, with six new community hairstyles. Each character
  who borrows one still wears their own top, bottom and hair colour. The
  pool is now 63 bodies and casting was redone: 424 characters on 61 of
  them, and the same body never appears in neighbouring cases (19 times
  before). Fixes on the way: skin and waistbands no longer poke through
  the clothes, and the build can run several people at once safely.

- **4 December 2026, 0.83.2.0.** The issue strip fixed on phones (Kelbo:
  long issue names such as "The teller's identification" ran into each
  other and the change badges sat on top of them). On a phone each issue is
  now its own row, in four columns that line up: name, meter, number, and a
  slot of its own for the "+4" change, so nothing overlaps; names fit in
  full at 360 px. On a PC the issues stay side by side, with a wider strip.

- **4 December 2026, 0.83.1.0.** New faces from MakeHuman (free, CC0):
  `art/people/makehuman.py` builds a talking person with a face of their
  own from a short description in `cast.json` (age, sex, background, build,
  skin, hair and colour, clothes), with the same lip-sync and face shapes
  and the same motion-capture clips as the Rocketbox people, so the game
  treats both alike. A free wardrobe of real suits, sweaters, dresses and
  shoes from the MakeHuman community (`art/people/mh-assets.json`). One
  preview person on the 3D test page. Fixes on the way: a person in many
  parts moves the face shapes on all of them (lashes now blink with the
  lids), and eyes the clip holds still no longer spin when they look at
  someone.

- **4 December 2026, 0.83.0.0.** The trial's numbers made clear (Kelbo
  found AP and points confusing: they seemed to jump at random, in separate
  tallies). AP is now **actions**: a row of dots under your move, filled for
  what's left in this part of the trial, with each move's cost on its button
  ("1 action"). When a part starts (each side's case, then closing) the
  subtitle says how many fresh actions it brings and why ("3, plus 2 for
  each of 2 witnesses, plus 1 for the judge's patience") and that left-overs
  don't carry over. The issue meters and the patience pill now move in step
  with the line that moved them, not all at once when you tap, with a
  "+6" beside the number and chips under the line ("▲ Identity +8 · bad for
  you", "Patience −7 · objection overruled"). The Board drawer has "How the
  numbers work" for actions, issues, patience and record points. Closing
  "points" are now "arguments". The verdict shows what the case paid
  (Record points: Win 10 · Partial 4 · Loss 0, yours ticked), and the offer
  says its record points against a win. The rules log a `budget` on each
  phase and a `tally` entry for every patience change; nothing else in the
  rules changed.

- **4 December 2026, 0.82.0.0.** Menus over 3D: the verdict, the last
  screen in the plan. After a trial the courtroom stays behind the result
  with the camera held on the judge; after a deal or a withdrawn charge it's
  your desk. The result is three short pages: the stamp with your points
  and the appeal card, how the issues landed with the memento for your
  office, and what people said (with their voices). A phone pages through
  them with dots and Next; a PC shows the first two side by side with
  "What they said" one tap away, and the way home is always there.

- **4 December 2026, 0.81.1.0.** The courtroom seats the shared-pool
  people: every witness takes the stand and the accused sits in the dock
  (or a civil client at counsel's table) in their own pool body and
  colours, in both the Provincial Court and King's Bench. `courtSeats`
  reads `people/casting.json`; the recurring cast keep their own people.

- **4 December 2026, 0.81.0.0.** Menus over 3D: the trial. The courtroom
  fills the screen; each line plays as a subtitle with a nameplate while the
  room cuts to the speaker, and your move shows as a few buttons once the
  lines have played (Next, or Skip to my move). A slim strip along the top
  shows each issue against the line it must reach; Record, Board (the full
  meters, the jury or the bench) and Log (every line, plus a Text only
  switch) open as drawers. The verdict now plays in the courtroom before
  the result page. With 3D off the same lines step through on a tap over a
  plain backdrop. `CourtStage` (`game/ui/court-stage.ts`) drives the subtitle
  box instead of its own caption.

- **4 December 2026, 0.80.1.0.** 3D bodies for every witness, accused and
  civil client (424 characters) who doesn't have their own person. They
  share a pool of 39 Rocketbox bodies, and each character wears their own
  top, bottom and hair colour so a body reads as someone new in each case.
  `tools/casting.ts` picks the body: same sex, children only for children,
  uniforms only for police, security, doctors, paramedics and cooks, older
  people on bodies whose hair can go grey, never one body twice in a case,
  and kept apart between neighbouring cases (`art/people/casting.json`).
  `art/people/looks.py` writes a mask per body saying what is shirt,
  trousers and hair, and `game/render/person.ts` recolours them, keeping
  skin, shoes, stripes and belts. See anyone on the proof page with
  `?proof=1&as=<id>`. The courtroom seats them next, after the trial
  screen's rework lands. Kelbo chose this, with new MakeHuman faces to
  follow, on 4 December.

- **4 December 2026, 0.80.0.0.** Stage 3's second-chance files, so a
  player passed over at the end of stage 3 now plays two shared files
  before the late promotion, as in stages 1 and 2. Both are King's Bench
  jury trials at difficulty 4, from either chair. *R. v. Vandergrift*
  (`sc3-01-the-fuel-tank`, Fairweather; Duquette or Marr): a farmer east of
  Greyhorn catches a fuel thief at 3 a.m., ties his wrists with baler
  twine and holds him face down for ninety minutes while the only police
  car in the district drives seventy kilometres. The arrest was lawful;
  the jury decides whether he went past it, and whether the shotgun ever
  touched the thief's head. *R. v. Gorecki* (`sc3-02-the-leaver-job`, Rao;
  Achterberg or Haldane): a fired IT manager logs back in at 1:47 a.m. to
  get his daughter's photos, and at 2:00 a cleanup job he wrote wipes the
  company's jobs, dispatch and payroll. His own account owned the shared
  folders, he took out the safety check in January and joked about it,
  and the new IT firm saved his script and filled its archive drive that
  Friday evening. Each file has a lesser verdict (confinement only; the
  login only). Balance (bots, 300 runs, planned expert): Vandergrift 72%
  defence and 79% Crown; Gorecki 84% defence and 79% Crown; with no
  preparation the defence never wins outright and the Crown almost never gets a
  full conviction. Eight new characters cast from free library voices (no
  credits spent). New places: Kesteven Mechanical, Northgate Managed IT.

- **4 December 2026, 0.79.0.0.** Stage 2's second-chance files, so a
  player passed over at the end of stage 2 now gets two shared files
  instead of going straight through. Both play from either chair in
  Provincial Court, judge alone, difficulty 3. *R. v. Aasen*
  (`sc2-01-the-auger`, Bergeron; Crake or Haldane): a son takes back his
  late father's grain auger from the neighbour who bought the farm, three
  weeks after the buyer's deadline, cutting the padlock at 1:40 a.m. Theft
  needs no claim of right: did he honestly believe it was still the
  family's, after his mother's "take whatever you want" and the buyer's "no
  rush"? *R. v. Boychuk* (`sc2-02-the-balcony`, Okafor; Achterberg or
  Feist): a dog left on a seventh-floor balcony at minus thirty-eight when
  the sitter's car won't start. The charge's twist is the rule that a
  failure of reasonable care proves the suffering was wilful unless there's
  evidence to the contrary; the owner's late-night call to the building's
  answering service is that evidence, and its recording ("she can't be out
  there all night") cuts both ways. Balance (bots, 300 runs): Aasen 85%
  defence and 77% Crown with planned prep; Boychuk 86% defence and 82%
  Crown; no prep loses in every chair. Eight new characters cast from free
  library voices (no credits spent). New places: Pasichnyk Auction
  Services, the Pellam feed mill, the Whitlock, Nightline Property
  Services, Northmark Animal Protection.

- **4 December 2026, 0.78.1.0.** The accused is in the dock again on the
  defence path: from stage 2 on, cases name the defence client "your client",
  not "the accused", so the 3D court left the dock empty. A civil client now
  sits beside their own counsel instead. The people builder reads each
  Rocketbox avatar's own texture names, so the professions with unusual names
  (the chef, the military uniforms) build too, ready for the witness pool.
- **4 December 2026, 0.78.0.0.** Menus over 3D: the docket, intake, investigation, pretrial and career.
  Kelbo asked for less scrolling and more menus over the 3D rooms, and
  approved the mockups (`docs/MENUS.md`). The docket was about 15,000
  pixels tall on a phone; now it's one screen: a case folder over your
  desk in the office, with a tab for each stage (plus Firm and Extras),
  the front page showing whatever needs you now (the case in progress,
  the next file, two files to choose from, a junior or hire to pick, a
  stage review), and file tabs stamped Won, Partial or Lost. Choices
  show as short cards that open in full before you commit. One office
  stays loaded behind the menus (`game/ui/scene.ts`) and draws only
  when its camera moves. 3D off: the same folder on a plain backdrop.
  The "See the 3D courtroom test" link left the docket; `?proof=1`
  still opens it. Intake plays the client's lines as subtitles over the
  desk (`game/ui/talk.ts`); the investigation is the case board with
  Leads, Notes and File tabs, each lead playing as a scene that pins its
  note; pretrial sits over the laptop with Offer, Theory and Motion tabs;
  the career screen frames every verdict on the record wall, with Record,
  People, Look and Saves tabs. On PCs the room slides left of the panels.
  The set uses each stage's own office (`officeRoom` in
  `game/ui/office-screen.ts`). Stage 4's docket also gets the firm's name
  and the career's ending (from 0.77.0.0) on the folder.

- **3 December 2026, 0.77.1.0.** The 3D rooms for stages 2 and 3. Stage 2
  gets its own office ("office2", `art/office/stage2.py`): a small glass-fronted
  office off the open floor, a walnut desk, a bookcase for the mementos and the
  record wall on linen; the Crown's version ("office2c") is in government beige
  with the arms of Northmark. Stage 3 and up get the corner office ("office3",
  `art/office/stage3.py`): glass on two sides over Carrow on a December
  afternoon (`art/office/skyline.py` builds the whole city and renders it once
  as a panorama), a partner's desk, a meeting table, a sofa, a wall of shelves
  and, through the glass by the door, the junior's desk; the Senior Crown's
  version is "office3c". King's Bench jury trials now play in their own
  courtroom (`art/court/kingsbench.py`) with twelve jurors who react to the
  evidence. Judge and counsel wear gowns, white collars and tabs there
  (`add_robe` in `art/people/build.py`, shown only in a robed court) and suits
  in the Provincial Court. New 3D people: Justices Venn, Rao and Fairweather
  and Rafael Duquette; Feist and Haldane get gowns, and Haldane moves to a
  suited avatar. Build 3D now bakes each room on its own runner at the same
  time, so a full rebuild takes one to two hours instead of five.
- **4 December 2026, 0.77.0.0.** The career's ending. Stage 4 is now the
  last stage: once its make-or-break is on the record there's no promotion,
  just the ending (`game/rules/ending.ts`, `cases/career/endings.json`).
  Three endings, one for each title the firm reached (Managing partner,
  Named partner, Founder) from firm health, capped by late promotions (one
  late and the top is out of reach, two and the founder stays a founder),
  each with a paragraph about the firm and a scene with the old mentor
  (Amadi or Vance), then the slot 8 client's last word, won or lost. The
  founder can now name the firm on the "Your firm" card; the name heads the
  card and appears in the ending, and voiced lines never say it. No hire is
  offered after the last file. Both are Kelbo's choices (4 December 2026).
  The 18 ending lines aren't in the voice plan yet, like the stage review
  scenes.

- **4 December 2026, 0.76.0.0.** Stage 4, slot 8, the career's
  make-or-break, and the last pair of stage 4 files. *R. v. Penhallow*
  (`s4-08a-the-corner`): eight years ago Darnell Penhallow, then 23, was
  convicted of robbing the Tannery Street Confectionery and hitting the
  clerk, Esther Mercredi, then 71, after Cst. Reyes showed him to her
  through a cruiser window and wrote "spontaneous identification". He
  served six years of nine. A review of old exhibits retested the
  robber's grey cap and the profile matched Dwight Maddock, who lived two
  doors away; Hask's notebook holds an anonymous tip naming Maddock the
  next morning, marked "NFA". A fresh-evidence appeal in the Court of
  Appeal: Dr. Kavita Raman, Mrs. Mercredi, Reyes and Hask. Three grounds:
  the DNA (an acquittal, the hardest), the show-up and the charge on it
  (a new trial), and the tip never disclosed (a new trial). *R. v. Reyes*
  (`s4-08b-the-notes`): the same DNA hit leads the Review Office to charge
  Reyes with obstructing justice over his note. A jury trial with a plea
  offer (resign, 18 months in the community); his defence is page 14 of
  Hask's field-training binder, Hask's evaluation telling him to "use
  show-up language", and the same two words in every note from his first
  two years, and 23 other constables'. A hung jury now has its own ending.
  New rule: because file A cross-examines Reyes and file B defends him, the
  firm can act for only one, so the client passed in slot 8 goes to outside
  counsel (`referredTo`), not an associate, and that result doesn't count
  toward firm health. Penhallow, Raman, Nkemelu and Mercredi cast from free
  library voices.

- **4 December 2026, 0.75.0.0.** Stage 4, slot 7, both in the Court of
  Appeal. *R. v. Gaudry* (`s4-07a-the-pour-pattern`): a Pellam hardware
  man convicted of arson and manslaughter after his store burned and the
  roof fell on a volunteer firefighter searching for him. He has eight
  months left to serve and wants his name back. The first fresh-evidence
  appeal: if the player brings Dr. Kirby's review and the investigators'
  guide published after the trial, the court hears her and the retired
  investigator, Clement Rusnak, who taught the province his method. Three
  grounds: the fire science (a new trial), the investigator telling the
  jury the fire was set "by someone with a key" and that the accused was
  lying, with no warning from the judge (a new trial), and nothing left
  once the pour trail goes (an acquittal, the hardest result to reach).
  *Corbel Resources v. Village of Merrin* (`s4-07b-the-aquifer`): the
  firm's biggest corporate client appeals a $9.4 million judgment for a
  village well shut by benzene. The judge held Corbel liable because its
  leak "materially contributed to the risk", without deciding whether the
  benzene came from its line or the village's own landfill (a new trial);
  the village wrote to Corbel naming its line more than two years before it
  sued (the action dismissed); and the award pays for a plant the village
  had already budgeted and punitive damages without the findings they need
  (reduced to $6.3 million, a partial result). Gaudry, Rusnak and Corbel's
  general counsel cast from free library voices; Dr. Kirby returns from
  `d3-04b`.

- **4 December 2026, 0.74.0.0.** Stage 4, slot 6: the first two files in the
  Court of Appeal. *R. v. Fontenot* (`s4-06a-the-charge`): a roofer serving
  life for second-degree murder after a fight at the Railhead, a tavern by
  the Ironbridge rail yards. The player is the appellant and needs one
  ground accepted by two of three justices: the judge asked the jury three
  times whether he was capable of forming the intent, and answered the
  jury's note with the same wrong words (a manslaughter verdict
  substituted, a partial result); self-defence was refused because "the
  kicks killed him" when the pathologist couldn't say whether the kicks or
  the table edge did (a new trial); and the trial Crown told the jury he'd
  "chosen not to tell you", uncorrected although the judge had promised to
  deal with it (a new trial). *R. v. Mireault* (`s4-06b-the-acquittal`):
  a Crown appeal. The player defends a grain farmer's acquittals in a
  fence-line feud near Greyhorn and must hold all three grounds: a
  confession taken after "plenty of time for that at the detachment", a
  firearms examiner who was told the suspect's rifle before he looked, and
  a pointing count the Crown says was decided on the wrong test, though the
  next paragraph found the rifle was carried "barrel to the sky". The four
  justices of the Court of Appeal (Strathearn, Holmgren, Kalsi, Ivanova)
  and the new characters cast from free library voices.

- **3 December 2026, 0.73.0.0.** Stage 4, slot 5. *R. v. Gunnarson*
  (`s4-05a-no-body`): a husband charged with first-degree murder when his
  wife vanishes after a fight about money, and no body is ever found. His
  phone that died at 10:52, a truck out from 11:15 to 1:30, a cab cleaned
  at 8:02 the next morning, a glowing floor under luminol, a tarp and rope,
  and her phone's last signal on the tower over the landfill road. Against
  them: a coffee at Junction 16 at 11:41 and a clerk he asked about his
  wife, a woman in a grey parka buying a cash ticket for the 11:15
  overnight coach that stops at Junction 16 at 11:45, a year of secret
  cash withdrawals, her tablet searches and fourteen negative blood swabs.
  The jury can convict of second-degree murder if planning isn't proved. A
  motion can keep out what the daughter says her mother said he once
  threatened. Justice Venn, a jury, Crake for the Crown; Thea Lowry from
  `d3-05a` returns as a defence witness. *Kittredge v. Prairie Fair Rides*
  (`s4-05b-the-midway`): the arm of a spinning ride snaps at the Carrow
  Summer Fair and six riders are hurt; a 16-year-old runner's claim is the
  lead case. A daily log ticked on a day the ride was on a trailer, a
  maker's bulletin ignored for four seasons, a weld certificate for the
  wrong ride, an operator told twice to keep it running, a fracture face
  that rusted for months, and surveillance served nine days before trial.
  Justice Fairweather, Gideon Marr for the company. New characters cast
  from free library voices.

- **3 December 2026, 0.72.0.0.** Stage 4, slot 4. *R. v. Ellwood*
  (`s4-04a-the-fever`): a mother charged with manslaughter after her
  toddler dies of meningitis. A Nurse Line call, a walk-in doctor's "ear
  infection" and a warning about an antibiotic rash, a pink blotchy photo
  at 4:12, a glass test at 9:54, the father's "by morning" text and an
  autopsy that dates the infection to before the clinic visit; the jury can
  convict of failing to provide the necessaries instead, if the delay isn't
  proved to have caused his death. A motion can keep out an old, unfounded
  child protection file. Justice Fairweather, a jury, Duquette for the
  Crown. *Aucoin v. Aucoin* (`s4-04b-the-brothers`, a corporate file):
  after their father dies, the brother with the vote pushes the other out of
  the family trucking company, stops the dividends, pays himself fees and
  leases the best trucks back from his wife's company; an accountant's
  memo, a birthday video, an audit that was already fixed and a "without
  prejudice" letter the court can keep out. Justice Rao, Pamela Strand for
  the brother. New characters cast from free library voices.

- **3 December 2026, 0.71.0.0.** Stage 4, slot 3. *R. v. Castellane*
  (`s4-03a-the-takeover`): a flooring contractor buys $44,000 of his
  brother-in-law's mining company four days before a takeover. The order he
  placed before the long weekend, the drill results published that Tuesday
  morning, a six-minute call about a trailer hitch, an immunity letter and
  the rest of the adviser's note; a motion can keep out his words at a
  securities commission interview he was told he was "required" to give.
  Justice Rao, a jury, Achterberg for the Crown. *Roebuck v. Hearthline
  Appliances* (`s4-03b-the-heater`): a space heater fire burns a
  seven-year-old. Clean carpet under the heater, the fire captain's run
  report, a quietly changed switch part, a memo that says "cost", and a
  switch the maker took apart before inviting the family; a motion can keep
  out the maker's opinion on it. Justice Venn, Gideon Marr for the company.
  Lieutenant Sorensen returns from c2-05. New characters cast from free
  library voices.

- **3 December 2026, 0.70.0.0.** Stage 4, slot 2. *R. v. Quillan*
  (`s4-02a-the-lining`): a pastry cook flies home from a beach holiday and
  four kilos of cocaine turn up in her suitcase lining. The airline's
  check-in weight, an orange dot on the handle and a ramp crew charged two
  months later point to bags loaded after check-in; a motion can keep out
  her words at the table, taken before she was told of her right to a
  lawyer. Justice Venn, a jury, Duquette for the Crown. *Lockhart v. Prairie
  Gate Grain* (`s4-02b-the-terminal`, a corporate file): a grain terminal's
  safety manager is fired for "falsifying" a lockout sheet nine days after
  warning about gallery dust; the original page, the plant manager's
  email and a withdrawn job offer. Justice Fairweather, Pamela Strand for
  the company. New characters cast from free library voices; Gail
  Thorvaldson returns as the inspector. "Apologize" spelled the house way
  in `s4-01a`.

- **3 December 2026, 0.69.0.0.** Stage 4, slot 1: the founder's first
  pair of clients. *R. v. Arneson* (`s4-01a-the-antifreeze`): a woman
  charged with first-degree murder after her husband dies of antifreeze
  poisoning; the toxicologist, the timeline of his symptoms and a raised
  life policy, before Justice Fairweather and a jury, Crake for the Crown
  (second-degree murder as the lesser verdict; a plea offer to
  manslaughter). *Sabourin v. Westbank General* (`s4-01b-the-waiting-room`):
  a school bus driver sent home from emergency with "anxiety" has a stroke
  the next morning; the player sues the hospital and the doctor before
  Justice Rao, Gideon Marr for the defence. Both are shared files, played
  from your own chair on both paths, with recall scenes for each path and
  for the juniors you mentored. All new characters cast from free library
  voices. Bibles: the Court of Appeal judges in `CAST.md` now match
  `STAGE4.md`, and the firm's staff are listed.

- **3 December 2026, 0.68.0.0.** Your own firm, stage 4's firm phase
  (`game/rules/practice.ts`, rules in `docs/TRIAL-RULES.md` "Your own
  firm"). The docket gets a "Your firm" card: firm health out of 100 with
  the founder's title (Founder, Named partner at 65, Managing partner at
  85), what the firm is known for (criminal, corporate or injury, chosen
  once) and who's on staff. Each slot offers two clients; the one passed
  goes to the best associate on staff for its area, or a contract lawyer.
  After each of the founder's verdicts there's one hire from four people
  written in advance (two associates, an investigator, a paralegal, each
  with a perk and an interview line), or nobody, before the next pair
  opens. Files in the focus area get a prep day more; perks add at most two.
  Case files can tag an `area` and gate scenes on `firm:focus:<area>` and
  `firm:staff:<id>`. Worked out from the career, so no save migration.

- **3 December 2026, 0.66.1.0.** The things on the player's desk are
  real models now (`art/office/desk.py`): a laptop with keys, trackpad and a
  glowing screen, a desk phone with a handset, coiled cord and keypad, a
  manila case file with its papers and tab, a mug, a pen and sticky notes.
  They are lit live with the plant (`office1_props.glb`) and cast their
  shadows into both offices' bake. The Laptop and Phone get their own camera
  shots, and the Crown's shelf reads "What the cases left behind". Build 3D
  can now rebuild just the offices.
- **3 December 2026, 0.66.0.0.** The Court of Appeal hearing, stage 4's
  new court (`game/rules/panel.ts`, rules in `docs/TRIAL-RULES.md`, format
  in `docs/CASE-FORMAT.md`). It runs on the trial engine: the issues are the
  grounds of appeal, investigation is reading the record, the theory is the
  factum's lead argument and the one motion is usually the fresh-evidence
  application, the only way a witness is heard. Three justices sit like
  jury blocs of one who never stop listening, each with the grounds they
  care about and a lean. During the submissions a justice can stop counsel
  with a question; an answer the record supports sways that justice, one it
  doesn't backfires. Each justice allows the appeal if any ground reaches
  60 on their own board; two of three decide, the order is an acquittal, a
  new trial or a substituted result, and a split court reads the dissent.
  The hearing screen shows the bench and the votes. Also fixed: a jury bloc
  of one juror now reads "The student leans in" instead of "lean in".
- **3 December 2026, 0.65.0.0.** Stage 3, Crown slot 10, the make-or-break,
  both juries, difficulty 5, with the Chief Crown, Margot Vance, in the
  gallery. The Crown path now has all 20 stage 3 files. *R. v. Quist* (the
  other suspect, Venn, Haldane): an evicted roofer is charged with
  second-degree murder after his landlord is beaten to death with a brass
  doorstop. Hask's tidy brief leaves out a Crime Stoppers tip naming another
  man, marked "NFA". The player finds it only by asking for the whole
  occurrence file, which also holds the $640 in twenties, so disclosing it
  is the price of the case. Haldane gets "the man in the tip". The Crown
  can answer it by having Purcell follow the tip up: the loan was repaid in
  July. The motion is a voluntariness voir dire on Quist's lie, which was
  told before Hask's "I can talk to the Crown". Issues: who, caused,
  intent; lesser offence manslaughter. Planned expert bots win 86%,
  average 69% (500 runs), the hardest file in the stage on purpose.
  *R. v. Merriman* (the sergeant, Rao, Marr): a police cruiser with no
  lights kills a young man walking home on Larch Avenue. The patrol
  sergeant who sent it ("I don't care how") types the only civilian
  witness's words at 4:40, changes them at 4:52, and has her sign without
  her glasses. Obstructing justice: changed, meant, and mattered. The
  Crown discloses the witness's 2022 complaint and the driver's plea
  deal. The motion admits her 911 call as a spontaneous statement.
  Planned expert bots win 100%, average 93% (500 runs); without the call,
  about four in five. Ten new voices cast from the free list, voice
  sheets for both. Also: a jury's lesser verdict now reads "not guilty as
  charged, but guilty of manslaughter" (it read "finds the accused
  manslaughter"). *R. v. Ellery*'s plea scene now fits a guilty plea.
  Stage 3 review scenes for both paths (`cases/career/stages.json`):
  the defence table votes the player equity partner and Amadi asks whose
  name they want on the door; on the Crown side Vance offers the deputy's
  chair, expecting a no, and Crake sends the player across the aisle.
  Stage 4's title on both paths is Founder.

- **3 December 2026, 0.64.0.0.** Stage 3, Crown slot 9, both juries,
  difficulty 5. *R. v. Corvan* (the valve, Rao, Feist): a laid-off
  instrument technician's login switches off a gas alarm at a compressor
  station and a padlocked bypass valve opens; the night operator, his old
  friend, is burned at the door. Mischief endangering life: who (his login
  was everyone's login, which the Crown discloses, so the case rests on
  the keys he never returned and the only night in ninety-two his phone
  went dark), on purpose (the alarm first, then fourteen turns by hand,
  after the valve history is disclosed and answered), and real danger.
  The motion is a jury view of the building; lesser offence mischief.
  Planned expert bots win 97%, average 93% (500 runs). *R. v. Ellery* (the
  club, Fairweather, Haldane): the criminal side of d3-08b. The Fairway
  Income Club's treasurer goes on trial for fraud over $5,000. Deceit (the
  recording of his "safe as a GIC" pitch, sixteen signed newsletters, and
  five audit letters on a letterhead retired the year he left the firm,
  two signed by a dead man), loss (every return was the next member's
  savings) and knowledge (he alone signed for every transfer, sixteen
  quarters running). Haldane runs "Bertram knew" off the chair's finder's
  fees and a 2023 payment, both disclosed by the Crown, and "real houses,
  bad year" off $410,000 in second mortgages. The motion admits the
  casino records to trace the money, with a warning against character
  reasoning; without it the youngest jurors hang the jury about half the
  time. Planned expert bots win 94%, average 94% (500 runs). Ten new
  voices cast from the free list; voice sheets for both. Crown: 18 of 20.

- **3 December 2026, 0.63.0.0.** Stage 3, Crown slot 8, both juries,
  difficulty 5. *R. v. Moreland* (the dogs, Fairweather, Marr): two big
  dogs pull a nine-year-old off her bike on a lane. Their owner had a
  written warning in June, a bite in August he paid off in cash, and a
  neighbour's note in his visor, and held his gate shut with a bungee cord.
  Criminal negligence: which dogs (canine DNA against two loose dogs from
  the animal control file, which the Crown discloses), a marked and
  substantial departure, and reckless disregard. *R. v. Galloway* (lake
  country, Venn, Haldane): a father keeps his daughter nine days past a
  weekend at a lake cabin. The custody order and consent are easy; the
  case is the imminent-harm defence, which the Crown must disprove: the
  ex-boyfriend who bruised her in May had moved out in June, and child
  protection gave the father the duty counsel number. Poppy, eight, can
  testify from a side room by video. Thirteen new voices cast (no credits
  spent; Poppy's voice is marked for an audition before any lines are
  made); Adeyemi and Moffat return. Balance (500 runs, prepared expert /
  average): dogs 83% / 85%, lake country 86% / 85%. Both have hung-jury
  scenes; neither has a lesser offence the law would allow.
- **3 December 2026, 0.62.0.0.** Stage 3, Crown slot 7, both juries,
  difficulty 5 (proof meters hidden). *R. v. Lisowski* (Mr. Big, Venn,
  Haldane): a woman killed at a gravel pit and burned in her car; two years
  later Hask's unit spends eight months and $14,000 making her ex-boyfriend
  a gangster's friend, stages a beating in front of him, and writes "remind
  him of the debtor" into the hotel-suite script. The confession is
  presumed inadmissible; it is worth something only because he told the
  boss where he threw her phone, and divers found it there. The player can
  bring it in or build the case on the mine gate, the diesel and her last
  text (wins about two times in three without it). Kept different from
  d3-10a: the police leaned on him with a threat, not a fed detail.
  *R. v. Carvalho* (one punch, Rao, Feist): a drive-through line on Gault
  Street, "take your shot", a punch a second after the man dropped his
  hands and turned, a concrete wheel stop, a refused ambulance, a blood
  thinner, and a door frame at home. Unlawful-act manslaughter: consent
  and self-defence, objective danger, and a chain of causation the refusal
  doesn't break. Kept different from d1-03 (a bar fight) and c2-10.
  Nine new voices cast (no credits spent); Benedek, Holm and Lou return.
  Balance (500 runs, prepared expert / average): Mr. Big 96% / 92%, one
  punch 100% / 84%. Both have hung-jury scenes and lesser offences
  (manslaughter; assault causing bodily harm).
- **3 December 2026, 0.61.0.0.** Stage 3, Crown slot 6, both juries,
  difficulty 4. *R. v. Ashcroft* (the care home, Rao, Marr): a man with
  dementia walks out of a memory care wing at 2:47 on a January night and
  dies in the snow. The owner had cut nights to one aide for two wings and
  turned the exit siren into a chime at an empty desk, over his technician's
  written warning, then told the inspector it was "corrected". Each choice
  was legal on its own; the case is what he was told. *R. v. Pratt* (the
  informant, Fairweather, Feist): Hask's paid agent made two wired buys.
  The brief says $500 a buy; the source file adds $3,000, a stayed charge
  and "Get me Pratt." Crake won't let the agent testify until the player
  has read the file, and everything in it goes to Feist; the till, the
  trunk and the phone can carry the case without him. Eleven new voices
  cast (no credits spent); Benedek and Hask return. Balance (300 runs,
  prepared expert / average): care home 98% / 70%, informant 84% / 84%.
  Both have hung-jury scenes; the informant has a lesser offence
  (possession).
- **3 December 2026, 0.60.0.0.** Stage 3, Crown slot 5, both juries,
  difficulty 4. *R. v. Ingram* (the herd, Fairweather, Marr): forty-one
  calves loaded off a widow's pasture at 3:41 a.m., tags cut out, branded
  over and sold 240 kilometres away. The neighbour admits they were hers and
  says her late husband promised them for two winters of hay. Colour of
  right: the Crown needn't prove he was wrong, only that he didn't honestly
  believe it, so it proves conduct: a cut chain on the dashcam, burned tags,
  and his own July bill for every dollar of the hay. *R. v. Mazur* (the
  river, Venn, Haldane): a snowmobile hits a skier in the Sallow river track
  at night and rides on; eleven minutes later the rider downs a double rye
  "for the shock". Crake lays impaired, not over eighty, to keep the
  after-drinking exception out of it; the twelve-pack, the friend's ice
  shack and Dr. Tolland taking the rye out of the readings carry it. Ten new
  voices cast (no credits spent); Holtby, Odell, Reyes and Tolland return.
  Balance (300 runs, prepared expert / average): herd 100% / 77%, river
  90% / 90%. Both have hung-jury scenes; the river has a lesser offence
  (impaired operation).
- **3 December 2026, 0.59.0.0.** Stage 3, Crown slot 4: the Crown's first
  juries, difficulty 4. *R. v. Dobrev* (the stairwell, Venn, Feist): a letter
  carrier struck with a lug wrench in his building's back stairwell named his
  neighbour on video three days later, and his brain injury has been taking
  his memory ever since. The Crown asks to admit the hospital video for its
  truth (necessary, and reliable if the chart shows he was clear), then
  builds around the gap: "the bar" said before anyone suggested it, a store
  camera, the empty jack kit and a 6:14 text. Feist answers with the
  neighbour who said "5B" first. *R. v. Petit* (the overpass, Rao, Haldane):
  three teenagers, a rock off a Highway 6 overpass, a hoist operator's jaw
  broken. The jury needn't agree whose hand let go if he carried it up and
  counted it down; a deleted phone video, granite on his sleeves and two
  earlier 911 calls carry it, against the co-accused's youth-court deal.
  Nine new voices cast (no credits spent); Holm, Brightwater, Gagnon and
  Vickery return. Balance (300 runs, prepared expert / average): stairwell
  93% / 85%, overpass 86% / 75%. Each has a hung-jury scene.
- **3 December 2026, 0.58.0.0.** Stage 3, Crown slot 3, both judge alone,
  difficulty 4. *R. v. Somers* (the clinic): a physiotherapist billed a
  transit workers' benefits plan for visits that never happened, fourteen
  of them while the complainant was in hospital. The Crown proves the
  $38,600 in a sample of sixty files rather than the insurer's $212,000
  projection, then shows the false claims went in under the owner's own
  login, at night, from her house; Marr argues the projection, a password
  on a sticky note and "treatment by telephone". *R. v. Penfold* (grid
  road): a tired farmer held 94 km/h on cruise control into a combine's
  dust at an unsigned corner and killed a home-care aide coming from his
  right. The question is careless or dangerous: two other drivers slowed
  to a walk, he'd fallen asleep at supper, texted "Eyes like sand" and
  turned down the hired man's offer to drive, and ran the truck three
  tonnes over all day. Haldane argues the victim's own speed (true, and
  not a defence). 11 new voices cast (no credits spent); Cpl. Mbeki and
  Niall Ivey return from the defence path. Balance (300 runs, prepared
  expert / average): clinic 86% / 70%, grid road 97% / 75%.
- **3 December 2026, 0.57.0.0.** Stage 3, Crown slot 2, both judge alone.
  *R. v. Garnet* (the garage): a welder found grinding the hidden number
  off a pickup stolen forty minutes earlier, two more stolen vehicles in
  the bay; the Crown has to justify police going in without a warrant when
  the grinder started again after they knocked, then prove he knew
  (Fairweather, Haldane). *R. v. Moberly* (the debt): a concrete
  contractor who is probably owed most of his $18,500 texts about the
  homeowner's children and leaves a voicemail naming where she parks; the
  Crown has to say he may be right about the money and it doesn't matter
  (Venn, Feist). Balance with planned prep and good play: 92% and 97%.
- **3 December 2026, 0.56.0.0.** Stage 3 on the Crown path begins: the
  player is a Senior Crown at King's Bench. Slot 1, both judge alone.
  *R. v. Prokop* (the home invasion): a trucker hit with a flashlight and
  made to open his late father's coin safe; the fight is identity and
  whether the accused's "bought them at a party" story could be true,
  against a first officer's "six one, maybe more" (Venn, Feist). *R. v.
  Lavallee* (the co-op): a beloved small-town bookkeeper paid herself
  $186,400 as fencing invoices; the fight is what she believed, with a dead
  manager's daybook that cuts both ways (Rao, Marr). Balance with planned
  prep and good play: 90% and 82%. Three Crown files in the stage 3 plan
  get new stories so they don't repeat other cases (STAGE3.md): slot 2a
  is now a chop shop, 4b a rock off an overpass, 5a a stolen herd.
- **3 December 2026, 0.55.0.0.** Stage 3, slot 10, the make-or-break: two
  new defence files, and the partners vote on the player at four o'clock on
  verdict day. *R. v. Faraday* (Mr. Big, a jury): second-degree murder on a
  confession to an undercover "crime boss" after five months of paid
  friendship; the fight is whether the confession goes in at all, with the
  operation's own script ("Plant method. Gauge reaction."), a kitchen with
  no blood in it and the newspaper that printed every other detail (Venn,
  Duquette; Hask's unit). *Marchand v. Corrigan Developments* (the hoist):
  the firm's biggest client sued by two families after a construction hoist
  fell on a bus shelter; the fight is who controlled the hoist, what the
  developer knew and whether the postponed inspection mattered, with the
  rental contract, the hoist inspector's "Monday's fine" and an engineer's
  ten weeks of fatigue cracks (Rao, Marr). Balance with planned prep and
  good play: Mr. Big 76% (manslaughter as the lesser verdict), the hoist
  83%. The defence path's stage 3 cases are complete.
- **3 December 2026, 0.54.0.0.** Stage 3, slot 9: two new defence files,
  both jury trials. *R. v. Wiebe* (the shelter): manslaughter after a night
  worker at a men's shelter held a man face down until police came; the
  fight is self-defence and defence of a 72-year-old resident, the shelter's
  own log ("appeared unresponsive; on release, bit") and the training slide
  that taught the hold (Fairweather, Duquette). *R. v. Kavanagh* (the
  tunnel): a one-van mover charged as the getaway driver in a jewellery
  store break-in; the fight is what he knew, with his day book, the strip
  mall's after-hours lease and a crew member who says they kept him "in the
  cab and stupid" (Rao, Achterberg). Balance with planned prep and good
  play: the shelter 79% (assault as the lesser verdict), the tunnel 86%.
  Game text in slots 8 and 9 no longer names real cases or section numbers
  (WORLD.md, "Out of scope").
- **3 December 2026, 0.53.0.0.** Stage 3, slot 8: two new defence files.
  *R. v. Ahlquist* (the boat): a fishing guide looks back at a client's cap
  for 2.6 seconds and his boat kills a paddleboarder on Duckwater Lake;
  dangerous operation causing death, in front of a jury, and the whole case
  is whether that was a moment or a marked departure (Rao, Achterberg).
  *Investors v. Wexford* (the club): 38 retirees sue the chair of a golf club
  investment club that turned out to be a Ponzi scheme; he's Hugh
  Ostrander's Thursday golf partner and the firm's paying file (Venn, Marr).
  Balance with planned prep and good play: the boat 80%, the club 76%.
  Writers' fixes in the same pass: the toxicology lab in d3-07b is the
  Northmark Forensic Laboratory (one lab, not two); the Crown path's slot 8
  boat file becomes a dog-attack file so the two paths don't repeat each
  other; Marr won't defend Ellery in c3-09b.
- **3 December 2026, 0.52.2.0.** The home screen's two still pictures
  (`public/home/court-wide.webp`, `court-tall.webp`) are re-rendered from the
  final-quality courtroom bake, from the same shots as the live backdrop.
- **3 December 2026, 0.52.1.0.** Final-quality light bake for the Provincial
  Court, the stage 1 office and the Crown office (full samples, denoised), in
  place of the preview bake. The memento shelves get a third tier, and the
  Shelf camera and tap target are reframed for the phone.
- **3 December 2026, 0.52.0.0.** Stage 3, slot 7: two new defence files,
  both jury trials. *R. v. Tran* (the cellmate): second-degree murder on the
  word of a remand informant Hask moved into the accused's cell (Venn,
  Duquette); the first of Hask's stage 3 habits. *R. v. Boyko* (the dealer):
  manslaughter after a student's overdose; the dealer admits the sale and
  the fight is over what actually killed him (Fairweather, Crake). Balance
  with planned prep and good play: the cellmate 75% (21% hung or
  manslaughter); the dealer 81%.
- **3 December 2026, 0.51.0.0.** Stage 3, slot 6: two new defence files.
  *R. v. Arcuri* (the mine): a night shift manager charged with criminal
  negligence after a roof fall at the Pellam potash mine, in front of a jury
  with four townspeople on it (Venn, Achterberg). *Kostash v. Bellweather*
  (the review): the Ballast Room's owner sues a restaurant critic over a
  one-star column, and the player defends the critic (Rao, Strand).
  Balance with planned prep and good play: the mine 81%; the review 60%,
  where the losses come from skipping the "Four stars, twice" closing.
- **3 December 2026, 0.50.1.0.** Fix: in six stage 3 defence files (rental
  car, inspector, back lane, upstairs, truck stop, wedding) the player's
  theory nudged the proof the wrong way, toward the Crown, so choosing a
  theory quietly hurt. The signs are fixed, the six files are rebalanced
  (planned prep with good play: 80%, 79%, 100%, 79%, 75%, 98%), and the
  validator now refuses any theory that pushes against the player's own side.
- **3 December 2026, 0.50.0.0.** Stage 3, slot 5 on the defence path, two
  more juries. *R. v. Mercer* (`d3-05a-truck-stop`): a tow truck driver picked
  from a properly run photo lineup by a clerk who served him coffee 41 times;
  the door frame's height strip says the robber was four inches shorter, and
  the gun was never found (Venn, Achterberg). *R. v. Gendron*
  (`d3-05b-wedding`): a best man drives home from a hall wedding and a
  19-year-old pulling out with no lights dies; the breath demand waited 47
  minutes for a tow truck, and the truck's black box shows he braked faster
  than a sober driver is expected to (Fairweather, Duquette; a motion to
  exclude the readings). Planned prep with good play wins 75% and 98% (77%
  with a random plan); no prep wins none. Thirteen new voices cast.
- **3 December 2026, 0.49.0.0.** Stage 3, slot 4 on the defence path: the
  first two jury trials. *R. v. Achebe* (`d3-04a-back-lane`): a bus mechanic
  kicked a man who lost an eye; the video starts after the shove, and the
  man on one knee had an open knife (Fairweather, Duquette). *R. v.
  Rasmussen* (`d3-04b-upstairs`): a landlord accused of setting fire under
  his tenant and her son; the "pour trail" tested negative, the phone ping
  was a robocall, and her ex had promised to burn them out (Rao, Crake, her
  first jury). Four juror blocs each, all twelve must agree, a split jury is
  a hung jury, with its own scene (`outcomes.hung`, new) so it doesn't play
  the lesser-offence verdict. Planned prep with good play wins 73% in both; the back lane
  hangs about a quarter of the time, the fire rarely; no prep wins none. Twelve new voices cast.
- **3 December 2026, 0.48.0.0.** Stage 3, slot 3 on the defence path
  (difficulty 4). *R. v. Duchene* (`d3-03a-the-inspector`): a city building
  inspector charged with breach of trust over a builder's gifts; the builder
  is family, cut a deal, and lied about the tires; the inspector asked in
  writing to be taken off the files (Rao, Achterberg). *Okeke v. Northline
  Rail* (`d3-03b-the-crossing`): a pharmacist killed at an unlit grid-road
  crossing; the horn came late and the regulator had asked for lights in 2019
  (Venn, Marr). Planned prep with good play wins 68% and 94% (78% with
  average play); no prep wins none. Ten new voices cast.
- **3 December 2026, 0.47.0.0.** Stage 3, slot 2 on the defence path.
  *R. v. Nyberg* (`d3-02a-rental-car`): an apprentice electrician stopped
  on Highway 6 with 412 fentanyl pills in the trunk of his cousin's rental;
  did he know, or choose not to? A right-to-counsel motion, a blind-courier
  defence (Fairweather, Duquette). *Hartwell v. Ironbridge Cold Storage*
  (`d3-02b-skylight`): a roofer who fell through a skylight painted the same
  silver as the roof; the owner ordered it, logged a near miss, and never
  marked them; the roofer wasn't tied off (Venn, Strand). Planned prep with
  good play wins 80% and 78%; no prep wins none. Eleven new voices cast.
- **3 December 2026, 0.46.0.0.** Stage 3, slot 1 on the defence path: the
  first pair of King's Bench files. *R. v. Kerekes* (`d3-01a-bridge-deck`):
  a site foreman charged with criminal negligence after a labourer fell from
  the Ninth Street bridge deck, with a superintendent's text and a missing
  lifeline behind it (Venn, Achterberg). *Mahler v. Fontaine*
  (`d3-01b-the-will`): a daughter's claim to set aside her mother's last
  will, made eight months before she died, in favour of the live-in
  caregiver (Rao, Marr). Take one; Benedikt Ruiz takes the other. Both
  balanced over 300 bot runs (planned prep with good play wins 85% and 78%;
  no prep wins none). Fifteen new voices cast from the ElevenLabs library
  (the two King's Bench judges, the three juniors, both files' witnesses);
  voice sheets written, nothing recorded.
- **3 December 2026, 0.45.0.0.** A proper home screen and an app icon.
  The game now opens on the empty Provincial Court seen from the gallery
  (a still picture at once, then the live 3D room drifting slowly; a mouse
  leans it a little), with the title "On the Record" and a clay
  recording light. The menu: **Continue** (the case in progress, or the
  docket) or **Start your career** for a new player, **Your desk**, **Your
  record**, and the smaller doors: **New career** (choose Defence or Crown,
  with a warning and a copy-your-code button when a career exists), **Load
  a career** (save code or backup file), **Settings**, **Credits** and
  **Case packs** (read from the pack catalogue). Phones put the title at the
  top, the arms of Northmark in the middle and the menu at the bottom; wide
  screens put the menu in a column on the left. Settings (`game/settings.ts`):
  voices on or off, voice volume with a sample line, text size (three
  steps), and 3D scenes on or off (the same switch as the trial's "Text
  only"; off also skips the office and the home screen's live room). The
  credits are read from CREDITS.md (`game/ui/credits-data.ts`), voices
  folded to one row each. The old title card's case list is now **Your
  docket** (`game/ui/docket.ts`), with a back button to home; finished cases
  return there. App icon: the arms of Northmark on a slate and purple tile
  (`art/icon/make.py`, `tools/icons.cjs`), as the favicon, the iOS home
  screen icon and the Android install icons (with a maskable version), plus
  a web manifest so "Add to Home Screen" opens the game full screen.

- **3 December 2026, 0.44.0.0.** Stage 3 systems. **Juries** at King's
  Bench: twelve jurors in three or four blocs, each hearing the trial through
  its own attention and lean; bullying a sympathetic witness turns them,
  exhibits wake them up, a dull hour loses them; they must be unanimous, or
  the jury hangs (docs/TRIAL-RULES.md, "Juries"). The jury box shows under
  the issues board; from difficulty 4 only the jurors' reactions show.
  **Two files per slot** in stage 3 (Kelbo's choice): take one, a colleague
  takes the other and their result is remembered. **A junior to mentor**,
  one of three per path, each with a perk. The case list moved out of the
  code into `cases/career/docket.json`, and **packs** of extra files
  (`packs/`) drop in without touching the career, for DLC later. Stage 2
  review scenes written (partner; Senior Crown). For the 3D thread: the King's
  Bench courtroom needs the twelve-seat jury box, and trial log events of
  kind `jury` carry `bloc`, `cue` (`lean-in`, `restless`, `notes`, `frown`,
  `nod`) and `toward` for juror animation.

- **3 December 2026, 0.43.2.0.** Sixteen more memento models, so every
  case written so far has its own on the office shelf: the stage 2 cases on
  both paths and the stage 1 second-chance files (reading glasses, a curling
  club pin, the "Learn to park" note, a bonspiel score card, the melted
  padlock, the bent bicycle bell, Amira's dispatch headset, and the rest).

- **3 December 2026, 0.43.1.0.** Voice for the whole game, "key moments
  only" (Kelbo's choice): the player is silent, the cast speaks on each
  case's big beats, the rest stays as text. The rule is code
  (`game/voice/plan.ts`): the briefing, the first lead interview, the
  pretrial ruling, the first line of the other side's opening and closing,
  each witness breaking and the verdict scene are recorded; recurring judges'
  and lawyers' stock courtroom lines are a shared library with three takes
  each (`<key>.t2`, `<key>.t3`), played at random. Recorded: the library
  (126 takes), the key moments of 18 more cases and the briefings of
  `d2-06` and `d2-07`, 587 files on eleven_v4, 46,239 credits, with Kelbo's go-ahead to spend this month's credits.
  138 more characters cast in `cases/voices.json`. Every script sheet
  (`cases/*/voice-sheet.csv`) now has a plan column. Left for next month (405 files, about 36,500 credits):
  the rest of `c2-03` to `c2-10`, `d2-06` to `d2-10` and the second-chance files `sc1-01` and `sc1-02`. How it works and how to record more:
  `docs/VOICE.md`.

- **3 December 2026, 0.43.0.0.** Second-chance file 2 for stage 1: R. v.
  Kuzyk (sc1-02-coat-room), assault causing bodily harm, in front of Okafor.
  Played from the player's own chair: defending with Amadi watching
  (Achterberg prosecutes) or prosecuting with Crake watching (Marr defends).
  After the Carrow Granite Club's bonspiel final, the losing skip, Walter
  Kuzyk, 58, followed the man who'd called him a cheat into the coat room;
  Barry Mawhinney, 61, came out with four stitches. Kuzyk says Mawhinney
  jabbed him with a broom handle and he pushed it away; his text that night
  says "I lost it." The defence can find the bruises, the third text
  ("Hogged the last rock"), Mawhinney's vice who saw the broom "like a
  spear", his bar tab and the bench, and his 2019 suspension. The Crown can
  find the bar camera (fifteen seconds behind him), the texts, the March
  broom warning and the vice's "I think" statement, which it must disclose.
  Each side has its own motion (the warning, or the 2019 suspension), offer
  (a peace bond and a year out of the bar), theories and memento (a club
  pin; the final's score card). Self-defence is one issue, "more than self-
  defence", since the Crown only has to disprove one part of it. Balance
  (bots, 300 runs): no prep loses from both chairs; planned prep wins 85% /
  83% (defence, expert / average) and 88% / 88% (Crown); random prep about
  10% (defence) and 26% (Crown). Both stage 1 second-chance files are now
  in: a passed-over player plays both, then goes on to stage 2, promoted
  late.

- **3 December 2026, 0.42.0.0.** Second-chance file 1 for stage 1: R. v.
  Ruud (sc1-01-parkade), mischief under $5,000, in front of Lisle. The first
  shared file: a passed-over player plays it from their own chair, defending
  with Amadi watching (Crake prosecutes) or prosecuting with Crake watching
  (Feist defends). Someone keyed the strata president's new pickup in the
  Quarter Street Lofts parkade; Denise Ruud, 52, had been trading windshield
  notes with him and her fob let her in at 2:13 a.m. She says she went down
  for her reading glasses. The defence can find the dog walker who saw her
  at her own car at 2:18, the stall map (she turned away from the truck),
  the other fob in the log, his twelve strata disputes and her own silver
  car. The Crown can find the notes, the truck's parking-mode dashcam (a
  striped cuff at 2:17:40), the door camera, the paint on her key, and must
  disclose the dog walker. Each chair has its own motion, offer (a peace
  bond and the repair bill), theories, recall lines and memento (spare
  reading glasses; the "Learn to park" note). A motion's exclusion now drops
  out in the chair that can't argue it. Balance (bots, 300 runs): no prep
  loses from both chairs; planned prep wins 95% / 82% (defence, expert /
  average) and 94% / 97% (Crown, which gets four days to find its four
  leads); random prep about 10% (defence) and 20% (Crown).

- **3 December 2026, 0.41.0.0.** Shared files for second chances. Kelbo
  chose that a second-chance file is one case played from the player's own
  chair: the defence path defends it, the Crown path prosecutes it. A shared
  file (`"path": "shared"`) holds what both sides see once, and a `chairs`
  entry for each side; `forChair` (game/rules/shared.ts, pure) turns it into
  an ordinary case, handing counsel's lines (spoken by `claim` or `defence`)
  to the player or to that chair's opposing counsel, and keeping only the
  lines that chair uses. The game builds each career's second-chance files
  from its own chair; the case tests, voice tests, voice import and balance
  bots check every shared file from both chairs. Format: docs/CASE-
  FORMAT.md, "Shared files". No second-chance files are registered yet.

- **3 December 2026, 0.40.0.0.** Crown stage 2, case 10, the make-or-break:
  R. v. Kell (c2-10-bodycam), assault causing bodily harm by a police
  officer, in front of Okafor with Marr defending for the police association
  and the Chief Crown, Margot Vance, in the gallery, difficulty 5. Constable
  Bryce Kell, trained by Hask, arrested Wade Thorsby outside the Ferry
  Street Market; Thorsby left with a broken cheekbone. Kell says Thorsby
  fought and hit the curb, and his camera "never switched on". Thorsby has
  eleven convictions and is a poor witness; Reyes, Kell's partner, wrote "I
  did not see" (the Crown must disclose it). The Crown can find the camera's
  own log (switched on, then off, four seconds later), Reyes's camera audio
  ("stop resisting" with no struggle, then "That's for the vest"), the
  market's outside camera kept on by Tomasz Wierzba since c1-06 (Thorsby
  cuffed before the knee), the emergency record (a dent from above, not a
  curb line), the radio log ("no injuries", then "fell" six minutes later)
  and Kell's training ("never the head"). Hask testifies for Kell and
  concedes the button. A Crown motion lets the Crown test Reyes on his first
  statement. Offer: common assault and a conditional discharge. Balance
  (bots, 300 runs, defence effects at 115%): no prep loses; planned prep
  wins 83% (expert) and 69% (average); the store camera with Reyes, the log,
  the medical and the radio 100%; the store camera and medical alone about
  18%. Stage 2 on the Crown path is complete.

- **3 December 2026, 0.39.0.0.** The Crown path gets its own office: the
  same room dressed as a shared desk in the Crown's office at the
  courthouse (`art/office/stage1.py --crown`, "office1c"), with beige walls,
  the arms of Northmark by the door and Crown files tied in red tape in
  place of banker's boxes. And the player can choose how they look in the
  3D courtroom: "How you look in court" on the career screen, two looks
  with a picture of each (`otr.look`).

- **3 December 2026, 0.38.0.0.** Defence stage 2, case 10, the make-or-
  break: R. v. Calloway (d2-10-the-cabinet), in front of Okafor with
  Achterberg prosecuting and Hugh Ostrander in the gallery, difficulty 5.
  Fourteen vials of hydromorphone came out of Westbank General's emergency
  cabinets under nurse Rachel Calloway's badge and PIN and were never
  charted. Three issues: whose hands, the taking, and whether anything left
  at all. The pharmacist's audit is a summary; the win is in the full
  cabinet log (her badge opens Pod A and then Pod C, ninety metres away,
  thirty-eight seconds later) plus either her charting times (she was in
  Trauma Bay 1) or the co-signatures (ten of eleven wastes signed by one
  nurse, Dallin Pryce, who works Pod C). The paper return-bin log puts six
  vials back by lot number; a hair test is negative; Owen Fairbairn explains
  the floor. A defence motion keeps out hallway talk from a charge nurse
  named in Calloway's staffing complaint. Offer: theft under, a conditional
  discharge and self-reporting to the College of Nurses. Balance (bots, 300
  runs, defence effects at 75%): no prep loses; planned prep (which skips
  the two-day log) wins 16% (expert); the log with her charting times or the
  co-signatures wins 100%; the return-bin route alone about 26%. Stage 2 on
  the defence path is complete.

- **3 December 2026, 0.37.0.0.** Crown stage 2, case 9: R. v. Arsenault
  (c2-09-grandson), fraud over $5,000, in front of Lisle with Marr
  defending, difficulty 4. "Grandma, it's me, I'm in jail": Hedda Vold, 81,
  handed $9,000 in a boot box to a courier at her door. Identity is agreed;
  the trial is about what Brandon Arsenault knew. Marr says he answered a
  job ad and was "just the driver" (the Crown must disclose that Mrs. Vold
  says he said so). The Crown can find the second phone in his glove box
  (ages beside every address and "make them say BAIL"), the other two doors
  that afternoon, his ride-app log (logged off, and the app never handles
  cash), his pay (ten percent of the takings every Friday), the ad itself
  ("no questions") and the real grandson's time card. A Crown motion admits
  the other two doors. Offer: possession of proceeds and repayment. Balance
  (bots, 300 runs): no prep loses; planned prep wins 94% (expert) and 50%
  (average); the phone route about 80%; the money route about 46%; phone and
  money together 100%.

- **3 December 2026, 0.36.0.0.** Defence stage 2, case 9: R. v. Dyck
  (d2-09-whiteout), dangerous driving causing bodily harm, in front of Lisle
  with Crake prosecuting, difficulty 4. A city plow operator on his
  fourteenth hour hit Colleen Bayliss, a hospital porter crossing mid-block
  on Bridge Road in a whiteout. Crake keeps it simple: tired, too fast,
  never saw her. The defence finds the night she can't keep simple: the
  plow's own controller log (31 km/h and braking, not the GPS's 38), the
  radio log where Dyck said "I'm done" at hour twelve and his supervisor
  said "Negative", the airport's weather record (the city pulled its own
  buses), and an engineer who sat in the cab: a person appears at 22 metres
  and a plow needs 30 to stop. Ms. Bayliss is honest and doesn't want him
  jailed. A defence motion keeps out a remark from an operator nobody
  called. Offer: careless driving and a fine. Balance (bots, 300 runs,
  defence effects at 80%): no prep loses; planned prep wins 100%; the radio
  route about 79%; the engineer's route about 85%; the radio log with the
  engineer 100%.

- **3 December 2026, 0.35.0.0.** Crown stage 2, case 8: R. v. Delorme
  (c2-08-cyclist), dangerous driving causing bodily harm, in front of
  Bergeron with Feist defending, difficulty 4. A Swiftbite driver went
  through the light at Gault and Quarter and hit Leah Sokolowski, a music
  teacher on her bike. Feist puts the app on trial: three "running late"
  messages in four minutes. The case is about marked departure, not the
  crash. Amira Haddad pulls the GPS (71 in a 50) and the app's tap log (he
  accepted a fourth order four seconds before impact); the city's signal log
  shows 2.6 seconds of red; the bus camera shows her lights; the bus
  operator saw his face lit blue from below; the reconstruction shows he
  braked only after. Swiftbite's own handbook says to pull over, so the
  Crown can give Feist the app and still win. Two disclosures: the corner
  street light was out, and the bus operator's dislike of delivery drivers.
  A Crown motion keeps out other drivers' crashes. Offer: careless driving.
  Balance (bots, 300 runs): no prep loses; planned prep wins 100% (expert)
  and 95% (average); the app log with the handbook about 81%; the eyewitness
  route without the app log about 29%; the app log alone usually loses.

- **3 December 2026, 0.34.1.0.** The 3D courtroom picks one of the
  recorded takes for objections and rulings (`.t2`, `.t3`), the way the text
  view's play buttons do, so they don't repeat word for word.

- **3 December 2026, 0.34.0.0.** Defence stage 2, case 8: Pruitt v. Kostash
  (d2-08-door-staff), a civil claim in front of Bergeron with Strand for the
  plaintiff, difficulty 4. Shane Pruitt, banned since the Thibodeau fight,
  got into the Ballast Room's kitchen by the staff door; Teo Marangoni
  walked him out by the elbow and Pruitt broke his wrist on the back steps.
  He sues the owner, Nadia Kostash, for $14,500. Three issues: the force,
  the fall and the damages. The bar has changed since stage 1: Teo called
  911 first ("I'll be gentle"), and the steps have a salt log. Grace
  Abernathy saw Pruitt wrench free and swing; the front door audio has him
  promising to "come in the back like last time"; his employer's letter
  shows he was laid off two weeks before the fall and went back on his
  recall date. A defence motion keeps out the old fight. Balance (bots, 300
  runs): no prep loses; planned prep wins outright 86% (expert) and 60%
  (average), the rest partial; without Grace the defence usually wins only
  in part.

- **3 December 2026, 0.33.0.0.** Crown stage 2, case 7: R. v. Okoro
  (c2-07-second-man), in front of Lisle with Haldane defending, difficulty
  4. Two men robbed Old Market Liquor; Hask caught Cody Lauzon with the
  cash, and after a talk in the cruiser Lauzon named Isaac Okoro as the man
  at the door with the tire iron. Hask told Lauzon he would "see what he
  could do" and wrote nothing down. The defence already knows about the
  deal: the Crown's protection is to ask Hask, disclose it, put the Crown's
  position in a letter to Lauzon's lawyer and front it on direct (a direct
  line closes Haldane's cross on it). Brightwater's file is the clean route:
  a double-blind lineup (seventy percent), the knee brace on the store video
  and in the booking photos, Okoro's DNA on the toque at the door, and his
  phone's only gap that month. A Crown motion lets Brightwater read the
  clerk's lineup words. Balance (bots, 300 runs): planned prep wins 73%
  (expert) and 57% (average); Brightwater's route about 99%, fronting the
  deal 100%, Lauzon's word alone loses. Hask gets a habits row: "a deal for
  the second man".

- **3 December 2026, 0.32.0.0.** Stage 2, defence case 7: R. v. Seaborn
  (`d2-07-the-closer`, Judge Okafor, Crake, difficulty 4). The first time
  the player meets Det. Sgt. Wendell Hask on the stand. Danny Seaborn, 19,
  confessed to a pharmacy robbery after six hours and a promise he could go
  home. The win is in the tape: the confession's one checkable detail, a
  "black gym bag", is Hask's word first, taken from Reyes's patrol report,
  and the store video shows a blue pharmacy bag. A transit tap across the
  river and a pharmacist who saw a man half a foot taller back it up. A
  defence motion can exclude the confession. Hask is unshakeable under
  pressure; only the record moves him. Bots: no prep loses; planned prep
  wins 79% (expert); watching the whole interview is the strongest route
  (about 92%); without the tape, an expert Crown usually wins on the
  confession.

- **3 December 2026, 0.31.0.0.** Mementos in the office. Two wall shelves
  went up over the low shelf by the back wall, and every finished case puts
  its memento there, left to right in the order the cases were finished.
  `art/office/mementos.py` builds a small model of each of the 20 mementos
  written so far (the Swiftbite pin, Doreen's ice scraper with its bow, the
  emergency department mug, the framed cab receipt, the rink puck, and so
  on). A case whose memento has no model yet shows a wrapped parcel, so new
  cases never break the shelf. The "Shelf" panel lists each memento with
  the client's note.

- **3 December 2026, 0.30.0.0.** Crown stage 2, case 6: R. v. Brennan
  (`c2-06-fuel-cards`, Judge Okafor, Marr, difficulty 4). Theft over $5,000:
  two parked grain-terminal trucks bought $11,800 of diesel on their fuel
  cards over a winter. Marr's ground is a loose yard, a key on a nail and
  fills no camera saw; the Crown has to be exact. The trail runs from the
  pump camera to the foreman's own pickup to a neighbour who bought the
  diesel at sixty cents a litre; the yard fuel book he helped write answers
  "everybody did". A Crown motion keeps out a retired manager's words unless
  he's called. Bots: no prep loses; planned prep wins 100% (expert) and 97%
  (average); without tying the pickup to Brennan, the case usually fails.

- **3 December 2026, 0.29.0.0.** Stage 2, defence case 6: R. v. Haddad
  (`d2-06-tip-jar`, Judge Lisle, Achterberg, difficulty 4). Amira Haddad,
  the Swiftbite dispatcher from d1-01, is charged with taking $4,100 of
  drivers' tips through an account in her name. The records say otherwise:
  the account was opened with the copy of her licence from her own personnel
  file, the tip rule was changed under the manager's login, his fob is in
  the building every night, and she is the one who reported the shortfall.
  Tyler Dupuis returns as a witness. A defence motion keeps out the payroll
  analyst's login summary. Bots: no prep loses; planned prep wins 100%; the
  developer's reading of the change log is the strongest single route;
  Amira's word and her email alone are not enough.

- **3 December 2026, 0.28.1.0.** Case 1 is voiced. 138 lines of *R. v.
  Dupuis* recorded on ElevenLabs eleven_v4, one take each, about 9,000
  credits: every line by Amadi, Crake, Okafor, Reyes, Dupuis, Becker, Szabo
  and Haddad, the stock lines (objections, rulings, "I call ..."), and the
  first 23 player files. The rest of the player's lines are on hold: Kelbo
  chose a silent player and "key moments only" for the whole game (voiced
  big beats, the rest as text). The player's voices stay cast in
  `cases/voices.json`, so their lines can be recorded later without rework.
  Audio is in `Jxstrr0/longlight-assets` `files/ontherecord/voice/`; word
  timings in `public/voice/timings.json`; a credit row per file in
  `CREDITS.md`.

- **3 December 2026, 0.28.0.0.** Crown stage 2, case 5: R. v. Holloway
  (`c2-05-garage-fire`, Judge Lisle, Haldane, difficulty 3). Arson to
  defraud an insurer: a garage on Gault Street burns, the owner had nearly
  tripled his insurance and claimed a snowmobile that was in his brother-in-
  law's shed. The defence's block heater cord is real and already disclosed;
  the Crown has to meet it honestly (the investigator's "undetermined" first
  note is disclosed too), and the theory that puts the cord first is the
  strongest. A Crown motion admits the accused's recorded statement to the
  insurer. Bots: no prep loses; planned prep wins 99% (expert) and 97%
  (average); without the scene walk or without the padlock, most routes
  lose.

- **3 December 2026, 0.27.0.0.** Stage 2, defence case 5: R. v. Pahl
  (`d2-05-night-nine`). A 67-year-old type 1 diabetic shoved a bus driver at
  a blood sugar of 2.1 and doesn't remember it. The act is on video; the
  trial is about whether his mind was driving his body, and Crake's answer
  is the pump alarm he never saw. The driver is hurt and sympathetic, and
  pressing her backfires. Owen Fairbairn (d1-04) returns as the ER nurse.
  Bots: no prep loses every time; planned prep wins 100% (expert) and 94%
  (average). The run sheet and video alone lose; adding the pump log, the
  endocrinologist or the nurse wins.

- **3 December 2026, 0.26.0.0.** The vertical slice's first pass in 3D.
  - **The Provincial Court** (`art/court/provincial.py`): the bench on a
    dais under the Northmark arms, the clerk's desk, the witness box, both
    counsel tables, the bar, three gallery rows, the sheriff's chair and the
    judge's door. Light is baked; the chairs and desk things are Poly Haven
    models lit live. Its manifest holds where everyone stands or sits and
    nine camera shots, framed for the phone's courtroom strip.
  - **The trial in 3D.** Every trial now has the courtroom above the text
    (with a "Text only" switch, remembered). Each new line plays in turn:
    the camera cuts to whoever speaks (over counsel's shoulder during
    cross), they talk with lip-sync and look at whoever they're answering,
    and a recorded voice plays when there is one. Witnesses walk into the
    box when called; the accused moves there to testify and back after.
    The text log stays the full record. No WebGL: it quietly stays text.
  - **Six more people**: the accused and the witness in case 1 (Dupuis and
    Becker), the clerk, the sheriff, and two looks for the player. Everyone
    now has a seated pose (Rocketbox's seated breathing take).
  - **The stage 1 office** (`art/office/stage1.py`): your desk with the
    case file, laptop and phone, the case board, the cork record wall, a
    shelf, the door, and a window onto the city. "Go to your desk" on the
    title opens it; tapping an object (or its button) glides the camera
    there and shows what it holds: the next file, your career, a voicemail,
    your record, the way back to court.
  - **The record wall** hangs a framed result for every case on the record
    (won in purple, partial in bronze, lost in grey).
  - The Build 3D workflow now builds all three rooms; `tools/pack.mjs` can
    pack just named rooms or people.

- **3 December 2026, 0.25.0.0.** Crown stage 2, case 4: *R. v. Fisk*
  (`cases/c2-04-tracker/`, Judge Bergeron, Feist, difficulty 3). Criminal
  harassment: a GPS tag in an ex-girlfriend's wheel well. Prove what he did,
  her fear, and that he knew. A "prepare the witness" lead lets the Crown
  raise the dog text and the counselling in direct first, which closes those
  lines to Feist (shared `group`s); her labmate is the other way to protect
  her fear. The tag account (activated two weeks after she left, forty looks
  a day) and Reyes's warning at the door ("She's being dramatic"). Recall
  scenes for Crake (by Haugen), Reyes (after Vantassel), Bergeron and Feist.
  131 lines. Bots: planned prep 79% expert / 71% average; prepared, warning
  and texts 82%; labmate instead of preparation 97%; tag account and warning
  without either 0%; no prep 0%.

- **3 December 2026, 0.24.0.0.** Defence stage 2, case 4: *Bly v. Ashdown
  Hardware* (`cases/d2-04-last-shift/`, Judge Okafor, Strand, difficulty 3).
  Kieran Bly, the self-checkout attendant from d1-02, is fired for "time
  theft" two months after testifying, and Ashdown keeps $640 of his last
  cheque. The player sues for the cheque and notice pay. His manager's texts
  asking him in early, the lanes' start-up journals under attendant 0417,
  the pay stub ($24.25 of minutes, a $616 "fraud investigation fee"), the
  Employment Standards Code, the manager who was demoted for backing him,
  and Tamsin Rourke's "That kid cost me". Recall scenes for Amadi and Kieran
  (by Pelletier), Okafor, Strand and Voss. 135 lines. Bots: planned prep
  100% expert / 94% average; the Code route 85%; the journal route 63%; no
  prep 0%.

- **3 December 2026, 0.23.0.0.** Crown stage 2, case 3: *R. v. Sandvik*
  (`cases/c2-03-new-name/`, Judge Okafor, Marr, difficulty 3). Brock Sandvik
  from c1-03, with a new company, three deposits in a month and the same
  "Monday for sure" texts. The credit union refused him two days before the
  first deposit; Tamarack shows a $9,000 materials order cancelled with the
  refund to his own card. New rules feature: a motion can let evidence in,
  not only keep it out. The similar-fact motion is named as
  `granted:similar-fact`, and Hilda Varga only takes the stand if it's
  granted (`tests/rulings.test.ts`). Recall scenes for Crake (by how the
  Varga case ended), Varga, Okafor and Marr. Bots: planned prep 100% expert
  and average; customers, Tamarack, texts and website 80% / 29%; credit
  union and bank 79% / 71%; without answering the lumber order 0%; no prep
  0%.

- **3 December 2026, 0.22.0.0.** Defence stage 2, case 3: *R. v. Mwangi*
  (`cases/d2-03-group-chat/`, Judge Lisle, Achterberg, difficulty 3). A
  flyer carrier is "the guy casing houses" on a neighbourhood group chat; a
  week later a garage is entered and the homeowner "recognizes" him on a
  doorbell clip. The full video (no vest, no face, a bike), the flyer
  company's drop log, the chat's edit history ("probably fine" to "casing
  houses"), Natarajan's notes copied from the chat, and a neighbour who says
  the flyer boy always waves. A lesser verdict (unlawfully in a dwelling-
  house) if identity and entry are proved but not intent. Recall scenes for
  Amadi and Natarajan (by Pelletier), Lisle and Achterberg. 121 lines. Bots:
  planned prep 91% expert / 83% average; the chat route 76%; the neighbour
  route 66%; no prep 0%.

- **3 December 2026, 0.21.0.0.** Crown stage 2, case 2: *R. v. Ashby*
  (`cases/c2-02-mouthwash/`, Judge Lisle, Haldane, difficulty 2). A Calder
  Heights dentist blows 120 and 110 after a school fundraiser; Haldane
  argues mouthwash, a whitening tray and Natarajan's impaired sheet (ticked
  before she saw her walk). The breath room video shows Amundsen watched for
  nine minutes, not fifteen, but the second test came half an hour in. The
  tow inventory finds the mouthwash still sealed. Leaning on the impaired
  sheet is the trap; clean procedure wins. Recall scenes for Crake (by how
  Strom ended), Natarajan (after Haugen), Lisle and Haldane. 125 lines.
  Bots: planned prep 100% expert / 87% average; video, toxicologist and tow
  sheet 97%; video, Amundsen, tow sheet and dash camera 6% (the sheet trap);
  no prep 0%.

- **3 December 2026, 0.20.0.0.** Defence stage 2, case 2: *Abernathy v.
  Rennick Holdings* (`cases/d2-02-cold-room/`, Judge Bergeron, Strand,
  difficulty 2), the first time the defence-path player sues. Grace
  Abernathy's rented commissary cooler died over the August long weekend;
  she claims the stock and the deposit Rennick kept "for the door". Issues:
  the deposit, the compressor, the stock (at cost, not menu prices). Find
  the lease, her freezer sheets and photos, Wozniak and Rennick's own
  maintenance log ("Next spring. CR."), a refrigeration technician and her
  supplier invoices. Recall scenes for Ostrander (by how the Fairbairn flood
  ended), Grace (if the player did the Last Call case), Bergeron, Strand,
  and Rennick if he loses to the player twice. 130 lines. Bots: planned prep
  83% expert / 67% average (the rest partial); the log route 100% / 90%; no
  prep 0% wins, 13% partial.

- **3 December 2026, 0.19.0.0.** Crown stage 2, case 1: *R. v. Pruden*
  (`cases/c2-01-bike-shop/`, Judge Bergeron, Feist, difficulty 2). Dallas
  Pruden from c1-01 again, for a bike shop break-in: a hidden tracker that
  dies in his building's parkade, a pry bar and a charger in his locker, a
  listing with his phone number, and a roommate who shares his fob. The
  owner's sticking lock is already known to Feist, so the Crown has to front
  it. Recall scenes for Crake (by the c1-01 result), Bergeron and Feist, and
  a bitter line from Pruden if he's convicted twice. 126 lines. Bots:
  planned prep 71% expert / 74% average; the listing route 86%; the tool
  mark route 96% expert; no prep 2%.

- **3 December 2026, 0.18.0.0.** Defence stage 2, case 1: *R. v. Lusk*
  (fraud under $5,000, difficulty 2), the first stage 2 case, with the stage
  2 case bible (`docs/bible/STAGE2.md`: twenty premises, the cast's arcs,
  Hask on the stand in case 7 on each path). The man with the swallow tattoo
  from Brandvold is charged with two Ostby cheques cashed on his own
  licence. He says the yard foreman, Bev's nephew Kyle, handed them over as
  the three weeks' wages Bev held back. Two good routes: Kyle's texts ("cash
  it at Bridgehead, not our bank") or the payroll register (held wages,
  $2,120 to the dollar); a third through the yard, Kyle's matching swallow
  and a handwriting examiner. Kyle breaks if pressed hard enough. Judge
  Okafor and Crake; recall scenes for both, for Purcell, and for how
  Brandvold ended. 152 lines, about 10,900 characters. Bots (300 runs): no
  prep loses every time; cheapest-first prep wins 84% expert, 71% average;
  random prep 69% and 52%; Lusk alone loses; Lusk and the texts 85% and 85%;
  Lusk and the payroll 99% and 94%.

- **3 December 2026, 0.17.0.0.** Promotion. The title now lists the docket
  by stage, with a review card at the end of each: promoted if the stage
  earned half its possible points and the make-or-break case (the stage's
  last) was won; otherwise passed over, with two second-chance files and
  then a late promotion. Stage 1's review plays Ostrander and Amadi's verdict
  on the articling year (defence) or Crake's word from the Chief Crown
  (Crown), from `cases/career/stages.json`. Stage 2 shows as being written.
  The second-chance files aren't written yet, so for now a passed-over
  career goes straight on, marked late.

- **3 December 2026, 0.16.1.0.** The voice pipeline. `cases/voices.json`
  says who voices whom (a three-voice shortlist per role from the free
  ElevenLabs library until Kelbo picks; Amira Haddad stays "Hope").
  `node tools/voice-sheet.ts <case>` writes the case's script sheet
  (`cases/d1-01-porch-light/voice-sheet.csv`): one row per audio file, the
  exact text with an audio tag from the line's emotion, the voice and a
  credit estimate. Case 1 is 226 files (147 lines, the player's 47 twice,
  and 32 stock courtroom lines) and about 14,900 credits for one take each,
  measured with the connector's free estimates (about one credit per
  character on every model). Stock lines that change with the case now
  have their own ids (`stock.crake.call.becker`, `stock.player.rest.defence`).
  `tools/voice-import.ts` brings a generation run back in: it checks the
  words against the script, writes the timings, copies the mp3s into the
  asset repo and prints the CREDITS rows. In the text game a recorded line
  gets a small play button. Nothing was generated.

- **3 December 2026, 0.16.0.0.** Judge and rival memory. Judges and
  opposing counsel now remember the player across a career. A judge's
  standing moves with how much of their patience the player kept or wasted,
  gets a little for every clean trial and drops hard for bullying a
  sympathetic witness; it sets their starting patience with the player in
  the next case (up to 12 either way). A rival the player has beaten objects
  more often and more accurately, and one beaten twice offers a deal sooner.
  Cases can play remembered scenes (`recall`): the seven stage 1 cases where
  a judge or rival comes back now open with a line about last time (Crake
  after Dupuis, Okafor after a bullied witness, Haldane after the rink, and
  so on). The career screen has a "Who remembers you" list. Nothing new is
  saved: standing is worked out from the record. Rules in
  `docs/TRIAL-RULES.md`.

- **3 December 2026, 0.15.3.0.** The test line has sound. Kelbo chose the
  studio's asset host for voice, so the file is at
  `assets.longlight.games/ontherecord/voice/d1-01.cross.haddad.03.mp3`
  (longlight-assets #108). In the 3D test the mouth now runs on the audio's
  own clock, at rest while it loads; if the sound can't play, the line
  carries on silently with the same timing.

- **3 December 2026, 0.15.2.0.** First recorded voice line, with Kelbo's yes:
  Amira Haddad's "Drivers don't leave their phones. It's how they get
  paid." in ElevenLabs' stock voice "Hope" (59 credits). Its word timings
  are in `public/voice/timings.json`, and the 3D test's mouth now follows
  them: each word's mouth shapes share the time the voice spent on that
  word. Lines without a recording still use guessed timing. The sound
  itself waits on where audio is hosted.

- **3 December 2026, 0.15.1.0.** The recurring cast in 3D, from Microsoft
  Rocketbox (Kelbo's pick over MakeHuman). `art/people/cast.json` maps 14
  people to Rocketbox avatars: the three Provincial Court judges, Crake and
  Achterberg, Amadi, Strand, Feist, Haldane and Marr, Reyes, Natarajan,
  Purcell, and Amira Haddad (now in her own avatar, so Judge Okafor can
  have the one she had). `build.py --all` builds them all in about a minute
  on four cores, with male or female motion capture as fitting; packed,
  each is about 0.8 to 1.4 MB (15 MB together, loaded one at a time). The
  3D test (`?proof=1`) has an "On the stand" picker and `?who=<id>`.
  Library limits: Rocketbox has one Black woman in office clothes (given to
  Judge Okafor, so Celeste Amadi has a stand-in for now), no plain female
  patrol uniform (Natarajan is in plain clothes), and its male uniform is
  generic. Judges' robes will be made in Blender.

- **3 December 2026, 0.15.0.0.** Crown case 6, *R. v. Vantassel* (robbery,
  difficulty 4, five prep days), the Crown path's stage 1 make-or-break. A
  hooded man held a knife low at the Ferry Street Market's night clerk and
  took $340. Constable Reyes stopped Brett Vantassel six blocks away in a
  jacket with the same torn reflective strip, with twenties and a roll of
  loonies. The catch is a Hask habit: "get the knife before the lawyer".
  Before cautioning him, Reyes asked where the knife was, and Vantassel said
  "I tossed it". It leads to the knife in a storm drain, and it is poison in
  court: Gideon Marr already knows about the missing caution, and leaning on
  the statement wrecks Reyes and the knife with him. The clean case is a
  double-blind lineup (the clerk said "seventy percent" and drew the hooked
  blade before seeing a photo) and the phone's path east from the store
  (two of the five days; he lives two blocks away, which the defence learns).
  Judge Okafor. 126 lines. Bots (400 runs): no prep loses every time; the
  clean route with the phone records wins 99% expert and average; clean
  without the phone wins 82% and 39%; any route that uses the car statement
  loses. The bots ask every helpful-looking question, so the cheapest-first
  row (which reads the notebook and then uses it) loses every time: the case
  hinges on a choice they can't make. Random prep wins 52% and 36%. Both
  paths now have all six stage 1 cases.

- **3 December 2026, 0.14.0.0.** Crown case 5, *R. v. Strom* (impaired
  driving by cannabis, difficulty 3): at 2 a.m. a car ran a red light on
  Gault Street and went through a bus shelter. Its owner, Kayla Strom, was
  in the passenger seat; she says her friend Kai drove and ran. The Crown
  has to prove who drove before anything else. The car's app log loaded her
  driver profile and seat (but anyone with her key would get the same, and
  the defence is told so); the seat is too far forward for a six-foot-one
  man; the woman at the shelter saw her climb out of the driver's door,
  though her 911 call said "a guy ran off from the driver's side". Then
  impairment (the evaluator did the eye exam in a hallway) and black ice
  (the city sanded the street an hour before). Kai himself is a trap: he
  says she drove, but under cross he falls apart. Ines Haldane again, Judge
  Lisle. 112 lines. Bots (400 runs): no prep loses every time; the planned
  prep (witness, car, evaluator, road log) wins 82% expert, 80% average;
  seat, app log, evaluator and road log wins 100% and 96%; skipping the road
  log loses almost every time. Withdrawing a Crown charge now plays its own
  short scene (`outcomes.withdrawn`, written for all five Crown cases)
  instead of the deal's lines.

- **3 December 2026, 0.13.0.0.** Crown case 4, *R. v. Haugen* (uttering
  threats, difficulty 3): after a winter of snow blown onto his driveway, a
  63-year-old shouted at his neighbour, "I'll b— your garage, Bellamy!"
  Burn, says the neighbour; bury, as in snow, says Haugen. The doorbell clip
  loses the word in the wind. A forensic audio examiner (two of the four
  prep days) hears an "r" and a final "n": probable, not certain, and the
  defence gets that word too. Constable Natarajan's notes were written up
  the next morning from the complaint (the Hask habit, now on the Crown's
  side), and a phone app's "bury" captions can be kept out by motion. Lorna
  Feist again, Judge Bergeron. 122 lines. Bots (400 runs): no prep loses
  every time; cheapest-first prep (no examiner) wins 54% expert, 47%
  average; the examiner route wins every time; random prep 80% and 69%.

- **3 December 2026, 0.12.0.0.** Crown case 3, *R. v. Sandvik* (fraud
  under $5,000, difficulty 2): a contractor took a retired teacher's $4,200
  bathroom deposit, promised Monday three times and never came. The Crown
  must prove he knew on the day he took the cheque; Gideon Marr
  (technician) says it's a failed business and a civil matter, in front of
  Judge Okafor. The bank records, the lumber yard (credit frozen, the one
  order returned for cash) and the corporate registry (a struck-off
  company) prove it; the disclosures hand Marr the "estimates only" clause,
  the lumber order, and a customer whose deck did get built, who becomes a
  defence witness only if the Crown finds and discloses her. 120 lines.
  Bots (400 runs): no prep loses every time; cheapest-first prep wins 95%;
  random prep 64% expert, 54% average.

- **3 December 2026, 0.11.0.0.** Crown case 2, *R. v. Kostiuk* (assault,
  difficulty 2): a hockey dad came through the bench gate at the Ironbridge
  rink and put a sixteen-year-old referee on his back; he says he slipped on
  a wet mat. Ines Haldane (showman) defends in front of Judge Lisle. The
  disclosure trade-off bites: meeting the referee and the close-up phone
  video both help, and both hand Haldane something (he first called it a
  "bump"; he pointed near the father's face). Prepared Crown questions take
  the sting out. The coach ("I'll sort that kid out myself") and the ice
  attendant (dry mats) prove it was on purpose. Disclosed knowledge is now
  known to the Crown too, so its own lines can prepare for it. 116 lines.
  Bots (400 runs): no prep wins 16%; cheapest-first prep 81% expert, 80%
  average; coach and attendant route 84% and 79%; meeting the referee
  without the phone video 21% and 15%.

- **3 December 2026, 0.10.0.0.** The Crown path opens. A new career now
  picks its path on the title (Defence or Crown) and can switch until the
  first case starts; "Start a new career" is on the career screen. Crown
  rules: the Crown must disclose what it finds (a lead's `disclose` hands
  the defence knowledge it can use in court, and the case notes say what
  went over), the Crown can withdraw a charge before trial (a partial
  result), and the intake says "Accused". First Crown case, *R. v. Pruden*
  (theft under $5,000, difficulty 1): an e-bike cut off the staff rack at
  Westbank General, the accused stopped riding it forty minutes later with
  a story about a $200 stranger. Crake is the player's supervisor, Lorna
  Feist defends, Judge Bergeron; Reyes's show-up is now the player's
  problem. Meeting the eyewitness or pulling the video helps, but each
  hands the defence something (she saw him from behind; no face on
  camera). 120 lines, about 8,400 characters. Bots (400 runs): no prep
  loses every time; cheapest-first prep wins 82% expert, 68% average; the
  backpack inventory route wins every time; the video and food-truck route
  100% and 46%.

- **3 December 2026, 0.9.0.0.** Case 6, *R. v. Brandvold* (defence, fraud
  under $5,000, difficulty 3), the last stage 1 defence case and the
  player's articling review: three forged roofing-company cheques cashed at
  Quarter Street Cash and Pawn on the licence of Jesse Brandvold, 22, who
  drives the ice resurfacer at the Ironbridge rink. The Crown's case stands
  on three legs, each its own issue: the teller's identification (one
  photo, the licence photo, "the way Sergeant Hask taught us"), his licence
  (lost in August and replaced; every cheque used the lost card), and his
  "admission" at the door (one line written in the car, about any cheque).
  Three good routes: the lost licence, the store's counter stills (a
  swallow tattoo on the man's hand, two days of prep), or the door
  interview and his June paycheque receipt. A motion to exclude the
  single-photo identification. Judge Okafor and Crake again. 135 lines,
  about 10,300 characters. Bots (400 runs): no prep loses every time;
  cheapest-first prep wins 81% expert, 68% average; the stills route 100%
  and 94%; the door route 100% and 96%; random prep 44% and 33%.

- **3 December 2026, 0.8.0.0.** Case 5, *R. v. Arcand* (defence, care or
  control over the limit, difficulty 3): an accountant found asleep in her
  running car in a hotel parkade at minus thirty-four, waiting for a cab.
  Two ways to win: show there was no real risk she'd drive (the cab
  booking, the locked lobby, the guard's own report), or show the breath
  tests weren't done properly (six minutes of observation, not fifteen, and
  a hiccup). Judge Lisle and Crown Achterberg again; Constable Natarajan's
  "impaired sheet" is the third Hask habit. 125 lines, about 9,200
  characters. Bots (400 runs): no prep loses every time; planned prep wins
  95% expert, 65% average; random prep 50% and 30%.

- **3 December 2026, 0.7.0.0.** Case 4, *Rennick Holdings v. Fairbairn*,
  the first civil case (defence, small claims, difficulty 2). A landlord
  sues an emergency nurse for $11,600 after a pipe burst in a cold snap
  while he was away. Three heads of claim (the flood downstairs, repainting,
  carpet), each decided on the balance of probabilities, so partial results
  are common: the defendant pays only the bills that are proved. Judge
  Okafor, Pamela Strand for the landlord (new recurring civil rival,
  showman). 9 leads; a motion to exclude photos taken three weeks later
  during the renovation. 149 lines, about 10,700 characters. Bots (400
  runs): no prep loses every time; planned prep wins 100% expert, 71%
  average (the rest partial); random prep is mostly partial. The interface
  now says "Plaintiff's lawyer" and "offers to settle" in civil cases.

- **3 December 2026, 0.6.0.0.** Case 3, *R. v. Thibodeau* (defence,
  assault causing bodily harm, difficulty 2): a line cook punched a man who
  was waiting for him by the staff door behind an Old Market bar.
  Self-defence: the Crown must disprove the threat or show the punch went too
  far. Judge Bergeron, Crown Crake (her second case against the player),
  Constable Reyes returns. 8 leads; two good paths (the bar's door camera, or
  a food-truck owner's phone video); a motion to make the Crown use the whole
  of the client's statement. 144 lines, about 10,000 characters. Bots (400
  runs): no prep loses every time; listed-order prep wins 83% expert, 73%
  average; the video path wins 100% expert, 94% average.
  Fixed: the issues board and verdict rounded 74.6 up to "75" while
  calling it not proved; numbers now round down.

- **3 December 2026, 0.5.0.0.** Case 2, *R. v. Pelletier* (defence, theft
  under $5,000, difficulty 2): a school bus driver stopped at Ashdown
  Hardware's doors with an unpaid space heater on the bottom rack. Judge
  Lisle, Crown Achterberg (technician). 8 leads over 4 days, the deepest
  three days long (client, technician, the self-checkout journal); three
  theories; a motion to exclude a statement signed for a promise; Kieran Bly,
  a 17-year-old attendant who can be won without pressing. 160 lines, about
  12,500 characters. Bots (400 runs): no prep loses every time; listed-order
  prep wins 93% expert, 45% average; finding the journal wins 100% expert,
  92% average. The title now shows the docket: case 2 opens once case 1 is on
  the record (win or lose), finished cases replay as practice.

- **3 December 2026, 0.4.0.0.** Appeals. After a lost trial, one appeal on
  the judge's errors: each ground is weighed by deciding the case again
  without the tainted evidence (decisive, material, slight, none), padding
  with bad grounds lowers the odds, and an allowed appeal is worth 60% of a
  trial win. The panel gives its reasons; the career record updates. Rules
  in `docs/TRIAL-RULES.md`.

- **3 December 2026, 0.3.0.0.** Career record and save codes. The first
  finish of each case goes on the record (replays are practice and never
  rewrite it); the title shows the tally. "Your career" lists the record
  and moves it between devices: a save code (`OTR1:` + base64url JSON + a
  checksum that refuses damaged codes) to copy, a backup file
  (`on-the-record-backup-YYYY-MM-DD.txt`) to download, and paste or pick a
  file to load one. The device save is now `otr.career.v1` (since 0.99.0.0 one per chair, `otr.career.defence` and `otr.career.crown`; holds the record
  and the case in progress); an old `otr.run.v1` save is carried over.

- **3 December 2026, 0.2.1.0.** The 3D test's files are packed by
  `tools/pack.mjs` (meshopt, sparse face shapes, KTX2): 4.4 MB down to
  2.1 MB with no visible change. New **Build 3D** workflow rebuilds and
  packs the scenes in Actions on any branch but `main` (Blender 5.3.0,
  checksum-checked) and commits the result to that branch.

- **3 December 2026.** Pipeline proof, first pass. `art/court/corner.py`
  builds a Provincial Court corner (witness box, bench on its dais, clerk's
  desk, counsel table, ash panelling, the arms of Northmark, clerestory and a
  light well) in headless Blender, bakes a 1024 px Cycles lightmap (lighting
  only, denoised) in about two minutes on four cores, and exports a 1.5 MB
  glb. `art/people/build.py` turns Rocketbox Business_Female_01 into a
  2.3 MB glb with 15 visemes, blinks and expressions, and three motion
  capture clips retargeted to it. The game opens both at `?proof=1`:
  three fixed cameras, the room drawn unlit with its lightmap (12 to 13
  draw calls), the witness lit live, idle/talk/listen clips, blinks, eyes
  and head that follow the camera, and mouth shapes from the text with
  placeholder timing. Still to do: one voiced line (needs an ElevenLabs
  quote and a yes) and a measurement on a real mid-range phone.

- **3 December 2026, 0.1.0.0.** Case 1 playable in text on the phone: case
  file, case board with prep days, pretrial (offer, theory, motion), the
  trial with the issues board (meters with a bar at 75, "proved"/"doubt"
  words and stripes so it never relies on colour), transcript, action
  sheet, objections, record drawer and closing picks, then the verdict,
  outcome scene and memento. Saves on the device (`otr.run.v1`).
  `tools/shots.cjs` takes a screenshot tour.

- **3 December 2026.** Bibles (world, cast, writing guide), continuity ledger
  filled in, and case 1: *R. v. Dupuis*, a mischief trial on a minus-38 night
  in the Flats. 147 lines, about 9,800 characters. Opposing counsel now
  paces its points across witnesses and values its weakest issue most; each
  side gets 2 AP per witness (was 3). Bot results (400 runs): with no prep
  every policy loses; random prep, expert 81% and average 73%; planned prep,
  expert 86% and average 85%; button-mashing 3 to 6%; passive 0%.

- **3 December 2026.** Investigation (leads, prep days, unlocks, dead ends),
  pretrial (theories, one motion, plea and settlement offers, Crown
  withdrawal), the case validator, balance bot runner `tools/bots.ts`, and a
  test that validates and plays every case in `cases/`.

- **3 December 2026.** Trial engine: case file types, action-point rounds,
  objections, press and impeach, composure and credibility, recess, rest,
  closing from the record, judge patience and appealable errors, opposing
  counsel with three styles, judge-alone verdicts, record points, balance
  bots, 20 engine tests.

- **3 December 2026, 0.0.1.0.** Repo set up: Vite + TypeScript + three.js,
  title card in the Longlight brand, seeded RNG with a purity test, repo check
  (privacy shapes, VERSION, credits), Check and deploy workflow, Release
  workflow.
