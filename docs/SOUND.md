# Sound and music

Everything the game plays besides the voices (player experience suggestion
2, built 4 December 2026). Voices are in `docs/VOICE.md`.

## Where it comes from

- **ElevenLabs, all of it** (Kelbo's choice, 4 December 2026, with a hard cap
  of 63,000 credits; 24,779 were used). Sound Effects v3 for the room tones
  and effects, Music v2.5 (instrumental) for the music. Credited in
  `CREDITS.md`, "Sound and music".
- **The crowd and office talk** (15 cues, the `shot.gallery.*`,
  `shot.verdict.*`, `room.gallery.full`, `room.gallery.tense` and
  `room.*.talk` entries in the cue sheet) came later the same day, with the
  career, bench and office voice extras (Kelbo's cap for that work: 45,000
  credits, `docs/VOICE.md`). Same model, same levelling, except that one loud
  clatter in `room.suite.talk` was softened by hand afterwards (ffmpeg
  `volume=2.3dB,alimiter=limit=0.2`), so re-running the prep script alone
  won't match the live file. The breakdown gasp stays `shot.gasp`; a
  separate big gasp was dropped.
- **The cue sheet** is `art/sound/cues.json`: one entry per cue with its
  kind (`loop`, `shot`, `music`), length, what it's for, the prompt it was
  made from, and `pick`, the take the game uses. Every music prompt shares
  one palette (felt piano, warm strings, a soft analog pad, D minor and F
  major, about 72 BPM) so the pieces sound like one score.
- **Levelling:** `node art/sound/prep.mjs <raw dir> <out dir>` turns the raw
  takes (`<cue>.<take>.mp3`) into the game's files: effects trimmed and set
  to -20 LUFS in mono, room tones made seamless (the last 2 s crossfade into
  the start) at -30 LUFS, music at -18 LUFS with a 2 s fade out. All mp3,
  44.1 kHz, 128 kbps. Needs ffmpeg.
- **The files** live in `Jxstrr0/longlight-assets` under
  `files/ontherecord/sound/<cue>.mp3` and play from
  `https://assets.longlight.games/ontherecord/sound/`. A changed file gets a
  new name (`shot.gavel-v2`), like every asset there. The raw takes are kept
  in the project's shared files (`otr-sound/raw/`), not in either repo.
- **Picks** were made by measurement (loudness, clipping, silences, how many
  hits a take has), not by ear. To swap one, change `pick` in the cue sheet,
  run the prep script on the raw takes, and upload the new file under a new
  name.

## How the game uses it

`game/sound/engine.ts` plays it; `game/sound/mix.ts` holds the balance
between cues (0 to 1, on top of the levelling) and which room gets which
tone. Screens say what should be heard and the engine does the fades:

| Call | What it does |
| --- | --- |
| `setLoops([...])` | The room tones and weather for this screen; others fade out |
| `setMusic(id, rest)` | The music bed: plays through, rests `rest` seconds, plays again |
| `sting(id)` | A short piece over the bed (verdict, promotion); the bed dips under it |
| `sfx(id, { delay, level })` | One effect, once, `delay` seconds after the call (dropped if it can't start within half a second of that) |
| `watchVoice(audio)` | The music dips while a recorded line plays |
| `cancelShots()` | Leaving a screen: drops the effects it hadn't played yet |
| `preload(ids)`, `preloadMusic(ids)` | Fetch effects or music ahead of their cue |

Where each sound comes in:

- **Home screen:** the Provincial Court's hum and the main theme.
- **Office screens** (docket, case work, desk, record): the office's tone
  (stages 1 and 2 the open office, stage 3 the tower, stage 4 the suite)
  with its background talk through the walls (`room.office.talk`,
  `room.tower.talk`, `room.suite.talk`), the weather on the glass (wind from
  November to March, otherwise the city with rain one day in four) and the
  stage's theme.
- **Office chatter** (`game/sound/chatter.ts`): every 40 to 80 seconds or
  so, someone in the office says one of the overheard lines in
  `cases/career/office-chatter.json`, quietly (0.4 of the voice volume):
  the colleagues of that path and stage, the junior the player mentors
  (stage 3 on) and the staff hired for the suite. Only over an office's
  room tone, never over another voice or during a review or the ending,
  never with voices off, and no line comes round again until the others
  have.
- **The trial:** the courtroom's tone (with the public gallery's murmur in
  the trial courts: fuller in King's Bench, holding its breath through
  closings and the verdict), the gallery hushing, all rise and the clerk
  opening court, the gavel and "Please be seated" at the openings,
  footsteps, a chair and the gallery stirring when a witness takes the
  stand, a soft knock under Sustained or Overruled, a thud and whispers when
  an exhibit goes in, a sharp breath when an impeachment lands, a gasp when
  a witness breaks, the clerk calling a recess, and two raps for the
  verdict. The music follows the issues board: low
  through the first side's case, middle through the second, high in
  closings, one step higher whenever an issue is within ten points of its
  bar. It falls silent for the verdict.
- **The result:** a win, partial or loss sting and the stamp as the case
  goes on the record. In the trial courts the gallery answers the verdict
  (relief at an acquittal or a claim dismissed, shock at a conviction or a
  finding of liability, a split murmur at a partial result; at a
  conviction, a sob, an outburst and the clerk calling for order), then the
  clerk adjourns court and the seats empty. The Court of Appeal only
  adjourns.
- **Promotions and the ending** (`game/ui/moment.ts`): the stage's theme
  under the review, the promotion sting with the stamp and applause, the
  door into the new office; the ending's own piece by title (managing,
  named partner, founder), then the credits music.
- **The bench's chambers:** a quiet room and the bench theme.

## Keeping up with quick taps

Kelbo (8 December 2026): the sound should keep up, on time, however quickly
the player taps through the menus. How it does:

- **Leaving a screen stops what it was saying.** `changeScreen`
  (`game/sound/screen.ts`) runs as each screen opens from `main.ts` (home,
  docket, desk, record, case, chambers, sitting) and as a scene starts
  (`moment.ts`). It stops the voice line, drops the effects still to come
  (`cancelShots`: the gallery's sob after a verdict, the stamp on the
  result, a scene step's applause not yet heard) and fades out a sting.
  Long effects already playing fade out in a third of a second; one that
  has only just started plays out. Opening the same screen again (the
  docket redrawing after a pick) changes nothing. Room tones and music beds
  are left to the next screen's own `setLoops` and `setMusic`.
- **Short fades.** Room tones fade in over 1.2 s and out over 1 s; a new
  music bed crosses the old one over 1.2 s (`FADES` in `engine.ts`).
- **Quick returns pick up where they were.** A room tone or bed asked for
  again while it's still fading out comes back up from there, instead of a
  second copy starting (and a bed starting again from the top).
- **Effects on time.** A delay counts from when the screen asked for the
  effect, even when its file has to download first; an effect that can't
  start within half a second of its moment (`LATE`) isn't played at all,
  rather than a gavel landing on the wrong line. The first tap's own
  effects wait for sound to start and keep their timing. Each screen
  fetches the effects it uses ahead: the common ones as sound starts, the
  court's when the trial opens (the gallery's too), the verdict's when
  closings start, a scene's when it starts.
- **Voice lines start on their cue.** In court the next three lines'
  recordings (every take) and word timings are fetched while the current
  one plays (`primeVoice` in `game/voice/player.ts`, `primeAhead` in
  `court-stage.ts`), the clerk's opening lines on the pretrial screen and
  the rest when the trial opens; a scene
  fetches its next line; a vote read in turn fetches them all. They play
  from memory (`game/sound/fetched.ts`, a blob: copy), so the voice and the
  mouth start together. Only with the 3D court showing (with it off, lines
  are read, not heard).
- **Music on its cue.** The trial's middle and high beds are fetched when
  the trial opens (the low one starts at once), the three verdict stings
  when closings start, a scene's later pieces when it starts, and the
  office's bed a few seconds into the home screen.
- **The music stays down between lines.** It dips under a voice at once
  and only comes back up once no line has played for 0.6 s
  (`DUCK_HOLD`), so it doesn't swell in the gap between two lines. Two
  voices at once count as one dip.

Fetching ahead needs the asset host's CORS, like Web Audio; where it isn't
there, the game streams each file when it's wanted, as before. The page
policy allows the game to fetch from `/ontherecord/voice/` for it.
`tests/sound-timing.test.ts` covers the timing rules with a stand-in for the
browser's audio.

## Settings

Settings has **Sound effects** (`otr.sfx`, default 70) and **Music**
(`otr.music`, default 50) beside the Voices switch and Voice volume. Sound
effects covers the room tones too. A slider at 0 stops that kind of sound
entirely (nothing downloads).

## Two ways to play

Browsers only allow sound after the first tap, so the engine starts then.
It checks once whether the asset host shares its files with the game's
address (CORS):

- **Web Audio** when it does: room tones loop with no gap and every level
  follows the sliders, iPhones included.
- **Plain audio elements** when it doesn't: everything still plays, but
  iPhones ignore volume levels on audio elements, so there the sliders only
  mute or unmute, and a room tone may have a tiny gap where it loops.

The asset bucket's CORS list includes `https://ontherecord.longlight.games`
(added 4 December 2026, Kelbo's yes), so the live game plays the first way.
A copy served from anywhere else (a preview, `npm run dev` on another port)
falls back to the second. The page policy (`scripts/page-policy.mjs`) lets
the game fetch from `/ontherecord/sound/` for the first way, and from
`/ontherecord/voice/` to fetch lines ahead.

A hidden tab goes quiet and picks up where it was.
