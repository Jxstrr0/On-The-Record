# Cases

One data file per case, read by the engine and editable without touching
code. The format is `docs/CASE-FORMAT.md`; `tests/cases.test.ts` runs the
validator on every case here. The play order of each path, the file pairs
(the middle slots of stages 1 and 2, every slot from stage 3) and the second-chance files are in `career/docket.json`; adding a case
never needs a code change (the game loads every `cases/*/case.json`). The
firm's juniors and colleagues are in `career/firm.json`, the stage review
scenes in `career/stages.json`, the career's endings in `career/endings.json`. Extra packs of files go in `packs/`.

| Case | Path, stage | Title | Charge |
| --- | --- | --- | --- |
| `d1-01-porch-light` | Defence, 1 | R. v. Dupuis | Mischief under $5,000 |
| `d1-02-bottom-rack` | Defence, 1 | R. v. Pelletier | Theft under $5,000 |
| `d1-02b-the-snowblower` | Defence, 1 (pair) | R. v. Bhullar | Possession of stolen property under $5,000 (a snowblower) |
| `d1-03-last-call` | Defence, 1 | R. v. Thibodeau | Assault causing bodily harm (self-defence) |
| `d1-03b-the-note` | Defence, 1 (pair) | R. v. Fediuk | Failing to stop at the scene of an accident (a note on a windshield) |
| `d1-04-cold-snap` | Defence, 1 | Rennick Holdings v. Fairbairn | Civil: a landlord's small claim for a burst pipe |
| `d1-04b-the-vows` | Defence, 1 (pair) | Lessard Photography v. Beaulac | Civil: a wedding photographer's small claim for $3,600 |
| `d1-05-warm-car` | Defence, 1 | R. v. Arcand | Care or control over the limit |
| `d1-05b-the-dog` | Defence, 1 (pair) | R. v. Redekop | Theft under $5,000 (a dog) |
| `d1-06-one-photo` | Defence, 1 | R. v. Brandvold | Fraud under $5,000 (forged cheques) |
| `c1-01-bike-rack` | Crown, 1 | R. v. Pruden | Theft under $5,000 (an e-bike) |
| `c1-02-bench-door` | Crown, 1 | R. v. Kostiuk | Assault (a minor hockey referee) |
| `c1-02b-the-till` | Crown, 1 (pair) | R. v. Varden | Theft under $5,000 (from a bar till) |
| `c1-03-deposit` | Crown, 1 | R. v. Sandvik | Fraud under $5,000 (a renovation deposit) |
| `c1-03b-the-tickets` | Crown, 1 (pair) | R. v. Strathy | Fraud under $5,000 (concert tickets) |
| `c1-04-snowbank` | Crown, 1 | R. v. Haugen | Uttering threats (burn, or bury?) |
| `c1-04b-the-tow` | Crown, 1 (pair) | R. v. Kovacs | Assault with a weapon (bear spray on a tow driver) |
| `c1-05-bus-shelter` | Crown, 1 | R. v. Strom | Impaired driving, cannabis (who was driving?) |
| `c1-05b-the-cabin` | Crown, 1 (pair) | R. v. Hiebert | Break and enter of a dwelling, and theft (a lake cottage) |
| `c1-06-night-clerk` | Crown, 1 | R. v. Vantassel | Robbery (a knife, and a question asked before the caution) |
| `d2-01-swallow` | Defence, 2 | R. v. Lusk | Fraud under $5,000 (two forged cheques) |
| `c2-01-bike-shop` | Crown, 2 | R. v. Pruden | Break and enter (a bike shop) |
| `d2-02-cold-room` | Defence, 2 | Abernathy v. Rennick Holdings | Small claim: $4,400 for a dead cooler |
| `d2-02b-the-sled` | Defence, 2 (pair) | Brekke v. Hrabok Powersports | Small claim: $8,050 for a used snowmobile |
| `c2-02-mouthwash` | Crown, 2 | R. v. Ashby | Driving over 80 (breath) |
| `c2-02b-the-converter` | Crown, 2 (pair) | R. v. Wiens | Theft under $5,000 (a catalytic converter) |
| `d2-03-group-chat` | Defence, 2 | R. v. Mwangi | Break and enter with intent (a garage) |
| `d2-03b-the-slash` | Defence, 2 (pair) | R. v. Kachur | Assault with a weapon causing bodily harm (a hockey stick) |
| `c2-03-new-name` | Crown, 2 | R. v. Sandvik | Fraud over $5,000 (three renovation deposits) |
| `c2-03b-the-recant` | Crown, 2 (pair) | R. v. Eberle | Assault causing bodily harm (a house party) |
| `d2-04-last-shift` | Defence, 2 | Bly v. Ashdown Hardware | Small claim: $1,760 for a firing |
| `d2-04b-the-poplar` | Defence, 2 (pair) | Grewal v. Gerwing | Small claim: $10,000 for a fallen tree |
| `c2-04-tracker` | Crown, 2 | R. v. Fisk | Criminal harassment (a GPS tag on a car) |
| `c2-04b-the-fundraiser` | Crown, 2 (pair) | R. v. Goertzen | Fraud over $5,000 (an online fundraiser) |
| `d2-05-night-nine` | Defence, 2 | R. v. Pahl | Assault on a transit operator |
| `d2-05b-the-tablet` | Defence, 2 (pair) | R. v. Babiuk | Theft under $5,000 (a tablet left on a bus) |
| `c2-05-garage-fire` | Crown, 2 | R. v. Holloway | Arson to defraud an insurer |
| `c2-05b-the-referee` | Crown, 2 (pair) | R. v. Semenko | Uttering threats (to a teenage referee) |
| `d2-06-tip-jar` | Defence, 2 | R. v. Haddad | Theft under $5,000 (drivers' tips) |
| `d2-06b-the-odometer` | Defence, 2 (pair) | R. v. Hiltz | Fraud over $5,000 (a pickup with the wrong kilometres) |
| `c2-06-fuel-cards` | Crown, 2 | R. v. Brennan | Theft over $5,000 (fuel cards) |
| `c2-06b-the-glass` | Crown, 2 (pair) | R. v. Kuzma | Break and enter (a cannabis store) |
| `d2-07-the-closer` | Defence, 2 | R. v. Seaborn | Robbery (a pharmacy) |
| `d2-07b-the-trunk` | Defence, 2 (pair) | R. v. Nolin | Possession of stolen property over $5,000 (tools in a borrowed trunk) |
| `c2-07-second-man` | Crown, 2 | R. v. Okoro | Robbery (a liquor store) |
| `c2-07b-the-strobes` | Crown, 2 (pair) | R. v. Charpentier | Personating a peace officer (two night stops) |
| `d2-08-door-staff` | Defence, 2 | Pruitt v. Kostash | Small claim: $14,500 for a broken wrist |
| `d2-08b-the-tubing-hill` | Defence, 2 (pair) | Belcourt v. Sundqvist Hill Tubing | Small claim: $16,000 for a broken ankle on a tubing hill |
| `c2-08-cyclist` | Crown, 2 | R. v. Delorme | Dangerous driving causing bodily harm (a delivery driver) |
| `c2-08b-the-plow` | Crown, 2 (pair) | R. v. Teichroeb | Failing to stop after an accident causing bodily harm (a sidewalk plow) |
| `d2-09-whiteout` | Defence, 2 | R. v. Dyck | Dangerous driving causing bodily harm (a city snowplow) |
| `d2-09b-the-cigarette` | Defence, 2 (pair) | R. v. Yakimchuk | Arson by negligence (a fire behind a tavern) |
| `c2-09-grandson` | Crown, 2 | R. v. Arsenault | Fraud over $5,000 (a grandparent scam courier) |
| `c2-09b-the-ring` | Crown, 2 (pair) | R. v. Wasylyshen | Theft over $5,000 (a switched diamond ring) |
| `d2-10-the-cabinet` | Defence, 2 | R. v. Calloway | Theft of hydromorphone from a hospital cabinet |
| `c2-10-bodycam` | Crown, 2 | R. v. Kell | Assault causing bodily harm, by a police officer |
| `sc1-01-parkade` | Second chance, 1 (either chair) | R. v. Ruud | Mischief under $5,000 (a keyed truck) |
| `sc1-02-coat-room` | Second chance, 1 (either chair) | R. v. Kuzyk | Assault causing bodily harm (a shove at a curling club) |
| `sc2-01-the-auger` | Second chance, 2 (either chair) | R. v. Aasen | Theft under $5,000 (a grain auger) |
| `sc2-02-the-balcony` | Second chance, 2 (either chair) | R. v. Boychuk | Causing unnecessary suffering to an animal (a dog left on a balcony) |
| `sc3-01-the-fuel-tank` | Second chance, 3 (either chair) | R. v. Vandergrift | Unlawful confinement and pointing a firearm (a fuel thief held for police) |
| `sc3-02-the-leaver-job` | Second chance, 3 (either chair) | R. v. Gorecki | Mischief to computer data and unauthorized use of a computer (a fired IT manager) |
| `s4-01a-the-antifreeze` | Shared, 4 (defence chair, both paths) | R. v. Arneson | First-degree murder (ethylene glycol poisoning; jury) |
| `s4-01b-the-waiting-room` | Shared, 4 (plaintiff, both paths) | Sabourin v. Westbank General | Medical negligence (a missed stroke) |
| `s4-02a-the-lining` | Shared, 4 (defence chair, both paths) | R. v. Quillan | Importing cocaine (four kilos in a suitcase lining; jury) |
| `s4-02b-the-terminal` | Shared, 4 (plaintiff, both paths) | Lockhart v. Prairie Gate Grain | Wrongful dismissal after a safety report (corporate) |
| `s4-03a-the-takeover` | Shared, 4 (defence chair, both paths) | R. v. Castellane | Insider trading (a tip on a cabin dock, or a plan made before it; jury) |
| `s4-03b-the-heater` | Shared, 4 (plaintiff, both paths) | Roebuck v. Hearthline Appliances | Product liability (a space heater fire and a seven-year-old) |
| `s4-04a-the-fever` | Shared, 4 (defence chair, both paths) | R. v. Ellwood | Manslaughter by failing to provide the necessaries of life (a toddler's meningitis; jury) |
| `s4-04b-the-brothers` | Shared, 4 (plaintiff, both paths) | Aucoin v. Aucoin | Shareholder oppression in a family trucking company (corporate) |
| `s4-05a-no-body` | Shared, 4 (defence chair, both paths) | R. v. Gunnarson | First-degree murder with no body (a wife gone, a cleaned truck, a bus at 11:15; jury) |
| `s4-05b-the-midway` | Shared, 4 (plaintiff, both paths) | Kittredge v. Prairie Fair Rides | Negligence (a fairground ride's arm fails; six riders hurt) |
| `s4-06a-the-charge` | Shared, 4 (appellant, both paths) | R. v. Fontenot (appeal) | Appeal from a second-degree murder conviction (the charge on intoxication; Court of Appeal) |
| `s4-06b-the-acquittal` | Shared, 4 (respondent, both paths) | R. v. Mireault (Crown appeal) | Crown appeal from acquittals of attempted murder and pointing a firearm (a confession and a firearms examiner kept out; Court of Appeal) |
| `s4-07a-the-pour-pattern` | Shared, 4 (appellant, both paths) | R. v. Gaudry (appeal) | Appeal from manslaughter and arson convictions, with fresh evidence (a hardware store fire, "pour patterns" and a firefighter's death; Court of Appeal) |
| `s4-07b-the-aquifer` | Shared, 4 (appellant, corporate, both paths) | Corbel Resources v. Village of Merrin (appeal) | Civil appeal from a $9.4 million judgment for a contaminated village well (causation, limitation, damages; Court of Appeal) |
| `s4-08a-the-corner` | Shared, 4 (appellant, both paths; make-or-break) | R. v. Penhallow (appeal) | Appeal from a robbery conviction, with fresh evidence (a corner store, a show-up at a cruiser window, a DNA match eight years on; Court of Appeal) |
| `s4-08b-the-notes` | Shared, 4 (defence, both paths; make-or-break) | R. v. Reyes | Obstructing justice (a constable's "spontaneous identification" note and the training binder behind it; jury) |

Balance a case with `node tools/bots.ts cases/<id>/case.json --runs 400`.
## Voice

`voices.json` says who voices whom: one entry per character (the player has
two, `player.p1` and `player.p2`, one per preset), with a shortlist until
Kelbo picks. A case's script sheet, `cases/<id>/voice-sheet.csv`, is built
from it with `node tools/voice-sheet.ts <id>`: one row per audio file, the
exact text sent to ElevenLabs (with an audio tag such as `[worried]` from the
line's emotion), the voice, and a credit estimate. Rebuild it whenever the
case's lines or the casting change. Stock courtroom lines (objections,
rulings, "I call ...") are on the sheet too, as `stock.<speaker>.<key>`, and
are recorded once per speaker for every case they're in.

Audio file names: `<line ID>.mp3`, or `<line ID>.p1.mp3` and `.p2.mp3` for the
player's lines. Never rename a line ID once it's recorded.
