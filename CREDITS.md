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

## 3D, textures, audio

Textures (Poly Haven, CC0). Downloaded at build time by `art/lib/kit.py`;
the 1k colour maps end up inside `public/proof/court/corner.glb`.

| Asset | Author | Link | Licence | Changes |
| --- | --- | --- | --- | --- |
| Ash Veneer | Poly Haven | https://polyhaven.com/a/ash_veneer | CC0 | Colour map only, 1k, tiled on the panelling, bench and witness box |
| Plastered Wall 04 | Poly Haven | https://polyhaven.com/a/plastered_wall_04 | CC0 | Colour map only, 1k, tinted warm white |
| Large Floor Tiles 02 | Poly Haven | https://polyhaven.com/a/large_floor_tiles_02 | CC0 | Colour map only, 1k, tinted lighter |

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
| Female_Adult_13 (facial version), used for Ines Haldane | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Business_Male_03 (facial version), used for Gideon Marr | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Police_Male_01 (facial version), used for Cst. Jordan Reyes | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Female_Adult_11 (facial version), used for Cst. Meera Natarajan | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Female_Adult_14 (facial version), used for Det. Cst. Leanne Purcell | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Female_Adult_06 (facial version), used for Amira Haddad | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Kept 15 visemes and 17 face shapes of 175; textures shrunk to 1k WebP; normal maps kept, specular maps dropped |
| Animations f_idle_breathe_01, f_gestic_talk_neutral_01, f_gestic_listen_neutral_01 and the male takes m_idle_breathe_01, m_gestic_talk_neutral_01, m_gestic_listen_neutral_01 | Microsoft (Rocketbox Studios) | https://github.com/microsoft/Microsoft-Rocketbox | MIT | Retargeted to each avatar's rest pose; talk and listen trimmed to 10 seconds; 15 samples a second |

The arms of Northmark on the courtroom wall are invented for the game and
built in code (`art/court/corner.py`).

## Voice

Generated with ElevenLabs on Kelbo's account, one line at a time after his
yes (docs/HANDOFF.md section 9). The audio lives outside this repo, in
`Jxstrr0/longlight-assets` under `files/ontherecord/voice/`, served from
`https://assets.longlight.games/ontherecord/voice/<line ID>.mp3`. Only the
word timings are here, in `public/voice/timings.json`.

| Line | Voice | Made | Notes |
| --- | --- | --- | --- |
| d1-01.cross.haddad.03 (Amira Haddad) | ElevenLabs stock voice "Hope", eleven_multilingual_v2 | 3 December 2026, 59 credits | Test line for lip-sync; audio and timings unchanged |

## Code

| Library | Licence |
| --- | --- |
| three.js | MIT |
| meshoptimizer decoder (in three.js, used for the 3D files) | MIT |
| Basis Universal transcoder (`public/basis/`, copied from three.js) | Apache 2.0 |
| sfc32 and cyrb128 (in `game/rules/rng.ts`) | Public domain |
