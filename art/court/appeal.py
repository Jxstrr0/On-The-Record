"""The Court of Appeal courtroom in the Carrow Law Courts, used for every
appeal hearing in stage 4 (docs/HANDOFF.md section 7: "three-judge bench,
lectern, no witness box, no jury"; docs/bible/WORLD.md adds that fresh
evidence is heard from a witness box, so there is a small, low one to the
side for the rare witness). The quietest and most formal of the
three rooms, from the same pieces: pale ash panelling, but a warmer oak for
the bench and the lectern, and a wall of pale limestone behind the bench
washed by daylight from a skylight above it.

A long bench in three facets for the panel of three justices, the arms of
Northmark on the stone above the presiding justice, the clerk below, a
lectern between the two counsel tables where counsel stand to argue, a
seat behind the defence for an appellant brought up from custody (no dock),
a small, low witness box to one side where a fresh-evidence witness sits,
the bar and three rows of gallery.

    python3 art/court/appeal.py [--quality preview|full] [--no-bake] [--no-previews] [--only cams] [--manifest-only]

Writes (then run `node tools/pack.mjs`):
    art/out/tmp/raw/court/appeal.glb, appeal_props.glb, appeal_lightmap.png, appeal.json
    art/out/court/appeal-<camera>.jpg   previews for review (committed)

Layout (Blender metres, z up), as in the other two rooms: the bench is at
+y, the public enters at -y. Seen from the gallery the Crown's table is on
the right (+x), the defence's on the left. The presiding justice sits in
the middle ("judge"), the senior of the other two on their right, which is
the gallery's left ("judge2"), the third on the gallery's right ("judge3").
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "lib"))
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kit  # noqa: E402
import provincial  # noqa: E402  (props: chairs, papers, pens; counsel tables)
from corner import shield_outline, star, wave_band  # noqa: E402  (the Northmark arms)

OUT_GAME = kit.ART / "out" / "tmp" / "raw" / "court"
OUT_PREVIEW = kit.ART / "out" / "court"
NAME = "appeal"

QUALITY = provincial.QUALITY

MATERIALS: dict[str, dict] = {
    "ash": {"texture": "ash_veneer", "tile": 1.2, "roughness": 0.45},
    "oak": {"texture": "oak_veneer_01", "tile": 1.4, "tint": "#efe2cf", "roughness": 0.4},
    "oak_dark": {"texture": "oak_veneer_01", "tile": 1.4, "tint": "#a88d70", "roughness": 0.4},
    "limestone": {"texture": "marble_01", "tile": 2.6, "tint": "#f4efe6", "roughness": 0.7},
    "plaster": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#f6f1e8", "roughness": 0.9},
    "stone": {"texture": "large_floor_tiles_02", "tile": 2.4, "tint": "#ebe6dd", "roughness": 0.5},
    "carpet": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#3e424b", "even": True, "roughness": 0.95},
    "ceiling": {"color": "#ebe7de", "roughness": 0.9},
    "bronze": {"color": "#9a7444", "roughness": 0.4},
    "silver": {"color": "#d4d1c9", "roughness": 0.35},
    "upholstery": {"color": "#3d302a", "roughness": 0.7},
    "fabric": {"color": "#4a4f5c", "roughness": 0.85},
    "steel": {"color": "#9a9da2", "roughness": 0.3},
    "dark": {"color": "#2b2a28", "roughness": 0.6},
}
EXTRA_MATERIALS: dict[str, dict] = {
    "glass": {"color": "#dfe9f2", "kind": "glass", "roughness": 0.05},
    "fixture": {"color": "#fffaf0", "kind": "unlit"},
}

# Room extents
X0, X1 = -6.5, 6.5
Y0, Y1 = -8.6, 5.4
H = 5.4
WALL = 0.25
SKY_Y = 3.8  # the skylight runs along the back wall, from here to it
SKY_TOP = 7.2
PANEL_TOP = 3.4
SLOT_LO, SLOT_HI = 1.1, 4.8  # tall slot windows down the right (+x) wall

# The bench: three facets, the middle one straight, the two wings turned
# toward the room, on a dais a little lower than King's Bench's.
DAIS = 0.7
BENCH_TOP = DAIS + 1.0  # a seated justice shows from the chest up over it
FRONT_Y = 2.8  # the middle facet's front
MID = 1.2  # half the middle facet's width
WING = 2.6  # each wing's length
TURN = math.radians(12)
WING_END = (MID + WING * math.cos(TURN), FRONT_Y + WING * math.sin(TURN))
DESK = 0.9  # depth of the bench's desk top

TABLE_Y = (-1.65, -0.95)
TABLE_TOP = 0.74
CROWN_X = (0.9, 3.9)
DEFENCE_X = (-3.9, -0.9)
LECTERN_Y = (-0.15, 0.3)

BAR_Y = -4.7
GALLERY_ROWS = [-5.7, -6.6, -7.5]

# The fresh-evidence witness: a small seated witness box on the right,
# the witness turned toward the bench and the lectern.
WITNESS = (4.7, 1.25)
WITNESS_FACING = Vector((-0.96, 0.28)).normalized()

MARKS = {
    "judge": {"feet": (0.0, 4.25, DAIS), "face": (0.0, -1.5, 1.5), "seated": True},
    "judge2": {"feet": (-1.75, 4.18, DAIS), "face": (-0.4, -1.5, 1.5), "seated": True},
    "judge3": {"feet": (1.75, 4.18, DAIS), "face": (0.4, -1.5, 1.5), "seated": True},
    "clerk": {"feet": (-1.6, 2.05, 0.0), "face": (-1.6, -3.0, 1.2), "seated": True},
    # counsel stand at the lectern to argue and sit at their tables otherwise
    "lectern": {"feet": (0.0, -0.5, 0.0), "face": (0.0, 3.0, 2.0)},
    "crown": {"feet": (2.0, -1.98, 0.0), "face": (1.2, 3.0, 1.4), "seated": True},
    "crown2": {"feet": (3.3, -1.98, 0.0), "face": (2.8, 3.0, 1.4), "seated": True},
    "defence": {"feet": (-2.0, -1.98, 0.0), "face": (-1.2, 3.0, 1.4), "seated": True},
    "defence2": {"feet": (-3.3, -1.98, 0.0), "face": (-2.8, 3.0, 1.4), "seated": True},
    "witness": {"feet": (*WITNESS, 0.0), "face": (WITNESS[0] + WITNESS_FACING.x * 4, WITNESS[1] + WITNESS_FACING.y * 4, 1.3), "seated": True},
    "accused": {"feet": (-2.6, -3.2, 0.0), "face": (-2.0, 3.0, 1.4), "seated": True},
    "sheriff": {"feet": (-3.9, -3.25, 0.0), "face": (-1.0, -0.5, 1.4), "seated": True},
}
# the public gallery's places, for the spectators (court-stage.ts gallerySeats)
MARKS.update(kit.gallery_marks(GALLERY_ROWS, [(X0 + 0.6, -0.8), (0.8, X1 - 0.6)]))


def _cam(name, position, target, fov, preview=(1280, 720)):
    return {"name": name, "position": position, "target": target, "fov": fov, "preview": preview}


HEAD = DAIS + 1.35  # a seated justice's eyes
CAMERAS = [
    _cam("wide", (4.4, -8.1, 3.3), (-0.6, 2.9, 1.4), 50),
    # Close shots are framed for the phone's courtroom strip (about 6:5).
    # from behind the lectern, over counsel's head: all three justices
    _cam("panel", (0.0, -1.6, 2.15), (0.0, 4.2, HEAD - 0.15), 36, (960, 800)),
    _cam("judge", (0.25, 1.0, 1.95), (0.0, 4.25, HEAD), 24, (960, 800)),
    _cam("judge2", (-0.55, 1.0, 1.95), (-1.75, 4.18, HEAD), 24, (960, 800)),
    _cam("judge3", (0.55, 1.0, 1.95), (1.75, 4.18, HEAD), 24, (960, 800)),
    # counsel at the lectern, face on from beside the clerk, and over their
    # shoulder at a fresh-evidence witness
    _cam("lectern", (0.55, 1.9, 1.7), (0.0, -0.5, 1.55), 28, (960, 800)),
    _cam("lectern_cross", (-0.45, -1.35, 1.72), (WITNESS[0], WITNESS[1], 1.3), 18, (960, 800)),
    _cam("witness", (2.1, 0.1, 1.45), (WITNESS[0], WITNESS[1], 1.3), 26, (960, 800)),
    _cam("crown", (1.4, 0.45, 1.4), (2.0, -1.98, 1.2), 30, (960, 800)),
    _cam("defence", (-1.4, 0.45, 1.4), (-2.0, -1.98, 1.2), 30, (960, 800)),
    _cam("dock", (-0.9, -2.1, 1.5), (-2.6, -3.2, 1.2), 30, (960, 800)),
    _cam("gallery", (0.6, 2.4, 2.4), (-0.4, -7.0, 1.0), 42),
    _cam("bench_wide", (0.0, -4.0, 2.0), (0.0, 3.6, 1.8), 44),
    # the bench view (Bench mode): from the judge's chair, just in front of
    # their eyes, out over the well to both counsel tables (sat up a little
    # here: the bench front is tall)
    _cam("chair", (0.0, 3.8, 2.25), (0.0, -1.0, 1.0), 40),
    # from the chair, turned to the witness box and the nearer counsel
    _cam("chair_witness", (0.15, 3.8, 2.25), (2.57, 0.84, 1.1), 42),
]


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--quality", choices=list(QUALITY), default="preview")
    p.add_argument("--no-bake", action="store_true", help="skip the lightmap (geometry checks)")
    p.add_argument("--no-previews", action="store_true")
    p.add_argument("--only", help="render just these previews, comma separated")
    p.add_argument("--manifest-only", action="store_true", help="rewrite marks and cameras, keep the last bake")
    return p.parse_args(argv)


def turned_box(b: kit.Builder, mat: str, start: tuple[float, float], length: float, depth: tuple[float, float], z: tuple[float, float], turn: float) -> None:
    """A box whose front edge starts at `start` and runs `length` along the
    direction `turn` (radians from +x); `depth` is measured back from that
    edge (to its left), so a wing's panel sits flush with its front line."""
    d0, d1 = depth
    outline = [(0.0, d0), (length, d0), (length, d1), (0.0, d1)]
    place = Matrix.Translation((start[0], start[1], z[0])) @ Matrix.Rotation(turn, 4, "Z")
    b.prism(mat, outline, z[1] - z[0], place)


def facets() -> list[tuple[tuple[float, float], float, float]]:
    """The bench's three front lines, left to right: (start, length, turn)."""
    lx, ly = -WING_END[0], WING_END[1]
    return [((lx, ly), WING, -TURN), ((-MID, FRONT_Y), 2 * MID, 0.0), ((MID, FRONT_Y), WING, TURN)]


# ---------------------------------------------------------------------------
# The room


def build_shell(b: kit.Builder) -> None:
    # stone in the gallery, a quiet carpet in the well
    b.box("stone", (X0, X1), (Y0, BAR_Y), (-0.1, 0), skip="b")
    b.box("carpet", (X0, X1), (BAR_Y, Y1), (-0.1, 0), skip="b")
    # back wall: limestone, rising into the skylight
    b.box("limestone", (X0 - WALL, X1 + WALL), (Y1, Y1 + WALL), (0, SKY_TOP), skip="sbt")
    # left wall (-x), solid: the justices' robing rooms are behind it
    b.box("plaster", (X0 - WALL, X0), (Y0, Y1), (0, H), skip="wbt")
    b.box("plaster", (X0, X1), (Y0 - WALL, Y0), (0, H), skip="nbt")
    # right wall (+x): tall slot windows between plaster piers
    b.box("plaster", (X1, X1 + WALL), (Y0, Y1), (0, SLOT_LO), skip="eb")
    b.box("plaster", (X1, X1 + WALL), (Y0, Y1), (SLOT_HI, H), skip="et")
    y = Y0
    for y0, y1 in slots():
        b.box("plaster", (X1, X1 + WALL), (y, y0), (SLOT_LO, SLOT_HI), skip="e")
        # a deep oak reveal on each side of the slot
        for ya, yb in ((y0, y0 + 0.04), (y1 - 0.04, y1)):
            b.box("oak", (X1 - 0.12, X1), (ya, yb), (SLOT_LO, SLOT_HI), skip="e")
        y = y1
    b.box("plaster", (X1, X1 + WALL), (y, Y1), (SLOT_LO, SLOT_HI), skip="e")
    # ceiling, with the skylight's well behind it
    b.box("ceiling", (X0, X1), (Y0, SKY_Y), (H, H + 0.15), skip="t")
    b.box("plaster", (X0, X1), (SKY_Y, SKY_Y + 0.12), (H, SKY_TOP), skip="nt")
    b.box("plaster", (X0 - WALL, X0), (SKY_Y, Y1), (H, SKY_TOP), skip="wt")
    b.box("plaster", (X1, X1 + WALL), (SKY_Y, Y1), (H, SKY_TOP), skip="et")
    # long oak beams running toward the bench
    for x in (-4.5, -1.5, 1.5, 4.5):
        b.box("oak", (x - 0.09, x + 0.09), (Y0, SKY_Y), (H - 0.32, H), skip="t")
    for x0, x1 in ((X0, X0 + 0.03), (X1 - 0.03, X1)):
        b.box("ash", (x0, x1), (Y0, Y1), (0, 0.14), skip="b")
    b.box("ash", (X0, X1), (Y0, Y0 + 0.03), (0, 0.14), skip="nb")


def slots() -> list[tuple[float, float]]:
    """The slot windows' y spans along the right wall, from the gallery to the bench."""
    out = []
    y = Y0 + 1.1
    while y + 0.55 < Y1 - 1.2:
        out.append((y, y + 0.55))
        y += 1.75
    return out


def build_panelling(b: kit.Builder) -> None:
    """Ash panels down the left wall and either side of the stone; the right
    wall keeps its piers; a bronze line caps the panels."""
    w = 0.92
    y = Y1
    while y > Y0 + 0.01:
        y0 = max(y - w, Y0)
        b.box("ash", (X0, X0 + 0.035), (y0 + 0.008, y - 0.008), (0, PANEL_TOP), skip="b")
        y -= w
    b.box("bronze", (X0, X0 + 0.045), (Y0, Y1), (PANEL_TOP, PANEL_TOP + 0.025), skip="w")
    # a low ash dado along the right wall under the slots
    b.box("ash", (X1 - 0.035, X1), (Y0, Y1), (0, SLOT_LO), skip="b")
    b.box("bronze", (X1 - 0.045, X1), (Y0, Y1), (SLOT_LO, SLOT_LO + 0.025), skip="e")
    # the stone wall's frame: oak pilasters at the bench's ends
    for x in (-4.6, 4.6):
        b.box("oak_dark", (x - 0.14, x + 0.14), (Y1 - 0.08, Y1), (0, H), skip="sb")
    # the justices' door, right of the bench, at the top of three steps
    dx = (5.0, 5.92)
    b.box("dark", (dx[0] - 0.02, dx[1] + 0.02), (Y1 - 0.04, Y1 - 0.034), (DAIS, DAIS + 2.3), skip="s")
    b.box("oak", (dx[0], dx[1]), (Y1 - 0.06, Y1 - 0.04), (DAIS, DAIS + 2.28), skip="s")
    b.box("steel", (dx[0] + 0.06, dx[0] + 0.09), (Y1 - 0.12, Y1 - 0.06), (DAIS + 0.8, DAIS + 1.3))
    b.box("oak", (4.3, 6.2), (4.5, Y1), (0, DAIS), skip="b")
    for k in range(3):
        b.box("oak", (4.3, 6.2), (3.39 + k * 0.37, 3.76 + k * 0.37), (0, DAIS * (k + 1) / 4), skip="b")


def build_doors(b: kit.Builder) -> None:
    for x0, x1 in ((-1.1, -0.02), (0.02, 1.1)):
        b.box("ash", (x0, x1), (Y0, Y0 + 0.04), (0, 2.6), skip="n")
        hx = x1 - 0.12 if x0 < 0 else x0 + 0.09
        b.box("steel", (hx, hx + 0.03), (Y0 + 0.04, Y0 + 0.1), (0.85, 1.5))
    b.box("dark", (-1.18, 1.18), (Y0, Y0 + 0.03), (2.6, 2.68), skip="n")


def build_bench(b: kit.Builder) -> None:
    ex, ey = WING_END
    # the dais follows the facets so nothing pokes out in front of them
    dais = [(-MID, FRONT_Y + 0.06), (MID, FRONT_Y + 0.06), (ex, ey + 0.06), (4.3, ey + 0.06), (4.3, Y1), (-4.3, Y1), (-4.3, ey + 0.06), (-ex, ey + 0.06)]
    b.prism("oak", dais, DAIS, Matrix.Identity(4))
    for start, length, turn in facets():
        # the front panel, the desk top (overhanging a little) and fins; the
        # middle facet's run a little past its ends, a few millimetres
        # proud, so the joints with the wings close up
        lift, a, bb = (0.003, 0.12, 0.03) if turn == 0 else (0.0, 0.0, 0.0)
        turned_box(b, "oak", (start[0] - bb, start[1]), length + 2 * bb, (0.0, 0.1), (0.0, BENCH_TOP), turn)
        turned_box(b, "oak", (start[0] - a, start[1]), length + 2 * a, (-0.08, DESK), (BENCH_TOP + lift, BENCH_TOP + 0.05 + lift), turn)
        n = max(2, round(length / 0.4))
        for k in range(n):
            t = (k + 0.5) / n * length
            sx = start[0] + math.cos(turn) * t
            sy = start[1] + math.sin(turn) * t
            turned_box(b, "oak_dark", (sx - math.cos(turn) * 0.03, sy - math.sin(turn) * 0.03), 0.06, (-0.03, 0.0), (0.1, BENCH_TOP - 0.38), turn)
        turned_box(b, "bronze", start, length, (-0.004, 0.0), (BENCH_TOP - 0.34, BENCH_TOP - 0.32), turn)
    # end panels closing each wing
    for sgn in (-1, 1):
        x = sgn * ex
        b.box("oak", (x - 0.05, x + 0.05) if sgn > 0 else (x - 0.05, x + 0.05), (ey, ey + DESK), (0, BENCH_TOP), skip="b")
    # three high-backed chairs, the presiding justice's a little taller
    for k, mark in enumerate(("judge2", "judge", "judge3")):
        fx, fy, _ = MARKS[mark]["feet"]
        cy = fy + 0.05
        seat = DAIS + 0.5
        back = 1.45 if mark == "judge" else 1.3
        b.box("upholstery", (fx - 0.33, fx + 0.33), (cy - 0.3, cy + 0.25), (seat - 0.1, seat))
        b.box("upholstery", (fx - 0.35, fx + 0.35), (cy + 0.25, cy + 0.42), (seat - 0.05, seat + back))
        b.cylinder("steel", (fx, cy, DAIS), 0.04, 0.4, 8)
        # a microphone and a closed appeal book at each place
        mx, my = fx + 0.42, FRONT_Y + 0.45
        b.cylinder("dark", (mx, my, BENCH_TOP + 0.05), 0.03, 0.02, 8)
        b.box("dark", (mx - 0.005, mx + 0.005), (my - 0.1, my), (BENCH_TOP + 0.07, BENCH_TOP + 0.25), skip="b")
        b.box("upholstery", (fx - 0.55, fx - 0.22), (FRONT_Y + 0.25, FRONT_Y + 0.5), (BENCH_TOP + 0.05, BENCH_TOP + 0.09))
        b.box("silver", (fx - 0.545, fx - 0.225), (FRONT_Y + 0.255, FRONT_Y + 0.495), (BENCH_TOP + 0.055, BENCH_TOP + 0.085))
    # the clerk's desk below the bench, facing the court
    cy0, cy1 = 1.15, 1.75
    b.box("oak", (-2.4, 2.4), (cy0, cy1), (0, 1.0), skip="b")
    b.box("oak", (-2.46, 2.46), (cy0 - 0.05, cy1 + 0.05), (1.0, 1.04))
    b.box("dark", (-2.15, -1.55), (cy1 - 0.15, cy1 - 0.12), (1.09, 1.42))
    b.box("dark", (-1.9, -1.8), (cy1 - 0.12, cy1 - 0.05), (1.04, 1.1))


def build_arms(b: kit.Builder) -> None:
    rot = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    place = Matrix.Translation((0.0, Y1 - 0.02, 4.0)) @ rot @ Matrix.Scale(1.9, 4)
    b.prism("bronze", shield_outline(), 0.05, place)
    b.prism("silver", wave_band(-0.12, 0.06, 0.035), 0.065, place)
    b.prism("silver", star(0.2, 0.08), 0.065, place @ Matrix.Translation((0, 0.28, 0)))
    # bronze lettering band under the arms: just a quiet rule
    b.box("bronze", (-1.6, 1.6), (Y1 - 0.03, Y1), (2.62, 2.65), skip="s")


def build_counsel(b: kit.Builder) -> None:
    provincial.table(b, CROWN_X, TABLE_Y, TABLE_TOP)
    provincial.table(b, DEFENCE_X, TABLE_Y, TABLE_TOP)
    for cx in (1.6, -1.6):
        b.cylinder("dark", (cx, -1.0, TABLE_TOP), 0.03, 0.02, 8)
        b.box("dark", (cx - 0.005, cx + 0.005), (-1.0, -0.9), (TABLE_TOP + 0.02, TABLE_TOP + 0.2), skip="b")


def build_lectern(b: kit.Builder) -> None:
    """Oak, with a sloped top facing counsel and a microphone on a stalk."""
    y0, y1 = LECTERN_Y
    b.box("oak", (-0.42, 0.42), (y0, y1), (0, 1.0), skip="b")
    b.box("oak_dark", (-0.44, 0.44), (y0 - 0.02, y1 + 0.02), (0, 0.08), skip="b")
    # the sloped reading top: a wedge, high side toward the bench
    wedge = [(y0 - 0.06, 1.0), (y1 + 0.02, 1.0), (y1 + 0.02, 1.16), (y0 - 0.06, 1.06)]
    place = Matrix.Translation((-0.46, 0, 0)) @ Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    b.prism("oak", wedge, 0.92, place)
    b.box("bronze", (-0.42, 0.42), (y0 - 0.004, y0), (0.9, 0.92), skip="s")
    b.cylinder("dark", (0.25, y1 - 0.02, 1.15), 0.025, 0.02, 8)
    b.box("dark", (0.245, 0.255), (y1 - 0.06, y1 - 0.02), (1.17, 1.4), skip="b")


def build_witness(b: kit.Builder) -> None:
    """A small, low witness box for fresh evidence (docs/bible/WORLD.md: it
    is heard from the witness box): a panelled front with a ledge and two
    short sides, open behind, the witness seated, turned to the bench."""
    fx, fy = WITNESS_FACING
    cx, cy = WITNESS[0] + fx * 0.55, WITNESS[1] + fy * 0.55
    turn = math.atan2(fy, fx) - math.pi / 2
    side = Vector((math.cos(turn), math.sin(turn)))
    w = 1.1
    start = (cx - side.x * w / 2, cy - side.y * w / 2)
    top = 0.85
    # local depth runs away from the witness (toward the room)
    turned_box(b, "oak", start, w, (0.22, 0.28), (0.0, top), turn)
    ledge = (start[0] - side.x * 0.04, start[1] - side.y * 0.04)
    turned_box(b, "oak", ledge, w + 0.08, (0.1, 0.32), (top, top + 0.04), turn)
    for t in (0.0, w - 0.05):
        sx, sy = start[0] + side.x * t, start[1] + side.y * t
        turned_box(b, "oak", (sx, sy), 0.05, (-0.6, 0.22), (0.0, top), turn)
        # a hair lower than the front ledge, so the two never fight
        turned_box(b, "oak", (sx - side.x * 0.02, sy - side.y * 0.02), 0.09, (-0.62, 0.1), (top - 0.003, top + 0.037), turn)
    mx, my = cx + side.x * 0.32 + fx * 0.2, cy + side.y * 0.32 + fy * 0.2
    b.cylinder("dark", (mx, my, top + 0.04), 0.03, 0.02, 8)
    b.box("dark", (mx - 0.005, mx + 0.005), (my - 0.005, my + 0.005), (top + 0.06, top + 0.28), skip="b")


def seat_box(b: kit.Builder, x: float, y: float, facing_y: int) -> None:
    """A plain upholstered chair (the appellant's and the sheriff's)."""
    back = (y - 0.25, y - 0.17) if facing_y > 0 else (y + 0.17, y + 0.25)
    b.box("upholstery", (x - 0.25, x + 0.25), (y - 0.22, y + 0.22), (0.4, 0.48))
    b.box("upholstery", (x - 0.25, x + 0.25), back, (0.45, 1.0))
    b.box("steel", (x - 0.03, x + 0.03), (y - 0.03, y + 0.03), (0, 0.4), skip="bt")


def build_appellant(b: kit.Builder) -> None:
    """Behind the defence: a low oak rail with the appellant's chair inside
    it and the sheriff's beside, no glass (an appeal court has no dock)."""
    x0, x1 = -4.6, -1.8
    y0, y1 = -3.75, -2.75
    b.box("oak", (x0, x1), (y1 - 0.05, y1), (0, 0.85))
    b.box("oak", (x0 - 0.02, x1 + 0.02), (y1 - 0.08, y1 + 0.02), (0.85, 0.89))
    b.box("oak", (x1 - 0.05, x1), (y0, y1 - 0.05), (0, 0.85))
    b.box("oak", (x1 - 0.07, x1 + 0.02), (y0, y1 - 0.05), (0.85, 0.89))
    ax, ay = MARKS["accused"]["feet"][:2]
    seat_box(b, ax, ay, 1)
    sx, sy = MARKS["sheriff"]["feet"][:2]
    seat_box(b, sx, sy, 1)


def build_bar_and_gallery(b: kit.Builder) -> None:
    top = 0.95
    for x0, x1 in ((X0 + 0.4, -0.6), (0.6, X1 - 0.4)):
        b.box("oak", (x0, x1), (BAR_Y - 0.04, BAR_Y + 0.04), (0, top), skip="b")
        b.box("oak", (x0 - 0.02, x1 + 0.02), (BAR_Y - 0.07, BAR_Y + 0.07), (top, top + 0.04))
    for x0, x1 in ((-0.59, -0.02), (0.02, 0.59)):
        b.box("oak", (x0, x1), (BAR_Y - 0.02, BAR_Y + 0.02), (0.1, top - 0.05))
    for y in GALLERY_ROWS:
        for x0, x1 in ((X0 + 0.6, -0.8), (0.8, X1 - 0.6)):
            seat = 0.45
            b.box("ash", (x0, x1), (y - 0.25, y + 0.2), (seat - 0.05, seat))
            b.box("fabric", (x0 + 0.03, x1 - 0.03), (y - 0.22, y + 0.17), (seat, seat + 0.04))
            b.box("ash", (x0, x1), (y - 0.31, y - 0.25), (seat + 0.05, seat + 0.5))
            for lx in (x0 + 0.06, (x0 + x1) / 2, x1 - 0.06):
                b.box("steel", (lx - 0.02, lx + 0.02), (y - 0.15, y + 0.15), (0, seat - 0.05), skip="bt")


LIGHTS = [(x, y) for x in (-3.0, 0.0, 3.0) for y in (-7.4, -5.0, -2.6, -0.2, 2.2)]


def build_extras() -> bpy.types.Object:
    b = kit.Builder(EXTRA_MATERIALS)
    b.box("glass", (X0, X1), (SKY_Y, Y1), (SKY_TOP - 0.01, SKY_TOP), skip="")
    for y0, y1 in slots():
        b.box("glass", (X1 + 0.12, X1 + 0.13), (y0, y1), (SLOT_LO, SLOT_HI), skip="tb")
    for x, y in LIGHTS:
        b.box("fixture", (x - 0.6, x + 0.6), (y - 0.15, y + 0.15), (H - 0.005, H), skip="t")
    b.box("fixture", (-0.25, 0.25), (Y0 + 0.01, Y0 + 0.05), (2.82, 2.98), skip="n")
    ob = b.finish(f"{NAME}_extras")
    ob.visible_shadow = False
    return ob


def build_props() -> list[bpy.types.Object]:
    src = {}
    for key, (asset, keep) in provincial.PROPS.items():
        src[key] = kit.import_model(kit.polyhaven_model(asset))
        provincial.decimate(src[key], keep)
    place = provincial.place
    placed: list[bpy.types.Object] = []
    for x in (2.0, 3.3, -2.0, -3.3):
        placed += place(src["chair"], (x, -2.0, 0), 180)
    placed += place(src["chair"], (-1.6, 2.0, 0), 0)
    turn = math.degrees(math.atan2(WITNESS_FACING.x, -WITNESS_FACING.y))
    placed += place(src["chair"], (*WITNESS, 0), turn)
    # the appeal books: binders stacked on both tables and the clerk's desk
    for x, t in ((3.5, 92), (3.75, 86), (2.9, 95), (-3.6, 80), (-3.35, 88), (-2.8, 84)):
        placed += place(src["binder"], (x, -1.3, TABLE_TOP), t)
    placed += place(src["notepads"], (2.4, -1.35, TABLE_TOP), 8, 0.6)
    placed += place(src["notepads"], (-2.3, -1.3, TABLE_TOP), -5, 0.6)
    placed += place(src["notepads"], (0.0, 0.07, 1.1), 0, 0.45)
    placed += place(src["pens"], (1.2, -1.2, TABLE_TOP), 20)
    placed += place(src["pens"], (-1.25, -1.25, TABLE_TOP), -15)
    placed += place(src["notepads"], (-0.4, 1.45, 1.04), 0, 0.5)
    placed += place(src["binder"], (1.6, 1.45, 1.04), 90)
    for objs in src.values():
        for o in objs:
            bpy.data.objects.remove(o)
    kit.select_only(placed[0])
    for o in placed:
        o.data = o.data.copy()
        o.select_set(True)
    bpy.context.view_layer.objects.active = placed[0]
    bpy.ops.object.join()
    props = bpy.context.view_layer.objects.active
    props.name = f"{NAME}_props"
    return [props]


def add_lighting() -> None:
    scene = bpy.context.scene
    world = bpy.data.worlds.new("sky")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*kit.hex_to_linear("#a9bedb"), 1)
    bg.inputs["Strength"].default_value = 1.4
    scene.world = world
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 4.0
    sun.angle = math.radians(1.2)
    sun.color = (1.0, 0.92, 0.8)
    ob = bpy.data.objects.new("sun", sun)
    # high sun down through the skylight, washing the stone behind the bench
    d = Vector((-0.12, 0.42, -1.0)).normalized()
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(ob)
    for i, (x, y) in enumerate(LIGHTS):
        data = bpy.data.lights.new(f"panel{i}", "AREA")
        data.shape = "RECTANGLE"
        data.size, data.size_y = 1.2, 0.3
        data.energy = 80
        data.color = (1.0, 0.88, 0.74)
        lo = bpy.data.objects.new(f"panel{i}", data)
        lo.location = (x, y, H - 0.02)
        lo.visible_camera = False
        scene.collection.objects.link(lo)


def write_manifest(quality: str, baked: bool, q: dict, scale: float) -> None:
    manifest = {
        "version": 1,
        "quality": quality,
        "baked": baked,
        "lightmapSize": q["size"],
        "lightmapScale": scale,
        "samples": q["samples"],
        "blender": bpy.app.version_string,
        "files": {"glb": f"{NAME}.glb", "props": f"{NAME}_props.glb", "lightmap": f"{NAME}_lightmap.png"},
        "marks": {
            k: {"feet": kit.to_three(v["feet"]), "face": kit.to_three(v["face"]), "seated": bool(v.get("seated"))}
            for k, v in MARKS.items()
        },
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
    kit.reset()

    b = kit.Builder(MATERIALS)
    build_shell(b)
    build_panelling(b)
    build_doors(b)
    build_bench(b)
    build_arms(b)
    build_counsel(b)
    build_lectern(b)
    build_witness(b)
    build_appellant(b)
    build_bar_and_gallery(b)
    room = b.finish(NAME)
    extras = build_extras()
    props = build_props()
    add_lighting()
    kit.configure_cycles(q["samples"])
    kit.lightmap_unwrap(room, q["size"], q["margin"])
    tris = sum(len(p.vertices) - 2 for p in room.data.polygons)
    ptris = sum(len(p.vertices) - 2 for o in props for p in o.data.polygons)
    kit.log(f"room: {tris} triangles; props: {ptris} triangles")

    scale = 1.0
    if not args.no_bake:
        scale = kit.bake_lightmap(room, [extras], q["size"], q["margin"], OUT_GAME, NAME)
    room.data.uv_layers.active = room.data.uv_layers["uv0"]
    kit.export_glb(OUT_GAME / f"{NAME}.glb", [room, extras])
    kit.export_glb(OUT_GAME / f"{NAME}_props.glb", props)
    write_manifest(args.quality, not args.no_bake, q, scale)

    if not args.no_previews:
        fx = bpy.data.materials["fixture"].node_tree.nodes["Principled BSDF"]
        fx.inputs["Emission Color"].default_value = (1, 0.96, 0.9, 1)
        fx.inputs["Emission Strength"].default_value = 6
        cams = CAMERAS
        if args.only:
            keep = args.only.split(",")
            cams = [c for c in CAMERAS if c["name"] in keep]
        kit.render_previews(cams, q["preview_samples"], OUT_PREVIEW, NAME)
    kit.log("done")


if __name__ == "__main__":
    main()
