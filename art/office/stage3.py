"""The stage 3 office (defence path): a corner office at Ostrander Bell LLP,
high in the Carrow tower, now the player is a partner (docs/HANDOFF.md
section 6: "corner office, two glass walls; city and river view, meeting
table, sofa, a junior outside"). Floor-to-ceiling glass on two sides with
Carrow and the frozen Sallow River below (skyline.py), a big walnut desk
with its back to the corner, a round meeting table with a case board on a
stand beside it, a sofa, the bookcase of mementos, the record wall facing
the desk, and through the glass by the door, the junior's desk.

`--crown` builds the Crown path's version, "office3c": the Senior Crown's
corner office at the Crown's offices downtown. The same glass and the same
view, government beige and ash instead of walnut, the arms of Northmark,
red-taped files and a name plate on the door.

`--chambers` builds "chambers2" for Bench mode: a King's Bench judge's
chambers high in the courthouse tower (chambers.py), the Senior Crown's
beige and ash with a bookcase of bound judgments where the record wall was
and the judge's gown on a valet stand where the case board stood.
`--chambers --appeal` builds "chambers3", a Court of Appeal justice's: the
same, in walnut, with a limestone wall.

    python3 art/office/stage3.py [--crown | --chambers [--appeal]] [--quality preview|full] [--no-bake] [--no-previews] [--only cams] [--manifest-only]

Writes (then run `node tools/pack.mjs`):
    art/out/tmp/raw/court/office3.glb, office3_props.glb, office3_lightmap.png, office3.json
    art/out/office/office3-<camera>.jpg   previews for review (committed)

Layout (Blender metres, z up): the glass walls are north (+y) and east
(+x). The player's desk stands in front of the north glass, the player
facing south, towards the record wall and the door in the south (-y) wall.
The bookcase and the sofa share the west (-x) wall; the meeting table is
by the east glass.
"""

from __future__ import annotations

import argparse
import json
import math
import random
import sys
from pathlib import Path

import bpy
import bmesh
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "court"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import desk as desk_things  # noqa: E402  (the laptop, phone, case file)
import kit  # noqa: E402
import skyline  # noqa: E402  (the city and river outside)
import stage1  # noqa: E402  (banker's boxes, Crown files, open-plan desks)
import chambers  # noqa: E402  (a judge's chambers: the judgments, the gown)
from corner import shield_outline, star, wave_band  # noqa: E402  (the Northmark arms)
from provincial import decimate  # noqa: E402
from stage2 import office_chair, slab, turned, visitor_chair  # noqa: E402

OUT_GAME = kit.ART / "out" / "tmp" / "raw" / "court"
OUT_PREVIEW = kit.ART / "out" / "office"
NAME = "office3"
CROWN = False
# Bench mode's chambers (chambers2, chambers3): CROWN is set too in
# chambers2, for the beige and the shared dressing.
CHAMBERS = False
APPEAL = False

QUALITY = stage1.QUALITY

MATERIALS: dict[str, dict] = {
    "carpet": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#23262b", "even": True, "roughness": 0.95},
    "carpet_floor": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#37393e", "even": True, "roughness": 0.95},
    "wall": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#ece9e2", "roughness": 0.9},
    "accent": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#c6c9cf", "roughness": 0.9},
    "ceiling": {"color": "#eeece6", "roughness": 0.95},
    "walnut": {"texture": "ash_veneer", "tile": 1.2, "tint": "#7f5c42", "roughness": 0.4},
    "walnut_dark": {"texture": "ash_veneer", "tile": 1.2, "tint": "#5a3f2d", "roughness": 0.4},
    "ash": {"texture": "ash_veneer", "tile": 1.2, "roughness": 0.45},
    "laminate": {"color": "#e9e5dc", "roughness": 0.5},
    "steel": {"color": "#8e9196", "roughness": 0.35},
    "mullion": {"color": "#3e4146", "roughness": 0.4},
    "screen": {"color": "#7d8590", "roughness": 0.9},
    "kraft": {"color": "#b8946a", "roughness": 0.85},
    "kraft_dark": {"color": "#8f7150", "roughness": 0.85},
    "manila": {"color": "#d9c08a", "roughness": 0.8},
    "black": {"color": "#232323", "roughness": 0.5},
    "leather": {"color": "#2c2a2b", "roughness": 0.55},
    "fabric": {"color": "#4f2c22", "roughness": 0.9},
    "sofa": {"color": "#3b3b45", "roughness": 0.92},
    "cushion": {"color": "#5b4a6e", "roughness": 0.92},
    "rug": {"color": "#2f2c33", "roughness": 0.98},
    "rug_edge": {"color": "#3e3350", "roughness": 0.98},
    "wool": {"color": "#2a2f3a", "roughness": 0.95},
    "linen": {"color": "#2e3540", "roughness": 0.95},
    "stone": {"color": "#d6d2ca", "roughness": 0.3},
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
    "art_d": {"color": "#141413", "roughness": 0.8},
}
CROWN_MATERIALS = {
    "carpet": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#2b292e", "even": True, "roughness": 0.95},
    "carpet_floor": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#37353a", "even": True, "roughness": 0.95},
    "wall": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#e6dfcf", "roughness": 0.9},
    "accent": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#d8ccb4", "roughness": 0.9},
    "walnut": {"texture": "ash_veneer", "tile": 1.2, "tint": "#a58a6a", "roughness": 0.45},
    "walnut_dark": {"texture": "ash_veneer", "tile": 1.2, "tint": "#86694c", "roughness": 0.45},
    "sofa": {"color": "#3f3b36", "roughness": 0.92},
    "cushion": {"color": "#6a3430", "roughness": 0.92},
    "file_red": {"color": "#9b2f2a", "roughness": 0.6},
    "bronze": {"color": "#9a7444", "roughness": 0.4},
    "silver": {"color": "#c9ccd1", "roughness": 0.3},
    "brass": {"color": "#b8913f", "roughness": 0.3},
}
EXTRA_MATERIALS: dict[str, dict] = {
    "glass": {"color": "#dfe9f2", "kind": "glass", "roughness": 0.05},
    "fixture": {"color": "#fffaf0", "kind": "unlit"},
    "glow": {"color": "#e8ecf2", "kind": "unlit"},
}

# The room
X0, X1 = -3.2, 3.2
Y0, Y1 = -2.6, 2.6
H = 3.0
WALL = 0.15
GLASS_TOP = 2.86  # the glass runs from a low sill to a slim bulkhead
SILL = 0.1
# Mullions on the two glass walls
NORTH_MULLIONS = [X0 + 0.05, -1.6, 0.0, 1.6, X1]
EAST_MULLIONS = [Y0 + 0.05, -0.9, 0.85, Y1]
# The south wall: the record wall, a glass sidelight, the door
SIDELIGHT_X = (0.55, 1.7)
DOOR_X = (1.85, 2.8)
# Outside the door: the junior's workstation on the open floor
FLOOR_Y = -5.6

DESK_TOP = 0.74
DESK_X = (-1.0, 1.0)
DESK_Y = (0.95, 1.8)
# The desk things (desk.py) are laid out for the stage 1 desk, centre
# (-0.2, 0.375), player at -y. Here the player sits at +y facing south.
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


# The meeting table, round, by the east glass, with the case board on a
# stand beside it
TABLE = (1.85, -0.95)
TABLE_R = 0.6
BOARD = {"x": 2.85, "y": (-2.35, -1.25), "z": (0.95, 1.9)}

# The bookcase on the west wall, facing east: law reports on the two bottom
# shelves, five tiers of mementos above (six places each), filled from the
# top tier down, left to right as you face it.
CASE_Y = (-0.3, 2.3)
CASE_DEPTH = 0.38
CASE_SHELVES = (0.05, 0.42, 0.79, 1.14, 1.49, 1.84, 2.19)
CASE_TOP = 2.55
MEMENTO_TIERS = (2.19, 1.84, 1.49, 1.14, 0.79)
MEMENTO_SLOTS = [
    (X0 + CASE_DEPTH / 2 - 0.02, CASE_Y[0] + 0.24 + i * 0.42, z + 0.025)
    for z in MEMENTO_TIERS
    for i in range(6)
]
# The sofa below a big print, on the same wall, south of the bookcase
SOFA_Y = (-2.35, -0.65)

# The record wall on the south wall, facing the desk: the game hangs a
# frame per case there.
RECORD = {"origin": (-1.25, Y0 + 0.035, 0.95), "width": 3.1, "height": 1.4}

# Chambers (Bench mode): the bookcase of bound judgments takes the record
# wall's place on the south wall, facing north, between the sofa and the
# sidelight. Its slots are filled in as it's built, for the manifest.
JUDGMENTS_AT = (-0.95, Y0, 0.0)
JUDGMENTS_LEN = 2.7
judgment_slots: list[tuple[float, float, float]] = []
# Chambers' view of the room (the chambers screen's court tabs): from by the
# meeting table, south-west across the room to the arms and the judgments
ROOM_CAM = ((2.35, 0.95, 1.65), (-2.2, -1.95, 1.15))
# The gown on its stand, where the case board stood, facing the room (-x)
ROBE_AT = (2.86, -2.2)
# A Court of Appeal justice's chambers: walnut, and the west wall in limestone
APPEAL_MATERIALS = {
    "accent": {"texture": "marble_01", "tile": 2.6, "tint": "#f0eadf", "roughness": 0.7},
    "rug_edge": {"color": "#5b2f2b", "roughness": 0.98},
}


def _cam(name, position, target, fov, preview=(900, 1000)):
    return {"name": name, "position": position, "target": target, "fov": fov, "preview": preview}


CAMERAS = [
    _cam("wide", (-2.55, -2.05, 1.7), (1.6, 1.9, 1.0), 62, (1280, 720)),
    # the desk shots, from stage 1's, moved to this desk
    _cam("desk", on_desk((-0.4, -0.5, 1.42)), on_desk((-0.42, 0.33, 0.74)), 46),
    _cam("laptop", on_desk((0.15, -0.32, 1.17)), on_desk((0.15, 0.38, 0.86)), 40),
    _cam("phone", on_desk((-0.62, 0.0, 1.08)), on_desk((-0.86, 0.53, 0.76)), 36),
    _cam("board", (1.0, -1.4, 1.5), (BOARD["x"], sum(BOARD["y"]) / 2, 1.4), 50),
    _cam("record", (-1.25, 0.6, 1.6), (-1.25, Y0, 1.6), 62),
    _cam("shelf", (0.6, 0.95, 1.6), (X0, 1.0, 1.45), 56),
    _cam("window", (0.9, 0.5, 1.6), (12.0, 14.0, -2.5), 64),
    _cam("door", (0.4, 0.1, 1.6), (2.2, Y0 - 2.0, 1.0), 56),
]

OBJECTS = [
    {"name": "casefile", "label": "Case file", "at": on_desk((-0.45, 0.32, DESK_TOP + 0.03)), "radius": 0.22, "camera": "desk", "action": "case"},
    {"name": "laptop", "label": "Laptop", "at": on_desk((0.15, 0.4, DESK_TOP + 0.12)), "radius": 0.25, "camera": "laptop", "action": "records"},
    {"name": "phone", "label": "Phone", "at": on_desk((-0.85, 0.5, DESK_TOP + 0.05)), "radius": 0.15, "camera": "phone", "action": "phone"},
    {"name": "board", "label": "Case board", "at": (BOARD["x"], sum(BOARD["y"]) / 2, 1.42), "radius": 0.6, "camera": "board", "action": "board"},
    {"name": "record", "label": "Record wall", "at": (-1.25, Y0, 1.65), "radius": 1.3, "camera": "record", "action": "record"},
    {"name": "shelf", "label": "Bookcase", "at": (X0 + 0.2, 1.0, 1.45), "radius": 1.1, "camera": "shelf", "action": "shelf"},
    {"name": "door", "label": "Door", "at": (sum(DOOR_X) / 2, Y0, 1.1), "radius": 0.6, "camera": "door", "action": "court"},
]


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--quality", choices=list(QUALITY), default="preview")
    p.add_argument("--no-bake", action="store_true")
    p.add_argument("--crown", action="store_true", help="the Senior Crown's office (office3c)")
    p.add_argument("--chambers", action="store_true", help="a King's Bench judge's chambers (chambers2)")
    p.add_argument("--appeal", action="store_true", help="with --chambers: a Court of Appeal justice's (chambers3)")
    p.add_argument("--no-previews", action="store_true")
    p.add_argument("--only", help="render just these previews, comma separated")
    p.add_argument("--manifest-only", action="store_true", help="rewrite cameras and objects, keep the last bake")
    return p.parse_args(argv)


# ---------------------------------------------------------------------------
# The room


def build_shell(b: kit.Builder) -> None:
    # floor and ceiling, running on past the south wall over the open floor
    b.box("carpet", (X0, X1), (Y0, Y1), (-0.1, 0), skip="b")
    b.box("carpet_floor", (X0 - 1.5, X1 + 0.6), (FLOOR_Y, Y0 - WALL), (-0.1, 0), skip="b")
    b.box("ceiling", (X0, X1), (Y0, Y1), (H, H + 0.1), skip="t")
    b.box("ceiling", (X0 - 1.5, X1 + 0.6), (FLOOR_Y, Y0 - WALL), (H, H + 0.1), skip="t")
    # a slim bulkhead over both glass walls (the blinds' pocket)
    b.box("wall", (X0, X1), (Y1 - 0.12, Y1), (GLASS_TOP, H), skip="t")
    b.box("wall", (X1 - 0.12, X1), (Y0, Y1 - 0.12), (GLASS_TOP, H), skip="t")
    # the low sill along the glass (the heating runs in it)
    b.box("laminate", (X0, X1 - 0.12), (Y1 - 0.12, Y1), (0, SILL), skip="b")
    b.box("laminate", (X1 - 0.12, X1), (Y0, Y1), (0, SILL), skip="b")
    # the solid west wall, and the south wall with its door and sidelight
    b.box("accent", (X0 - WALL, X0), (Y0, Y1), (0, H), skip="wbt")
    b.box("wall", (X0 - WALL, SIDELIGHT_X[0]), (Y0 - WALL, Y0), (0, H), skip="bt")
    b.box("wall", (SIDELIGHT_X[1], DOOR_X[0]), (Y0 - WALL, Y0), (0, H), skip="bt")
    b.box("wall", (DOOR_X[1], X1), (Y0 - WALL, Y0), (0, H), skip="bt")
    b.box("wall", (SIDELIGHT_X[0], DOOR_X[1]), (Y0 - WALL, Y0), (2.35, H), skip="bt")
    # door: a walnut leaf, a steel pull, a steel frame
    b.box("walnut", DOOR_X, (Y0 - WALL / 2 - 0.02, Y0 - WALL / 2 + 0.02), (0, 2.33))
    px = DOOR_X[0] + 0.12
    for side in (-1, 1):
        y = Y0 - WALL / 2 + side * 0.05
        b.box("steel", (px - 0.012, px + 0.012), (y - 0.012, y + 0.012), (0.8, 1.45))
    for x in (*SIDELIGHT_X, *DOOR_X):
        b.box("mullion", (x - 0.025, x + 0.025), (Y0 - WALL, Y0 + 0.01), (0, 2.35))
    b.box("mullion", (SIDELIGHT_X[0], DOOR_X[1]), (Y0 - WALL, Y0 + 0.01), (2.33, 2.37))
    # skirting
    b.box("walnut_dark", (X0, X0 + 0.012), (Y0, Y1), (0, 0.08), skip="b")
    b.box("walnut_dark", (X0, SIDELIGHT_X[0]), (Y0, Y0 + 0.012), (0, 0.08), skip="b")


def build_glass_frame(b: kit.Builder) -> None:
    """The dark steel frame of the two glass walls (the glass is an extra),
    and the corner post where they meet."""
    for x in NORTH_MULLIONS:
        b.box("mullion", (x - 0.03, x + 0.03), (Y1 - 0.05, Y1 + 0.02), (SILL, GLASS_TOP))
    for y in EAST_MULLIONS:
        b.box("mullion", (X1 - 0.05, X1 + 0.02), (y - 0.03, y + 0.03), (SILL, GLASS_TOP))
    b.box("mullion", (X0, X1), (Y1 - 0.05, Y1 + 0.02), (SILL, SILL + 0.04))
    b.box("mullion", (X1 - 0.05, X1 + 0.02), (Y0, Y1), (SILL, SILL + 0.04))
    b.box("mullion", (X0, X1), (Y1 - 0.05, Y1 + 0.02), (GLASS_TOP - 0.04, GLASS_TOP))
    b.box("mullion", (X1 - 0.05, X1 + 0.02), (Y0, Y1), (GLASS_TOP - 0.04, GLASS_TOP))
    b.box("mullion", (X1 - 0.09, X1 + 0.02), (Y1 - 0.09, Y1 + 0.02), (0, H))


def build_open_floor(b: kit.Builder) -> None:
    """Through the sidelight: the junior's workstation, lit and lived in, and
    the open floor beyond."""
    b.box("wall", (X0 - 1.5, X1 + 0.6), (FLOOR_Y - 0.15, FLOOR_Y), (0, H), skip="nbt")
    for x in (X0 - 1.5, X1 + 0.6):
        b.box("wall", (x - 0.1, x), (FLOOR_Y, Y0 - WALL), (0, H), skip="bt")
    # the junior's desk, facing the office door
    stage1.desk(b, (0.4, 2.0), (-4.1, -3.35))
    b.box("black", (0.95, 1.45), (-4.0, -3.97), (DESK_TOP + 0.1, DESK_TOP + 0.42))
    b.box("steel", (1.18, 1.22), (-3.98, -3.92), (DESK_TOP, DESK_TOP + 0.12))
    office_chair(b, 1.2, -4.55, 180)
    # a coat over the chair, a bag on the floor: someone works here
    b.prism("wool", [(-0.2, 0.0), (0.2, 0.0), (0.17, 0.5), (-0.17, 0.5)], 0.08, turned(1.2, -4.8, 0.45, 0) @ Matrix.Rotation(math.radians(80), 4, "X"))
    slab(b, "leather", 0.36, 0.14, 0.28, turned(0.55, -3.65, 0, 20))
    stage1.banker_box(b, 1.75, -3.7, DESK_TOP, 5)
    # a second pair further off, and a print on the far wall
    stage1.desk(b, (-2.6, -1.0), (-4.6, -3.85))
    b.box("screen", (-2.6, -1.0), (-4.62, -4.58), (DESK_TOP, DESK_TOP + 0.42))
    fy = FLOOR_Y + 0.02
    for i, mat in enumerate(("art_a", "art_c", "art_b")):
        b.box(mat, (-0.4, 1.2), (fy, fy + 0.02), (1.1 + i * 0.32, 1.42 + i * 0.32))


def build_desk(b: kit.Builder) -> None:
    """A partner's desk: a thick walnut top on two walnut slab legs and a
    recessed modesty panel, a long credenza behind it under the north glass."""
    x0, x1 = DESK_X
    y0, y1 = DESK_Y
    b.box("walnut", (x0, x1), (y0, y1), (DESK_TOP - 0.05, DESK_TOP))
    for x in (x0 + 0.03, x1 - 0.09):
        b.box("walnut_dark", (x, x + 0.06), (y0 + 0.03, y1 - 0.03), (0, DESK_TOP - 0.05), skip="b")
    b.box("walnut_dark", (x0 + 0.09, x1 - 0.09), (y0 + 0.12, y0 + 0.15), (0.25, DESK_TOP - 0.05))
    # a leather writing pad
    b.box("leather", (DESK_CENTRE[0] - 0.42, DESK_CENTRE[0] + 0.3), (y0 + 0.14, y1 - 0.12), (DESK_TOP, DESK_TOP + 0.004), skip="b")
    # the credenza under the north glass, behind the chair
    cy0, cy1 = Y1 - 0.62, Y1 - 0.14
    b.box("walnut", (-2.2, 1.2), (cy0, cy1), (0.0, 0.66), skip="b")
    for k in range(4):
        xa = -2.2 + k * 0.85
        b.box("steel", (xa + 0.35, xa + 0.5), (cy0 - 0.015, cy0), (0.55, 0.565))
    if CROWN or CHAMBERS:
        for x, turn in ((-1.8, 4), (-1.45, -6)):
            stage1.crown_files(b, x, (cy0 + cy1) / 2, 0.66, turn)
    else:
        stage1.banker_box(b, -1.6, (cy0 + cy1) / 2, 0.66, 90)
    # a stone sculpture and a framed photo on the credenza
    b.cylinder("stone", (0.6, (cy0 + cy1) / 2, 0.66), 0.09, 0.03, 20)
    b.prism("stone", [(-0.05, 0.0), (0.05, 0.0), (0.03, 0.34), (-0.02, 0.3)], 0.06, turned(0.6, (cy0 + cy1) / 2, 0.69, 20) @ Matrix.Rotation(math.radians(90), 4, "X"))
    # a desk lamp at the player's right
    lx, ly = x0 + 0.14, y1 - 0.16
    b.cylinder("steel", (lx, ly, DESK_TOP), 0.07, 0.015, 16)
    b.box("steel", (lx - 0.008, lx + 0.008), (ly - 0.008, ly + 0.008), (DESK_TOP + 0.015, DESK_TOP + 0.42), skip="b")
    b.box("steel", (lx - 0.01, lx + 0.01), (ly - 0.2, ly + 0.01), (DESK_TOP + 0.41, DESK_TOP + 0.43))
    b.box("black", (lx - 0.06, lx + 0.06), (ly - 0.26, ly - 0.14), (DESK_TOP + 0.37, DESK_TOP + 0.41), skip="b")


def round_table(b: kit.Builder, cx: float, cy: float, r: float) -> None:
    n = 40
    top = [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    b.prism("walnut", [(x - cx, y - cy) for x, y in top], 0.04, Matrix.Translation((cx, cy, DESK_TOP - 0.04)))
    b.cylinder("walnut_dark", (cx, cy, 0.02), 0.07, DESK_TOP - 0.06, 20)
    b.cylinder("walnut_dark", (cx, cy, 0.0), 0.32, 0.02, 32)


def sofa(b: kit.Builder, x: float, y0: float, y1: float) -> None:
    """A low modern sofa against the west wall, facing east, with cushions."""
    depth = 0.86
    b.box("sofa", (x, x + depth), (y0, y1), (0.08, 0.42))
    b.box("sofa", (x, x + 0.2), (y0, y1), (0.42, 0.78))
    for y in (y0, y1 - 0.18):
        b.box("sofa", (x, x + depth), (y, y + 0.18), (0.42, 0.6))
    for k, yy in enumerate((y0 + 0.2, (y0 + y1) / 2)):
        b.box("sofa", (x + 0.2, x + depth - 0.02), (yy + 0.01, yy + (y1 - y0 - 0.36) / 2 - 0.01), (0.42, 0.52))
    for x0, x1 in ((x + 0.05, x + 0.1), (x + depth - 0.1, x + depth - 0.05)):
        for y in (y0 + 0.05, y1 - 0.1):
            b.box("black", (x0, x1), (y, y + 0.05), (0, 0.08), skip="b")
    # two cushions
    for yy in (y0 + 0.32, y1 - 0.52):
        slab(b, "cushion", 0.14, 0.42, 0.38, turned(x + 0.3, yy + 0.21, 0.5, 0) @ Matrix.Rotation(math.radians(-14), 4, "Y"))


def build_furniture(b: kit.Builder) -> None:
    # a wool rug under the desk and the visitors' chairs, a lilac border
    b.box("rug_edge", (-1.45, 1.45), (-0.95, 2.05), (0.0, 0.008), skip="b")
    b.box("rug", (-1.37, 1.37), (-0.87, 1.97), (0.008, 0.01), skip="bnsew")
    office_chair(b, DESK_CENTRE[0], DESK_Y[1] + 0.4, 0)
    visitor_chair(b, -0.45, 0.25, 8)
    visitor_chair(b, 0.45, 0.25, -8)
    # the meeting table and its four chairs
    round_table(b, *TABLE, TABLE_R)
    for k in range(4):
        a = math.radians(45 + k * 90)
        cx, cy = TABLE[0] + 0.85 * math.cos(a), TABLE[1] + 0.85 * math.sin(a)
        # visitor_chair faces +y at turn 0; turn it to face the table
        visitor_chair(b, cx, cy, math.degrees(a) + 90)
    # notepads and a jug of water on the table
    for k in range(2):
        a = math.radians(30 + k * 150)
        slab(b, "card_ivory", 0.21, 0.3, 0.006, turned(TABLE[0] + 0.32 * math.cos(a), TABLE[1] + 0.32 * math.sin(a), DESK_TOP, math.degrees(a)))
    # the sofa and a low walnut table in front of it
    sofa(b, X0 + 0.02, *SOFA_Y)
    b.box("walnut", (X0 + 1.15, X0 + 1.75), (SOFA_Y[0] + 0.35, SOFA_Y[1] - 0.35), (0.36, 0.4))
    for x in (X0 + 1.2, X0 + 1.66):
        for y in (SOFA_Y[0] + 0.4, SOFA_Y[1] - 0.45):
            b.box("walnut_dark", (x, x + 0.04), (y, y + 0.04), (0, 0.36), skip="b")
    b.box("spine_b", (X0 + 1.3, X0 + 1.55), (SOFA_Y[0] + 0.7, SOFA_Y[0] + 1.05), (0.4, 0.43))
    # a big print over the sofa: the brand colours in horizon bands
    px = X0 + 0.01
    b.box("art_d", (px, px + 0.03), (SOFA_Y[0] + 0.15, SOFA_Y[1] - 0.15), (1.05, 2.25))
    for i, mat in enumerate(("art_a", "art_c", "art_b")):
        b.box(mat, (px + 0.03, px + 0.035), (SOFA_Y[0] + 0.25, SOFA_Y[1] - 0.25), (1.2 + i * 0.32, 1.44 + i * 0.32))
    # a tall plant in the corner by the glass is a prop (build_props)


def build_bookcase(b: kit.Builder) -> None:
    """A walnut wall of shelves on the west wall: law reports below, mementos above."""
    x0, x1 = X0, X0 + CASE_DEPTH
    y0, y1 = CASE_Y
    for y in (y0, y1 - 0.025):
        b.box("walnut", (x0, x1), (y, y + 0.025), (0, CASE_TOP))
    b.box("walnut", (x0, x1), (y0, y1), (CASE_TOP - 0.03, CASE_TOP))
    b.box("walnut_dark", (x0, x0 + 0.012), (y0, y1), (0, CASE_TOP), skip="w")
    for z in CASE_SHELVES:
        b.box("walnut", (x0 + 0.012, x1), (y0 + 0.025, y1 - 0.025), (z - 0.025, z))
    rng = random.Random(33)
    for z in CASE_SHELVES[:2]:
        y = y0 + 0.04
        mat = rng.choice(["spine_a", "spine_b", "spine_e"])
        while y < y1 - 0.08:
            w = rng.uniform(0.04, 0.06)
            h = rng.uniform(0.28, 0.31)
            if rng.random() < 0.15:
                mat = rng.choice(["spine_a", "spine_b", "spine_c", "spine_d", "spine_e"])
            b.box(mat, (x0 + 0.03, x1 - 0.04), (y, y + w), (z, z + h))
            y += w + 0.003
    # a few books at the far end of each memento tier, held by a bookend
    for z in MEMENTO_TIERS:
        y = y1 - 0.03
        for k in range(rng.randint(3, 6)):
            w = rng.uniform(0.025, 0.045)
            b.box(rng.choice(["spine_a", "spine_c", "spine_d", "spine_e"]), (x0 + 0.04, x1 - 0.06), (y - w, y), (z, z + rng.uniform(0.2, 0.26)))
            y -= w + 0.002
        b.box("steel", (x0 + 0.06, x1 - 0.08), (y - 0.004, y), (z, z + 0.14))


def build_board(b: kit.Builder) -> None:
    """A glass case board on a steel stand by the meeting table, facing the room."""
    x = BOARD["x"]
    y0, y1 = BOARD["y"]
    z0, z1 = BOARD["z"]
    b.box("board", (x - 0.01, x + 0.01), (y0, y1), (z0, z1))
    for y in (y0 + 0.05, y1 - 0.05):
        b.box("steel", (x + 0.01, x + 0.04), (y - 0.015, y + 0.015), (0.04, z1 + 0.05), skip="b")
        b.box("steel", (x - 0.25, x + 0.25), (y - 0.02, y + 0.02), (0.02, 0.05))
    rng = random.Random(8)
    for i in range(10):
        cy = y0 + 0.14 + (i % 5) * 0.2 + rng.uniform(-0.02, 0.02)
        cz = z1 - 0.16 - (i // 5) * 0.34 + rng.uniform(-0.04, 0.04)
        mat = ["card_clay", "card_lilac", "card_ivory"][i % 3]
        b.box(mat, (x - 0.015, x - 0.01), (cy - 0.075, cy + 0.075), (cz - 0.05, cz + 0.05), skip="e")


def build_record_wall(b: kit.Builder) -> None:
    """A linen-covered panel in a thin walnut edge on the south wall: the
    game hangs a frame per case on it."""
    ox, oy, oz = RECORD["origin"]
    w, h = RECORD["width"], RECORD["height"]
    m = 0.1
    b.box("walnut", (ox - w / 2 - m, ox + w / 2 + m), (Y0, Y0 + 0.03), (oz - m, oz + h + m), skip="n")
    b.box("linen", (ox - w / 2 - m + 0.015, ox + w / 2 + m - 0.015), (Y0 + 0.03, Y0 + 0.035), (oz - m + 0.015, oz + h + m - 0.015), skip="n")


def build_chambers_dressing(b: kit.Builder) -> None:
    """Chambers: the bookcase of bound judgments in the record wall's place
    (the game shelves a volume for each judgment), and the judge's gown on
    a valet stand where the case board stood."""
    global judgment_slots
    at = JUDGMENTS_AT
    if APPEAL:
        # the Court of Appeal's limestone on the south wall too, behind the
        # judgments (the case stands on it)
        b.box("accent", (X0, SIDELIGHT_X[0] - 0.025), (Y0, Y0 + 0.012), (0, H), skip="nbt")
        at = (at[0], at[1] + 0.012, at[2])
    m = chambers.wall_frame(at, (0.0, 1.0))
    judgment_slots = chambers.judgments_case(b, m, JUDGMENTS_LEN, "walnut", top=2.0, seed=11)
    # the stand's front (local +y) turned to face west, into the room
    chambers.robe_stand(b, Matrix.Translation((*ROBE_AT, 0.0)) @ Matrix.Rotation(math.radians(90), 4, "Z"))


def build_crown_dressing(b: kit.Builder) -> None:
    """The Senior Crown's office: the arms of Northmark over the sofa, and a
    brass name plate beside the door."""
    place = (
        Matrix.Translation((X0 + 0.04, sum(SOFA_Y) / 2, 1.75))
        # local x along the wall (+y: left to right as seen from the room),
        # local y up, the extrusion toward the room (+x). A proper rotation:
        # with -y here the arms were mirrored and turned inside out, and
        # drew black in the game.
        @ Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
        @ Matrix.Scale(0.5, 4)
    )
    b.prism("bronze", shield_outline(), 0.04, place)
    b.prism("silver", wave_band(-0.12, 0.06, 0.035), 0.05, place)
    b.prism("silver", star(0.2, 0.08), 0.05, place @ Matrix.Translation((0, 0.28, 0)))
    b.box("brass", (DOOR_X[1] + 0.06, DOOR_X[1] + 0.32), (Y0 - WALL - 0.012, Y0 - WALL), (1.45, 1.55))


LIGHTS = [(x, y) for x in (-1.9, 0.0, 1.9) for y in (-1.3, 1.0)]
FLOOR_LIGHTS = [(x, -4.4) for x in (-2.6, 0.0, 2.6)]
PLANT = "potted_plant_01"  # Poly Haven, CC0: a tall leafy plant, 1.35 m
VIEW_EYE = (0.0, 0.0, 1.4)
VIEW_R = 60.0


def view_screen() -> bpy.types.Object:
    """The panorama (skyline.py) on a big curved screen round the room,
    mapped so every direction from the middle of the room shows what the
    panorama camera saw that way."""
    me = bpy.data.meshes.new(f"{NAME}_view")
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("uv0")
    a0 = skyline.CENTRE - skyline.SPAN / 2
    cols = 81
    lats = [skyline.LAT[0] + (skyline.LAT[1] - skyline.LAT[0]) * k / 16 for k in range(17)]
    grid = []
    for i in range(cols):
        a = math.radians(a0 + skyline.SPAN * i / (cols - 1))
        row = []
        for lat in lats:
            z = VIEW_EYE[2] + VIEW_R * math.tan(math.radians(lat))
            row.append(bm.verts.new((VIEW_EYE[0] + VIEW_R * math.cos(a), VIEW_EYE[1] + VIEW_R * math.sin(a), z)))
        grid.append(row)
    for i in range(cols - 1):
        for k in range(len(lats) - 1):
            # wound to face the middle
            f = bm.faces.new((grid[i][k], grid[i][k + 1], grid[i + 1][k + 1], grid[i + 1][k]))
            for loop, (ii, kk) in zip(f.loops, ((i, k), (i, k + 1), (i + 1, k + 1), (i + 1, k))):
                # the panorama's left edge is its largest azimuth
                loop[uv].uv = (1.0 - ii / (cols - 1), kk / (len(lats) - 1))
    bm.to_mesh(me)
    bm.free()
    me.materials.append(kit.make_material("view", {"image": str(skyline.VIEW_IMAGE), "kind": "unlit", "roughness": 1.0}))
    ob = bpy.data.objects.new(f"{NAME}_view", me)
    bpy.context.scene.collection.objects.link(ob)
    ob.visible_shadow = False
    return ob


def build_extras() -> bpy.types.Object:
    b = kit.Builder(EXTRA_MATERIALS)
    # the two glass walls, in panes between the mullions
    for x0, x1 in zip(NORTH_MULLIONS, NORTH_MULLIONS[1:]):
        b.box("glass", (x0 + 0.03, x1 - 0.03), (Y1 - 0.02, Y1 - 0.01), (SILL + 0.04, GLASS_TOP - 0.04), skip="")
    for y0, y1 in zip(EAST_MULLIONS, EAST_MULLIONS[1:]):
        b.box("glass", (X1 - 0.02, X1 - 0.01), (y0 + 0.03, y1 - 0.03), (SILL + 0.04, GLASS_TOP - 0.04), skip="")
    # the sidelight by the door
    b.box("glass", (SIDELIGHT_X[0] + 0.025, SIDELIGHT_X[1] - 0.025), (Y0 - WALL / 2 - 0.005, Y0 - WALL / 2 + 0.005), (0, 2.33), skip="")
    for x, y in LIGHTS + FLOOR_LIGHTS:
        b.box("fixture", (x - 0.29, x + 0.29), (y - 0.29, y + 0.29), (H - 0.012, H - 0.005), skip="t")
    # the junior's monitor, on
    b.box("glow", (0.97, 1.43), (-3.965, -3.96), (DESK_TOP + 0.12, DESK_TOP + 0.4), skip="")
    ob = b.finish(f"{NAME}_extras")
    ob.visible_shadow = False
    return ob


def add_lighting() -> None:
    scene = bpy.context.scene
    world = bpy.data.worlds.new("sky")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    # a clear winter sky, high and pale; the sun is low in the south-west,
    # behind the building, so only skylight comes through the glass
    bg.inputs["Color"].default_value = (*kit.hex_to_linear("#b4c3d8"), 1)
    bg.inputs["Strength"].default_value = 1.5
    scene.world = world
    # the snow far below throws light up onto the ceiling near the glass
    for i, (loc, rot, size) in enumerate((
        ((0.0, Y1 + 1.5, -0.4), (math.radians(-60), 0, 0), (8.0, 2.0)),
        ((X1 + 1.5, 0.0, -0.4), (0, math.radians(60), 0), (2.0, 8.0)),
    )):
        data = bpy.data.lights.new(f"snow{i}", "AREA")
        data.shape = "RECTANGLE"
        data.size, data.size_y = size
        data.energy = 220
        data.color = (0.92, 0.95, 1.0)
        lo = bpy.data.objects.new(f"snow{i}", data)
        lo.location = loc
        lo.rotation_euler = rot
        lo.visible_camera = False
        scene.collection.objects.link(lo)
    for i, (x, y) in enumerate(LIGHTS + FLOOR_LIGHTS):
        data = bpy.data.lights.new(f"panel{i}", "AREA")
        data.shape = "SQUARE"
        data.size = 0.58
        data.energy = 32
        data.color = (1.0, 0.95, 0.88)
        lo = bpy.data.objects.new(f"panel{i}", data)
        lo.location = (x, y, H - 0.02)
        lo.visible_camera = False
        scene.collection.objects.link(lo)
    lamp = bpy.data.lights.new("lamp", "SPOT")
    lamp.energy = 25
    lamp.spot_size = math.radians(80)
    lamp.color = (1.0, 0.86, 0.66)
    lo = bpy.data.objects.new("lamp", lamp)
    lo.location = (DESK_X[0] + 0.14, DESK_Y[1] - 0.36, DESK_TOP + 0.36)
    scene.collection.objects.link(lo)


def build_props() -> list[bpy.types.Object]:
    """The desk things (desk.py) moved to this desk, and a tall plant by the
    north glass at the end of the credenza."""
    objs = kit.import_model(kit.polyhaven_model(PLANT))
    verts = sum(len(o.data.vertices) for o in objs if o.type == "MESH")
    if verts > 12000:
        decimate([o for o in objs if o.type == "MESH"], 12000 / verts)
    m = Matrix.Translation((1.75, Y1 - 0.45, 0.0))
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
        # The Senior Crown's room shares the defence room's props.
        "files": {"glb": f"{NAME}.glb", "props": "office3_props.glb", "lightmap": f"{NAME}_lightmap.png"},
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
        "objects": [{**o, "at": kit.to_three(o["at"])} for o in OBJECTS if not (CHAMBERS and o["name"] in ("board", "record"))],
        **(
            {"judgments": chambers.manifest_judgments(judgment_slots, (0.0, 1.0))}
            if CHAMBERS
            # the record wall faces north (Blender +y, three's -z)
            else {"record": {"origin": kit.to_three((ox, oy + 0.01, oz)), "normal": [0, 0, -1], "width": RECORD["width"], "height": RECORD["height"]}}
        ),
        # The bookcase faces east (+x), so the models (which face -y) turn
        # by 90 degrees.
        "mementos": {"file": "mementos_props.glb", "slots": [{"at": kit.to_three(p), "turn": 90} for p in MEMENTO_SLOTS]},
    }
    (OUT_GAME / f"{NAME}.json").write_text(json.dumps(manifest, indent=2) + "\n")


def main() -> None:
    global NAME, CROWN, CHAMBERS, APPEAL
    args = parse_args()
    if args.crown or (args.chambers and not args.appeal):
        CROWN = True
        NAME = "office3c"
        MATERIALS.update(CROWN_MATERIALS)
    if args.chambers:
        CHAMBERS = True
        NAME = "chambers3" if args.appeal else "chambers2"
        # the chambers dressing's own materials, plus the Crown's red tape
        # and brass for the files and the name plate
        MATERIALS.update(chambers.MATERIALS)
        if args.appeal:
            APPEAL = True
            MATERIALS.update(APPEAL_MATERIALS)
        # chambers' own view of the room, from by the meeting table: the
        # arms over the sofa, the judgments by the door
        CAMERAS.append(_cam("room", ROOM_CAM[0], ROOM_CAM[1], 62, (1280, 720)))
        for c in CAMERAS:
            # the record shot looks at the judgments' shelves, a little lower;
            # the board shot at the gown
            if c["name"] == "record":
                c["target"] = (JUDGMENTS_AT[0], Y0, 1.25)
                c["position"] = (JUDGMENTS_AT[0], 0.6, 1.6)
            if c["name"] == "board":
                c["target"] = (ROBE_AT[0], ROBE_AT[1], 1.2)
    if args.manifest_only:
        old = json.loads((OUT_GAME / f"{NAME}.json").read_text())
        write_manifest(old["quality"], old["baked"], QUALITY[old["quality"]], old["lightmapScale"])
        kit.log("manifest written")
        return
    q = QUALITY[args.quality]
    OUT_GAME.mkdir(parents=True, exist_ok=True)
    OUT_PREVIEW.mkdir(parents=True, exist_ok=True)
    skyline.make_view()  # renders the city once, then clears the scene
    kit.reset()

    b = kit.Builder(MATERIALS)
    build_shell(b)
    build_glass_frame(b)
    build_open_floor(b)
    build_desk(b)
    build_furniture(b)
    build_bookcase(b)
    if CHAMBERS:
        build_chambers_dressing(b)
    else:
        build_board(b)
        build_record_wall(b)
    if CROWN or CHAMBERS:
        build_crown_dressing(b)
    room = b.finish(NAME)
    extras = build_extras()
    view = view_screen()
    props = build_props()
    add_lighting()
    kit.configure_cycles(q["samples"])
    kit.lightmap_unwrap(room, q["size"], q["margin"])
    tris = sum(len(p.vertices) - 2 for p in room.data.polygons)
    kit.log(f"room: {tris} triangles")

    scale = 1.0
    if not args.no_bake:
        # the view screen would shut out the sky: hidden while baking
        scale = kit.bake_lightmap(room, [extras, view], q["size"], q["margin"], OUT_GAME, NAME)
    room.data.uv_layers.active = room.data.uv_layers["uv0"]
    kit.export_glb(OUT_GAME / f"{NAME}.glb", [room, extras, view])
    if not CROWN and not CHAMBERS:
        kit.export_glb(OUT_GAME / f"{NAME}_props.glb", props, normals=True)
    write_manifest(args.quality, not args.no_bake, q, scale)

    if not args.no_previews:
        fx = bpy.data.materials["fixture"].node_tree.nodes["Principled BSDF"]
        fx.inputs["Emission Color"].default_value = (1, 0.97, 0.92, 1)
        fx.inputs["Emission Strength"].default_value = 5
        gl = bpy.data.materials["glow"].node_tree.nodes["Principled BSDF"]
        gl.inputs["Emission Color"].default_value = (0.91, 0.93, 0.95, 1)
        gl.inputs["Emission Strength"].default_value = 1.5
        # the view shows as it will in the game: as is, unlit
        vm = bpy.data.materials["view"].node_tree
        bsdf = vm.nodes["Principled BSDF"]
        tex = next(n for n in vm.nodes if n.type == "TEX_IMAGE")
        vm.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = 1.0
        bsdf.inputs["Base Color"].default_value = (0, 0, 0, 1)
        cams = CAMERAS
        if args.only:
            keep = args.only.split(",")
            cams = [c for c in CAMERAS if c["name"] in keep]
        kit.render_previews(cams, q["preview_samples"], OUT_PREVIEW, NAME)
    kit.log("done")


if __name__ == "__main__":
    main()
