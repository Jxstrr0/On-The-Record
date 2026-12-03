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
- **Always the dark, after-hours look** over a room, whatever the device theme
  (like the home screen), because the rooms are daylit.
- **Results never rely on colour alone.** Stamps carry the word (Won, Partial,
  Lost).

## Screens

| Screen | Room and camera | Layout | State |
| --- | --- | --- | --- |
| Docket | Office, `desk` | Case folder: a tab per stage (plus Firm, Extras), the front page shows what needs you now or the file you tapped, file tabs below. Dock: Your desk, Your record | Done (0.70.0.0) |
| Intake and investigation | Office, `desk` then `board` | Client across the desk in subtitles; the case board with Leads, Notes and File tabs and a follow sheet | Next |
| Pretrial | Office | Theory, motion and offer as tabs | To do |
| Trial | Courtroom | Subtitle box with a nameplate, up to four choice buttons, slim issues strip, drawers for the log, record and board | To do |
| Verdict | Courtroom, `judge` | Three pages: the stamp, how the issues landed and the memento, what people said | To do |
| Career and record | Office, record wall | Panels over the wall | To do |

## Code

- `game/ui/scene.ts`: `setScene({ room, shot, path, stage, tallFocus })` and
  `setScene(null)`. `tallFocus` lifts the shot's subject up the screen on
  phones, where panels cover the bottom (`OfficeView.setLift`, a view offset,
  so the room's cameras don't change). The set renders only while the camera
  moves (`idle`), and ignores taps (`interactive: false`).
- Shared pieces in `game/style.css` under "The set": `.screen--set`, `.glass`,
  `.hud`, `.dock`, `.set__window` (the gap the room shows through).
- A screen that isn't on the set yet calls `setScene(null)` (see
  `game/main.ts`).
