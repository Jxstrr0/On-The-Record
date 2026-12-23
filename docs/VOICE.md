# Voice plan

How On the Record is voiced, what is recorded, and how to record more.
Kelbo's decision (3 December 2026): **key moments only**, with a **silent
player**. The cast speaks on each case's big beats; everything else stays as
text on screen. The player's lines stay on the script sheets and their voices
stay cast, so they can be recorded later as a drop-in.

## What gets recorded

The rule is code, in `game/voice/plan.ts` (`planCase`). Every voice line of a
case gets one of five plans:

| Plan | What | Takes |
| --- | --- | --- |
| `library` | Shared courtroom lines a recurring judge or lawyer says in every case: objections, sustained, overruled, nothing further, recess, cutting a witness off | 3 (`<key>`, `<key>.t2`, `<key>.t3`) |
| `key` | A case's big beats: the whole briefing, everything a visitor says in the office (`inOffice` leads), the first line of the first interview, the pretrial ruling, the first line of the other side's opening and closing, each witness breaking (in the Court of Appeal, the questions from the bench and the dissent), and the verdict scene | 1 |
| `bark` | Short case lines heard often: calling a witness, resting, "I've told you what I know" | 1 |
| `text` | Everything else: shown on screen, not recorded | 0 |
| `player` | The player's own lines: silent for now | 0 |

In detail: every non-player line in the `intake`, `motion`, `broken`,
`question`, `dissent` and `outcome` scenes is `key`, and so is every one in a lead marked `inOffice`; in `lead`, `opening` and `closing` only the first
non-player line is. `cases/voice-plan.json` can add (`add`) or drop (`drop`)
single lines for one case, by line ID, when the rule picks the wrong beat.

The judge's one-line reason after each ruling (`REASON` in
`game/rules/stock.ts`, playtest round 1) has no line ID, so it is text only
and costs nothing. To voice it later, give each reason a stock key per judge
and add the keys to `LIBRARY_KEYS`: ten short lines per judge.

Library lines have three takes so repeats don't sound canned. The game plays a
random recorded take (`game/voice/player.ts`); the courtroom does the same when
it finds the extra keys in `public/voice/timings.json`. (The game never
fetches that file whole: the build splits it into `voice/recorded.json` and
`voice/words/<group>.json`, `game/voice/timings.ts`.)

## What it costs

About 1 credit per character of the text sent (audio tag included), on
ElevenLabs `eleven_v4`. A case's key moments are 26 to 30 files and about
2,000 to 2,500 credits. The library (126 takes) cost about 4,600 once.

| Recorded | Files | Credits |
| --- | --- | --- |
| Case 1 (`d1-01`), every non-player line (0.28.1.0) | 139 | about 9,200 |
| Library plus key moments for 14 more cases (0.43.1.0) | 505 | 39,108 |
| Key moments for `d2-03`, `d2-04`, `d2-05` (0.43.1.0) | 76 | 6,358 |
| Briefings for `d2-06` and `d2-07`, the last of the month's credits (0.43.1.0) | 6 | 773 |
| Key moments for the rest of stage 2, both stage 2 second-chance files and the first four stage 3 cases (`c3-01a` to `c3-02b`) (0.89.2.0) | 580 | 53,744 |
| Key moments for the rest of the Crown's stage 3 cases (`c3-03a` to `c3-10b`) (0.89.4.0) | 498 | 59,798 |
| The rest: the defence's stage 3 cases, the stage 3 second-chance files, stage 4 and the stage 4 second-chance files (0.90.8.0) | 1,215 | about 119,700 |
| Career, bench and office extras (see below) | 718 | about 41,800 |
| The 24 file pairs of stages 1 and 2 (d1-02b to d1-05b, c1-02b to c1-05b, d2-02b to d2-09b, c2-02b to c2-09b), their witness calls and three intake variants (0.99.9.1) | 754 | about 75,300 |
| What visitors say in the office in the other stage 1 cases, and three Lam and Ostby lines again in women's voices (1.14.1.0) | 104 | about 11,600 |
| What visitors say in the office in the stage 2 cases (1.15.0.0) | 112 | about 13,800 |
| Holly Gagne's four lines (R. v. Wasylyshen) in a new voice, because her old one was switched off (1.15.0.1) | 4 | 422 |

Every key moment, bark and library take is now recorded (0.90.8.0): 3,019
files. The last 1,147 went through the regular ElevenLabs API instead of
Flows, because the Creator plan caps Flows at about 1,000 generations a day.
`Jxstrr0/longlight-assets` has a by-hand **Voice recorder** workflow
(`voice-tts.yml`) that reads a `voice-jobs/<name>.json` file and returns
the mp3s with word timings, with the same voices, `eleven_v4` and mp3
settings; its key is the `OTR_VOICE_API` secret with its own credit limit.
Solberg (`c2-04`) was recast to Julie Schneck because her first voice left
the ElevenLabs library. Ben Liang (`d3-08a`) was recast to Exodus for the same
reason, and Justice Ivanova (stage 4) to Aurora, because her first voice id
in the cast list was cut short and never worked.

## Career, bench and office extras

Kelbo approved a second set on 4 December 2026 (cap 45,000 credits), lines
that live outside the cases. `game/voice/extras.ts` lists them (pure, so the
recording tool and the game read the same keys) and `tools/voice-extras.ts`
writes Voice recorder jobs for whatever isn't recorded yet.

| Group | Where the text lives | Keys | Takes |
| --- | --- | --- | --- |
| Stage reviews and endings | `cases/career/stages.json`, `endings.json` | the line's id (`career.d1.amadi.01`, `ending.named.vance.02`) | 3 |
| Hiring lines (juniors, stage 4 staff) | `cases/career/firm.json` | the line's id (`firm.junior.kwan.01`) | 3 |
| Court clerks, one per court | `cases/career/bench-voice.json` `clerks` | `stock.clerk.<court>.<line>` (open, seated, rise, recess, adjourn, order, jury) | 3 |
| Bench counsel: the table the player sits at as a lawyer, voiced by someone else on the bench | `bench-voice.json` `counsel`, `counselLines` | `bench.<crown or defence>.<stock key>` | 3 |
| Counsel's asks at a step-in moment (recess, a second recess, moving on) | `bench-voice.json` `asks` | `stock.<counsel>.bench.<ask>`, or `bench.<side>.<ask>` | 3 |
| The appeal court's answer on the player's judgment (Strathearn) | `bench-voice.json` `appeal` | `stock.strathearn.appeal.<dismissed, harmless or allowed>` | 3 |
| The justices' votes beside the player (Holmgren, Kalsi, Ivanova) | `bench-voice.json` `votes` | `stock.<justice>.vote.<dismiss, allow, agree or dissent>` | 3 |
| "I call ..." for the bench counsel, one per witness the player's table calls | built from the cases | `bench.<side>.call.<witness id>` | 1 |
| Office chatter | `cases/career/office-chatter.json` | `office.<speaker>.<nn>` | 1 |

Five new voices: the three clerks (Eryn for the Provincial Court, Austin for
King's Bench, David Castlemore for the Court of Appeal) and the two bench
counsel (Jennifer for the Crown or plaintiff, Joseph for the defence or
defendant).

Recorded on 4 December 2026: 718 files. The reviews, endings and hiring
lines went through Flows (125 takes, about 16,200 credits) until Flows hit
its daily limit, and the rest went through the Voice recorder (562 files,
25,000 characters). The last 25 of the 257 calls followed once the crowd
sounds were done and the cap still had room (a second Voice recorder run,
585 characters), so every call is spoken.

How the game plays them:

- **Stage reviews and the ending** (`game/ui/moment.ts`): each line is
  spoken, and moves on a beat after the voice ends.
- **Hiring:** a play button beside the junior's or the staff member's line.
- **The courtroom** (`game/ui/court-stage.ts`): the clerk opens court ("Order.
  All rise..."), the gavel, then "Please be seated"; calls the recess the
  judge grants; calls for order after an outburst at a conviction; and
  adjourns court after the verdict. A speaker who isn't in the 3D room (the
  clerk) is heard without being seen (`render/court.ts`).
- **Bench mode:** the player's old table speaks in the bench counsel's
  voice for its side; counsel ask for a recess aloud and say "I'll move on"
  when told to; the appeal court gives its answer on the result page, and in
  the Court of Appeal the other justices give their votes.
- **The office:** now and then someone in the office says one of the
  overheard lines, quietly (`game/sound/chatter.ts`; see `docs/SOUND.md`).

## Recording more

Never spend credits without Kelbo's yes and a quote (see `CLAUDE.md`).

1. Cast anyone new in `cases/voices.json` (`status: "cast"`, `voice`,
   `voice_id`, `direction`). `tests/voice.test.ts` fails while a recorded line
   has no voice. Don't reuse a voice another character already has.
2. `node tools/voice-sheet.ts <case id>` writes the case's
   `voice-sheet.csv` (a shared second-chance file gets both chairs' lines): one row per file with the exact text sent, the voice,
   the plan and a credit estimate, and prints the totals.
3. Generate the planned rows (`plan` is `key`, `bark` or `library`) that
   aren't in `public/voice/timings.json` yet, one take each (three for the
   library). Check the account balance first and keep a margin.
4. `node tools/voice-import.ts <results.json> --assets ../longlight-assets
   --audio <dir>` checks each take's words against the line, writes the word
   timings into `public/voice/timings.json`, copies the files into
   `Jxstrr0/longlight-assets` `files/ontherecord/voice/` and prints a
   `CREDITS.md` row per file.
5. Open a pull request in `longlight-assets` (the upload to
   `assets.longlight.games/ontherecord/voice/` runs on merge) and one here
   with the timings, credits and sheets.

To change a line that's already recorded, regenerate that one line, never a
whole case. Import it as usual: `voice-import` sees the key is already timed,
adds `"rev": 2` (then 3, ...) to its entry in `public/voice/timings.json` and
copies the take to the asset repo as `<key>.r2.mp3`. The game asks for that
name (`voiceFile` in `game/voice/lines.ts`; the build puts the revisions in
`voice/recorded.json`), so browsers that kept the old take fetch the new one,
and the asset host never overwrites a file. Import each re-recording once:
a second import of the same take would bump the revision again.

## Adding the player's voice later

The two player voices (`player.p1`, `player.p2`) are cast. Their lines are on
every script sheet with plan `player`. To voice them, change `planCase` so the
player's lines in the chosen scenes plan as `key`, generate the
`player.<preset>` rows from the sheets, and import as above. The keys already
include the preset (`voiceKey` in `game/voice/lines.ts`), so nothing else in
the game changes.
