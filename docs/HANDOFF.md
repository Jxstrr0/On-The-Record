# On the Record: build handoff

Brief for a Claude Code session working in the `OnTheRecord` repo.
Owner: Kelbo (GitHub `Jxstrr0`), Longlight Interactive.
Written 3 December 2026. Full design doc: https://claude.ai/artifact/XV61cvfn7HssTm88vfi1ff

Read this whole file before doing anything. Section 2 is settled and should not be reopened. Section 12 lists what is still open.

---

## 1. What this is

On the Record is a courtroom career game. You work hand-written cases from intake to verdict in a realistic 3D office and courtroom. Your win/loss record is the only thing that advances your career: junior lawyer, to your own firm, to the bench.

It is Longlight's flagship and a multi-year build: 76 authored cases, a full voice cast, animated lip-synced characters. Kelbo wants it ambitious, with great dialogue and great visuals. Do not quietly cut scope. If something has to shrink, ask.

Pillars:

1. The case is the game. Each case is a self-contained puzzle: investigation, strategy, tactical trial.
2. Your record is your career. Promotions, better files, the office and the firm all come from verdicts.
3. Writing first. Every case is authored, with a recurring cast worth remembering.
4. A place you earn. The office shows how far you have come.

## 2. Settled decisions

| Area | Decision |
| --- | --- |
| Name | On the Record. Repo `OnTheRecord` |
| Setting | Fictional province of Northmark, capital Carrow. Canadian-style system: Crown prosecutors, Provincial Court, King's Bench, Court of Appeal |
| Role | Player picks Crown or defence at the start. Both paths end in defence, owning a firm |
| Crown path | Lasts through career stages 1 to 3, until the player founds a firm |
| Trial | Action-point rounds |
| Verdicts | Judge alone early, juries from King's Bench |
| Cases | All hand-written. 42 per career, 76 in total. Crown and defence cases are fully separate through stage 3 |
| Case length | 10 to 15 minutes |
| Losing | The loss stands. One appeal hearing per lost case |
| Firm management | Unlocks late (light at stage 3, full at stage 4) |
| Endgame | Managing partner, then a judgeship and a bench mode |
| Tone | Grounded drama with dry wit. One story thread runs through the career |
| Look | Realistic 3D, modern glass, fixed cameras. Kelbo's game Lombard is the quality floor to beat |
| People | Fully animated 3D characters with lip-sync |
| Player lawyer | Two presets, one per voice, with hair, skin tone and suit options |
| Voice | ElevenLabs, fully voiced. A credit ceiling is set after case 1. Fallback: courtroom-only voice |
| Music | CC0 or credited CC BY first, AI-made to fill gaps |
| Platform | Browser, three.js, on longlight.games |
| Hosting | Code on GitHub. Voice and 3D files on Cloudflare storage |
| Price | Completely free |
| Release | Nothing public until 1.0. Stages reviewed by private link. (Kelbo changed this on 4 December 2026: listed on longlight.games at 0.90, before 1.0.) |
| First milestone | One full case at final quality (vertical slice) |

Out of scope: payroll, billing and lease screens; generated cases; real-world law (the province is fictional so rules can be simplified).

## 3. The case loop

Five phases per case:

1. **Intake.** The file: charge or claim, client (or accused, on the Crown path), opposing counsel, judge, difficulty 1 to 5.
2. **Investigation.** A fixed number of prep days. Each lead costs days: interview, records request, scene visit, expert. Some leads unlock others; some are dead ends. There are always more leads than days.
3. **Pretrial.** Pick a theory of the case from two or three authored options. Bring one motion (for example, exclude evidence). The other side may offer a plea or settlement, which counts as a partial result.
4. **Trial.** See section 4.
5. **Verdict.** Win, partial or loss, scored against difficulty, added to the record.

Case file format: one data file per case, read by the engine, editable without touching code. It holds:

- Facts, the issues in dispute, and what each side must prove.
- Evidence items, where each is found, which issue each moves.
- Witnesses: testimony, weak points, reactions to pressure.
- Judge, opposing counsel, and jury make-up at higher tiers.
- Every scripted line with speaker, emotion and voice file name (line ID).
- The memento the case leaves in the office.

## 4. The trial system

This is the most important system. Build and tune it first, in text, before any art.

**Issues board.** Each case has three to five issues (identity, intent, breach, and so on), each with a proof meter, always visible.

- Criminal: the Crown must push every issue past "beyond reasonable doubt". The defence wins by pulling any one below it.
- Civil: each issue is decided on the balance of probabilities. The award scales with issues won.

**Phases and court time.** Each phase grants action points. A patient judge gives more; wasting time costs some.

| Phase | Player does |
| --- | --- |
| Opening | Chooses two themes from the theory. They set what the judge or jury listens for |
| Their case | Cross-examines their witnesses, objects to their questions |
| Your case | Calls witnesses, leads direct, enters exhibits |
| Closing | Builds the argument from points actually proved. Unproven points backfire |

**Actions.**

| Action | Cost | Effect |
| --- | --- | --- |
| Question | 1 | Follow a line of testimony. Small move on an issue |
| Press | 2 | Push a weak point. Big swing; rattles sympathetic witnesses and can cost goodwill |
| Enter exhibit | 1 | Put evidence on the record. Needs the right witness |
| Impeach | 2 | Confront with a prior statement or exhibit. Only if found in investigation |
| Object | 1 | Interrupt. Must pick the right ground: hearsay, relevance, leading, speculation |
| Recess | 3 | Reset a rattled witness or regroup. Once per trial |
| Rest | 0 | End the phase early, bank goodwill with the judge |

Costs are starting values for tuning.

**People.**

- Witnesses: composure and credibility. Broken composure produces contradictions. Bullying a sympathetic witness turns the jury.
- Judge: patience, strictness, habits. Wrong objections burn patience. Judges remember the player across cases.
- Jury (King's Bench onward): twelve jurors in three or four blocs, each with attention and sympathy. Readable from their 3D behaviour; no meter at higher difficulty.
- Opposing counsel: same rules, own action points, a style (grinder, showman, technician).

**Appeal.** One hearing per lost case. The player picks two grounds from errors that actually occurred in their trial. A three-judge panel overturns, orders a new trial, or dismisses.

## 5. Career

| Stage | Defence path | Crown path | Court | Verdict by | Cases | Office |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Articling student | Junior Crown | Provincial Court, short hearings | Judge | 6 | Shared desk |
| 2 | Associate | Crown prosecutor | Provincial Court trials | Judge | 10 | Small private office |
| 3 | Partner | Senior Crown | King's Bench | Judge, then first juries | 10 | Corner office |
| 4 | Founder, then managing partner | Same (leaves the Crown to found a defence firm) | King's Bench major trials, Court of Appeal | Jury, then three-judge panel | 16 | Own firm's top-floor suite |

**Record scoring (starting values).** Points = outcome x difficulty (1 to 5). Trial win 100%, win on appeal 60%, deal or partial 40%, loss 0.

**Promotion.**

- Each stage has a points threshold and ends in a make-or-break case.
- Threshold met and case won: promoted.
- Otherwise the player is passed over, plays two second-chance files, then is promoted late. Late promotions limit which ending is reachable.
- Never fired. A weak record means weaker files, a smaller firm, a lesser ending.
- A strong record unlocks earned cases (high-profile files).

**Paths.**

- Defence: joins a downtown Carrow firm. Stages 1 to 3 mix criminal defence and civil suits.
- Crown: carries the burden of proof, must disclose evidence. Withdrawing a weak charge is an honourable partial result. At the end of stage 3 the player leaves to found a defence firm; former colleagues become opponents.

**Writing budget: 76 cases.** 26 defence (stages 1 to 3), 26 Crown (stages 1 to 3), 16 shared (stage 4), 8 second-chance files (the only cases playable from either table). Confirm the counts when the case bible is written.

**Recurring cast.** About 8 judges and 6 rival counsel recur across the career. Each holds a standing with the player. Rivals climb too. One story thread: a stage 1 case that returns at the Court of Appeal in stage 4.

**Firm (stage 3 light, stage 4 full).**

- Stage 3: choose which of two files to take (a colleague resolves the other by skill). Mentor one junior who sits second chair and grants one perk.
- Stage 4: a one-to-two-minute firm phase after each verdict.
  - Hire: a small authored, voiced staff (associates, investigator, paralegal), each with a perk.
  - Delegate: hand lesser files to associates. Their results feed firm reputation.
  - Clients: accept or decline authored retainers.
  - Focus: criminal, corporate or injury. Shifts which earned cases arrive.
  - Firm health: one number. No billing screen.
- Firm reputation = player record + associates' records. Founder, named partner, managing partner.

**Bench mode (first expansion after 1.0).** The player presides over the existing cases: rules on objections, instructs juries, scored on whether rulings survive appeal. Reuses all cases and assets.

## 6. The 3D office

The office is the home screen, rebuilt four times. Realistic modern glass: a downtown tower in Carrow, steel, pale wood, big windows.

| Stage | Defence | Crown | Notes |
| --- | --- | --- | --- |
| 1 | Desk on a shared open floor, low in the tower | Shared desk in the Crown's office at the courthouse | Hand-me-down chair, banker's boxes, view of the building opposite |
| 2 | Small glass-fronted office, one narrow window | Small office, name on the door | Own door, proper desk, bookshelf |
| 3 | Corner office, two glass walls | Senior Crown's office | City and river view, meeting table, sofa, a junior outside |
| 4 | Own firm's top-floor suite | Same | Reception with the firm name, panoramic view, boardroom, staff at desks |

The three Crown offices reuse the defence room shells with different dressing.

Tappable objects: case file (intake and current case), laptop (records, disclosure, messages), phone (clients, witnesses, cast calls), glass case board (leads, evidence, theory), bookshelf (past cases and record), wall of verdicts (a framed result per case), door (go to court).

Growth: every case leaves one authored memento, win or lose. Record milestones add furniture and art within a stage. Stage 4 hires appear at desks. The window shows time of day, weather and season, with long northern winters.

Cameras: five or six fixed angles per room (desk, case board, window, shelf, door, wide). Tapping an object glides the camera there. No free movement.

## 7. The 3D courtroom

One modern courthouse built from modular pieces, arranged into three rooms. Pale wood, stone, high glass, daylight from above.

| Courtroom | Used in | Layout |
| --- | --- | --- |
| Provincial Court | Stages 1 and 2 | Small room, single bench, witness box, two counsel tables, short gallery |
| King's Bench | Stages 3 and 4 | Large room, raised bench, witness box, twelve-seat jury box, full gallery |
| Court of Appeal | Stage 4 and appeals | Three-judge bench, lectern, no witness box, no jury |

In the room: judge, clerk, sheriff; counsel (robed in King's Bench and the Court of Appeal, suits in Provincial Court); the accused or client; the witness; twelve jurors; a small gallery. An original Northmark coat of arms behind the bench. No gavel. A full King's Bench scene is about 24 characters.

Cameras: the trial engine cuts between fixed angles by speaker: wide, judge, witness, jury, each counsel table, over-the-shoulder for cross, exhibit close-up, gallery reaction.

Characters:

- Hero cast: about 40 recurring characters plus the two player presets. Most detailed heads, safe in close-up.
- Case cast: clients and witnesses, roughly 230 across the game. Shared body rigs, varied face, hair, clothing. Hold at medium distance.
- Background: jurors and gallery on lighter models.

Animation: a shared library (seated and standing idles, stand, sit, walk to lectern, take the oath, hand up an exhibit, speaking gestures, nods, reactions). Jurors lean in, look away and take notes from the jury state. Lip-sync is baked per line. Blinks, gaze and small head turns are procedural. Six expressions per character: neutral, stern, worried, smug, angry, upset.

## 8. Art pipeline

All art is built in Blender running headless, by script, with no PC involved. Kelbo's PC is not available for builds.

1. Python scripts in `art/` build every scene. Scripts are the source of truth.
2. Lighting is baked to textures. If there is no GPU, bake each room once at modest quality with denoising.
3. Export compressed glTF with compressed textures.
4. Each build posts fixed-camera screenshots for phone review before merging.

Environment facts checked on 2 December 2026 in a Claude cloud workspace. **Re-check them in your session first:**

- `bpy` 5.3.0 was available on pip (Python 3.13). ffmpeg was installed.
- 2 CPU cores, about 7 GB memory, no GPU.
- Reachable: `api.polyhaven.com`, `ambientcg.com`, `extensions.blender.org`. File downloads themselves were not tested.
- Not yet proven: MPFB running headless.

Asset sources:

| Source | Use | Licence |
| --- | --- | --- |
| Poly Haven (polyhaven.com) | Furniture, props, wood/stone/fabric materials, sky lighting | CC0 |
| Microsoft Rocketbox (github.com/microsoft/Microsoft-Rocketbox) | All human characters and their motion capture (Kelbo, 3 December 2026: chosen over MakeHuman, the same library Lombard uses) | MIT, credit kept in `CREDITS.md`. 115 rigged avatars with face shapes and visemes, plus a mocap library |
| ambientCG | Extra materials | CC0, confirm per asset |
| Sketchfab and similar | Specific props not found elsewhere | CC BY per asset, credit required |
| Made in Blender | Architecture, court furniture, robes, suits, hair, coat of arms | Original |

Licence rules:

- CC0 first. CC BY allowed with credit. Nothing non-commercial, no-derivatives or share-alike.
- No real brands, logos or real people's likenesses.
- Log every outside asset in `CREDITS.md` the day it is added: name, author, link, licence, changes. Generate the in-game credits from that file.

Starting performance targets (tune in the pipeline proof): 30 fps on a mid-range phone; under 200,000 triangles on screen; hero character about 20,000 triangles, case cast about 12,000, juror about 4,000; office download under 15 MB; courtroom under 30 MB.

Known limit: realistic rooms are achievable. Realistic people are the hard part. Aim for good at courtroom distance and decent in close-up, and design cameras and lighting around that. Lombard is the floor to beat on lighting, materials and detail.

## 9. Voice and audio

Voice uses ElevenLabs through the Longlight voice skill (`11l-base-skill`) when it is available:

1. Script sheet per case: line ID, character, text, emotion, file name.
2. Auditions for each new character.
3. A quote in credits for the batch.
4. Generate only after Kelbo's explicit yes.

Cast: the player lawyer has two voices, so every player line is generated twice. About 40 hero characters get designed voices. Case cast draws from a pool of about 30 voices, never reused in back-to-back cases.

Size estimates (order of magnitude, based on about 15,000 characters of courtroom dialogue per case): fully voiced is roughly 2.1 million characters, about 40 hours and 850 MB of audio. Courtroom-only is roughly 1.5 million characters. Case 1 replaces these with a measured number, and Kelbo sets the ceiling then.

Credit rules:

- Lock and proofread a case's script before generating any line.
- Regenerate changed lines one at a time, never a whole case.
- Audio lives outside the git repo, named by line ID.

Lip-sync: generate lines with ElevenLabs' speech-with-timestamps endpoint (`/v1/text-to-speech/{voice_id}/with-timestamps`), which returns character-level timing. A build step converts that to mouth shapes per line. Backup: Rhubarb Lip Sync (MIT), which derives mouth shapes from audio.

Music: a theme per career stage, tension layers in trial that follow the issues board, stings for rulings, verdicts and promotions. CC0 or credited CC BY first; AI-made fills gaps after its commercial terms are checked.

Sound: room tone, the city through glass, wind and rain, court murmur, footsteps, paper, chairs. CC0 or generated, logged in `CREDITS.md`.

## 10. Tech

Static browser game: three.js and TypeScript.

- **Rules engine.** Trial, investigation, record and firm rules in a pure logic module with no graphics. Unit tested. Bots must be able to play any case thousands of times for balance checks.
- **Case data.** One file per case. A validator checks each: every line has a voice file, every evidence item is findable, no path dead-ends.
- **Presentation.** three.js takes cues from the rules engine: speaker, camera, expression.
- **Interface.** HTML over the 3D view. Changed 8 December 2026 (Kelbo, 1.6.0.0): the game's own courthouse look, ink navy, parchment, brass and steel blue with Source Serif 4 and Public Sans (see `CLAUDE.md` and the top of `game/style.css`). Longlight's brand (Space Grotesk; clay `#D97757`, purple `#7B3FC4`, slate, ivory, lilac) stays on studio pieces only.

Repo layout:

| Folder | Holds |
| --- | --- |
| `game/` | Engine, rules, interface |
| `cases/` | Case files and script sheets |
| `art/` | Blender build scripts and exported scenes |
| `tools/` | Case validator, balance bots, lip-sync bake, voice sheet tools |
| `docs/` | Design doc, case bible, cast bible, writing guide, continuity ledger |
| `CREDITS.md` | Every outside asset and its licence |

Saves: on the device, with an export code to move a career between phone and PC.

Hosting: code deploys through GitHub to longlight.games, linked from the Kelbo.Website hub. Voice and 3D files go on Cloudflare storage and load one case at a time. Stage builds stay on private links until 1.0.

Phones and access: automatic quality tiers; subtitles always available; adjustable text size; the issues board never relies on colour alone.

## 11. Build stages

Each stage ends in something playable and a gate Kelbo approves.

1. **Pipeline proof.** One room corner and one talking character, built headless in Blender, running in the browser with a voiced, lip-synced line. Gate: looks right and runs smoothly on Kelbo's phone.
2. **Bibles and first case.** World, cast, writing guide, and the full script for case 1. The rules engine plays case 1 in text only. Gate: the trial is fun with no graphics.
3. **Vertical slice.** Stage 1 office, Provincial Court, case 1 at final quality, fully voiced, intake to verdict. Gate: Kelbo would show it to someone. Measure the real voice cost per case here.
4. **Stage 1 complete.** Six cases per path, appeals, saves, record wall.
5. **Stage 2.** Private office, ten cases per path, judge and rival memory.
6. **Stage 3.** Corner office, King's Bench, jury system, ten cases per path, first firm choices.
7. **Stage 4 and 1.0.** Firm suite, firm phase, Court of Appeal, sixteen cases, endings, polish, public release.
8. **Bench mode.** The judge expansion.

## 12. Still open (ask Kelbo)

- ElevenLabs credit ceiling: settled in practice (Kelbo, 3 and 4 December 2026): each month's included credits may be spent down to zero, never into overage, with a quote and his yes for each batch. Every key moment was recorded within that.
- A proper store and trademark check on the name before selling it in a store. A quick web search on 2 December 2026 found no courtroom game called On the Record, and the store kit (5 December 2026) checked again. 1.0 is free on the studio's own site (6 December 2026), so this stays open until a store listing (itch.io was "not yet, after 1.0", Kelbo, 5 December 2026).

## 13. Risks to test early

| Risk | Handling |
| --- | --- |
| Realistic people look stiff or uncanny | Test one character in the pipeline proof. Hero-cast split, medium camera distances |
| 76 cases of quality dialogue | Bibles and writing guide first. Recurring cast. One stage at a time |
| Voice cost | Measure on case 1. Courtroom-only fallback is agreed |
| No GPU for bakes | Bake once per room at modest quality. Time it in the pipeline proof |
| Phone performance with 24 characters | Targets above, lighter jurors, quality tiers |
| Trial feels like a stats check | The text-only prototype must be fun before art is built |
| MPFB will not run headless, or downloads are blocked | Check in the pipeline proof. Fall back to hand-built characters or ask Kelbo to supply files |

## 14. Working rules

- Start with: repo layout, then review Lombard's repo as the visual baseline, then the pipeline proof, then the bibles and case file format, then the rules engine and case 1 in text.
- Never spend ElevenLabs credits without a quote and an explicit yes.
- Kelbo reviews from his phone. Post screenshots, short clips and playable links. Do not ask for anything that needs his PC.
- Ask questions as short multiple-choice prompts, a few at a time.
- Canadian spelling in all game text and docs.
- Keep `docs/continuity.md` current: every judge, rival, client and staff member, what they know, and how they stand with the player.
- Add outside assets to `CREDITS.md` the day they come in.
- Scope is ambitious on purpose. Raise trade-offs; do not make cuts silently.
