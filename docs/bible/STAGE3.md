# Stage 3 case bible

The plan for career stage 3 on both paths: King's Bench, the first juries,
and the first firm choices. Written 3 December 2026. The case itself
(`cases/<id>/case.json`) and `docs/continuity.md` are the canon once it's
written; this file changes when a case changes from its plan.

## What changes in stage 3

| | Stage 2 | Stage 3 |
| --- | --- | --- |
| Defence role | Associate, own files | Partner (the junior kind: a corner office, a junior to train, no vote yet) |
| Crown role | Crown prosecutor | Senior Crown: King's Bench files, a junior, the homicide list |
| Court | Provincial Court, judge alone | Court of King's Bench, robes. Slots 1 to 3 judge alone; criminal files from slot 4 on go to a **jury** (civil trials stay judge alone) |
| Files | One per slot | **Two per slot** (Kelbo, 3 December 2026): take one, a colleague takes the other. 20 written per path, 10 played |
| Junior | None | Pick one of three juniors at the start of the stage; they sit second chair and bring a perk |
| Difficulty | 2 to 5 | 3 to 5: slots 3, 3, 4, 4, 4, 4, 5, 5, 5, 5 (both files of a slot share it) |
| Issues, witnesses | 3 or 4 issues, up to 3 a side | 3 to 5 issues, up to 3 a side |
| Prep days | 4 to 6 | 5 to 7 |
| Promotion | Half of 340 points and a won case 10 | Half of 440 points and a won case 10. Defence: a vote at the partnership table. Crown: the player leaves the Crown at the end of the stage to found a defence firm (stage 4) |

## Juries

The rules are in `docs/TRIAL-RULES.md` ("Juries"); the format in
`docs/CASE-FORMAT.md` ("Jury"). Each jury file writes its own twelve as
three or four blocs that fit the case: who would really be on a Carrow
jury for it, and what each group would listen for. Give every bloc a plain
label that reads well in "*The two farmers from past Greyhorn* lean in."

- One bloc leans a little each way at most (lean −4 to +4 at the start).
- At least one bloc listens for the issue the player's best theory attacks,
  and at least one doesn't, so themes matter.
- A sympathetic witness and a `soft` bloc go together: bullying should cost.
- Difficulty 4 files show the meters; difficulty 5 hides them unless the
  player mentors the junior who reads juries.

## The firm

- **The colleague.** Defence: Benedikt Ruiz (now a senior associate) takes
  the file the player passes. Crown: Rafael Duquette. Their result is fixed by
  the career's seed (`game/rules/firm.ts`) and cases can remember it with
  `firm:colleague:<case id>:<outcome>`.
- **The junior.** Three per path, each with one perk (`cases/career/firm.json`):

| Perk | Defence | Crown |
| --- | --- | --- |
| One more prep day | Odessa Kwan, ten years a paralegal | Noor Saleh, pulled records for Major Crimes |
| One more action point per witness phase | Jun Takeda, moot court finalist | Rhys Brady, argued every moot his school entered |
| Reads the jury (meters always, a more attentive jury) | Sloane Petrakis, two summers as a King's Bench clerk | Beatrix Dufort, twenty years teaching high school drama |

  Cases may give the junior a line with a `recall` scene on
  `firm:mentor:<junior id>`. Keep them short and optional: a case plays the
  same without them.

## King's Bench cast

| Judge | Patience | Strictness | In court |
| --- | --- | --- | --- |
| **Justice Harold Venn** | 55 | 0.7 | Old school, robes just so, slow and exact. Hates a leading question more than a lie. |
| **Justice Sunita Rao** | 60 | 0.5 | Modern, efficient, likes clean exhibits; gives juries short, sharp instructions. |
| **Justice Colm Fairweather** | 65 | 0.5 | Folksy with juries; secretly the strictest on disclosure. |

| Counsel | Path | Style |
| --- | --- | --- |
| Rafael Duquette | Crown at King's Bench; the defence path's main opponent, the Crown path's colleague | Showman. Plays to the jury box. |
| Desmond Achterberg | Senior Crown; defence path | Technician. |
| Fiona Crake | Moves up to King's Bench files this year; defence path | Grinder. |
| Gideon Marr | Big-firm litigation: defends on the Crown path, civil on the defence path | Technician. |
| Pamela Strand | Civil, defence path | Showman. |
| Lorna Feist, Ines Haldane | Defence counsel, Crown path | Grinder, showman. |

## The story thread in stage 3

Hask is at the height of his reputation, an inspector in all but rank, and
his habits grow up with him. Stage 3 is where they start to cost real
cases, and where the Crown-path player learns the office will protect him.
Neither path puts him on trial yet: that's stage 4.

| Habit | Where |
| --- | --- |
| "The cellmate": a remand-centre informant who hears exactly the confession Hask needs | d3-07a (defence), c3-06b (Crown, the informant's payments) |
| "Mr. Big": an undercover sting where officers pose as a crime boss and the target "confesses" to join | d3-10a (defence), c3-07a (Crown) |
| "The other suspect": a tip that pointed elsewhere, left out of the brief | c3-10a (Crown make-or-break; disclosing it is the right thing and costs the case) |

## Defence path: Partner, Ostrander Bell LLP

Rivals: Duquette, Achterberg, Crake (criminal); Marr, Strand (civil).

| Slot | Diff | Verdict | File A | File B |
| --- | --- | --- | --- | --- |
| 1 | 3 | Judge | `d3-01a-bridge-deck` *R. v. Kerekes*: criminal negligence causing bodily harm; a site foreman, a missing guardrail on the Ninth Street bridge, a labourer's fall (Venn, Achterberg) | `d3-01b-the-will` *Mahler v. Fontaine*: civil, a will challenge; the player acts for Annelise Mahler, cut out of her mother Elsa's will in favour of the live-in caregiver (Rao, Marr) |
| 2 | 3 | Judge | `d3-02a-rental-car` *R. v. Nyberg*: possession of fentanyl for the purpose of trafficking, found in the trunk of a rental car he drove for a cousin (Fairweather, Duquette) | `d3-02b-skylight` *Hartwell v. Ironbridge Cold Storage*: civil, the player sues for a roofer who fell through a painted-over skylight (Venn, Strand) |
| 3 | 4 | Judge | `d3-03a-the-inspector` *R. v. Duchene*: breach of trust by a city building inspector, gifts from a contractor (Rao, Achterberg) | `d3-03b-the-crossing` *Okeke v. Northline Rail*: civil wrongful death; a grain train at an unlit level crossing (Venn, Marr) |
| 4 | 4 | Jury | `d3-04a-back-lane` *R. v. Achebe*: aggravated assault outside an Old Market bar; self-defence, an eye lost (Fairweather, Duquette) | `d3-04b-upstairs` *R. v. Rasmussen*: arson of an occupied house; a landlord accused, the tenant upstairs got out (Rao, Crake) |
| 5 | 4 | Jury | `d3-05a-truck-stop` *R. v. Mercer*: robbery with a firearm; a security video, a lineup done properly, a gun never found (Venn, Achterberg) | `d3-05b-wedding` *R. v. Gendron*: impaired driving causing death after a Greyhorn wedding; the breath demand came late (Fairweather, Duquette) |
| 6 | 4 | Jury / Judge | `d3-06a-the-mine` *R. v. Arcuri*: criminal negligence causing death; the Pellam potash mine's shift manager after a rockfall (Venn, Achterberg; jury) | `d3-06b-the-review` *Kostash v. Bellweather*: civil defamation; the player defends a food reviewer sued by the Ballast Room's owner (Rao, Strand; judge) |
| 7 | 5 | Jury | `d3-07a-the-cellmate` *R. v. Tran*: second-degree murder; a remand-centre informant Hask produced (Venn, Duquette) | `d3-07b-the-dealer` *R. v. Boyko*: manslaughter; a dealer's sale and an overdose, causation (Fairweather, Crake) |
| 8 | 5 | Jury / Judge | `d3-08a-the-boat` *R. v. Ahlquist*: dangerous operation of a vessel causing death on Duckwater Lake (Rao, Achterberg; jury) | `d3-08b-the-club` *Investors v. Wexford*: civil fraud; Ostrander's golf partner's investment club, the paying file (Venn, Marr; judge) |
| 9 | 5 | Jury | `d3-09a-the-shelter` *R. v. Wiebe*: manslaughter; a shelter guard's restraint and a man who stopped breathing (Fairweather, Duquette) | `d3-09b-the-tunnel` *R. v. Kavanagh*: break and enter and theft over; a jeweller's tunnel, and the driver who says he didn't know (Rao, Achterberg) |
| 10 | 5 | Jury | `d3-10a-mr-big` *R. v. Faraday*: second-degree murder; a "Mr. Big" confession to undercover officers (Venn, Duquette) | `d3-10b-the-hoist` *Families v. Corrigan Developments*: civil; the player defends the developer, Ostrander's biggest client, after a hoist fell at a downtown tower (Rao, Marr; judge) |

Each pair is a real choice: the paying file or the right one, a jury or a
judge, Hask or not. Slot 10 is the make-or-break whichever file is taken.

## Crown path: Senior Crown

Rivals: Feist, Haldane, Marr. Colleague: Duquette takes the passed files.

| Slot | Diff | Verdict | File A | File B |
| --- | --- | --- | --- | --- |
| 1 | 3 | Judge | `c3-01a-home-invasion` *R. v. Prokop*: break and enter of a dwelling, and robbery; a trucker's father's silver dollars and a flashlight (Venn, Feist) | `c3-01b-the-co-op` *R. v. Lavallee*: fraud over $5,000; a Greyhorn co-op bookkeeper, six years of small skims (Rao, Marr) |
| 2 | 3 | Judge | `c3-02a-the-garage` *R. v. Garnet*: possession of stolen vehicles; a chop shop, and the Crown must defend police going into a garage without a warrant at 3 a.m. to the sound of a grinder (Fairweather, Haldane). Was a fentanyl trunk search, changed so it doesn't repeat d3-02a | `c3-02b-the-debt` *R. v. Moberly*: extortion; a contractor's threats over an unpaid bill (Venn, Feist) |
| 3 | 4 | Judge | `c3-03a-the-clinic` *R. v. Somers*: fraud over $5,000; a physiotherapy clinic billing for visits that never happened (Rao, Marr) | `c3-03b-grid-road` *R. v. Penfold*: dangerous driving causing death on a grid road at harvest (Fairweather, Haldane) |
| 4 | 4 | Jury | `c3-04a-stairwell` *R. v. Dobrev*: aggravated assault in a stairwell; the victim remembers less every month (Venn, Feist) | `c3-04b-the-overpass` *R. v. Petit*: criminal negligence causing bodily harm; three teenagers on a Highway 6 overpass, a rock through a windshield, and which one let go (Rao, Haldane). Was an insurance arson, changed so it doesn't repeat c2-05 |
| 5 | 4 | Jury | `c3-05a-the-herd` *R. v. Ingram*: theft over $5,000; forty-one head of cattle gone from a pasture past Greyhorn, a brand inspector, an auction ticket and a trucker's dashcam (Fairweather, Marr). Was a truck stop robbery, changed so it doesn't repeat d3-05a | `c3-05b-the-river` *R. v. Mazur*: impaired operation of a snowmobile causing bodily harm on the river (Venn, Haldane) |
| 6 | 4 | Jury | `c3-06a-care-home` *R. v. Ashcroft*: criminal negligence causing death; a care home short-staffed at night, a resident out in January (Rao, Marr) | `c3-06b-the-informant` *R. v. Pratt*: trafficking; a paid informant Hask runs, and what the Crown must disclose about the payments (Fairweather, Feist) |
| 7 | 5 | Jury | `c3-07a-mr-big` *R. v. Lisowski*: second-degree murder; Hask's "Mr. Big" sting. Rely on it, or build the case without it (Venn, Haldane) | `c3-07b-one-punch` *R. v. Carvalho*: manslaughter; one punch on Gault Street, a fall, a head on the curb (Rao, Feist) |
| 8 | 5 | Jury | `c3-08a-the-dogs` *R. v. Moreland*: criminal negligence causing bodily harm; two dogs, three warnings, a child on a bike (Fairweather, Marr). Was a party boat on Duckwater, changed so it doesn't repeat d3-08a | `c3-08b-lake-country` *R. v. Galloway*: abduction in contravention of a custody order; a father, a daughter, a cabin (Venn, Haldane) |
| 9 | 5 | Jury | `c3-09a-the-valve` *R. v. Corvan*: mischief endangering life; a valve opened at a gas compressor station, a worker hurt (Rao, Feist) | `c3-09b-the-club` *R. v. Ellery*: fraud over $5,000; the Fairway Income Club's treasurer, $6.4 million in and $2.0 million paid back as "returns" (Fairweather, Haldane; not Marr, who acts for the members against Wexford in d3-08b). Keep every fact consistent with d3-08b and the WORLD.md entry |
| 10 | 5 | Jury | `c3-10a-other-suspect` *R. v. Quist*: second-degree murder; a landlord beaten in his rooming house office, and Hask's file left out the tip that pointed elsewhere (Venn, Haldane) | `c3-10b-the-sergeant` *R. v. Merriman*: obstructing justice; a police sergeant rewrites the only civilian witness's statement after a cruiser kills a cyclist (Rao, Marr) |

Slot 10 is the make-or-break with Margot Vance in the gallery. Whichever file
the player takes, its result scene leads to the stage 3 review, where the
player leaves the Crown (stage 4 opens on their own defence firm).

## Second-chance files (stage 2)

Two shared files for a player passed over at the end of stage 2, played from
their own chair as in stage 1 (`docs/CASE-FORMAT.md`, "Shared files").
Provincial Court, judge alone, difficulty 3. Written in 0.79.0.0:

| File | Judge | Rivals (defence chair / Crown chair) | Story |
| --- | --- | --- | --- |
| `sc2-01-the-auger` *R. v. Aasen* | Bergeron | Crake / Haldane | Theft under $5,000: a son takes back his late father's grain auger from the neighbour who bought the farm, after the buyer's deadline. Claim of right: did he honestly believe it was still the family's? |
| `sc2-02-the-balcony` *R. v. Boychuk* | Okafor | Achterberg / Feist | Causing unnecessary suffering to an animal: a dog left on a balcony at minus thirty-eight when the sitter's car won't start. A failure of reasonable care proves wilful unless there's evidence to the contrary; his late-night call to the building is that evidence, and it cuts both ways. |

## Second-chance files (stage 3)

Two shared files for a player passed over at the end of stage 3, played from
their own chair. Court of King's Bench, **jury**, difficulty 4, meters shown.
The defence chair speaks as a partner at Ostrander Bell (Amadi advises: "the
partnership table passed you over"); the Crown chair as a Senior Crown (Crake,
down the hall: "Vance passed you over"). Written in 0.80.0.0:

| File | Judge | Rivals (defence chair / Crown chair) | Story |
| --- | --- | --- | --- |
| `sc3-01-the-fuel-tank` *R. v. Vandergrift* | Fairweather | Duquette / Marr | Unlawful confinement and pointing a firearm: a farmer east of Greyhorn catches a fuel thief at 3 a.m., ties him with baler twine and holds him ninety minutes for the only police car in the district. The citizen's arrest was lawful; the questions are the force, the time, and whether the shotgun ever touched the thief's head. Lesser verdict: confinement only. |
| `sc3-02-the-leaver-job` *R. v. Gorecki* | Rao | Achterberg / Haldane | Mischief to computer data and unauthorized use of a computer: a fired IT manager logs back in at 1:47 a.m. for his daughter's photos; at 2:00 a cleanup job he wrote deletes the company's files, because its shared folders sat under his own account and he had taken out the safety check. Did his job cause it, or the new IT firm's Friday evening, and did he mean it? Lesser verdict: the login only. |

## Names

New names are checked against the studio catalogue (`Jxstrr0/Kelbo.Website`
`.github/LONGLIGHT-STUDIO.md` section 8) and this repo before use, and added
to `docs/bible/WORLD.md` or `docs/continuity.md` in the case's own pull
request. The names above are working names: a case may change them if a
clash turns up when it's written, and this table is updated to match.
