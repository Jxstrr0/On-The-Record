"""The stage 1 office (defence path): the player's shared desk on the open
floor of Ostrander Bell LLP, low in a downtown Carrow tower (docs/HANDOFF.md
section 6). Hand-me-down chair, banker's boxes, a glass case board, a low
shelf, the record wall, and a view of the building opposite.

This is the game's home screen. The manifest lists the tappable objects
(case file, laptop, phone, case board, shelf, record wall, door) with the
camera each one glides to.

    python3 art/office/stage1.py [--quality preview|full] [--no-bake] [--no-previews] [--only cams]

Writes (then run `node tools/pack.mjs`):
    art/out/tmp/raw/court/office1.glb, office1_props.glb, office1_lightmap.png, office1.json
    art/out/office/office1-<camera>.jpg   previews for review (committed)

(The packed files sit beside the courtroom's in public/proof/court/: one
folder for every baked room.)

Layout (Blender metres, z up): the window wall is at +y, the lobby door on
the -x wall. The player's desk faces the window; Benedikt Ruiz's desk faces
it across a low screen.
"""

from __future__ import annotations

import argparse
import json
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "court"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import desk as desk_things  # noqa: E402  (the laptop, phone, case file on the player's desk)
import kit  # noqa: E402
from corner import shield_outline, star, wave_band  # noqa: E402  (the Northmark arms)

OUT_GAME = kit.ART / "out" / "tmp" / "raw" / "court"
OUT_PREVIEW = kit.ART / "out" / "office"
NAME = "office1"
# The Crown's version of the same room (`--crown`): a shared desk in the
# Crown's office at the courthouse. Same shell, different dressing
# (docs/HANDOFF.md section 6): government beige, the arms of Northmark on the
# wall, and Crown files tied in red instead of banker's boxes.
CROWN = False
CROWN_MATERIALS = {
    "carpet": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#312f34", "even": True, "roughness": 0.95},
    "wall": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#e6dfcf", "roughness": 0.9},
    "file_red": {"color": "#9b2f2a", "roughness": 0.6},
    "bronze": {"color": "#9a7444", "roughness": 0.4},
    "silver": {"color": "#c9ccd1", "roughness": 0.3},
}
VIEW_IMAGE = kit.CACHE / "office1_view.png"

QUALITY = {
    "preview": {"size": 2048, "samples": 128, "margin": 3, "preview_samples": 48},
    "full": {"size": 2048, "samples": 512, "margin": 4, "preview_samples": 96},
}

MATERIALS: dict[str, dict] = {
    "carpet": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#37393e", "even": True, "roughness": 0.95},
    "wall": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#ece9e2", "roughness": 0.9},
    "ceiling": {"color": "#eeece6", "roughness": 0.95},
    "grid": {"color": "#d6d3cc", "roughness": 0.6},
    "ash": {"texture": "ash_veneer", "tile": 1.2, "roughness": 0.45},
    "laminate": {"color": "#e9e5dc", "roughness": 0.5},
    "steel": {"color": "#8e9196", "roughness": 0.35},
    "mullion": {"color": "#5c5f64", "roughness": 0.4},
    "screen": {"color": "#7d8590", "roughness": 0.9},
    "kraft": {"color": "#b8946a", "roughness": 0.85},
    "kraft_dark": {"color": "#8f7150", "roughness": 0.85},
    "manila": {"color": "#d9c08a", "roughness": 0.8},
    "black": {"color": "#232323", "roughness": 0.5},
    "chair": {"color": "#3b3f47", "roughness": 0.85},
    "board": {"color": "#f4f3ef", "roughness": 0.15},
    "card_clay": {"color": "#d97757", "roughness": 0.7},
    "card_lilac": {"color": "#b48ce8", "roughness": 0.7},
    "card_ivory": {"color": "#faf9f5", "roughness": 0.7},
    "spine_a": {"color": "#40506b", "roughness": 0.6},
    "spine_b": {"color": "#7a3b32", "roughness": 0.6},
    "spine_c": {"color": "#2f5d5a", "roughness": 0.6},
    "spine_d": {"color": "#c9b78c", "roughness": 0.6},
    "cork": {"color": "#a98762", "roughness": 0.9},
}
EXTRA_MATERIALS: dict[str, dict] = {
    "glass": {"color": "#dfe9f2", "kind": "glass", "roughness": 0.05},
    "fixture": {"color": "#fffaf0", "kind": "unlit"},
    # the building opposite: a picture made below, drawn unlit
    "view": {"image": str(VIEW_IMAGE), "tile": 24.0, "kind": "unlit", "roughness": 1.0},
}

X0, X1 = -4.5, 4.5
Y0, Y1 = -3.6, 3.4
H = 2.9
WALL = 0.2
SILL, HEAD = 0.75, 2.75
BAY = 1.5

DESK_TOP = 0.73
# the player's desk (faces +y, the window) and Ruiz's opposite
DESK = {"x": (-1.0, 0.6), "y": (0.0, 0.75)}
RUIZ = {"x": (-1.0, 0.6), "y": (0.8, 1.55)}

# The memento shelves by the back wall, over the low shelf: three wall shelves
# of six places each, plus three on top of the low shelf, filled in the order
# the cases were finished, left to right as seen from the room
# (art/office/mementos.py makes the models).
SHELF_X = (1.9, 3.3)
SHELF_TIERS = (1.22, 1.58, 1.94)
MEMENTO_SLOTS = (
    [((3.3 - 0.12 - i * 0.232), Y0 + 0.12, z + 0.025) for z in SHELF_TIERS for i in range(6)]
    + [(x, Y0 + 0.2, 0.84) for x in (2.54, 2.28, 2.02)]
)

# Where the game draws the record wall: a framed verdict per case, in a
# grid on the cork panel (three.js coordinates in the manifest).
RECORD = {"origin": (X0 + 0.02, -1.7, 1.0), "width": 2.4, "height": 1.2}


# Where the game pins a case's notes, photos and string (three.js
# coordinates): the cork sheet it lays over the glass board and its cards.
PINBOARD = {"centre": [-2.278, 1.325, 0.6], "normal": [1, 0, 0], "width": 1.38, "height": 0.91}


def _cam(name, position, target, fov, preview=(720, 1280)):
    return {"name": name, "position": position, "target": target, "fov": fov, "preview": preview}


CAMERAS = [
    _cam("wide", (3.6, -3.3, 1.75), (-1.0, 1.0, 0.9), 54, (1280, 720)),
    # Close shots are framed for the phone's office view (a little taller than wide).
    _cam("desk", (-0.4, -0.5, 1.42), (-0.42, 0.33, 0.74), 46, (900, 1000)),
    _cam("laptop", (0.15, -0.32, 1.17), (0.15, 0.38, 0.86), 40, (900, 1000)),
    _cam("phone", (-0.62, 0.0, 1.08), (-0.86, 0.53, 0.76), 36, (900, 1000)),
    _cam("board", (0.3, -0.8, 1.4), (-2.3, -0.6, 1.3), 46, (900, 1000)),
    _cam("record", (-1.8, -1.7, 1.6), (X0, -1.7, 1.55), 52, (900, 1000)),
    _cam("shelf", (2.6, -1.7, 1.55), (2.6, -3.5, 1.45), 52, (900, 1000)),
    _cam("window", (-0.2, -0.6, 1.5), (0.3, 12.0, 3.0), 54, (900, 1000)),
    _cam("door", (1.2, -1.0, 1.6), (X0, 1.5, 1.2), 50, (900, 1000)),
    # Whoever comes in to talk (VISITOR), from your chair: two close shots and a wider one.
    _cam("visitor_close", (-0.36, -0.3, 1.24), (0.98, 0.22, 1.06), 30, (900, 1000)),
    _cam("visitor_close2", (-0.1, -0.5, 1.2), (0.98, 0.22, 1.06), 32, (900, 1000)),
    _cam("visitor_wide", (-0.72, -0.3, 1.42), (0.85, 0.24, 0.86), 46, (900, 1000)),
]

# The visitor's chair, pulled up to the end of the desk (game/render/visitor.ts).
# `chair`: this room has none baked in, so the game puts one there.
VISITOR = {"feet": (0.98, 0.22, 0.0), "face": (-0.35, -0.3, 0.0), "seated": True, "back": 0.21, "chair": True}

# Tappable objects: where they are (for hit-testing) and the camera each
# glides to. `action` tells the game what the object does.
OBJECTS = [
    {"name": "casefile", "label": "Case file", "at": (-0.45, 0.32, DESK_TOP + 0.03), "radius": 0.22, "camera": "desk", "action": "case"},
    {"name": "laptop", "label": "Laptop", "at": (0.15, 0.4, DESK_TOP + 0.12), "radius": 0.25, "camera": "laptop", "action": "records"},
    {"name": "phone", "label": "Phone", "at": (-0.85, 0.5, DESK_TOP + 0.05), "radius": 0.15, "camera": "phone", "action": "phone"},
    {"name": "board", "label": "Case board", "at": (-2.3, -0.6, 1.3), "radius": 0.7, "camera": "board", "action": "board"},
    {"name": "record", "label": "Record wall", "at": (X0, -1.7, 1.55), "radius": 1.0, "camera": "record", "action": "record"},
    {"name": "shelf", "label": "Shelf", "at": (2.6, -3.3, 1.35), "radius": 0.9, "camera": "shelf", "action": "shelf"},
    {"name": "door", "label": "Door", "at": (X0, 1.5, 1.1), "radius": 0.7, "camera": "door", "action": "court"},
]


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--quality", choices=list(QUALITY), default="preview")
    p.add_argument("--no-bake", action="store_true")
    p.add_argument("--crown", action="store_true", help="the Crown's dressing (office1c)")
    p.add_argument("--no-previews", action="store_true")
    p.add_argument("--only", help="render just these previews, comma separated")
    p.add_argument("--manifest-only", action="store_true", help="rewrite cameras and objects, keep the last bake")
    return p.parse_args(argv)


# ---------------------------------------------------------------------------
# The view: the building across the street, drawn as a picture


def make_view() -> None:
    """A curtain-wall office tower facade, four bays by six floors, that
    tiles: concrete floor bands, dark glass, a few warm lit windows and
    blinds. A winter afternoon: the lights are on."""
    w, h = 1024, 1024
    rng = random.Random(7)
    img = np.zeros((h, w, 3), np.float32)
    concrete = np.array([0.66, 0.64, 0.61])
    glass = np.array([0.2, 0.24, 0.29])
    lit = np.array([0.95, 0.84, 0.62])
    blind = np.array([0.78, 0.77, 0.74])
    bays, floors = 8, 6
    bw, fh = w // bays, h // floors
    for f in range(floors):
        for b in range(bays):
            x0, y0 = b * bw, f * fh
            img[y0 : y0 + fh, x0 : x0 + bw] = concrete
            # a window with a mullion down the middle
            wy0, wy1 = y0 + int(fh * 0.22), y0 + int(fh * 0.92)
            # concrete columns between bays
            wx0, wx1 = x0 + int(bw * 0.12), x0 + int(bw * 0.88)
            r = rng.random()
            col = lit if r < 0.3 else glass
            img[wy0:wy1, wx0:wx1] = col
            if r < 0.3 and rng.random() < 0.5:
                # half-drawn blinds
                img[wy0 : wy0 + int((wy1 - wy0) * rng.uniform(0.2, 0.6)), wx0:wx1] = blind
            # sky reflection: lighter towards the top of the glass
            if r >= 0.3:
                grad = np.linspace(0.12, 0.0, wy1 - wy0)[:, None, None]
                img[wy0:wy1, wx0:wx1] += grad
            img[wy0:wy1, x0 + bw // 2 - 2 : x0 + bw // 2 + 2] = concrete * 0.7
    img = np.clip(img, 0, 1)
    # Blender wants bottom-up rows
    img = img[::-1]
    VIEW_IMAGE.parent.mkdir(parents=True, exist_ok=True)
    pic = bpy.data.images.new("view_src", w, h, alpha=False)
    rgba = np.ones((h, w, 4), np.float32)
    rgba[..., :3] = img
    pic.pixels.foreach_set(rgba.ravel())
    pic.filepath_raw = str(VIEW_IMAGE)
    pic.file_format = "PNG"
    pic.save()
    bpy.data.images.remove(pic)


# ---------------------------------------------------------------------------
# The room


def build_shell(b: kit.Builder) -> None:
    b.box("carpet", (X0, X1), (Y0, Y1), (-0.1, 0), skip="b")
    b.box("ceiling", (X0, X1), (Y0, Y1), (H, H + 0.1), skip="t")
    # ceiling grid (lay-in tiles), 1.2 m
    for x in np.arange(X0 + 1.2, X1, 1.2):
        b.box("grid", (x - 0.012, x + 0.012), (Y0, Y1), (H - 0.01, H), skip="t")
    for y in np.arange(Y0 + 0.6, Y1, 1.2):
        b.box("grid", (X0, X1), (y - 0.012, y + 0.012), (H - 0.01, H), skip="t")
    # walls: -x (lobby door), -y (back), +x
    b.box("wall", (X0 - WALL, X0), (Y0, Y1), (0, H), skip="wbt")
    b.box("wall", (X0, X1), (Y0 - WALL, Y0), (0, H), skip="nbt")
    b.box("wall", (X1, X1 + WALL), (Y0, Y1), (0, H), skip="ebt")
    # window wall: spandrel below the sill, a head above, mullions
    b.box("wall", (X0, X1), (Y1, Y1 + WALL), (0, SILL), skip="sb")
    b.box("wall", (X0, X1), (Y1, Y1 + WALL), (HEAD, H), skip="st")
    b.box("mullion", (X0, X1), (Y1 - 0.02, Y1 + 0.04), (SILL - 0.04, SILL), skip="")
    x = X0
    while x <= X1 + 0.01:
        b.box("mullion", (x - 0.03, x + 0.03), (Y1 - 0.02, Y1 + 0.06), (SILL, HEAD), skip="")
        x += BAY
    # heating cover along the sill
    b.box("laminate", (X0, X1), (Y1 - 0.22, Y1), (0, SILL - 0.04), skip="b")
    # a structural column
    b.box("wall", (2.2, 2.6), (1.0, 1.4), (0, H), skip="bt")


def build_door(b: kit.Builder) -> None:
    """Glass door to the lift lobby, in a steel frame, with a push bar."""
    y0, y1 = 0.95, 2.05
    b.box("mullion", (X0, X0 + 0.06), (y0 - 0.06, y0), (0, 2.2), skip="w")
    b.box("mullion", (X0, X0 + 0.06), (y1, y1 + 0.06), (0, 2.2), skip="w")
    b.box("mullion", (X0, X0 + 0.06), (y0 - 0.06, y1 + 0.06), (2.2, 2.26), skip="w")
    b.box("steel", (X0 + 0.06, X0 + 0.1), (y0 + 0.1, y1 - 0.1), (1.0, 1.04))
    # exit sign above (lit, as an extra)


def desk(b: kit.Builder, xs: tuple[float, float], ys: tuple[float, float]) -> None:
    x0, x1 = xs
    y0, y1 = ys
    b.box("laminate", (x0, x1), (y0, y1), (DESK_TOP - 0.025, DESK_TOP))
    for lx in (x0 + 0.04, x1 - 0.04):
        b.box("steel", (lx - 0.025, lx + 0.025), (y0 + 0.05, y1 - 0.05), (0, 0.04), skip="b")
        b.box("steel", (lx - 0.02, lx + 0.02), ((y0 + y1) / 2 - 0.02, (y0 + y1) / 2 + 0.02), (0.04, DESK_TOP - 0.025), skip="bt")
    # drawer pedestal
    b.box("steel", (x1 - 0.45, x1 - 0.05), (y0 + 0.05, y0 + 0.6), (0.02, 0.6))


def build_desks(b: kit.Builder) -> None:
    desk(b, DESK["x"], DESK["y"])
    desk(b, RUIZ["x"], RUIZ["y"])
    # low fabric screen between them
    b.box("screen", (DESK["x"][0], DESK["x"][1]), (0.755, 0.795), (DESK_TOP, DESK_TOP + 0.42))
    # (the player's things, the case file, laptop, phone and mug, are props:
    # art/office/desk.py, added in build_props)
    # Ruiz's side: tidier, two monitors
    for mx in (-0.55, 0.15):
        b.box("black", (mx - 0.27, mx + 0.27), (1.3, 1.33), (DESK_TOP + 0.12, DESK_TOP + 0.45))
        b.box("black", (mx - 0.03, mx + 0.03), (1.33, 1.38), (DESK_TOP, DESK_TOP + 0.12))
    # banker's boxes: two under the desk, a stack of three beside it
    for (x, y, z, turn) in [(-0.85, 0.25, 0.0, 0), (-0.45, 0.28, 0.0, 6), (-1.45, 0.1, 0.0, 0), (-1.45, 0.1, 0.27, -4), (-1.42, 0.12, 0.54, 3)]:
        if CROWN:
            crown_files(b, x, y, z, turn)
        else:
            banker_box(b, x, y, z, turn)


def crown_files(b: kit.Builder, x: float, y: float, z: float, turn: float) -> None:
    """A stack of Crown files: manila folders tied with red tape, about as big as a banker's box."""
    w, d, h = 0.26, 0.34, 0.26
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn), 4, "Z")
    b.prism("manila", [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], h, m)
    # the red tape, once around each way
    b.prism("file_red", [(-w / 2 - 0.004, -0.015), (w / 2 + 0.004, -0.015), (w / 2 + 0.004, 0.015), (-w / 2 - 0.004, 0.015)], h + 0.004, m)
    b.prism("file_red", [(-0.015, -d / 2 - 0.004), (0.015, -d / 2 - 0.004), (0.015, d / 2 + 0.004), (-0.015, d / 2 + 0.004)], h + 0.004, m)


def build_crown_arms(b: kit.Builder) -> None:
    """The arms of Northmark on the -x wall, between the record wall and the
    door, where the wide shot sees them."""
    place = (
        Matrix.Translation((X0 + 0.005, 0.2, 2.05))
        # local x to +y, local y up, local z (the extrusion) toward the room
        @ Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
        @ Matrix.Scale(0.6, 4)
    )
    b.prism("bronze", shield_outline(), 0.04, place)
    b.prism("silver", wave_band(-0.12, 0.06, 0.035), 0.05, place)
    b.prism("silver", star(0.2, 0.08), 0.05, place @ Matrix.Translation((0, 0.28, 0)))


def banker_box(b: kit.Builder, x: float, y: float, z: float, turn: float) -> None:
    w, d, h = 0.32, 0.4, 0.26
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn), 4, "Z")
    b.prism("kraft", [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], h - 0.04, m)
    b.prism("kraft_dark", [(-w / 2 - 0.008, -d / 2 - 0.008), (w / 2 + 0.008, -d / 2 - 0.008), (w / 2 + 0.008, d / 2 + 0.008), (-w / 2 - 0.008, d / 2 + 0.008)], 0.05, m @ Matrix.Translation((0, 0, h - 0.05)))


def build_chair(b: kit.Builder) -> None:
    """The hand-me-down task chair: worn fabric, a tilt to the back."""
    cx, cy = -0.2, -0.35
    b.box("chair", (cx - 0.24, cx + 0.24), (cy - 0.22, cy + 0.24), (0.44, 0.52))
    back = Matrix.Translation((cx, cy - 0.24, 0.55)) @ Matrix.Rotation(math.radians(-12), 4, "X")
    b.prism("chair", [(-0.22, 0.0), (0.22, 0.0), (0.2, 0.5), (-0.2, 0.5)], 0.06, back @ Matrix.Rotation(math.radians(90), 4, "X") @ Matrix.Translation((0, 0, -0.03)))
    b.box("steel", (cx - 0.025, cx + 0.025), (cy - 0.025, cy + 0.025), (0.08, 0.44), skip="bt")
    for i in range(5):
        a = i * 2 * math.pi / 5
        ex, ey = cx + 0.28 * math.cos(a), cy + 0.28 * math.sin(a)
        b.box("black", (min(cx, ex) - 0.02, max(cx, ex) + 0.02), (min(cy, ey) - 0.02, max(cy, ey) + 0.02), (0.05, 0.08))
        b.cylinder("black", (ex, ey, 0), 0.03, 0.05, 8)


def build_board(b: kit.Builder) -> None:
    """The glass case board on a steel stand, with a few cards on it."""
    x, y = -2.3, -0.6
    # facing +x-ish towards the desk: a frosted panel 1.4 x 0.9
    b.box("steel", (x - 0.02, x + 0.02), (y - 0.75, y - 0.71), (0, 1.9), skip="b")
    b.box("steel", (x - 0.02, x + 0.02), (y + 0.71, y + 0.75), (0, 1.9), skip="b")
    b.box("steel", (x - 0.25, x + 0.25), (y - 0.76, y - 0.7), (0, 0.04), skip="b")
    b.box("steel", (x - 0.25, x + 0.25), (y + 0.7, y + 0.76), (0, 0.04), skip="b")
    b.box("board", (x - 0.012, x + 0.012), (y - 0.7, y + 0.7), (0.85, 1.8))
    rng = random.Random(3)
    for i in range(7):
        cy = y - 0.55 + (i % 4) * 0.33 + rng.uniform(-0.04, 0.04)
        cz = 1.55 - (i // 4) * 0.4 + rng.uniform(-0.05, 0.05)
        mat = ["card_clay", "card_lilac", "card_ivory"][i % 3]
        b.box(mat, (x + 0.012, x + 0.016), (cy - 0.1, cy + 0.1), (cz - 0.065, cz + 0.065), skip="w")


def build_record_wall(b: kit.Builder) -> None:
    """A cork panel on the -x wall where the game hangs a frame per case."""
    ox, oy, oz = RECORD["origin"]
    wdt, hgt = RECORD["width"], RECORD["height"]
    b.box("ash", (X0, X0 + 0.03), (oy - wdt / 2 - 0.05, oy + wdt / 2 + 0.05), (oz - 0.05, oz + hgt + 0.05), skip="w")
    b.box("cork", (X0 + 0.03, X0 + 0.04), (oy - wdt / 2, oy + wdt / 2), (oz, oz + hgt), skip="w")


def build_shelf(b: kit.Builder) -> None:
    """A low steel shelf of binders and reporters by the back wall."""
    x0, x1 = 1.9, 3.3
    y0, y1 = Y0 + 0.02, Y0 + 0.38
    for z in (0.02, 0.42, 0.82):
        b.box("steel", (x0, x1), (y0, y1), (z, z + 0.02))
    for x in (x0, x1 - 0.02):
        b.box("steel", (x, x + 0.02), (y0, y1), (0, 0.86), skip="b")
    rng = random.Random(11)
    for z in (0.04, 0.44):
        x = x0 + 0.04
        while x < x1 - 0.1:
            w = rng.uniform(0.035, 0.07)
            hgt = rng.uniform(0.26, 0.33)
            mat = rng.choice(["spine_a", "spine_b", "spine_c", "spine_d", "spine_a"])
            b.box(mat, (x, x + w), (y0 + 0.06, y1 - 0.04), (z, z + hgt))
            x += w + 0.004
    # a banker's box on top
    banker_box(b, 2.95, Y0 + 0.22, 0.84, 90)
    # three wall shelves for the mementos, on steel brackets
    for z in SHELF_TIERS:
        b.box("ash", SHELF_X, (Y0 + 0.002, Y0 + 0.24), (z, z + 0.025))
        for x in (SHELF_X[0] + 0.15, SHELF_X[1] - 0.15):
            b.box("steel", (x - 0.008, x + 0.008), (Y0 + 0.002, Y0 + 0.2), (z - 0.03, z), skip="t")


def build_floor(b: kit.Builder) -> None:
    """The rest of the open floor: two more desk pairs, so it reads as a
    shared space rather than a private office."""
    for ox in (2.0, 3.6):
        desk(b, (ox - 0.75, ox + 0.75), (-0.75, 0.0))
        desk(b, (ox - 0.75, ox + 0.75), (0.05, 0.8))
        b.box("screen", (ox - 0.75, ox + 0.75), (0.005, 0.045), (DESK_TOP, DESK_TOP + 0.42))
        for mx in (ox - 0.35, ox + 0.35):
            b.box("black", (mx - 0.25, mx + 0.25), (-0.1, -0.07), (DESK_TOP + 0.12, DESK_TOP + 0.42))


def build_extras() -> bpy.types.Object:
    b = kit.Builder(EXTRA_MATERIALS)
    b.box("glass", (X0, X1), (Y1 + 0.005, Y1 + 0.015), (SILL, HEAD), skip="")
    # lobby door glass
    b.box("glass", (X0 + 0.02, X0 + 0.03), (1.0, 2.0), (0.0, 2.2), skip="")
    # lights: 600 x 600 panels in the grid
    for x, y in LIGHTS:
        b.box("fixture", (x - 0.29, x + 0.29), (y - 0.29, y + 0.29), (H - 0.012, H - 0.005), skip="t")
    # exit sign over the door
    b.box("fixture", (X0 + 0.01, X0 + 0.04), (1.3, 1.7), (2.32, 2.47), skip="w")
    # the building opposite, across the street: a wall of picture
    b.box("view", (-30, 30), (22.0, 22.1), (-8.0, 30.0), skip="sewtb")
    ob = b.finish(f"{NAME}_extras")
    ob.visible_shadow = False
    return ob


LIGHTS = [(x, y) for x in (-3.0, -0.6, 1.8, 4.2) for y in (-2.4, 0.0, 2.4)]


def add_lighting() -> None:
    scene = bpy.context.scene
    world = bpy.data.worlds.new("sky")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    # an overcast winter afternoon
    bg.inputs["Color"].default_value = (*kit.hex_to_linear("#b9c6d6"), 1)
    bg.inputs["Strength"].default_value = 1.6
    scene.world = world
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 1.5
    sun.angle = math.radians(6)
    sun.color = (1.0, 0.92, 0.82)
    ob = bpy.data.objects.new("sun", sun)
    d = Vector((-0.4, -0.9, -0.35)).normalized()
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(ob)
    for i, (x, y) in enumerate(LIGHTS):
        data = bpy.data.lights.new(f"panel{i}", "AREA")
        data.shape = "SQUARE"
        data.size = 0.58
        data.energy = 45
        data.color = (1.0, 0.95, 0.88)
        lo = bpy.data.objects.new(f"panel{i}", data)
        lo.location = (x, y, H - 0.02)
        lo.visible_camera = False
        scene.collection.objects.link(lo)


PROPS = {"plant": ("potted_plant_04", 1.0)}  # plus the desk things (desk.py)


def build_props() -> list[bpy.types.Object]:
    objs = kit.import_model(kit.polyhaven_model(PROPS["plant"][0]))
    m = Matrix.Translation((0.5, 0.62, DESK_TOP))
    for o in objs:
        o.matrix_world = m @ o.matrix_world
    kit.select_only(objs[0])
    for o in objs:
        o.select_set(True)
    bpy.ops.object.join()
    props = bpy.context.view_layer.objects.active
    props.name = f"{NAME}_props"
    # the player's desk things go in the same props file, as their own node
    return [props, desk_things.build(DESK_TOP)]


def write_manifest(quality: str, baked: bool, q: dict, scale: float) -> None:
    ox, oy, oz = RECORD["origin"]
    manifest = {
        "version": 1,
        "quality": quality,
        "baked": baked,
        "lightmapSize": q["size"],
        "lightmapScale": scale,
        "samples": q["samples"],
        "blender": bpy.app.version_string,
        # The Crown's room shares the defence room's props (the same plant).
        "files": {"glb": f"{NAME}.glb", "props": "office1_props.glb", "lightmap": f"{NAME}_lightmap.png"},
        "cameras": [
            {
                "name": c["name"],
                "position": kit.to_three(c["position"]),
                "target": kit.to_three(c["target"]),
                "fov": c["fov"],
                "aspect": round(c["preview"][0] / c["preview"][1], 4),
            }
            for c in CAMERAS
        ],
        "objects": [{**o, "at": kit.to_three(o["at"])} for o in OBJECTS],
        # The record wall: frames go on a plane facing +x (three.js), from
        # `origin` (centre of the bottom edge), `width` wide, `height` high.
        "record": {"origin": kit.to_three((ox + 0.01, oy, oz)), "normal": [1, 0, 0], "width": RECORD["width"], "height": RECORD["height"]},
        # The cork sheet a case's notes and photos are pinned to.
        "pinboard": PINBOARD,
        # Memento places: three.js position and a turn about the vertical
        # (180: the models face -y in Blender, the room is to +y here).
        "mementos": {"file": "mementos_props.glb", "slots": [{"at": kit.to_three(p), "turn": 180} for p in MEMENTO_SLOTS]},
        "visitor": {**VISITOR, "feet": kit.to_three(VISITOR["feet"]), "face": kit.to_three(VISITOR["face"])},
    }
    (OUT_GAME / f"{NAME}.json").write_text(json.dumps(manifest, indent=2) + "\n")


def main() -> None:
    global NAME, CROWN
    args = parse_args()
    if args.crown:
        CROWN = True
        NAME = "office1c"
        MATERIALS.update(CROWN_MATERIALS)
    if args.manifest_only:
        # Cameras and objects only: keep the last bake's scale.
        old = json.loads((OUT_GAME / f"{NAME}.json").read_text())
        write_manifest(old["quality"], old["baked"], QUALITY[old["quality"]], old["lightmapScale"])
        kit.log("manifest written")
        return
    q = QUALITY[args.quality]
    OUT_GAME.mkdir(parents=True, exist_ok=True)
    OUT_PREVIEW.mkdir(parents=True, exist_ok=True)
    kit.reset()
    make_view()

    b = kit.Builder(MATERIALS)
    build_shell(b)
    build_door(b)
    build_desks(b)
    build_chair(b)
    build_board(b)
    build_record_wall(b)
    build_shelf(b)
    build_floor(b)
    if CROWN:
        build_crown_arms(b)
    room = b.finish(NAME)
    extras = build_extras()
    props = build_props()
    add_lighting()
    kit.configure_cycles(q["samples"])
    kit.lightmap_unwrap(room, q["size"], q["margin"])
    tris = sum(len(p.vertices) - 2 for p in room.data.polygons)
    kit.log(f"room: {tris} triangles")

    scale = 1.0
    if not args.no_bake:
        scale = kit.bake_lightmap(room, [extras], q["size"], q["margin"], OUT_GAME, NAME)
    room.data.uv_layers.active = room.data.uv_layers["uv0"]
    kit.export_glb(OUT_GAME / f"{NAME}.glb", [room, extras])
    if not CROWN:
        kit.export_glb(OUT_GAME / f"{NAME}_props.glb", props, normals=True)
    write_manifest(args.quality, not args.no_bake, q, scale)

    if not args.no_previews:
        fx = bpy.data.materials["fixture"].node_tree.nodes["Principled BSDF"]
        fx.inputs["Emission Color"].default_value = (1, 0.97, 0.92, 1)
        fx.inputs["Emission Strength"].default_value = 5
        # the view glows as itself
        vm = bpy.data.materials["view"].node_tree
        bsdf = vm.nodes["Principled BSDF"]
        tex = next(n for n in vm.nodes if n.type == "TEX_IMAGE")
        vm.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 1.0
        cams = CAMERAS
        if args.only:
            keep = args.only.split(",")
            cams = [c for c in CAMERAS if c["name"] in keep]
        kit.render_previews(cams, q["preview_samples"], OUT_PREVIEW, NAME)
    kit.log("done")


if __name__ == "__main__":
    main()
