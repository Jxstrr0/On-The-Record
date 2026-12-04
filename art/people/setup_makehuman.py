"""Install what art/people/makehuman.py needs, once per machine:

    python3 art/people/setup_makehuman.py

- MPFB 2.0.18, MakeHuman's add-on for Blender (GPL 3). A build tool only:
  none of its code goes into the game.
- MakeHuman's system assets (skins, eyes, hair, brows, lashes, teeth, a
  few clothes) and its visemes and face units packs, all CC0.

Every download is pinned and checked against its SHA-256, then kept in the
git-ignored cache (art/out/tmp/cache/makehuman-setup/).
"""

from __future__ import annotations

import hashlib
import sys
import urllib.request
import zipfile
from pathlib import Path

import bpy  # first: it puts Blender's own modules on the path
import addon_utils  # noqa: E402

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "lib"))
import kit  # noqa: E402

ADDON = (
    "https://extensions.blender.org/download/sha256:c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad/add-on-mpfb-v2.0.18.zip",
    "c075b3e9b94b8e5556a5f03f4653602d02ea306de08126e8f55ed6dee28a2dad",
)
PACKS = [
    ("https://files2.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip",
     "b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107"),
    ("https://files.makehumancommunity.org/functional/visemes02.zip",
     "a69ab6fb95ddd5f56f70acc7e859f5f9c6ae613c527d577ea1571eff2183d29e"),
    ("https://files.makehumancommunity.org/functional/faceunits01.zip",
     "d113107bd7eb59f3af4df6fc0ec29bfcc593f496d0b336aec14f086a80ce7146"),
]
MPFB = "bl_ext.user_default.mpfb"


def fetch(url: str, sha: str) -> Path:
    local = kit.CACHE / "makehuman-setup" / url.rsplit("/", 1)[1]
    if not local.exists():
        local.parent.mkdir(parents=True, exist_ok=True)
        kit.log(f"downloading {local.name}")
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; build script)"})
        with urllib.request.urlopen(req, timeout=300) as r:
            local.write_bytes(r.read())
    got = hashlib.sha256(local.read_bytes()).hexdigest()
    if got != sha:
        local.unlink()
        raise SystemExit(f"{local.name}: checksum {got} isn't the pinned {sha}")
    return local


def main() -> None:
    if not addon_utils.enable(MPFB, default_set=True):
        bpy.ops.extensions.package_install_files(filepath=str(fetch(*ADDON)), repo="user_default", enable_on_install=True)
        bpy.ops.wm.save_userpref()
        addon_utils.enable(MPFB, default_set=True)
    from bl_ext.user_default.mpfb.services.locationservice import LocationService

    data = Path(LocationService.get_user_data())
    data.mkdir(parents=True, exist_ok=True)
    for url, sha in PACKS:
        with zipfile.ZipFile(fetch(url, sha)) as z:
            z.extractall(data)
    kit.log(f"MPFB and MakeHuman assets ready in {data}")


if __name__ == "__main__":
    main()
