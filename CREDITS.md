# Credits

Every outside asset in On the Record, logged the day it was added:
name, author, link, licence, and what was changed. The in-game credits are
generated from this file. Allowed licences: CC0 first, CC BY with credit.
Nothing non-commercial, no-derivatives or share-alike.

## Fonts

| Asset | Author | Link | Licence | Changes |
| --- | --- | --- | --- | --- |
| Space Grotesk | Florian Karsten | https://github.com/floriankarsten/space-grotesk | SIL Open Font License 1.1 (`public/fonts/OFL.txt`) | Latin and Latin Extended subsets as WOFF2, copied from the Longlight studio site |
| Source Serif 4 | Frank Grießhammer, Adobe | https://github.com/adobe-fonts/source-serif | SIL Open Font License 1.1 (`public/fonts/OFL-source-serif-4.txt`) | Variable weight, Latin and Latin Extended subsets as WOFF2, from the Fontsource package `@fontsource-variable/source-serif-4` 5.3.2 |
| Public Sans | USWDS (General Services Administration) | https://github.com/uswds/public-sans | SIL Open Font License 1.1 (`public/fonts/OFL-public-sans.txt`) | Variable weight, Latin and Latin Extended subsets (and Latin italic) as WOFF2, from the Fontsource package `@fontsource-variable/public-sans` 5.3.1 |
| Caveat | The Caveat Project Authors | https://github.com/googlefonts/caveat | SIL Open Font License 1.1 (`public/fonts/OFL-caveat.txt`) | Weight 600, Latin subset as WOFF2, from the Fontsource package `@fontsource/caveat` 5.3.1; the handwriting on the case board |

## Studio

| Asset | Author | Licence | Notes |
| --- | --- | --- | --- |
| Longlight Interactive logo (`public/brand/`) | Longlight Interactive | All rights reserved | Official press-kit files, unchanged |
| On the Record app icon (`public/icons/`, `public/favicon.svg`) | Longlight Interactive | All rights reserved | The arms of Northmark, drawn in code (`art/icon/make.py`) |
| Case board photos (`public/board/`) | Longlight Interactive | All rights reserved | Places modelled in code (`art/office/board_photos.py`, `board_photos_stage2.py`), and portraits of the game's own 3D cast (`tools/board-portraits.cjs`; the bodies are credited under 3D) |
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
| Police_Male_01 (facial version), used for Cst. Jordan Reyes | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped; sleeve flag and badge covered with Carrow Police patches drawn for the game |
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
| Bootcut Jeans (`jeans`), community clothes item 807 | vitalemarco | https://www.makehumancommunity.org (asset repository, node 807) | CC0 | Fitted to each person by MPFB; recoloured per character in the game; textures shrunk to 1k WebP |
| Cargo Pants (`cargo_pants`), community clothes item 2798 | Cortu | https://www.makehumancommunity.org (asset repository, node 2798) | CC0 | Fitted to each person by MPFB; recoloured per character in the game; textures shrunk to 1k WebP |
| Long Full Skirt (`skirt_long`), community clothes item 1727 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1727) | CC0 | Fitted to each person by MPFB; recoloured per character in the game; textures shrunk to 1k WebP |
| Tiered Skirt (`skirt_tiered`), community clothes item 1641 | MargaretToigo | https://www.makehumancommunity.org (asset repository, node 1641) | CC0 | Fitted to each person by MPFB; recoloured per character in the game; textures shrunk to 1k WebP |
| Male Crude Labcoat (`labcoat_m`), community clothes item 1412 | Elvaerwyn | https://www.makehumancommunity.org (asset repository, node 1412) | CC0 | Fitted to each person by MPFB and worn over the top and trousers; textures shrunk to 1k WebP |
| Crude lab coat open (female) (`labcoat_f`), community clothes item 157 | Joel Palmius | https://www.makehumancommunity.org (asset repository, node 157) | CC0 | Fitted to each person by MPFB and worn over the top and trousers; textures shrunk to 1k WebP |
| Working_suit (`overalls`), community clothes item 593 | Marco_105 | https://www.makehumancommunity.org (asset repository, node 593) | CC0 | Fitted to each person by MPFB and worn over the top; its material's normal map is named differently from the upload, so the uploaded one is used under the expected name; textures shrunk to 1k WebP |
| Beard (`beard`), community clothes item 3658 | WojackOWL | https://www.makehumancommunity.org (asset repository, node 3658) | CC BY (credit: WojackOWL) | Fitted by MPFB and refitted to each face's shapes; recoloured in the game to the player's beard colour; strands thickened so they hold up at a distance; a matching beard shadow painted on the skin under it; textures shrunk to 512 px WebP |
| Goatee (`goatee`), community clothes item 3656 | WojackOWL | https://www.makehumancommunity.org (asset repository, node 3656) | CC BY (credit: WojackOWL) | Same changes as the beard above |
| Low Taper Fade (`fade`), community hair item 3662 | WojackOWL | https://www.makehumancommunity.org (asset repository, node 3662) | CC BY (credit: WojackOWL) | Fitted by MPFB, recoloured in the game to the player's hair colour, textures shrunk to 512 px WebP |
| Afro Hair - Ponytail (`afro_ponytail`), community hair item 3639 | WojackOWL | https://www.makehumancommunity.org (asset repository, node 3639) | CC BY (credit: WojackOWL) | Fitted by MPFB (worn as long braids), recoloured in the game to the player's hair colour, textures shrunk to 512 px WebP |
| Optical Glasses (`glasses`), community clothes item 928 | kwnet_at | https://www.makehumancommunity.org (asset repository, node 928) | CC0 | Fitted by MPFB; lenses and frame drawn with a cut-out material; texture shrunk to 512 px WebP |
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

## Sound and music

Generated with ElevenLabs on Kelbo's account on 4 December 2026 (player
experience suggestion 2; Kelbo chose ElevenLabs for all of it, with a cap of
63,000 credits; 24,779 were used). The cue sheet with every prompt is
`art/sound/cues.json`; `art/sound/prep.mjs` picked and levelled the takes.
The audio lives in `Jxstrr0/longlight-assets` under
`files/ontherecord/sound/`, served from
`https://assets.longlight.games/ontherecord/sound/<cue>.mp3`.

| Asset | Author | Licence | Notes |
| --- | --- | --- | --- |
| Room tones and weather (10 loops) | ElevenLabs Sound Effects v3, generated for Longlight Interactive | ElevenLabs terms, paid plan (commercial use) | Made seamless and levelled to -30 LUFS |
| Sound effects (25: gavel, doors, stamp, jury, rulings, applause and more) | ElevenLabs Sound Effects v3, generated for Longlight Interactive | ElevenLabs terms, paid plan (commercial use) | Trimmed, levelled to -20 LUFS, mono |
| Music (19 pieces: the theme, four stage themes, three trial beds, stings, three endings, credits, the bench) | ElevenLabs Music v2.5, generated for Longlight Interactive | ElevenLabs terms, paid plan (indie games allowed) | Instrumental; levelled to -18 LUFS with a 2 s fade out |
| Courtroom crowd (10 reactions and 2 gallery loops: hush, stir, whispers, gasp, sob, outburst, filing out, verdict relief, shock and split) | ElevenLabs Sound Effects v3, generated for Longlight Interactive, 4 December 2026 (career, bench and office extras; Kelbo's cap 45,000 credits) | ElevenLabs terms, paid plan (commercial use) | Shots levelled to -20 LUFS mono, loops seamless at -30 LUFS |
| Office talk (3 loops: voices through the wall, behind glass, staff in the next room) | ElevenLabs Sound Effects v3, generated for Longlight Interactive, 4 December 2026 (same extras) | ElevenLabs terms, paid plan (commercial use) | Seamless, levelled to -30 LUFS |

## Voice

Generated with ElevenLabs on Kelbo's account, one line at a time after his
yes (docs/HANDOFF.md section 9). From 3 December 2026 the "key moments"
plan (`game/voice/plan.ts`) was recorded in batches on Kelbo's go-ahead to
spend that month's credits. Library lines have three takes (`.t2`, `.t3`).
The audio lives outside this repo, in `Jxstrr0/longlight-assets` under `files/ontherecord/voice/`, served from
`https://assets.longlight.games/ontherecord/voice/<line ID>.mp3` (a line
recorded again is `<line ID>.r2.mp3`). Only the word timings are here, in
`public/voice/timings.json`.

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
| c2-03.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 134 credits | |
| c2-03.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 175 credits | |
| c2-03.outcome.quintero.01 (quintero) | ElevenLabs voice "Yan- Enthusiastic mom", eleven_v4 | 4 December 2026, 90 credits | |
| c2-03.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 174 credits | |
| c2-03.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 167 credits | |
| c2-03.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 129 credits | |
| c2-03.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 104 credits | |
| c2-03.outcome.quintero.02 (quintero) | ElevenLabs voice "Yan- Enthusiastic mom", eleven_v4 | 4 December 2026, 65 credits | |
| c2-03.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 97 credits | |
| c2-03.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 79 credits | |
| c2-03.outcome.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 70 credits | |
| c2-03.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 146 credits | |
| c2-03.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 93 credits | |
| c2-03.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 148 credits | |
| c2-03.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 141 credits | |
| c2-03.lead.quintero.01 (quintero) | ElevenLabs voice "Yan- Enthusiastic mom", eleven_v4 | 4 December 2026, 137 credits | |
| c2-03.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 109 credits | |
| c2-03.broken.quintero.01 (quintero) | ElevenLabs voice "Yan- Enthusiastic mom", eleven_v4 | 4 December 2026, 79 credits | |
| c2-03.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 60 credits | |
| c2-03.broken.ormsby.01 (ormsby) | ElevenLabs voice "Biz Professor H.", eleven_v4 | 4 December 2026, 140 credits | |
| c2-04.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 143 credits | |
| c2-04.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 146 credits | |
| c2-04.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 89 credits | |
| c2-04.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 69 credits | |
| c2-04.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 181 credits | |
| c2-04.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 140 credits | |
| stock.quintero.hold (quintero) | ElevenLabs voice "Yan- Enthusiastic mom", eleven_v4 | 4 December 2026, 28 credits | |
| stock.ormsby.hold (ormsby) | ElevenLabs voice "Biz Professor H.", eleven_v4 | 4 December 2026, 28 credits | |
| c2-04.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 162 credits | |
| c2-04.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 88 credits | |
| c2-04.outcome.bergeron.04 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 26 credits | |
| c2-08.outcome.bergeron.04 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026 | |
| sc2-01.outcome.bergeron.07 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026 | |
| c2-04.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 181 credits | |
| stock.fyfe.hold (fyfe) | ElevenLabs voice "Roger - Laid-Back, Casual, Resonant", eleven_v4 | 4 December 2026, 28 credits | |
| stock.marr.call.ormsby (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 22 credits | |
| c2-04.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 130 credits | |
| c2-04.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 89 credits | |
| c2-04.outcome.solberg.01 (solberg) | ElevenLabs voice "Julie Schneck", eleven_v4 | 4 December 2026, 108 credits | |
| c2-04.outcome.solberg.02 (solberg) | ElevenLabs voice "Julie Schneck", eleven_v4 | 4 December 2026, 82 credits | |
| c2-04.outcome.solberg.03 (solberg) | ElevenLabs voice "Julie Schneck", eleven_v4 | 4 December 2026, 80 credits | |
| c2-04.lead.solberg.01 (solberg) | ElevenLabs voice "Julie Schneck", eleven_v4 | 4 December 2026, 129 credits | |
| c2-04.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 83 credits | |
| c2-04.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 66 credits | |
| c2-04.broken.solberg.01 (solberg) | ElevenLabs voice "Julie Schneck", eleven_v4 | 4 December 2026, 117 credits | |
| stock.solberg.hold (solberg) | ElevenLabs voice "Julie Schneck", eleven_v4 | 4 December 2026, 28 credits | |
| c2-04.broken.fisk.01 (fisk) | ElevenLabs voice "Josh Aka: Ocheck", eleven_v4 | 4 December 2026, 106 credits | |
| stock.feist.call.kucher (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 23 credits | |
| stock.fisk.hold (fisk) | ElevenLabs voice "Josh Aka: Ocheck", eleven_v4 | 4 December 2026, 28 credits | |
| c2-05.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 182 credits | |
| c2-05.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 207 credits | |
| stock.kucher.hold (kucher) | ElevenLabs voice "COLE", eleven_v4 | 4 December 2026, 28 credits | |
| c2-05.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 140 credits | |
| c2-05.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 126 credits | |
| c2-05.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 166 credits | |
| c2-04.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 77 credits | |
| stock.feist.call.fisk (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 21 credits | |
| stock.whitfield.hold (whitfield) | ElevenLabs voice "William - Calm & Clear", eleven_v4 | 4 December 2026, 28 credits | |
| c2-05.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 149 credits | |
| c2-05.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 105 credits | |
| c2-05.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 89 credits | |
| c2-05.outcome.holloway.01 (holloway) | ElevenLabs voice "Joseph Ortman - Deep and Raspy", eleven_v4 | 4 December 2026, 90 credits | |
| c2-05.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 197 credits | |
| c2-05.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 109 credits | |
| c2-05.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 92 credits | |
| c2-05.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 62 credits | |
| stock.ruthven.hold (ruthven) | ElevenLabs voice "Jim - Calm & Friendly", eleven_v4 | 4 December 2026, 28 credits | |
| c2-05.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 89 credits | |
| c2-05.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 103 credits | |
| c2-05.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 82 credits | |
| stock.haldane.call.holloway (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 25 credits | |
| c2-05.broken.holloway.01 (holloway) | ElevenLabs voice "Joseph Ortman - Deep and Raspy", eleven_v4 | 4 December 2026, 122 credits | |
| c2-05.broken.sorensen.01 (sorensen) | ElevenLabs voice "Elise Hart - Warm, Clear & Engaging", eleven_v4 | 4 December 2026, 92 credits | |
| stock.sorensen.hold (sorensen) | ElevenLabs voice "Elise Hart - Warm, Clear & Engaging", eleven_v4 | 4 December 2026, 28 credits | |
| stock.haldane.call.pruneau (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 21 credits | |
| c2-05.lead.sorensen.01 (sorensen) | ElevenLabs voice "Elise Hart - Warm, Clear & Engaging", eleven_v4 | 4 December 2026, 200 credits | |
| stock.kaminski.hold (kaminski) | ElevenLabs voice "Frank Sullivan - Warm & Authentic", eleven_v4 | 4 December 2026, 28 credits | |
| stock.thakkar.hold (thakkar) | ElevenLabs voice "Ananya - Calm, Professional Recovery", eleven_v4 | 4 December 2026, 28 credits | |
| c2-06.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 184 credits | |
| c2-06.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 194 credits | |
| stock.holloway.hold (holloway) | ElevenLabs voice "Joseph Ortman - Deep and Raspy", eleven_v4 | 4 December 2026, 28 credits | |
| stock.pruneau.hold (pruneau) | ElevenLabs voice "The Doc", eleven_v4 | 4 December 2026, 28 credits | |
| c2-06.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 100 credits | |
| c2-06.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 112 credits | |
| c2-06.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 168 credits | |
| c2-06.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 107 credits | |
| c2-06.lead.dunmore.01 (dunmore) | ElevenLabs voice "Everley Rhodes – VO PRO, 20+ YEARS", eleven_v4 | 4 December 2026, 161 credits | |
| c2-06.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 62 credits | |
| c2-06.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 161 credits | |
| c2-06.outcome.brennan.01 (brennan) | ElevenLabs voice "Henry - Dark and Grizzly", eleven_v4 | 4 December 2026, 61 credits | |
| c2-06.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 124 credits | |
| c2-06.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 148 credits | |
| c2-06.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 165 credits | |
| c2-06.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 95 credits | |
| c2-06.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 74 credits | |
| c2-06.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 82 credits | |
| c2-06.broken.brennan.01 (brennan) | ElevenLabs voice "Henry - Dark and Grizzly", eleven_v4 | 4 December 2026, 126 credits | |
| c2-06.outcome.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 26 credits | |
| c2-10.outcome.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026 | |
| sc1-02.outcome.okafor.07 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026 | |
| sc2-02.outcome.okafor.08 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026 | |
| stock.marr.call.peake (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 22 credits | |
| stock.haverstock.hold (haverstock) | ElevenLabs voice "Todd - Serious", eleven_v4 | 4 December 2026, 28 credits | |
| stock.dunmore.hold (dunmore) | ElevenLabs voice "Everley Rhodes – VO PRO, 20+ YEARS", eleven_v4 | 4 December 2026, 28 credits | |
| stock.marr.call.brennan (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 22 credits | |
| stock.ostergaard.hold (ostergaard) | ElevenLabs voice "Matthew Schmitz - Old Outlaw Cowboy", eleven_v4 | 4 December 2026, 28 credits | |
| c2-07.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 122 credits | |
| stock.brennan.hold (brennan) | ElevenLabs voice "Henry - Dark and Grizzly", eleven_v4 | 4 December 2026, 28 credits | |
| c2-07.outcome.okoro.01 (okoro) | ElevenLabs voice "Chris", eleven_v4 | 4 December 2026, 69 credits | |
| c2-07.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 26 credits | |
| c2-09.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026 | |
| sc1-01.outcome.lisle.07 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026 | |
| c2-07.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 97 credits | |
| c2-07.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 161 credits | |
| c2-07.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 154 credits | |
| c2-07.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 153 credits | |
| c2-07.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 105 credits | |
| stock.peake.hold (peake) | ElevenLabs voice "Tom T – Deep, Calm Explainer, Grounded", eleven_v4 | 4 December 2026, 28 credits | |
| c2-07.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 202 credits | |
| c2-07.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 225 credits | |
| c2-07.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 179 credits | |
| c2-07.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 161 credits | |
| c2-07.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 127 credits | |
| c2-07.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 71 credits | |
| c2-07.broken.morrow.01 (morrow) | ElevenLabs voice "Lucia - Raspy & Natural", eleven_v4 | 4 December 2026, 63 credits | |
| c2-07.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 184 credits | |
| c2-07.lead.hask.01 (hask) | ElevenLabs voice "Henry - Conversational, authoritative.", eleven_v4 | 4 December 2026, 144 credits | |
| c2-07.broken.lauzon.01 (lauzon) | ElevenLabs voice "Jack - Calm and Friendly Young Male", eleven_v4 | 4 December 2026, 101 credits | |
| stock.haldane.call.quill (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 21 credits | |
| stock.morrow.hold (morrow) | ElevenLabs voice "Lucia - Raspy & Natural", eleven_v4 | 4 December 2026, 28 credits | |
| c2-07.broken.okoro.01 (okoro) | ElevenLabs voice "Chris", eleven_v4 | 4 December 2026, 88 credits | |
| c2-07.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 70 credits | |
| stock.lauzon.hold (lauzon) | ElevenLabs voice "Jack - Calm and Friendly Young Male", eleven_v4 | 4 December 2026, 28 credits | |
| stock.okoro.hold (okoro) | ElevenLabs voice "Chris", eleven_v4 | 4 December 2026, 28 credits | |
| stock.haldane.call.okoro (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 21 credits | |
| stock.quill.hold (quill) | ElevenLabs voice "Therese", eleven_v4 | 4 December 2026, 28 credits | |
| c2-08.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 124 credits | |
| c2-08.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 178 credits | |
| c2-08.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 109 credits | |
| c2-08.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 158 credits | |
| c2-08.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 193 credits | |
| c2-08.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 118 credits | |
| stock.hask.hold (hask) | ElevenLabs voice "Henry - Conversational, authoritative.", eleven_v4 | 4 December 2026, 28 credits | |
| c2-08.outcome.delorme.01 (delorme) | ElevenLabs voice "Zahid - Natural Human", eleven_v4 | 4 December 2026, 75 credits | |
| c2-08.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 154 credits | |
| c2-08.outcome.sokolowski.01 (sokolowski) | ElevenLabs voice "Melody - Soft, Conversational, Authentic", eleven_v4 | 4 December 2026, 66 credits | |
| c2-08.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 135 credits | |
| c2-08.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 129 credits | |
| stock.sokolowski.hold (sokolowski) | ElevenLabs voice "Melody - Soft, Conversational, Authentic", eleven_v4 | 4 December 2026, 28 credits | |
| c2-08.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 88 credits | |
| stock.tkachuk.hold (tkachuk) | ElevenLabs voice "Heather Rey", eleven_v4 | 4 December 2026, 28 credits | |
| c2-08.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 126 credits | |
| stock.feist.call.delorme (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 22 credits | |
| c2-08.broken.delorme.01 (delorme) | ElevenLabs voice "Zahid - Natural Human", eleven_v4 | 4 December 2026, 101 credits | |
| c2-08.lead.haddad.01 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 4 December 2026, 159 credits | |
| c2-08.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 108 credits | |
| c2-08.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 165 credits | |
| stock.delorme.hold (delorme) | ElevenLabs voice "Zahid - Natural Human", eleven_v4 | 4 December 2026, 28 credits | |
| c2-09.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 152 credits | |
| stock.feist.call.dupuis (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 22 credits | |
| stock.pankiw.hold (pankiw) | ElevenLabs voice "Tatyana", eleven_v4 | 4 December 2026, 28 credits | |
| c2-09.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 220 credits | |
| c2-08.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 202 credits | |
| c2-09.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 127 credits | |
| c2-09.outcome.vold.01 (vold) | ElevenLabs voice "Dolly - Southern Hospitality", eleven_v4 | 4 December 2026, 76 credits | |
| c2-09.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 107 credits | |
| c2-09.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 184 credits | |
| c2-09.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 126 credits | |
| c2-09.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 69 credits | |
| c2-09.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 69 credits | |
| c2-09.outcome.arsenault.01 (arsenault) | ElevenLabs voice "Dennis", eleven_v4 | 4 December 2026, 44 credits | |
| c2-09.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 140 credits | |
| c2-09.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 105 credits | |
| c2-09.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 108 credits | |
| c2-09.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 161 credits | |
| stock.evan.hold (evan) | ElevenLabs voice "Nero Long - Young Asian Man, Soft, Sharp", eleven_v4 | 4 December 2026, 28 credits | |
| c2-09.lead.vold.01 (vold) | ElevenLabs voice "Dolly - Southern Hospitality", eleven_v4 | 4 December 2026, 155 credits | |
| c2-09.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 206 credits | |
| stock.vold.hold (vold) | ElevenLabs voice "Dolly - Southern Hospitality", eleven_v4 | 4 December 2026, 28 credits | |
| c2-09.broken.arsenault.01 (arsenault) | ElevenLabs voice "Dennis", eleven_v4 | 4 December 2026, 137 credits | |
| stock.marr.call.joelle (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 26 credits | |
| c2-09.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 56 credits | |
| stock.marr.call.arsenault (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 27 credits | |
| stock.joelle.hold (joelle) | ElevenLabs voice "Samantha - Clear & Conversational", eleven_v4 | 4 December 2026, 28 credits | |
| c2-10.intake.vance.01 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 171 credits | |
| c2-10.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 184 credits | |
| stock.arsenault.hold (arsenault) | ElevenLabs voice "Dennis", eleven_v4 | 4 December 2026, 28 credits | |
| c2-10.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 197 credits | |
| c2-10.outcome.vance.01 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 157 credits | |
| c2-10.outcome.vance.02 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 145 credits | |
| c2-10.outcome.vance.03 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 91 credits | |
| c2-10.outcome.vance.04 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 127 credits | |
| c2-10.outcome.thorsby.01 (thorsby) | ElevenLabs voice "Adam - Brooding, Dark, Tough American", eleven_v4 | 4 December 2026, 62 credits | |
| c2-10.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 121 credits | |
| c2-10.outcome.kell.01 (kell) | ElevenLabs voice "Jack John - Natural Customer Support Agent", eleven_v4 | 4 December 2026, 65 credits | |
| c2-10.lead.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026, 115 credits | |
| c2-10.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 77 credits | |
| c2-10.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 198 credits | |
| c2-10.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 158 credits | |
| c2-10.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 144 credits | |
| c2-10.broken.kell.01 (kell) | ElevenLabs voice "Jack John - Natural Customer Support Agent", eleven_v4 | 4 December 2026, 157 credits | |
| c2-10.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 124 credits | |
| c2-10.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 60 credits | |
| stock.marr.call.kell (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 30 credits | |
| stock.adeyemi.hold (adeyemi) | ElevenLabs voice "Arinze | Warm African Male Narrator", eleven_v4 | 4 December 2026, 28 credits | |
| stock.thorsby.hold (thorsby) | ElevenLabs voice "Adam - Brooding, Dark, Tough American", eleven_v4 | 4 December 2026, 28 credits | |
| stock.marr.call.hask (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 42 credits | |
| stock.kell.hold (kell) | ElevenLabs voice "Jack John - Natural Customer Support Agent", eleven_v4 | 4 December 2026, 28 credits | |
| d2-06.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 61 credits | |
| d2-06.outcome.haddad.01 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 4 December 2026, 80 credits | |
| d2-06.outcome.haddad.03 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 4 December 2026, 64 credits | |
| d2-06.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 237 credits | |
| d2-06.broken.maki.01 (maki) | ElevenLabs voice "Mike Mills – Warm, Confident & Conversational", eleven_v4 | 4 December 2026, 80 credits | |
| d2-06.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 77 credits | |
| d2-06.lead.haddad.01 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 4 December 2026, 106 credits | |
| d2-06.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 127 credits | |
| d2-06.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 62 credits | |
| d2-06.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 140 credits | |
| d2-06.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 78 credits | |
| d2-06.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 116 credits | |
| d2-06.outcome.haddad.02 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 4 December 2026, 95 credits | |
| d2-06.broken.haddad.01 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 4 December 2026, 82 credits | |
| d2-06.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 105 credits | |
| d2-06.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 29 credits | |
| stock.achterberg.call.maki (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 19 credits | |
| stock.maki.hold (maki) | ElevenLabs voice "Mike Mills – Warm, Confident & Conversational", eleven_v4 | 4 December 2026, 28 credits | |
| stock.achterberg.call.brask (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 22 credits | |
| stock.brask.hold (brask) | ElevenLabs voice "Jennica", eleven_v4 | 4 December 2026, 28 credits | |
| stock.lindgren.hold (lindgren) | ElevenLabs voice "Melissa Pro Audio - Friendly & Inviting", eleven_v4 | 4 December 2026, 28 credits | |
| stock.tanaka.hold (tanaka) | ElevenLabs voice "Jacob L. - Clear eLearning & Explainers", eleven_v4 | 4 December 2026, 28 credits | |
| d2-07.outcome.seaborn.01 (seaborn) | ElevenLabs voice "Sebastian - The Financial Narrator", eleven_v4 | 4 December 2026, 53 credits | |
| d2-07.outcome.seaborn.02 (seaborn) | ElevenLabs voice "Sebastian - The Financial Narrator", eleven_v4 | 4 December 2026, 68 credits | |
| d2-07.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 124 credits | |
| d2-07.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 235 credits | |
| d2-07.outcome.seaborn.03 (seaborn) | ElevenLabs voice "Sebastian - The Financial Narrator", eleven_v4 | 4 December 2026, 87 credits | |
| d2-07.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 104 credits | |
| d2-07.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 94 credits | |
| d2-07.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 127 credits | |
| d2-07.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 113 credits | |
| d2-07.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 79 credits | |
| d2-07.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 133 credits | |
| d2-07.lead.seaborn.01 (seaborn) | ElevenLabs voice "Sebastian - The Financial Narrator", eleven_v4 | 4 December 2026, 156 credits | |
| d2-07.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 106 credits | |
| d2-07.broken.sarna.01 (sarna) | ElevenLabs voice "Meera - Gentle and Clear", eleven_v4 | 4 December 2026, 77 credits | |
| d2-07.broken.seaborn.01 (seaborn) | ElevenLabs voice "Sebastian - The Financial Narrator", eleven_v4 | 4 December 2026, 76 credits | |
| stock.crake.call.sarna (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 22 credits | |
| d2-07.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 52 credits | |
| stock.rhonda.hold (rhonda) | ElevenLabs voice "Rachel - Clear, Calm, Narrative", eleven_v4 | 4 December 2026, 28 credits | |
| d2-08.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 245 credits | |
| d2-08.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 100 credits | |
| stock.sarna.hold (sarna) | ElevenLabs voice "Meera - Gentle and Clear", eleven_v4 | 4 December 2026, 28 credits | |
| stock.seaborn.hold (seaborn) | ElevenLabs voice "Sebastian - The Financial Narrator", eleven_v4 | 4 December 2026, 28 credits | |
| d2-08.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 71 credits | |
| d2-08.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 174 credits | |
| d2-08.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 178 credits | |
| d2-08.outcome.kostash.01 (kostash) | ElevenLabs voice "Jessica S - Husky American Voice", eleven_v4 | 4 December 2026, 148 credits | |
| d2-08.outcome.kostash.02 (kostash) | ElevenLabs voice "Jessica S - Husky American Voice", eleven_v4 | 4 December 2026, 69 credits | |
| d2-08.outcome.kostash.03 (kostash) | ElevenLabs voice "Jessica S - Husky American Voice", eleven_v4 | 4 December 2026, 119 credits | |
| d2-08.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 76 credits | |
| d2-08.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 91 credits | |
| d2-08.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 80 credits | |
| d2-08.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 130 credits | |
| d2-08.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 115 credits | |
| d2-08.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 162 credits | |
| d2-08.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 114 credits | |
| d2-08.lead.kostash.01 (kostash) | ElevenLabs voice "Jessica S - Husky American Voice", eleven_v4 | 4 December 2026, 133 credits | |
| d2-08.broken.marangoni.01 (marangoni) | ElevenLabs voice "Michael Warfield", eleven_v4 | 4 December 2026, 87 credits | |
| stock.kostash.hold (kostash) | ElevenLabs voice "Jessica S - Husky American Voice", eleven_v4 | 4 December 2026, 28 credits | |
| d2-09.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 116 credits | |
| d2-09.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 131 credits | |
| d2-09.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 194 credits | |
| stock.brodeur.hold (brodeur) | ElevenLabs voice "Jarnathan - warm, confident, versatile", eleven_v4 | 4 December 2026, 28 credits | |
| d2-09.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 71 credits | |
| d2-08.broken.pruitt.01 (pruitt) | ElevenLabs voice "Harry - Fierce Warrior", eleven_v4 | 4 December 2026, 90 credits | |
| d2-09.outcome.dyck.01 (dyck) | ElevenLabs voice "W. L. Oxley", eleven_v4 | 4 December 2026, 82 credits | |
| d2-09.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 133 credits | |
| stock.strand.call.pruitt (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 22 credits | |
| d2-08.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 57 credits | |
| stock.strand.call.brodeur (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 21 credits | |
| d2-09.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 120 credits | |
| d2-09.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 174 credits | |
| d2-09.outcome.dyck.02 (dyck) | ElevenLabs voice "W. L. Oxley", eleven_v4 | 4 December 2026, 58 credits | |
| d2-09.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 97 credits | |
| d2-09.outcome.dyck.03 (dyck) | ElevenLabs voice "W. L. Oxley", eleven_v4 | 4 December 2026, 39 credits | |
| d2-09.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 162 credits | |
| d2-09.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 114 credits | |
| d2-09.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 73 credits | |
| d2-09.broken.dyck.01 (dyck) | ElevenLabs voice "W. L. Oxley", eleven_v4 | 4 December 2026, 100 credits | |
| stock.dyck.hold (dyck) | ElevenLabs voice "W. L. Oxley", eleven_v4 | 4 December 2026, 28 credits | |
| d2-09.lead.dyck.01 (dyck) | ElevenLabs voice "W. L. Oxley", eleven_v4 | 4 December 2026, 173 credits | |
| d2-09.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 76 credits | |
| stock.crake.call.pankiw (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 31 credits | |
| stock.crake.call.tetrault (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 24 credits | |
| d2-09.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 118 credits | |
| d2-10.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 157 credits | |
| d2-10.intake.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 110 credits | |
| d2-10.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 172 credits | |
| stock.crake.call.bayliss (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 25 credits | |
| stock.tetrault.hold (tetrault) | ElevenLabs voice "Brian - Deep, Resonant and Comforting", eleven_v4 | 4 December 2026, 28 credits | |
| stock.bayliss.hold (bayliss) | ElevenLabs voice "Eryn - Natural, Conversational, Authentic, Real", eleven_v4 | 4 December 2026, 28 credits | |
| d2-10.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 132 credits | |
| stock.solheim.hold (solheim) | ElevenLabs voice "Lauren B - Friendly & Engaging Customer Care Agent", eleven_v4 | 4 December 2026, 28 credits | |
| d2-10.outcome.calloway.01 (calloway) | ElevenLabs voice "Eryn - Hyper Real, Conversation, Natural, Authentic", eleven_v4 | 4 December 2026, 89 credits | |
| d2-10.outcome.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 150 credits | |
| d2-10.outcome.calloway.02 (calloway) | ElevenLabs voice "Eryn - Hyper Real, Conversation, Natural, Authentic", eleven_v4 | 4 December 2026, 93 credits | |
| d2-10.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 155 credits | |
| d2-10.outcome.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 105 credits | |
| d2-10.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 71 credits | |
| stock.kask.hold (kask) | ElevenLabs voice "Melissa - Engaging and Assertive", eleven_v4 | 4 December 2026, 28 credits | |
| stock.calloway.hold (calloway) | ElevenLabs voice "Eryn - Hyper Real, Conversation, Natural, Authentic", eleven_v4 | 4 December 2026, 28 credits | |
| d2-10.lead.calloway.01 (calloway) | ElevenLabs voice "Eryn - Hyper Real, Conversation, Natural, Authentic", eleven_v4 | 4 December 2026, 214 credits | |
| d2-10.broken.calloway.01 (calloway) | ElevenLabs voice "Eryn - Hyper Real, Conversation, Natural, Authentic", eleven_v4 | 4 December 2026, 109 credits | |
| sc1-01.broken.ruud.01 (ruud) | ElevenLabs voice "Bennett - Friendly, Smart Narrator", eleven_v4 | 4 December 2026, 139 credits | |
| stock.sethi.hold (sethi) | ElevenLabs voice "Ranbir M - Customer Support (Neutral Accent)", eleven_v4 | 4 December 2026, 28 credits | |
| stock.achterberg.call.pryce (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 22 credits | |
| d2-10.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 37 credits | |
| d2-10.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 93 credits | |
| d2-10.outcome.calloway.03 (calloway) | ElevenLabs voice "Eryn - Hyper Real, Conversation, Natural, Authentic", eleven_v4 | 4 December 2026, 83 credits | |
| d2-10.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 104 credits | |
| d2-10.outcome.ostrander.03 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 136 credits | |
| sc1-01.closing.claim.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 104 credits | |
| stock.pryce.hold (pryce) | ElevenLabs voice "Liam - Conversational South East UK", eleven_v4 | 4 December 2026, 28 credits | |
| sc1-01.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 127 credits | |
| d2-10.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 108 credits | |
| stock.achterberg.call.kask (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 22 credits | |
| stock.achterberg.call.sethi (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 19 credits | |
| sc1-01.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 135 credits | |
| sc1-01.outcome.lisle.05 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026 | |
| sc1-01.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 163 credits | |
| sc1-01.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 80 credits | |
| sc1-01.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 100 credits | |
| sc1-01.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 86 credits | |
| sc1-01.outcome.ruud.01 (ruud) | ElevenLabs voice "Bennett - Friendly, Smart Narrator", eleven_v4 | 4 December 2026, 91 credits | |
| sc1-01.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 101 credits | |
| sc1-01.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 117 credits | |
| sc1-01.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 74 credits | |
| sc1-01.lead.ruud.01 (ruud) | ElevenLabs voice "Bennett - Friendly, Smart Narrator", eleven_v4 | 4 December 2026, 172 credits | |
| sc1-01.outcome.ruud.02 (ruud) | ElevenLabs voice "Bennett - Friendly, Smart Narrator", eleven_v4 | 4 December 2026, 38 credits | |
| stock.crake.call.dufresne (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 24 credits | |
| sc1-01.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 139 credits | |
| sc1-01.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 113 credits | |
| stock.crake.call.vass (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 21 credits | |
| stock.dufresne.hold (dufresne) | ElevenLabs voice "Mark - ConvoAI", eleven_v4 | 4 December 2026, 28 credits | |
| sc1-01.closing.defence.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 90 credits | |
| stock.ruud.hold (ruud) | ElevenLabs voice "Bennett - Friendly, Smart Narrator", eleven_v4 | 4 December 2026, 28 credits | |
| stock.ashworth.hold (ashworth) | ElevenLabs voice "Andrew J Griffin", eleven_v4 | 4 December 2026, 28 credits | |
| stock.vass.hold (vass) | ElevenLabs voice "Jen - Calm, Confident, and Conversational", eleven_v4 | 4 December 2026, 28 credits | |
| sc1-01.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 134 credits | |
| sc1-01.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 175 credits | |
| sc1-01.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 143 credits | |
| sc1-01.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 109 credits | |
| sc1-01.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 144 credits | |
| sc1-01.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 121 credits | |
| stock.feist.call.ruud (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 21 credits | |
| sc1-01.motion.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 144 credits | |
| sc1-01.outcome.dufresne.01 (dufresne) | ElevenLabs voice "Mark - ConvoAI", eleven_v4 | 4 December 2026, 52 credits | |
| sc1-01.lead.dufresne.01 (dufresne) | ElevenLabs voice "Mark - ConvoAI", eleven_v4 | 4 December 2026, 145 credits | |
| sc1-01.outcome.lisle.06 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 124 credits | |
| sc1-01.motion.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 4 December 2026, 105 credits | |
| sc1-02.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 117 credits | |
| sc1-02.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 142 credits | |
| sc1-01.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 75 credits | |
| sc1-01.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 128 credits | |
| sc1-01.outcome.ruud.03 (ruud) | ElevenLabs voice "Bennett - Friendly, Smart Narrator", eleven_v4 | 4 December 2026, 71 credits | |
| sc1-02.closing.claim.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 130 credits | |
| stock.feist.call.ashworth (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 22 credits | |
| sc1-02.broken.kuzyk.01 (kuzyk) | ElevenLabs voice "Charley", eleven_v4 | 4 December 2026, 126 credits | |
| sc1-02.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 112 credits | |
| sc1-02.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 103 credits | |
| sc1-02.outcome.okafor.06 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026 | |
| sc1-02.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 142 credits | |
| sc1-02.outcome.okafor.05 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026 | |
| sc1-02.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 117 credits | |
| sc1-02.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 134 credits | |
| sc1-02.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 109 credits | |
| sc1-02.outcome.kuzyk.02 (kuzyk) | ElevenLabs voice "Charley", eleven_v4 | 4 December 2026, 36 credits | |
| sc1-02.outcome.kuzyk.01 (kuzyk) | ElevenLabs voice "Charley", eleven_v4 | 4 December 2026, 62 credits | |
| sc1-02.outcome.kuzyk.03 (kuzyk) | ElevenLabs voice "Charley", eleven_v4 | 4 December 2026 | |
| stock.mendes.hold (mendes) | ElevenLabs voice "Turkesa- The Dynamic Narrator", eleven_v4 | 4 December 2026, 28 credits | |
| sc1-02.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 132 credits | |
| sc1-02.lead.kuzyk.01 (kuzyk) | ElevenLabs voice "Charley", eleven_v4 | 4 December 2026, 121 credits | |
| stock.mawhinney.hold (mawhinney) | ElevenLabs voice "John North - Warm Northerner", eleven_v4 | 4 December 2026, 28 credits | |
| sc1-02.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 113 credits | |
| sc1-02.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 96 credits | |
| stock.achterberg.call.mendes (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 22 credits | |
| stock.achterberg.call.mawhinney (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 25 credits | |
| stock.kuzyk.hold (kuzyk) | ElevenLabs voice "Charley", eleven_v4 | 4 December 2026, 28 credits | |
| stock.oakes.hold (oakes) | ElevenLabs voice "Apple - Hip, fun, relatable & conversational narrator", eleven_v4 | 4 December 2026, 28 credits | |
| sc1-02.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 140 credits | |
| sc1-02.closing.defence.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 83 credits | |
| sc1-02.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 137 credits | |
| sc1-02.outcome.mawhinney.01 (mawhinney) | ElevenLabs voice "John North - Warm Northerner", eleven_v4 | 4 December 2026, 57 credits | |
| sc1-02.lead.mawhinney.01 (mawhinney) | ElevenLabs voice "John North - Warm Northerner", eleven_v4 | 4 December 2026, 68 credits | |
| sc1-02.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 140 credits | |
| sc1-02.outcome.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 119 credits | |
| sc1-02.motion.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 89 credits | |
| stock.marr.call.oakes (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 21 credits | |
| c3-01a.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 221 credits | |
| sc1-02.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 144 credits | |
| c3-01a.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 120 credits | |
| sc1-02.motion.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 106 credits | |
| stock.marr.call.kuzyk (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 22 credits | |
| sc1-02.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 158 credits | |
| sc1-02.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 108 credits | |
| sc1-02.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 114 credits | |
| c3-01a.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 194 credits | |
| c3-01a.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 163 credits | |
| c3-01a.intake.demchuk.01 (demchuk) | ElevenLabs voice "Bill Adams - Wise and Motivational American Storyteller", eleven_v4 | 4 December 2026, 197 credits | |
| c3-01a.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 90 credits | |
| c3-01a.lead.demchuk.01 (demchuk) | ElevenLabs voice "Bill Adams - Wise and Motivational American Storyteller", eleven_v4 | 4 December 2026, 156 credits | |
| c3-01a.broken.prokop.01 (prokop) | ElevenLabs voice "Zane - Dynamic and Expressive", eleven_v4 | 4 December 2026, 182 credits | |
| c3-01a.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 89 credits | |
| c3-01a.broken.demchuk.01 (demchuk) | ElevenLabs voice "Bill Adams - Wise and Motivational American Storyteller", eleven_v4 | 4 December 2026, 134 credits | |
| c3-01a.broken.shaylene.01 (shaylene) | ElevenLabs voice "Mia - Deep Raspy California Girl", eleven_v4 | 4 December 2026, 221 credits | |
| c3-01a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 147 credits | |
| c3-01a.outcome.demchuk.02 (demchuk) | ElevenLabs voice "Bill Adams - Wise and Motivational American Storyteller", eleven_v4 | 4 December 2026, 67 credits | |
| c3-01a.outcome.demchuk.03 (demchuk) | ElevenLabs voice "Bill Adams - Wise and Motivational American Storyteller", eleven_v4 | 4 December 2026, 50 credits | |
| c3-01a.outcome.demchuk.01 (demchuk) | ElevenLabs voice "Bill Adams - Wise and Motivational American Storyteller", eleven_v4 | 4 December 2026, 70 credits | |
| c3-01a.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 28 credits | |
| c3-01a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 116 credits | |
| c3-01a.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 200 credits | |
| c3-01a.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 293 credits | |
| c3-01a.outcome.prokop.01 (prokop) | ElevenLabs voice "Zane - Dynamic and Expressive", eleven_v4 | 4 December 2026, 21 credits | |
| c3-01a.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 121 credits | |
| c3-01a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 121 credits | |
| c3-01a.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 144 credits | |
| stock.feist.call.prokop (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 22 credits | |
| c3-01a.outcome.demchuk.04 (demchuk) | ElevenLabs voice "Bill Adams - Wise and Motivational American Storyteller", eleven_v4 | 4 December 2026, 84 credits | |
| c3-01a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 130 credits | |
| stock.feist.call.shaylene (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 25 credits | |
| stock.demchuk.hold (demchuk) | ElevenLabs voice "Bill Adams - Wise and Motivational American Storyteller", eleven_v4 | 4 December 2026, 28 credits | |
| stock.breck.hold (breck) | ElevenLabs voice "Rick - Raspy Narrator", eleven_v4 | 4 December 2026, 28 credits | |
| stock.kenzie.hold (kenzie) | ElevenLabs voice "Kymmiee - Bubbly & Friendly", eleven_v4 | 4 December 2026, 28 credits | |
| stock.prokop.hold (prokop) | ElevenLabs voice "Zane - Dynamic and Expressive", eleven_v4 | 4 December 2026, 28 credits | |
| c3-01b.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 129 credits | |
| stock.shaylene.hold (shaylene) | ElevenLabs voice "Mia - Deep Raspy California Girl", eleven_v4 | 4 December 2026, 28 credits | |
| c3-01b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 137 credits | |
| c3-01b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 93 credits | |
| c3-01b.lead.haines.01 (haines) | ElevenLabs voice "Jaclyn - Warm, calm, and Friendly", eleven_v4 | 4 December 2026, 78 credits | |
| c3-01b.broken.lavallee.01 (lavallee) | ElevenLabs voice "Grandma Muffins Oxley", eleven_v4 | 4 December 2026, 258 credits | |
| c3-01b.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 178 credits | |
| c3-01b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 191 credits | |
| c3-01b.intake.halberg.01 (halberg) | ElevenLabs voice "Dean - Business Owner", eleven_v4 | 4 December 2026, 195 credits | |
| c3-01b.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 328 credits | |
| c3-01b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 99 credits | |
| c3-01b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 134 credits | |
| stock.venn.sustained (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 56 credits | |
| stock.venn.overruled (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 37 credits | |
| stock.venn.cutOff (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 60 credits | |
| stock.venn.recess (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 61 credits | |
| stock.venn.overruled.t2 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 37 credits | |
| stock.venn.cutOff.t2 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 60 credits | |
| stock.venn.recess.t2 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 61 credits | |
| stock.venn.sustained.t2 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 56 credits | |
| stock.venn.overruled.t3 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 37 credits | |
| stock.venn.cutOff.t3 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 60 credits | |
| stock.venn.sustained.t3 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 56 credits | |
| stock.venn.recess.t3 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 61 credits | |
| c3-01b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 130 credits | |
| c3-01b.outcome.halberg.02 (halberg) | ElevenLabs voice "Dean - Business Owner", eleven_v4 | 4 December 2026, 123 credits | |
| c3-01b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 147 credits | |
| c3-01b.outcome.halberg.03 (halberg) | ElevenLabs voice "Dean - Business Owner", eleven_v4 | 4 December 2026, 100 credits | |
| c3-01b.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| c3-03a.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026 | |
| c3-04b.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026 | |
| c3-06a.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026 | |
| c3-07b.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026 | |
| c3-09a.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026 | |
| c3-10b.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026 | |
| c3-01b.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 184 credits | |
| c3-01b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 123 credits | |
| c3-01b.outcome.halberg.01 (halberg) | ElevenLabs voice "Dean - Business Owner", eleven_v4 | 4 December 2026, 139 credits | |
| c3-02a.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 160 credits | |
| c3-01b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 116 credits | |
| stock.haines.hold (haines) | ElevenLabs voice "Jaclyn - Warm, calm, and Friendly", eleven_v4 | 4 December 2026, 28 credits | |
| c3-01b.outcome.halberg.04 (halberg) | ElevenLabs voice "Dean - Business Owner", eleven_v4 | 4 December 2026, 81 credits | |
| c3-01b.outcome.lavallee.01 (lavallee) | ElevenLabs voice "Grandma Muffins Oxley", eleven_v4 | 4 December 2026, 51 credits | |
| stock.marr.call.lavallee (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 26 credits | |
| stock.halberg.hold (halberg) | ElevenLabs voice "Dean - Business Owner", eleven_v4 | 4 December 2026, 28 credits | |
| stock.lavallee.hold (lavallee) | ElevenLabs voice "Grandma Muffins Oxley", eleven_v4 | 4 December 2026, 28 credits | |
| c3-01b.outcome.rao.04 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 199 credits | |
| stock.sopko.hold (sopko) | ElevenLabs voice "Maria Moody | Grandmotherly Storykeeper", eleven_v4 | 4 December 2026, 28 credits | |
| stock.marr.call.sopko (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 22 credits | |
| c3-02a.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 134 credits | |
| c3-02a.intake.okonkwo.01 (okonkwo) | ElevenLabs voice "Hazel X", eleven_v4 | 4 December 2026, 238 credits | |
| c3-02a.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 133 credits | |
| c3-02a.lead.engstrom.01 (engstrom) | ElevenLabs voice "Lara", eleven_v4 | 4 December 2026, 100 credits | |
| c3-02a.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 127 credits | |
| c3-02a.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 131 credits | |
| c3-02a.broken.garnet.01 (garnet) | ElevenLabs voice "Andrew", eleven_v4 | 4 December 2026, 197 credits | |
| c3-02a.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 143 credits | |
| c3-02a.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 120 credits | |
| c3-02a.outcome.okonkwo.01 (okonkwo) | ElevenLabs voice "Hazel X", eleven_v4 | 4 December 2026, 80 credits | |
| c3-02a.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 341 credits | |
| c3-02a.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 178 credits | |
| c3-02a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 130 credits | |
| c3-02a.outcome.okonkwo.03 (okonkwo) | ElevenLabs voice "Hazel X", eleven_v4 | 4 December 2026, 58 credits | |
| c3-02a.outcome.okonkwo.02 (okonkwo) | ElevenLabs voice "Hazel X", eleven_v4 | 4 December 2026, 56 credits | |
| c3-02a.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 28 credits | |
| c3-06b.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026 | |
| sc3-01.outcome.fairweather.09 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026 | |
| c3-02a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 118 credits | |
| stock.rao.recess (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 61 credits | |
| stock.rao.sustained (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 56 credits | |
| stock.rao.cutOff (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 60 credits | |
| stock.rao.overruled (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 37 credits | |
| stock.rao.cutOff.t2 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 60 credits | |
| stock.rao.sustained.t2 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 56 credits | |
| stock.rao.overruled.t2 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 37 credits | |
| stock.rao.recess.t2 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 61 credits | |
| stock.rao.cutOff.t3 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 60 credits | |
| stock.rao.sustained.t3 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 56 credits | |
| stock.rao.overruled.t3 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 37 credits | |
| stock.rao.recess.t3 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 61 credits | |
| c3-02a.outcome.okonkwo.04 (okonkwo) | ElevenLabs voice "Hazel X", eleven_v4 | 4 December 2026, 76 credits | |
| stock.okonkwo.hold (okonkwo) | ElevenLabs voice "Hazel X", eleven_v4 | 4 December 2026, 28 credits | |
| stock.tessier.hold (tessier) | ElevenLabs voice "DR Parr", eleven_v4 | 4 December 2026, 28 credits | |
| c3-02a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 117 credits | |
| c3-02b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 198 credits | |
| c3-02b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 150 credits | |
| c3-02b.lead.annika.01 (annika) | ElevenLabs voice "Stacy", eleven_v4 | 4 December 2026, 107 credits | |
| c3-02b.intake.annika.01 (annika) | ElevenLabs voice "Stacy", eleven_v4 | 4 December 2026, 143 credits | |
| c3-02b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 201 credits | |
| c3-02b.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 169 credits | |
| c3-02a.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 155 credits | |
| stock.shaw.hold (shaw) | ElevenLabs voice "Lola", eleven_v4 | 4 December 2026, 28 credits | |
| c3-02a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 122 credits | |
| stock.engstrom.hold (engstrom) | ElevenLabs voice "Lara", eleven_v4 | 4 December 2026, 28 credits | |
| stock.petrosyan.hold (petrosyan) | ElevenLabs voice "Mihai", eleven_v4 | 4 December 2026, 28 credits | |
| stock.olynyk.hold (olynyk) | ElevenLabs voice "Carl Runk", eleven_v4 | 4 December 2026, 28 credits | |
| stock.haldane.call.olynyk (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 19 credits | |
| stock.haldane.call.garnet (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 23 credits | |
| stock.garnet.hold (garnet) | ElevenLabs voice "Andrew", eleven_v4 | 4 December 2026, 28 credits | |
| c3-02a.outcome.garnet.01 (garnet) | ElevenLabs voice "Andrew", eleven_v4 | 4 December 2026, 21 credits | |
| c3-02b.broken.annika.01 (annika) | ElevenLabs voice "Stacy", eleven_v4 | 4 December 2026, 198 credits | |
| c3-02b.broken.moberly.01 (moberly) | ElevenLabs voice "Chuck Miller", eleven_v4 | 4 December 2026, 213 credits | |
| c3-02b.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 353 credits | |
| c3-02b.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 218 credits | |
| c3-02b.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 128 credits | |
| c3-02b.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 137 credits | |
| c3-02b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 96 credits | |
| c3-02b.outcome.annika.03 (annika) | ElevenLabs voice "Stacy", eleven_v4 | 4 December 2026, 61 credits | |
| c3-02b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 130 credits | |
| c3-02b.outcome.annika.02 (annika) | ElevenLabs voice "Stacy", eleven_v4 | 4 December 2026, 35 credits | |
| c3-02b.outcome.annika.01 (annika) | ElevenLabs voice "Stacy", eleven_v4 | 4 December 2026, 135 credits | |
| c3-02b.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 149 credits | |
| c3-02b.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 26 credits | |
| c3-04a.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026 | |
| c3-05b.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026 | |
| c3-07a.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026 | |
| c3-08b.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026 | |
| c3-10a.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026 | |
| c3-02b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 123 credits | |
| c3-02b.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 271 credits | |
| c3-02b.outcome.moberly.01 (moberly) | ElevenLabs voice "Chuck Miller", eleven_v4 | 4 December 2026, 21 credits | |
| stock.fairweather.overruled (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 37 credits | |
| stock.fairweather.sustained (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 56 credits | |
| stock.fairweather.sustained.t2 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 56 credits | |
| stock.fairweather.sustained.t3 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 56 credits | |
| stock.fairweather.recess (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 61 credits | |
| stock.fairweather.cutOff (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 60 credits | |
| stock.fairweather.recess.t2 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 61 credits | |
| stock.fairweather.overruled.t2 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 37 credits | |
| stock.fairweather.cutOff.t2 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 60 credits | |
| stock.fairweather.recess.t3 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 61 credits | |
| stock.fairweather.cutOff.t3 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 60 credits | |
| stock.fairweather.overruled.t3 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 37 credits | |
| stock.teagan.hold (teagan) | ElevenLabs voice "Katie", eleven_v4 | 4 December 2026, 28 credits | |
| c3-02b.outcome.annika.04 (annika) | ElevenLabs voice "Stacy", eleven_v4 | 4 December 2026, 64 credits | |
| stock.feist.call.iwasiw (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 22 credits | |
| stock.nate.hold (nate) | ElevenLabs voice "Mike", eleven_v4 | 4 December 2026, 28 credits | |
| stock.feist.call.moberly (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 23 credits | |
| stock.arbuckle.hold (arbuckle) | ElevenLabs voice "Melanie", eleven_v4 | 4 December 2026, 28 credits | |
| stock.moberly.hold (moberly) | ElevenLabs voice "Chuck Miller", eleven_v4 | 4 December 2026, 28 credits | |
| stock.iwasiw.hold (iwasiw) | ElevenLabs voice "J Thomas", eleven_v4 | 4 December 2026, 28 credits | |
| c3-02b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 174 credits | |
| stock.annika.hold (annika) | ElevenLabs voice "Stacy", eleven_v4 | 4 December 2026, 28 credits | |
| c3-03a.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 232 credits | |
| c3-03a.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 168 credits | |
| stock.crake.call.hask (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 42 credits | |
| c3-03a.intake.lacroix.01 (lacroix) | ElevenLabs voice "Empress J", eleven_v4 | 4 December 2026, 161 credits | |
| c3-03a.lead.lacroix.01 (lacroix) | ElevenLabs voice "Empress J", eleven_v4 | 4 December 2026, 139 credits | |
| c3-03a.broken.somers.01 (somers) | ElevenLabs voice "Catherine", eleven_v4 | 4 December 2026, 287 credits | |
| c3-03a.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 218 credits | |
| c3-03a.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 146 credits | |
| c3-03a.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 95 credits | |
| c3-03a.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 184 credits | |
| c3-03a.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 192 credits | |
| c3-03a.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 467 credits | |
| c3-03a.outcome.lacroix.02 (lacroix) | ElevenLabs voice "Empress J", eleven_v4 | 4 December 2026, 76 credits | |
| c3-03a.outcome.lacroix.01 (lacroix) | ElevenLabs voice "Empress J", eleven_v4 | 4 December 2026, 86 credits | |
| c3-03a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 142 credits | |
| c3-03a.outcome.somers.01 (somers) | ElevenLabs voice "Catherine", eleven_v4 | 4 December 2026, 21 credits | |
| c3-03a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 89 credits | |
| c3-03a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 178 credits | |
| c3-03a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 183 credits | |
| c3-03a.outcome.rao.04 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 234 credits | |
| c3-03a.outcome.lacroix.03 (lacroix) | ElevenLabs voice "Empress J", eleven_v4 | 4 December 2026, 75 credits | |
| c3-03a.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 155 credits | |
| c3-03a.outcome.lacroix.04 (lacroix) | ElevenLabs voice "Empress J", eleven_v4 | 4 December 2026, 84 credits | |
| stock.dorrance.hold (dorrance) | ElevenLabs voice "Jolly old Mike", eleven_v4 | 4 December 2026, 28 credits | |
| stock.unger.hold (unger) | ElevenLabs voice "Renee", eleven_v4 | 4 December 2026, 28 credits | |
| stock.marr.call.dorrance (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 24 credits | |
| stock.marr.call.somers (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 25 credits | |
| stock.haugland.hold (haugland) | ElevenLabs voice "Kate", eleven_v4 | 4 December 2026, 28 credits | |
| stock.lacroix.hold (lacroix) | ElevenLabs voice "Empress J", eleven_v4 | 4 December 2026, 28 credits | |
| stock.friesen.hold (friesen) | ElevenLabs voice "Ann", eleven_v4 | 4 December 2026, 28 credits | |
| stock.kostecki.hold (kostecki) | ElevenLabs voice "Ava", eleven_v4 | 4 December 2026, 28 credits | |
| c3-03b.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 149 credits | |
| c3-03b.broken.penfold.01 (penfold) | ElevenLabs voice "Brian Scott", eleven_v4 | 4 December 2026, 280 credits | |
| c3-03b.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 454 credits | |
| stock.somers.hold (somers) | ElevenLabs voice "Catherine", eleven_v4 | 4 December 2026, 28 credits | |
| c3-03b.lead.mbeki.01 (mbeki) | ElevenLabs voice "Leroy Narrates", eleven_v4 | 4 December 2026, 153 credits | |
| c3-03b.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 161 credits | |
| c3-03b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 253 credits | |
| c3-03b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 161 credits | |
| c3-03b.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 137 credits | |
| c3-03b.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 133 credits | |
| c3-03b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 165 credits | |
| c3-03b.intake.corbin.01 (corbin) | ElevenLabs voice "Shaun", eleven_v4 | 4 December 2026, 130 credits | |
| c3-03b.outcome.corbin.01 (corbin) | ElevenLabs voice "Shaun", eleven_v4 | 4 December 2026, 110 credits | |
| c3-03b.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 185 credits | |
| c3-03b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 199 credits | |
| c3-03b.outcome.corbin.03 (corbin) | ElevenLabs voice "Shaun", eleven_v4 | 4 December 2026, 29 credits | |
| c3-03b.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 26 credits | |
| c3-05a.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026 | |
| c3-08a.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026 | |
| c3-09b.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026 | |
| c3-03b.outcome.corbin.02 (corbin) | ElevenLabs voice "Shaun", eleven_v4 | 4 December 2026, 48 credits | |
| c3-03b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 171 credits | |
| c3-03b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 58 credits | |
| c3-03b.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 300 credits | |
| c3-03b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 121 credits | |
| stock.haldane.call.ivey (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 19 credits | |
| stock.penfold.hold (penfold) | ElevenLabs voice "Brian Scott", eleven_v4 | 4 December 2026, 28 credits | |
| c3-04a.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 206 credits | |
| stock.mackie.hold (mackie) | ElevenLabs voice "Beckett", eleven_v4 | 4 December 2026, 28 credits | |
| stock.ivey.hold (ivey) | ElevenLabs voice "Tom Lacey", eleven_v4 | 4 December 2026, 28 credits | |
| c3-03b.outcome.corbin.04 (corbin) | ElevenLabs voice "Shaun", eleven_v4 | 4 December 2026, 45 credits | |
| stock.mbeki.hold (mbeki) | ElevenLabs voice "Leroy Narrates", eleven_v4 | 4 December 2026, 28 credits | |
| stock.haldane.call.penfold (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 22 credits | |
| stock.nygaard.hold (nygaard) | ElevenLabs voice "Lowell", eleven_v4 | 4 December 2026, 28 credits | |
| c3-03b.outcome.penfold.01 (penfold) | ElevenLabs voice "Brian Scott", eleven_v4 | 4 December 2026, 35 credits | |
| c3-04a.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 336 credits | |
| c3-04a.lead.fennell.01 (fennell) | ElevenLabs voice "Elias", eleven_v4 | 4 December 2026, 75 credits | |
| c3-04a.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 104 credits | |
| c3-04a.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 173 credits | |
| c3-04a.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 336 credits | |
| c3-04a.intake.glenda.01 (glenda) | ElevenLabs voice "Jeanne", eleven_v4 | 4 December 2026, 226 credits | |
| c3-04a.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 173 credits | |
| c3-04a.broken.dobrev.01 (dobrev) | ElevenLabs voice "Kenny P", eleven_v4 | 4 December 2026, 244 credits | |
| c3-04a.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 176 credits | |
| c3-04a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 213 credits | |
| c3-04a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 135 credits | |
| c3-04a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 71 credits | |
| c3-04a.outcome.venn.05 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 45 credits | |
| c3-04a.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 132 credits | |
| c3-04a.outcome.glenda.01 (glenda) | ElevenLabs voice "Jeanne", eleven_v4 | 4 December 2026, 88 credits | |
| c3-04a.outcome.glenda.02 (glenda) | ElevenLabs voice "Jeanne", eleven_v4 | 4 December 2026, 89 credits | |
| c3-04a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 134 credits | |
| c3-04a.outcome.glenda.03 (glenda) | ElevenLabs voice "Jeanne", eleven_v4 | 4 December 2026, 51 credits | |
| c3-04a.outcome.glenda.04 (glenda) | ElevenLabs voice "Jeanne", eleven_v4 | 4 December 2026, 67 credits | |
| c3-04a.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 145 credits | |
| stock.holm.hold (holm) | ElevenLabs voice "Joel - Natural and reassuring", eleven_v4 | 4 December 2026, 28 credits | |
| c3-04a.outcome.glenda.05 (glenda) | ElevenLabs voice "Jeanne", eleven_v4 | 4 December 2026, 126 credits | |
| c3-04a.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 144 credits | |
| stock.fennell.hold (fennell) | ElevenLabs voice "Elias", eleven_v4 | 4 December 2026, 28 credits | |
| stock.feist.call.lumsden (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 24 credits | |
| stock.feist.call.dobrev (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 19 credits | |
| stock.gagnon.hold (gagnon) | ElevenLabs voice "Myriam", eleven_v4 | 4 December 2026, 28 credits | |
| stock.kinney.hold (kinney) | ElevenLabs voice "Michael", eleven_v4 | 4 December 2026, 28 credits | |
| stock.lumsden.hold (lumsden) | ElevenLabs voice "Ilona", eleven_v4 | 4 December 2026, 28 credits | |
| c3-04b.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 116 credits | |
| c3-04b.intake.haskett.01 (haskett) | ElevenLabs voice "Karen D", eleven_v4 | 4 December 2026, 187 credits | |
| c3-04b.lead.haskett.01 (haskett) | ElevenLabs voice "Karen D", eleven_v4 | 4 December 2026, 128 credits | |
| c3-04b.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 120 credits | |
| c3-04b.broken.petit.01 (petit) | ElevenLabs voice "Noah", eleven_v4 | 4 December 2026, 277 credits | |
| stock.dobrev.hold (dobrev) | ElevenLabs voice "Kenny P", eleven_v4 | 4 December 2026, 28 credits | |
| c3-04b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 236 credits | |
| c3-04b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 257 credits | |
| c3-04b.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 144 credits | |
| c3-04b.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 180 credits | |
| c3-04b.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 185 credits | |
| c3-04b.outcome.haskett.02 (haskett) | ElevenLabs voice "Karen D", eleven_v4 | 4 December 2026, 94 credits | |
| c3-04b.outcome.haskett.01 (haskett) | ElevenLabs voice "Karen D", eleven_v4 | 4 December 2026, 94 credits | |
| c3-04b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 50 credits | |
| c3-04b.outcome.haskett.03 (haskett) | ElevenLabs voice "Karen D", eleven_v4 | 4 December 2026, 79 credits | |
| c3-04b.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 226 credits | |
| c3-04b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 200 credits | |
| c3-04b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 154 credits | |
| c3-04b.outcome.rao.04 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 148 credits | |
| stock.petit.hold (petit) | ElevenLabs voice "Noah", eleven_v4 | 4 December 2026, 28 credits | |
| c3-05a.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 224 credits | |
| stock.haskett.hold (haskett) | ElevenLabs voice "Karen D", eleven_v4 | 4 December 2026, 28 credits | |
| c3-04b.outcome.haskett.04 (haskett) | ElevenLabs voice "Karen D", eleven_v4 | 4 December 2026, 61 credits | |
| stock.rasko.hold (rasko) | ElevenLabs voice "Mike", eleven_v4 | 4 December 2026, 28 credits | |
| stock.haldane.call.petit (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 21 credits | |
| stock.delisle.hold (delisle) | ElevenLabs voice "Tay Tay", eleven_v4 | 4 December 2026, 28 credits | |
| c3-04b.outcome.haskett.05 (haskett) | ElevenLabs voice "Karen D", eleven_v4 | 4 December 2026, 116 credits | |
| c3-04b.outcome.rao.05 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 44 credits | |
| stock.vickery.hold (vickery) | ElevenLabs voice "Steve - Calm & Deep", eleven_v4 | 4 December 2026, 28 credits | |
| c3-04b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 163 credits | |
| c3-04b.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 99 credits | |
| c3-05a.broken.ingram.01 (ingram) | ElevenLabs voice "Rich", eleven_v4 | 4 December 2026, 309 credits | |
| c3-05a.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 223 credits | |
| c3-05a.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 228 credits | |
| c3-05a.intake.hovland.01 (hovland) | ElevenLabs voice "Gentle Mara", eleven_v4 | 4 December 2026, 114 credits | |
| c3-05a.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 202 credits | |
| c3-05a.lead.hovland.01 (hovland) | ElevenLabs voice "Gentle Mara", eleven_v4 | 4 December 2026, 88 credits | |
| c3-05a.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 134 credits | |
| c3-05a.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 148 credits | |
| c3-05a.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 247 credits | |
| c3-05a.outcome.hovland.04 (hovland) | ElevenLabs voice "Gentle Mara", eleven_v4 | 4 December 2026, 86 credits | |
| c3-05a.outcome.fairweather.05 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 101 credits | |
| c3-05a.outcome.hovland.01 (hovland) | ElevenLabs voice "Gentle Mara", eleven_v4 | 4 December 2026, 163 credits | |
| c3-05a.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 241 credits | |
| c3-05a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 167 credits | |
| c3-05a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 192 credits | |
| c3-05a.outcome.hovland.02 (hovland) | ElevenLabs voice "Gentle Mara", eleven_v4 | 4 December 2026, 121 credits | |
| c3-05a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 153 credits | |
| c3-05a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 84 credits | |
| c3-05a.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 141 credits | |
| c3-05a.outcome.hovland.03 (hovland) | ElevenLabs voice "Gentle Mara", eleven_v4 | 4 December 2026, 94 credits | |
| stock.marr.call.ingram (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 23 credits | |
| c3-05a.outcome.hovland.05 (hovland) | ElevenLabs voice "Gentle Mara", eleven_v4 | 4 December 2026, 106 credits | |
| stock.ostapovich.hold (ostapovich) | ElevenLabs voice "Timothy- Calm and Friendly", eleven_v4 | 4 December 2026, 28 credits | |
| stock.holtby.hold (holtby) | ElevenLabs voice "Victoria - Calm, Clear, Authentic", eleven_v4 | 4 December 2026, 28 credits | |
| stock.meunier.hold (meunier) | ElevenLabs voice "Albert Bellows midwest trucker narrator", eleven_v4 | 4 December 2026, 28 credits | |
| c3-05a.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 101 credits | |
| stock.marr.call.baptiste (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 25 credits | |
| stock.hovland.hold (hovland) | ElevenLabs voice "Gentle Mara", eleven_v4 | 4 December 2026, 28 credits | |
| c3-05b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 380 credits | |
| stock.baptiste.hold (baptiste) | ElevenLabs voice "Seafarer’s Wisdom - Warm American Male Narrator ", eleven_v4 | 4 December 2026, 28 credits | |
| stock.ingram.hold (ingram) | ElevenLabs voice "Rich", eleven_v4 | 4 December 2026, 28 credits | |
| c3-05b.lead.theo.01 (theo) | ElevenLabs voice "Nate - Natural, Warm, Podcast Voice", eleven_v4 | 4 December 2026, 82 credits | |
| c3-05b.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 148 credits | |
| c3-05b.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 157 credits | |
| c3-05b.intake.ainsley.01 (ainsley) | ElevenLabs voice "Pixie - soft, natural, expressive", eleven_v4 | 4 December 2026, 152 credits | |
| c3-05b.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 213 credits | |
| c3-05b.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 136 credits | |
| c3-05b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 189 credits | |
| c3-05b.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 211 credits | |
| c3-05b.broken.mazur.01 (mazur) | ElevenLabs voice "Patrick - Natural Conversation Warm, Informative, Bold", eleven_v4 | 4 December 2026, 368 credits | |
| c3-05b.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 109 credits | |
| c3-05b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 94 credits | |
| c3-05b.outcome.theo.03 (theo) | ElevenLabs voice "Nate - Natural, Warm, Podcast Voice", eleven_v4 | 4 December 2026, 99 credits | |
| c3-05b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 116 credits | |
| c3-05b.outcome.theo.01 (theo) | ElevenLabs voice "Nate - Natural, Warm, Podcast Voice", eleven_v4 | 4 December 2026, 112 credits | |
| c3-05b.outcome.theo.02 (theo) | ElevenLabs voice "Nate - Natural, Warm, Podcast Voice", eleven_v4 | 4 December 2026, 91 credits | |
| c3-05b.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 150 credits | |
| c3-05b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 149 credits | |
| c3-05b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 170 credits | |
| c3-05b.outcome.theo.04 (theo) | ElevenLabs voice "Nate - Natural, Warm, Podcast Voice", eleven_v4 | 4 December 2026, 112 credits | |
| stock.lavoie.hold (lavoie) | ElevenLabs voice "Marie - Warm & Expressive", eleven_v4 | 4 December 2026, 28 credits | |
| stock.haldane.call.mazur (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 22 credits | |
| c3-05b.outcome.venn.05 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 44 credits | |
| stock.theo.hold (theo) | ElevenLabs voice "Nate - Natural, Warm, Podcast Voice", eleven_v4 | 4 December 2026, 28 credits | |
| stock.ainsley.hold (ainsley) | ElevenLabs voice "Pixie - soft, natural, expressive", eleven_v4 | 4 December 2026, 28 credits | |
| stock.haldane.call.lavoie (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 25 credits | |
| c3-05b.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 123 credits | |
| stock.odell.hold (odell) | ElevenLabs voice "Greg", eleven_v4 | 4 December 2026, 28 credits | |
| stock.dombrowski.hold (dombrowski) | ElevenLabs voice "Cole - Calm, conversational", eleven_v4 | 4 December 2026, 28 credits | |
| c3-05b.outcome.theo.05 (theo) | ElevenLabs voice "Nate - Natural, Warm, Podcast Voice", eleven_v4 | 4 December 2026, 82 credits | |
| c3-06a.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 206 credits | |
| c3-06a.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 139 credits | |
| c3-06a.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 178 credits | |
| c3-06a.lead.gisele.01 (gisele) | ElevenLabs voice "Lucy - Friendly, Relaxed, Thoughtful", eleven_v4 | 4 December 2026, 141 credits | |
| stock.mazur.hold (mazur) | ElevenLabs voice "Patrick - Natural Conversation Warm, Informative, Bold", eleven_v4 | 4 December 2026, 28 credits | |
| c3-06a.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 174 credits | |
| c3-06a.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 223 credits | |
| c3-06a.intake.gisele.01 (gisele) | ElevenLabs voice "Lucy - Friendly, Relaxed, Thoughtful", eleven_v4 | 4 December 2026, 196 credits | |
| c3-06a.broken.ashcroft.01 (ashcroft) | ElevenLabs voice "James Adelaide - Grounded & Confident", eleven_v4 | 4 December 2026, 299 credits | |
| c3-06a.outcome.gisele.02 (gisele) | ElevenLabs voice "Lucy - Friendly, Relaxed, Thoughtful", eleven_v4 | 4 December 2026, 82 credits | |
| c3-06a.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 246 credits | |
| c3-06a.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 249 credits | |
| c3-06a.outcome.rao.04 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 131 credits | |
| c3-06a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 161 credits | |
| c3-06a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 103 credits | |
| c3-06a.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 122 credits | |
| c3-06a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 157 credits | |
| c3-06a.outcome.gisele.01 (gisele) | ElevenLabs voice "Lucy - Friendly, Relaxed, Thoughtful", eleven_v4 | 4 December 2026, 116 credits | |
| c3-06a.outcome.gisele.03 (gisele) | ElevenLabs voice "Lucy - Friendly, Relaxed, Thoughtful", eleven_v4 | 4 December 2026, 62 credits | |
| c3-06a.outcome.gisele.04 (gisele) | ElevenLabs voice "Lucy - Friendly, Relaxed, Thoughtful", eleven_v4 | 4 December 2026, 77 credits | |
| c3-06a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 126 credits | |
| c3-06a.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 102 credits | |
| c3-06a.outcome.rao.05 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 48 credits | |
| stock.gisele.hold (gisele) | ElevenLabs voice "Lucy - Friendly, Relaxed, Thoughtful", eleven_v4 | 4 December 2026, 28 credits | |
| stock.delacruz.hold (delacruz) | ElevenLabs voice "Alexandra", eleven_v4 | 4 December 2026, 28 credits | |
| stock.marr.call.wendt (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 22 credits | |
| c3-06a.outcome.gisele.05 (gisele) | ElevenLabs voice "Lucy - Friendly, Relaxed, Thoughtful", eleven_v4 | 4 December 2026, 76 credits | |
| stock.marr.call.ashcroft (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 25 credits | |
| stock.sato.hold (sato) | ElevenLabs voice "Jenifer- Professional, Approachable", eleven_v4 | 4 December 2026, 28 credits | |
| stock.hargrove.hold (hargrove) | ElevenLabs voice "Marie Callahasin - Warm, Grounded", eleven_v4 | 4 December 2026, 28 credits | |
| stock.wendt.hold (wendt) | ElevenLabs voice "Erik – Warm Conversational Explainer", eleven_v4 | 4 December 2026, 28 credits | |
| stock.benedek.hold (benedek) | ElevenLabs voice "Dr. Z", eleven_v4 | 4 December 2026, 28 credits | |
| c3-06b.lead.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 127 credits | |
| stock.grier.hold (grier) | ElevenLabs voice "Jerry B. - Hyper-Real Conversational Voice", eleven_v4 | 4 December 2026, 28 credits | |
| c3-06b.intake.hask.01 (hask) | ElevenLabs voice "Henry - Conversational, authoritative.", eleven_v4 | 4 December 2026, 120 credits | |
| stock.ashcroft.hold (ashcroft) | ElevenLabs voice "James Adelaide - Grounded & Confident", eleven_v4 | 4 December 2026, 28 credits | |
| c3-06b.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 145 credits | |
| c3-06b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 187 credits | |
| c3-06b.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 168 credits | |
| c3-06b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 339 credits | |
| c3-06b.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 155 credits | |
| c3-06b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 174 credits | |
| c3-06b.outcome.hask.01 (hask) | ElevenLabs voice "Henry - Conversational, authoritative.", eleven_v4 | 4 December 2026, 126 credits | |
| c3-06b.broken.pratt.01 (pratt) | ElevenLabs voice "Jeremy - Casual Guy Next Door", eleven_v4 | 4 December 2026, 284 credits | |
| c3-06b.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 148 credits | |
| c3-06b.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 311 credits | |
| c3-06b.outcome.hask.02 (hask) | ElevenLabs voice "Henry - Conversational, authoritative.", eleven_v4 | 4 December 2026, 101 credits | |
| c3-06b.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 112 credits | |
| c3-06b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 180 credits | |
| c3-06b.outcome.hask.04 (hask) | ElevenLabs voice "Henry - Conversational, authoritative.", eleven_v4 | 4 December 2026, 122 credits | |
| c3-06b.outcome.hask.05 (hask) | ElevenLabs voice "Henry - Conversational, authoritative.", eleven_v4 | 4 December 2026, 95 credits | |
| c3-06b.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 156 credits | |
| c3-06b.outcome.hask.03 (hask) | ElevenLabs voice "Henry - Conversational, authoritative.", eleven_v4 | 4 December 2026, 47 credits | |
| c3-06b.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 118 credits | |
| stock.corbett.hold (corbett) | ElevenLabs voice "Will - Neutral Energetic Everyman Voice", eleven_v4 | 4 December 2026, 28 credits | |
| c3-06b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 152 credits | |
| c3-06b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 142 credits | |
| c3-06b.outcome.fairweather.05 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 60 credits | |
| stock.feist.call.pratt (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 21 credits | |
| stock.feist.call.jerome (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 22 credits | |
| c3-07a.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 204 credits | |
| c3-07a.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 276 credits | |
| c3-07a.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 247 credits | |
| stock.jerome.hold (jerome) | ElevenLabs voice "Joel - Smooth & Natural", eleven_v4 | 4 December 2026, 28 credits | |
| c3-07a.intake.kerri.01 (kerri) | ElevenLabs voice "OD | Natural Human Voice", eleven_v4 | 4 December 2026, 128 credits | |
| stock.ferris.hold (ferris) | ElevenLabs voice "Kiora - Authentic, Natural Conversation", eleven_v4 | 4 December 2026, 28 credits | |
| c3-07a.lead.kerri.01 (kerri) | ElevenLabs voice "OD | Natural Human Voice", eleven_v4 | 4 December 2026, 76 credits | |
| stock.pratt.hold (pratt) | ElevenLabs voice "Jeremy - Casual Guy Next Door", eleven_v4 | 4 December 2026, 28 credits | |
| c3-07a.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 401 credits | |
| c3-07a.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 81 credits | |
| c3-07a.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 267 credits | |
| c3-07a.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 333 credits | |
| c3-07a.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 191 credits | |
| c3-07a.outcome.kerri.01 (kerri) | ElevenLabs voice "OD | Natural Human Voice", eleven_v4 | 4 December 2026, 140 credits | |
| c3-07a.broken.lisowski.01 (lisowski) | ElevenLabs voice "Kevin - Casual Narrator", eleven_v4 | 4 December 2026, 399 credits | |
| c3-07a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 191 credits | |
| c3-07a.outcome.kerri.02 (kerri) | ElevenLabs voice "OD | Natural Human Voice", eleven_v4 | 4 December 2026, 73 credits | |
| c3-07a.outcome.kerri.03 (kerri) | ElevenLabs voice "OD | Natural Human Voice", eleven_v4 | 4 December 2026, 64 credits | |
| c3-07a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 168 credits | |
| c3-07a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 94 credits | |
| c3-07a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 91 credits | |
| c3-07a.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 121 credits | |
| c3-07a.outcome.kerri.05 (kerri) | ElevenLabs voice "OD | Natural Human Voice", eleven_v4 | 4 December 2026, 60 credits | |
| stock.haldane.call.ostrom (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 22 credits | |
| stock.haldane.call.lisowski (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 25 credits | |
| c3-07a.outcome.kerri.04 (kerri) | ElevenLabs voice "OD | Natural Human Voice", eleven_v4 | 4 December 2026, 84 credits | |
| c3-07a.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 101 credits | |
| c3-07a.outcome.venn.05 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 48 credits | |
| stock.kerri.hold (kerri) | ElevenLabs voice "OD | Natural Human Voice", eleven_v4 | 4 December 2026, 28 credits | |
| c3-07b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 232 credits | |
| stock.lisowski.hold (lisowski) | ElevenLabs voice "Kevin - Casual Narrator", eleven_v4 | 4 December 2026, 28 credits | |
| stock.dube.hold (dube) | ElevenLabs voice "DEE", eleven_v4 | 4 December 2026, 28 credits | |
| c3-07b.intake.dorrie.01 (dorrie) | ElevenLabs voice "Karyn Marie", eleven_v4 | 4 December 2026, 185 credits | |
| c3-07b.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 180 credits | |
| c3-07b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 241 credits | |
| c3-07b.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 259 credits | |
| stock.lou.hold (lou) | ElevenLabs voice "Romulus II", eleven_v4 | 4 December 2026, 28 credits | |
| c3-07b.lead.jaycee.01 (jaycee) | ElevenLabs voice "Kate -  Surprised & Excited", eleven_v4 | 4 December 2026, 118 credits | |
| c3-07b.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 163 credits | |
| stock.ostrom.hold (ostrom) | ElevenLabs voice "Jesse - Warm, Grounded Storyteller", eleven_v4 | 4 December 2026, 28 credits | |
| c3-07b.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 224 credits | |
| c3-07b.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 134 credits | |
| c3-07b.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 248 credits | |
| c3-07b.outcome.dorrie.01 (dorrie) | ElevenLabs voice "Karyn Marie", eleven_v4 | 4 December 2026, 146 credits | |
| c3-07b.outcome.dorrie.02 (dorrie) | ElevenLabs voice "Karyn Marie", eleven_v4 | 4 December 2026, 52 credits | |
| c3-07b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 120 credits | |
| c3-07b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 178 credits | |
| c3-07b.broken.tiago.01 (tiago) | ElevenLabs voice "Yohanna - Warm American English", eleven_v4 | 4 December 2026, 207 credits | |
| c3-07b.outcome.rao.05 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 48 credits | |
| c3-07b.outcome.dorrie.03 (dorrie) | ElevenLabs voice "Karyn Marie", eleven_v4 | 4 December 2026, 51 credits | |
| c3-07b.outcome.rao.04 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 144 credits | |
| c3-07b.outcome.dorrie.05 (dorrie) | ElevenLabs voice "Karyn Marie", eleven_v4 | 4 December 2026, 62 credits | |
| stock.feist.call.tiago (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 24 credits | |
| c3-07b.outcome.dorrie.04 (dorrie) | ElevenLabs voice "Karyn Marie", eleven_v4 | 4 December 2026, 70 credits | |
| c3-07b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 57 credits | |
| c3-07b.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 113 credits | |
| c3-07b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 131 credits | |
| stock.teodora.hold (teodora) | ElevenLabs voice "West Coast Claire - Polished, fun, 40s", eleven_v4 | 4 December 2026, 28 credits | |
| stock.jaycee.hold (jaycee) | ElevenLabs voice "Kate -  Surprised & Excited", eleven_v4 | 4 December 2026, 28 credits | |
| stock.feist.call.marisol (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 23 credits | |
| c3-08a.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 152 credits | |
| stock.dorrie.hold (dorrie) | ElevenLabs voice "Karyn Marie", eleven_v4 | 4 December 2026, 28 credits | |
| c3-08a.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 285 credits | |
| stock.marisol.hold (marisol) | ElevenLabs voice "Mira - warm and natural", eleven_v4 | 4 December 2026, 28 credits | |
| c3-08a.intake.siobhan.01 (siobhan) | ElevenLabs voice "Michele D", eleven_v4 | 4 December 2026, 130 credits | |
| c3-08a.lead.lasko.01 (lasko) | ElevenLabs voice "Michael – Warm, Deep & Expressive", eleven_v4 | 4 December 2026, 126 credits | |
| stock.tiago.hold (tiago) | ElevenLabs voice "Yohanna - Warm American English", eleven_v4 | 4 December 2026, 28 credits | |
| c3-08a.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 200 credits | |
| c3-08a.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 242 credits | |
| c3-08a.broken.moreland.01 (moreland) | ElevenLabs voice "Keith - Deep Narrative", eleven_v4 | 4 December 2026, 301 credits | |
| c3-08a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 82 credits | |
| c3-08a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 136 credits | |
| c3-08a.outcome.siobhan.03 (siobhan) | ElevenLabs voice "Michele D", eleven_v4 | 4 December 2026, 51 credits | |
| c3-08a.outcome.siobhan.02 (siobhan) | ElevenLabs voice "Michele D", eleven_v4 | 4 December 2026, 48 credits | |
| c3-08a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 75 credits | |
| c3-08a.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 169 credits | |
| c3-08a.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 37 credits | |
| c3-08a.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 171 credits | |
| c3-08a.outcome.siobhan.01 (siobhan) | ElevenLabs voice "Michele D", eleven_v4 | 4 December 2026, 142 credits | |
| c3-08a.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 241 credits | |
| c3-08a.outcome.siobhan.05 (siobhan) | ElevenLabs voice "Michele D", eleven_v4 | 4 December 2026, 66 credits | |
| c3-08a.outcome.siobhan.04 (siobhan) | ElevenLabs voice "Michele D", eleven_v4 | 4 December 2026, 67 credits | |
| c3-08a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 120 credits | |
| c3-08a.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 153 credits | |
| c3-09b.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026 | |
| stock.marr.call.moreland (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 26 credits | |
| stock.marr.call.ashgrove (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 26 credits | |
| c3-08a.outcome.fairweather.05 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 48 credits | |
| c3-08a.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 104 credits | |
| stock.siobhan.hold (siobhan) | ElevenLabs voice "Michele D", eleven_v4 | 4 December 2026, 28 credits | |
| stock.coutu.hold (coutu) | ElevenLabs voice "Isabelle - Articulate & Trustworthy", eleven_v4 | 4 December 2026, 28 credits | |
| stock.ncube.hold (ncube) | ElevenLabs voice "Desiree - Warm Storyteller", eleven_v4 | 4 December 2026, 28 credits | |
| stock.moreland.hold (moreland) | ElevenLabs voice "Keith - Deep Narrative", eleven_v4 | 4 December 2026, 28 credits | |
| c3-08b.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 165 credits | |
| stock.lachlan.hold (lachlan) | ElevenLabs voice "Teresa - Warm, Professional, Mature", eleven_v4 | 4 December 2026, 28 credits | |
| stock.lasko.hold (lasko) | ElevenLabs voice "Michael – Warm, Deep & Expressive", eleven_v4 | 4 December 2026, 28 credits | |
| c3-08b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 275 credits | |
| c3-08b.intake.vesna.01 (vesna) | ElevenLabs voice "Emma- Warm Narrator/ Visual Story-teller", eleven_v4 | 4 December 2026, 106 credits | |
| stock.ashgrove.hold (ashgrove) | ElevenLabs voice "Ozan HQ", eleven_v4 | 4 December 2026, 28 credits | |
| c3-08b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 209 credits | |
| c3-08b.lead.vesna.01 (vesna) | ElevenLabs voice "Emma- Warm Narrator/ Visual Story-teller", eleven_v4 | 4 December 2026, 131 credits | |
| c3-08b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 130 credits | |
| c3-08b.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 249 credits | |
| c3-08b.broken.everett.01 (everett) | ElevenLabs voice "Roaming Parks - Expressive Narrator", eleven_v4 | 4 December 2026, 341 credits | |
| c3-08b.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 191 credits | |
| c3-08b.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 234 credits | |
| c3-08b.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 37 credits | |
| c3-08b.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 214 credits | |
| c3-08b.outcome.vesna.01 (vesna) | ElevenLabs voice "Emma- Warm Narrator/ Visual Story-teller", eleven_v4 | 4 December 2026, 142 credits | |
| c3-08b.outcome.vesna.02 (vesna) | ElevenLabs voice "Emma- Warm Narrator/ Visual Story-teller", eleven_v4 | 4 December 2026, 32 credits | |
| c3-08b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 118 credits | |
| c3-08b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 43 credits | |
| c3-08b.outcome.vesna.05 (vesna) | ElevenLabs voice "Emma- Warm Narrator/ Visual Story-teller", eleven_v4 | 4 December 2026, 76 credits | |
| c3-08b.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 142 credits | |
| stock.haldane.call.bryn (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 23 credits | |
| c3-08b.outcome.vesna.03 (vesna) | ElevenLabs voice "Emma- Warm Narrator/ Visual Story-teller", eleven_v4 | 4 December 2026, 63 credits | |
| c3-08b.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 131 credits | |
| c3-08b.outcome.vesna.04 (vesna) | ElevenLabs voice "Emma- Warm Narrator/ Visual Story-teller", eleven_v4 | 4 December 2026, 95 credits | |
| c3-08b.outcome.venn.05 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 48 credits | |
| c3-08b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 113 credits | |
| stock.haldane.call.everett (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 26 credits | |
| stock.poppy.hold (poppy) | ElevenLabs voice "Bloom - Soft, Sweet & Feminine", eleven_v4 | 4 December 2026, 28 credits | |
| stock.bryn.hold (bryn) | ElevenLabs voice "Carol Ibex", eleven_v4 | 4 December 2026, 28 credits | |
| c3-09a.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 227 credits | |
| stock.vesna.hold (vesna) | ElevenLabs voice "Emma- Warm Narrator/ Visual Story-teller", eleven_v4 | 4 December 2026, 28 credits | |
| stock.moffat.hold (moffat) | ElevenLabs voice "Blue", eleven_v4 | 4 December 2026, 28 credits | |
| stock.tessaro.hold (tessaro) | ElevenLabs voice "Nora - Soft, Calm, Motherly Narrator", eleven_v4 | 4 December 2026, 28 credits | |
| stock.everett.hold (everett) | ElevenLabs voice "Roaming Parks - Expressive Narrator", eleven_v4 | 4 December 2026, 28 credits | |
| stock.dhillon.hold (dhillon) | ElevenLabs voice "Hamza - Crisp Realism", eleven_v4 | 4 December 2026, 28 credits | |
| c3-09a.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 174 credits | |
| c3-09a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 167 credits | |
| c3-09a.outcome.rautio.01 (rautio) | ElevenLabs voice "Dan", eleven_v4 | 4 December 2026, 126 credits | |
| c3-09a.intake.rautio.01 (rautio) | ElevenLabs voice "Dan", eleven_v4 | 4 December 2026, 127 credits | |
| c3-09a.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 123 credits | |
| c3-09a.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 224 credits | |
| c3-09a.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 215 credits | |
| c3-09a.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 116 credits | |
| c3-09a.broken.corvan.01 (corvan) | ElevenLabs voice "Paul Meyers", eleven_v4 | 4 December 2026, 338 credits | |
| c3-09a.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 179 credits | |
| c3-09a.lead.sood.01 (sood) | ElevenLabs voice "Sri's Voice", eleven_v4 | 4 December 2026, 117 credits | |
| c3-09a.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 149 credits | |
| c3-09a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 131 credits | |
| c3-09a.outcome.rao.05 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 45 credits | |
| c3-09a.outcome.rautio.02 (rautio) | ElevenLabs voice "Dan", eleven_v4 | 4 December 2026, 48 credits | |
| c3-09a.outcome.rautio.04 (rautio) | ElevenLabs voice "Dan", eleven_v4 | 4 December 2026, 99 credits | |
| c3-09a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 132 credits | |
| c3-09a.outcome.rautio.03 (rautio) | ElevenLabs voice "Dan", eleven_v4 | 4 December 2026, 23 credits | |
| c3-09a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 87 credits | |
| c3-09a.outcome.rao.04 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 110 credits | |
| stock.feist.call.tanis (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 22 credits | |
| stock.sood.hold (sood) | ElevenLabs voice "Sri's Voice", eleven_v4 | 4 December 2026, 28 credits | |
| c3-09a.outcome.rautio.05 (rautio) | ElevenLabs voice "Dan", eleven_v4 | 4 December 2026, 63 credits | |
| stock.kusch.hold (kusch) | ElevenLabs voice "Monika Warm European Voice", eleven_v4 | 4 December 2026, 28 credits | |
| stock.feist.call.corvan (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 22 credits | |
| c3-09a.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 116 credits | |
| c3-09b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 171 credits | |
| stock.rautio.hold (rautio) | ElevenLabs voice "Dan", eleven_v4 | 4 December 2026, 28 credits | |
| stock.brisebois.hold (brisebois) | ElevenLabs voice "Brian Passero", eleven_v4 | 4 December 2026, 28 credits | |
| c3-09b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 260 credits | |
| stock.tanis.hold (tanis) | ElevenLabs voice "Gina R", eleven_v4 | 4 December 2026, 28 credits | |
| stock.corvan.hold (corvan) | ElevenLabs voice "Paul Meyers", eleven_v4 | 4 December 2026, 28 credits | |
| c3-09b.intake.sobczak.01 (sobczak) | ElevenLabs voice "Linda", eleven_v4 | 4 December 2026, 105 credits | |
| c3-09b.broken.ellery.01 (ellery) | ElevenLabs voice "JP's Voice-Professional Steady Confident", eleven_v4 | 4 December 2026, 471 credits | |
| c3-09b.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 235 credits | |
| c3-09b.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 181 credits | |
| c3-09b.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 285 credits | |
| c3-09b.lead.haugland.01 (haugland) | ElevenLabs voice "Kate", eleven_v4 | 4 December 2026, 105 credits | |
| c3-09b.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 170 credits | |
| c3-09b.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 250 credits | |
| c3-09b.outcome.sobczak.02 (sobczak) | ElevenLabs voice "Linda", eleven_v4 | 4 December 2026, 93 credits | |
| c3-09b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 148 credits | |
| c3-09b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 150 credits | |
| c3-09b.outcome.sobczak.01 (sobczak) | ElevenLabs voice "Linda", eleven_v4 | 4 December 2026, 79 credits | |
| c3-09b.outcome.sobczak.04 (sobczak) | ElevenLabs voice "Linda", eleven_v4 | 4 December 2026, 88 credits | |
| c3-09b.outcome.fairweather.05 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 45 credits | |
| c3-09b.outcome.sobczak.05 (sobczak) | ElevenLabs voice "Linda", eleven_v4 | 4 December 2026, 54 credits | |
| c3-09b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 175 credits | |
| c3-09b.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 113 credits | |
| c3-09b.outcome.sobczak.03 (sobczak) | ElevenLabs voice "Linda", eleven_v4 | 4 December 2026, 68 credits | |
| c3-09b.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 139 credits | |
| c3-09b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 130 credits | |
| stock.dunsmore.hold (dunsmore) | ElevenLabs voice "Mike W- confident, smooth, charismatic", eleven_v4 | 4 December 2026, 28 credits | |
| stock.haldane.call.dunsmore (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 22 credits | |
| stock.haldane.call.ellery (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 22 credits | |
| stock.pruett.hold (pruett) | ElevenLabs voice "Delmecia 1", eleven_v4 | 4 December 2026, 28 credits | |
| stock.sobczak.hold (sobczak) | ElevenLabs voice "Linda", eleven_v4 | 4 December 2026, 28 credits | |
| stock.raskin.hold (raskin) | ElevenLabs voice "Charles", eleven_v4 | 4 December 2026, 28 credits | |
| stock.hartle.hold (hartle) | ElevenLabs voice "1stSandyVoice", eleven_v4 | 4 December 2026, 28 credits | |
| stock.wexford.hold (wexford) | ElevenLabs voice "Rusty Malone", eleven_v4 | 4 December 2026, 28 credits | |
| c3-10a.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 236 credits | |
| c3-10a.lead.benedek.01 (benedek) | ElevenLabs voice "Dr. Z", eleven_v4 | 4 December 2026, 93 credits | |
| c3-10a.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 219 credits | |
| stock.ellery.hold (ellery) | ElevenLabs voice "JP's Voice-Professional Steady Confident", eleven_v4 | 4 December 2026, 28 credits | |
| c3-10a.intake.vance.01 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 223 credits | |
| c3-10a.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 208 credits | |
| c3-10a.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 218 credits | |
| c3-10a.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 101 credits | |
| c3-10a.broken.quist.01 (quist) | ElevenLabs voice "TheRealAtlas", eleven_v4 | 4 December 2026, 286 credits | |
| c3-10a.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 224 credits | |
| c3-10a.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 398 credits | |
| c3-10a.outcome.vesey.01 (vesey) | ElevenLabs voice "Cathy- Relaxed and motherly", eleven_v4 | 4 December 2026, 74 credits | |
| c3-10a.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 127 credits | |
| c3-10a.outcome.vance.01 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 254 credits | |
| c3-10a.outcome.vesey.02 (vesey) | ElevenLabs voice "Cathy- Relaxed and motherly", eleven_v4 | 4 December 2026, 71 credits | |
| c3-10a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 108 credits | |
| c3-10a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 123 credits | |
| c3-10a.outcome.vance.02 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 205 credits | |
| c3-10a.outcome.vesey.03 (vesey) | ElevenLabs voice "Cathy- Relaxed and motherly", eleven_v4 | 4 December 2026, 66 credits | |
| c3-10a.outcome.vance.03 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 183 credits | |
| c3-10a.outcome.venn.05 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 44 credits | |
| c3-10a.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 153 credits | |
| c3-10a.outcome.vesey.04 (vesey) | ElevenLabs voice "Cathy- Relaxed and motherly", eleven_v4 | 4 December 2026, 108 credits | |
| c3-10a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 83 credits | |
| c3-10a.outcome.vesey.05 (vesey) | ElevenLabs voice "Cathy- Relaxed and motherly", eleven_v4 | 4 December 2026, 71 credits | |
| c3-10a.outcome.vance.04 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 166 credits | |
| stock.haldane.call.thibault (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 24 credits | |
| c3-10a.outcome.vance.05 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 204 credits | |
| stock.haldane.call.quist (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 22 credits | |
| stock.vesey.hold (vesey) | ElevenLabs voice "Cathy- Relaxed and motherly", eleven_v4 | 4 December 2026, 28 credits | |
| stock.marlowe.hold (marlowe) | ElevenLabs voice "Jenn - Warm, Relaxing & Clear", eleven_v4 | 4 December 2026, 28 credits | |
| c3-10a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 132 credits | |
| c3-10b.intake.lumley.01 (lumley) | ElevenLabs voice "Maly", eleven_v4 | 4 December 2026, 149 credits | |
| stock.quist.hold (quist) | ElevenLabs voice "TheRealAtlas", eleven_v4 | 4 December 2026, 28 credits | |
| stock.corliss.hold (corliss) | ElevenLabs voice "Crystal Erickson", eleven_v4 | 4 December 2026, 28 credits | |
| stock.thibault.hold (thibault) | ElevenLabs voice "Big E", eleven_v4 | 4 December 2026, 28 credits | |
| c3-10b.lead.haverty.01 (haverty) | ElevenLabs voice "Nicola", eleven_v4 | 4 December 2026, 106 credits | |
| c3-10b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 296 credits | |
| c3-10b.intake.vance.01 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 289 credits | |
| c3-10b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 191 credits | |
| c3-10b.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 217 credits | |
| c3-10b.outcome.lumley.01 (lumley) | ElevenLabs voice "Maly", eleven_v4 | 4 December 2026, 109 credits | |
| c3-10b.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 113 credits | |
| c3-10b.outcome.lumley.02 (lumley) | ElevenLabs voice "Maly", eleven_v4 | 4 December 2026, 83 credits | |
| c3-10b.broken.merriman.01 (merriman) | ElevenLabs voice "James A. Spillane - Narrator", eleven_v4 | 4 December 2026, 340 credits | |
| c3-10b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 197 credits | |
| c3-10b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 108 credits | |
| c3-10b.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 170 credits | |
| c3-10b.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 224 credits | |
| c3-10b.outcome.vance.01 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 232 credits | |
| c3-10b.outcome.vance.02 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 183 credits | |
| c3-10b.outcome.lumley.03 (lumley) | ElevenLabs voice "Maly", eleven_v4 | 4 December 2026, 67 credits | |
| c3-10b.outcome.vance.05 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 158 credits | |
| c3-10b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 79 credits | |
| c3-10b.outcome.vance.04 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 163 credits | |
| c3-10b.outcome.vance.03 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026, 145 credits | |
| c3-10b.outcome.rao.04 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 153 credits | |
| c3-10b.outcome.lumley.04 (lumley) | ElevenLabs voice "Maly", eleven_v4 | 4 December 2026, 130 credits | |
| c3-10b.outcome.rao.05 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 53 credits | |
| c3-10b.outcome.lumley.05 (lumley) | ElevenLabs voice "Maly", eleven_v4 | 4 December 2026, 77 credits | |
| c3-10b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 103 credits | |
| stock.stroud.hold (stroud) | ElevenLabs voice "Charles - Entertaining Podcast Teacher", eleven_v4 | 4 December 2026, 28 credits | |
| stock.marr.call.merriman (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 29 credits | |
| stock.haverty.hold (haverty) | ElevenLabs voice "Nicola", eleven_v4 | 4 December 2026, 28 credits | |
| stock.marr.call.stroud (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 30 credits | |
| stock.lumley.hold (lumley) | ElevenLabs voice "Maly", eleven_v4 | 4 December 2026, 28 credits | |
| stock.yarrow.hold (yarrow) | ElevenLabs voice "Rachel - Young Energetic American Female", eleven_v4 | 4 December 2026, 28 credits | |
| stock.merriman.hold (merriman) | ElevenLabs voice "James A. Spillane - Narrator", eleven_v4 | 4 December 2026, 28 credits | |
| d3-01a.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 137 credits | |
| d3-01a.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 117 credits | |
| d3-01a.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 116 credits | |
| d3-01a.broken.paquin.01 (paquin) | ElevenLabs voice "Loyal - Conversational & Casual", eleven_v4 | 4 December 2026, 154 credits | |
| d3-01a.intake.kerekes.01 (kerekes) | ElevenLabs voice "Q. Patrick - Raspy, Trustworthy, Unpretentious", eleven_v4 | 4 December 2026, 89 credits | |
| d3-01a.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 154 credits | |
| d3-01a.broken.vachon.01 (vachon) | ElevenLabs voice "Ian F", eleven_v4 | 4 December 2026, 147 credits | |
| d3-01a.lead.kerekes.01 (kerekes) | ElevenLabs voice "Q. Patrick - Raspy, Trustworthy, Unpretentious", eleven_v4 | 4 December 2026, 158 credits | |
| d3-01a.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 128 credits | |
| d3-01a.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 129 credits | |
| d3-01a.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 277 credits | |
| d3-01a.broken.kerekes.01 (kerekes) | ElevenLabs voice "Q. Patrick - Raspy, Trustworthy, Unpretentious", eleven_v4 | 4 December 2026, 183 credits | |
| d3-01a.outcome.kerekes.01 (kerekes) | ElevenLabs voice "Q. Patrick - Raspy, Trustworthy, Unpretentious", eleven_v4 | 4 December 2026, 71 credits | |
| d3-01a.outcome.kerekes.03 (kerekes) | ElevenLabs voice "Q. Patrick - Raspy, Trustworthy, Unpretentious", eleven_v4 | 4 December 2026, 57 credits | |
| d3-01a.outcome.kerekes.02 (kerekes) | ElevenLabs voice "Q. Patrick - Raspy, Trustworthy, Unpretentious", eleven_v4 | 4 December 2026, 104 credits | |
| d3-01a.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 129 credits | |
| d3-01a.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 143 credits | |
| d3-01a.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 117 credits | |
| d3-01a.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 126 credits | |
| d3-01a.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 148 credits | |
| stock.achterberg.call.paquin (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 22 credits | |
| stock.paquin.hold (paquin) | ElevenLabs voice "Loyal - Conversational & Casual", eleven_v4 | 4 December 2026, 28 credits | |
| stock.vachon.hold (vachon) | ElevenLabs voice "Ian F", eleven_v4 | 4 December 2026, 28 credits | |
| d3-01b.intake.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 128 credits | |
| d3-01b.intake.annelise.01 (annelise) | ElevenLabs voice "Keane", eleven_v4 | 4 December 2026, 145 credits | |
| stock.achterberg.call.thorvaldson (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 26 credits | |
| stock.fiorillo.hold (fiorillo) | ElevenLabs voice "Fred - calm and instructive", eleven_v4 | 4 December 2026, 28 credits | |
| stock.achterberg.call.vachon (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 21 credits | |
| stock.thorvaldson.hold (thorvaldson) | ElevenLabs voice "Aubrey- Warm, Natural", eleven_v4 | 4 December 2026, 28 credits | |
| stock.kerekes.hold (kerekes) | ElevenLabs voice "Q. Patrick - Raspy, Trustworthy, Unpretentious", eleven_v4 | 4 December 2026, 28 credits | |
| d3-01b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 131 credits | |
| d3-01b.intake.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 137 credits | |
| d3-01b.outcome.annelise.02 (annelise) | ElevenLabs voice "Keane", eleven_v4 | 4 December 2026, 88 credits | |
| d3-01b.lead.annelise.01 (annelise) | ElevenLabs voice "Keane", eleven_v4 | 4 December 2026, 139 credits | |
| d3-01b.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 97 credits | |
| d3-01b.outcome.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 110 credits | |
| d3-01b.broken.annelise.01 (annelise) | ElevenLabs voice "Keane", eleven_v4 | 4 December 2026, 165 credits | |
| d3-01b.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 267 credits | |
| d3-01b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 69 credits | |
| d3-01b.broken.fontaine.01 (fontaine) | ElevenLabs voice "Rachelle -  warm, confident", eleven_v4 | 4 December 2026, 187 credits | |
| d3-01b.outcome.annelise.01 (annelise) | ElevenLabs voice "Keane", eleven_v4 | 4 December 2026, 91 credits | |
| stock.fontaine.hold (fontaine) | ElevenLabs voice "Rachelle -  warm, confident", eleven_v4 | 4 December 2026, 28 credits | |
| d3-01b.outcome.annelise.03 (annelise) | ElevenLabs voice "Keane", eleven_v4 | 4 December 2026, 77 credits | |
| d3-01b.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 195 credits | |
| d3-01b.outcome.ostrander.03 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 77 credits | |
| stock.osei.hold (osei) | ElevenLabs voice "Elizabeth - Warm, Friendly, Natural", eleven_v4 | 4 December 2026, 28 credits | |
| stock.annelise.hold (annelise) | ElevenLabs voice "Keane", eleven_v4 | 4 December 2026, 28 credits | |
| d3-01b.outcome.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 101 credits | |
| stock.marr.call.rioux (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 23 credits | |
| stock.marr.call.ogilvie (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 23 credits | |
| stock.marr.rest.defendant (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 52 credits | |
| stock.marr.call.fontaine (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 26 credits | |
| d3-02a.intake.nyberg.01 (nyberg) | ElevenLabs voice "Isaac - Friendly, Kind & Conversational", eleven_v4 | 4 December 2026, 92 credits | |
| d3-02a.lead.nyberg.01 (nyberg) | ElevenLabs voice "Isaac - Friendly, Kind & Conversational", eleven_v4 | 4 December 2026, 166 credits | |
| stock.rioux.hold (rioux) | ElevenLabs voice "Linda – Gentle Mom Storytime Voice", eleven_v4 | 4 December 2026, 28 credits | |
| d3-02a.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 135 credits | |
| d3-02a.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 113 credits | |
| d3-02a.opening.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 84 credits | |
| stock.ogilvie.hold (ogilvie) | ElevenLabs voice "Ashley Gordon - expressive, cool & clear", eleven_v4 | 4 December 2026, 28 credits | |
| d3-02a.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 143 credits | |
| d3-02a.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 100 credits | |
| d3-02a.outcome.nyberg.01 (nyberg) | ElevenLabs voice "Isaac - Friendly, Kind & Conversational", eleven_v4 | 4 December 2026, 110 credits | |
| d3-02a.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 117 credits | |
| d3-02a.broken.nyberg.01 (nyberg) | ElevenLabs voice "Isaac - Friendly, Kind & Conversational", eleven_v4 | 4 December 2026, 117 credits | |
| d3-02a.closing.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 62 credits | |
| d3-02a.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 225 credits | |
| d3-02a.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 90 credits | |
| d3-02a.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 110 credits | |
| d3-02a.outcome.nyberg.03 (nyberg) | ElevenLabs voice "Isaac - Friendly, Kind & Conversational", eleven_v4 | 4 December 2026, 57 credits | |
| d3-02a.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 125 credits | |
| d3-02a.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 117 credits | |
| d3-02a.outcome.nyberg.02 (nyberg) | ElevenLabs voice "Isaac - Friendly, Kind & Conversational", eleven_v4 | 4 December 2026, 83 credits | |
| d3-02b.broken.hartwell.01 (hartwell) | ElevenLabs voice "Greg Belanger", eleven_v4 | 4 December 2026, 156 credits | |
| d3-02b.broken.huxley.01 (huxley) | ElevenLabs voice "Anthony - Customer Service and Podcast", eleven_v4 | 4 December 2026, 202 credits | |
| d3-02b.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 52 credits | |
| d3-02b.intake.hartwell.01 (hartwell) | ElevenLabs voice "Greg Belanger", eleven_v4 | 4 December 2026, 89 credits | |
| d3-02b.intake.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 119 credits | |
| d3-02b.intake.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 111 credits | |
| d3-02b.lead.hartwell.01 (hartwell) | ElevenLabs voice "Greg Belanger", eleven_v4 | 4 December 2026, 146 credits | |
| d3-02b.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 89 credits | |
| d3-02b.outcome.hartwell.01 (hartwell) | ElevenLabs voice "Greg Belanger", eleven_v4 | 4 December 2026, 85 credits | |
| d3-02b.outcome.hartwell.02 (hartwell) | ElevenLabs voice "Greg Belanger", eleven_v4 | 4 December 2026, 71 credits | |
| d3-02b.outcome.hartwell.03 (hartwell) | ElevenLabs voice "Greg Belanger", eleven_v4 | 4 December 2026, 51 credits | |
| d3-02b.outcome.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 91 credits | |
| d3-02b.outcome.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 97 credits | |
| d3-02b.outcome.ostrander.03 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 82 credits | |
| d3-02b.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 250 credits | |
| d3-02b.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 141 credits | |
| d3-02b.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 158 credits | |
| d3-03a.broken.duchene.01 (duchene) | ElevenLabs voice "Kevin - Midwest Storyteller", eleven_v4 | 4 December 2026, 188 credits | |
| d3-03a.broken.gaudet.01 (gaudet) | ElevenLabs voice "Eddie - Good for everything", eleven_v4 | 4 December 2026, 181 credits | |
| d3-03a.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 66 credits | |
| d3-03a.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 152 credits | |
| d3-03a.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 85 credits | |
| d3-03a.intake.duchene.01 (duchene) | ElevenLabs voice "Kevin - Midwest Storyteller", eleven_v4 | 4 December 2026, 135 credits | |
| d3-03a.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 96 credits | |
| d3-03a.outcome.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 162 credits | |
| d3-03a.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 138 credits | |
| d3-03a.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 114 credits | |
| d3-03a.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 106 credits | |
| d3-03a.outcome.duchene.01 (duchene) | ElevenLabs voice "Kevin - Midwest Storyteller", eleven_v4 | 4 December 2026, 69 credits | |
| d3-03a.outcome.duchene.02 (duchene) | ElevenLabs voice "Kevin - Midwest Storyteller", eleven_v4 | 4 December 2026, 82 credits | |
| d3-03a.outcome.duchene.03 (duchene) | ElevenLabs voice "Kevin - Midwest Storyteller", eleven_v4 | 4 December 2026, 41 credits | |
| d3-03a.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 268 credits | |
| d3-03a.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 189 credits | |
| d3-03b.broken.sigurdson.01 (sigurdson) | ElevenLabs voice "Jim - Weathered, Calm Narrator", eleven_v4 | 4 December 2026, 211 credits | |
| d3-03b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 77 credits | |
| d3-03b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 128 credits | |
| d3-03b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 134 credits | |
| d3-03b.intake.ngozi.01 (ngozi) | ElevenLabs voice "Chinasa - Engaging Nigerian Educator", eleven_v4 | 4 December 2026, 119 credits | |
| d3-03b.lead.ngozi.01 (ngozi) | ElevenLabs voice "Chinasa - Engaging Nigerian Educator", eleven_v4 | 4 December 2026, 102 credits | |
| d3-03b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 95 credits | |
| d3-03b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 160 credits | |
| d3-03b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 118 credits | |
| d3-03b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 96 credits | |
| d3-03b.outcome.ngozi.01 (ngozi) | ElevenLabs voice "Chinasa - Engaging Nigerian Educator", eleven_v4 | 4 December 2026, 115 credits | |
| d3-03b.outcome.ngozi.02 (ngozi) | ElevenLabs voice "Chinasa - Engaging Nigerian Educator", eleven_v4 | 4 December 2026, 72 credits | |
| d3-03b.outcome.ngozi.03 (ngozi) | ElevenLabs voice "Chinasa - Engaging Nigerian Educator", eleven_v4 | 4 December 2026, 72 credits | |
| d3-03b.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 299 credits | |
| d3-03b.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 142 credits | |
| d3-03b.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 158 credits | |
| d3-04a.broken.achebe.01 (achebe) | ElevenLabs voice "Chris- Clear & Friendly", eleven_v4 | 4 December 2026, 183 credits | |
| d3-04a.broken.lindahl.01 (lindahl) | ElevenLabs voice "Brian R Faulkner", eleven_v4 | 4 December 2026, 187 credits | |
| d3-04a.closing.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 60 credits | |
| d3-04a.intake.achebe.01 (achebe) | ElevenLabs voice "Chris- Clear & Friendly", eleven_v4 | 4 December 2026, 182 credits | |
| d3-04a.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 134 credits | |
| d3-04a.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 122 credits | |
| d3-04a.lead.achebe.01 (achebe) | ElevenLabs voice "Chris- Clear & Friendly", eleven_v4 | 4 December 2026, 161 credits | |
| d3-04a.opening.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 98 credits | |
| d3-04a.outcome.achebe.01 (achebe) | ElevenLabs voice "Chris- Clear & Friendly", eleven_v4 | 4 December 2026, 146 credits | |
| d3-04a.outcome.achebe.02 (achebe) | ElevenLabs voice "Chris- Clear & Friendly", eleven_v4 | 4 December 2026, 125 credits | |
| d3-04a.outcome.achebe.03 (achebe) | ElevenLabs voice "Chris- Clear & Friendly", eleven_v4 | 4 December 2026, 89 credits | |
| d3-04a.outcome.achebe.04 (achebe) | ElevenLabs voice "Chris- Clear & Friendly", eleven_v4 | 4 December 2026, 106 credits | |
| d3-04a.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 166 credits | |
| d3-04a.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 100 credits | |
| d3-04a.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 137 credits | |
| d3-04a.outcome.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 85 credits | |
| d3-04a.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 146 credits | |
| d3-04a.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 122 credits | |
| d3-04a.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 123 credits | |
| d3-04a.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 76 credits | |
| d3-04b.broken.boucher.01 (boucher) | ElevenLabs voice "Bonnie - Warm, Expressive, Friendly", eleven_v4 | 4 December 2026, 191 credits | |
| d3-04b.broken.rasmussen.01 (rasmussen) | ElevenLabs voice "Alexander's Voice", eleven_v4 | 4 December 2026, 209 credits | |
| d3-04b.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 51 credits | |
| d3-04b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 166 credits | |
| d3-04b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 128 credits | |
| d3-04b.intake.rasmussen.01 (rasmussen) | ElevenLabs voice "Alexander's Voice", eleven_v4 | 4 December 2026, 127 credits | |
| d3-04b.lead.rasmussen.01 (rasmussen) | ElevenLabs voice "Alexander's Voice", eleven_v4 | 4 December 2026, 110 credits | |
| d3-04b.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 124 credits | |
| d3-04b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 152 credits | |
| d3-04b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 163 credits | |
| d3-04b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 129 credits | |
| d3-04b.outcome.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 121 credits | |
| d3-04b.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 110 credits | |
| d3-04b.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 137 credits | |
| d3-04b.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 110 credits | |
| d3-04b.outcome.rao.04 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 81 credits | |
| d3-04b.outcome.rasmussen.01 (rasmussen) | ElevenLabs voice "Alexander's Voice", eleven_v4 | 4 December 2026, 121 credits | |
| d3-04b.outcome.rasmussen.02 (rasmussen) | ElevenLabs voice "Alexander's Voice", eleven_v4 | 4 December 2026, 122 credits | |
| d3-04b.outcome.rasmussen.03 (rasmussen) | ElevenLabs voice "Alexander's Voice", eleven_v4 | 4 December 2026, 83 credits | |
| d3-04b.outcome.rasmussen.04 (rasmussen) | ElevenLabs voice "Alexander's Voice", eleven_v4 | 4 December 2026, 62 credits | |
| d3-05a.broken.lowry.01 (lowry) | ElevenLabs voice "Chrissy - Calm & Friendly", eleven_v4 | 4 December 2026, 178 credits | |
| d3-05a.broken.mercer.01 (mercer) | ElevenLabs voice "Coleton", eleven_v4 | 4 December 2026, 205 credits | |
| d3-05a.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 40 credits | |
| d3-05a.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 137 credits | |
| d3-05a.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 92 credits | |
| d3-05a.intake.mercer.01 (mercer) | ElevenLabs voice "Coleton", eleven_v4 | 4 December 2026, 166 credits | |
| d3-05a.lead.mercer.01 (mercer) | ElevenLabs voice "Coleton", eleven_v4 | 4 December 2026, 85 credits | |
| d3-05a.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 119 credits | |
| d3-05a.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 142 credits | |
| d3-05a.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 120 credits | |
| d3-05a.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 126 credits | |
| d3-05a.outcome.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 128 credits | |
| d3-05a.outcome.mercer.01 (mercer) | ElevenLabs voice "Coleton", eleven_v4 | 4 December 2026, 118 credits | |
| d3-05a.outcome.mercer.02 (mercer) | ElevenLabs voice "Coleton", eleven_v4 | 4 December 2026, 58 credits | |
| d3-05a.outcome.mercer.03 (mercer) | ElevenLabs voice "Coleton", eleven_v4 | 4 December 2026, 114 credits | |
| d3-05a.outcome.mercer.04 (mercer) | ElevenLabs voice "Coleton", eleven_v4 | 4 December 2026, 47 credits | |
| d3-05a.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 115 credits | |
| d3-05a.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 82 credits | |
| d3-05a.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 113 credits | |
| d3-05a.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 103 credits | |
| d3-05b.broken.gendron.01 (gendron) | ElevenLabs voice "JCPaquet - Narration", eleven_v4 | 4 December 2026, 218 credits | |
| d3-05b.closing.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 84 credits | |
| d3-05b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 200 credits | |
| d3-05b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 123 credits | |
| d3-05b.intake.gendron.01 (gendron) | ElevenLabs voice "JCPaquet - Narration", eleven_v4 | 4 December 2026, 228 credits | |
| d3-05b.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 203 credits | |
| d3-05b.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 140 credits | |
| d3-05b.opening.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 101 credits | |
| d3-05b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 161 credits | |
| d3-05b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 93 credits | |
| d3-05b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 141 credits | |
| d3-05b.outcome.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 138 credits | |
| d3-05b.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 139 credits | |
| d3-05b.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 112 credits | |
| d3-05b.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 79 credits | |
| d3-05b.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 66 credits | |
| d3-05b.outcome.gendron.01 (gendron) | ElevenLabs voice "JCPaquet - Narration", eleven_v4 | 4 December 2026, 104 credits | |
| d3-05b.outcome.gendron.02 (gendron) | ElevenLabs voice "JCPaquet - Narration", eleven_v4 | 4 December 2026, 120 credits | |
| d3-05b.outcome.gendron.03 (gendron) | ElevenLabs voice "JCPaquet - Narration", eleven_v4 | 4 December 2026, 62 credits | |
| d3-05b.outcome.gendron.04 (gendron) | ElevenLabs voice "JCPaquet - Narration", eleven_v4 | 4 December 2026, 84 credits | |
| d3-06a.broken.arcuri.01 (arcuri) | ElevenLabs voice "Bradley", eleven_v4 | 4 December 2026, 192 credits | |
| d3-06a.broken.kosik.01 (kosik) | ElevenLabs voice "Chillexandra", eleven_v4 | 4 December 2026, 243 credits | |
| d3-06a.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 75 credits | |
| d3-06a.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 127 credits | |
| d3-06a.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 165 credits | |
| d3-06a.intake.arcuri.01 (arcuri) | ElevenLabs voice "Bradley", eleven_v4 | 4 December 2026, 242 credits | |
| d3-06a.lead.arcuri.01 (arcuri) | ElevenLabs voice "Bradley", eleven_v4 | 4 December 2026, 119 credits | |
| d3-06a.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 128 credits | |
| d3-06a.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 142 credits | |
| d3-06a.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 137 credits | |
| d3-06a.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 135 credits | |
| d3-06a.outcome.arcuri.01 (arcuri) | ElevenLabs voice "Bradley", eleven_v4 | 4 December 2026, 112 credits | |
| d3-06a.outcome.arcuri.02 (arcuri) | ElevenLabs voice "Bradley", eleven_v4 | 4 December 2026, 48 credits | |
| d3-06a.outcome.arcuri.03 (arcuri) | ElevenLabs voice "Bradley", eleven_v4 | 4 December 2026, 67 credits | |
| d3-06a.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 103 credits | |
| d3-06a.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 91 credits | |
| d3-06a.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 76 credits | |
| d3-06b.broken.bellweather.01 (bellweather) | ElevenLabs voice "Dot", eleven_v4 | 4 December 2026, 180 credits | |
| d3-06b.broken.thibodeau.01 (thibodeau) | ElevenLabs voice "Jax - Warm, Relaxed & Engaging", eleven_v4 | 4 December 2026, 187 credits | |
| d3-06b.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 67 credits | |
| d3-06b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 236 credits | |
| d3-06b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 122 credits | |
| d3-06b.intake.bellweather.01 (bellweather) | ElevenLabs voice "Dot", eleven_v4 | 4 December 2026, 216 credits | |
| d3-06b.lead.bellweather.01 (bellweather) | ElevenLabs voice "Dot", eleven_v4 | 4 December 2026, 179 credits | |
| d3-06b.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 140 credits | |
| d3-06b.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 96 credits | |
| d3-06b.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 117 credits | |
| d3-06b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 103 credits | |
| d3-06b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 92 credits | |
| d3-06b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 116 credits | |
| d3-06b.outcome.bellweather.01 (bellweather) | ElevenLabs voice "Dot", eleven_v4 | 4 December 2026, 119 credits | |
| d3-06b.outcome.bellweather.02 (bellweather) | ElevenLabs voice "Dot", eleven_v4 | 4 December 2026, 112 credits | |
| d3-06b.outcome.bellweather.03 (bellweather) | ElevenLabs voice "Dot", eleven_v4 | 4 December 2026, 122 credits | |
| d3-06b.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 137 credits | |
| d3-06b.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 181 credits | |
| d3-06b.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 115 credits | |
| d3-07a.broken.pask.01 (pask) | ElevenLabs voice "Alex", eleven_v4 | 4 December 2026, 261 credits | |
| d3-07a.broken.tran.01 (tran) | ElevenLabs voice "Luke Nguyen", eleven_v4 | 4 December 2026, 216 credits | |
| d3-07a.closing.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 55 credits | |
| d3-07a.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 110 credits | |
| d3-07a.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 107 credits | |
| d3-07a.intake.tran.01 (tran) | ElevenLabs voice "Luke Nguyen", eleven_v4 | 4 December 2026, 226 credits | |
| d3-07a.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 147 credits | |
| d3-07a.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 130 credits | |
| d3-07a.opening.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 124 credits | |
| d3-07a.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 177 credits | |
| d3-07a.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 144 credits | |
| d3-07a.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 136 credits | |
| d3-07a.outcome.tran.01 (tran) | ElevenLabs voice "Luke Nguyen", eleven_v4 | 4 December 2026, 93 credits | |
| d3-07a.outcome.tran.02 (tran) | ElevenLabs voice "Luke Nguyen", eleven_v4 | 4 December 2026, 58 credits | |
| d3-07a.outcome.tran.03 (tran) | ElevenLabs voice "Luke Nguyen", eleven_v4 | 4 December 2026, 74 credits | |
| d3-07a.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 72 credits | |
| d3-07a.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 104 credits | |
| d3-07a.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 81 credits | |
| d3-10a.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026 | |
| d3-07a.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 108 credits | |
| stock.achebe.hold (achebe) | ElevenLabs voice "Chris- Clear & Friendly", eleven_v4 | 4 December 2026, 26 credits | |
| stock.achterberg.call.corwin (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 18 credits | |
| stock.achterberg.call.gaudet (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 21 credits | |
| stock.achterberg.call.holt (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 21 credits | |
| stock.achterberg.call.kasper (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 21 credits | |
| stock.achterberg.call.kosik (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 20 credits | |
| stock.achterberg.call.leclair (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 25 credits | |
| stock.achterberg.call.lowry (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 18 credits | |
| stock.achterberg.call.strachan (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 27 credits | |
| stock.achterberg.call.tobin (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 18 credits | |
| stock.arcuri.hold (arcuri) | ElevenLabs voice "Bradley", eleven_v4 | 4 December 2026, 26 credits | |
| stock.arnason.hold (arnason) | ElevenLabs voice "Katherine - Calm & Serious", eleven_v4 | 4 December 2026, 26 credits | |
| stock.asante.hold (asante) | ElevenLabs voice "Okoduwa O.", eleven_v4 | 4 December 2026, 26 credits | |
| stock.beaudry.hold (beaudry) | ElevenLabs voice "Nicola", eleven_v4 | 4 December 2026, 26 credits | |
| stock.bellweather.hold (bellweather) | ElevenLabs voice "Dot", eleven_v4 | 4 December 2026, 26 credits | |
| stock.boucher.hold (boucher) | ElevenLabs voice "Bonnie - Warm, Expressive, Friendly", eleven_v4 | 4 December 2026, 26 credits | |
| stock.cormier.hold (cormier) | ElevenLabs voice "Allison", eleven_v4 | 4 December 2026, 26 credits | |
| stock.corwin.hold (corwin) | ElevenLabs voice "Jason P. Worobec", eleven_v4 | 4 December 2026, 26 credits | |
| stock.crake.call.boucher (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 21 credits | |
| stock.crake.call.cormier (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 26 credits | |
| stock.crake.call.sefton (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 32 credits | |
| stock.demir.hold (demir) | ElevenLabs voice "SAG", eleven_v4 | 4 December 2026, 26 credits | |
| stock.duchene.hold (duchene) | ElevenLabs voice "Kevin - Midwest Storyteller", eleven_v4 | 4 December 2026, 26 credits | |
| stock.duquette.call.arnason (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 25 credits | |
| stock.duquette.call.beaudry (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 32 credits | |
| stock.duquette.call.ferrante (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 26 credits | |
| stock.duquette.call.holtby (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 25 credits | |
| stock.duquette.call.kowal (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 18 credits | |
| stock.duquette.call.lindahl (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 21 credits | |
| stock.duquette.call.mbeki (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 23 credits | |
| stock.duquette.call.mott (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 16 credits | |
| stock.duquette.call.vickery (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 27 credits | |
| stock.duquette.noFurther (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 33 credits | |
| stock.duquette.noFurther.t2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 33 credits | |
| stock.duquette.noFurther.t3 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 33 credits | |
| stock.duquette.object.hearsay (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 32 credits | |
| stock.duquette.object.hearsay.t2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 32 credits | |
| stock.duquette.object.hearsay.t3 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 32 credits | |
| stock.duquette.object.leading (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 32 credits | |
| stock.duquette.object.leading.t2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 32 credits | |
| stock.duquette.object.leading.t3 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 32 credits | |
| stock.duquette.object.relevance (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 34 credits | |
| stock.duquette.object.relevance.t2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 34 credits | |
| stock.duquette.object.relevance.t3 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 34 credits | |
| stock.duquette.object.speculation (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 36 credits | |
| stock.duquette.object.speculation.t2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 36 credits | |
| stock.duquette.object.speculation.t3 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 36 credits | |
| stock.duquette.rest.crown (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 44 credits | |
| stock.esposito.hold (esposito) | ElevenLabs voice "Angela", eleven_v4 | 4 December 2026, 26 credits | |
| stock.ferland.hold (ferland) | ElevenLabs voice "Dan- Friendly next door guy", eleven_v4 | 4 December 2026, 26 credits | |
| stock.ferrante.hold (ferrante) | ElevenLabs voice "Bella - Professional, Bright, Warm", eleven_v4 | 4 December 2026, 26 credits | |
| stock.gaudet.hold (gaudet) | ElevenLabs voice "Eddie - Good for everything", eleven_v4 | 4 December 2026, 26 credits | |
| stock.gendron.hold (gendron) | ElevenLabs voice "JCPaquet - Narration", eleven_v4 | 4 December 2026, 26 credits | |
| stock.hartwell.hold (hartwell) | ElevenLabs voice "Greg Belanger", eleven_v4 | 4 December 2026, 26 credits | |
| stock.holt.hold (holt) | ElevenLabs voice "Simone", eleven_v4 | 4 December 2026, 26 credits | |
| stock.huxley.hold (huxley) | ElevenLabs voice "Anthony - Customer Service and Podcast", eleven_v4 | 4 December 2026, 26 credits | |
| stock.isfeld.hold (isfeld) | ElevenLabs voice "Basalt - Calm & Friendly", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kasper.hold (kasper) | ElevenLabs voice "Matilda - Knowledgable, Professional", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kirby.hold (kirby) | ElevenLabs voice "Lauren A - Calm and Natural", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kosik.hold (kosik) | ElevenLabs voice "Chillexandra", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kowal.hold (kowal) | ElevenLabs voice "Monica - Comforting informative friend", eleven_v4 | 4 December 2026, 26 credits | |
| stock.lapointe.hold (lapointe) | ElevenLabs voice "Antoine", eleven_v4 | 4 December 2026, 26 credits | |
| stock.leclair.hold (leclair) | ElevenLabs voice "JM Campbell - Audiobooks & More", eleven_v4 | 4 December 2026, 26 credits | |
| stock.lindahl.hold (lindahl) | ElevenLabs voice "Brian R Faulkner", eleven_v4 | 4 December 2026, 26 credits | |
| stock.lowry.hold (lowry) | ElevenLabs voice "Chrissy - Calm & Friendly", eleven_v4 | 4 December 2026, 26 credits | |
| stock.marchetti.hold (marchetti) | ElevenLabs voice "Bernadette", eleven_v4 | 4 December 2026, 26 credits | |
| stock.marr.call.isfeld (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 21 credits | |
| stock.marr.call.sigurdson (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 22 credits | |
| stock.mehta.hold (mehta) | ElevenLabs voice "Shahid - Indian American Accent", eleven_v4 | 4 December 2026, 26 credits | |
| stock.mercer.hold (mercer) | ElevenLabs voice "Coleton", eleven_v4 | 4 December 2026, 26 credits | |
| stock.morin.hold (morin) | ElevenLabs voice "Brittney - Conversational and Fun", eleven_v4 | 4 December 2026, 26 credits | |
| stock.mott.hold (mott) | ElevenLabs voice "Xander - Casual & Expressive", eleven_v4 | 4 December 2026, 26 credits | |
| stock.nand.hold (nand) | ElevenLabs voice "Vincent Nijjar", eleven_v4 | 4 December 2026, 26 credits | |
| stock.ngozi.hold (ngozi) | ElevenLabs voice "Chinasa - Engaging Nigerian Educator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.nyberg.hold (nyberg) | ElevenLabs voice "Isaac - Friendly, Kind & Conversational", eleven_v4 | 4 December 2026, 26 credits | |
| stock.rasmussen.hold (rasmussen) | ElevenLabs voice "Alexander's Voice", eleven_v4 | 4 December 2026, 26 credits | |
| stock.rempel.hold (rempel) | ElevenLabs voice "Gwendolyn Hart", eleven_v4 | 4 December 2026, 26 credits | |
| stock.roux.hold (roux) | ElevenLabs voice "Martyna", eleven_v4 | 4 December 2026, 26 credits | |
| stock.sefton.hold (sefton) | ElevenLabs voice "Chris - Dry Sarcastic Sardonic Straight", eleven_v4 | 4 December 2026, 26 credits | |
| stock.sigurdson.hold (sigurdson) | ElevenLabs voice "Jim - Weathered, Calm Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.strachan.hold (strachan) | ElevenLabs voice "Jeff - Smooth Canadian", eleven_v4 | 4 December 2026, 26 credits | |
| stock.strand.call.esposito (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 23 credits | |
| stock.strand.call.huxley (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 18 credits | |
| stock.strand.call.kostash (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 21 credits | |
| stock.strand.call.thibodeau (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 24 credits | |
| stock.strand.call.vey (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 18 credits | |
| stock.synnott.hold (synnott) | ElevenLabs voice "Amber Casual, Lively, Expressive", eleven_v4 | 4 December 2026, 26 credits | |
| stock.tobin.hold (tobin) | ElevenLabs voice "George – Conversational Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.tremblay.hold (tremblay) | ElevenLabs voice "Jordan – Confident Male Social Creator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.ulrich.hold (ulrich) | ElevenLabs voice "Cathy - Education and Training", eleven_v4 | 4 December 2026, 26 credits | |
| stock.vey.hold (vey) | ElevenLabs voice "Nicolas", eleven_v4 | 4 December 2026, 26 credits | |
| stock.vigneault.hold (vigneault) | ElevenLabs voice "Rose - Gen Z & Upbeat", eleven_v4 | 4 December 2026, 26 credits | |
| stock.wollaston.hold (wollaston) | ElevenLabs voice "Victor - Documentary Voice", eleven_v4 | 4 December 2026, 26 credits | |
| d3-07a.outcome.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 142 credits | |
| d3-07a.outcome.tran.04 (tran) | ElevenLabs voice "Luke Nguyen", eleven_v4 | 4 December 2026, 67 credits | |
| d3-07b.broken.boyko.01 (boyko) | ElevenLabs voice "Chris", eleven_v4 | 4 December 2026, 185 credits | |
| d3-07b.broken.mahoney.01 (mahoney) | ElevenLabs voice "American Iron", eleven_v4 | 4 December 2026, 183 credits | |
| d3-07b.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 48 credits | |
| d3-07b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 145 credits | |
| d3-07b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 154 credits | |
| d3-07b.intake.boyko.01 (boyko) | ElevenLabs voice "Chris", eleven_v4 | 4 December 2026, 228 credits | |
| d3-07b.lead.boyko.01 (boyko) | ElevenLabs voice "Chris", eleven_v4 | 4 December 2026, 108 credits | |
| d3-07b.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 164 credits | |
| d3-07b.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 103 credits | |
| d3-07b.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 116 credits | |
| d3-07b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 84 credits | |
| d3-07b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 107 credits | |
| d3-07b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 117 credits | |
| d3-07b.outcome.boyko.01 (boyko) | ElevenLabs voice "Chris", eleven_v4 | 4 December 2026, 103 credits | |
| d3-07b.outcome.boyko.02 (boyko) | ElevenLabs voice "Chris", eleven_v4 | 4 December 2026, 27 credits | |
| d3-07b.outcome.boyko.03 (boyko) | ElevenLabs voice "Chris", eleven_v4 | 4 December 2026, 65 credits | |
| d3-07b.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 142 credits | |
| d3-07b.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 112 credits | |
| d3-07b.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 80 credits | |
| d3-08a.broken.ahlquist.01 (ahlquist) | ElevenLabs voice "Alden", eleven_v4 | 4 December 2026, 178 credits | |
| d3-08a.broken.osterberg.01 (osterberg) | ElevenLabs voice "David", eleven_v4 | 4 December 2026, 149 credits | |
| d3-08a.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 60 credits | |
| d3-08a.intake.ahlquist.01 (ahlquist) | ElevenLabs voice "Alden", eleven_v4 | 4 December 2026, 183 credits | |
| d3-08a.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 145 credits | |
| d3-08a.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 195 credits | |
| d3-08a.lead.ahlquist.01 (ahlquist) | ElevenLabs voice "Alden", eleven_v4 | 4 December 2026, 132 credits | |
| d3-08a.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 154 credits | |
| d3-08a.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 251 credits | |
| d3-08a.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 117 credits | |
| d3-08a.outcome.ahlquist.01 (ahlquist) | ElevenLabs voice "Alden", eleven_v4 | 4 December 2026, 95 credits | |
| d3-08a.outcome.ahlquist.02 (ahlquist) | ElevenLabs voice "Alden", eleven_v4 | 4 December 2026, 57 credits | |
| d3-08a.outcome.ahlquist.03 (ahlquist) | ElevenLabs voice "Alden", eleven_v4 | 4 December 2026, 75 credits | |
| d3-08a.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 138 credits | |
| d3-08a.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 140 credits | |
| d3-08a.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 140 credits | |
| d3-08a.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 100 credits | |
| d3-08a.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 82 credits | |
| d3-09b.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026 | |
| d3-08a.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 78 credits | |
| d3-08b.broken.wexford.01 (wexford) | ElevenLabs voice "Rusty Malone", eleven_v4 | 4 December 2026, 231 credits | |
| d3-08b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 42 credits | |
| d3-08b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 178 credits | |
| d3-08b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 185 credits | |
| d3-08b.intake.wexford.01 (wexford) | ElevenLabs voice "Rusty Malone", eleven_v4 | 4 December 2026, 195 credits | |
| d3-08b.lead.wexford.01 (wexford) | ElevenLabs voice "Rusty Malone", eleven_v4 | 4 December 2026, 116 credits | |
| d3-08b.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 220 credits | |
| d3-08b.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 240 credits | |
| d3-08b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 98 credits | |
| d3-08b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 183 credits | |
| d3-08b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 151 credits | |
| d3-08b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 145 credits | |
| d3-08b.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 255 credits | |
| d3-08b.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 242 credits | |
| d3-08b.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 155 credits | |
| d3-08b.outcome.wexford.01 (wexford) | ElevenLabs voice "Rusty Malone", eleven_v4 | 4 December 2026, 71 credits | |
| d3-08b.outcome.wexford.02 (wexford) | ElevenLabs voice "Rusty Malone", eleven_v4 | 4 December 2026, 67 credits | |
| d3-08b.outcome.wexford.03 (wexford) | ElevenLabs voice "Rusty Malone", eleven_v4 | 4 December 2026, 68 credits | |
| d3-09a.broken.sandhu.01 (sandhu) | ElevenLabs voice "Ash", eleven_v4 | 4 December 2026, 201 credits | |
| d3-09a.broken.wiebe.01 (wiebe) | ElevenLabs voice "Diego", eleven_v4 | 4 December 2026, 201 credits | |
| d3-09a.closing.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 54 credits | |
| d3-09a.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 112 credits | |
| d3-09a.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 242 credits | |
| d3-09a.intake.wiebe.01 (wiebe) | ElevenLabs voice "Diego", eleven_v4 | 4 December 2026, 216 credits | |
| d3-09a.lead.wiebe.01 (wiebe) | ElevenLabs voice "Diego", eleven_v4 | 4 December 2026, 128 credits | |
| d3-09a.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 148 credits | |
| d3-09a.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 193 credits | |
| d3-09a.opening.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 105 credits | |
| d3-09a.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 132 credits | |
| d3-09a.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 169 credits | |
| d3-09a.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 137 credits | |
| d3-09a.outcome.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 187 credits | |
| d3-09a.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 97 credits | |
| d3-09a.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 120 credits | |
| d3-09a.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 80 credits | |
| d3-09a.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 80 credits | |
| d3-09a.outcome.wiebe.01 (wiebe) | ElevenLabs voice "Diego", eleven_v4 | 4 December 2026, 103 credits | |
| d3-09a.outcome.wiebe.02 (wiebe) | ElevenLabs voice "Diego", eleven_v4 | 4 December 2026, 61 credits | |
| d3-09a.outcome.wiebe.03 (wiebe) | ElevenLabs voice "Diego", eleven_v4 | 4 December 2026, 42 credits | |
| d3-09a.outcome.wiebe.04 (wiebe) | ElevenLabs voice "Diego", eleven_v4 | 4 December 2026, 33 credits | |
| d3-09b.broken.kavanagh.01 (kavanagh) | ElevenLabs voice "Christopher the Calm", eleven_v4 | 4 December 2026, 204 credits | |
| d3-09b.broken.shaw.01 (shaw) | ElevenLabs voice "Lola", eleven_v4 | 4 December 2026, 175 credits | |
| d3-09b.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 70 credits | |
| d3-09b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 98 credits | |
| d3-09b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 208 credits | |
| d3-09b.intake.kavanagh.01 (kavanagh) | ElevenLabs voice "Christopher the Calm", eleven_v4 | 4 December 2026, 132 credits | |
| d3-09b.lead.kavanagh.01 (kavanagh) | ElevenLabs voice "Christopher the Calm", eleven_v4 | 4 December 2026, 113 credits | |
| d3-09b.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 182 credits | |
| d3-09b.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 174 credits | |
| d3-09b.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 89 credits | |
| d3-09b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 114 credits | |
| d3-09b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 137 credits | |
| d3-09b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 188 credits | |
| d3-09b.outcome.kavanagh.01 (kavanagh) | ElevenLabs voice "Christopher the Calm", eleven_v4 | 4 December 2026, 87 credits | |
| d3-09b.outcome.kavanagh.02 (kavanagh) | ElevenLabs voice "Christopher the Calm", eleven_v4 | 4 December 2026, 81 credits | |
| d3-09b.outcome.kavanagh.03 (kavanagh) | ElevenLabs voice "Christopher the Calm", eleven_v4 | 4 December 2026, 78 credits | |
| d3-09b.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 91 credits | |
| d3-09b.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 82 credits | |
| d3-10a.broken.faraday.01 (faraday) | ElevenLabs voice "Soap", eleven_v4 | 4 December 2026, 256 credits | |
| d3-10a.broken.hask.01 (hask) | ElevenLabs voice "Henry - Conversational, authoritative.", eleven_v4 | 4 December 2026, 179 credits | |
| d3-10a.broken.lou.01 (lou) | ElevenLabs voice "Romulus II", eleven_v4 | 4 December 2026, 143 credits | |
| d3-10a.closing.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 57 credits | |
| d3-10a.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 179 credits | |
| d3-10a.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 274 credits | |
| d3-10a.intake.faraday.01 (faraday) | ElevenLabs voice "Soap", eleven_v4 | 4 December 2026, 190 credits | |
| d3-10a.lead.faraday.01 (faraday) | ElevenLabs voice "Soap", eleven_v4 | 4 December 2026, 167 credits | |
| d3-10a.motion.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 63 credits | |
| d3-10a.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 283 credits | |
| d3-10a.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 233 credits | |
| d3-10a.opening.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 106 credits | |
| d3-10a.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 181 credits | |
| d3-10a.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 189 credits | |
| d3-10a.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 128 credits | |
| d3-10a.outcome.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 204 credits | |
| d3-10a.outcome.faraday.01 (faraday) | ElevenLabs voice "Soap", eleven_v4 | 4 December 2026, 81 credits | |
| d3-10a.outcome.faraday.02 (faraday) | ElevenLabs voice "Soap", eleven_v4 | 4 December 2026, 74 credits | |
| d3-10a.outcome.faraday.03 (faraday) | ElevenLabs voice "Soap", eleven_v4 | 4 December 2026, 43 credits | |
| d3-10a.outcome.faraday.04 (faraday) | ElevenLabs voice "Soap", eleven_v4 | 4 December 2026, 47 credits | |
| d3-10a.outcome.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 33 credits | |
| d3-10a.outcome.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 73 credits | |
| d3-10a.outcome.ostrander.03 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 75 credits | |
| d3-10a.outcome.ostrander.04 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 101 credits | |
| d3-10a.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 149 credits | |
| d3-10a.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 101 credits | |
| d3-10a.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 126 credits | |
| d3-10b.broken.corrigan.01 (corrigan) | ElevenLabs voice "Sloane - Bold and Polished", eleven_v4 | 4 December 2026, 215 credits | |
| d3-10b.broken.halloran.01 (halloran) | ElevenLabs voice "Mike - Multi Trade Expert", eleven_v4 | 4 December 2026, 185 credits | |
| d3-10b.broken.sadowski.01 (sadowski) | ElevenLabs voice "Jacob W", eleven_v4 | 4 December 2026, 159 credits | |
| d3-10b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 84 credits | |
| d3-10b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 263 credits | |
| d3-10b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 149 credits | |
| d3-10b.intake.corrigan.01 (corrigan) | ElevenLabs voice "Sloane - Bold and Polished", eleven_v4 | 4 December 2026, 202 credits | |
| d3-10b.intake.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 140 credits | |
| d3-10b.lead.corrigan.01 (corrigan) | ElevenLabs voice "Sloane - Bold and Polished", eleven_v4 | 4 December 2026, 125 credits | |
| d3-10b.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 143 credits | |
| d3-10b.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 234 credits | |
| d3-10b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 91 credits | |
| d3-10b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 136 credits | |
| d3-10b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 113 credits | |
| d3-10b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 146 credits | |
| d3-10b.outcome.corrigan.01 (corrigan) | ElevenLabs voice "Sloane - Bold and Polished", eleven_v4 | 4 December 2026, 131 credits | |
| d3-10b.outcome.corrigan.02 (corrigan) | ElevenLabs voice "Sloane - Bold and Polished", eleven_v4 | 4 December 2026, 95 credits | |
| d3-10b.outcome.corrigan.03 (corrigan) | ElevenLabs voice "Sloane - Bold and Polished", eleven_v4 | 4 December 2026, 68 credits | |
| d3-10b.outcome.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 97 credits | |
| d3-10b.outcome.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 88 credits | |
| d3-10b.outcome.ostrander.03 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026, 159 credits | |
| d3-10b.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 307 credits | |
| d3-10b.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 300 credits | |
| d3-10b.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 265 credits | |
| sc2-01.broken.kris.01 (kris) | ElevenLabs voice "Hussein", eleven_v4 | 4 December 2026, 147 credits | |
| sc2-01.closing.claim.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 134 credits | |
| sc2-01.closing.defence.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 134 credits | |
| sc2-01.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 161 credits | |
| sc2-01.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 138 credits | |
| sc2-01.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 139 credits | |
| sc2-01.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 184 credits | |
| sc2-01.lead.kris.01 (kris) | ElevenLabs voice "Hussein", eleven_v4 | 4 December 2026, 88 credits | |
| sc2-01.lead.toews.01 (toews) | ElevenLabs voice "chris", eleven_v4 | 4 December 2026, 97 credits | |
| sc2-01.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 80 credits | |
| sc2-01.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 54 credits | |
| sc2-01.motion.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 51 credits | |
| sc2-01.motion.bergeron.04 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 50 credits | |
| sc2-01.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 91 credits | |
| sc2-01.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 120 credits | |
| sc2-01.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 80 credits | |
| sc2-01.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 131 credits | |
| sc2-01.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 98 credits | |
| sc2-01.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 160 credits | |
| sc2-01.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 143 credits | |
| sc2-01.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 184 credits | |
| sc2-01.outcome.bergeron.04 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 221 credits | |
| sc2-01.outcome.bergeron.05 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 142 credits | |
| sc2-01.outcome.bergeron.06 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 4 December 2026, 126 credits | |
| sc2-01.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 103 credits | |
| sc2-01.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 80 credits | |
| sc2-01.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 104 credits | |
| sc2-01.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 120 credits | |
| sc2-01.outcome.kris.01 (kris) | ElevenLabs voice "Hussein", eleven_v4 | 4 December 2026, 106 credits | |
| sc2-01.outcome.kris.02 (kris) | ElevenLabs voice "Hussein", eleven_v4 | 4 December 2026, 87 credits | |
| sc2-01.outcome.kris.03 (kris) | ElevenLabs voice "Hussein", eleven_v4 | 4 December 2026, 74 credits | |
| sc2-01.outcome.toews.01 (toews) | ElevenLabs voice "chris", eleven_v4 | 4 December 2026, 84 credits | |
| sc2-02.broken.dmitri.01 (dmitri) | ElevenLabs voice "Joe Scott", eleven_v4 | 4 December 2026, 166 credits | |
| sc2-02.closing.claim.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 118 credits | |
| sc2-02.closing.defence.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 124 credits | |
| sc2-02.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 205 credits | |
| sc2-02.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 143 credits | |
| sc2-02.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 183 credits | |
| sc2-02.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 161 credits | |
| sc2-02.lead.anand.01 (anand) | ElevenLabs voice "Meena (the professor)", eleven_v4 | 4 December 2026, 102 credits | |
| sc2-02.lead.dmitri.01 (dmitri) | ElevenLabs voice "Joe Scott", eleven_v4 | 4 December 2026, 106 credits | |
| sc2-02.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 127 credits | |
| sc2-02.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 51 credits | |
| sc2-02.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 130 credits | |
| sc2-02.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 138 credits | |
| sc2-02.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 57 credits | |
| sc2-02.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 65 credits | |
| sc2-02.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 147 credits | |
| sc2-02.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 103 credits | |
| sc2-02.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 65 credits | |
| sc2-02.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 97 credits | |
| sc2-02.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 74 credits | |
| sc2-02.outcome.dmitri.01 (dmitri) | ElevenLabs voice "Joe Scott", eleven_v4 | 4 December 2026, 53 credits | |
| sc2-02.outcome.dmitri.02 (dmitri) | ElevenLabs voice "Joe Scott", eleven_v4 | 4 December 2026, 62 credits | |
| sc2-02.outcome.dmitri.03 (dmitri) | ElevenLabs voice "Joe Scott", eleven_v4 | 4 December 2026, 59 credits | |
| sc2-02.outcome.haverly.01 (haverly) | ElevenLabs voice "Amy", eleven_v4 | 4 December 2026, 80 credits | |
| sc2-02.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 225 credits | |
| sc2-02.outcome.okafor.07 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026 | |
| sc2-02.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 77 credits | |
| sc2-02.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 220 credits | |
| sc2-02.outcome.okafor.06 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026 | |
| sc2-02.outcome.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 200 credits | |
| sc2-02.outcome.okafor.05 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026 | |
| stock.achari.hold (achari) | ElevenLabs voice "Anjali", eleven_v4 | 4 December 2026, 26 credits | |
| stock.achterberg.call.anand (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 24 credits | |
| stock.achterberg.call.basaraba (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 23 credits | |
| stock.achterberg.call.haverly (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 19 credits | |
| stock.achterberg.call.ingersoll (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 24 credits | |
| stock.achterberg.call.moffat (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 24 credits | |
| stock.achterberg.call.osterberg (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 22 credits | |
| stock.achterberg.call.rennert (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 20 credits | |
| stock.achterberg.call.shaw (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 29 credits | |
| stock.achterberg.call.whitcombe (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 22 credits | |
| stock.ahlquist.hold (ahlquist) | ElevenLabs voice "Alden", eleven_v4 | 4 December 2026, 26 credits | |
| stock.anand.hold (anand) | ElevenLabs voice "Meena (the professor)", eleven_v4 | 4 December 2026, 26 credits | |
| stock.banerjee.hold (banerjee) | ElevenLabs voice "Nayna", eleven_v4 | 4 December 2026, 26 credits | |
| stock.basaraba.hold (basaraba) | ElevenLabs voice "Viktor", eleven_v4 | 4 December 2026, 26 credits | |
| stock.boyko.hold (boyko) | ElevenLabs voice "Chris", eleven_v4 | 4 December 2026, 26 credits | |
| stock.corrigan.hold (corrigan) | ElevenLabs voice "Sloane - Bold and Polished", eleven_v4 | 4 December 2026, 26 credits | |
| stock.crake.call.banerjee (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 22 credits | |
| stock.crake.call.esterhazy (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 29 credits | |
| stock.crake.call.mahoney (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 30 credits | |
| stock.crake.call.pasichnyk (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 25 credits | |
| stock.crake.call.toews (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 20 credits | |
| stock.dmitri.hold (dmitri) | ElevenLabs voice "Joe Scott", eleven_v4 | 4 December 2026, 26 credits | |
| stock.duquette.call.benedek (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 29 credits | |
| stock.duquette.call.fenwick (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 20 credits | |
| stock.duquette.call.hask (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 30 credits | |
| stock.duquette.call.kincaid (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 20 credits | |
| stock.duquette.call.lindqvist (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 22 credits | |
| stock.duquette.call.lou (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 13 credits | |
| stock.duquette.call.odell (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 17 credits | |
| stock.duquette.call.pask (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 17 credits | |
| stock.duquette.call.sandhu (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 20 credits | |
| stock.duquette.call.thiessen (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 21 credits | |
| stock.esterhazy.hold (esterhazy) | ElevenLabs voice "Gregory", eleven_v4 | 4 December 2026, 26 credits | |
| stock.faraday.hold (faraday) | ElevenLabs voice "Soap", eleven_v4 | 4 December 2026, 26 credits | |
| stock.fenwick.hold (fenwick) | ElevenLabs voice "Dusty Miller", eleven_v4 | 4 December 2026, 26 credits | |
| stock.gretchen.hold (gretchen) | ElevenLabs voice "Storyteller Mom", eleven_v4 | 4 December 2026, 26 credits | |
| stock.haldane.call.gretchen (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 22 credits | |
| stock.haldane.call.kris (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 24 credits | |
| stock.halloran.hold (halloran) | ElevenLabs voice "Mike - Multi Trade Expert", eleven_v4 | 4 December 2026, 26 credits | |
| stock.haverly.hold (haverly) | ElevenLabs voice "Amy", eleven_v4 | 4 December 2026, 26 credits | |
| stock.holowka.hold (holowka) | ElevenLabs voice "Tony", eleven_v4 | 4 December 2026, 26 credits | |
| stock.ingersoll.hold (ingersoll) | ElevenLabs voice "Mister Gruff", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kasprzak.hold (kasprzak) | ElevenLabs voice "Jacob L. - Instructional & Tutorial", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kaur.hold (kaur) | ElevenLabs voice "Megha Chopra", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kavanagh.hold (kavanagh) | ElevenLabs voice "Christopher the Calm", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kincaid.hold (kincaid) | ElevenLabs voice "Tiffany", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kris.hold (kris) | ElevenLabs voice "Hussein", eleven_v4 | 4 December 2026, 26 credits | |
| stock.lavigne.hold (lavigne) | ElevenLabs voice "Cathy", eleven_v4 | 4 December 2026, 26 credits | |
| stock.lindqvist.hold (lindqvist) | ElevenLabs voice "Simone", eleven_v4 | 4 December 2026, 26 credits | |
| stock.mahoney.hold (mahoney) | ElevenLabs voice "American Iron", eleven_v4 | 4 December 2026, 26 credits | |
| stock.marchand.hold (marchand) | ElevenLabs voice "Vincent W. Davis Voice", eleven_v4 | 4 December 2026, 26 credits | |
| stock.marr.call.halloran (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 21 credits | |
| stock.marr.call.marchand (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 21 credits | |
| stock.marr.call.raskin (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 20 credits | |
| stock.marr.call.sobczak (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 21 credits | |
| stock.marr.call.thorvaldson (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 24 credits | |
| stock.marr.call.tolliver (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 20 credits | |
| stock.marr.rest.plaintiff (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 48 credits | |
| stock.mulvaney.hold (mulvaney) | ElevenLabs voice "Seth", eleven_v4 | 4 December 2026, 26 credits | |
| stock.osterberg.hold (osterberg) | ElevenLabs voice "David", eleven_v4 | 4 December 2026, 26 credits | |
| stock.pasichnyk.hold (pasichnyk) | ElevenLabs voice "Lena - Relatable Mom", eleven_v4 | 4 December 2026, 26 credits | |
| stock.pask.hold (pask) | ElevenLabs voice "Alex", eleven_v4 | 4 December 2026, 26 credits | |
| stock.rennert.hold (rennert) | ElevenLabs voice "Mimi", eleven_v4 | 4 December 2026, 26 credits | |
| stock.sadowski.hold (sadowski) | ElevenLabs voice "Jacob W", eleven_v4 | 4 December 2026, 26 credits | |
| stock.sandhu.hold (sandhu) | ElevenLabs voice "Ash", eleven_v4 | 4 December 2026, 26 credits | |
| stock.shayla.hold (shayla) | ElevenLabs voice "Jill - Young Adult Fiction Audiobook", eleven_v4 | 4 December 2026, 26 credits | |
| stock.thiessen.hold (thiessen) | ElevenLabs voice "Laurie", eleven_v4 | 4 December 2026, 26 credits | |
| stock.toews.hold (toews) | ElevenLabs voice "chris", eleven_v4 | 4 December 2026, 26 credits | |
| stock.tolliver.hold (tolliver) | ElevenLabs voice "Grandpa Dave", eleven_v4 | 4 December 2026, 26 credits | |
| stock.tran.hold (tran) | ElevenLabs voice "Luke Nguyen", eleven_v4 | 4 December 2026, 26 credits | |
| stock.vukovic.hold (vukovic) | ElevenLabs voice "Yuli", eleven_v4 | 4 December 2026, 26 credits | |
| stock.whitcombe.hold (whitcombe) | ElevenLabs voice "Allison", eleven_v4 | 4 December 2026, 26 credits | |
| stock.wiebe.hold (wiebe) | ElevenLabs voice "Diego", eleven_v4 | 4 December 2026, 26 credits | |
| s4-01a.broken.brecken.01 (brecken) | ElevenLabs voice "Brian - Deep, Resonant and Comforting", eleven_v4 | 4 December 2026, 148 credits | |
| s4-01a.broken.marit.01 (marit) | ElevenLabs voice "Sarah - Mature, Reassuring, Confident", eleven_v4 | 4 December 2026, 150 credits | |
| s4-01a.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 80 credits | |
| s4-01a.intake.marit.01 (marit) | ElevenLabs voice "Sarah - Mature, Reassuring, Confident", eleven_v4 | 4 December 2026, 186 credits | |
| s4-01a.intake.marit.02 (marit) | ElevenLabs voice "Sarah - Mature, Reassuring, Confident", eleven_v4 | 4 December 2026, 75 credits | |
| s4-01a.lead.marit.01 (marit) | ElevenLabs voice "Sarah - Mature, Reassuring, Confident", eleven_v4 | 4 December 2026, 135 credits | |
| s4-01a.motion.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 59 credits | |
| s4-01a.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 209 credits | |
| s4-01a.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 179 credits | |
| s4-01a.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 132 credits | |
| s4-01a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 69 credits | |
| s4-01a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 64 credits | |
| s4-01a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 64 credits | |
| s4-01a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 60 credits | |
| s4-01a.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 100 credits | |
| s4-01a.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 193 credits | |
| s4-01a.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 164 credits | |
| s4-01a.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 146 credits | |
| s4-01a.outcome.marit.01 (marit) | ElevenLabs voice "Sarah - Mature, Reassuring, Confident", eleven_v4 | 4 December 2026, 86 credits | |
| s4-01a.outcome.marit.02 (marit) | ElevenLabs voice "Sarah - Mature, Reassuring, Confident", eleven_v4 | 4 December 2026, 95 credits | |
| s4-01a.outcome.marit.03 (marit) | ElevenLabs voice "Sarah - Mature, Reassuring, Confident", eleven_v4 | 4 December 2026, 43 credits | |
| s4-01a.outcome.marit.04 (marit) | ElevenLabs voice "Sarah - Mature, Reassuring, Confident", eleven_v4 | 4 December 2026, 68 credits | |
| s4-01b.broken.thackeray.01 (thackeray) | ElevenLabs voice "David - Podcast Host", eleven_v4 | 4 December 2026, 163 credits | |
| s4-01b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 125 credits | |
| s4-01b.intake.sabourin.01 (sabourin) | ElevenLabs voice "Nina's voice", eleven_v4 | 4 December 2026, 132 credits | |
| s4-01b.lead.sabourin.01 (sabourin) | ElevenLabs voice "Nina's voice", eleven_v4 | 4 December 2026, 107 credits | |
| s4-01b.motion.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 43 credits | |
| s4-01b.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 225 credits | |
| s4-01b.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 124 credits | |
| s4-01b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 120 credits | |
| s4-01b.outcome.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 87 credits | |
| s4-01b.outcome.marr.02 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 116 credits | |
| s4-01b.outcome.marr.03 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 71 credits | |
| s4-01b.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 222 credits | |
| s4-01b.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 148 credits | |
| s4-01b.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 166 credits | |
| s4-01b.outcome.sabourin.01 (sabourin) | ElevenLabs voice "Nina's voice", eleven_v4 | 4 December 2026, 77 credits | |
| s4-01b.outcome.sabourin.02 (sabourin) | ElevenLabs voice "Nina's voice", eleven_v4 | 4 December 2026, 69 credits | |
| s4-01b.outcome.sabourin.03 (sabourin) | ElevenLabs voice "Nina's voice", eleven_v4 | 4 December 2026, 58 credits | |
| s4-02a.broken.delahunt.01 (delahunt) | ElevenLabs voice "Manny - Mature New Yorker", eleven_v4 | 4 December 2026, 139 credits | |
| s4-02a.broken.mattila.01 (mattila) | ElevenLabs voice "Veda Sky – Fast Warm Customer Care Agent", eleven_v4 | 4 December 2026, 140 credits | |
| s4-02a.broken.tessa.01 (tessa) | ElevenLabs voice "Nichole - Warm, Bright, Relaxed", eleven_v4 | 4 December 2026, 150 credits | |
| s4-02a.closing.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 102 credits | |
| s4-02a.intake.tessa.01 (tessa) | ElevenLabs voice "Nichole - Warm, Bright, Relaxed", eleven_v4 | 4 December 2026, 121 credits | |
| s4-02a.intake.tessa.02 (tessa) | ElevenLabs voice "Nichole - Warm, Bright, Relaxed", eleven_v4 | 4 December 2026, 113 credits | |
| s4-02a.lead.tessa.01 (tessa) | ElevenLabs voice "Nichole - Warm, Bright, Relaxed", eleven_v4 | 4 December 2026, 139 credits | |
| s4-02a.motion.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 70 credits | |
| s4-02a.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 184 credits | |
| s4-02a.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 214 credits | |
| s4-02a.opening.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 137 credits | |
| s4-02a.outcome.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 90 credits | |
| s4-02a.outcome.duquette.02 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 71 credits | |
| s4-02a.outcome.duquette.03 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 70 credits | |
| s4-02a.outcome.tessa.01 (tessa) | ElevenLabs voice "Nichole - Warm, Bright, Relaxed", eleven_v4 | 4 December 2026, 77 credits | |
| s4-02a.outcome.tessa.02 (tessa) | ElevenLabs voice "Nichole - Warm, Bright, Relaxed", eleven_v4 | 4 December 2026, 73 credits | |
| s4-02a.outcome.tessa.03 (tessa) | ElevenLabs voice "Nichole - Warm, Bright, Relaxed", eleven_v4 | 4 December 2026, 80 credits | |
| s4-02a.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 67 credits | |
| s4-02a.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 177 credits | |
| s4-02a.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 107 credits | |
| s4-02b.broken.lockhart.01 (lockhart) | ElevenLabs voice "Max", eleven_v4 | 4 December 2026, 167 credits | |
| s4-02b.broken.okerlund.01 (okerlund) | ElevenLabs voice "Adam - Dominant, Firm", eleven_v4 | 4 December 2026, 220 credits | |
| s4-02b.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 135 credits | |
| s4-02b.intake.lockhart.01 (lockhart) | ElevenLabs voice "Max", eleven_v4 | 4 December 2026, 123 credits | |
| s4-02b.intake.lockhart.02 (lockhart) | ElevenLabs voice "Max", eleven_v4 | 4 December 2026, 132 credits | |
| s4-02b.lead.lockhart.01 (lockhart) | ElevenLabs voice "Max", eleven_v4 | 4 December 2026, 166 credits | |
| s4-02b.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 242 credits | |
| s4-02b.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 165 credits | |
| s4-02b.motion.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 63 credits | |
| s4-02b.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 192 credits | |
| s4-02b.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 291 credits | |
| s4-02b.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 130 credits | |
| s4-02b.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 93 credits | |
| s4-02b.outcome.lockhart.01 (lockhart) | ElevenLabs voice "Max", eleven_v4 | 4 December 2026, 97 credits | |
| s4-02b.outcome.lockhart.02 (lockhart) | ElevenLabs voice "Max", eleven_v4 | 4 December 2026, 97 credits | |
| s4-02b.outcome.lockhart.03 (lockhart) | ElevenLabs voice "Max", eleven_v4 | 4 December 2026, 114 credits | |
| s4-02b.outcome.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 105 credits | |
| s4-02b.outcome.strand.02 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 89 credits | |
| s4-02b.outcome.strand.03 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 64 credits | |
| s4-03a.broken.ekholm.01 (ekholm) | ElevenLabs voice "Aaron - Educational", eleven_v4 | 4 December 2026, 187 credits | |
| s4-03a.broken.jasper.01 (jasper) | ElevenLabs voice "Michael Bruce Currie", eleven_v4 | 4 December 2026, 172 credits | |
| s4-03a.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 125 credits | |
| s4-03a.intake.jasper.01 (jasper) | ElevenLabs voice "Michael Bruce Currie", eleven_v4 | 4 December 2026, 139 credits | |
| s4-03a.intake.jasper.02 (jasper) | ElevenLabs voice "Michael Bruce Currie", eleven_v4 | 4 December 2026, 89 credits | |
| s4-03a.lead.jasper.01 (jasper) | ElevenLabs voice "Michael Bruce Currie", eleven_v4 | 4 December 2026, 165 credits | |
| s4-03a.motion.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 63 credits | |
| s4-03a.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 185 credits | |
| s4-03a.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 190 credits | |
| s4-03a.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 156 credits | |
| s4-03a.outcome.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 91 credits | |
| s4-03a.outcome.achterberg.02 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 73 credits | |
| s4-03a.outcome.achterberg.03 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 84 credits | |
| s4-03a.outcome.jasper.01 (jasper) | ElevenLabs voice "Michael Bruce Currie", eleven_v4 | 4 December 2026, 95 credits | |
| s4-03a.outcome.jasper.02 (jasper) | ElevenLabs voice "Michael Bruce Currie", eleven_v4 | 4 December 2026, 93 credits | |
| s4-03a.outcome.jasper.03 (jasper) | ElevenLabs voice "Michael Bruce Currie", eleven_v4 | 4 December 2026, 84 credits | |
| s4-03a.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 70 credits | |
| s4-03a.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 182 credits | |
| s4-03a.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 141 credits | |
| s4-03b.broken.greer.01 (greer) | ElevenLabs voice "Maryanne", eleven_v4 | 4 December 2026, 134 credits | |
| s4-03b.broken.klassen.01 (klassen) | ElevenLabs voice "Carri Wohlwend", eleven_v4 | 4 December 2026, 143 credits | |
| s4-03b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 134 credits | |
| s4-03b.intake.greer.01 (greer) | ElevenLabs voice "Maryanne", eleven_v4 | 4 December 2026, 134 credits | |
| s4-03b.lead.greer.01 (greer) | ElevenLabs voice "Maryanne", eleven_v4 | 4 December 2026, 128 credits | |
| s4-03b.motion.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 52 credits | |
| s4-03b.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 238 credits | |
| s4-03b.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 217 credits | |
| s4-03b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 150 credits | |
| s4-03b.outcome.greer.01 (greer) | ElevenLabs voice "Maryanne", eleven_v4 | 4 December 2026, 106 credits | |
| s4-03b.outcome.greer.02 (greer) | ElevenLabs voice "Maryanne", eleven_v4 | 4 December 2026, 83 credits | |
| s4-03b.outcome.greer.03 (greer) | ElevenLabs voice "Maryanne", eleven_v4 | 4 December 2026, 67 credits | |
| s4-03b.outcome.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 98 credits | |
| s4-03b.outcome.marr.02 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 70 credits | |
| s4-03b.outcome.marr.03 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 80 credits | |
| s4-03b.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 205 credits | |
| s4-03b.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 135 credits | |
| s4-03b.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 200 credits | |
| s4-04a.broken.len.01 (len) | ElevenLabs voice "Jesse - Meditative", eleven_v4 | 4 December 2026, 140 credits | |
| s4-04a.broken.saskia.01 (saskia) | ElevenLabs voice "Bella - Audio Narrator", eleven_v4 | 4 December 2026, 107 credits | |
| s4-04a.closing.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 92 credits | |
| s4-04a.intake.saskia.01 (saskia) | ElevenLabs voice "Bella - Audio Narrator", eleven_v4 | 4 December 2026, 142 credits | |
| s4-04a.intake.saskia.02 (saskia) | ElevenLabs voice "Bella - Audio Narrator", eleven_v4 | 4 December 2026, 74 credits | |
| s4-04a.lead.saskia.01 (saskia) | ElevenLabs voice "Bella - Audio Narrator", eleven_v4 | 4 December 2026, 137 credits | |
| s4-04a.motion.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 49 credits | |
| s4-04a.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 182 credits | |
| s4-04a.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 216 credits | |
| s4-04a.opening.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 138 credits | |
| s4-04a.outcome.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 89 credits | |
| s4-04a.outcome.duquette.02 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 82 credits | |
| s4-04a.outcome.duquette.03 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 52 credits | |
| s4-04a.outcome.duquette.04 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 40 credits | |
| s4-04a.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 138 credits | |
| s4-04a.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 168 credits | |
| s4-04a.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 163 credits | |
| s4-04a.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 80 credits | |
| s4-04a.outcome.saskia.01 (saskia) | ElevenLabs voice "Bella - Audio Narrator", eleven_v4 | 4 December 2026, 67 credits | |
| s4-04a.outcome.saskia.02 (saskia) | ElevenLabs voice "Bella - Audio Narrator", eleven_v4 | 4 December 2026, 77 credits | |
| s4-04a.outcome.saskia.03 (saskia) | ElevenLabs voice "Bella - Audio Narrator", eleven_v4 | 4 December 2026, 77 credits | |
| s4-04a.outcome.saskia.04 (saskia) | ElevenLabs voice "Bella - Audio Narrator", eleven_v4 | 4 December 2026, 76 credits | |
| s4-04b.broken.gaetan.01 (gaetan) | ElevenLabs voice "Jeff - Narrator", eleven_v4 | 4 December 2026, 169 credits | |
| s4-04b.broken.remi.01 (remi) | ElevenLabs voice "Sam", eleven_v4 | 4 December 2026, 119 credits | |
| s4-04b.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 110 credits | |
| s4-04b.intake.remi.01 (remi) | ElevenLabs voice "Sam", eleven_v4 | 4 December 2026, 97 credits | |
| s4-04b.intake.remi.02 (remi) | ElevenLabs voice "Sam", eleven_v4 | 4 December 2026, 109 credits | |
| s4-04b.lead.remi.01 (remi) | ElevenLabs voice "Sam", eleven_v4 | 4 December 2026, 135 credits | |
| s4-04b.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 208 credits | |
| s4-04b.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 233 credits | |
| s4-04b.motion.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 48 credits | |
| s4-04b.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 102 credits | |
| s4-04b.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 251 credits | |
| s4-04b.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 129 credits | |
| s4-04b.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 160 credits | |
| s4-04b.outcome.remi.01 (remi) | ElevenLabs voice "Sam", eleven_v4 | 4 December 2026, 83 credits | |
| s4-04b.outcome.remi.02 (remi) | ElevenLabs voice "Sam", eleven_v4 | 4 December 2026, 76 credits | |
| s4-04b.outcome.remi.03 (remi) | ElevenLabs voice "Sam", eleven_v4 | 4 December 2026, 90 credits | |
| s4-04b.outcome.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 97 credits | |
| s4-04b.outcome.strand.02 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 84 credits | |
| s4-04b.outcome.strand.03 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 100 credits | |
| s4-05a.broken.kari.01 (kari) | ElevenLabs voice "Clara Louise - Clear, intimate, warm", eleven_v4 | 4 December 2026, 98 credits | |
| s4-05a.broken.rutger.01 (rutger) | ElevenLabs voice "Jim R - Thriller Narrator", eleven_v4 | 4 December 2026, 160 credits | |
| s4-05a.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 103 credits | |
| s4-05a.intake.rutger.01 (rutger) | ElevenLabs voice "Jim R - Thriller Narrator", eleven_v4 | 4 December 2026, 162 credits | |
| s4-05a.intake.rutger.02 (rutger) | ElevenLabs voice "Jim R - Thriller Narrator", eleven_v4 | 4 December 2026, 100 credits | |
| s4-05a.lead.rutger.01 (rutger) | ElevenLabs voice "Jim R - Thriller Narrator", eleven_v4 | 4 December 2026, 135 credits | |
| s4-05a.motion.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 44 credits | |
| s4-05a.motion.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 79 credits | |
| s4-05a.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 208 credits | |
| s4-05a.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 207 credits | |
| s4-05a.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 143 credits | |
| s4-05a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 125 credits | |
| s4-05a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 62 credits | |
| s4-05a.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 53 credits | |
| s4-05a.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 78 credits | |
| s4-05a.outcome.rutger.01 (rutger) | ElevenLabs voice "Jim R - Thriller Narrator", eleven_v4 | 4 December 2026, 82 credits | |
| s4-05a.outcome.rutger.02 (rutger) | ElevenLabs voice "Jim R - Thriller Narrator", eleven_v4 | 4 December 2026, 101 credits | |
| s4-05a.outcome.rutger.03 (rutger) | ElevenLabs voice "Jim R - Thriller Narrator", eleven_v4 | 4 December 2026, 64 credits | |
| s4-05a.outcome.rutger.04 (rutger) | ElevenLabs voice "Jim R - Thriller Narrator", eleven_v4 | 4 December 2026, 84 credits | |
| s4-05a.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 114 credits | |
| s4-05a.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 163 credits | |
| s4-05a.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 157 credits | |
| s4-05a.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 120 credits | |
| s4-05b.broken.calla.01 (calla) | ElevenLabs voice "Amelia", eleven_v4 | 4 December 2026, 112 credits | |
| s4-05b.broken.hartigan.01 (hartigan) | ElevenLabs voice "Big Jim Edwards", eleven_v4 | 4 December 2026, 141 credits | |
| s4-05b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 131 credits | |
| s4-05b.intake.calla.01 (calla) | ElevenLabs voice "Amelia", eleven_v4 | 4 December 2026, 129 credits | |
| s4-05b.intake.calla.02 (calla) | ElevenLabs voice "Amelia", eleven_v4 | 4 December 2026, 146 credits | |
| s4-05b.lead.calla.01 (calla) | ElevenLabs voice "Amelia", eleven_v4 | 4 December 2026, 115 credits | |
| s4-05b.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 177 credits | |
| s4-05b.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 151 credits | |
| s4-05b.motion.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 70 credits | |
| s4-05b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 144 credits | |
| s4-05b.outcome.calla.01 (calla) | ElevenLabs voice "Amelia", eleven_v4 | 4 December 2026, 115 credits | |
| s4-05b.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 263 credits | |
| s4-05b.outcome.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 118 credits | |
| sc2-02.motion.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 68 credits | |
| sc2-02.motion.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 4 December 2026, 77 credits | |
| stock.achterberg.call.ekholm (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 19 credits | |
| stock.achterberg.call.isla (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 19 credits | |
| stock.achterberg.call.pryor (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 20 credits | |
| stock.achterberg.call.sokol (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 19 credits | |
| stock.belisle.hold (belisle) | ElevenLabs voice "A. Michael Smith - iDJMic", eleven_v4 | 4 December 2026, 26 credits | |
| stock.bello.hold (bello) | ElevenLabs voice "Mama Adunni - Warm Nigerian Storyteller", eleven_v4 | 4 December 2026, 26 credits | |
| stock.boateng.hold (boateng) | ElevenLabs voice "funmi caim and friendly", eleven_v4 | 4 December 2026, 26 credits | |
| stock.brecken.hold (brecken) | ElevenLabs voice "Brian - Deep, Resonant and Comforting", eleven_v4 | 4 December 2026, 26 credits | |
| stock.crake.call.brecken (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 32 credits | |
| stock.crake.call.engquist (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 22 credits | |
| stock.crake.call.imrie (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 19 credits | |
| stock.crake.call.kari (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 22 credits | |
| stock.crake.call.paskal (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 24 credits | |
| stock.crake.call.pasternak (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 23 credits | |
| stock.crake.call.prystupa (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 25 credits | |
| stock.crake.call.wenzel (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 31 credits | |
| stock.delahunt.hold (delahunt) | ElevenLabs voice "Manny - Mature New Yorker", eleven_v4 | 4 December 2026, 26 credits | |
| stock.denis.hold (denis) | ElevenLabs voice "Ford", eleven_v4 | 4 December 2026, 26 credits | |
| stock.duquette.call.delahunt (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 33 credits | |
| stock.duquette.call.iskander (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 26 credits | |
| stock.duquette.call.len (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 19 credits | |
| stock.duquette.call.mabry (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 27 credits | |
| stock.duquette.call.mattila (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 29 credits | |
| stock.duquette.call.ostrowski (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 24 credits | |
| stock.duquette.call.rezaei (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 25 credits | |
| stock.ebbels.hold (ebbels) | ElevenLabs voice "Callah- Calm & Social Media Friendly", eleven_v4 | 4 December 2026, 26 credits | |
| stock.ekholm.hold (ekholm) | ElevenLabs voice "Aaron - Educational", eleven_v4 | 4 December 2026, 26 credits | |
| stock.engquist.hold (engquist) | ElevenLabs voice "Justin - Narration, YouTube, Audiobooks", eleven_v4 | 4 December 2026, 26 credits | |
| stock.feist.call.dmitri (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 22 credits | |
| stock.feist.call.shayla (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026, 21 credits | |
| stock.fenske.hold (fenske) | ElevenLabs voice "Cainin voice", eleven_v4 | 4 December 2026, 26 credits | |
| stock.gaetan.hold (gaetan) | ElevenLabs voice "Jeff - Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.greer.hold (greer) | ElevenLabs voice "Maryanne", eleven_v4 | 4 December 2026, 26 credits | |
| stock.imrie.hold (imrie) | ElevenLabs voice "Gerard", eleven_v4 | 4 December 2026, 26 credits | |
| stock.iskander.hold (iskander) | ElevenLabs voice "Bryan - Calm, Warm Tech Explainer", eleven_v4 | 4 December 2026, 26 credits | |
| stock.isla.hold (isla) | ElevenLabs voice "Sweet Ivy", eleven_v4 | 4 December 2026, 26 credits | |
| stock.jasper.hold (jasper) | ElevenLabs voice "Michael Bruce Currie", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kari.hold (kari) | ElevenLabs voice "Clara Louise - Clear, intimate, warm", eleven_v4 | 4 December 2026, 26 credits | |
| stock.klassen.hold (klassen) | ElevenLabs voice "Carri Wohlwend", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kovach.hold (kovach) | ElevenLabs voice "Petr - Mature Russian-accented English", eleven_v4 | 4 December 2026, 26 credits | |
| stock.kyla.hold (kyla) | ElevenLabs voice "Elodie - Bubbly & Upbeat Social Media", eleven_v4 | 4 December 2026, 26 credits | |
| stock.lakhani.hold (lakhani) | ElevenLabs voice "Naresh - Calm and Corporate", eleven_v4 | 4 December 2026, 26 credits | |
| stock.len.hold (len) | ElevenLabs voice "Jesse - Meditative", eleven_v4 | 4 December 2026, 26 credits | |
| stock.lockhart.hold (lockhart) | ElevenLabs voice "Max", eleven_v4 | 4 December 2026, 26 credits | |
| stock.mabry.hold (mabry) | ElevenLabs voice "Hoa - Warm, Natural & Engaging Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.maeve.hold (maeve) | ElevenLabs voice "Katie - Expressive Audiobook Storyteller", eleven_v4 | 4 December 2026, 26 credits | |
| stock.marit.hold (marit) | ElevenLabs voice "Sarah - Mature, Reassuring, Confident", eleven_v4 | 4 December 2026, 26 credits | |
| stock.marr.call.ebbels (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 20 credits | |
| stock.marr.call.klassen (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 24 credits | |
| stock.marr.call.quenneville (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 31 credits | |
| stock.marr.call.thackeray (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 27 credits | |
| stock.marr.call.thursby (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 27 credits | |
| stock.marr.call.voth (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 24 credits | |
| stock.mattila.hold (mattila) | ElevenLabs voice "Veda Sky – Fast Warm Customer Care Agent", eleven_v4 | 4 December 2026, 26 credits | |
| stock.nyambura.hold (nyambura) | ElevenLabs voice "Sunshine", eleven_v4 | 4 December 2026, 26 credits | |
| stock.nyquist.hold (nyquist) | ElevenLabs voice "Paul - Calm Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.oduro.hold (oduro) | ElevenLabs voice "AmaraUg - Calm and Educative", eleven_v4 | 4 December 2026, 26 credits | |
| stock.okerlund.hold (okerlund) | ElevenLabs voice "Adam - Dominant, Firm", eleven_v4 | 4 December 2026, 26 credits | |
| stock.opal.hold (opal) | ElevenLabs voice "Tracey", eleven_v4 | 4 December 2026, 26 credits | |
| stock.ostrowski.hold (ostrowski) | ElevenLabs voice "Darren - Calm, Friendly, Warm", eleven_v4 | 4 December 2026, 26 credits | |
| stock.paskal.hold (paskal) | ElevenLabs voice "Alice", eleven_v4 | 4 December 2026, 26 credits | |
| stock.pasternak.hold (pasternak) | ElevenLabs voice "Natasha - Russian Accent", eleven_v4 | 4 December 2026, 26 credits | |
| stock.petley.hold (petley) | ElevenLabs voice "Vikky - Meditative", eleven_v4 | 4 December 2026, 26 credits | |
| stock.pryor.hold (pryor) | ElevenLabs voice "Dovvy west coast Canada/USA", eleven_v4 | 4 December 2026, 26 credits | |
| stock.prystupa.hold (prystupa) | ElevenLabs voice "Jon Peters - Confident, Gravely, Old", eleven_v4 | 4 December 2026, 26 credits | |
| stock.quenneville.hold (quenneville) | ElevenLabs voice "Owen - Calm, Trustworthy Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.rahimi.hold (rahimi) | ElevenLabs voice "Romana", eleven_v4 | 4 December 2026, 26 credits | |
| stock.remi.hold (remi) | ElevenLabs voice "Sam", eleven_v4 | 4 December 2026, 26 credits | |
| stock.rezaei.hold (rezaei) | ElevenLabs voice "Hassan (Pro) - Warm and patient", eleven_v4 | 4 December 2026, 26 credits | |
| stock.rusk.hold (rusk) | ElevenLabs voice "Russell Brooks Thriller Author", eleven_v4 | 4 December 2026, 26 credits | |
| stock.rutger.hold (rutger) | ElevenLabs voice "Jim R - Thriller Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.sabourin.hold (sabourin) | ElevenLabs voice "Nina's voice", eleven_v4 | 4 December 2026, 26 credits | |
| stock.saskia.hold (saskia) | ElevenLabs voice "Bella - Audio Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.sokol.hold (sokol) | ElevenLabs voice "Founder lisa", eleven_v4 | 4 December 2026, 26 credits | |
| stock.strand.call.gaetan (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 21 credits | |
| stock.strand.call.okerlund (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 22 credits | |
| stock.strand.call.petley (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 20 credits | |
| stock.strand.call.thibert (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 24 credits | |
| stock.strand.call.thorburn (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 22 credits | |
| stock.strand.call.vasko (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 21 credits | |
| stock.tessa.hold (tessa) | ElevenLabs voice "Nichole - Warm, Bright, Relaxed", eleven_v4 | 4 December 2026, 26 credits | |
| stock.thackeray.hold (thackeray) | ElevenLabs voice "David - Podcast Host", eleven_v4 | 4 December 2026, 26 credits | |
| stock.thibert.hold (thibert) | ElevenLabs voice "Celeste AI Voice", eleven_v4 | 4 December 2026, 26 credits | |
| stock.thorburn.hold (thorburn) | ElevenLabs voice "Brian McManaman", eleven_v4 | 4 December 2026, 26 credits | |
| stock.thursby.hold (thursby) | ElevenLabs voice "Sheldon - Authoritative & Confident", eleven_v4 | 4 December 2026, 26 credits | |
| stock.vasko.hold (vasko) | ElevenLabs voice "Ted X - Crisp, Modern Commercial & Ad", eleven_v4 | 4 December 2026, 26 credits | |
| stock.voth.hold (voth) | ElevenLabs voice "Johnny B - Mature Male Calm Confident", eleven_v4 | 4 December 2026, 26 credits | |
| stock.wenzel.hold (wenzel) | ElevenLabs voice "Carrie: Fun and Professional", eleven_v4 | 4 December 2026, 26 credits | |
| stock.wojcik.hold (wojcik) | ElevenLabs voice "Brett - Clear Articulate Intelligent", eleven_v4 | 4 December 2026, 26 credits | |
| s4-05b.outcome.calla.02 (calla) | ElevenLabs voice "Amelia", eleven_v4 | 4 December 2026, 75 credits | |
| s4-05b.outcome.calla.03 (calla) | ElevenLabs voice "Amelia", eleven_v4 | 4 December 2026, 90 credits | |
| s4-05b.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 146 credits | |
| s4-05b.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 251 credits | |
| s4-05b.outcome.marr.02 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 88 credits | |
| s4-05b.outcome.marr.03 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 93 credits | |
| s4-06a.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 160 credits | |
| s4-06a.dissent.holmgren.01 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 173 credits | |
| s4-06a.dissent.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 181 credits | |
| s4-06a.intake.luc.01 (luc) | ElevenLabs voice "Dante", eleven_v4 | 4 December 2026, 152 credits | |
| s4-06a.intake.luc.02 (luc) | ElevenLabs voice "Dante", eleven_v4 | 4 December 2026, 143 credits | |
| s4-06a.lead.luc.01 (luc) | ElevenLabs voice "Dante", eleven_v4 | 4 December 2026, 124 credits | |
| s4-06a.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 133 credits | |
| s4-06a.outcome.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 105 credits | |
| s4-06a.outcome.achterberg.02 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 86 credits | |
| s4-06a.outcome.achterberg.03 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 83 credits | |
| s4-06a.outcome.luc.01 (luc) | ElevenLabs voice "Dante", eleven_v4 | 4 December 2026, 102 credits | |
| s4-06a.outcome.luc.02 (luc) | ElevenLabs voice "Dante", eleven_v4 | 4 December 2026, 114 credits | |
| s4-06a.outcome.luc.03 (luc) | ElevenLabs voice "Dante", eleven_v4 | 4 December 2026, 90 credits | |
| s4-06a.outcome.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 114 credits | |
| s4-06a.outcome.strathearn.02 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 171 credits | |
| s4-06a.outcome.strathearn.03 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 47 credits | |
| s4-08a.outcome.strathearn.02 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026 | |
| s4-06a.question.holmgren.01 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 192 credits | |
| s4-06a.question.holmgren.02 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 116 credits | |
| s4-06a.question.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 104 credits | |
| s4-06a.question.strathearn.02 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 145 credits | |
| s4-06b.closing.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 140 credits | |
| s4-06b.dissent.kalsi.01 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 188 credits | |
| s4-06b.dissent.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 161 credits | |
| s4-06b.intake.gilles.01 (gilles) | ElevenLabs voice "Al Farmer professional voice clone", eleven_v4 | 4 December 2026, 127 credits | |
| s4-06b.intake.gilles.02 (gilles) | ElevenLabs voice "Al Farmer professional voice clone", eleven_v4 | 4 December 2026, 118 credits | |
| s4-06b.lead.gilles.01 (gilles) | ElevenLabs voice "Al Farmer professional voice clone", eleven_v4 | 4 December 2026, 102 credits | |
| s4-06b.opening.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 144 credits | |
| s4-06b.outcome.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 119 credits | |
| s4-06b.outcome.duquette.02 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 86 credits | |
| s4-06b.outcome.duquette.03 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 87 credits | |
| s4-06b.outcome.gilles.01 (gilles) | ElevenLabs voice "Al Farmer professional voice clone", eleven_v4 | 4 December 2026, 53 credits | |
| s4-06b.outcome.gilles.02 (gilles) | ElevenLabs voice "Al Farmer professional voice clone", eleven_v4 | 4 December 2026, 101 credits | |
| s4-06b.outcome.gilles.03 (gilles) | ElevenLabs voice "Al Farmer professional voice clone", eleven_v4 | 4 December 2026, 69 credits | |
| s4-06b.outcome.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 46 credits | |
| s4-06b.outcome.strathearn.02 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 134 credits | |
| s4-06b.outcome.strathearn.03 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 79 credits | |
| s4-06b.question.kalsi.01 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 94 credits | |
| s4-06b.question.kalsi.02 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 108 credits | |
| s4-06b.question.kalsi.03 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 76 credits | |
| s4-06b.question.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 95 credits | |
| s4-06b.question.strathearn.02 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 109 credits | |
| s4-07a.broken.rusnak.01 (rusnak) | ElevenLabs voice "Frederick - Old Gnarly Narrator", eleven_v4 | 4 December 2026, 209 credits | |
| s4-07a.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 187 credits | |
| s4-07a.dissent.holmgren.01 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 179 credits | |
| s4-07a.dissent.kalsi.01 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 174 credits | |
| s4-07a.intake.gaudry.01 (gaudry) | ElevenLabs voice "Don Boucher", eleven_v4 | 4 December 2026, 203 credits | |
| s4-07a.intake.gaudry.02 (gaudry) | ElevenLabs voice "Don Boucher", eleven_v4 | 4 December 2026, 100 credits | |
| s4-07a.lead.gaudry.01 (gaudry) | ElevenLabs voice "Don Boucher", eleven_v4 | 4 December 2026, 167 credits | |
| s4-07a.motion.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 70 credits | |
| s4-07a.motion.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 45 credits | |
| s4-07a.motion.holmgren.01 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 132 credits | |
| s4-07a.motion.holmgren.02 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 172 credits | |
| s4-07a.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 163 credits | |
| s4-07a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 79 credits | |
| s4-07a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 95 credits | |
| s4-07a.outcome.gaudry.01 (gaudry) | ElevenLabs voice "Don Boucher", eleven_v4 | 4 December 2026, 149 credits | |
| s4-07a.outcome.gaudry.02 (gaudry) | ElevenLabs voice "Don Boucher", eleven_v4 | 4 December 2026, 176 credits | |
| s4-07a.outcome.holmgren.01 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 119 credits | |
| s4-07a.outcome.holmgren.02 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 47 credits | |
| s4-07a.question.holmgren.01 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 128 credits | |
| s4-07a.question.holmgren.02 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 118 credits | |
| s4-07a.question.kalsi.01 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 117 credits | |
| s4-07a.question.kalsi.02 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 123 credits | |
| s4-07a.question.kalsi.03 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 97 credits | |
| s4-07b.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 241 credits | |
| s4-07b.dissent.holmgren.01 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 146 credits | |
| s4-07b.dissent.kalsi.01 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 192 credits | |
| s4-07b.dissent.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 181 credits | |
| s4-07b.intake.babineau.01 (babineau) | ElevenLabs voice "Deborah - Trustworthy, confident", eleven_v4 | 4 December 2026, 139 credits | |
| s4-07b.intake.babineau.02 (babineau) | ElevenLabs voice "Deborah - Trustworthy, confident", eleven_v4 | 4 December 2026, 82 credits | |
| s4-07b.lead.babineau.01 (babineau) | ElevenLabs voice "Deborah - Trustworthy, confident", eleven_v4 | 4 December 2026, 157 credits | |
| s4-07b.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 174 credits | |
| s4-07b.outcome.babineau.01 (babineau) | ElevenLabs voice "Deborah - Trustworthy, confident", eleven_v4 | 4 December 2026, 108 credits | |
| s4-07b.outcome.babineau.02 (babineau) | ElevenLabs voice "Deborah - Trustworthy, confident", eleven_v4 | 4 December 2026, 112 credits | |
| s4-07b.outcome.babineau.03 (babineau) | ElevenLabs voice "Deborah - Trustworthy, confident", eleven_v4 | 4 December 2026, 150 credits | |
| s4-07b.outcome.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 140 credits | |
| s4-07b.outcome.strand.02 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 126 credits | |
| s4-07b.outcome.strand.03 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026, 120 credits | |
| s4-07b.outcome.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 106 credits | |
| s4-07b.outcome.strathearn.02 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 103 credits | |
| s4-07b.outcome.strathearn.03 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 54 credits | |
| s4-07b.question.holmgren.01 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 155 credits | |
| s4-07b.question.holmgren.02 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 124 credits | |
| s4-07b.question.kalsi.01 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 165 credits | |
| s4-07b.question.kalsi.02 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 88 credits | |
| s4-07b.question.kalsi.03 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 74 credits | |
| s4-07b.question.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 157 credits | |
| s4-07b.question.strathearn.02 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 131 credits | |
| s4-08a.broken.hask.01 (hask) | ElevenLabs voice "Henry - Conversational, authoritative.", eleven_v4 | 4 December 2026, 280 credits | |
| s4-08a.broken.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026, 211 credits | |
| s4-08a.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 198 credits | |
| s4-08a.dissent.kalsi.01 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 139 credits | |
| s4-08a.dissent.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 153 credits | |
| s4-08a.intake.darnell.01 (darnell) | ElevenLabs voice "Alaric - Intense and Measured", eleven_v4 | 4 December 2026, 204 credits | |
| s4-08a.intake.darnell.02 (darnell) | ElevenLabs voice "Alaric - Intense and Measured", eleven_v4 | 4 December 2026, 102 credits | |
| s4-08a.lead.darnell.01 (darnell) | ElevenLabs voice "Alaric - Intense and Measured", eleven_v4 | 4 December 2026, 172 credits | |
| s4-08a.motion.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 120 credits | |
| s4-08a.motion.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 25 credits | |
| s4-08a.motion.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 177 credits | |
| s4-08a.motion.strathearn.02 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 160 credits | |
| s4-08a.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 158 credits | |
| s4-08a.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 192 credits | |
| s4-08a.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 143 credits | |
| s4-08a.outcome.darnell.01 (darnell) | ElevenLabs voice "Alaric - Intense and Measured", eleven_v4 | 4 December 2026, 164 credits | |
| s4-08a.outcome.darnell.02 (darnell) | ElevenLabs voice "Alaric - Intense and Measured", eleven_v4 | 4 December 2026, 171 credits | |
| s4-08a.outcome.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 127 credits | |
| s4-08a.question.kalsi.01 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 138 credits | |
| s4-08a.question.kalsi.02 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 133 credits | |
| s4-08a.question.kalsi.03 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026, 101 credits | |
| s4-08a.question.strathearn.01 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 115 credits | |
| s4-08a.question.strathearn.02 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 121 credits | |
| s4-08b.broken.hask.01 (hask) | ElevenLabs voice "Henry - Conversational, authoritative.", eleven_v4 | 4 December 2026, 240 credits | |
| s4-08b.broken.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026, 207 credits | |
| s4-08b.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 137 credits | |
| s4-08b.intake.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026, 95 credits | |
| s4-08b.intake.reyes.02 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026, 174 credits | |
| s4-08b.lead.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026, 143 credits | |
| s4-08b.motion.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 85 credits | |
| s4-08b.motion.achterberg.02 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 28 credits | |
| s4-08b.motion.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 236 credits | |
| s4-08b.motion.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 165 credits | |
| s4-08b.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 155 credits | |
| s4-08b.outcome.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 146 credits | |
| s4-08b.outcome.achterberg.02 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 105 credits | |
| s4-08b.outcome.achterberg.03 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 91 credits | |
| s4-08b.outcome.achterberg.04 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 128 credits | |
| s4-08b.outcome.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026, 143 credits | |
| s4-08b.outcome.reyes.02 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026, 134 credits | |
| s4-08b.outcome.reyes.03 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026, 95 credits | |
| s4-08b.outcome.reyes.04 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026, 135 credits | |
| s4-08b.outcome.venn.01 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 127 credits | |
| s4-08b.outcome.venn.02 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 179 credits | |
| s4-08b.outcome.venn.03 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 159 credits | |
| s4-08b.outcome.venn.04 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 4 December 2026, 130 credits | |
| sc3-01.broken.arlen.01 (arlen) | ElevenLabs voice "Justin (friendly midwest)", eleven_v4 | 4 December 2026, 201 credits | |
| sc3-01.closing.claim.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 157 credits | |
| sc3-01.closing.defence.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 171 credits | |
| sc3-01.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 141 credits | |
| sc3-01.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 238 credits | |
| sc3-01.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 137 credits | |
| sc3-01.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 220 credits | |
| sc3-01.lead.arlen.01 (arlen) | ElevenLabs voice "Justin (friendly midwest)", eleven_v4 | 4 December 2026, 104 credits | |
| sc3-01.lead.lukas.01 (lukas) | ElevenLabs voice "Jojo", eleven_v4 | 4 December 2026, 98 credits | |
| sc3-01.motion.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 89 credits | |
| sc3-01.motion.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 83 credits | |
| sc3-01.motion.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 90 credits | |
| sc3-01.motion.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 113 credits | |
| sc3-01.opening.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 167 credits | |
| sc3-01.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 146 credits | |
| sc3-01.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 97 credits | |
| sc3-01.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 88 credits | |
| sc3-01.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 85 credits | |
| sc3-01.outcome.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 95 credits | |
| sc3-01.outcome.arlen.01 (arlen) | ElevenLabs voice "Justin (friendly midwest)", eleven_v4 | 4 December 2026, 121 credits | |
| sc3-01.outcome.arlen.02 (arlen) | ElevenLabs voice "Justin (friendly midwest)", eleven_v4 | 4 December 2026, 97 credits | |
| sc3-01.outcome.arlen.03 (arlen) | ElevenLabs voice "Justin (friendly midwest)", eleven_v4 | 4 December 2026, 93 credits | |
| sc3-01.outcome.arlen.04 (arlen) | ElevenLabs voice "Justin (friendly midwest)", eleven_v4 | 4 December 2026, 72 credits | |
| sc3-01.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 94 credits | |
| sc3-01.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 104 credits | |
| sc3-01.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 117 credits | |
| sc3-01.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 152 credits | |
| sc3-01.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 88 credits | |
| sc3-01.outcome.fairweather.01 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 74 credits | |
| sc3-01.outcome.fairweather.08 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026 | |
| sc3-01.outcome.fairweather.02 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 146 credits | |
| sc3-01.outcome.fairweather.06 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026 | |
| sc3-01.outcome.fairweather.03 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 114 credits | |
| sc3-01.outcome.fairweather.04 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 137 credits | |
| sc3-01.outcome.fairweather.05 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026 | |
| sc3-01.outcome.fairweather.07 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 4 December 2026, 118 credits | |
| sc3-01.outcome.lukas.01 (lukas) | ElevenLabs voice "Jojo", eleven_v4 | 4 December 2026, 86 credits | |
| sc3-02.broken.devin.01 (devin) | ElevenLabs voice "Jace", eleven_v4 | 4 December 2026, 198 credits | |
| sc3-02.closing.claim.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 140 credits | |
| sc3-02.closing.defence.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 154 credits | |
| sc3-02.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 137 credits | |
| sc3-02.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 271 credits | |
| sc3-02.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 127 credits | |
| sc3-02.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 200 credits | |
| sc3-02.lead.devin.01 (devin) | ElevenLabs voice "Jace", eleven_v4 | 4 December 2026, 99 credits | |
| sc3-02.lead.verna.01 (verna) | ElevenLabs voice "The Michelle", eleven_v4 | 4 December 2026, 78 credits | |
| sc3-02.motion.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 101 credits | |
| sc3-02.motion.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 113 credits | |
| sc3-02.motion.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 99 credits | |
| sc3-02.motion.rao.04 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 83 credits | |
| sc3-02.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 145 credits | |
| sc3-02.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 187 credits | |
| sc3-02.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 84 credits | |
| sc3-02.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 113 credits | |
| sc3-02.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 107 credits | |
| sc3-02.outcome.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026, 121 credits | |
| sc3-02.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 90 credits | |
| sc3-02.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 106 credits | |
| sc3-02.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 117 credits | |
| sc3-02.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 102 credits | |
| sc3-02.outcome.crake.05 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 99 credits | |
| sc3-02.outcome.devin.01 (devin) | ElevenLabs voice "Jace", eleven_v4 | 4 December 2026, 130 credits | |
| sc3-02.outcome.devin.02 (devin) | ElevenLabs voice "Jace", eleven_v4 | 4 December 2026, 70 credits | |
| sc3-02.outcome.devin.03 (devin) | ElevenLabs voice "Jace", eleven_v4 | 4 December 2026, 58 credits | |
| sc3-02.outcome.rao.01 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 63 credits | |
| sc3-02.outcome.rao.08 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026 | |
| sc3-02.outcome.rao.02 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 143 credits | |
| sc3-02.outcome.rao.06 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026 | |
| sc3-02.outcome.rao.03 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 120 credits | |
| sc3-02.outcome.rao.04 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 139 credits | |
| sc3-02.outcome.rao.05 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026 | |
| sc3-02.outcome.rao.07 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 108 credits | |
| sc3-02.outcome.rao.09 (rao) | ElevenLabs voice "Kayleigh - Poised Tech Tutorial Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| sc3-02.outcome.verna.01 (verna) | ElevenLabs voice "The Michelle", eleven_v4 | 4 December 2026, 133 credits | |
| sc3-02.outcome.verna.02 (verna) | ElevenLabs voice "The Michelle", eleven_v4 | 4 December 2026, 60 credits | |
| stock.achterberg.call.hask (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 30 credits | |
| stock.achterberg.call.mercredi (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 23 credits | |
| stock.achterberg.call.mirza (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 39 credits | |
| stock.achterberg.call.nkemelu (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 22 credits | |
| stock.achterberg.call.verna (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 22 credits | |
| stock.achterberg.rest.defence (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026, 46 credits | |
| stock.arlen.hold (arlen) | ElevenLabs voice "Justin (friendly midwest)", eleven_v4 | 4 December 2026, 26 credits | |
| stock.calla.hold (calla) | ElevenLabs voice "Amelia", eleven_v4 | 4 December 2026, 26 credits | |
| stock.crake.call.rusnak (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 22 credits | |
| stock.crake.rest.defence (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026, 46 credits | |
| stock.devin.hold (devin) | ElevenLabs voice "Jace", eleven_v4 | 4 December 2026, 26 credits | |
| stock.duquette.call.lukas (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 21 credits | |
| stock.duquette.call.odegaard (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026, 32 credits | |
| stock.elaine.hold (elaine) | ElevenLabs voice "Sandra - Warm & Soothing", eleven_v4 | 4 December 2026, 26 credits | |
| stock.ferro.hold (ferro) | ElevenLabs voice "Victor - Soothing and Clear Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.gallant.hold (gallant) | ElevenLabs voice "Georgette", eleven_v4 | 4 December 2026, 26 credits | |
| stock.haldane.call.devin (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 21 credits | |
| stock.haldane.call.oskar (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026, 22 credits | |
| stock.hartigan.hold (hartigan) | ElevenLabs voice "Big Jim Edwards", eleven_v4 | 4 December 2026, 26 credits | |
| stock.hennessey.hold (hennessey) | ElevenLabs voice "Nicole-Natural Narrative and Audiobook", eleven_v4 | 4 December 2026, 26 credits | |
| stock.holmgren.cutOff (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 55 credits | |
| stock.holmgren.cutOff.t2 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 55 credits | |
| stock.holmgren.cutOff.t3 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 55 credits | |
| stock.holmgren.overruled (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 34 credits | |
| stock.holmgren.overruled.t2 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 34 credits | |
| stock.holmgren.overruled.t3 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 34 credits | |
| stock.holmgren.recess (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 56 credits | |
| stock.holmgren.recess.t2 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 56 credits | |
| stock.holmgren.recess.t3 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 56 credits | |
| stock.holmgren.sustained (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 52 credits | |
| stock.holmgren.sustained.t2 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 52 credits | |
| stock.holmgren.sustained.t3 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026, 52 credits | |
| stock.lukas.hold (lukas) | ElevenLabs voice "Jojo", eleven_v4 | 4 December 2026, 26 credits | |
| stock.marr.call.arlen (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 25 credits | |
| stock.marr.call.elaine (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 26 credits | |
| stock.marr.call.ferro (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 22 credits | |
| stock.marr.call.gallant (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 26 credits | |
| stock.marr.call.hartigan (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026, 21 credits | |
| stock.mercredi.hold (mercredi) | ElevenLabs voice "Luna - Soft and Grounded", eleven_v4 | 4 December 2026, 26 credits | |
| stock.mirza.hold (mirza) | ElevenLabs voice "Emma - Professional Commercial Voice", eleven_v4 | 4 December 2026, 26 credits | |
| stock.nkemelu.hold (nkemelu) | ElevenLabs voice "Temitope - Mature female voice Natural Nigerian English accent.", eleven_v4 | 4 December 2026, 26 credits | |
| stock.odegaard.hold (odegaard) | ElevenLabs voice "Eryn - Strong Female Military Commander", eleven_v4 | 4 December 2026, 26 credits | |
| stock.oskar.hold (oskar) | ElevenLabs voice "Brock - Calm & Relaxed", eleven_v4 | 4 December 2026, 26 credits | |
| stock.quaile.hold (quaile) | ElevenLabs voice "CALI", eleven_v4 | 4 December 2026, 26 credits | |
| stock.raman.hold (raman) | ElevenLabs voice "Shagun", eleven_v4 | 4 December 2026, 26 credits | |
| stock.rusnak.hold (rusnak) | ElevenLabs voice "Frederick - Old Gnarly Narrator", eleven_v4 | 4 December 2026, 26 credits | |
| stock.sorley.hold (sorley) | ElevenLabs voice "Kate", eleven_v4 | 4 December 2026, 26 credits | |
| stock.strathearn.cutOff (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 55 credits | |
| stock.strathearn.cutOff.t2 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 55 credits | |
| stock.strathearn.cutOff.t3 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 55 credits | |
| stock.strathearn.overruled (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 34 credits | |
| stock.strathearn.overruled.t2 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 34 credits | |
| stock.strathearn.overruled.t3 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 34 credits | |
| stock.strathearn.recess (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 56 credits | |
| stock.strathearn.recess.t2 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 56 credits | |
| stock.strathearn.recess.t3 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 56 credits | |
| stock.strathearn.sustained (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 52 credits | |
| stock.strathearn.sustained.t2 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 52 credits | |
| stock.strathearn.sustained.t3 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026, 52 credits | |
| stock.verna.hold (verna) | ElevenLabs voice "The Michelle", eleven_v4 | 4 December 2026, 26 credits | |
| d3-03a.lead.duchene.01 (duchene) | ElevenLabs voice "Kevin - Midwest Storyteller", eleven_v4 | 4 December 2026, 136 credits | |
| d3-05b.lead.gendron.01 (gendron) | ElevenLabs voice "JCPaquet - Narration", eleven_v4 | 4 December 2026, 91 credits | |
| d3-07a.lead.tran.01 (tran) | ElevenLabs voice "Luke Nguyen", eleven_v4 | 4 December 2026, 77 credits | |
| s4-06a.dissent.ivanova.01 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 160 credits | |
| s4-06a.question.ivanova.01 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 132 credits | |
| s4-06a.question.ivanova.02 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 99 credits | |
| s4-06b.dissent.ivanova.01 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 169 credits | |
| s4-06b.question.ivanova.01 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 126 credits | |
| s4-06b.question.ivanova.02 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 73 credits | |
| s4-07a.dissent.ivanova.01 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 168 credits | |
| s4-07a.question.ivanova.01 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 151 credits | |
| s4-07a.question.ivanova.02 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 132 credits | |
| s4-07a.question.ivanova.03 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 120 credits | |
| s4-08a.dissent.ivanova.01 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 157 credits | |
| s4-08a.question.ivanova.01 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 137 credits | |
| s4-08a.question.ivanova.02 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 134 credits | |
| s4-08a.question.ivanova.03 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026, 83 credits | |
| stock.liang.hold (liang) | ElevenLabs voice "Exodus - Middle Aged Canadian", eleven_v4 | 4 December 2026, 26 credits | |
| bench.crown.call.abbey (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.abernathy (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.adeyemi (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.ainsley (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.amundsen (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.anjali (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.annelise (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.annika (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.arbuckle (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.beaulieu (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.belisle (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.bellamy (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.benedek (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.bly (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.boateng (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.brandvold (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.breck (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.brightwater (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.brisbois (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.brisebois (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.corbett (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.corliss (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.coutu (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.dacosta (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.delacruz (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.delisle (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.demchuk (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.denis (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.dhaliwal (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.dhillon (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.dombrowski (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.dorrie (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.dube (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.dunmore (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.engstrom (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.evan (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.fenn (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.fennell (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.fenske (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.ferreira (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.ferris (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.friesen (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.fyfe (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.gagnon (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.gisele (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.greer (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.grier (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.haddad (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.haines (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.halberg (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.hargrove (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.hartle (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.hartwell (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.hask (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.haskett (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.haugland (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.haverstock (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.haverty (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.holm (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.holtby (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.hovland (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.jaycee (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.kaminski (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.kenzie (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.kerri (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.kinney (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.kostecki (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.kusch (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.lacasse (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.lachlan (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.lacroix (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.lasko (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.lauzon (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.lindell (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.lockhart (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.lou (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.lumley (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.mackie (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.marlowe (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.mbeki (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.mehta (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.meunier (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.moffat (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.morrow (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.natarajan (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.nate (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.ncube (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.ngozi (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.nygaard (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.odell (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.oduya (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.okonjo (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.okonkwo (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.osei (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.ostapovich (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.ostergaard (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.oyelaran (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.pankiw (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.pankratz (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.pelchat (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.petrosyan (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.poppy (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.pruett (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.purcell (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.quintero (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.rahimi (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.ramsaran (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.raskin (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.rasko (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.rautio (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.remi (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.rempel (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.reyes (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.rourke (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.rusk (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.ruthven (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.sabourin (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.sato (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.shaw (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.siobhan (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.sobczak (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.sokolowski (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.solberg (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.sood (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.sorensen (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.sutter (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.teagan (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.teodora (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.tessaro (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.tessier (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.thakkar (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.theo (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.thorsby (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.thorvaldson (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.tkachuk (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.tolland (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.tremblay (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.tymchuk (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.unger (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.varga (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.varnum (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.vesey (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.vesna (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.vickery (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.vold (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.wexford (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.whitfield (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.wierzba (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.wojcik (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.wollaston (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.wozniak (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.yarrow (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.moveOn (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.moveOn.t2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.moveOn.t3 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.noFurther (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.noFurther.t2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.noFurther.t3 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.hearsay (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.hearsay.t2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.hearsay.t3 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.leading (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.leading.t2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.leading.t3 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.relevance (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.relevance.t2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.relevance.t3 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.speculation (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.speculation.t2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.object.speculation.t3 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.recess (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.recess.t2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.recess.t3 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.recess2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.recess2.t2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.recess2.t3 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.rest.crown (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.rest.crown.t2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.rest.crown.t3 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.rest.plaintiff (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.rest.plaintiff.t2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.rest.plaintiff.t3 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.defence.call.abernathy (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.achari (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.achebe (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.ahlquist (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.arcand (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.arcuri (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.asante (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.bello (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.bellweather (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.boyko (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.brandvold (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.calloway (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.corrigan (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.dacosta (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.demir (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.duchene (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.dupuis (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.dyck (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.fairbairn (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.faraday (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.ferland (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.fiorillo (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.gagnon (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.gendron (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.haddad (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.halvorsen (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.holm (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.holowka (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.ivey (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.jasper (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.kasprzak (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.kaur (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.kavanagh (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.kerekes (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.kirby (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.kostash (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.kyla (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.lam (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.lapointe (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.lavigne (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.liang (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.lindgren (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.lusk (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.maeve (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.marangoni (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.marchetti (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.marit (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.mercer (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.morin (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.moss (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.mulvaney (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.mwangi (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.nand (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.nyambura (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.nyberg (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.nyquist (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.oduro (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.opal (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.pahl (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.pelletier (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.pelly (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.rasmussen (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.rhonda (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.rostami (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.roux (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.sadowski (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.saskia (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.seaborn (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.solheim (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.synnott (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.tanaka (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.tessa (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.thibodeau (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.tollefson (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.tran (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.ulrich (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.vigneault (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.vukovic (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.wexford (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.wiebe (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.moveOn (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.moveOn.t2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.moveOn.t3 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.noFurther (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.noFurther.t2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.noFurther.t3 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.hearsay (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.hearsay.t2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.hearsay.t3 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.leading (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.leading.t2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.leading.t3 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.relevance (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.relevance.t2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.relevance.t3 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.speculation (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.speculation.t2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.object.speculation.t3 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.recess (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.recess.t2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.recess.t3 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.recess2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.recess2.t2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.recess2.t3 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.rest.defence (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.rest.defence.t2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.rest.defence.t3 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.rest.defendant (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.rest.defendant.t2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.rest.defendant.t3 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.crown.call.calla (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.hennessey (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.kirby (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.lakhani (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.mercredi (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.quaile (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.raman (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.crown.call.sorley (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 4 December 2026 | |
| bench.defence.call.arlen (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.ashworth (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.devin (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.dmitri (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.elaine (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.gretchen (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.kovach (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.kris (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.kuzyk (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.lowry (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.natarajan (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.oakes (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.oskar (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.reyes (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.rutger (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.ruud (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| bench.defence.call.shayla (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 4 December 2026 | |
| career.c1.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| career.c1.crake.01.t2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| career.c1.crake.01.t3 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c1.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| career.c1.crake.02.t2 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c1.crake.02.t3 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c1.crake.03 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c1.crake.03.t2 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c1.crake.03.t3 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c1.crake.04 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c1.crake.04.t2 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c1.crake.04.t3 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c1.crake.cleared (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c1.crake.cleared.t2 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c1.crake.cleared.t3 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c2.crake.01 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c2.crake.01.t2 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c2.crake.01.t3 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c2.vance.01 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c2.vance.01.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c2.vance.01.t3 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c2.vance.02 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c2.vance.02.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c2.vance.02.t3 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c2.vance.03 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c2.vance.03.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c2.vance.03.t3 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c2.vance.cleared (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c2.vance.cleared.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c2.vance.cleared.t3 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.crake.01 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c3.crake.01.t2 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c3.crake.01.t3 (crake) | ElevenLabs voice "Claire - E-Learning & Corporate Training", eleven_v4 | 4 December 2026 | |
| career.c3.vance.01 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.vance.01.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.vance.01.t3 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.vance.02 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.vance.02.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.vance.02.t3 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.vance.03 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.vance.03.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.vance.03.t3 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.vance.cleared (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.vance.cleared.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| career.c3.vance.cleared.t3 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.01.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.01.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.02.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.02.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.03.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.03.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.cleared (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.cleared.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d1.amadi.cleared.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d1.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d1.ostrander.01.t2 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d1.ostrander.01.t3 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d1.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d1.ostrander.02.t2 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d1.ostrander.02.t3 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.01.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.01.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.02.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.02.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.03.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.03.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.cleared (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.cleared.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.amadi.cleared.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d2.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d2.ostrander.01.t2 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d2.ostrander.01.t3 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d2.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d2.ostrander.02.t2 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d2.ostrander.02.t3 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.01.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.01.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.02.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.02.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.03.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.03.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.cleared (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.cleared.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.amadi.cleared.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| career.d3.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d3.ostrander.01.t2 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d3.ostrander.01.t3 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d3.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d3.ostrander.02.t2 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| career.d3.ostrander.02.t3 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| ending.capped.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| ending.capped.amadi.01.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| ending.capped.amadi.01.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| ending.capped.vance.01 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| ending.capped.vance.01.t2 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| ending.capped.vance.01.t3 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| ending.coda.darnell.01 (darnell) | ElevenLabs voice "Alaric - Intense and Theatrical ", eleven_v4 | 4 December 2026 | |
| ending.coda.darnell.01.t2 (darnell) | ElevenLabs voice "Alaric - Intense and Measured", eleven_v4 | 4 December 2026 | |
| ending.coda.darnell.01.t3 (darnell) | ElevenLabs voice "Alaric - Intense and Measured", eleven_v4 | 4 December 2026 | |
| ending.coda.darnell.02 (darnell) | ElevenLabs voice "Alaric - Intense and Theatrical ", eleven_v4 | 4 December 2026 | |
| ending.coda.darnell.02.t2 (darnell) | ElevenLabs voice "Alaric - Intense and Measured", eleven_v4 | 4 December 2026 | |
| ending.coda.darnell.02.t3 (darnell) | ElevenLabs voice "Alaric - Intense and Measured", eleven_v4 | 4 December 2026 | |
| ending.coda.reyes.01 (reyes) | ElevenLabs voice "Matthew calm Canadian next door", eleven_v4 | 4 December 2026 | |
| ending.coda.reyes.01.t2 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026 | |
| ending.coda.reyes.01.t3 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026 | |
| ending.coda.reyes.02 (reyes) | ElevenLabs voice "Matthew calm Canadian next door", eleven_v4 | 4 December 2026 | |
| ending.coda.reyes.02.t2 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026 | |
| ending.coda.reyes.02.t3 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 4 December 2026 | |
| ending.founder.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| ending.founder.amadi.01.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| ending.founder.amadi.01.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| ending.founder.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| ending.founder.amadi.02.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| ending.founder.amadi.02.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| ending.founder.vance.01 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| ending.founder.vance.01.t2 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| ending.founder.vance.01.t3 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| ending.founder.vance.02 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| ending.founder.vance.02.t2 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| ending.founder.vance.02.t3 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| ending.managing.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| ending.managing.amadi.01.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| ending.managing.amadi.01.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| ending.managing.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| ending.managing.amadi.02.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| ending.managing.amadi.02.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| ending.managing.vance.01 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| ending.managing.vance.01.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| ending.managing.vance.01.t3 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| ending.managing.vance.02 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| ending.managing.vance.02.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| ending.managing.vance.02.t3 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| ending.named.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| ending.named.amadi.01.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| ending.named.amadi.01.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| ending.named.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| ending.named.amadi.02.t2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny, Real", eleven_v4 | 4 December 2026 | |
| ending.named.amadi.02.t3 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| ending.named.vance.01 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| ending.named.vance.01.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| ending.named.vance.01.t3 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| ending.named.vance.02 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| ending.named.vance.02.t2 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| ending.named.vance.02.t3 (vance) | ElevenLabs voice "Christina - Natural and Conversational", eleven_v4 | 4 December 2026 | |
| firm.junior.brady.01 (brady) | ElevenLabs voice "Reynie - Carefree & Casual", eleven_v4 | 4 December 2026 | |
| firm.junior.brady.01.t2 (brady) | ElevenLabs voice "Reynie - Carefree & Casual", eleven_v4 | 4 December 2026 | |
| firm.junior.brady.01.t3 (brady) | ElevenLabs voice "Reynie - Carefree & Casual", eleven_v4 | 4 December 2026 | |
| firm.junior.dufort.01 (dufort) | ElevenLabs voice "Elizabeth - Hearfelt Storyteller, Warm", eleven_v4 | 4 December 2026 | |
| firm.junior.dufort.01.t2 (dufort) | ElevenLabs voice "Elizabeth - Hearfelt Storyteller, Warm", eleven_v4 | 4 December 2026 | |
| firm.junior.dufort.01.t3 (dufort) | ElevenLabs voice "Elizabeth - Hearfelt Storyteller, Warm", eleven_v4 | 4 December 2026 | |
| firm.junior.kwan.01 (kwan) | ElevenLabs voice "Cristina - Kind & Knowledgable", eleven_v4 | 4 December 2026 | |
| firm.junior.kwan.01.t2 (kwan) | ElevenLabs voice "Cristina - Kind & Knowledgable", eleven_v4 | 4 December 2026 | |
| firm.junior.kwan.01.t3 (kwan) | ElevenLabs voice "Cristina - Kind & Knowledgable", eleven_v4 | 4 December 2026 | |
| firm.junior.petrakis.01 (petrakis) | ElevenLabs voice "Bri - Calm, Warm, Reassuring", eleven_v4 | 4 December 2026 | |
| firm.junior.petrakis.01.t2 (petrakis) | ElevenLabs voice "Bri - Calm, Warm, Reassuring", eleven_v4 | 4 December 2026 | |
| firm.junior.petrakis.01.t3 (petrakis) | ElevenLabs voice "Bri - Calm, Warm, Reassuring", eleven_v4 | 4 December 2026 | |
| firm.junior.saleh.01 (saleh) | ElevenLabs voice "Emma - Wry, Gritty Hero", eleven_v4 | 4 December 2026 | |
| firm.junior.saleh.01.t2 (saleh) | ElevenLabs voice "Emma - Wry, Gritty Hero", eleven_v4 | 4 December 2026 | |
| firm.junior.saleh.01.t3 (saleh) | ElevenLabs voice "Emma - Wry, Gritty Hero", eleven_v4 | 4 December 2026 | |
| firm.junior.takeda.01 (takeda) | ElevenLabs voice "Aman - Conversational", eleven_v4 | 4 December 2026 | |
| firm.junior.takeda.01.t2 (takeda) | ElevenLabs voice "Aman - Conversational", eleven_v4 | 4 December 2026 | |
| firm.junior.takeda.01.t3 (takeda) | ElevenLabs voice "Aman - Conversational", eleven_v4 | 4 December 2026 | |
| firm.staff.abara.01 (abara) | ElevenLabs voice "Easton - The Conversationalist", eleven_v4 | 4 December 2026 | |
| firm.staff.abara.01.t2 (abara) | ElevenLabs voice "Easton - The Conversationalist", eleven_v4 | 4 December 2026 | |
| firm.staff.abara.01.t3 (abara) | ElevenLabs voice "Easton - The Conversationalist", eleven_v4 | 4 December 2026 | |
| firm.staff.brandao.01 (brandao) | ElevenLabs voice "Kate - Warm, Rich, Subtle Rasp", eleven_v4 | 4 December 2026 | |
| firm.staff.brandao.01.t2 (brandao) | ElevenLabs voice "Kate - Warm, Rich, Subtle Rasp", eleven_v4 | 4 December 2026 | |
| firm.staff.brandao.01.t3 (brandao) | ElevenLabs voice "Kate - Warm, Rich, Subtle Rasp", eleven_v4 | 4 December 2026 | |
| firm.staff.halasz.01 (halasz) | ElevenLabs voice "David Baker confident calm mature male", eleven_v4 | 4 December 2026 | |
| firm.staff.halasz.01.t2 (halasz) | ElevenLabs voice "David Baker confident calm mature male", eleven_v4 | 4 December 2026 | |
| firm.staff.halasz.01.t3 (halasz) | ElevenLabs voice "David Baker confident calm mature male", eleven_v4 | 4 December 2026 | |
| firm.staff.ishikawa.01 (ishikawa) | ElevenLabs voice "Lauren - Immersive, Gripping Narrator", eleven_v4 | 4 December 2026 | |
| firm.staff.ishikawa.01.t2 (ishikawa) | ElevenLabs voice "Lauren - Immersive, Gripping Narrator", eleven_v4 | 4 December 2026 | |
| firm.staff.ishikawa.01.t3 (ishikawa) | ElevenLabs voice "Lauren - Immersive, Gripping Narrator", eleven_v4 | 4 December 2026 | |
| office.abara.01 (abara) | ElevenLabs voice "Easton - The Conversationalist", eleven_v4 | 4 December 2026 | |
| office.abara.02 (abara) | ElevenLabs voice "Easton - The Conversationalist", eleven_v4 | 4 December 2026 | |
| office.abara.03 (abara) | ElevenLabs voice "Easton - The Conversationalist", eleven_v4 | 4 December 2026 | |
| office.abara.04 (abara) | ElevenLabs voice "Easton - The Conversationalist", eleven_v4 | 4 December 2026 | |
| office.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| office.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| office.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| office.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 4 December 2026 | |
| office.brady.01 (brady) | ElevenLabs voice "Reynie - Carefree & Casual", eleven_v4 | 4 December 2026 | |
| office.brady.02 (brady) | ElevenLabs voice "Reynie - Carefree & Casual", eleven_v4 | 4 December 2026 | |
| office.brady.03 (brady) | ElevenLabs voice "Reynie - Carefree & Casual", eleven_v4 | 4 December 2026 | |
| office.brady.04 (brady) | ElevenLabs voice "Reynie - Carefree & Casual", eleven_v4 | 4 December 2026 | |
| office.brandao.01 (brandao) | ElevenLabs voice "Kate - Warm, Rich, Subtle Rasp", eleven_v4 | 4 December 2026 | |
| office.brandao.02 (brandao) | ElevenLabs voice "Kate - Warm, Rich, Subtle Rasp", eleven_v4 | 4 December 2026 | |
| office.brandao.03 (brandao) | ElevenLabs voice "Kate - Warm, Rich, Subtle Rasp", eleven_v4 | 4 December 2026 | |
| office.brandao.04 (brandao) | ElevenLabs voice "Kate - Warm, Rich, Subtle Rasp", eleven_v4 | 4 December 2026 | |
| office.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| office.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| office.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| office.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| office.dufort.01 (dufort) | ElevenLabs voice "Elizabeth - Hearfelt Storyteller, Warm", eleven_v4 | 4 December 2026 | |
| office.dufort.02 (dufort) | ElevenLabs voice "Elizabeth - Hearfelt Storyteller, Warm", eleven_v4 | 4 December 2026 | |
| office.dufort.03 (dufort) | ElevenLabs voice "Elizabeth - Hearfelt Storyteller, Warm", eleven_v4 | 4 December 2026 | |
| office.dufort.04 (dufort) | ElevenLabs voice "Elizabeth - Hearfelt Storyteller, Warm", eleven_v4 | 4 December 2026 | |
| office.duquette.01 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| office.duquette.02 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| office.duquette.03 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| office.halasz.01 (halasz) | ElevenLabs voice "David Baker confident calm mature male", eleven_v4 | 4 December 2026 | |
| office.halasz.02 (halasz) | ElevenLabs voice "David Baker confident calm mature male", eleven_v4 | 4 December 2026 | |
| office.halasz.03 (halasz) | ElevenLabs voice "David Baker confident calm mature male", eleven_v4 | 4 December 2026 | |
| office.halasz.04 (halasz) | ElevenLabs voice "David Baker confident calm mature male", eleven_v4 | 4 December 2026 | |
| office.ishikawa.01 (ishikawa) | ElevenLabs voice "Lauren - Immersive, Gripping Narrator", eleven_v4 | 4 December 2026 | |
| office.ishikawa.02 (ishikawa) | ElevenLabs voice "Lauren - Immersive, Gripping Narrator", eleven_v4 | 4 December 2026 | |
| office.ishikawa.03 (ishikawa) | ElevenLabs voice "Lauren - Immersive, Gripping Narrator", eleven_v4 | 4 December 2026 | |
| office.ishikawa.04 (ishikawa) | ElevenLabs voice "Lauren - Immersive, Gripping Narrator", eleven_v4 | 4 December 2026 | |
| office.kwan.01 (kwan) | ElevenLabs voice "Cristina - Kind & Knowledgable", eleven_v4 | 4 December 2026 | |
| office.kwan.02 (kwan) | ElevenLabs voice "Cristina - Kind & Knowledgable", eleven_v4 | 4 December 2026 | |
| office.kwan.03 (kwan) | ElevenLabs voice "Cristina - Kind & Knowledgable", eleven_v4 | 4 December 2026 | |
| office.kwan.04 (kwan) | ElevenLabs voice "Cristina - Kind & Knowledgable", eleven_v4 | 4 December 2026 | |
| office.ostrander.01 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| office.ostrander.02 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| office.ostrander.03 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| office.ostrander.04 (ostrander) | ElevenLabs voice "Tom", eleven_v4 | 4 December 2026 | |
| office.petrakis.01 (petrakis) | ElevenLabs voice "Bri - Calm, Warm, Reassuring", eleven_v4 | 4 December 2026 | |
| office.petrakis.02 (petrakis) | ElevenLabs voice "Bri - Calm, Warm, Reassuring", eleven_v4 | 4 December 2026 | |
| office.petrakis.03 (petrakis) | ElevenLabs voice "Bri - Calm, Warm, Reassuring", eleven_v4 | 4 December 2026 | |
| office.petrakis.04 (petrakis) | ElevenLabs voice "Bri - Calm, Warm, Reassuring", eleven_v4 | 4 December 2026 | |
| office.saleh.01 (saleh) | ElevenLabs voice "Emma - Wry, Gritty Hero", eleven_v4 | 4 December 2026 | |
| office.saleh.02 (saleh) | ElevenLabs voice "Emma - Wry, Gritty Hero", eleven_v4 | 4 December 2026 | |
| office.saleh.03 (saleh) | ElevenLabs voice "Emma - Wry, Gritty Hero", eleven_v4 | 4 December 2026 | |
| office.saleh.04 (saleh) | ElevenLabs voice "Emma - Wry, Gritty Hero", eleven_v4 | 4 December 2026 | |
| office.takeda.01 (takeda) | ElevenLabs voice "Aman - Conversational", eleven_v4 | 4 December 2026 | |
| office.takeda.02 (takeda) | ElevenLabs voice "Aman - Conversational", eleven_v4 | 4 December 2026 | |
| office.takeda.03 (takeda) | ElevenLabs voice "Aman - Conversational", eleven_v4 | 4 December 2026 | |
| office.takeda.04 (takeda) | ElevenLabs voice "Aman - Conversational", eleven_v4 | 4 December 2026 | |
| office.vance.01 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| office.vance.02 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| office.vance.03 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| office.vance.04 (vance) | ElevenLabs voice "Christina - Natural Conversational American Female Narrator", eleven_v4 | 4 December 2026 | |
| stock.achterberg.bench.moveOn (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026 | |
| stock.achterberg.bench.moveOn.t2 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026 | |
| stock.achterberg.bench.moveOn.t3 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026 | |
| stock.achterberg.bench.recess (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026 | |
| stock.achterberg.bench.recess.t2 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026 | |
| stock.achterberg.bench.recess.t3 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026 | |
| stock.achterberg.bench.recess2 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026 | |
| stock.achterberg.bench.recess2.t2 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026 | |
| stock.achterberg.bench.recess2.t3 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.adjourn (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.adjourn.t2 (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.adjourn.t3 (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.open (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.open.t2 (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.open.t3 (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.rise (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.rise.t2 (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.rise.t3 (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.seated (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.seated.t2 (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.appeal.seated.t3 (clerk.appeal) | ElevenLabs voice "David Castlemore - Newsreader and Educator", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.adjourn (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.adjourn.t2 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.adjourn.t3 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.jury (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.jury.t2 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.jury.t3 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.open (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.open.t2 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.open.t3 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.order (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.order.t2 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.order.t3 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.recess (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.recess.t2 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.recess.t3 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.rise (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.rise.t2 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.rise.t3 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.seated (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.seated.t2 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.kingsbench.seated.t3 (clerk.kingsbench) | ElevenLabs voice "Austin - A Formal, Clear, American Voice Great For Narratives", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.adjourn (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.adjourn.t2 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.adjourn.t3 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.open (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.open.t2 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.open.t3 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.order (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.order.t2 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.order.t3 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.recess (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.recess.t2 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.recess.t3 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.rise (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.rise.t2 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.rise.t3 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.seated (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.seated.t2 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.clerk.provincial.seated.t3 (clerk.provincial) | ElevenLabs voice "Eryn - Professional IVR Voicemail On Hold", eleven_v4 | 4 December 2026 | |
| stock.crake.bench.moveOn (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| stock.crake.bench.moveOn.t2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| stock.crake.bench.moveOn.t3 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| stock.crake.bench.recess (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| stock.crake.bench.recess.t2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| stock.crake.bench.recess.t3 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| stock.crake.bench.recess2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| stock.crake.bench.recess2.t2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| stock.crake.bench.recess2.t3 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 4 December 2026 | |
| stock.duquette.bench.moveOn (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| stock.duquette.bench.moveOn.t2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| stock.duquette.bench.moveOn.t3 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| stock.duquette.bench.recess (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| stock.duquette.bench.recess.t2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| stock.duquette.bench.recess.t3 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| stock.duquette.bench.recess2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| stock.duquette.bench.recess2.t2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| stock.duquette.bench.recess2.t3 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 4 December 2026 | |
| stock.feist.bench.moveOn (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026 | |
| stock.feist.bench.moveOn.t2 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026 | |
| stock.feist.bench.moveOn.t3 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026 | |
| stock.feist.bench.recess (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026 | |
| stock.feist.bench.recess.t2 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026 | |
| stock.feist.bench.recess.t3 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026 | |
| stock.feist.bench.recess2 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026 | |
| stock.feist.bench.recess2.t2 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026 | |
| stock.feist.bench.recess2.t3 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 4 December 2026 | |
| stock.haldane.bench.moveOn (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026 | |
| stock.haldane.bench.moveOn.t2 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026 | |
| stock.haldane.bench.moveOn.t3 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026 | |
| stock.haldane.bench.recess (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026 | |
| stock.haldane.bench.recess.t2 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026 | |
| stock.haldane.bench.recess.t3 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026 | |
| stock.haldane.bench.recess2 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026 | |
| stock.haldane.bench.recess2.t2 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026 | |
| stock.haldane.bench.recess2.t3 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.agree (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.agree.t2 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.agree.t3 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.allow (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.allow.t2 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.allow.t3 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.dismiss (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.dismiss.t2 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.dismiss.t3 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.dissent (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.dissent.t2 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.holmgren.vote.dissent.t3 (holmgren) | ElevenLabs voice "Father Ambrose", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.agree (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.agree.t2 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.agree.t3 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.allow (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.allow.t2 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.allow.t3 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.dismiss (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.dismiss.t2 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.dismiss.t3 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.dissent (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.dissent.t2 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.ivanova.vote.dissent.t3 (ivanova) | ElevenLabs voice "Aurora - British female resonant, wise.", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.agree (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.agree.t2 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.agree.t3 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.allow (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.allow.t2 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.allow.t3 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.dismiss (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.dismiss.t2 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.dismiss.t3 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.dissent (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.dissent.t2 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.kalsi.vote.dissent.t3 (kalsi) | ElevenLabs voice "Ashok - Steady and Resonant", eleven_v4 | 4 December 2026 | |
| stock.marr.bench.moveOn (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026 | |
| stock.marr.bench.moveOn.t2 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026 | |
| stock.marr.bench.moveOn.t3 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026 | |
| stock.marr.bench.recess (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026 | |
| stock.marr.bench.recess.t2 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026 | |
| stock.marr.bench.recess.t3 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026 | |
| stock.marr.bench.recess2 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026 | |
| stock.marr.bench.recess2.t2 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026 | |
| stock.marr.bench.recess2.t3 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 4 December 2026 | |
| stock.strand.bench.moveOn (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026 | |
| stock.strand.bench.moveOn.t2 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026 | |
| stock.strand.bench.moveOn.t3 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026 | |
| stock.strand.bench.recess (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026 | |
| stock.strand.bench.recess.t2 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026 | |
| stock.strand.bench.recess.t3 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026 | |
| stock.strand.bench.recess2 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026 | |
| stock.strand.bench.recess2.t2 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026 | |
| stock.strand.bench.recess2.t3 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 4 December 2026 | |
| stock.strathearn.appeal.allowed (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026 | |
| stock.strathearn.appeal.allowed.t2 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026 | |
| stock.strathearn.appeal.allowed.t3 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026 | |
| stock.strathearn.appeal.dismissed (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026 | |
| stock.strathearn.appeal.dismissed.t2 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026 | |
| stock.strathearn.appeal.dismissed.t3 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026 | |
| stock.strathearn.appeal.harmless (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026 | |
| stock.strathearn.appeal.harmless.t2 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026 | |
| stock.strathearn.appeal.harmless.t3 (strathearn) | ElevenLabs voice "Aunt Annie - calm and professional", eleven_v4 | 4 December 2026 | |
| c1-02b.broken.bachand.01 (bachand) | ElevenLabs voice "Michael C. Vincent", eleven_v4 | 5 December 2026, 117 credits | |
| c1-02b.broken.dubois.01 (dubois) | ElevenLabs voice "The Pharaoh - Old Storyteller", eleven_v4 | 5 December 2026, 73 credits | |
| c1-02b.broken.purcell.01 (purcell) | ElevenLabs voice "Courtney - Friendly & Conversational", eleven_v4 | 5 December 2026, 92 credits | |
| c1-02b.broken.trudel.01 (trudel) | ElevenLabs voice "Anya - Casual and friendly", eleven_v4 | 5 December 2026, 119 credits | |
| c1-02b.broken.varden.01 (varden) | ElevenLabs voice "Sadie - Calm, Gritty, Warm", eleven_v4 | 5 December 2026, 163 credits | |
| c1-02b.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 80 credits | |
| c1-02b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 123 credits | |
| c1-02b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 133 credits | |
| c1-02b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 151 credits | |
| c1-02b.lead.bachand.01 (bachand) | ElevenLabs voice "Michael C. Vincent", eleven_v4 | 5 December 2026, 164 credits | |
| c1-02b.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 108 credits | |
| c1-02b.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 66 credits | |
| c1-02b.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 139 credits | |
| c1-02b.outcome.bachand.01 (bachand) | ElevenLabs voice "Michael C. Vincent", eleven_v4 | 5 December 2026, 112 credits | |
| c1-02b.outcome.bachand.02 (bachand) | ElevenLabs voice "Michael C. Vincent", eleven_v4 | 5 December 2026, 73 credits | |
| c1-02b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 114 credits | |
| c1-02b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 111 credits | |
| c1-02b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 78 credits | |
| c1-02b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 66 credits | |
| c1-02b.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 163 credits | |
| c1-02b.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 130 credits | |
| c1-02b.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 136 credits | |
| c1-02b.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 55 credits | |
| c1-03b.broken.mapplebeck.01 (mapplebeck) | ElevenLabs voice "Hope - The podcaster", eleven_v4 | 5 December 2026, 118 credits | |
| c1-03b.broken.purcell.01 (purcell) | ElevenLabs voice "Courtney - Friendly & Conversational", eleven_v4 | 5 December 2026, 115 credits | |
| c1-03b.broken.quast.01 (quast) | ElevenLabs voice "Burt - Good for narration", eleven_v4 | 5 December 2026, 91 credits | |
| c1-03b.broken.strathy.01 (strathy) | ElevenLabs voice "Ian Cartwell", eleven_v4 | 5 December 2026, 176 credits | |
| c1-03b.broken.tennant.01 (tennant) | ElevenLabs voice "Trinity", eleven_v4 | 5 December 2026, 85 credits | |
| c1-03b.broken.wolfe.01 (wolfe) | ElevenLabs voice "Milo - Calm, Soothing", eleven_v4 | 5 December 2026, 113 credits | |
| c1-03b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 93 credits | |
| c1-03b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 187 credits | |
| c1-03b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 164 credits | |
| c1-03b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 107 credits | |
| c1-03b.lead.mapplebeck.01 (mapplebeck) | ElevenLabs voice "Hope - The podcaster", eleven_v4 | 5 December 2026, 139 credits | |
| c1-03b.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 170 credits | |
| c1-03b.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 92 credits | |
| c1-03b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 119 credits | |
| c1-03b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 69 credits | |
| c1-03b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 135 credits | |
| c1-03b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 105 credits | |
| c1-03b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 92 credits | |
| c1-03b.outcome.mapplebeck.01 (mapplebeck) | ElevenLabs voice "Hope - The podcaster", eleven_v4 | 5 December 2026, 104 credits | |
| c1-03b.outcome.mapplebeck.02 (mapplebeck) | ElevenLabs voice "Hope - The podcaster", eleven_v4 | 5 December 2026, 77 credits | |
| c1-03b.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 130 credits | |
| c1-03b.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 105 credits | |
| c1-03b.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 165 credits | |
| c1-03b.outcome.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 56 credits | |
| c1-04b.broken.kalyniuk.01 (kalyniuk) | ElevenLabs voice "Eryn", eleven_v4 | 5 December 2026, 80 credits | |
| c1-04b.broken.kovacs.01 (kovacs) | ElevenLabs voice "Eve - Narrative", eleven_v4 | 5 December 2026, 156 credits | |
| c1-04b.broken.sadeghi.01 (sadeghi) | ElevenLabs voice "Joseph - Realistic Conversational Speech", eleven_v4 | 5 December 2026, 118 credits | |
| c1-04b.broken.sawchyn.01 (sawchyn) | ElevenLabs voice "Donovan", eleven_v4 | 5 December 2026, 103 credits | |
| c1-04b.broken.whitecalf.01 (whitecalf) | ElevenLabs voice "Jessica Anne Bogart - Narration", eleven_v4 | 5 December 2026, 114 credits | |
| c1-04b.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 80 credits | |
| c1-04b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 131 credits | |
| c1-04b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 117 credits | |
| c1-04b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 176 credits | |
| c1-04b.lead.whitecalf.01 (whitecalf) | ElevenLabs voice "Jessica Anne Bogart - Narration", eleven_v4 | 5 December 2026, 122 credits | |
| c1-04b.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 138 credits | |
| c1-04b.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 94 credits | |
| c1-04b.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 125 credits | |
| c1-04b.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 181 credits | |
| c1-04b.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 125 credits | |
| c1-04b.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 158 credits | |
| c1-04b.outcome.bergeron.04 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 55 credits | |
| c1-04b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 86 credits | |
| c1-04b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 106 credits | |
| c1-04b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 91 credits | |
| c1-04b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 81 credits | |
| c1-04b.outcome.sawchyn.01 (sawchyn) | ElevenLabs voice "Donovan", eleven_v4 | 5 December 2026, 93 credits | |
| c1-04b.outcome.sawchyn.02 (sawchyn) | ElevenLabs voice "Donovan", eleven_v4 | 5 December 2026, 51 credits | |
| c1-05b.broken.desjarlais.01 (desjarlais) | ElevenLabs voice "Dallin - Storyteller", eleven_v4 | 5 December 2026, 70 credits | |
| c1-05b.broken.finn.01 (finn) | ElevenLabs voice "Adam - Authentic & Engaging Conversationalist", eleven_v4 | 5 December 2026, 143 credits | |
| c1-05b.broken.hiebert.01 (hiebert) | ElevenLabs voice "Armando (realistic)", eleven_v4 | 5 December 2026, 204 credits | |
| c1-05b.broken.janzen.01 (janzen) | ElevenLabs voice "Juniper", eleven_v4 | 5 December 2026, 77 credits | |
| c1-05b.broken.lloyd.01 (lloyd) | ElevenLabs voice "Knox Dark", eleven_v4 | 5 December 2026, 119 credits | |
| c1-05b.broken.nordstrom.01 (nordstrom) | ElevenLabs voice "Vivie", eleven_v4 | 5 December 2026, 105 credits | |
| c1-05b.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 105 credits | |
| c1-05b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 132 credits | |
| c1-05b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 180 credits | |
| c1-05b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 121 credits | |
| c1-05b.lead.nordstrom.01 (nordstrom) | ElevenLabs voice "Vivie", eleven_v4 | 5 December 2026, 128 credits | |
| c1-05b.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 98 credits | |
| c1-05b.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 74 credits | |
| c1-05b.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 138 credits | |
| c1-05b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 112 credits | |
| c1-05b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 143 credits | |
| c1-05b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 112 credits | |
| c1-05b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 118 credits | |
| c1-05b.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 147 credits | |
| c1-05b.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 103 credits | |
| c1-05b.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 154 credits | |
| c1-05b.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 58 credits | |
| c1-05b.outcome.nordstrom.01 (nordstrom) | ElevenLabs voice "Vivie", eleven_v4 | 5 December 2026, 86 credits | |
| c1-05b.outcome.nordstrom.02 (nordstrom) | ElevenLabs voice "Vivie", eleven_v4 | 5 December 2026, 80 credits | |
| c2-02b.broken.dziedzic.01 (dziedzic) | ElevenLabs voice "Katie — authentic and versatile", eleven_v4 | 5 December 2026, 140 credits | |
| c2-02b.broken.fehr.01 (fehr) | ElevenLabs voice "Eryn - Informative, Educational, Narrator, Tu", eleven_v4 | 5 December 2026, 135 credits | |
| c2-02b.broken.jankowski.01 (jankowski) | ElevenLabs voice "Nick calm Tennessee", eleven_v4 | 5 December 2026, 103 credits | |
| c2-02b.broken.lajeunesse.01 (lajeunesse) | ElevenLabs voice "Hayjuju", eleven_v4 | 5 December 2026, 108 credits | |
| c2-02b.broken.nakamura.01 (nakamura) | ElevenLabs voice "Jazzy Larroy PVC", eleven_v4 | 5 December 2026, 114 credits | |
| c2-02b.broken.wiens.01 (wiens) | ElevenLabs voice "Ryan – Real-Talk UGC Product Reviewer Voice", eleven_v4 | 5 December 2026, 170 credits | |
| c2-02b.broken.zayac.01 (zayac) | ElevenLabs voice "Brian Hale", eleven_v4 | 5 December 2026, 98 credits | |
| c2-02b.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 90 credits | |
| c2-02b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 128 credits | |
| c2-02b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 198 credits | |
| c2-02b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 140 credits | |
| c2-02b.lead.dziedzic.01 (dziedzic) | ElevenLabs voice "Katie — authentic and versatile", eleven_v4 | 5 December 2026, 183 credits | |
| c2-02b.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 102 credits | |
| c2-02b.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 112 credits | |
| c2-02b.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 189 credits | |
| c2-02b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 95 credits | |
| c2-02b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 99 credits | |
| c2-02b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 95 credits | |
| c2-02b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 81 credits | |
| c2-02b.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 195 credits | |
| c2-02b.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 113 credits | |
| c2-02b.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 147 credits | |
| c2-02b.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 54 credits | |
| c2-02b.outcome.nakamura.01 (nakamura) | ElevenLabs voice "Jazzy Larroy PVC", eleven_v4 | 5 December 2026, 99 credits | |
| c2-02b.outcome.nakamura.02 (nakamura) | ElevenLabs voice "Jazzy Larroy PVC", eleven_v4 | 5 December 2026, 91 credits | |
| c2-02b.outcome.nakamura.03 (nakamura) | ElevenLabs voice "Jazzy Larroy PVC", eleven_v4 | 5 December 2026, 72 credits | |
| c2-03.intake.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 256 credits | |
| c2-03b.broken.ansah.01 (ansah) | ElevenLabs voice "Kubi - Clear Nigerian Female Explainer", eleven_v4 | 5 December 2026, 104 credits | |
| c2-03b.broken.bourassa.01 (bourassa) | ElevenLabs voice "kaylee", eleven_v4 | 5 December 2026, 109 credits | |
| c2-03b.broken.doucette.01 (doucette) | ElevenLabs voice "Juno – Gen Z, Detached, Vocal Fry Vibes", eleven_v4 | 5 December 2026, 100 credits | |
| c2-03b.broken.eberle.01 (eberle) | ElevenLabs voice "Jett - Gritty, Spunky Young Hero", eleven_v4 | 5 December 2026, 216 credits | |
| c2-03b.broken.hanowski.01 (hanowski) | ElevenLabs voice "Jay - POV, Storytime & Explainers", eleven_v4 | 5 December 2026, 195 credits | |
| c2-03b.broken.magnusson.01 (magnusson) | ElevenLabs voice "Joseph - Natural Conversations", eleven_v4 | 5 December 2026, 111 credits | |
| c2-03b.broken.quinlan.01 (quinlan) | ElevenLabs voice "Matt Landon - The Guy Next Door", eleven_v4 | 5 December 2026, 89 credits | |
| c2-03b.broken.rahal.01 (rahal) | ElevenLabs voice "Nick deep confident", eleven_v4 | 5 December 2026, 83 credits | |
| c2-03b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 109 credits | |
| c2-03b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 117 credits | |
| c2-03b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 187 credits | |
| c2-03b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 212 credits | |
| c2-03b.lead.doucette.01 (doucette) | ElevenLabs voice "Juno – Gen Z, Detached, Vocal Fry Vibes", eleven_v4 | 5 December 2026, 81 credits | |
| c2-03b.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 121 credits | |
| c2-03b.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 93 credits | |
| c2-03b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 204 credits | |
| c2-03b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 97 credits | |
| c2-03b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 81 credits | |
| c2-03b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 112 credits | |
| c2-03b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 105 credits | |
| c2-03b.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 225 credits | |
| c2-03b.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 129 credits | |
| c2-03b.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 185 credits | |
| c2-03b.outcome.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 55 credits | |
| c2-03b.outcome.quinlan.01 (quinlan) | ElevenLabs voice "Matt Landon - The Guy Next Door", eleven_v4 | 5 December 2026, 103 credits | |
| c2-03b.outcome.quinlan.02 (quinlan) | ElevenLabs voice "Matt Landon - The Guy Next Door", eleven_v4 | 5 December 2026, 97 credits | |
| c2-03b.outcome.quinlan.03 (quinlan) | ElevenLabs voice "Matt Landon - The Guy Next Door", eleven_v4 | 5 December 2026, 73 credits | |
| c2-04b.broken.goertzen.01 (goertzen) | ElevenLabs voice "Jessica Anne Bogart - Conversational", eleven_v4 | 5 December 2026, 194 credits | |
| c2-04b.broken.lucyk.01 (lucyk) | ElevenLabs voice "Adeline - Conversational Millennial", eleven_v4 | 5 December 2026, 102 credits | |
| c2-04b.broken.okimaw.01 (okimaw) | ElevenLabs voice "Vanessa Voyce - Warm & Relatable", eleven_v4 | 5 December 2026, 125 credits | |
| c2-04b.broken.purcell.01 (purcell) | ElevenLabs voice "Courtney - Friendly & Conversational", eleven_v4 | 5 December 2026, 141 credits | |
| c2-04b.broken.reimer.01 (reimer) | ElevenLabs voice "Josh coaching 50", eleven_v4 | 5 December 2026, 105 credits | |
| c2-04b.broken.weber.01 (weber) | ElevenLabs voice "Jeanette - Audiobook (2025-02-08_1330)", eleven_v4 | 5 December 2026, 131 credits | |
| c2-04b.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 95 credits | |
| c2-04b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 149 credits | |
| c2-04b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 214 credits | |
| c2-04b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 222 credits | |
| c2-04b.lead.okimaw.01 (okimaw) | ElevenLabs voice "Vanessa Voyce - Warm & Relatable", eleven_v4 | 5 December 2026, 121 credits | |
| c2-04b.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 107 credits | |
| c2-04b.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 104 credits | |
| c2-04b.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 175 credits | |
| c2-04b.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 197 credits | |
| c2-04b.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 148 credits | |
| c2-04b.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 176 credits | |
| c2-04b.outcome.bergeron.04 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 57 credits | |
| c2-04b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 99 credits | |
| c2-04b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 86 credits | |
| c2-04b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 110 credits | |
| c2-04b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 89 credits | |
| c2-04b.outcome.okimaw.01 (okimaw) | ElevenLabs voice "Vanessa Voyce - Warm & Relatable", eleven_v4 | 5 December 2026, 113 credits | |
| c2-04b.outcome.okimaw.02 (okimaw) | ElevenLabs voice "Vanessa Voyce - Warm & Relatable", eleven_v4 | 5 December 2026, 92 credits | |
| c2-04b.outcome.okimaw.03 (okimaw) | ElevenLabs voice "Vanessa Voyce - Warm & Relatable", eleven_v4 | 5 December 2026, 80 credits | |
| c2-05b.broken.brassard.01 (brassard) | ElevenLabs voice "Andrew - Smooth audio books", eleven_v4 | 5 December 2026, 86 credits | |
| c2-05b.broken.fiddler.01 (fiddler) | ElevenLabs voice "Josh - Teacher for Kids", eleven_v4 | 5 December 2026, 94 credits | |
| c2-05b.broken.landon.01 (landon) | ElevenLabs voice "Lucius P - Happy, Cheerful Character", eleven_v4 | 5 December 2026, 133 credits | |
| c2-05b.broken.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 5 December 2026, 94 credits | |
| c2-05b.broken.semenko.01 (semenko) | ElevenLabs voice "Coffee Rambler raw", eleven_v4 | 5 December 2026, 203 credits | |
| c2-05b.broken.vandale.01 (vandale) | ElevenLabs voice "Maya - Friendly and Cheerful", eleven_v4 | 5 December 2026, 113 credits | |
| c2-05b.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 86 credits | |
| c2-05b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 94 credits | |
| c2-05b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 159 credits | |
| c2-05b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 193 credits | |
| c2-05b.lead.fiddler.01 (fiddler) | ElevenLabs voice "Josh - Teacher for Kids", eleven_v4 | 5 December 2026, 134 credits | |
| c2-05b.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 108 credits | |
| c2-05b.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 105 credits | |
| c2-05b.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 143 credits | |
| c2-05b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 75 credits | |
| c2-05b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 109 credits | |
| c2-05b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 87 credits | |
| c2-05b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 87 credits | |
| c2-05b.outcome.fiddler.01 (fiddler) | ElevenLabs voice "Josh - Teacher for Kids", eleven_v4 | 5 December 2026, 85 credits | |
| c2-05b.outcome.fiddler.02 (fiddler) | ElevenLabs voice "Josh - Teacher for Kids", eleven_v4 | 5 December 2026, 88 credits | |
| c2-05b.outcome.fiddler.03 (fiddler) | ElevenLabs voice "Josh - Teacher for Kids", eleven_v4 | 5 December 2026, 58 credits | |
| c2-05b.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 194 credits | |
| c2-05b.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 132 credits | |
| c2-05b.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 163 credits | |
| c2-05b.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 56 credits | |
| c2-06b.broken.kuzma.01 (kuzma) | ElevenLabs voice "Joel – Inspiring American Male Narrator", eleven_v4 | 5 December 2026, 173 credits | |
| c2-06b.broken.mazurek.01 (mazurek) | ElevenLabs voice "My Stephanie", eleven_v4 | 5 December 2026, 99 credits | |
| c2-06b.broken.oleksyn.01 (oleksyn) | ElevenLabs voice "David engaging", eleven_v4 | 5 December 2026, 114 credits | |
| c2-06b.broken.patel.01 (patel) | ElevenLabs voice "Malu", eleven_v4 | 5 December 2026, 95 credits | |
| c2-06b.broken.shawna.01 (shawna) | ElevenLabs voice "Hope - Your conversational bestie", eleven_v4 | 5 December 2026, 152 credits | |
| c2-06b.broken.stobbe.01 (stobbe) | ElevenLabs voice "Opa Dave - Entertainment Santa", eleven_v4 | 5 December 2026, 91 credits | |
| c2-06b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 98 credits | |
| c2-06b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 109 credits | |
| c2-06b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 201 credits | |
| c2-06b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 165 credits | |
| c2-06b.lead.stobbe.01 (stobbe) | ElevenLabs voice "Opa Dave - Entertainment Santa", eleven_v4 | 5 December 2026, 141 credits | |
| c2-06b.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 95 credits | |
| c2-06b.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 103 credits | |
| c2-06b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 152 credits | |
| c2-06b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 89 credits | |
| c2-06b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 89 credits | |
| c2-06b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 81 credits | |
| c2-06b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 86 credits | |
| c2-06b.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 199 credits | |
| c2-06b.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 107 credits | |
| c2-06b.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 141 credits | |
| c2-06b.outcome.okafor.04 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 54 credits | |
| c2-06b.outcome.patel.01 (patel) | ElevenLabs voice "Malu", eleven_v4 | 5 December 2026, 89 credits | |
| c2-06b.outcome.patel.02 (patel) | ElevenLabs voice "Malu", eleven_v4 | 5 December 2026, 83 credits | |
| c2-06b.outcome.patel.03 (patel) | ElevenLabs voice "Malu", eleven_v4 | 5 December 2026, 77 credits | |
| c2-07b.broken.charpentier.01 (charpentier) | ElevenLabs voice "Adam - Distinct, Deep and Engaging", eleven_v4 | 5 December 2026, 163 credits | |
| c2-07b.broken.desjardins.01 (desjardins) | ElevenLabs voice "Liam - Energetic, Social Media Creator", eleven_v4 | 5 December 2026, 127 credits | |
| c2-07b.broken.hryhorchuk.01 (hryhorchuk) | ElevenLabs voice "Warm, Grounded Storyteller", eleven_v4 | 5 December 2026, 78 credits | |
| c2-07b.broken.lepine.01 (lepine) | ElevenLabs voice "Laura - Enthusiast, Quirky Attitude", eleven_v4 | 5 December 2026, 107 credits | |
| c2-07b.broken.nault.01 (nault) | ElevenLabs voice "Sarah Explains", eleven_v4 | 5 December 2026, 107 credits | |
| c2-07b.broken.zurowski.01 (zurowski) | ElevenLabs voice "Kerrigan", eleven_v4 | 5 December 2026, 87 credits | |
| c2-07b.closing.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 42 credits | |
| c2-07b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 141 credits | |
| c2-07b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 169 credits | |
| c2-07b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 209 credits | |
| c2-07b.lead.zurowski.01 (zurowski) | ElevenLabs voice "Kerrigan", eleven_v4 | 5 December 2026, 125 credits | |
| c2-07b.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 105 credits | |
| c2-07b.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 108 credits | |
| c2-07b.opening.haldane.01 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 139 credits | |
| c2-07b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 83 credits | |
| c2-07b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 86 credits | |
| c2-07b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 100 credits | |
| c2-07b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 88 credits | |
| c2-07b.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 236 credits | |
| c2-07b.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 116 credits | |
| c2-07b.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 192 credits | |
| c2-07b.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 62 credits | |
| c2-07b.outcome.zurowski.01 (zurowski) | ElevenLabs voice "Kerrigan", eleven_v4 | 5 December 2026, 65 credits | |
| c2-07b.outcome.zurowski.02 (zurowski) | ElevenLabs voice "Kerrigan", eleven_v4 | 5 December 2026, 81 credits | |
| c2-07b.outcome.zurowski.03 (zurowski) | ElevenLabs voice "Kerrigan", eleven_v4 | 5 December 2026, 84 credits | |
| c2-08b.broken.sych.01 (sych) | ElevenLabs voice "Cassidy", eleven_v4 | 5 December 2026, 117 credits | |
| c2-08b.broken.teichroeb.01 (teichroeb) | ElevenLabs voice "James Earl James Narrator", eleven_v4 | 5 December 2026, 201 credits | |
| c2-08b.broken.villeneuve.01 (villeneuve) | ElevenLabs voice "Alese Johnston Pro", eleven_v4 | 5 December 2026, 90 credits | |
| c2-08b.broken.warkentin.01 (warkentin) | ElevenLabs voice "John authoritative", eleven_v4 | 5 December 2026, 95 credits | |
| c2-08b.broken.yee.01 (yee) | ElevenLabs voice "Kota- Conversational & Modern Narration", eleven_v4 | 5 December 2026, 98 credits | |
| c2-08b.broken.zaharia.01 (zaharia) | ElevenLabs voice "Alex warm storyteller", eleven_v4 | 5 December 2026, 112 credits | |
| c2-08b.closing.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 98 credits | |
| c2-08b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 149 credits | |
| c2-08b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 180 credits | |
| c2-08b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 189 credits | |
| c2-08b.lead.yee.01 (yee) | ElevenLabs voice "Kota- Conversational & Modern Narration", eleven_v4 | 5 December 2026, 151 credits | |
| c2-08b.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 129 credits | |
| c2-08b.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 68 credits | |
| c2-08b.opening.feist.01 (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 147 credits | |
| c2-08b.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 192 credits | |
| c2-08b.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 142 credits | |
| c2-08b.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 144 credits | |
| c2-08b.outcome.bergeron.04 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 58 credits | |
| c2-08b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 93 credits | |
| c2-08b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 89 credits | |
| c2-08b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 113 credits | |
| c2-08b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 88 credits | |
| c2-08b.outcome.villeneuve.01 (villeneuve) | ElevenLabs voice "Alese Johnston Pro", eleven_v4 | 5 December 2026, 109 credits | |
| c2-08b.outcome.villeneuve.02 (villeneuve) | ElevenLabs voice "Alese Johnston Pro", eleven_v4 | 5 December 2026, 55 credits | |
| c2-08b.outcome.villeneuve.03 (villeneuve) | ElevenLabs voice "Alese Johnston Pro", eleven_v4 | 5 December 2026, 60 credits | |
| c2-09b.broken.gagne.01 (gagne) | ElevenLabs voice "Khadija– Warm, Youthful,  Conversational", eleven_v4 | 5 December 2026, 104 credits | |
| c2-09b.broken.gagne.01.r2 (gagne) | ElevenLabs voice "Angela - Conversational", eleven_v4 | 23 December 2026, 104 credits | |
| c2-09b.broken.knelsen.01 (knelsen) | ElevenLabs voice "Anne Marie – Warm & Engaging Narrator", eleven_v4 | 5 December 2026, 87 credits | |
| c2-09b.broken.vandenberg.01 (vandenberg) | ElevenLabs voice "Lotte - Smoky, Intimate & Contemporary", eleven_v4 | 5 December 2026, 103 credits | |
| c2-09b.broken.wasylyshen.01 (wasylyshen) | ElevenLabs voice "Faye 1", eleven_v4 | 5 December 2026, 172 credits | |
| c2-09b.broken.xiong.01 (xiong) | ElevenLabs voice "Nguyen Thi Dinh", eleven_v4 | 5 December 2026, 92 credits | |
| c2-09b.closing.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 76 credits | |
| c2-09b.intake.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 169 credits | |
| c2-09b.intake.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 146 credits | |
| c2-09b.intake.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 198 credits | |
| c2-09b.lead.gagne.01 (gagne) | ElevenLabs voice "Khadija– Warm, Youthful,  Conversational", eleven_v4 | 5 December 2026, 151 credits | |
| c2-09b.lead.gagne.01.r2 (gagne) | ElevenLabs voice "Angela - Conversational", eleven_v4 | 23 December 2026, 151 credits | |
| c2-09b.lead.gagne.02 (gagne) | ElevenLabs voice "Angela - Conversational", eleven_v4 | 23 December 2026, 141 credits | |
| c2-09b.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 94 credits | |
| c2-09b.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 55 credits | |
| c2-09b.opening.marr.01 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 172 credits | |
| c2-09b.outcome.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 111 credits | |
| c2-09b.outcome.crake.02 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 87 credits | |
| c2-09b.outcome.crake.03 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 91 credits | |
| c2-09b.outcome.crake.04 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 99 credits | |
| c2-09b.outcome.knelsen.01 (knelsen) | ElevenLabs voice "Anne Marie – Warm & Engaging Narrator", eleven_v4 | 5 December 2026, 123 credits | |
| c2-09b.outcome.knelsen.02 (knelsen) | ElevenLabs voice "Anne Marie – Warm & Engaging Narrator", eleven_v4 | 5 December 2026, 91 credits | |
| c2-09b.outcome.knelsen.03 (knelsen) | ElevenLabs voice "Anne Marie – Warm & Engaging Narrator", eleven_v4 | 5 December 2026, 104 credits | |
| c2-09b.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 231 credits | |
| c2-09b.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 106 credits | |
| c2-09b.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 186 credits | |
| c2-09b.outcome.lisle.04 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 59 credits | |
| d1-02b.broken.bhullar.01 (bhullar) | ElevenLabs voice "Jackson", eleven_v4 | 5 December 2026, 175 credits | |
| d1-02b.broken.hrynchuk.01 (hrynchuk) | ElevenLabs voice "Angela", eleven_v4 | 5 December 2026, 78 credits | |
| d1-02b.broken.mensah.01 (mensah) | ElevenLabs voice "Natasha - African American Woman", eleven_v4 | 5 December 2026, 97 credits | |
| d1-02b.broken.petrenko.01 (petrenko) | ElevenLabs voice "JM - Husky & Engaging", eleven_v4 | 5 December 2026, 107 credits | |
| d1-02b.broken.purcell.01 (purcell) | ElevenLabs voice "Courtney - Friendly & Conversational", eleven_v4 | 5 December 2026, 167 credits | |
| d1-02b.broken.vandermeer.01 (vandermeer) | ElevenLabs voice "Laura - a top narration voice", eleven_v4 | 5 December 2026, 123 credits | |
| d1-02b.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 96 credits | |
| d1-02b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 155 credits | |
| d1-02b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 147 credits | |
| d1-02b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 116 credits | |
| d1-02b.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 109 credits | |
| d1-02b.lead.bhullar.01 (bhullar) | ElevenLabs voice "Jackson", eleven_v4 | 5 December 2026, 162 credits | |
| d1-02b.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 155 credits | |
| d1-02b.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 85 credits | |
| d1-02b.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 178 credits | |
| d1-02b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 100 credits | |
| d1-02b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 103 credits | |
| d1-02b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 141 credits | |
| d1-02b.outcome.bhullar.01 (bhullar) | ElevenLabs voice "Jackson", eleven_v4 | 5 December 2026, 84 credits | |
| d1-02b.outcome.bhullar.02 (bhullar) | ElevenLabs voice "Jackson", eleven_v4 | 5 December 2026, 110 credits | |
| d1-02b.outcome.bhullar.03 (bhullar) | ElevenLabs voice "Jackson", eleven_v4 | 5 December 2026, 61 credits | |
| d1-02b.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 175 credits | |
| d1-02b.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 81 credits | |
| d1-02b.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 137 credits | |
| d1-03b.broken.brickman.01 (brickman) | ElevenLabs voice "Bill L. Oxley", eleven_v4 | 5 December 2026, 121 credits | |
| d1-03b.broken.fediuk.01 (fediuk) | ElevenLabs voice "Susie", eleven_v4 | 5 December 2026, 133 credits | |
| d1-03b.broken.martel.01 (martel) | ElevenLabs voice "Annie K - Calm, Grounded", eleven_v4 | 5 December 2026, 121 credits | |
| d1-03b.broken.moar.01 (moar) | ElevenLabs voice "Adam", eleven_v4 | 5 December 2026, 111 credits | |
| d1-03b.broken.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 5 December 2026, 105 credits | |
| d1-03b.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 84 credits | |
| d1-03b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 150 credits | |
| d1-03b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 106 credits | |
| d1-03b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 171 credits | |
| d1-03b.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 107 credits | |
| d1-03b.lead.fediuk.01 (fediuk) | ElevenLabs voice "Susie", eleven_v4 | 5 December 2026, 110 credits | |
| d1-03b.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 146 credits | |
| d1-03b.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 99 credits | |
| d1-03b.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 149 credits | |
| d1-03b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 93 credits | |
| d1-03b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 82 credits | |
| d1-03b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 115 credits | |
| d1-03b.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 212 credits | |
| d1-03b.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 127 credits | |
| d1-03b.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 189 credits | |
| d1-03b.outcome.fediuk.01 (fediuk) | ElevenLabs voice "Susie", eleven_v4 | 5 December 2026, 90 credits | |
| d1-03b.outcome.fediuk.02 (fediuk) | ElevenLabs voice "Susie", eleven_v4 | 5 December 2026, 92 credits | |
| d1-03b.outcome.fediuk.03 (fediuk) | ElevenLabs voice "Susie", eleven_v4 | 5 December 2026, 44 credits | |
| d1-04b.broken.beaulac.01 (beaulac) | ElevenLabs voice "Victoria - Warm & Relatable", eleven_v4 | 5 December 2026, 144 credits | |
| d1-04b.broken.bekkers.01 (bekkers) | ElevenLabs voice "Clara - Corporate & Training", eleven_v4 | 5 December 2026, 149 credits | |
| d1-04b.broken.bray.01 (bray) | ElevenLabs voice "Hale v3 - Expressive", eleven_v4 | 5 December 2026, 147 credits | |
| d1-04b.broken.lessard.01 (lessard) | ElevenLabs voice "Ziina - Confident & Clear", eleven_v4 | 5 December 2026, 185 credits | |
| d1-04b.broken.pyne.01 (pyne) | ElevenLabs voice "Sully", eleven_v4 | 5 December 2026, 139 credits | |
| d1-04b.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 86 credits | |
| d1-04b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 173 credits | |
| d1-04b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 161 credits | |
| d1-04b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 110 credits | |
| d1-04b.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 84 credits | |
| d1-04b.lead.beaulac.01 (beaulac) | ElevenLabs voice "Victoria - Warm & Relatable", eleven_v4 | 5 December 2026, 106 credits | |
| d1-04b.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 156 credits | |
| d1-04b.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 88 credits | |
| d1-04b.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 158 credits | |
| d1-04b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 86 credits | |
| d1-04b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 89 credits | |
| d1-04b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 125 credits | |
| d1-04b.outcome.beaulac.01 (beaulac) | ElevenLabs voice "Victoria - Warm & Relatable", eleven_v4 | 5 December 2026, 98 credits | |
| d1-04b.outcome.beaulac.02 (beaulac) | ElevenLabs voice "Victoria - Warm & Relatable", eleven_v4 | 5 December 2026, 53 credits | |
| d1-04b.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 191 credits | |
| d1-04b.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 85 credits | |
| d1-04b.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 168 credits | |
| d1-05b.broken.boudreau.01 (boudreau) | ElevenLabs voice "Declan Sage", eleven_v4 | 5 December 2026, 131 credits | |
| d1-05b.broken.cheung.01 (cheung) | ElevenLabs voice "Lauren B - Warm, Humanlike", eleven_v4 | 5 December 2026, 107 credits | |
| d1-05b.broken.ferraro.01 (ferraro) | ElevenLabs voice "Maryanne - Clear, Smooth, Warm", eleven_v4 | 5 December 2026, 174 credits | |
| d1-05b.broken.fitzpatrick.01 (fitzpatrick) | ElevenLabs voice "Alexandra - Conversational and Real", eleven_v4 | 5 December 2026, 149 credits | |
| d1-05b.broken.natarajan.01 (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 5 December 2026, 131 credits | |
| d1-05b.broken.redekop.01 (redekop) | ElevenLabs voice "Hey Its Brad", eleven_v4 | 5 December 2026, 134 credits | |
| d1-05b.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 58 credits | |
| d1-05b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 100 credits | |
| d1-05b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 151 credits | |
| d1-05b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 186 credits | |
| d1-05b.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 80 credits | |
| d1-05b.lead.redekop.01 (redekop) | ElevenLabs voice "Hey Its Brad", eleven_v4 | 5 December 2026, 149 credits | |
| d1-05b.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 100 credits | |
| d1-05b.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 88 credits | |
| d1-05b.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 107 credits | |
| d1-05b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 94 credits | |
| d1-05b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 89 credits | |
| d1-05b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 108 credits | |
| d1-05b.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 216 credits | |
| d1-05b.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 103 credits | |
| d1-05b.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 133 credits | |
| d1-05b.outcome.redekop.01 (redekop) | ElevenLabs voice "Hey Its Brad", eleven_v4 | 5 December 2026, 94 credits | |
| d1-05b.outcome.redekop.02 (redekop) | ElevenLabs voice "Hey Its Brad", eleven_v4 | 5 December 2026, 79 credits | |
| d1-05b.outcome.redekop.03 (redekop) | ElevenLabs voice "Hey Its Brad", eleven_v4 | 5 December 2026, 57 credits | |
| d2-02b.broken.bergland.01 (bergland) | ElevenLabs voice "Saje", eleven_v4 | 5 December 2026, 112 credits | |
| d2-02b.broken.brekke.01 (brekke) | ElevenLabs voice "Lauren B - Friendly & Comforting", eleven_v4 | 5 December 2026, 133 credits | |
| d2-02b.broken.hrabok.01 (hrabok) | ElevenLabs voice "carl upbeat host", eleven_v4 | 5 December 2026, 194 credits | |
| d2-02b.broken.ouellette.01 (ouellette) | ElevenLabs voice "OTIS", eleven_v4 | 5 December 2026, 69 credits | |
| d2-02b.broken.yuen.01 (yuen) | ElevenLabs voice "AKIRA - Bright, Warm, Clear & Friendly", eleven_v4 | 5 December 2026, 137 credits | |
| d2-02b.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 90 credits | |
| d2-02b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 182 credits | |
| d2-02b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 163 credits | |
| d2-02b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 134 credits | |
| d2-02b.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 91 credits | |
| d2-02b.lead.brekke.01 (brekke) | ElevenLabs voice "Lauren B - Friendly & Comforting", eleven_v4 | 5 December 2026, 131 credits | |
| d2-02b.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 141 credits | |
| d2-02b.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 71 credits | |
| d2-02b.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 148 credits | |
| d2-02b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 75 credits | |
| d2-02b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 104 credits | |
| d2-02b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 110 credits | |
| d2-02b.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 205 credits | |
| d2-02b.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 133 credits | |
| d2-02b.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 154 credits | |
| d2-02b.outcome.brekke.01 (brekke) | ElevenLabs voice "Lauren B - Friendly & Comforting", eleven_v4 | 5 December 2026, 93 credits | |
| d2-02b.outcome.brekke.02 (brekke) | ElevenLabs voice "Lauren B - Friendly & Comforting", eleven_v4 | 5 December 2026, 64 credits | |
| d2-02b.outcome.brekke.03 (brekke) | ElevenLabs voice "Lauren B - Friendly & Comforting", eleven_v4 | 5 December 2026, 91 credits | |
| d2-03b.broken.bilodeau.01 (bilodeau) | ElevenLabs voice "Benjamin - Deep, Warm, Calming", eleven_v4 | 5 December 2026, 106 credits | |
| d2-03b.broken.chartrand.01 (chartrand) | ElevenLabs voice "Trenton calm", eleven_v4 | 5 December 2026, 111 credits | |
| d2-03b.broken.dueck.01 (dueck) | ElevenLabs voice "Zion Aquila - Warm, conversational, deep", eleven_v4 | 5 December 2026, 128 credits | |
| d2-03b.broken.gareau.01 (gareau) | ElevenLabs voice "MArk -The Voting Zone", eleven_v4 | 5 December 2026, 106 credits | |
| d2-03b.broken.kachur.01 (kachur) | ElevenLabs voice "Eric - Young, Honest, Warm, Relatable", eleven_v4 | 5 December 2026, 167 credits | |
| d2-03b.broken.laliberte.01 (laliberte) | ElevenLabs voice "Dr. Thresia - calm, honest, comforting", eleven_v4 | 5 December 2026, 99 credits | |
| d2-03b.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 70 credits | |
| d2-03b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 149 credits | |
| d2-03b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 105 credits | |
| d2-03b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 204 credits | |
| d2-03b.lead.kachur.01 (kachur) | ElevenLabs voice "Eric - Young, Honest, Warm, Relatable", eleven_v4 | 5 December 2026, 120 credits | |
| d2-03b.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 144 credits | |
| d2-03b.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 85 credits | |
| d2-03b.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 132 credits | |
| d2-03b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 86 credits | |
| d2-03b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 92 credits | |
| d2-03b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 101 credits | |
| d2-03b.outcome.kachur.01 (kachur) | ElevenLabs voice "Eric - Young, Honest, Warm, Relatable", eleven_v4 | 5 December 2026, 91 credits | |
| d2-03b.outcome.kachur.02 (kachur) | ElevenLabs voice "Eric - Young, Honest, Warm, Relatable", eleven_v4 | 5 December 2026, 53 credits | |
| d2-03b.outcome.kachur.03 (kachur) | ElevenLabs voice "Eric - Young, Honest, Warm, Relatable", eleven_v4 | 5 December 2026, 81 credits | |
| d2-03b.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 224 credits | |
| d2-03b.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 149 credits | |
| d2-03b.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 123 credits | |
| d2-04.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 142 credits | |
| d2-04b.broken.gerwing.01 (gerwing) | ElevenLabs voice "Jane Hackett (Me)", eleven_v4 | 5 December 2026, 151 credits | |
| d2-04b.broken.grewal.01 (grewal) | ElevenLabs voice "Mithlesh newsroom", eleven_v4 | 5 December 2026, 173 credits | |
| d2-04b.broken.ilnicki.01 (ilnicki) | ElevenLabs voice "John Doe Deep", eleven_v4 | 5 December 2026, 93 credits | |
| d2-04b.broken.kimani.01 (kimani) | ElevenLabs voice "Kehinde  Ifadah", eleven_v4 | 5 December 2026, 97 credits | |
| d2-04b.broken.mirasty.01 (mirasty) | ElevenLabs voice "Edward deep warm", eleven_v4 | 5 December 2026, 120 credits | |
| d2-04b.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 65 credits | |
| d2-04b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 101 credits | |
| d2-04b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 144 credits | |
| d2-04b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 206 credits | |
| d2-04b.lead.grewal.01 (grewal) | ElevenLabs voice "Mithlesh newsroom", eleven_v4 | 5 December 2026, 150 credits | |
| d2-04b.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 107 credits | |
| d2-04b.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 56 credits | |
| d2-04b.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 141 credits | |
| d2-04b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 78 credits | |
| d2-04b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 73 credits | |
| d2-04b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 81 credits | |
| d2-04b.outcome.grewal.01 (grewal) | ElevenLabs voice "Mithlesh newsroom", eleven_v4 | 5 December 2026, 98 credits | |
| d2-04b.outcome.grewal.02 (grewal) | ElevenLabs voice "Mithlesh newsroom", eleven_v4 | 5 December 2026, 50 credits | |
| d2-04b.outcome.grewal.03 (grewal) | ElevenLabs voice "Mithlesh newsroom", eleven_v4 | 5 December 2026, 69 credits | |
| d2-04b.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 255 credits | |
| d2-04b.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 77 credits | |
| d2-04b.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 117 credits | |
| d2-05b.broken.babiuk.01 (babiuk) | ElevenLabs voice "Kate Ukraine", eleven_v4 | 5 December 2026, 187 credits | |
| d2-05b.broken.danylo.01 (danylo) | ElevenLabs voice "Todd - Clear, Engaging and Educational", eleven_v4 | 5 December 2026, 71 credits | |
| d2-05b.broken.dmytruk.01 (dmytruk) | ElevenLabs voice "Kostya", eleven_v4 | 5 December 2026, 69 credits | |
| d2-05b.broken.ewanchuk.01 (ewanchuk) | ElevenLabs voice "Ryan educator", eleven_v4 | 5 December 2026, 140 credits | |
| d2-05b.broken.ngo.01 (ngo) | ElevenLabs voice "Sarah - Cute, young, vibrant", eleven_v4 | 5 December 2026, 128 credits | |
| d2-05b.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 54 credits | |
| d2-05b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 132 credits | |
| d2-05b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 146 credits | |
| d2-05b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 188 credits | |
| d2-05b.lead.babiuk.01 (babiuk) | ElevenLabs voice "Kate Ukraine", eleven_v4 | 5 December 2026, 166 credits | |
| d2-05b.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 135 credits | |
| d2-05b.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 81 credits | |
| d2-05b.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 106 credits | |
| d2-05b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 72 credits | |
| d2-05b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 91 credits | |
| d2-05b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 81 credits | |
| d2-05b.outcome.babiuk.01 (babiuk) | ElevenLabs voice "Kate Ukraine", eleven_v4 | 5 December 2026, 75 credits | |
| d2-05b.outcome.babiuk.02 (babiuk) | ElevenLabs voice "Kate Ukraine", eleven_v4 | 5 December 2026, 86 credits | |
| d2-05b.outcome.babiuk.03 (babiuk) | ElevenLabs voice "Kate Ukraine", eleven_v4 | 5 December 2026, 76 credits | |
| d2-05b.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 181 credits | |
| d2-05b.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 62 credits | |
| d2-05b.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 143 credits | |
| d2-06b.broken.hiltz.01 (hiltz) | ElevenLabs voice "Easton calm friendly", eleven_v4 | 5 December 2026, 130 credits | |
| d2-06b.broken.isbister.01 (isbister) | ElevenLabs voice "Clara Storyteller", eleven_v4 | 5 December 2026, 120 credits | |
| d2-06b.broken.kirkness.01 (kirkness) | ElevenLabs voice "Brian", eleven_v4 | 5 December 2026, 108 credits | |
| d2-06b.broken.loewen.01 (loewen) | ElevenLabs voice "Emily E-Soft Female Storytelling, Prayer", eleven_v4 | 5 December 2026, 101 credits | |
| d2-06b.broken.paquette.01 (paquette) | ElevenLabs voice "AKH-Strong and Sharp", eleven_v4 | 5 December 2026, 126 credits | |
| d2-06b.broken.vasquez.01 (vasquez) | ElevenLabs voice "Olivia - English Latino", eleven_v4 | 5 December 2026, 115 credits | |
| d2-06b.closing.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 74 credits | |
| d2-06b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 144 credits | |
| d2-06b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 161 credits | |
| d2-06b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 178 credits | |
| d2-06b.lead.hiltz.01 (hiltz) | ElevenLabs voice "Easton calm friendly", eleven_v4 | 5 December 2026, 131 credits | |
| d2-06b.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 182 credits | |
| d2-06b.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 77 credits | |
| d2-06b.opening.achterberg.01 (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 144 credits | |
| d2-06b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 81 credits | |
| d2-06b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 93 credits | |
| d2-06b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 82 credits | |
| d2-06b.outcome.hiltz.01 (hiltz) | ElevenLabs voice "Easton calm friendly", eleven_v4 | 5 December 2026, 139 credits | |
| d2-06b.outcome.hiltz.02 (hiltz) | ElevenLabs voice "Easton calm friendly", eleven_v4 | 5 December 2026, 58 credits | |
| d2-06b.outcome.hiltz.03 (hiltz) | ElevenLabs voice "Easton calm friendly", eleven_v4 | 5 December 2026, 87 credits | |
| d2-06b.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 212 credits | |
| d2-06b.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 133 credits | |
| d2-06b.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 181 credits | |
| d2-07b.broken.castellano.01 (castellano) | ElevenLabs voice "Adam - Deep English Story Voice", eleven_v4 | 5 December 2026, 80 credits | |
| d2-07b.broken.nolin.01 (nolin) | ElevenLabs voice "Elise - Warm, Natural and Engaging", eleven_v4 | 5 December 2026, 165 credits | |
| d2-07b.broken.poitras.01 (poitras) | ElevenLabs voice "Bateman - Deep and Seductive", eleven_v4 | 5 December 2026, 108 credits | |
| d2-07b.broken.sinclair.01 (sinclair) | ElevenLabs voice "Rowan Grey - Professional Narrator", eleven_v4 | 5 December 2026, 132 credits | |
| d2-07b.broken.zielinski.01 (zielinski) | ElevenLabs voice "Bill - Health Nutrition Videos", eleven_v4 | 5 December 2026, 130 credits | |
| d2-07b.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 64 credits | |
| d2-07b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 205 credits | |
| d2-07b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 86 credits | |
| d2-07b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 173 credits | |
| d2-07b.lead.nolin.01 (nolin) | ElevenLabs voice "Elise - Warm, Natural and Engaging", eleven_v4 | 5 December 2026, 125 credits | |
| d2-07b.motion.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 329 credits | |
| d2-07b.motion.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 90 credits | |
| d2-07b.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 109 credits | |
| d2-07b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 104 credits | |
| d2-07b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 76 credits | |
| d2-07b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 104 credits | |
| d2-07b.outcome.nolin.01 (nolin) | ElevenLabs voice "Elise - Warm, Natural and Engaging", eleven_v4 | 5 December 2026, 121 credits | |
| d2-07b.outcome.nolin.02 (nolin) | ElevenLabs voice "Elise - Warm, Natural and Engaging", eleven_v4 | 5 December 2026, 52 credits | |
| d2-07b.outcome.nolin.03 (nolin) | ElevenLabs voice "Elise - Warm, Natural and Engaging", eleven_v4 | 5 December 2026, 75 credits | |
| d2-07b.outcome.okafor.01 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 244 credits | |
| d2-07b.outcome.okafor.02 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 94 credits | |
| d2-07b.outcome.okafor.03 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 148 credits | |
| d2-08.intake.amadi.04 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 143 credits | |
| d2-08b.broken.belcourt.01 (belcourt) | ElevenLabs voice "Tameika with Island Roots", eleven_v4 | 5 December 2026, 162 credits | |
| d2-08b.broken.gillespie.01 (gillespie) | ElevenLabs voice "Mark - Conversational, Story Telling", eleven_v4 | 5 December 2026, 86 credits | |
| d2-08b.broken.kowalski.01 (kowalski) | ElevenLabs voice "Lucy - Natural Conversation", eleven_v4 | 5 December 2026, 106 credits | |
| d2-08b.broken.ruzicka.01 (ruzicka) | ElevenLabs voice "Omar", eleven_v4 | 5 December 2026, 117 credits | |
| d2-08b.broken.sundqvist.01 (sundqvist) | ElevenLabs voice "Autumn Veil:  Warm. Reflective. Immersive. A", eleven_v4 | 5 December 2026, 147 credits | |
| d2-08b.closing.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 120 credits | |
| d2-08b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 173 credits | |
| d2-08b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 153 credits | |
| d2-08b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 240 credits | |
| d2-08b.lead.sundqvist.01 (sundqvist) | ElevenLabs voice "Autumn Veil:  Warm. Reflective. Immersive. A", eleven_v4 | 5 December 2026, 123 credits | |
| d2-08b.motion.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 110 credits | |
| d2-08b.motion.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 41 credits | |
| d2-08b.opening.strand.01 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 172 credits | |
| d2-08b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 120 credits | |
| d2-08b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 79 credits | |
| d2-08b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 95 credits | |
| d2-08b.outcome.bergeron.01 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 253 credits | |
| d2-08b.outcome.bergeron.02 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 78 credits | |
| d2-08b.outcome.bergeron.03 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 153 credits | |
| d2-08b.outcome.sundqvist.01 (sundqvist) | ElevenLabs voice "Autumn Veil:  Warm. Reflective. Immersive. A", eleven_v4 | 5 December 2026, 118 credits | |
| d2-08b.outcome.sundqvist.02 (sundqvist) | ElevenLabs voice "Autumn Veil:  Warm. Reflective. Immersive. A", eleven_v4 | 5 December 2026, 59 credits | |
| d2-08b.outcome.sundqvist.03 (sundqvist) | ElevenLabs voice "Autumn Veil:  Warm. Reflective. Immersive. A", eleven_v4 | 5 December 2026, 68 credits | |
| d2-09b.broken.achtymichuk.01 (achtymichuk) | ElevenLabs voice "Clara - Relaxing", eleven_v4 | 5 December 2026, 118 credits | |
| d2-09b.broken.esau.01 (esau) | ElevenLabs voice "Louis", eleven_v4 | 5 December 2026, 94 credits | |
| d2-09b.broken.jutras.01 (jutras) | ElevenLabs voice "K", eleven_v4 | 5 December 2026, 104 credits | |
| d2-09b.broken.karimi.01 (karimi) | ElevenLabs voice "Bishnu calm", eleven_v4 | 5 December 2026, 68 credits | |
| d2-09b.broken.unruh.01 (unruh) | ElevenLabs voice "Kim T. | Calm Guidance", eleven_v4 | 5 December 2026, 85 credits | |
| d2-09b.broken.yakimchuk.01 (yakimchuk) | ElevenLabs voice "Darko warm deep", eleven_v4 | 5 December 2026, 152 credits | |
| d2-09b.closing.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 53 credits | |
| d2-09b.intake.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 162 credits | |
| d2-09b.intake.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 171 credits | |
| d2-09b.intake.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 249 credits | |
| d2-09b.lead.yakimchuk.01 (yakimchuk) | ElevenLabs voice "Darko warm deep", eleven_v4 | 5 December 2026, 138 credits | |
| d2-09b.motion.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 175 credits | |
| d2-09b.motion.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 104 credits | |
| d2-09b.opening.crake.01 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 146 credits | |
| d2-09b.outcome.amadi.01 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 86 credits | |
| d2-09b.outcome.amadi.02 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 103 credits | |
| d2-09b.outcome.amadi.03 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 107 credits | |
| d2-09b.outcome.lisle.01 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 320 credits | |
| d2-09b.outcome.lisle.02 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 63 credits | |
| d2-09b.outcome.lisle.03 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 165 credits | |
| d2-09b.outcome.yakimchuk.01 (yakimchuk) | ElevenLabs voice "Darko warm deep", eleven_v4 | 5 December 2026, 90 credits | |
| d2-09b.outcome.yakimchuk.02 (yakimchuk) | ElevenLabs voice "Darko warm deep", eleven_v4 | 5 December 2026, 84 credits | |
| d2-09b.outcome.yakimchuk.03 (yakimchuk) | ElevenLabs voice "Darko warm deep", eleven_v4 | 5 December 2026, 58 credits | |
| stock.achterberg.call.bilodeau (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 22 credits | |
| stock.achterberg.call.boudreau (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 20 credits | |
| stock.achterberg.call.chartrand (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 32 credits | |
| stock.achterberg.call.dueck (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 20 credits | |
| stock.achterberg.call.fitzpatrick (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 24 credits | |
| stock.achterberg.call.isbister (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 22 credits | |
| stock.achterberg.call.paquette (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 34 credits | |
| stock.achterberg.call.purcell (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 42 credits | |
| stock.achterberg.call.vandermeer (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 23 credits | |
| stock.achterberg.call.vasquez (achterberg) | ElevenLabs voice "Bill - Wise, Mature, Balanced", eleven_v4 | 5 December 2026, 22 credits | |
| stock.achtymichuk.hold (achtymichuk) | ElevenLabs voice "Clara - Relaxing", eleven_v4 | 5 December 2026, 26 credits | |
| stock.ansah.hold (ansah) | ElevenLabs voice "Kubi - Clear Nigerian Female Explainer", eleven_v4 | 5 December 2026, 26 credits | |
| stock.babiuk.hold (babiuk) | ElevenLabs voice "Kate Ukraine", eleven_v4 | 5 December 2026, 26 credits | |
| stock.bachand.hold (bachand) | ElevenLabs voice "Michael C. Vincent", eleven_v4 | 5 December 2026, 26 credits | |
| stock.beaulac.hold (beaulac) | ElevenLabs voice "Victoria - Warm & Relatable", eleven_v4 | 5 December 2026, 26 credits | |
| stock.bekkers.hold (bekkers) | ElevenLabs voice "Clara - Corporate & Training", eleven_v4 | 5 December 2026, 26 credits | |
| stock.belcourt.hold (belcourt) | ElevenLabs voice "Tameika with Island Roots", eleven_v4 | 5 December 2026, 26 credits | |
| stock.bergland.hold (bergland) | ElevenLabs voice "Saje", eleven_v4 | 5 December 2026, 26 credits | |
| stock.bhullar.hold (bhullar) | ElevenLabs voice "Jackson", eleven_v4 | 5 December 2026, 26 credits | |
| stock.bilodeau.hold (bilodeau) | ElevenLabs voice "Benjamin - Deep, Warm, Calming", eleven_v4 | 5 December 2026, 26 credits | |
| stock.boudreau.hold (boudreau) | ElevenLabs voice "Declan Sage", eleven_v4 | 5 December 2026, 26 credits | |
| stock.bourassa.hold (bourassa) | ElevenLabs voice "kaylee", eleven_v4 | 5 December 2026, 26 credits | |
| stock.brassard.hold (brassard) | ElevenLabs voice "Andrew - Smooth audio books", eleven_v4 | 5 December 2026, 26 credits | |
| stock.bray.hold (bray) | ElevenLabs voice "Hale v3 - Expressive", eleven_v4 | 5 December 2026, 26 credits | |
| stock.brekke.hold (brekke) | ElevenLabs voice "Lauren B - Friendly & Comforting", eleven_v4 | 5 December 2026, 26 credits | |
| stock.brickman.hold (brickman) | ElevenLabs voice "Bill L. Oxley", eleven_v4 | 5 December 2026, 26 credits | |
| stock.castellano.hold (castellano) | ElevenLabs voice "Adam - Deep English Story Voice", eleven_v4 | 5 December 2026, 26 credits | |
| stock.charpentier.hold (charpentier) | ElevenLabs voice "Adam - Distinct, Deep and Engaging", eleven_v4 | 5 December 2026, 26 credits | |
| stock.chartrand.hold (chartrand) | ElevenLabs voice "Trenton calm", eleven_v4 | 5 December 2026, 26 credits | |
| stock.cheung.hold (cheung) | ElevenLabs voice "Lauren B - Warm, Humanlike", eleven_v4 | 5 December 2026, 26 credits | |
| stock.crake.call.brickman (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 20 credits | |
| stock.crake.call.castellano (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 26 credits | |
| stock.crake.call.dmytruk (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 22 credits | |
| stock.crake.call.esau (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 18 credits | |
| stock.crake.call.ewanchuk (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 34 credits | |
| stock.crake.call.jutras (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 32 credits | |
| stock.crake.call.moar (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 19 credits | |
| stock.crake.call.ngo (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 15 credits | |
| stock.crake.call.sinclair (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 32 credits | |
| stock.crake.call.unruh (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 19 credits | |
| stock.crake.call.zielinski (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 23 credits | |
| stock.danylo.hold (danylo) | ElevenLabs voice "Todd - Clear, Engaging and Educational", eleven_v4 | 5 December 2026, 26 credits | |
| stock.desjardins.hold (desjardins) | ElevenLabs voice "Liam - Energetic, Social Media Creator", eleven_v4 | 5 December 2026, 26 credits | |
| stock.desjarlais.hold (desjarlais) | ElevenLabs voice "Dallin - Storyteller", eleven_v4 | 5 December 2026, 26 credits | |
| stock.dmytruk.hold (dmytruk) | ElevenLabs voice "Kostya", eleven_v4 | 5 December 2026, 26 credits | |
| stock.doucette.hold (doucette) | ElevenLabs voice "Juno – Gen Z, Detached, Vocal Fry Vibes", eleven_v4 | 5 December 2026, 26 credits | |
| stock.dubois.hold (dubois) | ElevenLabs voice "The Pharaoh - Old Storyteller", eleven_v4 | 5 December 2026, 26 credits | |
| stock.dueck.hold (dueck) | ElevenLabs voice "Zion Aquila - Warm, conversational, deep", eleven_v4 | 5 December 2026, 26 credits | |
| stock.dziedzic.hold (dziedzic) | ElevenLabs voice "Katie — authentic and versatile", eleven_v4 | 5 December 2026, 26 credits | |
| stock.eberle.hold (eberle) | ElevenLabs voice "Jett - Gritty, Spunky Young Hero", eleven_v4 | 5 December 2026, 26 credits | |
| stock.esau.hold (esau) | ElevenLabs voice "Louis", eleven_v4 | 5 December 2026, 26 credits | |
| stock.ewanchuk.hold (ewanchuk) | ElevenLabs voice "Ryan educator", eleven_v4 | 5 December 2026, 26 credits | |
| stock.fediuk.hold (fediuk) | ElevenLabs voice "Susie", eleven_v4 | 5 December 2026, 26 credits | |
| stock.fehr.hold (fehr) | ElevenLabs voice "Eryn - Informative, Educational, Narrator, Tu", eleven_v4 | 5 December 2026, 26 credits | |
| stock.feist.call.goertzen (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 22 credits | |
| stock.feist.call.kalyniuk (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 23 credits | |
| stock.feist.call.kovacs (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 19 credits | |
| stock.feist.call.lucyk (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 19 credits | |
| stock.feist.call.sych (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 20 credits | |
| stock.feist.call.teichroeb (feist) | ElevenLabs voice "Kathryn - Pro, Warm, Intelligent", eleven_v4 | 5 December 2026, 25 credits | |
| stock.ferraro.hold (ferraro) | ElevenLabs voice "Maryanne - Clear, Smooth, Warm", eleven_v4 | 5 December 2026, 26 credits | |
| stock.fiddler.hold (fiddler) | ElevenLabs voice "Josh - Teacher for Kids", eleven_v4 | 5 December 2026, 26 credits | |
| stock.finn.hold (finn) | ElevenLabs voice "Adam - Authentic & Engaging Conversationalist", eleven_v4 | 5 December 2026, 26 credits | |
| stock.fitzpatrick.hold (fitzpatrick) | ElevenLabs voice "Alexandra - Conversational and Real", eleven_v4 | 5 December 2026, 26 credits | |
| stock.gagne.hold (gagne) | ElevenLabs voice "Khadija– Warm, Youthful,  Conversational", eleven_v4 | 5 December 2026, 26 credits | |
| stock.gagne.hold.r2 (gagne) | ElevenLabs voice "Angela - Conversational", eleven_v4 | 23 December 2026, 26 credits | |
| stock.gareau.hold (gareau) | ElevenLabs voice "MArk -The Voting Zone", eleven_v4 | 5 December 2026, 26 credits | |
| stock.gerwing.hold (gerwing) | ElevenLabs voice "Jane Hackett (Me)", eleven_v4 | 5 December 2026, 26 credits | |
| stock.gillespie.hold (gillespie) | ElevenLabs voice "Mark - Conversational, Story Telling", eleven_v4 | 5 December 2026, 26 credits | |
| stock.goertzen.hold (goertzen) | ElevenLabs voice "Jessica Anne Bogart - Conversational", eleven_v4 | 5 December 2026, 26 credits | |
| stock.grewal.hold (grewal) | ElevenLabs voice "Mithlesh newsroom", eleven_v4 | 5 December 2026, 26 credits | |
| stock.haldane.call.charpentier (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 25 credits | |
| stock.haldane.call.desjardins (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 25 credits | |
| stock.haldane.call.dubois (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 18 credits | |
| stock.haldane.call.hiebert (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 21 credits | |
| stock.haldane.call.lajeunesse (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 26 credits | |
| stock.haldane.call.landon (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 22 credits | |
| stock.haldane.call.lloyd (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 21 credits | |
| stock.haldane.call.semenko (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 21 credits | |
| stock.haldane.call.varden (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 20 credits | |
| stock.haldane.call.wiens (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 21 credits | |
| stock.hanowski.hold (hanowski) | ElevenLabs voice "Jay - POV, Storytime & Explainers", eleven_v4 | 5 December 2026, 26 credits | |
| stock.hiebert.hold (hiebert) | ElevenLabs voice "Armando (realistic)", eleven_v4 | 5 December 2026, 26 credits | |
| stock.hiltz.hold (hiltz) | ElevenLabs voice "Easton calm friendly", eleven_v4 | 5 December 2026, 26 credits | |
| stock.hrabok.hold (hrabok) | ElevenLabs voice "carl upbeat host", eleven_v4 | 5 December 2026, 26 credits | |
| stock.hryhorchuk.hold (hryhorchuk) | ElevenLabs voice "Warm, Grounded Storyteller", eleven_v4 | 5 December 2026, 26 credits | |
| stock.hrynchuk.hold (hrynchuk) | ElevenLabs voice "Angela", eleven_v4 | 5 December 2026, 26 credits | |
| stock.ilnicki.hold (ilnicki) | ElevenLabs voice "John Doe Deep", eleven_v4 | 5 December 2026, 26 credits | |
| stock.isbister.hold (isbister) | ElevenLabs voice "Clara Storyteller", eleven_v4 | 5 December 2026, 26 credits | |
| stock.jankowski.hold (jankowski) | ElevenLabs voice "Nick calm Tennessee", eleven_v4 | 5 December 2026, 26 credits | |
| stock.janzen.hold (janzen) | ElevenLabs voice "Juniper", eleven_v4 | 5 December 2026, 26 credits | |
| stock.jutras.hold (jutras) | ElevenLabs voice "K", eleven_v4 | 5 December 2026, 26 credits | |
| stock.kachur.hold (kachur) | ElevenLabs voice "Eric - Young, Honest, Warm, Relatable", eleven_v4 | 5 December 2026, 26 credits | |
| stock.kalyniuk.hold (kalyniuk) | ElevenLabs voice "Eryn", eleven_v4 | 5 December 2026, 26 credits | |
| stock.karimi.hold (karimi) | ElevenLabs voice "Bishnu calm", eleven_v4 | 5 December 2026, 26 credits | |
| stock.kimani.hold (kimani) | ElevenLabs voice "Kehinde  Ifadah", eleven_v4 | 5 December 2026, 26 credits | |
| stock.kirkness.hold (kirkness) | ElevenLabs voice "Brian", eleven_v4 | 5 December 2026, 26 credits | |
| stock.knelsen.hold (knelsen) | ElevenLabs voice "Anne Marie – Warm & Engaging Narrator", eleven_v4 | 5 December 2026, 26 credits | |
| stock.kovacs.hold (kovacs) | ElevenLabs voice "Eve - Narrative", eleven_v4 | 5 December 2026, 26 credits | |
| stock.kowalski.hold (kowalski) | ElevenLabs voice "Lucy - Natural Conversation", eleven_v4 | 5 December 2026, 26 credits | |
| stock.kuzma.hold (kuzma) | ElevenLabs voice "Joel – Inspiring American Male Narrator", eleven_v4 | 5 December 2026, 26 credits | |
| stock.lajeunesse.hold (lajeunesse) | ElevenLabs voice "Hayjuju", eleven_v4 | 5 December 2026, 26 credits | |
| stock.laliberte.hold (laliberte) | ElevenLabs voice "Dr. Thresia - calm, honest, comforting", eleven_v4 | 5 December 2026, 26 credits | |
| stock.landon.hold (landon) | ElevenLabs voice "Lucius P - Happy, Cheerful Character", eleven_v4 | 5 December 2026, 26 credits | |
| stock.lepine.hold (lepine) | ElevenLabs voice "Laura - Enthusiast, Quirky Attitude", eleven_v4 | 5 December 2026, 26 credits | |
| stock.lessard.hold (lessard) | ElevenLabs voice "Ziina - Confident & Clear", eleven_v4 | 5 December 2026, 26 credits | |
| stock.lloyd.hold (lloyd) | ElevenLabs voice "Knox Dark", eleven_v4 | 5 December 2026, 26 credits | |
| stock.loewen.hold (loewen) | ElevenLabs voice "Emily E-Soft Female Storytelling, Prayer", eleven_v4 | 5 December 2026, 26 credits | |
| stock.lucyk.hold (lucyk) | ElevenLabs voice "Adeline - Conversational Millennial", eleven_v4 | 5 December 2026, 26 credits | |
| stock.magnusson.hold (magnusson) | ElevenLabs voice "Joseph - Natural Conversations", eleven_v4 | 5 December 2026, 26 credits | |
| stock.mapplebeck.hold (mapplebeck) | ElevenLabs voice "Hope - The podcaster", eleven_v4 | 5 December 2026, 26 credits | |
| stock.marr.call.eberle (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 21 credits | |
| stock.marr.call.kuzma (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 20 credits | |
| stock.marr.call.magnusson (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 24 credits | |
| stock.marr.call.shawna (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 20 credits | |
| stock.marr.call.strathy (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 21 credits | |
| stock.marr.call.wasylyshen (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 26 credits | |
| stock.marr.call.wolfe (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 20 credits | |
| stock.martel.hold (martel) | ElevenLabs voice "Annie K - Calm, Grounded", eleven_v4 | 5 December 2026, 26 credits | |
| stock.mazurek.hold (mazurek) | ElevenLabs voice "My Stephanie", eleven_v4 | 5 December 2026, 26 credits | |
| stock.mensah.hold (mensah) | ElevenLabs voice "Natasha - African American Woman", eleven_v4 | 5 December 2026, 26 credits | |
| stock.mirasty.hold (mirasty) | ElevenLabs voice "Edward deep warm", eleven_v4 | 5 December 2026, 26 credits | |
| stock.moar.hold (moar) | ElevenLabs voice "Adam", eleven_v4 | 5 December 2026, 26 credits | |
| stock.nakamura.hold (nakamura) | ElevenLabs voice "Jazzy Larroy PVC", eleven_v4 | 5 December 2026, 26 credits | |
| stock.nault.hold (nault) | ElevenLabs voice "Sarah Explains", eleven_v4 | 5 December 2026, 26 credits | |
| stock.ngo.hold (ngo) | ElevenLabs voice "Sarah - Cute, young, vibrant", eleven_v4 | 5 December 2026, 26 credits | |
| stock.nolin.hold (nolin) | ElevenLabs voice "Elise - Warm, Natural and Engaging", eleven_v4 | 5 December 2026, 26 credits | |
| stock.nordstrom.hold (nordstrom) | ElevenLabs voice "Vivie", eleven_v4 | 5 December 2026, 26 credits | |
| stock.okimaw.hold (okimaw) | ElevenLabs voice "Vanessa Voyce - Warm & Relatable", eleven_v4 | 5 December 2026, 26 credits | |
| stock.oleksyn.hold (oleksyn) | ElevenLabs voice "David engaging", eleven_v4 | 5 December 2026, 26 credits | |
| stock.ouellette.hold (ouellette) | ElevenLabs voice "OTIS", eleven_v4 | 5 December 2026, 26 credits | |
| stock.paquette.hold (paquette) | ElevenLabs voice "AKH-Strong and Sharp", eleven_v4 | 5 December 2026, 26 credits | |
| stock.patel.hold (patel) | ElevenLabs voice "Malu", eleven_v4 | 5 December 2026, 26 credits | |
| stock.petrenko.hold (petrenko) | ElevenLabs voice "JM - Husky & Engaging", eleven_v4 | 5 December 2026, 26 credits | |
| stock.poitras.hold (poitras) | ElevenLabs voice "Bateman - Deep and Seductive", eleven_v4 | 5 December 2026, 26 credits | |
| stock.pyne.hold (pyne) | ElevenLabs voice "Sully", eleven_v4 | 5 December 2026, 26 credits | |
| stock.quast.hold (quast) | ElevenLabs voice "Burt - Good for narration", eleven_v4 | 5 December 2026, 26 credits | |
| stock.quinlan.hold (quinlan) | ElevenLabs voice "Matt Landon - The Guy Next Door", eleven_v4 | 5 December 2026, 26 credits | |
| stock.rahal.hold (rahal) | ElevenLabs voice "Nick deep confident", eleven_v4 | 5 December 2026, 26 credits | |
| stock.redekop.hold (redekop) | ElevenLabs voice "Hey Its Brad", eleven_v4 | 5 December 2026, 26 credits | |
| stock.reimer.hold (reimer) | ElevenLabs voice "Josh coaching 50", eleven_v4 | 5 December 2026, 26 credits | |
| stock.ruzicka.hold (ruzicka) | ElevenLabs voice "Omar", eleven_v4 | 5 December 2026, 26 credits | |
| stock.sadeghi.hold (sadeghi) | ElevenLabs voice "Joseph - Realistic Conversational Speech", eleven_v4 | 5 December 2026, 26 credits | |
| stock.sawchyn.hold (sawchyn) | ElevenLabs voice "Donovan", eleven_v4 | 5 December 2026, 26 credits | |
| stock.semenko.hold (semenko) | ElevenLabs voice "Coffee Rambler raw", eleven_v4 | 5 December 2026, 26 credits | |
| stock.shawna.hold (shawna) | ElevenLabs voice "Hope - Your conversational bestie", eleven_v4 | 5 December 2026, 26 credits | |
| stock.sinclair.hold (sinclair) | ElevenLabs voice "Rowan Grey - Professional Narrator", eleven_v4 | 5 December 2026, 26 credits | |
| stock.stobbe.hold (stobbe) | ElevenLabs voice "Opa Dave - Entertainment Santa", eleven_v4 | 5 December 2026, 26 credits | |
| stock.strand.call.belcourt (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 23 credits | |
| stock.strand.call.bray (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 18 credits | |
| stock.strand.call.gerwing (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 21 credits | |
| stock.strand.call.hrabok (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 19 credits | |
| stock.strand.call.kowalski (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 23 credits | |
| stock.strand.call.lessard (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 23 credits | |
| stock.strand.call.mirasty (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 20 credits | |
| stock.strand.call.yuen (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 16 credits | |
| stock.strathy.hold (strathy) | ElevenLabs voice "Ian Cartwell", eleven_v4 | 5 December 2026, 26 credits | |
| stock.sundqvist.hold (sundqvist) | ElevenLabs voice "Autumn Veil:  Warm. Reflective. Immersive. A", eleven_v4 | 5 December 2026, 26 credits | |
| stock.sych.hold (sych) | ElevenLabs voice "Cassidy", eleven_v4 | 5 December 2026, 26 credits | |
| stock.teichroeb.hold (teichroeb) | ElevenLabs voice "James Earl James Narrator", eleven_v4 | 5 December 2026, 26 credits | |
| stock.tennant.hold (tennant) | ElevenLabs voice "Trinity", eleven_v4 | 5 December 2026, 26 credits | |
| stock.trudel.hold (trudel) | ElevenLabs voice "Anya - Casual and friendly", eleven_v4 | 5 December 2026, 26 credits | |
| stock.unruh.hold (unruh) | ElevenLabs voice "Kim T. | Calm Guidance", eleven_v4 | 5 December 2026, 26 credits | |
| stock.vandale.hold (vandale) | ElevenLabs voice "Maya - Friendly and Cheerful", eleven_v4 | 5 December 2026, 26 credits | |
| stock.vandenberg.hold (vandenberg) | ElevenLabs voice "Lotte - Smoky, Intimate & Contemporary", eleven_v4 | 5 December 2026, 26 credits | |
| stock.vandermeer.hold (vandermeer) | ElevenLabs voice "Laura - a top narration voice", eleven_v4 | 5 December 2026, 26 credits | |
| stock.varden.hold (varden) | ElevenLabs voice "Sadie - Calm, Gritty, Warm", eleven_v4 | 5 December 2026, 26 credits | |
| stock.vasquez.hold (vasquez) | ElevenLabs voice "Olivia - English Latino", eleven_v4 | 5 December 2026, 26 credits | |
| stock.villeneuve.hold (villeneuve) | ElevenLabs voice "Alese Johnston Pro", eleven_v4 | 5 December 2026, 26 credits | |
| stock.warkentin.hold (warkentin) | ElevenLabs voice "John authoritative", eleven_v4 | 5 December 2026, 26 credits | |
| stock.wasylyshen.hold (wasylyshen) | ElevenLabs voice "Faye 1", eleven_v4 | 5 December 2026, 26 credits | |
| stock.weber.hold (weber) | ElevenLabs voice "Jeanette - Audiobook (2025-02-08_1330)", eleven_v4 | 5 December 2026, 26 credits | |
| stock.whitecalf.hold (whitecalf) | ElevenLabs voice "Jessica Anne Bogart - Narration", eleven_v4 | 5 December 2026, 26 credits | |
| stock.wiens.hold (wiens) | ElevenLabs voice "Ryan – Real-Talk UGC Product Reviewer Voice", eleven_v4 | 5 December 2026, 26 credits | |
| stock.wolfe.hold (wolfe) | ElevenLabs voice "Milo - Calm, Soothing", eleven_v4 | 5 December 2026, 26 credits | |
| stock.xiong.hold (xiong) | ElevenLabs voice "Nguyen Thi Dinh", eleven_v4 | 5 December 2026, 26 credits | |
| stock.yakimchuk.hold (yakimchuk) | ElevenLabs voice "Darko warm deep", eleven_v4 | 5 December 2026, 26 credits | |
| stock.yee.hold (yee) | ElevenLabs voice "Kota- Conversational & Modern Narration", eleven_v4 | 5 December 2026, 26 credits | |
| stock.yuen.hold (yuen) | ElevenLabs voice "AKIRA - Bright, Warm, Clear & Friendly", eleven_v4 | 5 December 2026, 26 credits | |
| stock.zaharia.hold (zaharia) | ElevenLabs voice "Alex warm storyteller", eleven_v4 | 5 December 2026, 26 credits | |
| stock.zayac.hold (zayac) | ElevenLabs voice "Brian Hale", eleven_v4 | 5 December 2026, 26 credits | |
| stock.zielinski.hold (zielinski) | ElevenLabs voice "Bill - Health Nutrition Videos", eleven_v4 | 5 December 2026, 26 credits | |
| stock.zurowski.hold (zurowski) | ElevenLabs voice "Kerrigan", eleven_v4 | 5 December 2026, 26 credits | |
| c1-04b.intake.crake.03.r2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 175 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c2-02b.motion.lisle.02.r2 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 112 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c2-02b.opening.haldane.01.r2 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 188 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c2-02b.outcome.crake.04.r2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 81 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c2-02b.outcome.lisle.01.r2 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 194 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c2-02b.outcome.lisle.02.r2 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 113 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c2-02b.outcome.lisle.04.r2 (lisle) | ElevenLabs voice "Michael - Articulate Black Male Voice", eleven_v4 | 5 December 2026, 53 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c2-03.outcome.crake.04.r2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 74 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c2-03.outcome.okafor.03.r2 (okafor) | ElevenLabs voice "Cheryl - Older & Polished", eleven_v4 | 5 December 2026, 119 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c2-03.outcome.quintero.02.r2 (quintero) | ElevenLabs voice "Yan- Enthusiastic mom", eleven_v4 | 5 December 2026, 67 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c3-02a.outcome.crake.03.r2 (crake) | ElevenLabs voice "Claire - Crisp & Unhurried", eleven_v4 | 5 December 2026, 106 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c3-02a.outcome.fairweather.02.r2 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 5 December 2026, 162 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c3-05a.outcome.fairweather.01.r2 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 5 December 2026, 230 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c3-05a.outcome.fairweather.02.r2 (fairweather) | ElevenLabs voice "Bestfield", eleven_v4 | 5 December 2026, 225 credits | Re-recorded (continuity pass: story fix or renamed character) |
| c3-05b.motion.venn.02.r2 (venn) | ElevenLabs voice "Tucker Thomas", eleven_v4 | 5 December 2026, 139 credits | Re-recorded (continuity pass: story fix or renamed character) |
| d2-02b.intake.amadi.02.r2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 164 credits | Re-recorded (continuity pass: story fix or renamed character) |
| d2-02b.opening.strand.01.r2 (strand) | ElevenLabs voice "Moriana - Dark, Seductive, Dangerous", eleven_v4 | 5 December 2026, 149 credits | Re-recorded (continuity pass: story fix or renamed character) |
| d2-02b.outcome.bergeron.01.r2 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 206 credits | Re-recorded (continuity pass: story fix or renamed character) |
| d2-02b.outcome.bergeron.02.r2 (bergeron) | ElevenLabs voice "Nan - Warm Vintage Storyteller", eleven_v4 | 5 December 2026, 134 credits | Re-recorded (continuity pass: story fix or renamed character) |
| d3-05b.intake.amadi.01.r2 (amadi) | ElevenLabs voice "Abby - Conversational, Warm, Funny", eleven_v4 | 5 December 2026, 194 credits | Re-recorded (continuity pass: story fix or renamed character) |
| d3-10a.opening.duquette.01.r2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 5 December 2026, 103 credits | Re-recorded (continuity pass: story fix or renamed character) |
| stock.duquette.call.fenwick.r2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 5 December 2026, 20 credits | Re-recorded (continuity pass: story fix or renamed character) |
| stock.duquette.call.lindqvist.r2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 5 December 2026, 19 credits | Re-recorded (continuity pass: story fix or renamed character) |
| stock.duquette.call.sandhu.r2 (duquette) | ElevenLabs voice "Jae", eleven_v4 | 5 December 2026, 20 credits | Re-recorded (continuity pass: story fix or renamed character) |
| stock.haldane.call.wiens.r2 (haldane) | ElevenLabs voice "Hollie Sue - Expressive, Warm, & Witty", eleven_v4 | 5 December 2026, 20 credits | Re-recorded (continuity pass: story fix or renamed character) |
| stock.marr.call.ashgrove.r2 (marr) | ElevenLabs voice "Eric - Smooth, Trustworthy", eleven_v4 | 5 December 2026, 25 credits | Re-recorded (continuity pass: story fix or renamed character) |
| bench.crown.call.ainsley.r2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 5 December 2026, 24 credits | Re-recorded (continuity pass: renamed character) |
| bench.crown.call.breck.r2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 5 December 2026, 19 credits | Re-recorded (continuity pass: renamed character) |
| bench.crown.call.ferris.r2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 5 December 2026, 42 credits | Re-recorded (continuity pass: renamed character) |
| bench.crown.call.okonkwo.r2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 5 December 2026, 19 credits | Re-recorded (continuity pass: renamed character) |
| bench.crown.call.siobhan.r2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 5 December 2026, 23 credits | Re-recorded (continuity pass: renamed character) |
| bench.crown.call.theo.r2 (bench.crown) | ElevenLabs voice "Jennifer - Calm & Professional", eleven_v4 | 5 December 2026, 21 credits | Re-recorded (continuity pass: renamed character) |
| bench.defence.call.halvorsen.r2 (bench.defence) | ElevenLabs voice "Joseph - The Persuasive Closer", eleven_v4 | 5 December 2026, 21 credits | Re-recorded (continuity pass: renamed character) |
| c1-01.lead.abbey.02 (abbey) | ElevenLabs voice "Katie - E-Learning & Podcast Host", eleven_v4 | 23 December 2026, 116 credits | |
| c1-01.lead.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 23 December 2026, 115 credits | |
| c1-01.lead.reyes.02 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 23 December 2026, 81 credits | |
| c1-02.lead.brandvold.01 (brandvold) | ElevenLabs voice "Jim - Casual Guy Next Door", eleven_v4 | 23 December 2026, 103 credits | |
| c1-02.lead.dhaliwal.01 (dhaliwal) | ElevenLabs voice "Blake Harlow - Natural & Confident", eleven_v4 | 23 December 2026, 100 credits | |
| c1-02.lead.dhaliwal.02 (dhaliwal) | ElevenLabs voice "Blake Harlow - Natural & Confident", eleven_v4 | 23 December 2026, 124 credits | |
| c1-02.lead.oduya.02 (oduya) | ElevenLabs voice "Yammin - Enthusiastic", eleven_v4 | 23 December 2026, 118 credits | |
| c1-02b.lead.bachand.02 (bachand) | ElevenLabs voice "Michael C. Vincent", eleven_v4 | 23 December 2026, 138 credits | |
| c1-02b.lead.bachand.03 (bachand) | ElevenLabs voice "Michael C. Vincent", eleven_v4 | 23 December 2026, 142 credits | |
| c1-02b.lead.fournier.01 (fournier) | ElevenLabs voice "Jason - Laid-back Pennsylvania Native", eleven_v4 | 23 December 2026, 101 credits | |
| c1-02b.lead.fournier.02 (fournier) | ElevenLabs voice "Jason - Laid-back Pennsylvania Native", eleven_v4 | 23 December 2026, 130 credits | |
| c1-02b.lead.trudel.01 (trudel) | ElevenLabs voice "Anya - Casual and friendly", eleven_v4 | 23 December 2026, 126 credits | |
| c1-02b.lead.trudel.02 (trudel) | ElevenLabs voice "Anya - Casual and friendly", eleven_v4 | 23 December 2026, 82 credits | |
| c1-03.lead.pelchat.01 (pelchat) | ElevenLabs voice "Amy Ann - conversational, calm, steady", eleven_v4 | 23 December 2026, 99 credits | |
| c1-03.lead.sutter.01 (sutter) | ElevenLabs voice "Leslie - Confident & Friendly", eleven_v4 | 23 December 2026, 148 credits | |
| c1-03.lead.sutter.02 (sutter) | ElevenLabs voice "Leslie - Confident & Friendly", eleven_v4 | 23 December 2026, 70 credits | |
| c1-03.lead.varga.02 (varga) | ElevenLabs voice "Gramma Sherry", eleven_v4 | 23 December 2026, 70 credits | |
| c1-03b.lead.mapplebeck.02 (mapplebeck) | ElevenLabs voice "Hope - The podcaster", eleven_v4 | 23 December 2026, 140 credits | |
| c1-03b.lead.mapplebeck.03 (mapplebeck) | ElevenLabs voice "Hope - The podcaster", eleven_v4 | 23 December 2026, 64 credits | |
| c1-03b.lead.quast.01 (quast) | ElevenLabs voice "Burt - Good for narration", eleven_v4 | 23 December 2026, 87 credits | |
| c1-03b.lead.quast.02 (quast) | ElevenLabs voice "Burt - Good for narration", eleven_v4 | 23 December 2026, 103 credits | |
| c1-03b.lead.quast.03 (quast) | ElevenLabs voice "Burt - Good for narration", eleven_v4 | 23 December 2026, 97 credits | |
| c1-04.lead.natarajan.01 (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 23 December 2026, 84 credits | |
| c1-04.lead.natarajan.02 (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 23 December 2026, 116 credits | |
| c1-04b.lead.sadeghi.01 (sadeghi) | ElevenLabs voice "Joseph - Realistic Conversational Speech", eleven_v4 | 23 December 2026, 125 credits | |
| c1-04b.lead.sadeghi.02 (sadeghi) | ElevenLabs voice "Joseph - Realistic Conversational Speech", eleven_v4 | 23 December 2026, 88 credits | |
| c1-04b.lead.sawchyn.01 (sawchyn) | ElevenLabs voice "Donovan", eleven_v4 | 23 December 2026, 137 credits | |
| c1-04b.lead.sawchyn.02 (sawchyn) | ElevenLabs voice "Donovan", eleven_v4 | 23 December 2026, 130 credits | |
| c1-04b.lead.whitecalf.02 (whitecalf) | ElevenLabs voice "Jessica Anne Bogart - Narration", eleven_v4 | 23 December 2026, 110 credits | |
| c1-05.lead.fenn.02 (fenn) | ElevenLabs voice "Faye - Warm, Confident & Comforting", eleven_v4 | 23 December 2026, 116 credits | |
| c1-05.lead.lindell.01 (lindell) | ElevenLabs voice "Sean - Warm & Friendly", eleven_v4 | 23 December 2026, 88 credits | |
| c1-05.lead.pankratz.01 (pankratz) | ElevenLabs voice "Heather", eleven_v4 | 23 December 2026, 100 credits | |
| c1-05.lead.pankratz.02 (pankratz) | ElevenLabs voice "Heather", eleven_v4 | 23 December 2026, 100 credits | |
| c1-05b.lead.finn.01 (finn) | ElevenLabs voice "Adam - Authentic & Engaging Conversationalist", eleven_v4 | 23 December 2026, 100 credits | |
| c1-05b.lead.finn.02 (finn) | ElevenLabs voice "Adam - Authentic & Engaging Conversationalist", eleven_v4 | 23 December 2026, 26 credits | |
| c1-06.lead.brightwater.01 (brightwater) | ElevenLabs voice "Lyra", eleven_v4 | 23 December 2026, 99 credits | |
| c1-06.lead.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 23 December 2026, 102 credits | |
| c1-06.lead.reyes.02 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 23 December 2026, 103 credits | |
| c1-06.lead.wierzba.02 (wierzba) | ElevenLabs voice "Jerry - Calm & Friendly", eleven_v4 | 23 December 2026, 98 credits | |
| d1-02.lead.dacosta.01 (dacosta) | ElevenLabs voice "Miles - AI Agent & Customer Support", eleven_v4 | 23 December 2026, 139 credits | |
| d1-02.lead.dacosta.02 (dacosta) | ElevenLabs voice "Miles - AI Agent & Customer Support", eleven_v4 | 23 December 2026, 97 credits | |
| d1-02.lead.natarajan.01 (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 23 December 2026, 110 credits | |
| d1-02.lead.natarajan.02 (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 23 December 2026, 94 credits | |
| d1-02.lead.pelletier.02 (pelletier) | ElevenLabs voice "Tanya-Grace, compassionate & strength", eleven_v4 | 23 December 2026, 143 credits | |
| d1-02.lead.pelletier.03 (pelletier) | ElevenLabs voice "Tanya-Grace, compassionate & strength", eleven_v4 | 23 December 2026, 163 credits | |
| d1-02.lead.rourke.01 (rourke) | ElevenLabs voice "Maven – True Crime & Mystery Narrator", eleven_v4 | 23 December 2026, 133 credits | |
| d1-02.lead.rourke.02 (rourke) | ElevenLabs voice "Maven – True Crime & Mystery Narrator", eleven_v4 | 23 December 2026, 91 credits | |
| d1-02b.lead.bhullar.02 (bhullar) | ElevenLabs voice "Jackson", eleven_v4 | 23 December 2026, 141 credits | |
| d1-02b.lead.bhullar.03 (bhullar) | ElevenLabs voice "Jackson", eleven_v4 | 23 December 2026, 148 credits | |
| d1-02b.lead.hrynchuk.01 (hrynchuk) | ElevenLabs voice "Angela", eleven_v4 | 23 December 2026, 130 credits | |
| d1-02b.lead.hrynchuk.02 (hrynchuk) | ElevenLabs voice "Angela", eleven_v4 | 23 December 2026, 115 credits | |
| d1-02b.lead.petrenko.01 (petrenko) | ElevenLabs voice "JM - Husky & Engaging", eleven_v4 | 23 December 2026, 164 credits | |
| d1-02b.lead.petrenko.02 (petrenko) | ElevenLabs voice "JM - Husky & Engaging", eleven_v4 | 23 December 2026, 89 credits | |
| d1-03.lead.abernathy.01 (abernathy) | ElevenLabs voice "Jessica - Engaging, textured, grounded", eleven_v4 | 23 December 2026, 101 credits | |
| d1-03.lead.abernathy.02 (abernathy) | ElevenLabs voice "Jessica - Engaging, textured, grounded", eleven_v4 | 23 December 2026, 120 credits | |
| d1-03.lead.marangoni.01 (marangoni) | ElevenLabs voice "Michael Warfield", eleven_v4 | 23 December 2026, 72 credits | |
| d1-03.lead.marangoni.02 (marangoni) | ElevenLabs voice "Michael Warfield", eleven_v4 | 23 December 2026, 120 credits | |
| d1-03.lead.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 23 December 2026, 144 credits | |
| d1-03.lead.reyes.02 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 23 December 2026, 86 credits | |
| d1-03.lead.thibodeau.02 (thibodeau) | ElevenLabs voice "Jax - Warm, Relaxed & Engaging", eleven_v4 | 23 December 2026, 133 credits | |
| d1-03.lead.thibodeau.03 (thibodeau) | ElevenLabs voice "Jax - Warm, Relaxed & Engaging", eleven_v4 | 23 December 2026, 92 credits | |
| d1-03b.lead.fediuk.02 (fediuk) | ElevenLabs voice "Susie", eleven_v4 | 23 December 2026, 134 credits | |
| d1-03b.lead.fediuk.03 (fediuk) | ElevenLabs voice "Susie", eleven_v4 | 23 December 2026, 114 credits | |
| d1-03b.lead.martel.01 (martel) | ElevenLabs voice "Annie K - Calm, Grounded", eleven_v4 | 23 December 2026, 148 credits | |
| d1-03b.lead.martel.02 (martel) | ElevenLabs voice "Annie K - Calm, Grounded", eleven_v4 | 23 December 2026, 108 credits | |
| d1-03b.lead.reyes.01 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 23 December 2026, 135 credits | |
| d1-03b.lead.reyes.02 (reyes) | ElevenLabs voice "Matthew - Calm Canadian", eleven_v4 | 23 December 2026, 90 credits | |
| d1-03b.lead.ruel.01 (ruel) | ElevenLabs voice "Joshua - Friendly & conversationalist", eleven_v4 | 23 December 2026, 154 credits | |
| d1-03b.lead.ruel.02 (ruel) | ElevenLabs voice "Joshua - Friendly & conversationalist", eleven_v4 | 23 December 2026, 107 credits | |
| d1-04.lead.fairbairn.02 (fairbairn) | ElevenLabs voice "David Edward", eleven_v4 | 23 December 2026, 68 credits | |
| d1-04.lead.fairbairn.03 (fairbairn) | ElevenLabs voice "David Edward", eleven_v4 | 23 December 2026, 112 credits | |
| d1-04.lead.lam.01 (lam) | ElevenLabs voice "Elisabeth - Clear, Expressive, Explainer", eleven_v4 | 23 December 2026, 132 credits | |
| d1-04.lead.lam.02 (lam) | ElevenLabs voice "Elisabeth - Clear, Expressive, Explainer", eleven_v4 | 23 December 2026, 80 credits | |
| d1-04.lead.mann.01 (mann) | ElevenLabs voice "Veronika - Sarcastic sassy & Lively", eleven_v4 | 23 December 2026, 81 credits | |
| d1-04.lead.mann.02 (mann) | ElevenLabs voice "Veronika - Sarcastic sassy & Lively", eleven_v4 | 23 December 2026, 92 credits | |
| d1-04b.lead.beaulac.02 (beaulac) | ElevenLabs voice "Victoria - Warm & Relatable", eleven_v4 | 23 December 2026, 152 credits | |
| d1-04b.lead.beaulac.03 (beaulac) | ElevenLabs voice "Victoria - Warm & Relatable", eleven_v4 | 23 December 2026, 105 credits | |
| d1-04b.lead.bekkers.01 (bekkers) | ElevenLabs voice "Clara - Corporate & Training", eleven_v4 | 23 December 2026, 171 credits | |
| d1-04b.lead.bekkers.02 (bekkers) | ElevenLabs voice "Clara - Corporate & Training", eleven_v4 | 23 December 2026, 90 credits | |
| d1-04b.lead.pyne.01 (pyne) | ElevenLabs voice "Sully", eleven_v4 | 23 December 2026, 139 credits | |
| d1-04b.lead.pyne.02 (pyne) | ElevenLabs voice "Sully", eleven_v4 | 23 December 2026, 108 credits | |
| d1-05.lead.arcand.02 (arcand) | ElevenLabs voice "Ava - Casual Girl Next Door", eleven_v4 | 23 December 2026, 163 credits | |
| d1-05.lead.arcand.03 (arcand) | ElevenLabs voice "Ava - Casual Girl Next Door", eleven_v4 | 23 December 2026, 68 credits | |
| d1-05.lead.moss.01 (moss) | ElevenLabs voice "David - Natural, warm and confident", eleven_v4 | 23 December 2026, 165 credits | |
| d1-05.lead.natarajan.01 (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 23 December 2026, 120 credits | |
| d1-05.lead.natarajan.02 (natarajan) | ElevenLabs voice "Nik - Friendly and informational", eleven_v4 | 23 December 2026, 79 credits | |
| d1-05.lead.pettigrew.01 (pettigrew) | ElevenLabs voice "Jacob L. - Calm Therapy & Wellness", eleven_v4 | 23 December 2026, 101 credits | |
| d1-05b.lead.cheung.01 (cheung) | ElevenLabs voice "Lauren B - Warm, Humanlike", eleven_v4 | 23 December 2026, 187 credits | |
| d1-05b.lead.redekop.02 (redekop) | ElevenLabs voice "Hey Its Brad", eleven_v4 | 23 December 2026, 156 credits | |
| d1-05b.lead.redekop.03 (redekop) | ElevenLabs voice "Hey Its Brad", eleven_v4 | 23 December 2026, 129 credits | |
| d1-06.lead.brandvold.02 (brandvold) | ElevenLabs voice "Jim - Casual Guy Next Door", eleven_v4 | 23 December 2026, 145 credits | |
| d1-06.lead.brandvold.03 (brandvold) | ElevenLabs voice "Jim - Casual Guy Next Door", eleven_v4 | 23 December 2026, 68 credits | |
| d1-06.lead.lachance.01 (lachance) | ElevenLabs voice "Elaris - bright, high, clear", eleven_v4 | 23 December 2026, 108 credits | |
| d1-06.lead.lachance.02 (lachance) | ElevenLabs voice "Elaris - bright, high, clear", eleven_v4 | 23 December 2026, 118 credits | |
| d1-06.lead.ostby.01 (ostby) | ElevenLabs voice "Marina Parrish - Calm & Friendly", eleven_v4 | 23 December 2026, 119 credits | |
| d1-06.lead.ostby.02 (ostby) | ElevenLabs voice "Marina Parrish - Calm & Friendly", eleven_v4 | 23 December 2026, 116 credits | |
| d1-06.lead.purcell.01 (purcell) | ElevenLabs voice "Courtney - Friendly & Conversational", eleven_v4 | 23 December 2026, 96 credits | |
| d1-06.lead.purcell.02 (purcell) | ElevenLabs voice "Courtney - Friendly & Conversational", eleven_v4 | 23 December 2026, 122 credits | |
| d1-06.lead.tollefson.01 (tollefson) | ElevenLabs voice "Bill - The Friendly American Expert", eleven_v4 | 23 December 2026, 105 credits | |
| d2-01.broken.ostby.01.r2 (ostby) | ElevenLabs voice "Marina Parrish - Calm & Friendly", eleven_v4 | 23 December 2026, 108 credits | |
| sc1-01.lead.ashworth.01 (ashworth) | ElevenLabs voice "Andrew J Griffin", eleven_v4 | 23 December 2026, 121 credits | |
| sc1-02.lead.oakes.01 (oakes) | ElevenLabs voice "Apple - Hip, fun, relatable & conversational narrator", eleven_v4 | 23 December 2026, 98 credits | |
| stock.lam.hold.r2 (lam) | ElevenLabs voice "Elisabeth - Clear, Expressive, Explainer", eleven_v4 | 23 December 2026, 26 credits | |
| stock.ostby.hold.r2 (ostby) | ElevenLabs voice "Marina Parrish - Calm & Friendly", eleven_v4 | 23 December 2026, 26 credits | |
| c2-01.lead.oyelaran.01 (oyelaran) | ElevenLabs voice "Ernie - Mature, Calm, Reassuring, Deep", eleven_v4 | 23 December 2026, 112 credits | |
| c2-01.lead.tymchuk.02 (tymchuk) | ElevenLabs voice "John Jay - Mature Midwest American Male", eleven_v4 | 23 December 2026, 123 credits | |
| c2-02.lead.okonjo.01 (okonjo) | ElevenLabs voice "Robert - Natural Texas Conversational", eleven_v4 | 23 December 2026, 110 credits | |
| c2-02.lead.tolland.01 (tolland) | ElevenLabs voice "Renez", eleven_v4 | 23 December 2026, 110 credits | |
| c2-02b.lead.dziedzic.02 (dziedzic) | ElevenLabs voice "Katie — authentic and versatile", eleven_v4 | 23 December 2026, 116 credits | |
| c2-02b.lead.dziedzic.03 (dziedzic) | ElevenLabs voice "Katie — authentic and versatile", eleven_v4 | 23 December 2026, 123 credits | |
| c2-02b.lead.zayac.01 (zayac) | ElevenLabs voice "Brian Hale", eleven_v4 | 23 December 2026, 83 credits | |
| c2-02b.lead.zayac.02 (zayac) | ElevenLabs voice "Brian Hale", eleven_v4 | 23 December 2026, 164 credits | |
| c2-03.lead.fyfe.01 (fyfe) | ElevenLabs voice "Roger - Laid-Back, Casual, Resonant", eleven_v4 | 23 December 2026, 148 credits | |
| c2-03.lead.sutter.01 (sutter) | ElevenLabs voice "Leslie - Confident & Friendly", eleven_v4 | 23 December 2026, 130 credits | |
| c2-03b.lead.bourassa.01 (bourassa) | ElevenLabs voice "kaylee", eleven_v4 | 23 December 2026, 99 credits | |
| c2-03b.lead.bourassa.02 (bourassa) | ElevenLabs voice "kaylee", eleven_v4 | 23 December 2026, 196 credits | |
| c2-03b.lead.hanowski.01 (hanowski) | ElevenLabs voice "Jay - POV, Storytime & Explainers", eleven_v4 | 23 December 2026, 102 credits | |
| c2-03b.lead.hanowski.02 (hanowski) | ElevenLabs voice "Jay - POV, Storytime & Explainers", eleven_v4 | 23 December 2026, 78 credits | |
| c2-03b.lead.quinlan.01 (quinlan) | ElevenLabs voice "Matt Landon - The Guy Next Door", eleven_v4 | 23 December 2026, 131 credits | |
| c2-03b.lead.quinlan.02 (quinlan) | ElevenLabs voice "Matt Landon - The Guy Next Door", eleven_v4 | 23 December 2026, 57 credits | |
| c2-03b.lead.quinlan.03 (quinlan) | ElevenLabs voice "Matt Landon - The Guy Next Door", eleven_v4 | 23 December 2026, 133 credits | |
| c2-04.lead.solberg.02 (solberg) | ElevenLabs voice "Julie Schneck", eleven_v4 | 23 December 2026, 119 credits | |
| c2-04.lead.whitfield.01 (whitfield) | ElevenLabs voice "William - Calm & Clear", eleven_v4 | 23 December 2026, 86 credits | |
| c2-04b.lead.okimaw.02 (okimaw) | ElevenLabs voice "Vanessa Voyce - Warm & Relatable", eleven_v4 | 23 December 2026, 157 credits | |
| c2-04b.lead.okimaw.03 (okimaw) | ElevenLabs voice "Vanessa Voyce - Warm & Relatable", eleven_v4 | 23 December 2026, 133 credits | |
| c2-04b.lead.weber.01 (weber) | ElevenLabs voice "Jeanette - Audiobook (2025-02-08_1330)", eleven_v4 | 23 December 2026, 142 credits | |
| c2-04b.lead.weber.02 (weber) | ElevenLabs voice "Jeanette - Audiobook (2025-02-08_1330)", eleven_v4 | 23 December 2026, 83 credits | |
| c2-05.lead.ruthven.01 (ruthven) | ElevenLabs voice "Jim - Calm & Friendly", eleven_v4 | 23 December 2026, 146 credits | |
| c2-05.lead.thakkar.01 (thakkar) | ElevenLabs voice "Ananya - Calm, Professional Recovery", eleven_v4 | 23 December 2026, 129 credits | |
| c2-05b.lead.fiddler.02 (fiddler) | ElevenLabs voice "Josh - Teacher for Kids", eleven_v4 | 23 December 2026, 146 credits | |
| c2-05b.lead.fiddler.03 (fiddler) | ElevenLabs voice "Josh - Teacher for Kids", eleven_v4 | 23 December 2026, 72 credits | |
| c2-05b.lead.fiddler.04 (fiddler) | ElevenLabs voice "Josh - Teacher for Kids", eleven_v4 | 23 December 2026, 149 credits | |
| c2-05b.lead.vandale.01 (vandale) | ElevenLabs voice "Maya - Friendly and Cheerful", eleven_v4 | 23 December 2026, 129 credits | |
| c2-05b.lead.vandale.02 (vandale) | ElevenLabs voice "Maya - Friendly and Cheerful", eleven_v4 | 23 December 2026, 132 credits | |
| c2-05b.lead.vandale.03 (vandale) | ElevenLabs voice "Maya - Friendly and Cheerful", eleven_v4 | 23 December 2026, 57 credits | |
| c2-06.lead.haverstock.01 (haverstock) | ElevenLabs voice "Todd - Serious", eleven_v4 | 23 December 2026, 160 credits | |
| c2-06.lead.ostergaard.01 (ostergaard) | ElevenLabs voice "Matthew Schmitz - Old Outlaw Cowboy", eleven_v4 | 23 December 2026, 102 credits | |
| c2-06b.lead.stobbe.02 (stobbe) | ElevenLabs voice "Opa Dave - Entertainment Santa", eleven_v4 | 23 December 2026, 94 credits | |
| c2-07b.lead.lepine.01 (lepine) | ElevenLabs voice "Laura - Enthusiast, Quirky Attitude", eleven_v4 | 23 December 2026, 130 credits | |
| c2-07b.lead.lepine.02 (lepine) | ElevenLabs voice "Laura - Enthusiast, Quirky Attitude", eleven_v4 | 23 December 2026, 71 credits | |
| c2-07b.lead.zurowski.02 (zurowski) | ElevenLabs voice "Kerrigan", eleven_v4 | 23 December 2026, 100 credits | |
| c2-07b.lead.zurowski.03 (zurowski) | ElevenLabs voice "Kerrigan", eleven_v4 | 23 December 2026, 92 credits | |
| c2-08.lead.tkachuk.01 (tkachuk) | ElevenLabs voice "Heather Rey", eleven_v4 | 23 December 2026, 141 credits | |
| c2-08b.lead.warkentin.01 (warkentin) | ElevenLabs voice "John authoritative", eleven_v4 | 23 December 2026, 168 credits | |
| c2-08b.lead.warkentin.02 (warkentin) | ElevenLabs voice "John authoritative", eleven_v4 | 23 December 2026, 147 credits | |
| c2-09.lead.evan.01 (evan) | ElevenLabs voice "Nero Long - Young Asian Man, Soft, Sharp", eleven_v4 | 23 December 2026, 116 credits | |
| c2-09b.lead.knelsen.01 (knelsen) | ElevenLabs voice "Anne Marie – Warm & Engaging Narrator", eleven_v4 | 23 December 2026, 108 credits | |
| c2-09b.lead.knelsen.02 (knelsen) | ElevenLabs voice "Anne Marie – Warm & Engaging Narrator", eleven_v4 | 23 December 2026, 119 credits | |
| c2-09b.lead.knelsen.03 (knelsen) | ElevenLabs voice "Anne Marie – Warm & Engaging Narrator", eleven_v4 | 23 December 2026, 175 credits | |
| c2-09b.lead.vandenberg.01 (vandenberg) | ElevenLabs voice "Lotte - Smoky, Intimate & Contemporary", eleven_v4 | 23 December 2026, 129 credits | |
| c2-09b.lead.vandenberg.02 (vandenberg) | ElevenLabs voice "Lotte - Smoky, Intimate & Contemporary", eleven_v4 | 23 December 2026, 97 credits | |
| d2-01.lead.halvorsen.01 (halvorsen) | ElevenLabs voice "Brad - Phone Memos", eleven_v4 | 23 December 2026, 117 credits | |
| d2-01.lead.halvorsen.02 (halvorsen) | ElevenLabs voice "Brad - Phone Memos", eleven_v4 | 23 December 2026, 89 credits | |
| d2-01.lead.lusk.02 (lusk) | ElevenLabs voice "Mark Boulder", eleven_v4 | 23 December 2026, 115 credits | |
| d2-02.lead.abernathy.02 (abernathy) | ElevenLabs voice "Jessica - Engaging, textured, grounded", eleven_v4 | 23 December 2026, 72 credits | |
| d2-02.lead.lacasse.01 (lacasse) | ElevenLabs voice "Queen Kat", eleven_v4 | 23 December 2026, 124 credits | |
| d2-02.lead.wozniak.01 (wozniak) | ElevenLabs voice "Mike Deez", eleven_v4 | 23 December 2026, 122 credits | |
| d2-02b.lead.brekke.02 (brekke) | ElevenLabs voice "Lauren B - Friendly & Comforting", eleven_v4 | 23 December 2026, 148 credits | |
| d2-02b.lead.brekke.03 (brekke) | ElevenLabs voice "Lauren B - Friendly & Comforting", eleven_v4 | 23 December 2026, 139 credits | |
| d2-03.lead.mwangi.02 (mwangi) | ElevenLabs voice "Kofi Safo", eleven_v4 | 23 December 2026, 101 credits | |
| d2-03b.lead.gareau.01 (gareau) | ElevenLabs voice "MArk -The Voting Zone", eleven_v4 | 23 December 2026, 92 credits | |
| d2-03b.lead.gareau.02 (gareau) | ElevenLabs voice "MArk -The Voting Zone", eleven_v4 | 23 December 2026, 161 credits | |
| d2-03b.lead.kachur.02 (kachur) | ElevenLabs voice "Eric - Young, Honest, Warm, Relatable", eleven_v4 | 23 December 2026, 166 credits | |
| d2-03b.lead.kachur.03 (kachur) | ElevenLabs voice "Eric - Young, Honest, Warm, Relatable", eleven_v4 | 23 December 2026, 182 credits | |
| d2-03b.lead.laliberte.01 (laliberte) | ElevenLabs voice "Dr. Thresia - calm, honest, comforting", eleven_v4 | 23 December 2026, 122 credits | |
| d2-03b.lead.laliberte.02 (laliberte) | ElevenLabs voice "Dr. Thresia - calm, honest, comforting", eleven_v4 | 23 December 2026, 168 credits | |
| d2-04.lead.beaulieu.01 (beaulieu) | ElevenLabs voice "Leslie - Believable Explainer & Podcast", eleven_v4 | 23 December 2026, 143 credits | |
| d2-04.lead.bly.02 (bly) | ElevenLabs voice "sain voice", eleven_v4 | 23 December 2026, 124 credits | |
| d2-04.lead.dacosta.01 (dacosta) | ElevenLabs voice "Miles - AI Agent & Customer Support", eleven_v4 | 23 December 2026, 125 credits | |
| d2-04.lead.rourke.01 (rourke) | ElevenLabs voice "Maven – True Crime & Mystery Narrator", eleven_v4 | 23 December 2026, 104 credits | |
| d2-04b.lead.grewal.02 (grewal) | ElevenLabs voice "Mithlesh newsroom", eleven_v4 | 23 December 2026, 118 credits | |
| d2-04b.lead.grewal.03 (grewal) | ElevenLabs voice "Mithlesh newsroom", eleven_v4 | 23 December 2026, 134 credits | |
| d2-05.lead.fairbairn.01 (fairbairn) | ElevenLabs voice "David Edward", eleven_v4 | 23 December 2026, 132 credits | |
| d2-05.lead.pahl.02 (pahl) | ElevenLabs voice "Christopher", eleven_v4 | 23 December 2026, 116 credits | |
| d2-05.lead.rostami.01 (rostami) | ElevenLabs voice "Dr. Eddyee Siingh - Warm and Mature", eleven_v4 | 23 December 2026, 143 credits | |
| d2-05b.lead.babiuk.02 (babiuk) | ElevenLabs voice "Kate Ukraine", eleven_v4 | 23 December 2026, 150 credits | |
| d2-05b.lead.babiuk.03 (babiuk) | ElevenLabs voice "Kate Ukraine", eleven_v4 | 23 December 2026, 137 credits | |
| d2-05b.lead.danylo.01 (danylo) | ElevenLabs voice "Todd - Clear, Engaging and Educational", eleven_v4 | 23 December 2026, 146 credits | |
| d2-05b.lead.danylo.02 (danylo) | ElevenLabs voice "Todd - Clear, Engaging and Educational", eleven_v4 | 23 December 2026, 169 credits | |
| d2-05b.lead.danylo.03 (danylo) | ElevenLabs voice "Todd - Clear, Engaging and Educational", eleven_v4 | 23 December 2026, 103 credits | |
| d2-05b.lead.dmytruk.01 (dmytruk) | ElevenLabs voice "Kostya", eleven_v4 | 23 December 2026, 133 credits | |
| d2-05b.lead.ngo.01 (ngo) | ElevenLabs voice "Sarah - Cute, young, vibrant", eleven_v4 | 23 December 2026, 117 credits | |
| d2-05b.lead.ngo.02 (ngo) | ElevenLabs voice "Sarah - Cute, young, vibrant", eleven_v4 | 23 December 2026, 103 credits | |
| d2-06.lead.dupuis.01 (dupuis) | ElevenLabs voice "Lip - Sincere, Clear & Warm", eleven_v4 | 23 December 2026, 135 credits | |
| d2-06.lead.haddad.02 (haddad) | ElevenLabs voice "Hope - Conversational Agent", eleven_v4 | 23 December 2026, 61 credits | |
| d2-06.lead.tanaka.01 (tanaka) | ElevenLabs voice "Jacob L. - Clear eLearning & Explainers", eleven_v4 | 23 December 2026, 103 credits | |
| d2-06b.lead.hiltz.02 (hiltz) | ElevenLabs voice "Easton calm friendly", eleven_v4 | 23 December 2026, 160 credits | |
| d2-06b.lead.hiltz.03 (hiltz) | ElevenLabs voice "Easton calm friendly", eleven_v4 | 23 December 2026, 95 credits | |
| d2-06b.lead.loewen.01 (loewen) | ElevenLabs voice "Emily E-Soft Female Storytelling, Prayer", eleven_v4 | 23 December 2026, 154 credits | |
| d2-06b.lead.loewen.02 (loewen) | ElevenLabs voice "Emily E-Soft Female Storytelling, Prayer", eleven_v4 | 23 December 2026, 161 credits | |
| d2-07.lead.rhonda.01 (rhonda) | ElevenLabs voice "Rachel - Clear, Calm, Narrative", eleven_v4 | 23 December 2026, 139 credits | |
| d2-07.lead.sarna.01 (sarna) | ElevenLabs voice "Meera - Gentle and Clear", eleven_v4 | 23 December 2026, 141 credits | |
| d2-07.lead.seaborn.02 (seaborn) | ElevenLabs voice "Sebastian - The Financial Narrator", eleven_v4 | 23 December 2026, 90 credits | |
| d2-07b.lead.castellano.01 (castellano) | ElevenLabs voice "Adam - Deep English Story Voice", eleven_v4 | 23 December 2026, 96 credits | |
| d2-07b.lead.castellano.02 (castellano) | ElevenLabs voice "Adam - Deep English Story Voice", eleven_v4 | 23 December 2026, 66 credits | |
| d2-07b.lead.nolin.02 (nolin) | ElevenLabs voice "Elise - Warm, Natural and Engaging", eleven_v4 | 23 December 2026, 156 credits | |
| d2-08.lead.abernathy.01 (abernathy) | ElevenLabs voice "Jessica - Engaging, textured, grounded", eleven_v4 | 23 December 2026, 167 credits | |
| d2-08b.lead.gillespie.01 (gillespie) | ElevenLabs voice "Mark - Conversational, Story Telling", eleven_v4 | 23 December 2026, 101 credits | |
| d2-08b.lead.gillespie.02 (gillespie) | ElevenLabs voice "Mark - Conversational, Story Telling", eleven_v4 | 23 December 2026, 199 credits | |
| d2-08b.lead.ruzicka.01 (ruzicka) | ElevenLabs voice "Omar", eleven_v4 | 23 December 2026, 172 credits | |
| d2-08b.lead.ruzicka.02 (ruzicka) | ElevenLabs voice "Omar", eleven_v4 | 23 December 2026, 161 credits | |
| d2-08b.lead.sundqvist.02 (sundqvist) | ElevenLabs voice "Autumn Veil:  Warm. Reflective. Immersive. A", eleven_v4 | 23 December 2026, 141 credits | |
| d2-08b.lead.sundqvist.03 (sundqvist) | ElevenLabs voice "Autumn Veil:  Warm. Reflective. Immersive. A", eleven_v4 | 23 December 2026, 156 credits | |
| d2-09.lead.solheim.01 (solheim) | ElevenLabs voice "Lauren B - Friendly & Engaging Customer Care Agent", eleven_v4 | 23 December 2026, 130 credits | |
| d2-09b.lead.achtymichuk.01 (achtymichuk) | ElevenLabs voice "Clara - Relaxing", eleven_v4 | 23 December 2026, 120 credits | |
| d2-09b.lead.achtymichuk.02 (achtymichuk) | ElevenLabs voice "Clara - Relaxing", eleven_v4 | 23 December 2026, 236 credits | |
| d2-09b.lead.esau.01 (esau) | ElevenLabs voice "Louis", eleven_v4 | 23 December 2026, 56 credits | |
| d2-09b.lead.esau.02 (esau) | ElevenLabs voice "Louis", eleven_v4 | 23 December 2026, 90 credits | |
| d2-09b.lead.karimi.01 (karimi) | ElevenLabs voice "Bishnu calm", eleven_v4 | 23 December 2026, 85 credits | |
| d2-09b.lead.karimi.02 (karimi) | ElevenLabs voice "Bishnu calm", eleven_v4 | 23 December 2026, 133 credits | |
| d2-09b.lead.yakimchuk.02 (yakimchuk) | ElevenLabs voice "Darko warm deep", eleven_v4 | 23 December 2026, 104 credits | |
| d2-09b.lead.yakimchuk.03 (yakimchuk) | ElevenLabs voice "Darko warm deep", eleven_v4 | 23 December 2026, 120 credits | |
| d2-10.lead.fairbairn.01 (fairbairn) | ElevenLabs voice "David Edward", eleven_v4 | 23 December 2026, 150 credits | |
| sc2-01.lead.gretchen.01 (gretchen) | ElevenLabs voice "Storyteller Mom", eleven_v4 | 23 December 2026, 69 credits | |
| sc2-02.lead.shayla.01 (shayla) | ElevenLabs voice "Jill - Young Adult Fiction Audiobook", eleven_v4 | 23 December 2026, 74 credits | |
| sc2-02.lead.shayla.02 (shayla) | ElevenLabs voice "Jill - Young Adult Fiction Audiobook", eleven_v4 | 23 December 2026, 67 credits | |

## Code

| Library | Licence |
| --- | --- |
| three.js | MIT |
| meshoptimizer decoder (in three.js, used for the 3D files) | MIT |
| Basis Universal transcoder (`public/basis/`, copied from three.js) | Apache 2.0 |
| sfc32 and cyrb128 (in `game/rules/rng.ts`) | Public domain |
