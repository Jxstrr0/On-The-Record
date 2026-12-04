# Credits

Every outside asset in On the Record, logged the day it was added:
name, author, link, licence, and what was changed. The in-game credits are
generated from this file. Allowed licences: CC0 first, CC BY with credit.
Nothing non-commercial, no-derivatives or share-alike.

## Fonts

| Asset | Author | Link | Licence | Changes |
| --- | --- | --- | --- | --- |
| Space Grotesk | Florian Karsten | https://github.com/floriankarsten/space-grotesk | SIL Open Font License 1.1 (`public/fonts/OFL.txt`) | Latin and Latin Extended subsets as WOFF2, copied from the Longlight studio site |

## Studio

| Asset | Author | Licence | Notes |
| --- | --- | --- | --- |
| Longlight Interactive logo (`public/brand/`) | Longlight Interactive | All rights reserved | Official press-kit files, unchanged |
| On the Record app icon (`public/icons/`, `public/favicon.svg`) | Longlight Interactive | All rights reserved | The arms of Northmark, drawn in code (`art/icon/make.py`) |
| Home screen pictures (`public/home/`) | Longlight Interactive | All rights reserved | The Provincial Court, rendered from the game's own room |

## 3D, textures, audio

Textures and models (Poly Haven, CC0). Downloaded at build time by
`art/lib/kit.py`; the 1k maps end up inside the room files in
`public/proof/court/`.

| Asset | Author | Link | Licence | Changes |
| --- | --- | --- | --- | --- |
| Ash Veneer | Poly Haven | https://polyhaven.com/a/ash_veneer | CC0 | Colour map only, 1k, tiled on the panelling, bench and witness box |
| Plastered Wall 04 | Poly Haven | https://polyhaven.com/a/plastered_wall_04 | CC0 | Colour map only, 1k, tinted warm white |
| Large Floor Tiles 02 | Poly Haven | https://polyhaven.com/a/large_floor_tiles_02 | CC0 | Colour map only, 1k, tinted lighter |
| Dirty Carpet | Poly Haven | https://polyhaven.com/a/dirty_carpet | CC0 | Colour map only, 1k, tinted grey for the office floor |
| Oak Veneer 01 | Poly Haven | https://polyhaven.com/a/oak_veneer_01 | CC0 | Colour map only, 1k, tinted; the Court of Appeal's bench, lectern and bar |
| Marble 01 | Poly Haven | https://polyhaven.com/a/marble_01 | CC0 | Colour map only, 1k, tinted; the limestone wall behind the Court of Appeal's bench |
| Modern Arm Chair 01 (model) | Poly Haven | https://polyhaven.com/a/modern_arm_chair_01 | CC0 | 1k textures; triangles cut to 45%; the courtroom's counsel and clerk chairs |
| Office Notepads (model) | Poly Haven | https://polyhaven.com/a/office_notepads | CC0 | 1k textures; scaled to 60% on the counsel tables and clerk's desk |
| Stationery Supplies (model) | Poly Haven | https://polyhaven.com/a/stationery_supplies | CC0 | 1k textures; triangles cut to 35% |
| Binder Notebook (model) | Poly Haven | https://polyhaven.com/a/binder_notebook | CC0 | 1k textures; triangles cut to 12% |
| Potted Plant 04 (model) | Poly Haven | https://polyhaven.com/a/potted_plant_04 | CC0 | 1k textures; on the office desk |
| Potted Plant 01 (model) | Poly Haven | https://polyhaven.com/a/potted_plant_01 | CC0 | 1k textures, decimated if over 12,000 vertices; by the glass in the stage 3 corner office |
| The view of Carrow from the corner office (`art/office/skyline.py`) | Longlight Interactive | made in the build script | Original | Every building, tree, the river and the bridge are generated there and rendered with Blender's physical sky; nothing downloaded |

Characters and motion (Microsoft Rocketbox, MIT; Kelbo approved this one
library on 5 November 2026, and on 3 December 2026 chose it for the whole
cast of this game instead of MakeHuman). Fetched at build time from a pinned commit by
`art/people/build.py`.

| Asset | Author | Link | Licence | Changes |
| --- | --- | --- | --- | --- |
| Business_Female_01 (facial version), used for Judge Miriam Okafor | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Male_Adult_03 (facial version), used for Judge Theodore Lisle | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Female_Adult_09 (facial version), used for Judge Annette Bergeron | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Business_Female_04 (facial version), used for Fiona Crake | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Business_Male_07 (facial version), used for Desmond Achterberg | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Business_Female_03 (facial version), used for Celeste Amadi | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Female_Adult_05 (facial version), used for Pamela Strand | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Female_Adult_07 (facial version), used for Lorna Feist | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Business_Female_02 (facial version), used for Ines Haldane (was Female_Adult_13 until 0.77.1.0; a suit reads better under a gown) | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped; her glasses keep their see-through texture |
| Business_Male_03 (facial version), used for Gideon Marr | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Police_Male_01 (facial version), used for Cst. Jordan Reyes | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Female_Adult_11 (facial version), used for Cst. Meera Natarajan | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Female_Adult_14 (facial version), used for Det. Cst. Leanne Purcell | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Female_Adult_06 (facial version), used for Amira Haddad | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Male_Adult_08 (facial version), used for Tyler Dupuis | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | As above |
| Female_Adult_02 (facial version), used for Lorraine Becker | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | As above |
| Male_Adult_14 (facial version), used for the court clerk | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | As above |
| Security_Male_01 (facial version), used for the sheriff's officer | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | As above |
| Female_Adult_15 (facial version), used for the player's look A | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | As above |
| Business_Male_05 (facial version), used for the player's look B | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | As above |
| Female_Adult_01 (facial version), used for juror 1 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| Male_Adult_01 (facial version), used for juror 2 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| Female_Adult_03 (facial version), used for juror 3 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| Male_Adult_02 (facial version), used for juror 4 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| Female_Adult_04 (facial version), used for juror 5 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| Male_Adult_04 (facial version), used for juror 6 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| Male_Adult_05 (facial version), used for juror 7 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| Female_Adult_08 (facial version), used for juror 8 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| Male_Adult_06 (facial version), used for juror 9 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| Female_Adult_10 (facial version), used for juror 10 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| Male_Adult_07 (facial version), used for juror 11 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| Female_Adult_12 (facial version), used for juror 12 at King's Bench | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 9 face shapes of 175 (blinks and reactions) and the seated clip; textures shrunk to 512 px WebP |
| The witness pool (facial versions): Female_Adult_13, Female_Adult_17, Female_Adult_01, Female_Adult_03, Female_Adult_04, Female_Adult_08, Female_Adult_12, Medical_Female_02, Medical_Female_03, Chef_Female_01, Security_Female_01, Female_Child_01, Male_Adult_09, Male_Adult_10, Male_Adult_11, Male_Adult_12, Male_Adult_16, Male_Adult_17, Male_Adult_18, Male_Adult_20, Male_Adult_01, Male_Adult_02, Male_Adult_04, Male_Adult_05, Male_Adult_06, Male_Adult_07, Delivery_Male_01, Gardener_Male_01, Business_Male_01, Business_Male_02, Medical_Male_01, Medical_Male_03, Medical_Male_02, Police_Male_03, Police_Male_06, Police_Male_07, Police_Male_04, Male_Child_01, Male_Child_02. Shared by the witnesses, accused and civil clients who don't have their own person (`art/people/casting.json`) | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; plus a clothes and hair mask of our own per body (`art/people/looks.py`) so each character's top, bottom and hair can take their own colour |
| Male_Adult_13 (facial version), used for Justice Harold Venn | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped; King's Bench gown added (below) |
| Medical_Female_01 (facial version), used for Justice Sunita Rao (a stand-in: Rocketbox has no South Asian woman in office clothes; her gown covers the medical coat) | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped; King's Bench gown added (below) |
| Business_Male_04 (facial version), used for Justice Colm Fairweather | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped; King's Bench gown added (below) |
| Business_Male_06 (facial version), used for Rafael Duquette | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped; King's Bench gown added (below) |
| King's Bench gowns, collars and tabs (Venn, Rao, Fairweather, Duquette, Crake, Achterberg, Strand, Marr, Feist, Haldane and both player looks) | Longlight Interactive | `art/people/build.py` `add_robe` | Original | Cut from each avatar's own clothes and skinned to the same bones; uses the avatar's normal map for the creases |
| Animations f_idle_breathe_01, f_gestic_talk_neutral_01, f_gestic_listen_neutral_01, f_sit_chair_breathe_01 and the male takes m_idle_breathe_01, m_gestic_talk_neutral_01, m_gestic_listen_neutral_01, m_sit_chair_breathe_01 | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Retargeted to each avatar's rest pose; talk, listen and sit trimmed to 10 seconds; 15 samples a second |

New faces (MakeHuman, CC0; Kelbo chose them on 4 December 2026 for more
people with faces of their own, kept free). Built by `art/people/makehuman.py`
with MPFB 2.0.18 (MakeHuman's Blender add-on, GPL 3, a build tool only: none
of its code is in the game), installed by `art/people/setup_makehuman.py`.
The body motion is the Rocketbox clips above, moved onto MakeHuman's skeleton.

| Asset | Author | Link | Licence | Changes |
| --- | --- | --- | --- | --- |
| MakeHuman base mesh, body and face sliders, skins, eyes, hair, eyebrows, eyelashes, teeth, tongue and system clothes (system assets pack) | The MakeHuman team (Data Collection AB) | https://static.makehumancommunity.org/assets/assetpacks/index.html | CC0 | Each person's face drawn from a seed; hidden skin under clothes cut away; eye corneas removed; hair recoloured and the scalp under it painted to match; brows and lashes thickened for the game's alpha cut-off; textures shrunk to 1k WebP |
| Visemes 02 and face units 01 packs | The MakeHuman team (Data Collection AB) | https://static.makehumancommunity.org/mpfb/docs/lipsync.html | CC0 | Kept the 15 visemes and 17 face shapes the game drives, renamed to the Rocketbox names; refitted onto the brows, lashes, teeth and hair |
| Men's Suit Tie and Jacket (`suit_tie`), community clothes item 1265 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1265) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Men's Suit 3 (`suit_m3`), community clothes item 1733 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1733) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Mens' Double-breasted Suit (`suit_double`), community clothes item 1740 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1740) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Female Suit (`suit_skirt`), community clothes item 1324 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1324) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Female Suit 2 (`suit_f2`), community clothes item 1739 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1739) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Double-breasted Female Suit (`suit_double_f`), community clothes item 1742 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1742) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Fisherman Sweater (`sweater`), community clothes item 1187 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1187) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Wool Pants (`wool_pants`), community clothes item 1194 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1194) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| T-shirt Basic Tucked (`tee_tucked`), community clothes item 1203 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1203) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Turtle Neck (`turtleneck`), community clothes item 1104 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1104) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Shift Dress (`shift_dress`), community clothes item 1724 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1724) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Male Polo Shirt (`polo`), community clothes item 2909 | namuhekam | https://www.makehumancommunity.org (asset repository, node 2909) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Men's Loafers (`loafers_m`), community clothes item 1732 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1732) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Women's Loafers (`loafers_f`), community clothes item 1741 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1741) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Ankle Boots Male (`boots_m`), community clothes item 1743 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1743) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Ankle Boots Female (`boots_f`), community clothes item 1738 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1738) | CC0 | Fitted to each person by MPFB; textures shrunk to 1k WebP, normal maps kept |
| Blunt Bob (`bob_blunt`), community hair item 1669 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1669) | CC0 | Fitted by MPFB, recoloured per person, textures shrunk to 512 px WebP |
| Inverted Bob (`bob_inverted`), community hair item 1673 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1673) | CC0 | Fitted by MPFB, recoloured per person, textures shrunk to 512 px WebP |
| Curled Under Bob (`bob_curled`), community hair item 1677 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1677) | CC0 | Fitted by MPFB, recoloured per person, textures shrunk to 512 px WebP |
| mhair02 (`mhair02`), community hair item 2892 | culturalibre | https://www.makehumancommunity.org (asset repository, node 2892) | CC0 | Fitted by MPFB, recoloured per person, textures shrunk to 512 px WebP |
| fhair01 (`fhair01`), community hair item 2893 | culturalibre | https://www.makehumancommunity.org (asset repository, node 2893) | CC0 | Fitted by MPFB, recoloured per person, textures shrunk to 512 px WebP |
| Brown hair with bun and red velvet tie (`bun`), community hair item 2477 | RehmanPolanski | https://www.makehumancommunity.org (asset repository, node 2477) | CC0 | Fitted by MPFB, recoloured per person, textures shrunk to 512 px WebP |
| New face preview (`mh_preview`, the 3D test page only) | Longlight Interactive, from the MakeHuman assets above | made in the build script | Original | A test person, not in any case yet |
| The MakeHuman witness pool (`mh_f_old_01` to `mh_m_young_02` in `art/people/cast.json`, 24 people): shared by witnesses, accused and civil clients like the Rocketbox pool | Longlight Interactive, from the MakeHuman assets above | made in the build script | Original | Each a face of their own; tops, trousers and hair take each character's colours |

The arms of Northmark on the courtroom wall are invented for the game and
built in code (`art/court/corner.py`). The Provincial Court room
(`art/court/provincial.py`), the Court of King's Bench room
(`art/court/kingsbench.py`) and the stage 1, 2 and 3 offices
(`art/office/stage1.py`, `art/office/stage2.py`, `art/office/stage3.py`) are built in code too, including the building seen from the office window,
which is a picture the script paints, and the city seen from the corner office (`art/office/skyline.py`). So are the clients' mementos on the
office shelves (`art/office/mementos.py`) and the things on the player's desk:
the laptop, desk phone, case file and mug (`art/office/desk.py`).

## Voice

Generated with ElevenLabs on Kelbo's account, one line at a time after his
yes (docs/HANDOFF.md section 9). From 3 December 2026 the "key moments"
plan (`game/voice/plan.ts`) was recorded in batches on Kelbo's go-ahead to
spend that month's credits. Library lines have three takes (`.t2`, `.t3`).
The audio lives outside this repo, in `Jxstrr0/longlight-assets` under `files/ontherecord/voice/`, served from
`https://assets.longlight.games/ontherecord/voice/<line ID>.mp3`. Only the
word timings are here, in `public/voice/timings.json`.

| Line | Voice | Made | Notes |
| --- | --- | --- | --- |
| d1-01.cross.haddad.03 (Amira Haddad) | ElevenLabs stock voice "Hope", eleven_multilingual_v2 | 3 December 2026, 59 credits | Test line for lip-sync; audio and timings unchanged |
| d1-01.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 118 credits | |
| d1-01.intake.player.01.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 22 credits | |
| d1-01.intake.player.01.p2 (player) | ElevenLabs voice "Simon - Clear, Engaging", eleven_v4 | 3 December 2026, 22 credits | |
| d1-01.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 107 credits | |
| d1-01.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 96 credits | |
| d1-01.lead.dupuis.01 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 83 credits | |
| d1-01.lead.player.01.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 43 credits | |
| d1-01.lead.player.01.p2 (player) | ElevenLabs voice "Simon - Clear, Engaging", eleven_v4 | 3 December 2026, 43 credits | |
| d1-01.lead.dupuis.02 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 113 credits | |
| d1-01.lead.dupuis.03 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 102 credits | |
| d1-01.lead.haddad.01 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 3 December 2026, 124 credits | |
| d1-01.lead.haddad.02 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 3 December 2026, 89 credits | |
| d1-01.lead.becker.01 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 112 credits | |
| d1-01.lead.becker.02 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 130 credits | |
| d1-01.lead.player.02.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 82 credits | |
| d1-01.lead.player.02.p2 (player) | ElevenLabs voice "Simon - Clear, Engaging", eleven_v4 | 3 December 2026, 82 credits | |
| d1-01.lead.becker.03 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 115 credits | |
| d1-01.lead.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 122 credits | |
| d1-01.lead.reyes.02 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 107 credits | |
| d1-01.lead.player.03.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 112 credits | |
| d1-01.lead.player.03.p2 (player) | ElevenLabs voice "Simon - Clear, Engaging", eleven_v4 | 3 December 2026, 112 credits | |
| d1-01.lead.player.04.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 79 credits | |
| d1-01.lead.player.04.p2 (player) | ElevenLabs voice "Simon - Clear, Engaging", eleven_v4 | 3 December 2026, 79 credits | |
| d1-01.lead.szabo.01 (szabo) | ElevenLabs voice "T Buzwah", eleven_v4 | 3 December 2026, 114 credits | |
| d1-01.lead.szabo.02 (szabo) | ElevenLabs voice "T Buzwah", eleven_v4 | 3 December 2026, 95 credits | |
| d1-01.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 96 credits | |
| d1-01.offer.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 151 credits | |
| d1-01.direct.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 60 credits | |
| d1-01.direct.becker.01 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 97 credits | |
| d1-01.direct.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 21 credits | |
| d1-01.direct.becker.02 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 26 credits | |
| d1-01.direct.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 23 credits | |
| d1-01.direct.becker.03 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 65 credits | |
| d1-01.direct.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 47 credits | |
| d1-01.direct.becker.04 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 56 credits | |
| d1-01.direct.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 42 credits | |
| d1-01.direct.becker.05 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 49 credits | |
| d1-01.direct.crake.06 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 35 credits | |
| d1-01.direct.becker.06 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 46 credits | |
| d1-01.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 225 credits | |
| d1-01.cross.player.01.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 51 credits | |
| d1-01.cross.player.01.p2 (player) | ElevenLabs voice "Simon - Clear, Engaging", eleven_v4 | 3 December 2026, 51 credits | |
| d1-01.cross.becker.01 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 66 credits | |
| d1-01.cross.player.02.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 43 credits | |
| d1-01.cross.player.02.p2 (player) | ElevenLabs voice "Simon - Clear, Engaging", eleven_v4 | 3 December 2026, 43 credits | |
| d1-01.cross.becker.02 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 56 credits | |
| d1-01.cross.player.03.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 46 credits | |
| d1-01.cross.player.03.p2 (player) | ElevenLabs voice "Simon - Clear, Engaging", eleven_v4 | 3 December 2026, 46 credits | |
| d1-01.cross.becker.03 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 68 credits | |
| d1-01.cross.player.04.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 76 credits | |
| d1-01.cross.player.04.p2 (player) | ElevenLabs voice "Simon - Clear, Engaging", eleven_v4 | 3 December 2026, 76 credits | |
| d1-01.cross.becker.04 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 71 credits | |
| d1-01.cross.becker.05 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 56 credits | |
| d1-01.cross.player.05.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 121 credits | |
| d1-01.cross.player.05.p2 (player) | ElevenLabs voice "Simon - Clear, Engaging", eleven_v4 | 3 December 2026, 121 credits | |
| d1-01.cross.becker.06 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 86 credits | |
| d1-01.cross.player.06.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 60 credits | |
| d1-01.cross.player.06.p2 (player) | ElevenLabs voice "Simon - Clear, Engaging", eleven_v4 | 3 December 2026, 60 credits | |
| d1-01.cross.becker.07 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 68 credits | |
| d1-01.cross.player.07.p1 (player) | ElevenLabs voice "Megan - Expressive & Playful", eleven_v4 | 3 December 2026, 49 credits | |
| d1-01.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 85 credits | |
| stock.crake.object.relevance (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 35 credits | |
| stock.crake.object.leading (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 33 credits | |
| stock.crake.object.speculation (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 37 credits | |
| stock.crake.noFurther (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 34 credits | |
| stock.crake.rest.crown (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 46 credits | |
| stock.crake.call.becker (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 24 credits | |
| stock.crake.call.reyes (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 31 credits | |
| stock.okafor.sustained (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 54 credits | |
| stock.okafor.overruled (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 35 credits | |
| stock.okafor.recess (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 58 credits | |
| stock.okafor.cutOff (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 57 credits | |
| stock.becker.hold (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 27 credits | |
| stock.reyes.hold (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 27 credits | |
| stock.haddad.hold (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 3 December 2026, 27 credits | |
| stock.dupuis.hold (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 27 credits | |
| d1-01.broken.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 102 credits | |
| d1-01.direct.haddad.01 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 3 December 2026, 70 credits | |
| d1-01.direct.haddad.02 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 3 December 2026, 86 credits | |
| d1-01.direct.haddad.03 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 3 December 2026, 7 credits | |
| d1-01.direct.haddad.04 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 3 December 2026, 59 credits | |
| d1-01.direct.haddad.05 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 3 December 2026, 91 credits | |
| d1-01.cross.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 92 credits | |
| d1-01.cross.haddad.01 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 3 December 2026, 22 credits | |
| d1-01.cross.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 72 credits | |
| d1-01.cross.haddad.02 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 3 December 2026, 40 credits | |
| d1-01.direct.dupuis.01 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 109 credits | |
| d1-01.direct.dupuis.02 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 55 credits | |
| d1-01.direct.dupuis.03 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 3 credits | |
| d1-01.direct.dupuis.04 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 42 credits | |
| d1-01.direct.dupuis.05 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 109 credits | |
| d1-01.cross.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 54 credits | |
| d1-01.cross.dupuis.01 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 52 credits | |
| d1-01.cross.dupuis.02 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 50 credits | |
| d1-01.cross.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 101 credits | |
| d1-01.cross.dupuis.03 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 23 credits | |
| d1-01.cross.becker.08 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 68 credits | |
| d1-01.cross.becker.09 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 60 credits | |
| d1-01.broken.becker.01 (becker) | ElevenLabs voice "Nana Margaret - Little Old Lady, Clear", eleven_v4 | 3 December 2026, 109 credits | |
| d1-01.direct.crake.07 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 42 credits | |
| d1-01.direct.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 90 credits | |
| d1-01.direct.crake.08 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 32 credits | |
| d1-01.direct.reyes.02 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 107 credits | |
| d1-01.direct.crake.09 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 30 credits | |
| d1-01.direct.reyes.03 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 51 credits | |
| d1-01.direct.crake.10 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 28 credits | |
| d1-01.direct.reyes.04 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 74 credits | |
| d1-01.direct.crake.11 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 60 credits | |
| d1-01.direct.reyes.05 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 70 credits | |
| d1-01.cross.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 23 credits | |
| d1-01.cross.reyes.02 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 54 credits | |
| d1-01.cross.reyes.03 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 49 credits | |
| d1-01.cross.reyes.04 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 37 credits | |
| d1-01.cross.reyes.05 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 79 credits | |
| d1-01.cross.reyes.06 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 43 credits | |
| d1-01.cross.reyes.07 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 42 credits | |
| d1-01.cross.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 46 credits | |
| d1-01.cross.dupuis.04 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 47 credits | |
| d1-01.broken.dupuis.01 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 71 credits | |
| d1-01.exhibit.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 61 credits | |
| d1-01.exhibit.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 26 credits | |
| d1-01.exhibit.haddad.01 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 3 December 2026, 33 credits | |
| d1-01.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 109 credits | |
| d1-01.opening.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 64 credits | |
| d1-01.opening.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 81 credits | |
| d1-01.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 68 credits | |
| d1-01.closing.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 59 credits | |
| d1-01.closing.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 64 credits | |
| d1-01.closing.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 73 credits | |
| d1-01.closing.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 72 credits | |
| d1-01.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 68 credits | |
| d1-01.outcome.dupuis.01 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 49 credits | |
| d1-01.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 93 credits | |
| d1-01.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 68 credits | |
| d1-01.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 93 credits | |
| d1-01.outcome.dupuis.02 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 3 December 2026, 28 credits | |
| stock.crake.object.hearsay (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 33 credits | |
| d1-01.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 117 credits | |
| stock.feist.object.hearsay (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 33 credits | |
| stock.feist.object.hearsay.t2 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 33 credits | |
| stock.feist.object.hearsay.t3 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 33 credits | |
| stock.feist.object.relevance (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 35 credits | |
| stock.feist.object.relevance.t2 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 35 credits | |
| stock.feist.object.relevance.t3 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 35 credits | |
| stock.feist.object.leading (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 33 credits | |
| stock.feist.object.leading.t2 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 33 credits | |
| stock.feist.object.leading.t3 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 33 credits | |
| stock.feist.object.speculation (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 37 credits | |
| stock.feist.object.speculation.t2 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 37 credits | |
| stock.feist.object.speculation.t3 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 37 credits | |
| stock.feist.noFurther (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 34 credits | |
| stock.feist.noFurther.t2 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 34 credits | |
| stock.feist.noFurther.t3 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 34 credits | |
| stock.bergeron.sustained (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 54 credits | |
| stock.bergeron.sustained.t2 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 54 credits | |
| stock.bergeron.sustained.t3 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 54 credits | |
| stock.bergeron.overruled (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 35 credits | |
| stock.bergeron.overruled.t2 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 35 credits | |
| stock.haldane.noFurther.t2 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 34 credits | |
| stock.haldane.noFurther.t3 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 34 credits | |
| stock.lisle.sustained (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 54 credits | |
| stock.lisle.sustained.t2 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 54 credits | |
| stock.lisle.sustained.t3 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 54 credits | |
| stock.lisle.overruled.t2 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 35 credits | |
| stock.lisle.overruled.t3 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 35 credits | |
| stock.lisle.recess (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 58 credits | |
| stock.lisle.recess.t2 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 58 credits | |
| stock.lisle.recess.t3 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 58 credits | |
| stock.lisle.cutOff (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 57 credits | |
| stock.lisle.cutOff.t2 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 57 credits | |
| stock.lisle.cutOff.t3 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 57 credits | |
| stock.marr.object.hearsay (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 33 credits | |
| stock.marr.object.hearsay.t2 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 33 credits | |
| stock.marr.object.hearsay.t3 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 33 credits | |
| stock.marr.object.relevance.t2 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 35 credits | |
| stock.marr.object.relevance.t3 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 35 credits | |
| stock.bergeron.overruled.t3 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 35 credits | |
| stock.bergeron.recess (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 58 credits | |
| stock.bergeron.recess.t2 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 58 credits | |
| stock.bergeron.recess.t3 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 58 credits | |
| stock.bergeron.cutOff (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 57 credits | |
| stock.bergeron.cutOff.t2 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 57 credits | |
| stock.bergeron.cutOff.t3 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 57 credits | |
| stock.haldane.object.hearsay (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 33 credits | |
| stock.haldane.object.hearsay.t2 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 33 credits | |
| stock.haldane.object.hearsay.t3 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 33 credits | |
| stock.haldane.object.relevance (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 35 credits | |
| stock.haldane.object.relevance.t2 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 35 credits | |
| stock.haldane.object.relevance.t3 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 35 credits | |
| stock.haldane.object.leading (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 33 credits | |
| stock.haldane.object.leading.t2 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 33 credits | |
| stock.haldane.object.leading.t3 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 33 credits | |
| stock.haldane.object.speculation (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 37 credits | |
| stock.haldane.object.speculation.t2 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 37 credits | |
| stock.haldane.object.speculation.t3 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 37 credits | |
| stock.achterberg.object.leading.t3 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 33 credits | |
| stock.achterberg.object.speculation (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 37 credits | |
| stock.achterberg.object.speculation.t2 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 37 credits | |
| stock.achterberg.object.speculation.t3 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 37 credits | |
| stock.achterberg.noFurther (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 34 credits | |
| stock.achterberg.noFurther.t2 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 34 credits | |
| stock.achterberg.noFurther.t3 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 34 credits | |
| stock.strand.object.hearsay (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 33 credits | |
| stock.strand.object.hearsay.t2 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 33 credits | |
| stock.strand.object.hearsay.t3 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 33 credits | |
| stock.strand.object.relevance (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 35 credits | |
| stock.strand.object.relevance.t2 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 35 credits | |
| stock.strand.object.relevance.t3 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 35 credits | |
| stock.strand.object.leading (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 33 credits | |
| stock.strand.object.leading.t2 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 33 credits | |
| stock.strand.object.leading.t3 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 33 credits | |
| stock.strand.object.speculation (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 37 credits | |
| stock.strand.object.speculation.t2 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 37 credits | |
| stock.strand.object.speculation.t3 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 37 credits | |
| stock.strand.noFurther (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 34 credits | |
| stock.strand.noFurther.t2 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 34 credits | |
| stock.strand.noFurther.t3 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 34 credits | |
| stock.okafor.sustained.t2 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 54 credits | |
| stock.okafor.sustained.t3 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 54 credits | |
| stock.okafor.overruled.t2 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 35 credits | |
| stock.okafor.overruled.t3 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 35 credits | |
| stock.okafor.recess.t2 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 58 credits | |
| stock.okafor.recess.t3 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 58 credits | |
| stock.okafor.cutOff.t2 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 57 credits | |
| stock.okafor.cutOff.t3 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 57 credits | |
| stock.crake.object.hearsay.t2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 33 credits | |
| stock.crake.object.hearsay.t3 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 33 credits | |
| stock.crake.object.relevance.t2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 35 credits | |
| stock.crake.object.relevance.t3 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 35 credits | |
| stock.crake.object.leading.t2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 33 credits | |
| stock.crake.object.leading.t3 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 33 credits | |
| stock.crake.object.speculation.t2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 37 credits | |
| stock.crake.object.speculation.t3 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 37 credits | |
| stock.crake.noFurther.t2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 34 credits | |
| stock.crake.noFurther.t3 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 34 credits | |
| stock.haldane.noFurther (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 34 credits | |
| stock.lisle.overruled (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 35 credits | |
| stock.marr.object.relevance (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 35 credits | |
| stock.marr.object.leading (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 33 credits | |
| stock.marr.object.leading.t2 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 33 credits | |
| stock.marr.object.leading.t3 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 33 credits | |
| stock.marr.object.speculation (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 37 credits | |
| stock.marr.object.speculation.t2 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 37 credits | |
| stock.marr.object.speculation.t3 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 37 credits | |
| stock.marr.noFurther (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 34 credits | |
| stock.marr.noFurther.t2 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 34 credits | |
| stock.marr.noFurther.t3 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 34 credits | |
| stock.achterberg.object.hearsay (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 33 credits | |
| stock.achterberg.object.hearsay.t2 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 33 credits | |
| stock.achterberg.object.hearsay.t3 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 33 credits | |
| stock.achterberg.object.relevance (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 35 credits | |
| stock.achterberg.object.relevance.t2 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 35 credits | |
| stock.achterberg.object.relevance.t3 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 35 credits | |
| stock.achterberg.object.leading (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 33 credits | |
| stock.achterberg.object.leading.t2 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 33 credits | |
| d1-02.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 167 credits | |
| d1-02.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 123 credits | |
| d1-02.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 83 credits | |
| d1-02.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 115 credits | |
| d1-02.lead.pelletier.01 (pelletier) | ElevenLabs voice "Tanya-Grace, compassionate & strength", eleven_v4 | 3 December 2026, 121 credits | |
| d1-02.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 154 credits | |
| d1-02.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 68 credits | |
| d1-02.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 138 credits | |
| d1-02.broken.voss.01 (voss) | ElevenLabs voice "Callum - Husky Trickster", eleven_v4 | 3 December 2026, 148 credits | |
| d1-02.broken.bly.01 (bly) | ElevenLabs voice "sain voice", eleven_v4 | 3 December 2026, 114 credits | |
| d1-02.broken.natarajan.01 (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 3 December 2026, 109 credits | |
| d1-02.broken.pelletier.01 (pelletier) | ElevenLabs voice "Tanya-Grace, compassionate & strength", eleven_v4 | 3 December 2026, 87 credits | |
| d1-02.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 92 credits | |
| d1-02.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 147 credits | |
| d1-02.outcome.pelletier.01 (pelletier) | ElevenLabs voice "Tanya-Grace, compassionate & strength", eleven_v4 | 3 December 2026, 39 credits | |
| d1-02.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 84 credits | |
| d1-02.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 94 credits | |
| d1-02.outcome.pelletier.02 (pelletier) | ElevenLabs voice "Tanya-Grace, compassionate & strength", eleven_v4 | 3 December 2026, 60 credits | |
| d1-02.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 92 credits | |
| stock.achterberg.rest.crown (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 46 credits | |
| stock.achterberg.call.voss (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 21 credits | |
| stock.achterberg.call.bly (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 19 credits | |
| stock.achterberg.call.natarajan (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 34 credits | |
| stock.voss.hold (voss) | ElevenLabs voice "Callum - Husky Trickster", eleven_v4 | 3 December 2026, 27 credits | |
| stock.bly.hold (bly) | ElevenLabs voice "sain voice", eleven_v4 | 3 December 2026, 27 credits | |
| stock.natarajan.hold (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 3 December 2026, 27 credits | |
| stock.pelletier.hold (pelletier) | ElevenLabs voice "Tanya-Grace, compassionate & strength", eleven_v4 | 3 December 2026, 27 credits | |
| stock.dacosta.hold (dacosta) | ElevenLabs voice "Miles - AI Agent & Customer Support", eleven_v4 | 3 December 2026, 27 credits | |
| d1-03.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 133 credits | |
| d1-03.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 95 credits | |
| d1-03.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 42 credits | |
| d1-03.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 122 credits | |
| d1-03.lead.thibodeau.01 (thibodeau) | ElevenLabs voice "Jax - Warm, Relaxed & Engaging", eleven_v4 | 3 December 2026, 117 credits | |
| d1-03.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 185 credits | |
| d1-03.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 109 credits | |
| d1-03.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 122 credits | |
| d1-03.broken.pruitt.01 (pruitt) | ElevenLabs voice "Harry - Fierce Warrior", eleven_v4 | 3 December 2026, 107 credits | |
| d1-03.broken.marangoni.01 (marangoni) | ElevenLabs voice "Michael Warfield", eleven_v4 | 3 December 2026, 97 credits | |
| d1-03.broken.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 122 credits | |
| d1-03.broken.thibodeau.01 (thibodeau) | ElevenLabs voice "Jax - Warm, Relaxed & Engaging", eleven_v4 | 3 December 2026, 99 credits | |
| d1-03.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 71 credits | |
| d1-03.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 129 credits | |
| d1-03.outcome.thibodeau.01 (thibodeau) | ElevenLabs voice "Jax - Warm, Relaxed & Engaging", eleven_v4 | 3 December 2026, 55 credits | |
| d1-03.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 106 credits | |
| d1-03.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 123 credits | |
| d1-03.outcome.thibodeau.02 (thibodeau) | ElevenLabs voice "Jax - Warm, Relaxed & Engaging", eleven_v4 | 3 December 2026, 48 credits | |
| d1-03.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 89 credits | |
| stock.crake.call.pruitt (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 21 credits | |
| stock.crake.call.marangoni (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 22 credits | |
| stock.pruitt.hold (pruitt) | ElevenLabs voice "Harry - Fierce Warrior", eleven_v4 | 3 December 2026, 27 credits | |
| d1-04.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 95 credits | |
| d1-04.outcome.fairbairn.02 (fairbairn) | ElevenLabs voice "David Edward", eleven_v4 | 3 December 2026, 60 credits | |
| d1-04.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 96 credits | |
| stock.strand.rest.plaintiff (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 50 credits | |
| stock.strand.call.rennick (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 21 credits | |
| stock.strand.call.wozniak (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 21 credits | |
| stock.strand.call.ambrose (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 21 credits | |
| stock.rennick.hold (rennick) | ElevenLabs voice "Easton - The Salesman", eleven_v4 | 3 December 2026, 27 credits | |
| stock.wozniak.hold (wozniak) | ElevenLabs voice "Mike Deez", eleven_v4 | 3 December 2026, 27 credits | |
| stock.ambrose.hold (ambrose) | ElevenLabs voice "Grandma Santa Maria", eleven_v4 | 3 December 2026, 27 credits | |
| stock.fairbairn.hold (fairbairn) | ElevenLabs voice "David Edward", eleven_v4 | 3 December 2026, 27 credits | |
| stock.lam.hold (lam) | ElevenLabs voice "Noah - Old, Experienced and Wise", eleven_v4 | 3 December 2026, 27 credits | |
| d1-05.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 175 credits | |
| d1-05.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 149 credits | |
| d1-05.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 64 credits | |
| d1-05.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 93 credits | |
| d1-05.lead.arcand.01 (arcand) | ElevenLabs voice "Ava - Casual Girl Next Door", eleven_v4 | 3 December 2026, 93 credits | |
| d1-05.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 153 credits | |
| d1-05.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 94 credits | |
| d1-05.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 138 credits | |
| stock.marangoni.hold (marangoni) | ElevenLabs voice "Michael Warfield", eleven_v4 | 3 December 2026, 27 credits | |
| stock.thibodeau.hold (thibodeau) | ElevenLabs voice "Jax - Warm, Relaxed & Engaging", eleven_v4 | 3 December 2026, 27 credits | |
| stock.abernathy.hold (abernathy) | ElevenLabs voice "Jessica - Engaging, textured, grounded", eleven_v4 | 3 December 2026, 27 credits | |
| d1-04.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 112 credits | |
| d1-04.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 193 credits | |
| d1-04.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 131 credits | |
| d1-04.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 89 credits | |
| d1-04.lead.fairbairn.01 (fairbairn) | ElevenLabs voice "David Edward", eleven_v4 | 3 December 2026, 99 credits | |
| d1-04.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 125 credits | |
| d1-04.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 91 credits | |
| d1-04.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 125 credits | |
| d1-04.broken.rennick.01 (rennick) | ElevenLabs voice "Easton - The Salesman", eleven_v4 | 3 December 2026, 108 credits | |
| d1-04.broken.ambrose.01 (ambrose) | ElevenLabs voice "Grandma Santa Maria", eleven_v4 | 3 December 2026, 86 credits | |
| d1-04.broken.fairbairn.01 (fairbairn) | ElevenLabs voice "David Edward", eleven_v4 | 3 December 2026, 88 credits | |
| d1-04.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 82 credits | |
| d1-04.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 59 credits | |
| d1-04.outcome.fairbairn.01 (fairbairn) | ElevenLabs voice "David Edward", eleven_v4 | 3 December 2026, 70 credits | |
| d1-04.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 84 credits | |
| d1-04.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 123 credits | |
| d1-04.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 81 credits | |
| d1-06.lead.brandvold.01 (brandvold) | ElevenLabs voice "Jim - Casual Guy Next Door", eleven_v4 | 3 December 2026, 120 credits | |
| d1-06.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 239 credits | |
| d1-06.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 113 credits | |
| d1-06.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 83 credits | |
| d1-06.broken.lachance.01 (lachance) | ElevenLabs voice "Elaris - bright, high, clear", eleven_v4 | 3 December 2026, 92 credits | |
| d1-06.broken.purcell.01 (purcell) | ElevenLabs voice "Courtney - Friendly & Conversational", eleven_v4 | 3 December 2026, 97 credits | |
| d1-06.broken.brandvold.01 (brandvold) | ElevenLabs voice "Jim - Casual Guy Next Door", eleven_v4 | 3 December 2026, 97 credits | |
| d1-06.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 43 credits | |
| d1-06.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 230 credits | |
| d1-06.outcome.brandvold.01 (brandvold) | ElevenLabs voice "Jim - Casual Guy Next Door", eleven_v4 | 3 December 2026, 65 credits | |
| d1-06.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 111 credits | |
| d1-06.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 137 credits | |
| d1-06.outcome.brandvold.02 (brandvold) | ElevenLabs voice "Jim - Casual Guy Next Door", eleven_v4 | 3 December 2026, 63 credits | |
| d1-06.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 95 credits | |
| stock.crake.call.ostby (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 18 credits | |
| stock.crake.call.lachance (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 25 credits | |
| stock.crake.call.purcell (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 43 credits | |
| stock.ostby.hold (ostby) | ElevenLabs voice "Porter", eleven_v4 | 3 December 2026, 27 credits | |
| stock.lachance.hold (lachance) | ElevenLabs voice "Elaris - bright, high, clear", eleven_v4 | 3 December 2026, 27 credits | |
| stock.purcell.hold (purcell) | ElevenLabs voice "Courtney - Friendly & Conversational", eleven_v4 | 3 December 2026, 27 credits | |
| d1-05.broken.pettigrew.01 (pettigrew) | ElevenLabs voice "Jacob L. - Calm Therapy & Wellness", eleven_v4 | 3 December 2026, 117 credits | |
| d1-05.broken.natarajan.01 (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 3 December 2026, 118 credits | |
| d1-05.broken.arcand.01 (arcand) | ElevenLabs voice "Ava - Casual Girl Next Door", eleven_v4 | 3 December 2026, 87 credits | |
| d1-05.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 70 credits | |
| d1-05.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 90 credits | |
| d1-05.outcome.arcand.01 (arcand) | ElevenLabs voice "Ava - Casual Girl Next Door", eleven_v4 | 3 December 2026, 53 credits | |
| d1-05.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 101 credits | |
| d1-05.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 128 credits | |
| d1-05.outcome.arcand.02 (arcand) | ElevenLabs voice "Ava - Casual Girl Next Door", eleven_v4 | 3 December 2026, 78 credits | |
| d1-05.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 81 credits | |
| stock.achterberg.call.pettigrew (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 23 credits | |
| stock.achterberg.call.amundsen (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 33 credits | |
| stock.pettigrew.hold (pettigrew) | ElevenLabs voice "Jacob L. - Calm Therapy & Wellness", eleven_v4 | 3 December 2026, 27 credits | |
| stock.amundsen.hold (amundsen) | ElevenLabs voice "Chris - Charming, Down-to-Earth", eleven_v4 | 3 December 2026, 27 credits | |
| stock.arcand.hold (arcand) | ElevenLabs voice "Ava - Casual Girl Next Door", eleven_v4 | 3 December 2026, 27 credits | |
| stock.moss.hold (moss) | ElevenLabs voice "David - Natural, warm and confident", eleven_v4 | 3 December 2026, 27 credits | |
| d1-06.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 223 credits | |
| d1-06.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 120 credits | |
| d1-06.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 79 credits | |
| d1-06.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 145 credits | |
| stock.brandvold.hold (brandvold) | ElevenLabs voice "Jim - Casual Guy Next Door", eleven_v4 | 3 December 2026, 27 credits | |
| stock.tollefson.hold (tollefson) | ElevenLabs voice "Bill - The Friendly American Expert", eleven_v4 | 3 December 2026, 27 credits | |
| d2-01.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 167 credits | |
| d2-01.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 135 credits | |
| d2-01.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 165 credits | |
| d2-01.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 217 credits | |
| d2-01.outcome.lusk.01 (lusk) | ElevenLabs voice "Mark Boulder", eleven_v4 | 3 December 2026, 52 credits | |
| d2-01.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 83 credits | |
| d2-01.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 112 credits | |
| d2-01.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 92 credits | |
| d2-01.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 117 credits | |
| d2-01.outcome.lusk.02 (lusk) | ElevenLabs voice "Mark Boulder", eleven_v4 | 3 December 2026, 54 credits | |
| d2-01.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 85 credits | |
| d2-01.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 107 credits | |
| d2-01.lead.lusk.01 (lusk) | ElevenLabs voice "Mark Boulder", eleven_v4 | 3 December 2026, 120 credits | |
| d2-01.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 107 credits | |
| d2-01.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 65 credits | |
| d2-01.broken.ostby.01 (ostby) | ElevenLabs voice "Porter", eleven_v4 | 3 December 2026, 112 credits | |
| d2-01.broken.kyle.01 (kyle) | ElevenLabs voice "Paul - The American Storyteller", eleven_v4 | 3 December 2026, 112 credits | |
| d2-01.broken.lusk.01 (lusk) | ElevenLabs voice "Mark Boulder", eleven_v4 | 3 December 2026, 109 credits | |
| d2-02.outcome.ostrander.03 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 3 December 2026, 87 credits | |
| d2-02.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 131 credits | |
| d2-02.lead.abernathy.01 (abernathy) | ElevenLabs voice "Jessica - Engaging, textured, grounded", eleven_v4 | 3 December 2026, 125 credits | |
| d2-02.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 103 credits | |
| d2-02.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 70 credits | |
| d2-02.broken.abernathy.01 (abernathy) | ElevenLabs voice "Jessica - Engaging, textured, grounded", eleven_v4 | 3 December 2026, 91 credits | |
| d2-02.broken.rennick.01 (rennick) | ElevenLabs voice "Easton - The Salesman", eleven_v4 | 3 December 2026, 81 credits | |
| d2-02.broken.prentice.01 (prentice) | ElevenLabs voice "Annend - Chipper, Precise & Genuine", eleven_v4 | 3 December 2026, 68 credits | |
| d2-02.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 60 credits | |
| stock.strand.rest.defendant (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 50 credits | |
| stock.strand.call.prentice (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 23 credits | |
| stock.lacasse.hold (lacasse) | ElevenLabs voice "Queen Kat", eleven_v4 | 3 December 2026, 27 credits | |
| stock.prentice.hold (prentice) | ElevenLabs voice "Annend - Chipper, Precise & Genuine", eleven_v4 | 3 December 2026, 27 credits | |
| c1-01.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 169 credits | |
| c1-01.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 117 credits | |
| c1-01.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 131 credits | |
| d2-01.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 60 credits | |
| stock.crake.call.kyle (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 19 credits | |
| stock.kyle.hold (kyle) | ElevenLabs voice "Paul - The American Storyteller", eleven_v4 | 3 December 2026, 27 credits | |
| stock.lusk.hold (lusk) | ElevenLabs voice "Mark Boulder", eleven_v4 | 3 December 2026, 27 credits | |
| stock.halvorsen.hold (halvorsen) | ElevenLabs voice "Brad - Phone Memos", eleven_v4 | 3 December 2026, 27 credits | |
| d2-02.intake.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 3 December 2026, 128 credits | |
| d2-02.intake.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 3 December 2026, 80 credits | |
| d2-02.intake.ostrander.03 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 3 December 2026, 108 credits | |
| d2-02.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 242 credits | |
| d2-02.outcome.abernathy.01 (abernathy) | ElevenLabs voice "Jessica - Engaging, textured, grounded", eleven_v4 | 3 December 2026, 90 credits | |
| d2-02.outcome.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 3 December 2026, 77 credits | |
| d2-02.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 113 credits | |
| d2-02.outcome.abernathy.02 (abernathy) | ElevenLabs voice "Jessica - Engaging, textured, grounded", eleven_v4 | 3 December 2026, 61 credits | |
| d2-02.outcome.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 3 December 2026, 88 credits | |
| d2-02.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 116 credits | |
| d2-02.outcome.abernathy.03 (abernathy) | ElevenLabs voice "Jessica - Engaging, textured, grounded", eleven_v4 | 3 December 2026, 58 credits | |
| c1-01.intake.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 117 credits | |
| c1-01.lead.abbey.01 (abbey) | ElevenLabs voice "Katie - E-Learning & Podcast Host", eleven_v4 | 3 December 2026, 103 credits | |
| c1-01.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 151 credits | |
| c1-01.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 59 credits | |
| c1-01.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 77 credits | |
| c1-01.broken.abbey.01 (abbey) | ElevenLabs voice "Katie - E-Learning & Podcast Host", eleven_v4 | 3 December 2026, 73 credits | |
| c1-01.broken.pruden.01 (pruden) | ElevenLabs voice "Will - Relaxed Optimist", eleven_v4 | 3 December 2026, 86 credits | |
| c1-01.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 48 credits | |
| c1-01.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 136 credits | |
| c1-01.outcome.brisbois.01 (brisbois) | ElevenLabs voice "Clara - Reassuring Care Coordinator", eleven_v4 | 3 December 2026, 79 credits | |
| c1-01.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 115 credits | |
| c1-01.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 54 credits | |
| c1-01.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 101 credits | |
| c1-01.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 140 credits | |
| c1-01.outcome.brisbois.02 (brisbois) | ElevenLabs voice "Clara - Reassuring Care Coordinator", eleven_v4 | 3 December 2026, 29 credits | |
| c1-01.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 98 credits | |
| c1-01.outcome.bergeron.04 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 64 credits | |
| c1-01.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 132 credits | |
| stock.feist.rest.defence (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 48 credits | |
| stock.feist.call.pruden (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 22 credits | |
| stock.brisbois.hold (brisbois) | ElevenLabs voice "Clara - Reassuring Care Coordinator", eleven_v4 | 3 December 2026, 27 credits | |
| stock.abbey.hold (abbey) | ElevenLabs voice "Katie - E-Learning & Podcast Host", eleven_v4 | 3 December 2026, 27 credits | |
| stock.pruden.hold (pruden) | ElevenLabs voice "Will - Relaxed Optimist", eleven_v4 | 3 December 2026, 27 credits | |
| c1-02.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 174 credits | |
| c1-02.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 115 credits | |
| c1-02.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 167 credits | |
| c1-02.lead.oduya.01 (oduya) | ElevenLabs voice "Yammin - Enthusiastic", eleven_v4 | 3 December 2026, 129 credits | |
| c1-02.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 166 credits | |
| c1-02.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 60 credits | |
| c1-02.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 112 credits | |
| c1-02.broken.oduya.01 (oduya) | ElevenLabs voice "Yammin - Enthusiastic", eleven_v4 | 3 December 2026, 80 credits | |
| c1-02.broken.kostiuk.01 (kostiuk) | ElevenLabs voice "Matthew - Middle Age Californian US Man", eleven_v4 | 3 December 2026, 90 credits | |
| c1-02.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 55 credits | |
| c1-02.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 157 credits | |
| c1-02.outcome.oduya.01 (oduya) | ElevenLabs voice "Yammin - Enthusiastic", eleven_v4 | 3 December 2026, 50 credits | |
| c1-02.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 135 credits | |
| c1-02.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 122 credits | |
| c1-02.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 103 credits | |
| c1-02.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 132 credits | |
| c1-02.outcome.oduya.02 (oduya) | ElevenLabs voice "Yammin - Enthusiastic", eleven_v4 | 3 December 2026, 62 credits | |
| c1-04.lead.varnum.01 (varnum) | ElevenLabs voice "Dr. Deb", eleven_v4 | 3 December 2026, 148 credits | |
| c1-04.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 148 credits | |
| c1-04.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 48 credits | |
| c1-04.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 113 credits | |
| c1-04.broken.bellamy.01 (bellamy) | ElevenLabs voice "Nick - Deep but emotive", eleven_v4 | 3 December 2026, 92 credits | |
| c1-04.broken.anjali.01 (anjali) | ElevenLabs voice "Aish", eleven_v4 | 3 December 2026, 84 credits | |
| c1-04.broken.haugen.01 (haugen) | ElevenLabs voice "Mark, a senior American male", eleven_v4 | 3 December 2026, 108 credits | |
| c1-04.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 83 credits | |
| c1-04.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 216 credits | |
| c1-04.outcome.anjali.01 (anjali) | ElevenLabs voice "Aish", eleven_v4 | 3 December 2026, 80 credits | |
| c1-04.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 74 credits | |
| c1-04.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 103 credits | |
| c1-04.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 101 credits | |
| c1-04.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 166 credits | |
| c1-04.outcome.bellamy.01 (bellamy) | ElevenLabs voice "Nick - Deep but emotive", eleven_v4 | 3 December 2026, 67 credits | |
| c1-04.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 118 credits | |
| c1-04.outcome.bergeron.04 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 73 credits | |
| c1-04.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 95 credits | |
| stock.feist.call.haugen (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 23 credits | |
| stock.feist.call.joyce (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 21 credits | |
| c1-02.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 125 credits | |
| c1-02.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 71 credits | |
| c1-02.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 77 credits | |
| stock.haldane.rest.defence (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 48 credits | |
| stock.haldane.call.kostiuk (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 21 credits | |
| stock.haldane.call.dana (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 21 credits | |
| stock.oduya.hold (oduya) | ElevenLabs voice "Yammin - Enthusiastic", eleven_v4 | 3 December 2026, 27 credits | |
| stock.dhaliwal.hold (dhaliwal) | ElevenLabs voice "Blake Harlow - Natural & Confident", eleven_v4 | 3 December 2026, 27 credits | |
| stock.kostiuk.hold (kostiuk) | ElevenLabs voice "Matthew - Middle Age Californian US Man", eleven_v4 | 3 December 2026, 27 credits | |
| stock.dana.hold (dana) | ElevenLabs voice "Tiff's Voice", eleven_v4 | 3 December 2026, 27 credits | |
| c1-03.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 211 credits | |
| c1-03.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 199 credits | |
| c1-03.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 148 credits | |
| c1-03.lead.varga.01 (varga) | ElevenLabs voice "Gramma Sherry", eleven_v4 | 3 December 2026, 108 credits | |
| c1-03.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 136 credits | |
| c1-03.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 91 credits | |
| c1-03.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 116 credits | |
| c1-03.broken.sandvik.01 (sandvik) | ElevenLabs voice "Brian Mono V2", eleven_v4 | 3 December 2026, 131 credits | |
| c1-03.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 64 credits | |
| c1-03.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 165 credits | |
| c1-03.outcome.varga.01 (varga) | ElevenLabs voice "Gramma Sherry", eleven_v4 | 3 December 2026, 71 credits | |
| c1-03.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 110 credits | |
| c1-03.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 95 credits | |
| c1-03.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 119 credits | |
| c1-03.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 173 credits | |
| c1-03.outcome.varga.02 (varga) | ElevenLabs voice "Gramma Sherry", eleven_v4 | 3 December 2026, 71 credits | |
| c1-03.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 122 credits | |
| c1-03.outcome.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 88 credits | |
| c1-03.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 90 credits | |
| stock.marr.rest.defence (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 48 credits | |
| stock.marr.call.sandvik (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 22 credits | |
| stock.marr.call.lund (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 18 credits | |
| stock.varga.hold (varga) | ElevenLabs voice "Gramma Sherry", eleven_v4 | 3 December 2026, 27 credits | |
| stock.sutter.hold (sutter) | ElevenLabs voice "Leslie - Confident & Friendly", eleven_v4 | 3 December 2026, 27 credits | |
| stock.pelchat.hold (pelchat) | ElevenLabs voice "Amy Ann - conversational, calm, steady", eleven_v4 | 3 December 2026, 27 credits | |
| stock.sandvik.hold (sandvik) | ElevenLabs voice "Brian Mono V2", eleven_v4 | 3 December 2026, 27 credits | |
| stock.lund.hold (lund) | ElevenLabs voice "Vicki M Rodriguez", eleven_v4 | 3 December 2026, 27 credits | |
| c1-04.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 219 credits | |
| c1-04.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 115 credits | |
| c1-04.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 195 credits | |
| c1-05.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 107 credits | |
| c1-05.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 157 credits | |
| c1-05.outcome.fenn.02 (fenn) | ElevenLabs voice "Faye - Warm, Confident & Comforting", eleven_v4 | 3 December 2026, 57 credits | |
| c1-05.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 136 credits | |
| c1-05.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 88 credits | |
| c1-05.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 112 credits | |
| stock.haldane.call.strom (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 20 credits | |
| stock.fenn.hold (fenn) | ElevenLabs voice "Faye - Warm, Confident & Comforting", eleven_v4 | 3 December 2026, 27 credits | |
| stock.pankratz.hold (pankratz) | ElevenLabs voice "Heather", eleven_v4 | 3 December 2026, 27 credits | |
| stock.lindell.hold (lindell) | ElevenLabs voice "Sean - Warm & Friendly", eleven_v4 | 3 December 2026, 27 credits | |
| stock.strom.hold (strom) | ElevenLabs voice "Christine - Calm and Friendly", eleven_v4 | 3 December 2026, 27 credits | |
| c1-06.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 252 credits | |
| c1-06.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 162 credits | |
| c1-06.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 146 credits | |
| c1-06.lead.wierzba.01 (wierzba) | ElevenLabs voice "Jerry - Calm & Friendly", eleven_v4 | 3 December 2026, 98 credits | |
| c1-06.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 139 credits | |
| c1-06.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 81 credits | |
| c1-06.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 125 credits | |
| c1-06.broken.wierzba.01 (wierzba) | ElevenLabs voice "Jerry - Calm & Friendly", eleven_v4 | 3 December 2026, 92 credits | |
| c1-06.broken.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 82 credits | |
| stock.bellamy.hold (bellamy) | ElevenLabs voice "Nick - Deep but emotive", eleven_v4 | 3 December 2026, 27 credits | |
| stock.anjali.hold (anjali) | ElevenLabs voice "Aish", eleven_v4 | 3 December 2026, 27 credits | |
| stock.varnum.hold (varnum) | ElevenLabs voice "Dr. Deb", eleven_v4 | 3 December 2026, 27 credits | |
| stock.haugen.hold (haugen) | ElevenLabs voice "Mark, a senior American male", eleven_v4 | 3 December 2026, 27 credits | |
| stock.joyce.hold (joyce) | ElevenLabs voice "Julie I", eleven_v4 | 3 December 2026, 27 credits | |
| c1-05.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 239 credits | |
| c1-05.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 120 credits | |
| c1-05.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 165 credits | |
| c1-05.lead.fenn.01 (fenn) | ElevenLabs voice "Faye - Warm, Confident & Comforting", eleven_v4 | 3 December 2026, 130 credits | |
| c1-05.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 151 credits | |
| c1-05.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 58 credits | |
| c1-05.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 107 credits | |
| c1-05.broken.fenn.01 (fenn) | ElevenLabs voice "Faye - Warm, Confident & Comforting", eleven_v4 | 3 December 2026, 77 credits | |
| c1-05.broken.lindell.01 (lindell) | ElevenLabs voice "Sean - Warm & Friendly", eleven_v4 | 3 December 2026, 110 credits | |
| c1-05.broken.strom.01 (strom) | ElevenLabs voice "Christine - Calm and Friendly", eleven_v4 | 3 December 2026, 98 credits | |
| c1-05.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 85 credits | |
| c1-05.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 142 credits | |
| c1-05.outcome.fenn.01 (fenn) | ElevenLabs voice "Faye - Warm, Confident & Comforting", eleven_v4 | 3 December 2026, 79 credits | |
| c1-05.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 103 credits | |
| c1-05.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 66 credits | |
| c1-06.broken.gauthier.01 (gauthier) | ElevenLabs voice "Echo Nicole - Quirky & Upbeat", eleven_v4 | 3 December 2026, 107 credits | |
| c1-06.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 117 credits | |
| c1-06.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 156 credits | |
| c1-06.outcome.wierzba.01 (wierzba) | ElevenLabs voice "Jerry - Calm & Friendly", eleven_v4 | 3 December 2026, 103 credits | |
| c1-06.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 114 credits | |
| c1-06.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 110 credits | |
| c1-06.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 99 credits | |
| c1-06.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 108 credits | |
| c1-06.outcome.wierzba.02 (wierzba) | ElevenLabs voice "Jerry - Calm & Friendly", eleven_v4 | 3 December 2026, 47 credits | |
| c1-06.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 133 credits | |
| c1-06.outcome.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 61 credits | |
| c1-06.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 122 credits | |
| stock.marr.call.gauthier (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 3 December 2026, 22 credits | |
| stock.wierzba.hold (wierzba) | ElevenLabs voice "Jerry - Calm & Friendly", eleven_v4 | 3 December 2026, 27 credits | |
| stock.brightwater.hold (brightwater) | ElevenLabs voice "Lyra", eleven_v4 | 3 December 2026, 27 credits | |
| stock.ramsaran.hold (ramsaran) | ElevenLabs voice "Mia - Confident, Sharp, Friendly", eleven_v4 | 3 December 2026, 27 credits | |
| stock.gauthier.hold (gauthier) | ElevenLabs voice "Echo Nicole - Quirky & Upbeat", eleven_v4 | 3 December 2026, 27 credits | |
| c2-01.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 127 credits | |
| c2-01.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 30 credits | |
| c2-01.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 207 credits | |
| c2-01.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 131 credits | |
| c2-01.outcome.tymchuk.01 (tymchuk) | ElevenLabs voice "John Jay - Mature Midwest American Male", eleven_v4 | 3 December 2026, 98 credits | |
| c2-01.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 87 credits | |
| c2-01.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 88 credits | |
| c2-01.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 128 credits | |
| c2-01.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 115 credits | |
| c2-01.outcome.tymchuk.02 (tymchuk) | ElevenLabs voice "John Jay - Mature Midwest American Male", eleven_v4 | 3 December 2026, 52 credits | |
| c2-01.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 118 credits | |
| c2-01.outcome.bergeron.04 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 50 credits | |
| c2-01.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 126 credits | |
| c2-01.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 116 credits | |
| c2-01.lead.tymchuk.01 (tymchuk) | ElevenLabs voice "John Jay - Mature Midwest American Male", eleven_v4 | 3 December 2026, 122 credits | |
| c2-01.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 103 credits | |
| c2-01.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 82 credits | |
| c2-01.broken.tymchuk.01 (tymchuk) | ElevenLabs voice "John Jay - Mature Midwest American Male", eleven_v4 | 3 December 2026, 68 credits | |
| c2-01.broken.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 3 December 2026, 102 credits | |
| c2-01.broken.mailloux.01 (mailloux) | ElevenLabs voice "Julie - Calm Precision", eleven_v4 | 3 December 2026, 105 credits | |
| c2-01.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 59 credits | |
| stock.feist.call.mailloux (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 3 December 2026, 24 credits | |
| stock.tymchuk.hold (tymchuk) | ElevenLabs voice "John Jay - Mature Midwest American Male", eleven_v4 | 3 December 2026, 27 credits | |
| stock.oyelaran.hold (oyelaran) | ElevenLabs voice "Ernie - Mature, Calm, Reassuring, Deep", eleven_v4 | 3 December 2026, 27 credits | |
| stock.mailloux.hold (mailloux) | ElevenLabs voice "Julie - Calm Precision", eleven_v4 | 3 December 2026, 27 credits | |
| c2-02.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 140 credits | |
| c2-02.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 107 credits | |
| c2-02.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 139 credits | |
| c2-02.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 125 credits | |
| c2-02.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 76 credits | |
| c2-02.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 116 credits | |
| c2-02.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 119 credits | |
| c2-02.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 87 credits | |
| c2-02.outcome.ashby.01 (ashby) | ElevenLabs voice "Dr Jackie Demko", eleven_v4 | 3 December 2026, 91 credits | |
| c2-02.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 71 credits | |
| c2-02.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 56 credits | |
| c2-02.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 74 credits | |
| c2-02.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 149 credits | |
| c2-02.lead.amundsen.01 (amundsen) | ElevenLabs voice "Chris - Charming, Down-to-Earth", eleven_v4 | 3 December 2026, 129 credits | |
| c2-02.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 103 credits | |
| c2-02.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 88 credits | |
| c2-02.broken.natarajan.01 (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 3 December 2026, 73 credits | |
| c2-02.broken.amundsen.01 (amundsen) | ElevenLabs voice "Chris - Charming, Down-to-Earth", eleven_v4 | 3 December 2026, 93 credits | |
| c2-02.broken.ashby.01 (ashby) | ElevenLabs voice "Dr Jackie Demko", eleven_v4 | 3 December 2026, 103 credits | |
| c2-02.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 70 credits | |
| stock.haldane.call.ashby (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 3 December 2026, 27 credits | |
| stock.tolland.hold (tolland) | ElevenLabs voice "Renez", eleven_v4 | 3 December 2026, 27 credits | |
| stock.okonjo.hold (okonjo) | ElevenLabs voice "Robert - Natural Texas Conversational", eleven_v4 | 3 December 2026, 27 credits | |
| stock.ashby.hold (ashby) | ElevenLabs voice "Dr Jackie Demko", eleven_v4 | 3 December 2026, 27 credits | |
| stock.achterberg.call.ostlund (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 21 credits | |
| stock.ostlund.hold (ostlund) | ElevenLabs voice "Todd's Voice", eleven_v4 | 3 December 2026, 27 credits | |
| stock.teske.hold (teske) | ElevenLabs voice "Jessica - Playful, Bright, Warm", eleven_v4 | 3 December 2026, 27 credits | |
| stock.mwangi.hold (mwangi) | ElevenLabs voice "Kofi Safo", eleven_v4 | 3 December 2026, 27 credits | |
| stock.pelly.hold (pelly) | ElevenLabs voice "Carol - Relatable, Real, Cool, Senior", eleven_v4 | 3 December 2026, 27 credits | |
| d2-04.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 57 credits | |
| d2-04.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 177 credits | |
| d2-04.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 189 credits | |
| d2-04.outcome.bly.01 (bly) | ElevenLabs voice "sain voice", eleven_v4 | 3 December 2026, 73 credits | |
| d2-04.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 56 credits | |
| d2-04.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 105 credits | |
| d2-04.outcome.bly.02 (bly) | ElevenLabs voice "sain voice", eleven_v4 | 3 December 2026, 76 credits | |
| d2-04.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 86 credits | |
| d2-04.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 136 credits | |
| d2-04.outcome.bly.03 (bly) | ElevenLabs voice "sain voice", eleven_v4 | 3 December 2026, 39 credits | |
| d2-04.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 144 credits | |
| d2-05.outcome.pahl.03 (pahl) | ElevenLabs voice "Christopher", eleven_v4 | 3 December 2026, 49 credits | |
| d2-05.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 85 credits | |
| d2-05.lead.pahl.01 (pahl) | ElevenLabs voice "Christopher", eleven_v4 | 3 December 2026, 172 credits | |
| d2-05.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 116 credits | |
| d2-05.broken.desrosiers.01 (desrosiers) | ElevenLabs voice "Deemah – Warm & Conversational", eleven_v4 | 3 December 2026, 74 credits | |
| d2-05.broken.pahl.01 (pahl) | ElevenLabs voice "Christopher", eleven_v4 | 3 December 2026, 93 credits | |
| d2-05.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 24 credits | |
| stock.crake.call.ferreira (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 33 credits | |
| stock.ferreira.hold (ferreira) | ElevenLabs voice "Aaron", eleven_v4 | 3 December 2026, 27 credits | |
| stock.pahl.hold (pahl) | ElevenLabs voice "Christopher", eleven_v4 | 3 December 2026, 27 credits | |
| d2-03.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 130 credits | |
| d2-03.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 167 credits | |
| d2-03.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 115 credits | |
| d2-03.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 112 credits | |
| d2-04.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 56 credits | |
| d2-04.broken.bly.01 (bly) | ElevenLabs voice "sain voice", eleven_v4 | 3 December 2026, 99 credits | |
| d2-04.broken.voss.01 (voss) | ElevenLabs voice "Callum - Husky Trickster", eleven_v4 | 3 December 2026, 106 credits | |
| d2-04.broken.ostapchuk.01 (ostapchuk) | ElevenLabs voice "Ava - Clear Warm Educator", eleven_v4 | 3 December 2026, 71 credits | |
| stock.strand.call.voss (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 21 credits | |
| stock.strand.call.ostapchuk (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 24 credits | |
| stock.beaulieu.hold (beaulieu) | ElevenLabs voice "Leslie - Believable Explainer & Podcast", eleven_v4 | 3 December 2026, 27 credits | |
| stock.rourke.hold (rourke) | ElevenLabs voice "Maven – True Crime & Mystery Narrator", eleven_v4 | 3 December 2026, 27 credits | |
| d2-05.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 101 credits | |
| d2-05.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 191 credits | |
| d2-05.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 138 credits | |
| d2-05.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 197 credits | |
| d2-05.outcome.pahl.01 (pahl) | ElevenLabs voice "Christopher", eleven_v4 | 3 December 2026, 95 credits | |
| d2-05.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 68 credits | |
| d2-05.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 124 credits | |
| d2-05.outcome.pahl.02 (pahl) | ElevenLabs voice "Christopher", eleven_v4 | 3 December 2026, 73 credits | |
| d2-05.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 97 credits | |
| d2-03.outcome.mwangi.01 (mwangi) | ElevenLabs voice "Kofi Safo", eleven_v4 | 3 December 2026, 78 credits | |
| d2-03.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 177 credits | |
| d2-03.outcome.mwangi.02 (mwangi) | ElevenLabs voice "Kofi Safo", eleven_v4 | 3 December 2026, 58 credits | |
| d2-03.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 108 credits | |
| d2-03.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 82 credits | |
| d2-03.outcome.mwangi.03 (mwangi) | ElevenLabs voice "Kofi Safo", eleven_v4 | 3 December 2026, 79 credits | |
| d2-03.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 110 credits | |
| d2-03.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 90 credits | |
| d2-03.lead.mwangi.01 (mwangi) | ElevenLabs voice "Kofi Safo", eleven_v4 | 3 December 2026, 111 credits | |
| d2-03.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 100 credits | |
| d2-03.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 3 December 2026, 101 credits | |
| d2-03.broken.ostlund.01 (ostlund) | ElevenLabs voice "Todd's Voice", eleven_v4 | 3 December 2026, 89 credits | |
| d2-03.broken.natarajan.01 (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 3 December 2026, 97 credits | |
| d2-03.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 44 credits | |
| stock.achterberg.call.teske (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 3 December 2026, 21 credits | |
| d2-04.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 136 credits | |
| d2-04.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 3 December 2026, 107 credits | |
| d2-04.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 3 December 2026, 31 credits | |
| stock.ostapchuk.hold (ostapchuk) | ElevenLabs voice "Ava - Clear Warm Educator", eleven_v4 | 3 December 2026, 27 credits | |
| d2-05.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 97 credits | |
| d2-05.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 98 credits | |
| d2-05.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 3 December 2026, 58 credits | |
| stock.crake.call.desrosiers (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 3 December 2026, 30 credits | |
| stock.desrosiers.hold (desrosiers) | ElevenLabs voice "Deemah – Warm & Conversational", eleven_v4 | 3 December 2026, 27 credits | |
| d2-03.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 84 credits | |
| d2-03.broken.teske.01 (teske) | ElevenLabs voice "Jessica - Playful, Bright, Warm", eleven_v4 | 3 December 2026, 99 credits | |
| d2-04.lead.bly.01 (bly) | ElevenLabs voice "sain voice", eleven_v4 | 3 December 2026, 103 credits | |
| stock.rostami.hold (rostami) | ElevenLabs voice "Dr. Eddyee Siingh - Warm and Mature", eleven_v4 | 3 December 2026, 27 credits | |
| d2-04.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 3 December 2026, 83 credits | |
| d2-06.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 3 December 2026, 116 credits | |
| d2-06.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 3 December 2026, 162 credits | |
| d2-06.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 3 December 2026, 108 credits | |
| d2-07.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 3 December 2026, 90 credits | |
| d2-07.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 3 December 2026, 124 credits | |
| d2-07.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 3 December 2026, 173 credits | |

## Code

| Library | Licence |
| --- | --- |
| three.js | MIT |
| meshoptimizer decoder (in three.js, used for the 3D files) | MIT |
| Basis Universal transcoder (`public/basis/`, copied from three.js) | Apache 2.0 |
| sfc32 and cyrb128 (in `game/rules/rng.ts`) | Public domain |
