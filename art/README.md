# Art

Python scripts that build every scene in Blender running headless (no PC, no
Blender window). The scripts are the source of truth; exported glTF files and
review screenshots come out of them. Big exports go to Cloudflare storage
(`Jxstrr0/longlight-assets`, `files/ontherecord/`), not git.

## Running

Either the `bpy` Python module (`pip install --user bpy`, Python 3.13) or a
Blender download works:

    python3 art/court/corner.py --quality preview
    blender -b -P art/court/corner.py -- --quality preview

Then pack the raw exports for the game:

    node tools/pack.mjs

The scripts write raw files to `art/out/tmp/raw/` (git ignores `art/out/tmp/`,
which also caches the Poly Haven and Rocketbox downloads). The pack step
compresses them into `public/proof/`: meshopt geometry, face shapes stored
sparse, room textures and the lightmap as KTX2 (they stay compressed on the
phone's GPU). That cut the test from 4.4 MB to 2.1 MB.

Phones get lighter copies (6 December 2026, `tools/pack-lib.mjs`): each
room's lightmap at half size (`<room>_lightmap_small.ktx2`, about 0.6 MB
instead of 2.2 MB) and each person with half-size textures
(`<id>_small.glb`; not the player looks, which the look picker shows up
close), and each room's props with half-size textures
(`<x>_props_small.glb`). A trial on a phone downloads about half as much
(Provincial Court 13.9 MB to 5.8 MB, King's Bench with a jury 20.7 MB to
10.2 MB). The game picks them on a phone-sized screen or when the
browser asks to save data, and Settings → 3D detail can override it
(`lighterFiles` in `game/settings.ts`). People are packed with meshopt's
"high" level, which stores normals and the clips' rotations with filters: a
quarter smaller than before for the same look. `node tools/repack.mjs`
does all of this to files already in `public/proof/`, without the raw
exports (it reads the lightmap back from its KTX2).

### Without a computer

Actions → **Build 3D** → Run workflow, on any branch except `main`. It runs
Blender 5.3.0 (checked against Blender's published checksum), packs, and
commits the new files to that branch. Each room you name (or every room,
with `all`) bakes on its own runner at the same time, so a full-quality
rebuild takes about as long as the slowest room (one to two hours). If one
room fails, the others are still committed and that room's job shows red. Pushes made by the workflow don't
start the pull request's checks by themselves; the next push does.
People build there too: `cast` (the Rocketbox people), `makehuman` (every
MakeHuman person, after installing MPFB and the asset packs with
`setup_makehuman.py`) and `jurors` (every juror of both kinds).

## What's here

| Script | Makes |
| --- | --- |
| `lib/kit.py` | Shared helpers: box-built geometry, materials, Poly Haven fetch, lightmap unwrap, Cycles bake, denoise, previews, glTF export |
| `court/corner.py` | The pipeline-proof courtroom corner: glb, lightmap and manifest, plus Cycles previews in `out/court/` |
| `court/provincial.py` | The Provincial Court, the stage 1 courtroom: bench on a dais, witness box, counsel tables, the bar, gallery, plus Poly Haven chairs and desk things (`provincial_props.glb`, lit live so they keep their own detail). The manifest holds the people's marks (where each one stands or sits) and the camera shots, including the bench view from the judge's chair for Bench mode (`chair`, `chair_witness`; King's Bench adds `chair_jury`). `--manifest-only` rewrites just marks and cameras |
| `court/kingsbench.py` | The Court of King's Bench, stages 3 and 4: a raised bench under a glass lantern with the arms on a tall panel, the clerk below, the witness box on the right, a twelve-seat jury box in two tiers on the left facing it, two counsel tables, a glass-sided dock and five gallery rows. Marks for everyone including `juror1` to `juror12` and a `gallery<n>` seat on every gallery bench place (`kit.gallery_marks`); cameras add `jury` and `dock`. Same flags as `provincial.py` |
| `court/appeal.py` | The Court of Appeal, stage 4 appeals: a long oak bench in three facets for the panel (marks `judge` for the presiding justice in the middle, `judge2` on the gallery's left, `judge3` on its right), a limestone wall with the arms under a skylight, the clerk below, a lectern between the counsel tables (mark `lectern`; counsel sit at `crown` and `defence` when not speaking), the appellant's seat behind the defence (no dock), a small, low witness box where a fresh-evidence witness sits and three gallery rows. Cameras add `panel`, `judge2`, `judge3`, `lectern` and `lectern_cross`. Same flags as `provincial.py` |
| `office/mementos.py` | A small model of each case's memento (by its `memento.id`) for the office shelves, plus a wrapped parcel for any case that has no model yet. Preview in `out/office/mementos-all.jpg` |
| `office/desk.py` | The things on the player's desk in the office: case file, laptop (keys, trackpad, a glowing screen), desk phone (handset, coiled cord, keypad), mug, pen and sticky notes. Lit live, in `office1_props.glb` with the plant. `python3 art/office/desk.py` renders a quick look in `out/tmp/` |
| `office/stage1.py` | The stage 1 office ("office1"): the player's desk (its things come from `desk.py`), the case board, the cork record wall, a shelf, the door and a window onto the city. The manifest lists the tappable objects, their camera shots and where the record wall hangs. `--manifest-only` rewrites just those. `--crown` builds the Crown path's version, "office1c": the same room dressed as the Crown's office at the courthouse |
| `office/board_photos.py` | The places photographed for the case board (`public/board/`): the streets, rooms and camera stills of the stage 1 cases, modelled from boxes and rendered small. `--only <name>` for one. `office/board_photos_stage2.py` has the stage 2 places, with simple figures in them, made with the same helpers. Portraits come from `tools/board-portraits.cjs` |
| `office/stage2.py` | The stage 2 office ("office2"): the player's own small office, a glass front onto the open floor with its own door, one narrow window, a walnut desk (the same desk things, moved), two client chairs, a bookcase with the mementos on its upper shelves, the record wall on a linen panel and a wall-mounted glass case board. `--crown` builds "office2c": the same room in government beige with the arms of Northmark and a name plate by the door. Same flags as `stage1.py` |
| `office/stage3.py` | The stage 3 corner office ("office3"): floor-to-ceiling glass on two sides with the city below, a partner's walnut desk with a credenza behind it, a round meeting table with a case board on a stand, a sofa under a big print, a wall of shelves for the mementos, the record wall facing the desk, and through the glass by the door, the junior's desk. `--crown` builds "office3c", the Senior Crown's office: beige and ash, the arms of Northmark over the sofa, a name plate by the door. Same flags as `stage1.py` |
| `office/stage4.py` | The stage 4 suite ("office4", both paths): the player's own firm on the top floor. A corner office with the stage 3 panorama through two glass walls, the boardroom behind a glass wall to the west, and through the door the open floor with the four staff desks (Orla Ishikawa, Obi Abara, Zofia Brandao, Lucien Halasz) facing the office and the reception desk in front of a limestone wall. The firm's name isn't baked: the manifest's `sign` says where the game writes it (`OfficeView.setSign`). `marks` has a seat for each of the staff, by their id in `cases/career/firm.json`. Cameras: the usual nine plus `boardroom`, `staff` and `reception`. Same options as stage3.py, without `--crown` |
| `office/chambers.py` | Bench mode's chambers, the judge's rooms at the Carrow courthouse: not a build of its own but the dressing the office shells take for it. `stage2.py --chambers` builds "chambers1" (the Provincial Court: office2c's beige room, a print where the case board was, a quiet corridor through the glass), `stage3.py --chambers` "chambers2" (King's Bench: office3c's corner office, the judge's gown on a valet stand where the case board stood) and `stage3.py --chambers --appeal` "chambers3" (the Court of Appeal: the same corner in walnut, with a limestone wall). In each, a bookcase of bound judgments takes the record wall's place: the manifest's `judgments` lists a slot per volume, filled in order, and the game shelves one for each judgment (`OfficeView.setJudgments`). The arms of Northmark, a name plate by the door, the mementos' shelf kept. They use their office's props, so build that office first |
| `office/skyline.py` | The view from the corner office: Carrow from the 28th floor on a December afternoon (towers along the frozen Sallow River, the Ninth Street bridge, Westbank, the Flats, the prairie), all made in the script and rendered once as a 240 degree panorama into the cache; `stage3.py` hangs it outside the glass on a curved screen. `--size`, `--samples`, `--out` |
| `people/build.py` | Talking characters from Rocketbox avatars: a glb plus a manifest of face shapes and clips each. `--all` builds everyone in `people/cast.json`, `--id <id>` one person, `--jurors` only the jurors. A seated person is fitted to their chair in the game (`Person.place`): hips over the chair, no higher than 62 cm, toes kept clear of the desk or box front |
| `people/cast.json` | The 3D cast: who uses which Rocketbox avatar, which clip set (f or m), and a line to try in the 3D test. `"juror": "<pool id>"` makes a juror: a lighter copy of that everyday pool body (blinks and reaction shapes only, the seated clip, 512 px textures, the same clothes colouring; a MakeHuman juror gets a face of its own and is thinned to about 12,000 vertices when packed). `build.py --jurors` and `makehuman.py --jurors` build them; `tools/casting.ts` seats twelve per jury case in their own colours (`art/people/juries.json`). `"robe": true` adds a King's Bench gown, white collar and tabs as a second mesh (`<id>_robe`) on the same bones; the game shows it only in a robed court (`robedCourt` in `game/ui/court-stage.ts`) for the judge and counsel |
| `people/cast.json` pool entries | `"pool": {"age", "tags", "hat"}` marks a body in the shared witness pool (`b_<avatar>`): the witnesses, accused and civil clients without their own person borrow one. A `makehuman` entry can be a pool body too (`mh_<sex>_<age>_<nn>`): `makehuman.py` then writes which materials are the top, bottom, hair and brows, and each one's brightness, so it recolours the same way with no mask. `tags` are jobs its clothes fit (police, security, doctor, paramedic, cook, trades, suit; all but suit are uniforms, worn only by a character with that job: a MakeHuman lab coat is `doctor`, work overalls are `trades`, never given to the accused or a client); `"hat": true` keeps its hair (and hat) as they are |
| `people/looks.py` | For each pool body, a mask (`<id>_looks.png`: the body texture on the left, the head's on the right; red top, green bottom, blue hair) and each region's average brightness in the manifest, so `game/render/person.ts` can give a character their own clothes and hair colour. Skin, shoes, stripes, zips and belts keep their colour. Preview any character on the proof page with `?proof=1&as=<character id>` |
| `people/casting.json` | Who plays each witness, accused and civil client: a pool body and their top, bottom and hair colours. `sex` is checked by hand; the rest comes from `node tools/casting.ts` (fills in anyone new; `--recast` from scratch; `--faces` casts again anyone on an everyday Rocketbox body, so they move to a MakeHuman body with a face of their own where one fits; `--check` only reports). MakeHuman bodies are preferred for that reason, short of a repeat in the next case or a worse fit. It also writes the game's copy, `public/proof/people/casting.json`. `tests/casting.test.ts` checks the rules |
| `people/juries.json` | Who sits on each jury: twelve jurors per jury case, in seat order, each in their own top, bottom and hair colours, written by `node tools/casting.ts` with the casting (it keeps juries already seated; `--recast` seats them again). Five to seven women, no juror on a body a witness plays in the same case, and as few of the same faces as possible in the next jury case. Game copy: `public/proof/people/juries.json` |
| `people/gallery.json` | Who watches from the public gallery in each case: a few juror bodies in their own colours, each with `seat`, the room's gallery place it sits on (mark `gallery<seat>`; the court scripts put one on every gallery bench place with `kit.gallery_marks`). Three to five in the Provincial Court, six to nine in King's Bench, two to four in the Court of Appeal, front rows first; never the case's own jurors or a body a witness plays. Written by `node tools/casting.ts` with the juries (keeps galleries already filled; `--recast` fills them again). Game copy: `public/proof/people/gallery.json` |
| `people/makehuman.py` | Talking characters with faces of their own, from MakeHuman (CC0). A cast.json entry with `"makehuman": {...}` (gender, age, race mix, build, skin, eyes, hair and its colour, brows, lashes, clothes; the docstring lists them) gets a body and a face drawn from its id, so every person is different; the game-engine skeleton plus eye bones; the same 15 visemes and 17 face shapes as the Rocketbox people, under the same names, also fitted to the brows, lashes, teeth and hair; the Rocketbox clips moved onto the new skeleton; and the same glb and manifest as `build.py`. `"skinColour"` moves the skin to another tone; `"robe": true` gives the same gown as `build.py` (`build.add_robe` with MakeHuman's bone names, `ROBE_RIG`), plain black with no shiny facings, which the clothes' coarse mesh would show as blocks: the four Court of Appeal justices are made this way. The firm's four staff (ishikawa, abara, brandao, halasz) are MakeHuman people too, seated at their desks in the stage 4 suite, older than any Rocketbox face. A pool body also gets nine identity shapes (`IDENTITY`: nose size and profile, lips, jaw, chin, cheeks, brows, where the features sit, a squarer or rounder face), listed in the manifest's `identity` with how far each may go (`identityRange`). The game mixes them for each character from their cast id (`identityWeights` in `game/render/person.ts`), so the witnesses who share a body each have a face of their own. `"build": "big"` or `"curvy"` (with `"buildAmount"`) adds a heavier or curvier body than MakeHuman's weight slider gives (`BUILDS`; `"shape"` adds any target by hand); `"beard"` (with `"beardColour"`) adds a community beard or goatee, refitted to the face shapes and drawn with a beard shadow on the skin; `"clothesTint"` recolours one garment's main colour (`recolour_main`). `"player": true` makes one of the player's looks (`player_a` to `player_m`, listed in `game/looks.ts`): the skin is exported bare, and `<id>_scalp.png` (red where the hair covers the skin, green where the beard does) lets the game paint the player's own hair colour, skin tone and beard (`dressPlayer` in `game/render/person.ts`); the manifest's `looks.player` says what it was built with. `--player --spec <file>` builds one from a spec on its own. `--id <id>`, `--all`, `--blend <file>` to look at the result in Blender. `build.py --all` skips these entries |
| `people/faces.py` | A review sheet of the faces a MakeHuman pool body gives the characters who share it: one headshot each, with their own mix of its identity shapes, the same numbers the game uses. `--id <pool body>` (everyone cast on it) or `--seeds a,b,c`. Reads the raw export, writes `out/people/faces-<id>.jpg`; nothing it makes goes into the game |
| `people/setup_makehuman.py` | Installs what `makehuman.py` needs, once per machine: the MPFB add-on and MakeHuman's asset packs, pinned and checked. The Build 3D workflow runs it before its `makehuman` and `jurors` jobs (with Pillow added to Blender's Python) |
| `people/mh-assets.json` | Clothes from the MakeHuman community repository: suits, a skirt suit, sweaters, a turtleneck, a tucked tee, trousers, jeans, cargo pants, a long skirt, a tiered skirt, a shift dress, a polo, lab coats, work overalls, loafers, boots, and hairstyles (bobs, a bun, short cuts, a low fade, long braids), plus a beard, a goatee and glasses for the player's looks. Most are CC0; the beard, goatee, fade and braids are CC BY (WojackOWL), credited in `CREDITS.md`. `part` says what each item is (suit, top, bottom, coat, shoes, hair): a bottom is tucked under a top, a coat goes over both, and pool bodies recolour tops, bottoms and hair (suits and coats keep their own colour). `alias` gives a downloaded file a second name when its material asks for another one. A makehuman entry's `clothes` can name these as well as MPFB's own (`male_elegantsuit01` and the rest). Downloaded into the cache on first use |
| `../tools/pack.mjs` | Compresses the raw exports into `public/proof/` |

## How the light works

The room's light is baked once in Cycles into a lightmap (light only, no
surface colour) on a second UV set. The game draws the room unlit: surface
texture × lightmap, which costs almost nothing on a phone. People can't be
baked because they move, so they are lit live by a sky light, a sun pointing
the same way as the bake's, and a soft environment map. Lombard's shop uses
the same approach.

The game and the Cycles previews use the same tone curve (AgX, +0.74 EV in
Blender, exposure 1.67 in three), so a preview shows what the game will.
The game has no shine on baked surfaces, so a very dark material looks
darker there than in Cycles. Dark photo textures (the carpets) use
`"even": True` in their material: `kit.even_texture` turns the photo into a
plain grey copy averaging one half, and the tint alone sets the colour (the
surface averages half the tint).

Props (chairs, papers, pens, plants, mementos) are lit live too, so they
are exported with normals (`kit.export_glb(..., normals=True)`) and packed
with full-precision positions: each room's props are one mesh the size of
the room, and the usual 14-bit positions would snap them to a half-millimetre
grid. Anything thin that lies on a surface must sit just clear of it, never
in it: two surfaces at the same height flicker through each other, and the
baked-dark patch under a sheet shows through as black flecks.
`provincial.load_props()` raises Poly Haven's paper sheets 1 to 2 mm and
lays the pens flat on the table (the asset floats them in a stack over a
sunken pencil cup).

Every texture, model and animation used must be in `CREDITS.md` the day it
arrives.
