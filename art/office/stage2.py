"""The stage 2 office (defence path): the player's own small office at
Ostrander Bell LLP, a few floors up the same Carrow tower (docs/HANDOFF.md
section 6): a glass front onto the open floor with its own door, one narrow
window, a proper wooden desk with two chairs for clients, a bookcase, the
record wall and a glass case board.

`--crown` builds the Crown path's version, "office2c": the same shell
dressed as a small office at the Crown's courthouse offices, government
beige, the arms of Northmark, red-taped files and a name plate on the door.

`--chambers` builds "chambers1" for Bench mode: the same beige room as a
Provincial Court judge's chambers at the courthouse (chambers.py): a
bookcase of bound judgments where the record wall was, a print where the
case board was, a quiet corridor through the glass.

    python3 art/office/stage2.py [--crown | --chambers] [--quality preview|full] [--no-bake] [--no-previews] [--only cams] [--manifest-only]

Writes (then run `node tools/pack.mjs`):
    art/out/tmp/raw/court/office2.glb, office2_props.glb, office2_lightmap.png, office2.json
    art/out/office/office2-<camera>.jpg   previews for review (committed)

Layout (Blender metres, z up): the glass front is at -y with the door on
its left, the narrow window in the back wall (+y) on the left, the record
wall on the -x wall, the bookcase on the +x wall. The player sits behind the
desk with their back to the window wall, facing the glass front.
"""

from __future__ import annotations

import argparse
import json
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "court"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import desk as desk_things  # noqa: E402  (the laptop, phone, case file)
import kit  # noqa: E402
import stage1  # noqa: E402  (the street view picture, banker's boxes, Crown files)
import chambers  # noqa: E402  (a judge's chambers: the judgments, the arms)
from corner import shield_outline, star, wave_band  # noqa: E402  (the Northmark arms)

OUT_GAME = kit.ART / "out" / "tmp" / "raw" / "court"
OUT_PREVIEW = kit.ART / "out" / "office"
NAME = "office2"
CROWN = False
# Bench mode's Provincial Court chambers (chambers1): the Crown's beige
# shell, dressed for a judge. CROWN is set too, for the shared dressing.
CHAMBERS = False

QUALITY = stage1.QUALITY

MATERIALS: dict[str, dict] = {
    "carpet": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#2b2e33", "even": True, "roughness": 0.95},
    "carpet_floor": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#37393e", "even": True, "roughness": 0.95},
    "wall": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#ece9e2", "roughness": 0.9},
    "accent": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#c9cdd4", "roughness": 0.9},
    "ceiling": {"color": "#eeece6", "roughness": 0.95},
    "ash": {"texture": "ash_veneer", "tile": 1.2, "roughness": 0.45},
    "walnut": {"texture": "ash_veneer", "tile": 1.2, "tint": "#8d6a4e", "roughness": 0.4},
    "laminate": {"color": "#e9e5dc", "roughness": 0.5},
    "steel": {"color": "#8e9196", "roughness": 0.35},
    "mullion": {"color": "#4a4d52", "roughness": 0.4},
    "screen": {"color": "#7d8590", "roughness": 0.9},
    "kraft": {"color": "#b8946a", "roughness": 0.85},
    "kraft_dark": {"color": "#8f7150", "roughness": 0.85},
    "manila": {"color": "#d9c08a", "roughness": 0.8},
    "black": {"color": "#232323", "roughness": 0.5},
    "leather": {"color": "#2c2a2b", "roughness": 0.55},
    "fabric": {"color": "#4f2c22", "roughness": 0.9},
    "rug": {"color": "#2f2c33", "roughness": 0.98},
    "rug_edge": {"color": "#3e3350", "roughness": 0.98},
    "wool": {"color": "#2a2f3a", "roughness": 0.95},
    "linen": {"color": "#2e3540", "roughness": 0.95},
    "board": {"color": "#f4f3ef", "roughness": 0.15},
    "card_clay": {"color": "#d97757", "roughness": 0.7},
    "card_lilac": {"color": "#b48ce8", "roughness": 0.7},
    "card_ivory": {"color": "#faf9f5", "roughness": 0.7},
    "spine_a": {"color": "#40506b", "roughness": 0.6},
    "spine_b": {"color": "#7a3b32", "roughness": 0.6},
    "spine_c": {"color": "#2f4f6b", "roughness": 0.6},
    "spine_d": {"color": "#c9b78c", "roughness": 0.6},
    "spine_e": {"color": "#1f2a3d", "roughness": 0.6},
    "art_a": {"color": "#d97757", "roughness": 0.8},
    "art_b": {"color": "#7b3fc4", "roughness": 0.8},
    "art_c": {"color": "#faf9f5", "roughness": 0.8},
}
CROWN_MATERIALS = {
    "carpet": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#312f34", "even": True, "roughness": 0.95},
    "carpet_floor": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#37353a", "even": True, "roughness": 0.95},
    "wall": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#e6dfcf", "roughness": 0.9},
    "accent": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#d8ccb4", "roughness": 0.9},
    "walnut": {"texture": "ash_veneer", "tile": 1.2, "tint": "#a58a6a", "roughness": 0.45},
    "file_red": {"color": "#9b2f2a", "roughness": 0.6},
    "bronze": {"color": "#9a7444", "roughness": 0.4},
    "silver": {"color": "#c9ccd1", "roughness": 0.3},
    "brass": {"color": "#b8913f", "roughness": 0.3},
}
EXTRA_MATERIALS: dict[str, dict] = {
    "glass": {"color": "#dfe9f2", "kind": "glass", "roughness": 0.05},
    "fixture": {"color": "#fffaf0", "kind": "unlit"},
    "view": {"image": str(stage1.VIEW_IMAGE), "tile": 24.0, "kind": "unlit", "roughness": 1.0},
}

# The room
X0, X1 = -1.9, 1.9
Y0, Y1 = -2.1, 2.1
H = 2.8
WALL = 0.15
# Beyond the glass front: a strip of the open floor
FLOOR_Y = -4.4
# The narrow window in the back wall, floor to ceiling
WIN_X = (-1.6, -1.0)
WIN_Z = (0.15, 2.65)
# The door in the glass front
DOOR_X = (-1.55, -0.65)

DESK_TOP = 0.74
DESK_X = (-0.7, 0.9)
DESK_Y = (0.7, 1.45)
# The desk things (desk.py) are laid out for the stage 1 desk, centre
# (-0.2, 0.375), player at -y. Here the player sits at +y facing the glass.
DESK_CENTRE = ((DESK_X[0] + DESK_X[1]) / 2, (DESK_Y[0] + DESK_Y[1]) / 2)
DESK_M = (
    Matrix.Translation((DESK_CENTRE[0], DESK_CENTRE[1], 0.0))
    @ Matrix.Rotation(math.pi, 4, "Z")
    @ Matrix.Translation((0.2, -0.375, 0.0))
)


def on_desk(p: tuple[float, float, float]) -> tuple[float, float, float]:
    """A point given in stage 1's desk layout, moved to this desk."""
    v = DESK_M @ Vector(p)
    return (round(v.x, 4), round(v.y, 4), round(v.z, 4))


# The bookcase on the +x wall, facing -x. Two shelves of law reports at the
# bottom, four tiers of mementos above (five places each), filled from the
# top tier down, left to right as you face it.
CASE_Y = (-0.55, 0.95)
CASE_DEPTH = 0.36
CASE_SHELVES = (0.05, 0.42, 0.79, 1.14, 1.49, 1.84)
CASE_TOP = 2.2
MEMENTO_TIERS = (1.84, 1.49, 1.14, 0.79)
MEMENTO_SLOTS = [
    (X1 - CASE_DEPTH / 2 + 0.02, CASE_Y[1] - 0.17 - i * 0.29, z + 0.025)
    for z in MEMENTO_TIERS
    for i in range(5)
]

# The record wall on the -x wall: the game hangs a frame per case there.
RECORD = {"origin": (X0 + 0.035, 0.15, 0.95), "width": 2.6, "height": 1.3}

# Chambers (Bench mode): the bookcase of bound judgments takes the record
# wall's place on the -x wall, facing +x. Its slots are filled in as it's
# built (build_chambers_dressing), for the manifest.
JUDGMENTS_AT = (X0, RECORD["origin"][1], 0.0)
JUDGMENTS_LEN = RECORD["width"]
judgment_slots: list[tuple[float, float, float]] = []

# The glass case board on the back wall, right of the desk.
BOARD = {"x": (0.45, 1.65), "z": (1.0, 1.85)}
# Where the game pins a case's notes, photos and string (three.js
# coordinates): the cork sheet it lays over the glass board and its cards.
PINBOARD = {"centre": [1.05, 1.425, -2.054], "normal": [0, 0, 1], "width": 1.38, "height": 0.91}


def _cam(name, position, target, fov, preview=(900, 1000)):
    return {"name": name, "position": position, "target": target, "fov": fov, "preview": preview}


CAMERAS = [
    _cam("wide", (0.75, -1.95, 1.68), (-0.95, 1.3, 0.9), 58, (1280, 720)),
    # the desk shots, from stage 1's, moved to this desk
    _cam("desk", on_desk((-0.4, -0.5, 1.42)), on_desk((-0.42, 0.33, 0.74)), 46),
    _cam("laptop", on_desk((0.15, -0.32, 1.17)), on_desk((0.15, 0.38, 0.86)), 40),
    _cam("phone", on_desk((-0.62, 0.0, 1.08)), on_desk((-0.86, 0.53, 0.76)), 36),
    _cam("board", (0.4, -0.6, 1.5), (1.05, Y1, 1.4), 48),
    _cam("record", (0.3, 0.15, 1.6), (X0, 0.15, 1.55), 56),
    _cam("shelf", (-0.3, 0.2, 1.55), (X1, 0.2, 1.4), 54),
    _cam("window", (0.2, 0.3, 1.55), (-1.3, 12.0, 2.5), 50),
    _cam("door", (0.6, 1.2, 1.6), (-1.1, Y0, 1.2), 52),
    # Whoever comes in to talk (VISITOR), from your chair: two close shots and a wider one.
    _cam("visitor_close", (0.38, 1.42, 1.24), (-0.25, 0.1, 1.06), 30),
    _cam("visitor_close2", (0.1, 1.6, 1.2), (-0.25, 0.1, 1.06), 32),
    _cam("visitor_wide", (0.62, 1.72, 1.42), (-0.2, 0.14, 0.86), 46),
]

# The visitor sits in the clients' chair by the door (build_furniture), clear
# of the case board (game/render/visitor.ts).
VISITOR_CHAIR = (-0.25, 0.1)
VISITOR = {"feet": (*VISITOR_CHAIR, 0.0), "face": (-0.46, 1.59, 0.0), "seated": True, "back": 0.21}

OBJECTS = [
    {"name": "casefile", "label": "Case file", "at": on_desk((-0.45, 0.32, DESK_TOP + 0.03)), "radius": 0.22, "camera": "desk", "action": "case"},
    {"name": "laptop", "label": "Laptop", "at": on_desk((0.15, 0.4, DESK_TOP + 0.12)), "radius": 0.25, "camera": "laptop", "action": "records"},
    {"name": "phone", "label": "Phone", "at": on_desk((-0.85, 0.5, DESK_TOP + 0.05)), "radius": 0.15, "camera": "phone", "action": "phone"},
    {"name": "board", "label": "Case board", "at": (1.05, Y1, 1.42), "radius": 0.6, "camera": "board", "action": "board"},
    {"name": "record", "label": "Record wall", "at": (X0, 0.15, 1.6), "radius": 1.1, "camera": "record", "action": "record"},
    {"name": "shelf", "label": "Bookcase", "at": (X1 - 0.2, 0.2, 1.35), "radius": 0.85, "camera": "shelf", "action": "shelf"},
    {"name": "door", "label": "Door", "at": (sum(DOOR_X) / 2, Y0, 1.1), "radius": 0.6, "camera": "door", "action": "court"},
]


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--quality", choices=list(QUALITY), default="preview")
    p.add_argument("--no-bake", action="store_true")
    p.add_argument("--crown", action="store_true", help="the Crown's dressing (office2c)")
    p.add_argument("--chambers", action="store_true", help="a Provincial Court judge's chambers (chambers1)")
    p.add_argument("--no-previews", action="store_true")
    p.add_argument("--only", help="render just these previews, comma separated")
    p.add_argument("--manifest-only", action="store_true", help="rewrite cameras and objects, keep the last bake")
    return p.parse_args(argv)


# ---------------------------------------------------------------------------
# Shapes


def turned(x: float, y: float, z: float, turn: float) -> Matrix:
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn), 4, "Z")


def slab(b: kit.Builder, mat: str, w: float, d: float, h: float, m: Matrix) -> None:
    """A box w x d x h standing on its own origin, centred on x and y, moved by m."""
    b.prism(mat, [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)], h, m)


# ---------------------------------------------------------------------------
# The room


def build_shell(b: kit.Builder) -> None:
    # floor and ceiling run on past the glass front, over the strip of open floor
    b.box("carpet", (X0, X1), (Y0, Y1), (-0.1, 0), skip="b")
    b.box("carpet_floor", (X0 - 2.0, X1 + 2.0), (FLOOR_Y, Y0), (-0.1, 0), skip="b")
    b.box("ceiling", (X0, X1), (Y0, Y1), (H, H + 0.1), skip="t")
    b.box("ceiling", (X0 - 2.0, X1 + 2.0), (FLOOR_Y, Y0 - 0.12), (H, H + 0.1), skip="t")
    # a bulkhead over the glass front
    b.box("wall", (X0 - 0.05, X1 + 0.05), (Y0 - 0.12, Y0 + 0.02), (2.45, H), skip="t")
    # side walls, run out past the front so the glass sits between them
    b.box("accent", (X0 - WALL, X0), (Y0, Y1), (0, H), skip="wbt")
    b.box("wall", (X1, X1 + WALL), (Y0, Y1), (0, H), skip="ebt")
    for x0, x1 in ((X0 - WALL, X0 + 0.02), (X1 - 0.02, X1 + WALL)):
        b.box("wall", (x0, x1), (Y0 - 0.12, Y0 + 0.02), (0, 2.45), skip="bt")
    # back wall (+y), with the narrow window
    b.box("wall", (WIN_X[1], X1), (Y1, Y1 + WALL), (0, H), skip="sbt")
    b.box("wall", (X0, WIN_X[0]), (Y1, Y1 + WALL), (0, H), skip="sbt")
    b.box("wall", WIN_X, (Y1, Y1 + WALL), (0, WIN_Z[0]), skip="sb")
    b.box("wall", WIN_X, (Y1, Y1 + WALL), (WIN_Z[1], H), skip="st")
    # the window's reveals and frame
    for x in WIN_X:
        b.box("mullion", (x - 0.03, x + 0.03), (Y1 + 0.04, Y1 + 0.1), WIN_Z)
    for z in WIN_Z:
        b.box("mullion", WIN_X, (Y1 + 0.04, Y1 + 0.1), (z - 0.03, z + 0.03))
    b.box("laminate", (WIN_X[0] - 0.02, WIN_X[1] + 0.02), (Y1 - 0.04, Y1 + 0.04), (WIN_Z[0] - 0.02, WIN_Z[0]))
    # skirting
    b.box("walnut", (X0, X1), (Y1 - 0.012, Y1), (0, 0.08), skip="b")
    b.box("walnut", (X1 - 0.012, X1), (Y0, Y1), (0, 0.08), skip="b")
    b.box("walnut", (X0, X0 + 0.012), (Y0, Y1), (0, 0.08), skip="b")


def build_glass_front(b: kit.Builder) -> None:
    """The steel frame of the glass front and its door (the glass is an extra)."""
    y = Y0
    b.box("mullion", (X0, X1), (y - 0.04, y + 0.02), (0, 0.06))
    b.box("mullion", (X0, X1), (y - 0.04, y + 0.02), (2.39, 2.45))
    for x in (X0 + 0.02, DOOR_X[0], DOOR_X[1], 0.55, X1 - 0.02):
        b.box("mullion", (x - 0.025, x + 0.025), (y - 0.04, y + 0.02), (0, 2.45))
    # the door: a frameless glass leaf with a tall steel pull
    px = DOOR_X[1] - 0.12
    for side in (-1, 1):
        b.box("steel", (px - 0.012, px + 0.012), (y + side * 0.045 - 0.012, y + side * 0.045 + 0.012), (0.75, 1.55))
        b.box("steel", (px - 0.008, px + 0.008), (y, y + side * 0.045), (0.8, 0.82) if side > 0 else (1.48, 1.5))
    # the open floor beyond: two desk pairs and a far wall with art
    fy = FLOOR_Y + 0.02
    b.box("wall", (X0 - 2.0, X1 + 2.0), (FLOOR_Y - 0.15, FLOOR_Y), (0, H), skip="nbt")
    if CHAMBERS:
        # the courthouse corridor: a long walnut bench against the far wall
        by = FLOOR_Y + 0.02
        b.box("walnut", (-1.4, 1.4), (by, by + 0.42), (0.42, 0.46))
        for x in (-1.3, 0.0, 1.3):
            b.box("steel", (x - 0.02, x + 0.02), (by + 0.05, by + 0.37), (0.0, 0.42), skip="b")
    for ox in () if CHAMBERS else (-1.2, 1.4):
        stage1.desk(b, (ox - 0.75, ox + 0.75), (-3.6, -2.85))
        b.box("screen", (ox - 0.75, ox + 0.75), (-3.62, -3.58), (DESK_TOP, DESK_TOP + 0.42))
        for mx in (ox - 0.35, ox + 0.35):
            b.box("black", (mx - 0.25, mx + 0.25), (-3.5, -3.47), (DESK_TOP + 0.12, DESK_TOP + 0.42))
    # a big print on the far wall: three bands of the brand colours
    for i, mat in enumerate(("art_a", "art_c", "art_b")):
        b.box(mat, (-0.6, 0.6), (fy, fy + 0.02), (1.2 + i * 0.3, 1.5 + i * 0.3))


def build_desk(b: kit.Builder) -> None:
    """A proper desk: walnut top on a walnut modesty panel and two pedestals."""
    x0, x1 = DESK_X
    y0, y1 = DESK_Y
    b.box("walnut", (x0, x1), (y0, y1), (DESK_TOP - 0.035, DESK_TOP))
    # pedestals (drawers on the player's side) and the modesty panel (visitors' side)
    for px0, px1 in ((x0 + 0.02, x0 + 0.47), (x1 - 0.47, x1 - 0.02)):
        b.box("walnut", (px0, px1), (y0 + 0.04, y1 - 0.02), (0.0, DESK_TOP - 0.035), skip="b")
        for k, z in enumerate((0.08, 0.3, 0.5)):
            b.box("steel", (px0 + 0.17, px1 - 0.17), (y1 - 0.02, y1 - 0.005), (z + 0.12, z + 0.135))
    b.box("walnut", (x0 + 0.47, x1 - 0.47), (y0 + 0.04, y0 + 0.07), (0.2, DESK_TOP - 0.035))
    # a desk lamp, steel, at the far right of the desk (player's right)
    lx, ly = x0 + 0.12, y1 - 0.15
    b.cylinder("steel", (lx, ly, DESK_TOP), 0.07, 0.015, 16)
    b.box("steel", (lx - 0.008, lx + 0.008), (ly - 0.008, ly + 0.008), (DESK_TOP + 0.015, DESK_TOP + 0.42), skip="b")
    b.box("steel", (lx - 0.01, lx + 0.01), (ly - 0.2, ly + 0.01), (DESK_TOP + 0.41, DESK_TOP + 0.43))
    b.box("black", (lx - 0.06, lx + 0.06), (ly - 0.26, ly - 0.14), (DESK_TOP + 0.37, DESK_TOP + 0.41), skip="b")


def office_chair(b: kit.Builder, cx: float, cy: float, turn: float) -> None:
    """A good task chair: mesh back, arms, five-star base. `turn` 0 faces -y."""
    m = turned(cx, cy, 0, turn)
    slab(b, "leather", 0.5, 0.48, 0.08, m @ Matrix.Translation((0, 0, 0.44)))
    back = m @ Matrix.Translation((0, 0.25, 0.55)) @ Matrix.Rotation(math.radians(-8), 4, "X") @ Matrix.Rotation(math.radians(90), 4, "X")
    b.prism("leather", [(-0.24, 0.0), (0.24, 0.0), (0.22, 0.62), (-0.22, 0.62)], 0.05, back @ Matrix.Translation((0, 0, -0.025)))
    for side in (-1, 1):
        slab(b, "black", 0.03, 0.04, 0.2, m @ Matrix.Translation((side * 0.27, 0.0, 0.48)))
        slab(b, "black", 0.06, 0.28, 0.025, m @ Matrix.Translation((side * 0.27, -0.02, 0.68)))
    slab(b, "steel", 0.05, 0.05, 0.36, m @ Matrix.Translation((0, 0, 0.08)))
    for i in range(5):
        a = i * 2 * math.pi / 5 + math.radians(turn)
        ex, ey = cx + 0.3 * math.cos(a), cy + 0.3 * math.sin(a)
        leg = turned((cx + ex) / 2, (cy + ey) / 2, 0.05, math.degrees(a))
        slab(b, "black", 0.3, 0.04, 0.035, leg)
        b.cylinder("black", (ex, ey, 0), 0.028, 0.05, 8)


def visitor_chair(b: kit.Builder, cx: float, cy: float, turn: float) -> None:
    """A client's chair: a walnut frame, a fabric seat and back. `turn` 0 faces +y."""
    m = turned(cx, cy, 0, turn)
    for sx in (-0.22, 0.22):
        for sy in (-0.2, 0.2):
            slab(b, "walnut", 0.03, 0.03, 0.45, m @ Matrix.Translation((sx, sy, 0)))
        slab(b, "walnut", 0.03, 0.03, 0.42, m @ Matrix.Translation((sx, -0.2, 0.45)))
        slab(b, "walnut", 0.04, 0.44, 0.025, m @ Matrix.Translation((sx, 0.0, 0.64)))
    slab(b, "fabric", 0.48, 0.46, 0.06, m @ Matrix.Translation((0, 0, 0.42)))
    back = m @ Matrix.Translation((0, -0.215, 0.55)) @ Matrix.Rotation(math.radians(8), 4, "X")
    slab(b, "fabric", 0.46, 0.04, 0.3, back)


def build_furniture(b: kit.Builder) -> None:
    # a wool rug under the desk and the clients' chairs, a lilac border
    b.box("rug_edge", (-1.05, 1.25), (-0.55, 1.95), (0.0, 0.008), skip="b")
    b.box("rug", (-0.97, 1.17), (-0.47, 1.87), (0.008, 0.01), skip="bnsew")
    office_chair(b, DESK_CENTRE[0], DESK_Y[1] + 0.38, 0)
    visitor_chair(b, *VISITOR_CHAIR, 8)
    visitor_chair(b, 0.55, 0.12, -6)
    # a low walnut credenza under the case board, files and a plant on it
    b.box("walnut", (0.35, 1.75), (Y1 - 0.45, Y1), (0.0, 0.62), skip="b")
    for k in range(3):
        x0 = 0.38 + k * 0.46
        b.box("steel", (x0 + 0.17, x0 + 0.27), (Y1 - 0.465, Y1 - 0.45), (0.5, 0.515))
    if CROWN:
        for i, (x, turn) in enumerate(((0.7, 3), (1.05, -5))):
            stage1.crown_files(b, x, Y1 - 0.22, 0.62 + 0.0, turn)
    else:
        stage1.banker_box(b, 0.75, Y1 - 0.22, 0.62, 90)
    # a standing coat rack by the door
    cx, cy = DOOR_X[0] + 0.05, Y0 + 0.35
    b.cylinder("walnut", (cx, cy, 0), 0.16, 0.025, 16)
    b.box("walnut", (cx - 0.02, cx + 0.02), (cy - 0.02, cy + 0.02), (0.025, 1.75), skip="b")
    for a in range(4):
        ang = math.radians(45 + a * 90)
        hx, hy = cx + 0.1 * math.cos(ang), cy + 0.1 * math.sin(ang)
        b.box("walnut", (min(cx, hx) - 0.01, max(cx, hx) + 0.01), (min(cy, hy) - 0.01, max(cy, hy) + 0.01), (1.62, 1.65))
    # a winter coat on it
    coat = [(-0.17, 0.0), (0.17, 0.0), (0.12, 0.72), (0.05, 0.8), (-0.05, 0.8), (-0.12, 0.72)]
    hang = Matrix.Translation((cx, cy + 0.02, 0.82)) @ Matrix.Rotation(math.radians(90), 4, "X") @ Matrix.Rotation(math.radians(0), 4, "Y")
    b.prism("wool", coat, 0.12, hang @ Matrix.Translation((0, 0, -0.06)))


def build_bookcase(b: kit.Builder) -> None:
    """A walnut bookcase on the +x wall: law reports below, mementos above."""
    x0, x1 = X1 - CASE_DEPTH, X1
    y0, y1 = CASE_Y
    for y in (y0, y1 - 0.025):
        b.box("walnut", (x0, x1), (y, y + 0.025), (0, CASE_TOP))
    b.box("walnut", (x0, x1), (y0, y1), (CASE_TOP - 0.03, CASE_TOP))
    b.box("walnut", (X1 - 0.012, X1), (y0, y1), (0, CASE_TOP), skip="e")
    for z in CASE_SHELVES:
        b.box("walnut", (x0, x1 - 0.012), (y0 + 0.025, y1 - 0.025), (z - 0.025, z))
    # bound reports, mostly in sets, on the two bottom shelves
    rng = random.Random(21)
    for z in CASE_SHELVES[:2]:
        y = y0 + 0.04
        mat = rng.choice(["spine_a", "spine_b", "spine_e"])
        while y < y1 - 0.08:
            w = rng.uniform(0.04, 0.06)
            h = rng.uniform(0.28, 0.31)
            if rng.random() < 0.15:
                mat = rng.choice(["spine_a", "spine_b", "spine_c", "spine_d", "spine_e"])
            b.box(mat, (x0 + 0.04, x1 - 0.03), (y, y + w), (z, z + h))
            y += w + 0.003
    # a few books at the end of each memento tier, held by a steel bookend
    for z in MEMENTO_TIERS:
        y = y0 + 0.03
        for k in range(rng.randint(3, 6)):
            w = rng.uniform(0.025, 0.045)
            b.box(rng.choice(["spine_a", "spine_c", "spine_d", "spine_e"]), (x0 + 0.06, x1 - 0.04), (y, y + w), (z, z + rng.uniform(0.2, 0.26)))
            y += w + 0.002
        b.box("steel", (x0 + 0.08, x1 - 0.06), (y, y + 0.004), (z, z + 0.14))


def build_board(b: kit.Builder) -> None:
    """A wall-mounted glass board on the back wall, cards and strings."""
    x0, x1 = BOARD["x"]
    z0, z1 = BOARD["z"]
    b.box("board", (x0, x1), (Y1 - 0.02, Y1), (z0, z1), skip="s")
    for x in (x0 + 0.05, x1 - 0.05):
        for z in (z0 + 0.05, z1 - 0.05):
            b.cylinder("steel", (x, Y1 - 0.03, z - 0.01), 0.012, 0.02, 8)
    rng = random.Random(5)
    for i in range(9):
        cx = x0 + 0.15 + (i % 5) * 0.23 + rng.uniform(-0.03, 0.03)
        cz = z1 - 0.15 - (i // 5) * 0.33 + rng.uniform(-0.04, 0.04)
        mat = ["card_clay", "card_lilac", "card_ivory"][i % 3]
        b.box(mat, (cx - 0.085, cx + 0.085), (Y1 - 0.024, Y1 - 0.02), (cz - 0.055, cz + 0.055), skip="s")


def build_record_wall(b: kit.Builder) -> None:
    """A linen-covered panel in a thin walnut edge, a little proud of the
    wall: the game hangs a frame per case on it."""
    ox, oy, oz = RECORD["origin"]
    w, h = RECORD["width"], RECORD["height"]
    m = 0.1
    b.box("walnut", (X0, X0 + 0.03), (oy - w / 2 - m, oy + w / 2 + m), (oz - m, oz + h + m), skip="w")
    b.box("linen", (X0 + 0.03, X0 + 0.035), (oy - w / 2 - m + 0.015, oy + w / 2 + m - 0.015), (oz - m + 0.015, oz + h + m - 0.015), skip="w")


def build_chambers_dressing(b: kit.Builder) -> None:
    """Chambers: the bookcase of bound judgments in the record wall's place
    (the game shelves a volume for each judgment), and a print where the
    case board hung."""
    global judgment_slots
    m = chambers.wall_frame(JUDGMENTS_AT, (1.0, 0.0))
    judgment_slots = chambers.judgments_case(b, m, JUDGMENTS_LEN, "walnut")
    board = chambers.wall_frame((sum(BOARD["x"]) / 2, Y1, sum(BOARD["z"]) / 2), (0.0, -1.0))
    chambers.print_frame(b, board, BOARD["x"][1] - BOARD["x"][0], BOARD["z"][1] - BOARD["z"][0] + 0.1, ("art_a", "art_c", "art_b"))


def build_crown_dressing(b: kit.Builder) -> None:
    """The Crown's office: the arms of Northmark over the bookcase side of the
    back wall, and a brass name plate by the door."""
    place = (
        Matrix.Translation((-0.25, Y1 - 0.005, 2.05))
        # local x across the wall (+x), local y up, the extrusion toward the room (-y)
        @ Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
        @ Matrix.Scale(0.42, 4)
    )
    b.prism("bronze", shield_outline(), 0.04, place)
    b.prism("silver", wave_band(-0.12, 0.06, 0.035), 0.05, place)
    b.prism("silver", star(0.2, 0.08), 0.05, place @ Matrix.Translation((0, 0.28, 0)))
    # name plate on the mullion beside the door, on the corridor side
    b.box("brass", (DOOR_X[1] + 0.04, DOOR_X[1] + 0.3), (Y0 - 0.06, Y0 - 0.045), (1.45, 1.55))


LIGHTS = [(x, y) for x in (-0.95, 0.95) for y in (-1.0, 1.0)]
FLOOR_LIGHTS = [(x, -3.3) for x in (-2.6, 0.0, 2.6)]


def build_extras() -> bpy.types.Object:
    b = kit.Builder(EXTRA_MATERIALS)
    # the glass front, in panes between the mullions, and the door leaf
    edges = [X0 + 0.02, DOOR_X[0], DOOR_X[1], 0.55, X1 - 0.02]
    for x0, x1 in zip(edges, edges[1:]):
        b.box("glass", (x0 + 0.025, x1 - 0.025), (Y0 - 0.015, Y0 - 0.005), (0.06, 2.39), skip="")
    b.box("glass", (WIN_X[0], WIN_X[1]), (Y1 + 0.065, Y1 + 0.075), WIN_Z, skip="")
    for x, y in LIGHTS:
        b.box("fixture", (x - 0.29, x + 0.29), (y - 0.29, y + 0.29), (H - 0.012, H - 0.005), skip="t")
    for x, y in FLOOR_LIGHTS:
        b.box("fixture", (x - 0.29, x + 0.29), (y - 0.29, y + 0.29), (H - 0.012, H - 0.005), skip="t")
    # the building opposite, seen through the narrow window
    b.box("view", (-30, 30), (24.0, 24.1), (-14.0, 34.0), skip="sewtb")
    ob = b.finish(f"{NAME}_extras")
    ob.visible_shadow = False
    return ob


def add_lighting() -> None:
    scene = bpy.context.scene
    world = bpy.data.worlds.new("sky")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*kit.hex_to_linear("#b9c6d6"), 1)
    bg.inputs["Strength"].default_value = 1.6
    scene.world = world
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 2.0
    sun.angle = math.radians(6)
    sun.color = (1.0, 0.9, 0.78)
    ob = bpy.data.objects.new("sun", sun)
    # low winter sun through the narrow window, raking across the floor
    d = Vector((0.35, -0.9, -0.3)).normalized()
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(ob)
    for i, (x, y) in enumerate(LIGHTS + FLOOR_LIGHTS):
        data = bpy.data.lights.new(f"panel{i}", "AREA")
        data.shape = "SQUARE"
        data.size = 0.58
        data.energy = 40
        data.color = (1.0, 0.95, 0.88)
        lo = bpy.data.objects.new(f"panel{i}", data)
        lo.location = (x, y, H - 0.02)
        lo.visible_camera = False
        scene.collection.objects.link(lo)
    # the desk lamp, a small warm pool on the desk
    lamp = bpy.data.lights.new("lamp", "SPOT")
    lamp.energy = 25
    lamp.spot_size = math.radians(80)
    lamp.color = (1.0, 0.86, 0.66)
    lo = bpy.data.objects.new("lamp", lamp)
    lo.location = (DESK_X[0] + 0.12, DESK_Y[1] - 0.35, DESK_TOP + 0.36)
    lo.rotation_euler = (0, 0, 0)
    scene.collection.objects.link(lo)


def build_props() -> list[bpy.types.Object]:
    """The desk things (desk.py) moved to this desk, and the plant on the
    credenza."""
    objs = kit.import_model(kit.polyhaven_model(stage1.PROPS["plant"][0]))
    m = Matrix.Translation((1.45, Y1 - 0.22, 0.62))
    for o in objs:
        o.matrix_world = m @ o.matrix_world
    kit.select_only(objs[0])
    for o in objs:
        o.select_set(True)
    bpy.ops.object.join()
    plant = bpy.context.view_layer.objects.active
    plant.name = f"{NAME}_props"
    return [plant, desk_things.build(DESK_TOP, "desk_props", DESK_M)]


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
        # The Crown's room shares the defence room's props.
        "files": {"glb": f"{NAME}.glb", "props": "office2_props.glb", "lightmap": f"{NAME}_lightmap.png"},
        "cameras": [
            {
                "name": c["name"],
                "position": kit.to_three(c["position"]),
                "target": kit.to_three(c["target"]),
                "fov": c["fov"],
                "aspect": round(c["preview"][0] / c["preview"][1], 4),
            }
            for c in CAMERAS
            if not (CHAMBERS and c["name"].startswith("visitor"))
        ],
        "objects": [{**o, "at": kit.to_three(o["at"])} for o in OBJECTS if not (CHAMBERS and o["name"] in ("board", "record"))],
        **(
            {"judgments": chambers.manifest_judgments(judgment_slots, (1.0, 0.0))}
            if CHAMBERS
            else {"record": {"origin": kit.to_three((ox + 0.01, oy, oz)), "normal": [1, 0, 0], "width": RECORD["width"], "height": RECORD["height"]}}
        ),
        # The bookcase faces -x (Blender), so the models (which face -y) turn
        # by -90 degrees.
        "mementos": {"file": "mementos_props.glb", "slots": [{"at": kit.to_three(p), "turn": -90} for p in MEMENTO_SLOTS]},
        **({} if CHAMBERS else {"pinboard": PINBOARD, "visitor": {**VISITOR, "feet": kit.to_three(VISITOR["feet"]), "face": kit.to_three(VISITOR["face"])}}),
    }
    (OUT_GAME / f"{NAME}.json").write_text(json.dumps(manifest, indent=2) + "\n")


def main() -> None:
    global NAME, CROWN, CHAMBERS
    args = parse_args()
    if args.crown or args.chambers:
        CROWN = True
        NAME = "office2c"
        MATERIALS.update(CROWN_MATERIALS)
    if args.chambers:
        CHAMBERS = True
        NAME = "chambers1"
        MATERIALS.update(chambers.MATERIALS)
        # the record shot looks at the judgments' shelves, a little lower
        for c in CAMERAS:
            if c["name"] == "record":
                c["target"] = (X0, 0.15, 1.2)
        # chambers' view of the room (the chambers screen's court tabs): the
        # wide shot already takes in the judgments and the arms
        wide = next(c for c in CAMERAS if c["name"] == "wide")
        CAMERAS.append({**wide, "name": "room"})
    if args.manifest_only:
        old = json.loads((OUT_GAME / f"{NAME}.json").read_text())
        write_manifest(old["quality"], old["baked"], QUALITY[old["quality"]], old["lightmapScale"])
        kit.log("manifest written")
        return
    q = QUALITY[args.quality]
    OUT_GAME.mkdir(parents=True, exist_ok=True)
    OUT_PREVIEW.mkdir(parents=True, exist_ok=True)
    kit.reset()
    stage1.make_view()

    b = kit.Builder(MATERIALS)
    build_shell(b)
    build_glass_front(b)
    build_desk(b)
    build_furniture(b)
    build_bookcase(b)
    if CHAMBERS:
        build_chambers_dressing(b)
    else:
        build_board(b)
        build_record_wall(b)
    if CROWN:
        build_crown_dressing(b)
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
