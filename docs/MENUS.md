# Menus over 3D

How the game's screens look and behave. Kelbo, 3 December 2026: "less
scrolling, more menus with 3D background". Approved from the mockups in the
project files (`ontherecord/menus/`).

## The rules every screen follows

- **No page scroll.** A screen fits the window, phone or PC. If something is
  long (a review scene, a long case summary), only that panel scrolls, never
  the page.
- **Each moment lives in its room.** The room is the backdrop, glass panels sit
  over it. One room stays loaded between screens (`game/ui/scene.ts`), so going
  from the docket to a case only moves the camera.
- **Long lists become tabs, grids and drill-downs.** A list of choices shows
  short cards; tapping one opens it in full with the button that makes the
  choice and a way back.
- **3D off still works.** With "3D scenes" off in Settings, on Save-Data, or with
  no WebGL, the same panels sit on a plain dark backdrop.
- **Always the dark, after-hours look**, whatever the device theme, because the
  rooms are daylit. Since 1.18.0.0 the whole game is: no light theme is left.
- **The menu button is in every top bar** past the start screen
  (`gameMenuButton`): how this screen is played, Sound, Display and pace,
  Feedback and the way out. In court the trial waits while it's open.
- **The game asks its own questions** (`ask`, `game/ui/dialog.ts`), never
  `window.confirm`. The heading is the question, the button a verb, and the
  focus starts on the safe answer. `tests/dialogs.test.ts` checks it.
- **A keyboard plays everything** (`game/ui/keys.ts`). A new list of choices
  calls `numbered()`; a button with its own letter gets `data-hotkey`. The
  rest works off the buttons' own classes.
- **Results never rely on colour alone.** Stamps carry the word (Won, Partial,
  Lost).
- **A screen reader and the keyboard keep their place.** `arrive()` titles the
  page and moves the focus to the screen's `h1`, so every screen has one. A
  redraw of the same screen goes through `keepFocus()`. New lines are read
  out with `announce()`. Arrows move along any `tablist` or `radiogroup`.
- **Taps are 44 px tall**, by size or by an `::after` that widens the area
  (the end of `game/style.css`).

## Screens

| Screen | Room and camera | Layout | State |
| --- | --- | --- | --- |
| Docket | Office, `desk` | Case folder: a tab per stage (plus Firm, Extras), the front page shows what needs you now or the file you tapped, file tabs below. Dock: Your desk, Your record | Done (0.78.0.0) |
| Intake and investigation | Office, `desk` then `board` | Client across the desk in subtitles; the case board with Leads, Notes and File tabs and a follow sheet; each lead plays as a scene, then pins its note | Done (0.78.0.0) |
| The pinned board (cases with `investigation.board`) | Office, fitted to the gap | Notes, photos and string on a cork board. When a lead's note shows, its pin lands up close, then the camera stands back while the string runs. The Notes tab is a slim row of the pins; tapping one, or the note on the board, goes in close with its full text and what it's tied to | First case (1.12.0.0), every stage 1 trial (1.14.0.0), every stage 2 trial (1.16.0.0) |
| Pretrial | Office, `laptop` | The offer plays as a scene first; Offer, Theory and Motion tabs with ✓ marks; a ruling plays as a scene; the bottom sheet lists what's missing before court | Done (0.78.0.0) |
| Trial | Courtroom (each case's own court), full screen | Subtitles play each line as the room does; your move shows as a short list of buttons once the lines have played (Next, or Skip to my move); a slim issues strip; Record, Board and Log drawers. With 3D off, the lines step through on a tap | Done (0.81.0.0) |
| Verdict | Courtroom, `judge` (after a deal or a withdrawn charge, the office `desk`) | Three pages: the stamp (and the appeal card), how the issues landed and the memento, what people said. Paged with dots on a phone; on a PC the first two sit side by side under the judge, with "What they said" a tap away | Done (0.82.0.0) |
| Your desk | The office itself, tappable, full screen | Buttons for the things in the room and a sheet for the one picked: under the room on a phone, beside it on a PC. `game/ui/office-screen.ts` | On the set (1.18.0.0) |
| Career and record | Office, `record` | Every verdict framed on the wall, mementos on the shelf; a win/partial/loss tally; Record, People, Look and Saves tabs | Done (0.78.0.0) |
| Bench mode: chambers | The judge's chambers for the court they sit in now (`chambers1` to `chambers3`): the wide shot for a court's tab, `record` (the bound judgments) for Record, `desk` for a case's file. The empty courtroom picture with 3D scenes off | "The bench" on the home menu once the career is over. A tab per court (Provincial, King's Bench, Appeal) and Record; the front card is the case that needs you now; tapping a case opens its file with "Take the bench" (or practice once it's done). `game/ui/chambers.ts` | First pass (0.98.0.0), the room (0.99.5.0) |
| Bench mode: the sitting | The same picture for the motions; the case's courtroom for the trial | The file and each motion with what counsel can point to (✓ shown, ✗ gaps), Grant or Deny. The trial as a lawyer's, but the moves panel holds the player's calls: Sustained or Overruled with what the ground means, and the step-ins. Bench book and Log drawers, no issues strip. Then findings with reasons, the jury charge or the vote on one page, and the result: how it held up, the appeal, the board revealed and every ruling with the right call. `game/ui/bench-screen.ts` | First pass (0.98.0.0) |
| Bench mode: appeals from other judges | The empty courtroom picture | One page: the record (each issue against the bar), the grounds with what undoing each error would change, a vote on each, then the court's decision and how much each error mattered. `game/ui/review-screen.ts` | First pass (0.98.0.0) |

## Code

- `game/ui/scene.ts`: `setScene({ room, shot, path, stage, tallFocus, wideFocus, record, mementos })`
  and `setScene(null)`. `tallFocus` lifts the shot's subject up the screen on
  phones, where panels cover the bottom; `wideFocus` slides it left on PCs,
  where panels sit on the right (`OfficeView.setLift`, a view offset, so the
  room's cameras don't change). `record` and `mementos` dress the record wall
  and shelf (the career screen passes them). The set renders only while the camera
  moves (`idle`), and ignores taps (`interactive: false`).
- `board` on a `setScene` request pins up the case's notes
  (`OfficeView.setCaseBoard`). On the `board` shot the camera then fits the
  board, or the pin `focus`, into the gap the menus leave (`goBoard`). A
  request without it takes the board down.
- Shared pieces in `game/style.css` under "The set": `.screen--set`, `.glass`,
  `.hud`, `.dock`, `.set__window` (the gap the room shows through).
- `game/ui/court-stage.ts`: `CourtStage` plays the trial log in the room and
  tells the trial screen what to show (`onShow`) and when your move can show
  (`onIdle`); `skip()` and `skipAll()` move on. `CourtView.setLift` lifts the
  speaker above the panels on phones, `hush()` stops a line mid-way. `hold(shot, trial)`
  stops the lines and keeps one camera still (the judge, behind the verdict).
- `game/render/visitor.ts` (and `game/ui/guest.ts`): someone in the visitor's
  chair for a scene marked `inOffice`. `setScene`'s `visitor` fetches them
  (from when their lead is picked) and seats them when the scene plays; the
  camera stays on the board or desk until they're there. Close shots while
  they speak, the wide one while you ask and once the scene is over, framed
  and drifting by the court's rules (`framing.ts`). Their voice plays by itself, as in court; ▶ says the line
  again. The scene ends on "Pin it to the board", which cuts to the board and
  the note. One visitor is kept at a time, until someone else is asked in. With 3D
  off the scene plays as text as before.
- `game/ui/talk.ts`: `subtitles(lines, { playerId, done })`, a scene one line
  at a time with a nameplate, its voice, Next, ‹ back a line, and "All lines" to read it as
  a list. The box is as tall as the scene's longest line from the start, so
  Next never moves.
- Lines in court and in the career's big moments move on by themselves, or
  wait for Next with Settings › Display and pace › Lines in court ›
  "Wait for me" (`settings.pace`, `otr.pace`; 1.18.0.0).
- `arrive(screen, name)` (`game/ui/dom.ts`) fades a new screen's panels in over
  the room; drawing the same screen again doesn't.
- The trial's moves panel (`.moves`) never pushes its button off a phone:
  the list scrolls inside `.moves__scroll` with a "More below ↓" hint, and
  the confirm button (Make the opening, Close) sits pinned in `.moves__foot`.
  The camera aims the speaker at the gap the panels leave (`gapLift` in
  `game/ui/play.ts`), so larger text never hides a face. On each cut it
  also frames the shot's people inside that gap (`trialGap` measures it
  between the top panels and the highest bottom panel; `game/render/framing.ts`
  turns the camera a little, widens the lens or steps aside so the speaker
  is whole, no face is half off the screen and no nearer head blocks the
  witness), and eases to a new framing when the panels change. The docket's
  "Open the file" sticks to the bottom of the front page.
- Leads a scene just opened carry a "New" tag and sort first on the board
  (the tab reads "Leads · new"). Leaving investigation with days and leads
  left asks first.
- Closing arguments carry a status line (`.move__status`): "✓ On the record"
  or what's still missing. The On the record drawer lists your closing
  arguments the same way during the trial (`closingCheck`).
- After a trial the result has a fourth page, "What you missed"
  (`debriefPage`): after a loss it's part of the way through (verdict, how it
  landed, what they said, what you missed); after a win or partial it's a
  button on the last page.
- A phone held sideways (landscape, under 500 px tall, touch) sees "Turn your
  phone upright to play" (`.turn` in `index.html`) instead of the game. The
  installed app on a phone also locks upright (`lockUpright` in
  `game/main.ts`). Tablets and PCs turn freely.
- A screen that isn't on the set yet calls `setScene(null)` (see
  `game/main.ts`).
