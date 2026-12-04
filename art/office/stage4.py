"""The stage 4 office: the player's own firm, the top floor of a Carrow tower
(docs/HANDOFF.md section 6: "own firm's top-floor suite; reception with the
firm name, panoramic view, boardroom, staff at desks"). Both paths end here,
so there is one room, "office4", and no Crown dressing.

The player's corner office has floor-to-ceiling glass on two sides with
Carrow below (the stage 3 panorama, skyline.py), the desk with its back to
the north glass, the case board by the east glass, a sofa, the bookcase of
mementos and the record wall facing the desk. Through a glass wall to the
west is the boardroom, its long table under the same north glass. Through
the door and the sidelight to the south is the firm: four staff desks in a
row facing the partner's office (Orla, Obi, Zofia and Lucien, see
docs/bible/STAGE4.md), and at the far end the reception desk in front of a
limestone wall where the game writes the firm's name (`sign` in the
manifest; the name is the player's, so it's drawn live, not baked).

    python3 art/office/stage4.py [--quality preview|full] [--no-bake] [--no-previews] [--only cams] [--manifest-only]

Writes (then run `node tools/pack.mjs office4`):
    art/out/tmp/raw/court/office4.glb, office4_props.glb, office4_lightmap.png, office4.json
    art/out/office/office4-<camera>.jpg   previews for review (committed)

Layout (Blender metres, z up): the outside glass is north (+y) the whole
width of the floor, and east (+x). The player's office is the north-east
corner; the boardroom is west of it; the open floor and reception are south.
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
import skyline  # noqa: E402  (the city and river outside)
import stage1  # noqa: E402  (banker's boxes, open-plan desks)
import stage3  # noqa: E402  (the panorama screen)
from provincial import decimate  # noqa: E402
from stage2 import office_chair, slab, turned, visitor_chair  # noqa: E402

OUT_GAME = kit.ART / "out" / "tmp" / "raw" / "court"
OUT_PREVIEW = kit.ART / "out" / "office"
NAME = "office4"

QUALITY = stage1.QUALITY

MATERIALS: dict[str, dict] = {
    "carpet": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#313035", "even": True, "roughness": 0.95},
    "carpet_floor": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#424045", "even": True, "roughness": 0.95},
    "carpet_board": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#2a282f", "even": True, "roughness": 0.95},
    "stone_floor": {"texture": "marble_01", "tile": 1.6, "tint": "#d9d4cb", "roughness": 0.35},
    "limestone": {"texture": "marble_01", "tile": 2.4, "tint": "#efe8dc", "roughness": 0.6},
    "wall": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#ece9e2", "roughness": 0.9},
    "accent": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#c9c6cf", "roughness": 0.9},
    "ceiling": {"color": "#eeece6", "roughness": 0.95},
    "walnut": {"texture": "ash_veneer", "tile": 1.2, "tint": "#7f5c42", "roughness": 0.4},
    "walnut_dark": {"texture": "ash_veneer", "tile": 1.2, "tint": "#5a3f2d", "roughness": 0.4},
    "oak": {"texture": "oak_veneer_01", "tile": 1.4, "tint": "#efe2cf", "roughness": 0.45},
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
    "lounge": {"color": "#6b5a4a", "roughness": 0.9},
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
    "bronze": {"color": "#8a6a43", "roughness": 0.4},
    "panel_dark": {"color": "#26262b", "roughness": 0.3},
}
EXTRA_MATERIALS: dict[str, dict] = {
    "glass": {"color": "#dfe9f2", "kind": "glass", "roughness": 0.05},
    "fixture": {"color": "#fffaf0", "kind": "unlit"},
    "glow": {"color": "#e8ecf2", "kind": "unlit"},
    "cove": {"color": "#fff1dc", "kind": "unlit"},
}

H = 3.2
WALL = 0.15
GLASS_TOP = 3.06
SILL = 0.1
DESK_TOP = 0.74

# The player's office (the north-east corner)
X0, X1 = -3.6, 3.6
Y0, Y1 = -3.0, 3.0
# The whole floor: the boardroom west of the office, the open floor and
# reception south of both
FX0 = -9.2
FY0 = -9.8
# The boardroom, behind the office's west wall; its glass front (south) has a door
BX = (FX0, X0 - WALL)
BY = (-1.2, Y1)
BOARD_DOOR_X = (-4.95, -4.05)
# The office's west wall: glass into the boardroom north of WEST_GLASS_Y,
# solid (the bookcase) south of it
WEST_GLASS_Y = 0.0
# Mullions on the outside glass
NORTH_MULLIONS = [FX0 + 0.05, -7.4, -5.6, X0 - WALL / 2, -1.8, 0.0, 1.8, X1]
EAST_MULLIONS = [Y0 + 0.05, -1.0, 1.0, Y1]
EAST_FLOOR_MULLIONS = [FY0 + 0.05, -7.6, -5.4, Y0 - WALL]
WEST_INNER_MULLIONS = [WEST_GLASS_Y, 1.5, Y1 - 0.05]
BOARD_FRONT_MULLIONS = [FX0 + 0.05, -7.4, -5.6, BOARD_DOOR_X[0], BOARD_DOOR_X[1], X0 - WALL]
# The office's south wall: the record wall, a glass sidelight, the door
SIDELIGHT_X = (0.9, 2.05)
DOOR_X = (2.2, 3.2)
DOOR_TOP = 2.4

DESK_X = (-1.05, 1.05)
DESK_Y = (1.3, 2.2)
DESK_CENTRE = ((DESK_X[0] + DESK_X[1]) / 2, (DESK_Y[0] + DESK_Y[1]) / 2)
# desk.py lays the things out for stage 1's desk, centre (-0.2, 0.375),
# player at -y; here the player sits at +y facing south (as in stage 3).
DESK_M = (
    Matrix.Translation((DESK_CENTRE[0], DESK_CENTRE[1], 0.0))
    @ Matrix.Rotation(math.pi, 4, "Z")
    @ Matrix.Translation((0.2, -0.375, 0.0))
)


def on_desk(p: tuple[float, float, float]) -> tuple[float, float, float]:
    """A point given in stage 1's desk layout, moved to this desk."""
    v = DESK_M @ Vector(p)
    return (round(v.x, 4), round(v.y, 4), round(v.z, 4))


# The case board on a stand by the east glass, facing the room
BOARD = {"x": 3.0, "y": (-0.15, 1.05), "z": (0.95, 1.9)}
# The sofa in the south-east corner, facing west, a low table in front
SOFA_X = 2.55
SOFA_Y = (-2.65, -0.95)
# The bookcase on the west wall, south of the glass, facing east: law
# reports on the two bottom shelves, five tiers of mementos above (six places
# each), filled from the top tier down, left to right as you face it.
CASE_Y = (-2.75, -0.15)
CASE_DEPTH = 0.38
CASE_SHELVES = (0.05, 0.42, 0.79, 1.14, 1.49, 1.84, 2.19)
CASE_TOP = 2.55
MEMENTO_TIERS = (2.19, 1.84, 1.49, 1.14, 0.79)
MEMENTO_SLOTS = [
    (X0 + CASE_DEPTH / 2 - 0.02, CASE_Y[0] + 0.24 + i * 0.42, z + 0.025)
    for z in MEMENTO_TIERS
    for i in range(6)
]
# The record wall on the south wall, facing the desk
RECORD = {"origin": (-1.45, Y0 + 0.035, 0.95), "width": 3.2, "height": 1.4}

# The boardroom table, along x
TABLE_X = (-8.0, -4.8)
TABLE_Y = (0.35, 1.65)

# The staff: four desks in a row facing the office (+y), each person south
# of their desk, named by their ids in cases/career/firm.json: Orla Ishikawa,
# Obi Abara, Zofia Brandao, Lucien Halasz.
STAFF_ROW_Y = (-5.05, -4.35)
STAFF = [("ishikawa", -1.55), ("abara", -3.3), ("brandao", -5.05), ("halasz", -6.8)]
STAFF_W = 1.45
STAFF_SEAT_Y = STAFF_ROW_Y[0] - 0.45

# Reception: the desk, and the limestone wall behind it with the firm's name
RECEPTION_WALL_Y = FY0 + 0.25
RECEPTION_X = (-2.9, 2.1)
SIGN = {"centre": ((RECEPTION_X[0] + RECEPTION_X[1]) / 2, RECEPTION_WALL_Y + 0.012, 2.05), "width": 3.8, "height": 0.8}
RECEPTION_DESK_Y = (-8.45, -7.8)
RECEPTION_DESK_X = (-1.7, 0.9)
# The lift lobby doors, in the south wall west of the reception wall
LOBBY_DOOR_X = (-5.6, -4.0)


def _cam(name, position, target, fov, preview=(900, 1000)):
    return {"name": name, "position": position, "target": target, "fov": fov, "preview": preview}


CAMERAS = [
    _cam("wide", (-2.9, -2.45, 1.75), (1.8, 2.2, 1.0), 64, (1280, 720)),
    # the desk shots, from stage 1's, moved to this desk
    _cam("desk", on_desk((-0.4, -0.5, 1.42)), on_desk((-0.42, 0.33, 0.74)), 46),
    _cam("laptop", on_desk((0.15, -0.32, 1.17)), on_desk((0.15, 0.38, 0.86)), 40),
    _cam("phone", on_desk((-0.62, 0.0, 1.08)), on_desk((-0.86, 0.53, 0.76)), 36),
    _cam("board", (1.05, -0.5, 1.5), (BOARD["x"], sum(BOARD["y"]) / 2, 1.4), 50),
    _cam("record", (-1.45, 0.75, 1.6), (-1.45, Y0, 1.6), 62),
    _cam("shelf", (0.7, -0.6, 1.6), (X0, -1.35, 1.45), 56),
    _cam("window", (0.9, 0.6, 1.6), (12.0, 14.0, -2.5), 64),
    _cam("door", (0.6, -0.2, 1.6), (2.4, Y0 - 3.0, 1.0), 56),
    # the rest of the firm
    _cam("boardroom", (-4.15, -0.75, 1.7), (-8.0, 1.5, 0.9), 60, (1280, 720)),
    _cam("staff", (0.9, -3.45, 1.8), (-4.0, -5.7, 0.95), 58, (1280, 720)),
    _cam("reception", (-0.4, -5.6, 1.6), (SIGN["centre"][0], RECEPTION_WALL_Y, 1.55), 54, (1280, 720)),
]

OBJECTS = [
    {"name": "casefile", "label": "Case file", "at": on_desk((-0.45, 0.32, DESK_TOP + 0.03)), "radius": 0.22, "camera": "desk", "action": "case"},
    {"name": "laptop", "label": "Laptop", "at": on_desk((0.15, 0.4, DESK_TOP + 0.12)), "radius": 0.25, "camera": "laptop", "action": "records"},
    {"name": "phone", "label": "Phone", "at": on_desk((-0.85, 0.5, DESK_TOP + 0.05)), "radius": 0.15, "camera": "phone", "action": "phone"},
    {"name": "board", "label": "Case board", "at": (BOARD["x"], sum(BOARD["y"]) / 2, 1.42), "radius": 0.6, "camera": "board", "action": "board"},
    {"name": "record", "label": "Record wall", "at": (RECORD["origin"][0], Y0, 1.65), "radius": 1.3, "camera": "record", "action": "record"},
    {"name": "shelf", "label": "Bookcase", "at": (X0 + 0.2, sum(CASE_Y) / 2, 1.45), "radius": 1.1, "camera": "shelf", "action": "shelf"},
    {"name": "door", "label": "Door", "at": (sum(DOOR_X) / 2, Y0, 1.1), "radius": 0.6, "camera": "door", "action": "court"},
]

# Where the staff sit, for the 3D people (seated at their desks, facing the
# partner's office; `face` is a point they look at).
MARKS = {name: {"feet": (x, STAFF_SEAT_Y, 0.0), "face": (x * 0.6 + 1.2, Y0, 1.3), "seated": True} for name, x in STAFF}


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--quality", choices=list(QUALITY), default="preview")
    p.add_argument("--no-bake", action="store_true")
    p.add_argument("--no-previews", action="store_true")
    p.add_argument("--only", help="render just these previews, comma separated")
    p.add_argument("--manifest-only", action="store_true", help="rewrite cameras and objects, keep the last bake")
    return p.parse_args(argv)


# ---------------------------------------------------------------------------
# The shell


def build_shell(b: kit.Builder) -> None:
    # floors: carpet in the office and the boardroom, a paler carpet on the
    # open floor, stone in front of reception
    b.box("carpet", (X0, X1), (Y0, Y1), (-0.1, 0), skip="b")
    b.box("carpet_board", BX, BY, (-0.1, 0), skip="b")
    b.box("carpet_floor", (FX0, X1), (-7.0, Y0 - WALL), (-0.1, 0), skip="b")
    b.box("carpet_floor", (FX0, X0 - WALL), (Y0 - WALL, BY[0] - WALL), (-0.1, 0), skip="b")
    b.box("stone_floor", (FX0, X1), (FY0, -7.0), (-0.1, 0), skip="b")
    # one ceiling over the lot
    b.box("ceiling", (FX0, X1), (FY0, Y1), (H, H + 0.1), skip="t")
    # a slim bulkhead over the outside glass (the blinds' pocket)
    b.box("wall", (FX0, X1), (Y1 - 0.12, Y1), (GLASS_TOP, H), skip="t")
    b.box("wall", (X1 - 0.12, X1), (FY0, Y1 - 0.12), (GLASS_TOP, H), skip="t")
    # the low sill along the outside glass (the heating runs in it)
    b.box("laminate", (FX0, X1 - 0.12), (Y1 - 0.12, Y1), (0, SILL), skip="b")
    b.box("laminate", (X1 - 0.12, X1), (FY0, Y1), (0, SILL), skip="b")
    # the solid west wall of the whole floor and the south wall
    b.box("accent", (FX0 - WALL, FX0), (FY0, Y1), (0, H), skip="wbt")
    # (the letters in `skip` are the faces left out: n is -y, the outside here)
    b.box("wall", (FX0, LOBBY_DOOR_X[0]), (FY0 - WALL, FY0), (0, H), skip="nbt")
    b.box("wall", (LOBBY_DOOR_X[1], X1), (FY0 - WALL, FY0), (0, H), skip="nbt")
    b.box("wall", LOBBY_DOOR_X, (FY0 - WALL, FY0), (2.5, H), skip="nbt")

    # the office's west wall: solid to the south (the bookcase), glass to the north
    wx = (X0 - WALL, X0)
    b.box("accent", wx, (Y0 - WALL, WEST_GLASS_Y), (0, H), skip="bt")
    b.box("wall", wx, (WEST_GLASS_Y, Y1 - 0.12), (GLASS_TOP, H), skip="bt")
    # the office's south wall, with its door and sidelight
    sy = (Y0 - WALL, Y0)
    b.box("wall", (X0 - WALL, SIDELIGHT_X[0]), sy, (0, H), skip="bt")
    b.box("wall", (SIDELIGHT_X[1], DOOR_X[0]), sy, (0, H), skip="bt")
    b.box("wall", (DOOR_X[1], X1 - 0.12), sy, (0, H), skip="bt")
    b.box("wall", (SIDELIGHT_X[0], DOOR_X[1]), sy, (DOOR_TOP, H), skip="bt")
    # the office door: a walnut leaf, a steel pull, a steel frame
    b.box("walnut", DOOR_X, (Y0 - WALL / 2 - 0.02, Y0 - WALL / 2 + 0.02), (0, DOOR_TOP - 0.02))
    px = DOOR_X[0] + 0.12
    for side in (-1, 1):
        y = Y0 - WALL / 2 + side * 0.05
        b.box("steel", (px - 0.012, px + 0.012), (y - 0.012, y + 0.012), (0.8, 1.45))
    for x in (*SIDELIGHT_X, *DOOR_X):
        b.box("mullion", (x - 0.025, x + 0.025), (Y0 - WALL, Y0 + 0.01), (0, DOOR_TOP))
    b.box("mullion", (SIDELIGHT_X[0], DOOR_X[1]), (Y0 - WALL, Y0 + 0.01), (DOOR_TOP - 0.02, DOOR_TOP + 0.02))
    # skirting in the office
    b.box("walnut_dark", (X0, X0 + 0.012), (Y0, WEST_GLASS_Y), (0, 0.08), skip="b")
    b.box("walnut_dark", (X0, SIDELIGHT_X[0]), (Y0, Y0 + 0.012), (0, 0.08), skip="b")

    # the boardroom's glass front (south), with its door; a bulkhead over it
    fy = (BY[0] - WALL, BY[0])
    b.box("wall", (FX0, X0 - WALL), fy, (GLASS_TOP, H), skip="bt")
    for x in BOARD_FRONT_MULLIONS:
        b.box("mullion", (x - 0.025, x + 0.025), fy, (0, GLASS_TOP))
    b.box("mullion", (FX0, X0 - WALL), fy, (GLASS_TOP - 0.03, GLASS_TOP))
    b.box("mullion", (FX0, BOARD_DOOR_X[0]), fy, (0, 0.06), skip="b")
    b.box("mullion", (BOARD_DOOR_X[1], X0 - WALL), fy, (0, 0.06), skip="b")
    # its door is glass too (an extra), with a long steel pull
    b.box("steel", (BOARD_DOOR_X[1] - 0.12, BOARD_DOOR_X[1] - 0.1), (BY[0] - WALL - 0.04, BY[0] - WALL - 0.02), (0.6, 1.7))

    # the glass wall between the office and the boardroom: mullions
    for y in WEST_INNER_MULLIONS:
        b.box("mullion", wx, (y - 0.025, y + 0.025), (0, GLASS_TOP))
    b.box("mullion", wx, (WEST_GLASS_Y, Y1 - 0.12), (GLASS_TOP - 0.03, GLASS_TOP))
    b.box("mullion", wx, (WEST_GLASS_Y, Y1 - 0.12), (0, 0.06), skip="b")


def build_glass_frame(b: kit.Builder) -> None:
    """The dark steel frame of the outside glass (the glass is an extra)."""
    for x in NORTH_MULLIONS:
        b.box("mullion", (x - 0.03, x + 0.03), (Y1 - 0.05, Y1 + 0.02), (SILL, GLASS_TOP))
    for y in EAST_MULLIONS + EAST_FLOOR_MULLIONS:
        b.box("mullion", (X1 - 0.05, X1 + 0.02), (y - 0.03, y + 0.03), (SILL, GLASS_TOP))
    b.box("mullion", (FX0, X1), (Y1 - 0.05, Y1 + 0.02), (SILL, SILL + 0.04))
    b.box("mullion", (X1 - 0.05, X1 + 0.02), (FY0, Y1), (SILL, SILL + 0.04))
    b.box("mullion", (FX0, X1), (Y1 - 0.05, Y1 + 0.02), (GLASS_TOP - 0.04, GLASS_TOP))
    b.box("mullion", (X1 - 0.05, X1 + 0.02), (FY0, Y1), (GLASS_TOP - 0.04, GLASS_TOP))
    b.box("mullion", (X1 - 0.09, X1 + 0.02), (Y1 - 0.09, Y1 + 0.02), (0, H))
    # where the office's south wall meets the east glass
    b.box("mullion", (X1 - 0.12, X1 + 0.02), (Y0 - WALL, Y0), (0, H))


# ---------------------------------------------------------------------------
# The player's office


def build_desk(b: kit.Builder) -> None:
    """The founder's desk: a long walnut top on two slab legs, a modesty
    panel, and a long credenza behind it under the north glass."""
    x0, x1 = DESK_X
    y0, y1 = DESK_Y
    b.box("walnut", (x0, x1), (y0, y1), (DESK_TOP - 0.05, DESK_TOP))
    for x in (x0 + 0.03, x1 - 0.09):
        b.box("walnut_dark", (x, x + 0.06), (y0 + 0.03, y1 - 0.03), (0, DESK_TOP - 0.05), skip="b")
    b.box("walnut_dark", (x0 + 0.09, x1 - 0.09), (y0 + 0.12, y0 + 0.15), (0.25, DESK_TOP - 0.05))
    b.box("leather", (DESK_CENTRE[0] - 0.42, DESK_CENTRE[0] + 0.3), (y0 + 0.14, y1 - 0.12), (DESK_TOP, DESK_TOP + 0.004), skip="b")
    cy0, cy1 = Y1 - 0.62, Y1 - 0.14
    b.box("walnut", (-2.4, 1.4), (cy0, cy1), (0.0, 0.66), skip="b")
    for k in range(4):
        xa = -2.4 + k * 0.95
        b.box("steel", (xa + 0.4, xa + 0.55), (cy0 - 0.015, cy0), (0.55, 0.565))
    stage1.banker_box(b, -1.8, (cy0 + cy1) / 2, 0.66, 90)
    # a stone sculpture and a framed photo on the credenza
    b.cylinder("stone", (0.75, (cy0 + cy1) / 2, 0.66), 0.09, 0.03, 20)
    b.prism("stone", [(-0.05, 0.0), (0.05, 0.0), (0.03, 0.34), (-0.02, 0.3)], 0.06, turned(0.75, (cy0 + cy1) / 2, 0.69, 20) @ Matrix.Rotation(math.radians(90), 4, "X"))
    # a desk lamp at the player's right
    lx, ly = x0 + 0.14, y1 - 0.16
    b.cylinder("steel", (lx, ly, DESK_TOP), 0.07, 0.015, 16)
    b.box("steel", (lx - 0.008, lx + 0.008), (ly - 0.008, ly + 0.008), (DESK_TOP + 0.015, DESK_TOP + 0.42), skip="b")
    b.box("steel", (lx - 0.01, lx + 0.01), (ly - 0.2, ly + 0.01), (DESK_TOP + 0.41, DESK_TOP + 0.43))
    b.box("black", (lx - 0.06, lx + 0.06), (ly - 0.26, ly - 0.14), (DESK_TOP + 0.37, DESK_TOP + 0.41), skip="b")


def sofa_facing_west(b: kit.Builder, x: float, y0: float, y1: float) -> None:
    """A low modern sofa, its back to the east glass, facing west."""
    depth = 0.86
    xb = x + depth  # the back
    b.box("sofa", (x, xb), (y0, y1), (0.08, 0.42))
    b.box("sofa", (xb - 0.2, xb), (y0, y1), (0.42, 0.78))
    for y in (y0, y1 - 0.18):
        b.box("sofa", (x, xb), (y, y + 0.18), (0.42, 0.6))
    mid = (y0 + y1) / 2
    for ya, yb in ((y0 + 0.19, mid - 0.01), (mid + 0.01, y1 - 0.19)):
        b.box("sofa", (x + 0.02, xb - 0.2), (ya, yb), (0.42, 0.52))
    for xa in (x + 0.05, xb - 0.1):
        for y in (y0 + 0.05, y1 - 0.1):
            b.box("black", (xa, xa + 0.05), (y, y + 0.05), (0, 0.08), skip="b")
    for yy in (y0 + 0.55, y1 - 0.55):
        slab(b, "cushion", 0.14, 0.42, 0.38, turned(xb - 0.3, yy, 0.5, 0) @ Matrix.Rotation(math.radians(14), 4, "Y"))


def build_furniture(b: kit.Builder) -> None:
    # a wool rug under the desk and the visitors' chairs, a lilac border
    b.box("rug_edge", (-1.5, 1.5), (-0.75, 2.4), (0.0, 0.008), skip="b")
    b.box("rug", (-1.42, 1.42), (-0.67, 2.32), (0.008, 0.01), skip="bnsew")
    office_chair(b, DESK_CENTRE[0], DESK_Y[1] + 0.4, 0)
    visitor_chair(b, -0.48, 0.45, 8)
    visitor_chair(b, 0.48, 0.45, -8)
    # the sofa, a low walnut table and an armchair in the south-east corner
    sofa_facing_west(b, SOFA_X, *SOFA_Y)
    tx = (SOFA_X - 0.85, SOFA_X - 0.25)
    ty = (SOFA_Y[0] + 0.4, SOFA_Y[1] - 0.4)
    b.box("walnut", tx, ty, (0.36, 0.4))
    for x in (tx[0] + 0.05, tx[1] - 0.09):
        for y in (ty[0] + 0.05, ty[1] - 0.09):
            b.box("walnut_dark", (x, x + 0.04), (y, y + 0.04), (0, 0.36), skip="b")
    b.box("spine_b", (tx[0] + 0.15, tx[0] + 0.4), (ty[0] + 0.3, ty[0] + 0.65), (0.4, 0.43))
    visitor_chair(b, SOFA_X - 1.55, sum(SOFA_Y) / 2 + 0.2, -100)
    # a print on the south wall by the door: the brand in horizon bands
    py = Y0 + 0.01
    px = (DOOR_X[1] + 0.08, X1 - 0.18)
    b.box("art_d", px, (py, py + 0.03), (1.05, 2.1), skip="n")
    for i, mat in enumerate(("art_a", "art_c", "art_b")):
        b.box(mat, (px[0] + 0.06, px[1] - 0.06), (py + 0.03, py + 0.035), (1.18 + i * 0.3, 1.4 + i * 0.3), skip="n")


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
    rng = random.Random(44)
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
    for z in MEMENTO_TIERS:
        y = y1 - 0.03
        for _ in range(rng.randint(3, 6)):
            w = rng.uniform(0.025, 0.045)
            b.box(rng.choice(["spine_a", "spine_c", "spine_d", "spine_e"]), (x0 + 0.04, x1 - 0.06), (y - w, y), (z, z + rng.uniform(0.2, 0.26)))
            y -= w + 0.002
        b.box("steel", (x0 + 0.06, x1 - 0.08), (y - 0.004, y), (z, z + 0.14))


def build_board(b: kit.Builder) -> None:
    """A glass case board on a steel stand by the east glass, facing the room."""
    x = BOARD["x"]
    y0, y1 = BOARD["y"]
    z0, z1 = BOARD["z"]
    b.box("board", (x - 0.01, x + 0.01), (y0, y1), (z0, z1))
    for y in (y0 + 0.05, y1 - 0.05):
        b.box("steel", (x + 0.01, x + 0.04), (y - 0.015, y + 0.015), (0.04, z1 + 0.05), skip="b")
        b.box("steel", (x - 0.25, x + 0.25), (y - 0.02, y + 0.02), (0.02, 0.05))
    rng = random.Random(9)
    for i in range(10):
        cy = y0 + 0.14 + (i % 5) * 0.22 + rng.uniform(-0.02, 0.02)
        cz = z1 - 0.16 - (i // 5) * 0.34 + rng.uniform(-0.04, 0.04)
        mat = ["card_clay", "card_lilac", "card_ivory"][i % 3]
        b.box(mat, (x - 0.015, x - 0.01), (cy - 0.075, cy + 0.075), (cz - 0.05, cz + 0.05), skip="e")


def build_record_wall(b: kit.Builder) -> None:
    """A linen-covered panel in a thin walnut edge on the south wall: the
    game hangs a frame per case on it."""
    ox, _oy, oz = RECORD["origin"]
    w, h = RECORD["width"], RECORD["height"]
    m = 0.1
    b.box("walnut", (ox - w / 2 - m, ox + w / 2 + m), (Y0, Y0 + 0.03), (oz - m, oz + h + m), skip="n")
    b.box("linen", (ox - w / 2 - m + 0.015, ox + w / 2 + m - 0.015), (Y0 + 0.03, Y0 + 0.035), (oz - m + 0.015, oz + h + m - 0.015), skip="n")


# ---------------------------------------------------------------------------
# The boardroom


def build_boardroom(b: kit.Builder) -> None:
    """A long walnut table under the north glass, ten chairs, a screen on
    the west wall over a low credenza."""
    x0, x1 = TABLE_X
    y0, y1 = TABLE_Y
    b.box("walnut", (x0, x1), (y0, y1), (DESK_TOP - 0.05, DESK_TOP))
    for x in (x0 + 0.5, x1 - 0.56):
        b.box("walnut_dark", (x, x + 0.06), (y0 + 0.2, y1 - 0.2), (0, DESK_TOP - 0.05), skip="b")
    b.box("walnut_dark", (x0 + 0.56, x1 - 0.56), ((y0 + y1) / 2 - 0.02, (y0 + y1) / 2 + 0.02), (0.3, DESK_TOP - 0.05))
    # a bronze inlay down the middle, and the cable hatches
    b.box("bronze", (x0 + 0.3, x1 - 0.3), ((y0 + y1) / 2 - 0.012, (y0 + y1) / 2 + 0.012), (DESK_TOP, DESK_TOP + 0.002), skip="b")
    for k in range(4):
        xs = x0 + 0.5 + k * (x1 - x0 - 1.0) / 3
        cy = (y0 + y1) / 2
        # four chairs a side, one at each end
        office_chair(b, xs, y1 + 0.42, 0)
        office_chair(b, xs, y0 - 0.42, 180)
        # a notepad at each place on the south side, binders on the north
        slab(b, "card_ivory", 0.21, 0.3, 0.006, turned(xs, y0 + 0.25, DESK_TOP, 4 - k * 3))
        if k % 2 == 0:
            slab(b, "spine_e", 0.3, 0.24, 0.05, turned(xs + 0.1, y1 - 0.24, DESK_TOP, -6))
        b.box("steel", (xs - 0.1, xs + 0.1), (cy - 0.05, cy + 0.05), (DESK_TOP, DESK_TOP + 0.003), skip="b")
    office_chair(b, x0 - 0.42, (y0 + y1) / 2, -90)
    office_chair(b, x1 + 0.42, (y0 + y1) / 2, 90)
    # the screen and the credenza on the west wall
    wx = FX0 + 0.01
    b.box("walnut", (FX0, FX0 + 0.48), (TABLE_Y[0] - 0.6, TABLE_Y[1] + 0.6), (0, 0.66), skip="bw")
    b.box("panel_dark", (wx, wx + 0.05), (TABLE_Y[0] - 0.35, TABLE_Y[1] + 0.35), (1.05, 2.25))
    # a jug of water and glasses on the credenza
    b.cylinder("stone", (FX0 + 0.25, TABLE_Y[1] + 0.2, 0.66), 0.06, 0.24, 16)
    for k in range(3):
        b.cylinder("steel", (FX0 + 0.22, TABLE_Y[1] - 0.05 - k * 0.12, 0.66), 0.035, 0.1, 12)


# ---------------------------------------------------------------------------
# The open floor and reception


def build_staff(b: kit.Builder) -> None:
    """Four workstations in a row facing the partner's office, each with a
    monitor, a chair, and something of its owner's."""
    y0, y1 = STAFF_ROW_Y
    for name, x in STAFF:
        xs = (x - STAFF_W / 2, x + STAFF_W / 2)
        stage1.desk(b, xs, (y0, y1))
        # a low walnut screen along the front edge (the office side)
        b.box("walnut", (xs[0] + 0.02, xs[1] - 0.02), (y1 - 0.03, y1), (DESK_TOP, DESK_TOP + 0.32))
        # the monitor faces the person (south of the desk)
        b.box("black", (x - 0.28, x + 0.28), (y1 - 0.2, y1 - 0.17), (DESK_TOP + 0.12, DESK_TOP + 0.45))
        b.box("steel", (x - 0.02, x + 0.02), (y1 - 0.17, y1 - 0.12), (DESK_TOP, DESK_TOP + 0.13))
        b.box("steel", (x - 0.12, x + 0.12), (y1 - 0.22, y1 - 0.08), (DESK_TOP, DESK_TOP + 0.01))
        b.box("black", (x - 0.22, x + 0.22), (y0 + 0.12, y0 + 0.28), (DESK_TOP, DESK_TOP + 0.015))
        office_chair(b, x, STAFF_SEAT_Y, 180)
        if name == "ishikawa":
            # the criminal associate: transcripts and a binder
            stage1.banker_box(b, x + 0.5, y0 + 0.3, DESK_TOP, -8)
            slab(b, "spine_b", 0.3, 0.24, 0.05, turned(x - 0.45, y0 + 0.3, DESK_TOP, 8))
        elif name == "abara":
            # corporate and injury: stacks of red-tabbed agreements
            for k in range(3):
                slab(b, "manila", 0.23, 0.31, 0.03, turned(x - 0.5, y0 + 0.32, DESK_TOP + k * 0.03, k * 4))
            b.cylinder("stone", (x + 0.55, y0 + 0.2, DESK_TOP), 0.04, 0.1, 12)
        elif name == "brandao":
            # the investigator: a camera bag and a city map
            slab(b, "leather", 0.36, 0.2, 0.22, turned(x + 0.45, y0 + 0.3, DESK_TOP, 15))
            slab(b, "card_ivory", 0.6, 0.42, 0.003, turned(x - 0.35, y0 + 0.32, DESK_TOP, -5))
        else:
            # the paralegal: binders, tabbed and squared away
            for k in range(4):
                b.box(["spine_a", "spine_c", "spine_e", "spine_d"][k], (x + 0.3 + k * 0.07, x + 0.36 + k * 0.07), (y0 + 0.08, y0 + 0.36), (DESK_TOP, DESK_TOP + 0.3))
    # a big print on the outside of the partner's office, over the row: the
    # same horizon bands as the one inside
    py = Y0 - WALL - 0.01
    b.box("art_d", (-3.3, -0.9), (py - 0.03, py), (1.0, 2.3), skip="s")
    for i, mat in enumerate(("art_b", "art_c", "art_a")):
        b.box(mat, (-3.2, -1.0), (py - 0.035, py - 0.03), (1.15 + i * 0.36, 1.43 + i * 0.36), skip="s")
    # a printer and a tall cabinet at the west end of the row
    b.box("laminate", (FX0 + 0.1, FX0 + 0.6), (y0 - 0.1, y1 - 0.1), (0, 1.2))
    b.box("black", (FX0 + 0.12, FX0 + 0.58), (y0 - 0.05, y1 - 0.15), (1.2, 1.45))


def build_reception(b: kit.Builder) -> None:
    """The limestone wall the firm's name goes on, a warm line of light over
    it, the reception desk, armchairs for clients, and the lift lobby doors."""
    rx0, rx1 = RECEPTION_X
    wy = RECEPTION_WALL_Y
    b.box("limestone", (rx0, rx1), (FY0, wy), (0, H), skip="nbt")
    # an oak frame round it, and a slot of light along the top (an extra)
    b.box("oak", (rx0 - 0.08, rx0), (FY0, wy + 0.04), (0, H), skip="nbt")
    b.box("oak", (rx1, rx1 + 0.08), (FY0, wy + 0.04), (0, H), skip="nbt")
    # the desk: an oak front, a stone counter, a work top behind
    x0, x1 = RECEPTION_DESK_X
    y0, y1 = RECEPTION_DESK_Y
    b.box("oak", (x0, x1), (y1 - 0.06, y1), (0, 1.02))
    b.box("oak", (x0, x0 + 0.06), (y0, y1), (0, 1.02))
    b.box("oak", (x1 - 0.06, x1), (y0, y1), (0, 1.02))
    b.box("stone", (x0 - 0.02, x1 + 0.02), (y1 - 0.26, y1 + 0.04), (1.02, 1.06))
    b.box("laminate", (x0 + 0.06, x1 - 0.06), (y0, y1 - 0.06), (DESK_TOP - 0.03, DESK_TOP))
    b.box("black", (x0 + 0.5, x0 + 1.0), (y0 + 0.1, y0 + 0.13), (DESK_TOP + 0.1, DESK_TOP + 0.4))
    office_chair(b, x0 + 0.8, y0 - 0.3, 180)
    # a low stone vase of grasses on the counter
    b.cylinder("stone", (x1 - 0.3, y1 - 0.12, 1.06), 0.07, 0.2, 16)
    # clients' armchairs and a round table, east of the desk
    for cx, cy, turn in ((2.2, -8.2, 120), (2.95, -7.4, 150)):
        lounge_chair(b, cx, cy, turn)
    b.cylinder("walnut", (2.75, -8.25, 0.0), 0.32, 0.45, 32)
    # the lift lobby doors: steel, closed
    for x0d, x1d in ((LOBBY_DOOR_X[0], sum(LOBBY_DOOR_X) / 2), (sum(LOBBY_DOOR_X) / 2, LOBBY_DOOR_X[1])):
        b.box("steel", (x0d + 0.005, x1d - 0.005), (FY0 - WALL / 2 - 0.02, FY0 - WALL / 2 + 0.02), (0, 2.48))
    b.box("mullion", (LOBBY_DOOR_X[0] - 0.05, LOBBY_DOOR_X[1] + 0.05), (FY0 - 0.01, FY0 + 0.02), (2.48, 2.56))
    b.box("mullion", (LOBBY_DOOR_X[0] - 0.05, LOBBY_DOOR_X[0]), (FY0 - 0.01, FY0 + 0.02), (0, 2.56))
    b.box("mullion", (LOBBY_DOOR_X[1], LOBBY_DOOR_X[1] + 0.05), (FY0 - 0.01, FY0 + 0.02), (0, 2.56))
    # a bench by the lifts
    b.box("oak", (FX0 + 0.6, FX0 + 2.4), (FY0 + 0.15, FY0 + 0.55), (0.42, 0.46))
    for x in (FX0 + 0.7, FX0 + 2.26):
        b.box("steel", (x, x + 0.04), (FY0 + 0.2, FY0 + 0.5), (0, 0.42), skip="b")


def lounge_chair(b: kit.Builder, cx: float, cy: float, turn: float) -> None:
    """A deep upholstered armchair. `turn` 0 faces +y."""
    m = turned(cx, cy, 0, turn)
    slab(b, "lounge", 0.78, 0.74, 0.4, m @ Matrix.Translation((0, 0, 0.06)))
    slab(b, "lounge", 0.78, 0.18, 0.42, m @ Matrix.Translation((0, -0.28, 0.46)))
    for side in (-1, 1):
        slab(b, "lounge", 0.14, 0.74, 0.2, m @ Matrix.Translation((side * 0.32, 0, 0.46)))
    slab(b, "cushion", 0.5, 0.52, 0.08, m @ Matrix.Translation((0, 0.05, 0.46)))
    for sx in (-0.33, 0.33):
        for sy in (-0.3, 0.3):
            slab(b, "black", 0.04, 0.04, 0.06, m @ Matrix.Translation((sx, sy, 0)))


# ---------------------------------------------------------------------------
# Glass, lights, props


OFFICE_LIGHTS = [(x, y) for x in (-2.0, 0.0, 2.0) for y in (-1.4, 1.2)]
BOARD_LIGHTS = [(x, 1.0) for x in (-7.6, -6.4, -5.2)]
FLOOR_LIGHTS = [(x, y) for x in (-7.2, -4.4, -1.6, 1.2) for y in (-4.4, -6.6)] + [(x, -8.6) for x in (-6.4, -3.6, 2.6)]
PLANT = "potted_plant_01"  # Poly Haven, CC0: a tall leafy plant, 1.35 m
PLANTS = [(1.95, Y1 - 0.45), (X0 - WALL - 0.5, BY[0] - WALL - 0.45), (RECEPTION_X[1] + 0.55, FY0 + 0.6), (FX0 + 0.45, Y1 - 0.45)]


def build_extras() -> bpy.types.Object:
    b = kit.Builder(EXTRA_MATERIALS)
    # the outside glass, in panes between the mullions
    for x0, x1 in zip(NORTH_MULLIONS, NORTH_MULLIONS[1:]):
        b.box("glass", (x0 + 0.03, x1 - 0.03), (Y1 - 0.02, Y1 - 0.01), (SILL + 0.04, GLASS_TOP - 0.04), skip="")
    for ms in (EAST_MULLIONS, EAST_FLOOR_MULLIONS):
        for y0, y1 in zip(ms, ms[1:]):
            b.box("glass", (X1 - 0.02, X1 - 0.01), (y0 + 0.03, y1 - 0.03), (SILL + 0.04, GLASS_TOP - 0.04), skip="")
    # the glass between the office and the boardroom
    gx = X0 - WALL / 2
    for y0, y1 in zip(WEST_INNER_MULLIONS, WEST_INNER_MULLIONS[1:]):
        b.box("glass", (gx - 0.005, gx + 0.005), (y0 + 0.025, y1 - 0.025), (0.06, GLASS_TOP - 0.03), skip="")
    # the boardroom's glass front and its glass door
    gy = BY[0] - WALL / 2
    for x0, x1 in zip(BOARD_FRONT_MULLIONS, BOARD_FRONT_MULLIONS[1:]):
        lo = 0.0 if (x0, x1) == BOARD_DOOR_X else 0.06
        b.box("glass", (x0 + 0.025, x1 - 0.025), (gy - 0.005, gy + 0.005), (lo, GLASS_TOP - 0.03), skip="")
    # the office's sidelight
    b.box("glass", (SIDELIGHT_X[0] + 0.025, SIDELIGHT_X[1] - 0.025), (Y0 - WALL / 2 - 0.005, Y0 - WALL / 2 + 0.005), (0, DOOR_TOP - 0.02), skip="")
    for x, y in OFFICE_LIGHTS + FLOOR_LIGHTS:
        b.box("fixture", (x - 0.29, x + 0.29), (y - 0.29, y + 0.29), (H - 0.012, H - 0.005), skip="t")
    # a long linear light over the boardroom table
    b.box("fixture", (TABLE_X[0] + 0.3, TABLE_X[1] - 0.3), (sum(TABLE_Y) / 2 - 0.05, sum(TABLE_Y) / 2 + 0.05), (2.3, 2.34), skip="")
    # the slot of warm light over the reception wall
    b.box("cove", (RECEPTION_X[0], RECEPTION_X[1]), (RECEPTION_WALL_Y + 0.01, RECEPTION_WALL_Y + 0.08), (H - 0.03, H - 0.01), skip="t")
    # the staff's monitors and the receptionist's, on
    for _name, x in STAFF:
        b.box("glow", (x - 0.26, x + 0.26), (STAFF_ROW_Y[1] - 0.205, STAFF_ROW_Y[1] - 0.2), (DESK_TOP + 0.14, DESK_TOP + 0.43), skip="")
    rx0 = RECEPTION_DESK_X[0]
    b.box("glow", (rx0 + 0.52, rx0 + 0.98), (RECEPTION_DESK_Y[0] + 0.135, RECEPTION_DESK_Y[0] + 0.14), (DESK_TOP + 0.12, DESK_TOP + 0.38), skip="")
    ob = b.finish(f"{NAME}_extras")
    ob.visible_shadow = False
    return ob


def add_lighting() -> None:
    scene = bpy.context.scene
    world = bpy.data.worlds.new("sky")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    # the same clear winter sky as stage 3: only skylight comes through the glass
    bg.inputs["Color"].default_value = (*kit.hex_to_linear("#b4c3d8"), 1)
    bg.inputs["Strength"].default_value = 1.5
    scene.world = world
    # the snow far below throws light up onto the ceiling near the glass
    for i, (loc, rot, size) in enumerate((
        (((FX0 + X1) / 2, Y1 + 1.5, -0.4), (math.radians(-60), 0, 0), (13.0, 2.0)),
        ((X1 + 1.5, (FY0 + Y1) / 2, -0.4), (0, math.radians(60), 0), (2.0, 13.0)),
    )):
        data = bpy.data.lights.new(f"snow{i}", "AREA")
        data.shape = "RECTANGLE"
        data.size, data.size_y = size
        data.energy = 320
        data.color = (0.92, 0.95, 1.0)
        lo = bpy.data.objects.new(f"snow{i}", data)
        lo.location = loc
        lo.rotation_euler = rot
        lo.visible_camera = False
        scene.collection.objects.link(lo)
    for i, (x, y) in enumerate(OFFICE_LIGHTS + FLOOR_LIGHTS):
        data = bpy.data.lights.new(f"panel{i}", "AREA")
        data.shape = "SQUARE"
        data.size = 0.58
        data.energy = 34
        data.color = (1.0, 0.95, 0.88)
        lo = bpy.data.objects.new(f"panel{i}", data)
        lo.location = (x, y, H - 0.02)
        lo.visible_camera = False
        scene.collection.objects.link(lo)
    for i, (x, y) in enumerate(BOARD_LIGHTS):
        data = bpy.data.lights.new(f"board{i}", "AREA")
        data.shape = "RECTANGLE"
        data.size, data.size_y = 1.0, 0.12
        data.energy = 40
        data.color = (1.0, 0.93, 0.84)
        lo = bpy.data.objects.new(f"board{i}", data)
        lo.location = (x, y, 2.28)
        lo.visible_camera = False
        scene.collection.objects.link(lo)
    # the warm wash down the reception wall
    data = bpy.data.lights.new("cove", "AREA")
    data.shape = "RECTANGLE"
    data.size, data.size_y = RECEPTION_X[1] - RECEPTION_X[0], 0.1
    data.energy = 140
    data.color = (1.0, 0.86, 0.68)
    lo = bpy.data.objects.new("cove", data)
    lo.location = (sum(RECEPTION_X) / 2, RECEPTION_WALL_Y + 0.25, H - 0.05)
    lo.rotation_euler = (math.radians(30), 0, 0)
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
    """The desk things (desk.py) moved to this desk, and tall plants: one at
    the end of the credenza, one by the boardroom door, one by reception,
    one in the boardroom's corner."""
    src = kit.import_model(kit.polyhaven_model(PLANT))
    meshes = [o for o in src if o.type == "MESH"]
    verts = sum(len(o.data.vertices) for o in meshes)
    if verts > 9000:
        decimate(meshes, 9000 / verts)
    kit.select_only(src[0])
    for o in src:
        o.select_set(True)
    bpy.ops.object.join()
    base = bpy.context.view_layer.objects.active
    orig = base.matrix_world.copy()
    plants = []
    for i, (x, y) in enumerate(PLANTS):
        ob = base
        if i:
            ob = base.copy()
            ob.data = base.data.copy()
            bpy.context.scene.collection.objects.link(ob)
        # each turned a different way, so they don't read as copies
        ob.matrix_world = Matrix.Translation((x, y, 0.0)) @ Matrix.Rotation(math.radians(i * 77), 4, "Z") @ orig
        plants.append(ob)
    kit.select_only(plants[0])
    for o in plants:
        o.select_set(True)
    bpy.context.view_layer.objects.active = plants[0]
    bpy.ops.object.join()
    joined = bpy.context.view_layer.objects.active
    joined.name = f"{NAME}_props"
    return [joined, desk_things.build(DESK_TOP, "desk_props", DESK_M)]


def write_manifest(quality: str, baked: bool, q: dict, scale: float) -> None:
    ox, oy, oz = RECORD["origin"]
    sx, sy, sz = SIGN["centre"]
    manifest = {
        "version": 1,
        "quality": quality,
        "baked": baked,
        "lightmapSize": q["size"],
        "lightmapScale": scale,
        "samples": q["samples"],
        "blender": bpy.app.version_string,
        "files": {"glb": f"{NAME}.glb", "props": f"{NAME}_props.glb", "lightmap": f"{NAME}_lightmap.png"},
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
        # the record wall faces north (Blender +y, three's -z)
        "record": {"origin": kit.to_three((ox, oy + 0.01, oz)), "normal": [0, 0, -1], "width": RECORD["width"], "height": RECORD["height"]},
        "mementos": {"file": "mementos_props.glb", "slots": [{"at": kit.to_three(p), "turn": 90} for p in MEMENTO_SLOTS]},
        # the firm's name, written live on the reception wall (it faces north too)
        "sign": {"centre": kit.to_three((sx, sy, sz)), "normal": [0, 0, -1], "width": SIGN["width"], "height": SIGN["height"]},
        "marks": {k: {"feet": kit.to_three(v["feet"]), "face": kit.to_three(v["face"]), "seated": v["seated"]} for k, v in MARKS.items()},
    }
    (OUT_GAME / f"{NAME}.json").write_text(json.dumps(manifest, indent=2) + "\n")


def main() -> None:
    args = parse_args()
    if args.manifest_only:
        old = json.loads((OUT_GAME / f"{NAME}.json").read_text())
        write_manifest(old["quality"], old["baked"], QUALITY[old["quality"]], old["lightmapScale"])
        kit.log("manifest written")
        return
    q = QUALITY[args.quality]
    OUT_GAME.mkdir(parents=True, exist_ok=True)
    OUT_PREVIEW.mkdir(parents=True, exist_ok=True)
    skyline.make_view()  # renders the city once (cached), then clears the scene
    kit.reset()

    b = kit.Builder(MATERIALS)
    build_shell(b)
    build_glass_frame(b)
    build_desk(b)
    build_furniture(b)
    build_bookcase(b)
    build_board(b)
    build_record_wall(b)
    build_boardroom(b)
    build_staff(b)
    build_reception(b)
    room = b.finish(NAME)
    extras = build_extras()
    stage3.NAME = NAME  # the panorama screen is named after the room
    view = stage3.view_screen()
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
    kit.export_glb(OUT_GAME / f"{NAME}_props.glb", props, normals=True)
    write_manifest(args.quality, not args.no_bake, q, scale)

    if not args.no_previews:
        fx = bpy.data.materials["fixture"].node_tree.nodes["Principled BSDF"]
        fx.inputs["Emission Color"].default_value = (1, 0.97, 0.92, 1)
        fx.inputs["Emission Strength"].default_value = 5
        cv = bpy.data.materials["cove"].node_tree.nodes["Principled BSDF"]
        cv.inputs["Emission Color"].default_value = (1, 0.9, 0.75, 1)
        cv.inputs["Emission Strength"].default_value = 6
        gl = bpy.data.materials["glow"].node_tree.nodes["Principled BSDF"]
        gl.inputs["Emission Color"].default_value = (0.91, 0.93, 0.95, 1)
        gl.inputs["Emission Strength"].default_value = 1.5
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
