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

Downloads (Poly Haven textures, Rocketbox files) are cached in `art/out/tmp/`,
which git ignores.

## What's here

| Script | Makes |
| --- | --- |
| `lib/kit.py` | Shared helpers: box-built geometry, materials, Poly Haven fetch, lightmap unwrap, Cycles bake, denoise, previews, glTF export |
| `court/corner.py` | The pipeline-proof courtroom corner: `public/proof/court/` (glb, lightmap PNG, manifest) and Cycles previews in `out/court/` |
| `people/build.py` | One talking character from a Rocketbox avatar: `public/proof/people/<id>.glb` plus a manifest of face shapes and clips |

## How the light works

The room's light is baked once in Cycles into a lightmap (light only, no
surface colour) on a second UV set. The game draws the room unlit: surface
texture × lightmap, which costs almost nothing on a phone. People can't be
baked because they move, so they are lit live by a sky light, a sun pointing
the same way as the bake's, and a soft environment map. Lombard's shop uses
the same approach.

Every texture, model and animation used must be in `CREDITS.md` the day it
arrives.
