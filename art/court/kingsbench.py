"""The Court of King's Bench courtroom in the Carrow Law Courts, used for every
stage 3 and 4 trial (docs/HANDOFF.md section 7). The Provincial Court's big
sibling, from the same pieces: pale ash, stone, a lantern of glass over the
bench, tall clerestory windows with low winter sun. A raised bench with the
arms of Northmark on a tall panel, the clerk below, the witness box on the
right, a twelve-seat jury box in two tiers on the left facing it, two counsel
tables, a glass-sided dock for the accused, the bar and five rows of gallery.

    python3 art/court/kingsbench.py [--quality preview|full] [--no-bake] [--no-previews] [--only cams] [--manifest-only]

Writes (then run `node tools/pack.mjs`):
    art/out/tmp/raw/court/kingsbench.glb, kingsbench_props.glb, kingsbench_lightmap.png, kingsbench.json
    art/out/court/kingsbench-<camera>.jpg   previews for review (committed)

Layout (Blender metres, z up), as in the Provincial Court: the bench is at
+y, the public enters at -y. Seen from the gallery the Crown's table is on
the right (+x, nearest the witness box), the defence's on the left with the
jury box beyond it, and the dock behind the defence.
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
import provincial  # noqa: E402  (props: chairs, papers, pens)
from corner import shield_outline, star, wave_band  # noqa: E402  (the Northmark arms)

OUT_GAME = kit.ART / "out" / "tmp" / "raw" / "court"
OUT_PREVIEW = kit.ART / "out" / "court"
NAME = "kingsbench"

QUALITY = provincial.QUALITY

MATERIALS: dict[str, dict] = {
    "ash": {"texture": "ash_veneer", "tile": 1.2, "roughness": 0.45},
    "ash_dark": {"texture": "ash_veneer", "tile": 1.2, "tint": "#b39a7c", "roughness": 0.45},
    "plaster": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#f6f1e8", "roughness": 0.9},
    "stone": {"texture": "large_floor_tiles_02", "tile": 2.4, "tint": "#ebe6dd", "roughness": 0.5},
    "carpet": {"texture": "dirty_carpet", "tile": 1.5, "tint": "#221f27", "even": True, "roughness": 0.95},
    "ceiling": {"color": "#ebe7de", "roughness": 0.9},
    "bronze": {"color": "#9a7444", "roughness": 0.4},
    "silver": {"color": "#d4d1c9", "roughness": 0.35},
    "upholstery": {"color": "#3d302a", "roughness": 0.7},
    "juror": {"color": "#4a3f52", "roughness": 0.8},
    "fabric": {"color": "#4a4f5c", "roughness": 0.85},
    "steel": {"color": "#9a9da2", "roughness": 0.3},
    "dark": {"color": "#2b2a28", "roughness": 0.6},
}
EXTRA_MATERIALS: dict[str, dict] = {
    "glass": {"color": "#dfe9f2", "kind": "glass", "roughness": 0.05},
    "fixture": {"color": "#fffaf0", "kind": "unlit"},
}

# Room extents
X0, X1 = -7.0, 7.0
Y0, Y1 = -10.6, 6.0
H = 6.0
WALL = 0.25
SILL, HEAD = 3.4, 5.7  # clerestory on the right (+x) wall
WELL = 2.6  # the glass lantern over the bench, from here to the back wall
WELL_TOP = 7.4
PANEL_TOP = 5.0

# The bench: higher than the Provincial Court's.
DAIS = 0.9
BENCH_TOP = 1.75
BENCH_X = 3.0
BENCH_Y = 3.2

# Witness box (+x), the witness facing the jury across the room (-x).
WB_X = (3.9, 5.4)
WB_Y = (0.9, 2.4)
WB_FLOOR = 0.35
WB_TOP = 1.4

# The jury box (-x): two tiers of six, facing +x.
JURY_X = (-6.75, -4.45)
JURY_Y = (-1.7, 2.75)
JURY_FRONT = (-5.0, 0.2)  # x of the front row's seats, floor height
JURY_BACK = (-6.0, 0.6)
JURY_SEATS_Y = [2.3 - i * 0.74 for i in range(6)]

TABLE_Y = (-2.65, -1.85)
TABLE_TOP = 0.74
CROWN_X = (0.6, 4.4)
DEFENCE_X = (-4.0, -0.6)

# The dock, behind the defence: glass on three sides above a panelled base.
DOCK_X = (-4.1, -1.7)
DOCK_Y = (-5.7, -4.5)
DOCK_FLOOR = 0.2

BAR_Y = -6.4
GALLERY_ROWS = [-7.3, -8.2, -9.1, -10.0]

MARKS = {
    "judge": {"feet": (0.0, 4.35, DAIS), "face": (0.0, -2.0, 1.5), "seated": True},
    "clerk": {"feet": (-1.2, 2.5, 0.0), "face": (-1.2, -3.0, 1.2), "seated": True},
    "witness": {"feet": (4.75, 1.65, WB_FLOOR), "face": (-1.0, 0.0, 1.6)},
    "crown": {"feet": (2.2, -3.05, 0.0), "face": (0.0, 3.0, 2.0)},
    "crown2": {"feet": (3.6, -3.12, 0.0), "face": (3.3, 3.0, 1.5), "seated": True},
    "defence": {"feet": (-2.2, -3.05, 0.0), "face": (0.0, 3.0, 2.0)},
    "defence2": {"feet": (-1.4, -3.12, 0.0), "face": (-1.2, 3.0, 1.5), "seated": True},
    "accused": {"feet": (-2.9, -5.05, DOCK_FLOOR), "face": (-1.0, 3.0, 1.5), "seated": True},
    "sheriff": {"feet": (-4.75, -5.0, 0.0), "face": (0.0, -1.0, 1.6), "seated": True},
}
# the public gallery's places, for the spectators (court-stage.ts gallerySeats)
MARKS.update(kit.gallery_marks(GALLERY_ROWS, [(X0 + 0.6, -0.8), (0.8, X1 - 0.6)]))
# The twelve jurors, front row first, each turned a little toward the witness.
for _row, (_x, _z) in enumerate((JURY_FRONT, JURY_BACK)):
    for _i, _y in enumerate(JURY_SEATS_Y):
        # `back`: the chair's backrest starts 0.25 m behind the seat's centre
        # (juror_chair); the game keeps the juror clear of it (person.ts)
        MARKS[f"juror{_row * 6 + _i + 1}"] = {"feet": (_x, _y, _z), "face": (4.6, 0.6 + 0.35 * (_y - 0.5), 1.6), "seated": True, "back": 0.25}


def _cam(name, position, target, fov, preview=(1280, 720)):
    return {"name": name, "position": position, "target": target, "fov": fov, "preview": preview}


CAMERAS = [
    _cam("wide", (4.4, -10.0, 3.5), (-0.9, 2.8, 1.4), 50),
    # Close shots are framed for the phone's courtroom strip (about 6:5).
    _cam("judge", (0.3, 1.3, 1.95), (0.0, 4.35, 2.25), 26, (960, 800)),
    _cam("witness", (2.3, 0.2, 1.75), (4.75, 1.65, 1.95), 26, (960, 800)),
    _cam("crown", (1.4, -0.85, 1.6), (2.2, -3.05, 1.5), 30, (960, 800)),
    _cam("defence", (-1.4, -0.85, 1.6), (-2.2, -3.05, 1.5), 30, (960, 800)),
    _cam("crown_cross", (1.7, -3.9, 1.8), (4.75, 1.65, 1.85), 19, (960, 800)),
    _cam("defence_cross", (-2.65, -3.9, 1.82), (4.75, 1.65, 1.85), 14, (960, 800)),
    # the jury box from beside the witness box: both rows, all twelve faces
    _cam("jury", (2.6, 0.5, 1.95), (-5.5, 0.45, 1.35), 31, (960, 800)),
    _cam("dock", (-2.3, -3.35, 1.7), (-2.9, -5.05, 1.35), 30, (960, 800)),
    _cam("gallery", (0.6, 2.8, 2.6), (-0.4, -8.6, 1.0), 42),
    _cam("bench_wide", (0.0, -5.4, 2.1), (0.3, 3.4, 1.9), 42),
    # the bench view (Bench mode): from the judge's chair, just in front of
    # their eyes, out over the well to both counsel tables
    _cam("chair", (0.0, 4.0, 2.2), (0.0, -3.0, 1.35), 40),
    # from the chair, turned to the witness box and the nearer counsel
    _cam("chair_witness", (0.15, 4.0, 2.2), (2.57, 0.94, 1.55), 42),
    # from the chair, turned to the jury box: the charge
    _cam("chair_jury", (-0.15, 4.0, 2.2), (-3.53, 1.88, 1.75), 36),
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


# ---------------------------------------------------------------------------
# The room


def build_shell(b: kit.Builder) -> None:
    b.box("stone", (X0, X1), (Y0, Y1), (-0.1, 0), skip="b")
    # carpet in the gallery, behind the bar
    b.box("carpet", (X0, X1), (Y0, BAR_Y - 0.1), (0, 0.01), skip="b")
    b.box("plaster", (X0 - WALL, X1 + WALL), (Y1, Y1 + WALL), (0, WELL_TOP), skip="sbt")
    # left wall (-x), solid: the jury room is behind it
    b.box("plaster", (X0 - WALL, X0), (Y0, Y1), (0, H), skip="wbt")
    b.box("plaster", (X0, X1), (Y0 - WALL, Y0), (0, H), skip="nbt")
    # right wall (+x), the clerestory band: piers between tall panes
    b.box("plaster", (X1, X1 + WALL), (Y0, Y1), (0, SILL), skip="eb")
    b.box("plaster", (X1, X1 + WALL), (Y0, Y1), (HEAD, H), skip="et")
    y = Y0
    while y < Y1 - 0.1:
        b.box("plaster", (X1, X1 + WALL), (y, min(y + 0.3, Y1)), (SILL, HEAD), skip="e")
        y += 1.8
    b.box("ceiling", (X0, X1), (Y0, WELL), (H, H + 0.15), skip="t")
    # a coffered band of ash beams across the ceiling
    for yb in [Y0 + 1.8 * k for k in range(1, 8)]:
        if yb < WELL - 0.3:
            b.box("ash", (X0, X1), (yb - 0.08, yb + 0.08), (H - 0.3, H), skip="t")
    b.box("plaster", (X0, X1), (WELL, WELL + 0.12), (H, WELL_TOP), skip="nt")
    b.box("plaster", (X0 - WALL, X0), (WELL, Y1), (H, WELL_TOP), skip="wt")
    b.box("plaster", (X1, X1 + WALL), (WELL, Y1), (H, WELL_TOP), skip="et")
    for x0, x1 in ((X0, X0 + 0.03), (X1 - 0.03, X1)):
        b.box("ash", (x0, x1), (Y0, Y1), (0, 0.14), skip="b")
    b.box("ash", (X0, X1), (Y0, Y0 + 0.03), (0, 0.14), skip="nb")


def build_panelling(b: kit.Builder) -> None:
    """Ash panels on the back wall, a taller ash screen behind the judge with
    the arms on it, and panelling down both side walls to the bar."""
    w = 0.92
    x = X0
    while x < X1 - 0.01:
        b.box("ash", (x + 0.008, min(x + w, X1) - 0.008), (Y1 - 0.035, Y1), (0, PANEL_TOP), skip="sb")
        x += w
    b.box("bronze", (X0, X1), (Y1 - 0.045, Y1), (PANEL_TOP, PANEL_TOP + 0.025), skip="s")
    # the judge's screen: a darker panel, proud of the wall, rising higher
    b.box("ash_dark", (-2.0, 2.0), (Y1 - 0.12, Y1 - 0.035), (DAIS, 6.2), skip="b")
    b.box("bronze", (-2.04, 2.04), (Y1 - 0.13, Y1 - 0.035), (6.2, 6.24))
    for x in (-2.0, 2.0):
        b.box("bronze", (x - 0.02, x + 0.02), (Y1 - 0.13, Y1 - 0.035), (DAIS, 6.24))
    for xw, sgn in ((X0, 1), (X1, -1)):
        y = Y1
        while y > BAR_Y:
            y0 = max(y - w, BAR_Y)
            xa, xb = (xw, xw + 0.035) if sgn > 0 else (xw - 0.035, xw)
            b.box("ash", (xa, xb), (y0 + 0.008, y - 0.008), (0, min(PANEL_TOP, SILL - 0.2) if sgn < 0 else PANEL_TOP), skip="b")
            y -= w
    # the judge's door, right of the bench
    dx = (4.0, 4.92)
    b.box("dark", (dx[0] - 0.02, dx[1] + 0.02), (Y1 - 0.04, Y1 - 0.034), (DAIS, DAIS + 2.3), skip="s")
    b.box("ash", (dx[0], dx[1]), (Y1 - 0.06, Y1 - 0.04), (DAIS, DAIS + 2.28), skip="s")
    b.box("steel", (dx[0] + 0.06, dx[0] + 0.09), (Y1 - 0.12, Y1 - 0.06), (DAIS + 0.8, DAIS + 1.3))
    b.box("ash", (BENCH_X + 0.1, 5.2), (4.6, Y1 - 0.035), (0, DAIS), skip="b")
    for k in range(3):
        b.box("ash", (BENCH_X + 0.1, 5.2), (3.5 + k * 0.37, 3.87 + k * 0.37), (0, DAIS * (k + 1) / 4), skip="b")
    # the jury's door in the left wall, behind the box
    jy = (3.4, 4.4)
    b.box("dark", (X0, X0 + 0.04), (jy[0] - 0.02, jy[1] + 0.02), (0, 2.3), skip="w")
    b.box("ash", (X0 + 0.04, X0 + 0.06), jy, (0, 2.28), skip="w")
    b.box("steel", (X0 + 0.06, X0 + 0.12), (jy[0] + 0.06, jy[0] + 0.09), (0.8, 1.3))


def build_doors(b: kit.Builder) -> None:
    for x0, x1 in ((-1.1, -0.02), (0.02, 1.1)):
        b.box("ash", (x0, x1), (Y0, Y0 + 0.04), (0, 2.6), skip="n")
        hx = x1 - 0.12 if x0 < 0 else x0 + 0.09
        b.box("steel", (hx, hx + 0.03), (Y0 + 0.04, Y0 + 0.1), (0.85, 1.5))
    b.box("dark", (-1.18, 1.18), (Y0, Y0 + 0.03), (2.6, 2.68), skip="n")
    for x in (-0.65, 0.65):
        b.box("dark", (x - 0.06, x + 0.06), (Y0 + 0.04, Y0 + 0.045), (1.25, 2.0), skip="n")


def build_bench(b: kit.Builder) -> None:
    bx0, bx1 = -BENCH_X, BENCH_X
    b.box("ash", (bx0, bx1), (BENCH_Y + 0.1, Y1 - 0.035), (0, DAIS), skip="bsn")
    b.box("ash", (bx0, bx1), (BENCH_Y, BENCH_Y + 0.1), (0, BENCH_TOP), skip="b")
    for x0, x1 in ((bx0 - 0.1, bx0), (bx1, bx1 + 0.1)):
        b.box("ash", (x0, x1), (BENCH_Y, BENCH_Y + 0.85), (0, BENCH_TOP), skip="b")
    b.box("ash", (bx0 - 0.12, bx1 + 0.12), (BENCH_Y - 0.08, BENCH_Y + 0.9), (BENCH_TOP, BENCH_TOP + 0.05))
    # vertical ash fins on the bench front, and a bronze line
    for k in range(13):
        x = bx0 + 0.25 + k * (2 * BENCH_X - 0.5) / 12
        b.box("ash_dark", (x - 0.03, x + 0.03), (BENCH_Y - 0.03, BENCH_Y), (0.1, BENCH_TOP - 0.38), skip="s")
    b.box("bronze", (bx0, bx1), (BENCH_Y - 0.004, BENCH_Y), (BENCH_TOP - 0.34, BENCH_TOP - 0.32), skip="s")
    # the judge's high-backed chair
    cx, cy = 0.0, 4.4
    seat = DAIS + 0.5
    b.box("upholstery", (cx - 0.34, cx + 0.34), (cy - 0.3, cy + 0.25), (seat - 0.1, seat))
    b.box("upholstery", (cx - 0.36, cx + 0.36), (cy + 0.25, cy + 0.42), (seat - 0.05, seat + 1.35))
    b.cylinder("steel", (cx, cy, DAIS), 0.04, 0.4, 8)
    b.box("silver", (-1.0, -0.6), (BENCH_Y + 0.3, BENCH_Y + 0.6), (BENCH_TOP + 0.05, BENCH_TOP + 0.07))
    b.box("dark", (1.1, 1.6), (BENCH_Y + 0.6, BENCH_Y + 0.63), (BENCH_TOP + 0.12, BENCH_TOP + 0.42))
    b.box("dark", (1.3, 1.4), (BENCH_Y + 0.63, BENCH_Y + 0.7), (BENCH_TOP + 0.05, BENCH_TOP + 0.14))
    # the clerk's desk below the bench, facing the court
    cy0, cy1 = 1.4, 2.0
    b.box("ash", (-2.4, 2.4), (cy0, cy1), (0, 1.0), skip="b")
    b.box("ash", (-2.46, 2.46), (cy0 - 0.05, cy1 + 0.05), (1.0, 1.04))
    b.box("dark", (-1.75, -1.15), (cy1 - 0.15, cy1 - 0.12), (1.09, 1.42))
    b.box("dark", (-1.5, -1.4), (cy1 - 0.12, cy1 - 0.05), (1.04, 1.1))
    b.box("ash", (1.2, 2.2), (cy0 + 0.05, cy1 - 0.05), (1.04, 1.08))


def build_witness_box(b: kit.Builder) -> None:
    x0, x1 = WB_X
    y0, y1 = WB_Y
    t = 0.07
    b.box("ash", (x0, x1), (y0, y1), (0, WB_FLOOR), skip="b")
    b.box("ash", (x0, x0 + t), (y0, y1), (WB_FLOOR, WB_TOP))
    b.box("ash", (x0 + t, x1), (y0, y0 + t), (WB_FLOOR, WB_TOP))
    b.box("ash", (x0 + t, x1 - 0.6), (y1 - t, y1), (WB_FLOOR, WB_TOP))
    b.box("ash", (x0 - 0.06, x0 + 0.16), (y0 - 0.04, y1 + 0.04), (WB_TOP, WB_TOP + 0.04))
    b.box("ash", (x0 + 0.16, x1 + 0.04), (y0 - 0.04, y0 + 0.12), (WB_TOP, WB_TOP + 0.04))
    b.box("ash", (x0 + 0.16, x1 - 0.6), (y1 - 0.12, y1 + 0.04), (WB_TOP, WB_TOP + 0.04))
    b.box("ash", (x1 - 0.6, x1), (y1, y1 + 0.3), (0, 0.17), skip="b")
    mx, my = x0 + 0.08, 1.8
    top = WB_TOP + 0.04
    b.cylinder("steel", (mx, my, top), 0.035, 0.03, 10)
    b.box("steel", (mx - 0.006, mx + 0.006), (my - 0.006, my + 0.006), (top + 0.03, top + 0.24), skip="b")
    b.box("steel", (mx, mx + 0.14), (my - 0.006, my + 0.006), (top + 0.24, top + 0.252))
    b.cylinder("dark", (mx + 0.15, my, top + 0.225), 0.018, 0.05, 8)


def juror_chair(b: kit.Builder, x: float, y: float, z: float) -> None:
    """A fixed upholstered chair facing +x, a little turned to the witness.
    Drawn facing its own -y, with the backrest at +y; turned so the back is
    behind the juror (-x). It was turned the other way until 1.4.1.0, which
    put the backrest in front of each juror's chest (Kelbo, 8 Dec 2026)."""
    m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(90 + 4), 4, "Z")
    seat = [(-0.24, -0.22), (0.24, -0.22), (0.24, 0.24), (-0.24, 0.24)]
    b.prism("juror", seat, 0.08, m @ Matrix.Translation((0, 0, 0.4)))
    back = m @ Matrix.Translation((0, 0.25, 0.48)) @ Matrix.Rotation(math.radians(-10 + 90), 4, "X")
    b.prism("juror", [(-0.23, 0.0), (0.23, 0.0), (0.21, 0.5), (-0.21, 0.5)], 0.06, back @ Matrix.Translation((0, 0, -0.06)))
    b.prism("steel", [(-0.03, -0.03), (0.03, -0.03), (0.03, 0.03), (-0.03, 0.03)], 0.4, m)
    for side in (-1, 1):
        b.prism("ash", [(side * 0.24 - 0.025, -0.18), (side * 0.24 + 0.025, -0.18), (side * 0.24 + 0.025, 0.22), (side * 0.24 - 0.025, 0.22)], 0.03, m @ Matrix.Translation((0, 0, 0.64)))
        b.prism("steel", [(side * 0.24 - 0.012, 0.0), (side * 0.24 + 0.012, 0.0), (side * 0.24 + 0.012, 0.03), (side * 0.24 - 0.012, 0.03)], 0.16, m @ Matrix.Translation((0, 0, 0.48)))


def build_jury_box(b: kit.Builder) -> None:
    x0, x1 = JURY_X
    y0, y1 = JURY_Y
    fx, fz = JURY_FRONT
    bx, bz = JURY_BACK
    # the tiers: front floor, back floor (a step up)
    b.box("ash", (bx - 0.55, fx - 0.55), (y0, y1), (0, bz), skip="b")
    b.box("ash", (fx - 0.55, x1), (y0, y1), (0, fz), skip="b")
    # the front: a solid ash parapet with a ledge, and both ends
    # low enough that the front row shows from the shoulders up
    top = fz + 0.72
    b.box("ash", (x1 - 0.07, x1), (y0, y1), (fz, top))
    b.box("ash", (x1 - 0.14, x1 + 0.04), (y0 - 0.04, y1 + 0.04), (top, top + 0.04))
    for y, s in ((y0, 1), (y1, -1)):
        ya, yb = (y, y + 0.07) if s > 0 else (y - 0.07, y)
        b.box("ash", (bx - 0.55, x1), (ya, yb), (0, top))
        b.box("ash", (bx - 0.55, x1 + 0.04), (ya - 0.02, yb + 0.02), (top, top + 0.04))
    # a low rail behind the front row, along the step
    b.box("ash", (fx - 0.6, fx - 0.55), (y0 + 0.07, y1 - 0.07), (fz, bz + 0.3))
    for y in JURY_SEATS_Y:
        juror_chair(b, fx, y, fz)
        juror_chair(b, bx, y, bz)
    # a bronze number plate at each end of the box (the box faces the room)
    b.box("bronze", (x1, x1 + 0.005), (y1 - 0.4, y1 - 0.15), (top - 0.25, top - 0.15), skip="w")


def build_arms(b: kit.Builder) -> None:
    rot = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    place = Matrix.Translation((0.0, Y1 - 0.12, 3.9)) @ rot @ Matrix.Scale(1.6, 4)
    b.prism("bronze", shield_outline(), 0.05, place)
    b.prism("silver", wave_band(-0.12, 0.06, 0.035), 0.065, place)
    b.prism("silver", star(0.2, 0.08), 0.065, place @ Matrix.Translation((0, 0.28, 0)))


def build_counsel(b: kit.Builder) -> None:
    provincial.table(b, CROWN_X, TABLE_Y, TABLE_TOP)
    provincial.table(b, DEFENCE_X, TABLE_Y, TABLE_TOP)
    for cx in (2.2, -2.2):
        b.box("ash", (cx - 0.28, cx + 0.28), (-2.45, -2.1), (TABLE_TOP, TABLE_TOP + 0.08))
    for cx in (1.6, -1.6):
        b.cylinder("dark", (cx, -2.0, TABLE_TOP), 0.03, 0.02, 8)
        b.box("dark", (cx - 0.005, cx + 0.005), (-2.0, -1.9), (TABLE_TOP + 0.02, TABLE_TOP + 0.2), skip="b")


def build_dock(b: kit.Builder) -> None:
    """A panelled base with glass above (the glass is an extra), a bench seat
    inside, and a door at the back for the sheriff."""
    x0, x1 = DOCK_X
    y0, y1 = DOCK_Y
    t = 0.07
    b.box("ash", (x0, x1), (y0, y1), (0, DOCK_FLOOR), skip="b")
    for xs, ys in (((x0, x0 + t), (y0, y1)), ((x1 - t, x1), (y0, y1)), ((x0 + t, x1 - t), (y1 - t, y1)), ((x0 + t, x1 - 0.8), (y0, y0 + t))):
        b.box("ash", xs, ys, (DOCK_FLOOR, 1.0))
    for xs, ys in (((x0, x0 + t), (y0, y1)), ((x1 - t, x1), (y0, y1)), ((x0, x1), (y1 - t, y1))):
        b.box("steel", xs, ys, (1.0, 1.03))
        b.box("steel", xs, ys, (2.05, 2.08))
    for x, y in ((x0 + 0.035, y0 + 0.035), (x1 - 0.035, y0 + 0.035), (x0 + 0.035, y1 - 0.035), (x1 - 0.035, y1 - 0.035)):
        b.box("steel", (x - 0.02, x + 0.02), (y - 0.02, y + 0.02), (1.0, 2.08))
    # the bench seat, facing the bench (+y)
    b.box("ash", (x0 + 0.15, x1 - 0.15), (y0 + 0.15, y0 + 0.55), (DOCK_FLOOR + 0.42, DOCK_FLOOR + 0.46))
    b.box("ash", (x0 + 0.15, x1 - 0.15), (y0 + 0.1, y0 + 0.15), (DOCK_FLOOR + 0.46, DOCK_FLOOR + 0.95))
    b.box("ash", (x0 + 0.2, x1 - 0.2), (y0 + 0.2, y0 + 0.5), (DOCK_FLOOR, DOCK_FLOOR + 0.42), skip="b")


def build_bar_and_gallery(b: kit.Builder) -> None:
    top = 0.95
    for x0, x1 in ((X0 + 0.4, -0.6), (0.6, X1 - 0.4)):
        b.box("ash", (x0, x1), (BAR_Y - 0.04, BAR_Y + 0.04), (0, top), skip="b")
        b.box("ash", (x0 - 0.02, x1 + 0.02), (BAR_Y - 0.07, BAR_Y + 0.07), (top, top + 0.04))
    for x0, x1 in ((-0.59, -0.02), (0.02, 0.59)):
        b.box("ash", (x0, x1), (BAR_Y - 0.02, BAR_Y + 0.02), (0.1, top - 0.05))
    for y in GALLERY_ROWS:
        for x0, x1 in ((X0 + 0.6, -0.8), (0.8, X1 - 0.6)):
            seat = 0.45
            b.box("ash", (x0, x1), (y - 0.25, y + 0.2), (seat - 0.05, seat))
            b.box("fabric", (x0 + 0.03, x1 - 0.03), (y - 0.22, y + 0.17), (seat, seat + 0.04))
            b.box("ash", (x0, x1), (y - 0.31, y - 0.25), (seat + 0.05, seat + 0.5))
            for lx in (x0 + 0.06, (x0 + x1) / 2, x1 - 0.06):
                b.box("steel", (lx - 0.02, lx + 0.02), (y - 0.15, y + 0.15), (0, seat - 0.05), skip="bt")


def build_sheriff(b: kit.Builder) -> None:
    x, y = MARKS["sheriff"]["feet"][:2]
    b.box("upholstery", (x - 0.25, x + 0.25), (y - 0.22, y + 0.22), (0.4, 0.48))
    b.box("upholstery", (x - 0.3, x - 0.22), (y - 0.25, y + 0.25), (0.45, 1.0))
    b.box("steel", (x - 0.03, x + 0.03), (y - 0.03, y + 0.03), (0, 0.4), skip="bt")


LIGHTS = [(x, y) for x in (-4.2, 0.0, 4.2) for y in (-9.4, -6.8, -4.2, -1.6, 1.0)]


def build_extras() -> bpy.types.Object:
    b = kit.Builder(EXTRA_MATERIALS)
    b.box("glass", (X1 + 0.12, X1 + 0.13), (Y0, Y1), (SILL, HEAD), skip="tb")
    b.box("glass", (X0, X1), (WELL, Y1), (WELL_TOP - 0.01, WELL_TOP), skip="")
    # the dock's glass, three sides
    x0, x1 = DOCK_X
    y0, y1 = DOCK_Y
    b.box("glass", (x0 + 0.03, x0 + 0.04), (y0, y1), (1.03, 2.05), skip="")
    b.box("glass", (x1 - 0.04, x1 - 0.03), (y0, y1), (1.03, 2.05), skip="")
    b.box("glass", (x0, x1), (y1 - 0.04, y1 - 0.03), (1.03, 2.05), skip="")
    for x, y in LIGHTS:
        b.box("fixture", (x - 0.6, x + 0.6), (y - 0.15, y + 0.15), (H - 0.005, H), skip="t")
    b.box("fixture", (-0.25, 0.25), (Y0 + 0.01, Y0 + 0.05), (2.82, 2.98), skip="n")
    ob = b.finish(f"{NAME}_extras")
    ob.visible_shadow = False
    return ob


def build_props() -> list[bpy.types.Object]:
    src = provincial.load_props()
    place = provincial.place
    placed: list[bpy.types.Object] = []
    for x in (1.4, 3.6, -1.4, -3.4):
        placed += place(src["chair"], (x, -3.1, 0), 180)
    placed += place(src["chair"], (-1.2, 2.45, 0), 0)
    placed += place(src["notepads"], (2.8, -2.3, TABLE_TOP), 8, 0.6)
    placed += place(src["notepads"], (-3.0, -2.25, TABLE_TOP), -5, 0.6)
    placed += place(src["pens"], (1.1, -2.15, TABLE_TOP), 20)
    placed += place(src["pens"], (-1.1, -2.2, TABLE_TOP), -15)
    placed += place(src["binder"], (3.8, -2.25, TABLE_TOP), 95)
    placed += place(src["binder"], (4.1, -2.2, TABLE_TOP), 88)
    placed += place(src["binder"], (-3.6, -2.2, TABLE_TOP), 80)
    placed += place(src["notepads"], (-0.1, 1.75, 1.04), 0, 0.5)
    # a notepad on the jury box ledge for a few of the jurors
    for y in JURY_SEATS_Y[::2]:
        placed += place(src["notepads"], (JURY_X[1] - 0.06, y, JURY_FRONT[1] + 0.76), -90, 0.35)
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
    sun.color = (1.0, 0.9, 0.78)
    ob = bpy.data.objects.new("sun", sun)
    # low sun through the right-hand clerestory, across to the jury box
    d = Vector((-0.86, 0.25, 0.0)).normalized()
    d.z = -math.tan(math.radians(30))
    ob.rotation_euler = d.normalized().to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(ob)
    for i, (x, y) in enumerate(LIGHTS):
        data = bpy.data.lights.new(f"panel{i}", "AREA")
        data.shape = "RECTANGLE"
        data.size, data.size_y = 1.2, 0.3
        data.energy = 85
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
            | ({"back": v["back"]} if "back" in v else {})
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
    build_witness_box(b)
    build_jury_box(b)
    build_arms(b)
    build_counsel(b)
    build_dock(b)
    build_bar_and_gallery(b)
    build_sheriff(b)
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
    kit.export_glb(OUT_GAME / f"{NAME}_props.glb", props, normals=True)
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
