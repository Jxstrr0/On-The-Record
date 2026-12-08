"""The Provincial Court courtroom in the Carrow Law Courts (docs/bible/WORLD.md),
used for every stage 1 and 2 trial. A small modern room: pale ash panelling,
stone floor, a light well over the bench, clerestory glass with low winter
sun. Single bench on a dais with the Northmark arms, the clerk's desk below
it, the witness box to one side, two counsel tables, a bar rail and three
rows of gallery benches.

Builds the room from boxes, places Poly Haven props (chairs, papers, pens),
bakes a Cycles lightmap of the room (lighting only, on uv1; the props cast
shadows into it), exports glbs for the game and renders previews from the
game's fixed cameras.

    python3 art/court/provincial.py [--quality preview|full] [--no-bake] [--no-previews]

Writes (then run `node tools/pack.mjs` to compress them for the game):
    art/out/tmp/raw/court/provincial.glb            static room, uv0 = texture, uv1 = lightmap
    art/out/tmp/raw/court/provincial_props.glb      props, lit live by the game
    art/out/tmp/raw/court/provincial_lightmap.png   light only, divided by `lightmapScale`
    art/out/tmp/raw/court/provincial.json           manifest: cameras and marks (three.js coordinates)
    art/out/court/provincial-<camera>.jpg           Cycles previews for review (committed)

Layout (Blender metres, z up). The bench is at +y; the public enters at -y.
Seen from the gallery, the Crown's table is on the right (+x, nearest the
witness box) and the defence's on the left.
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
from corner import shield_outline, star, wave_band  # noqa: E402  (the Northmark arms)

OUT_GAME = kit.ART / "out" / "tmp" / "raw" / "court"
OUT_PREVIEW = kit.ART / "out" / "court"
NAME = "provincial"

QUALITY = {
    # lightmap px, bake samples, island margin px, preview samples
    "preview": {"size": 2048, "samples": 128, "margin": 3, "preview_samples": 48},
    "full": {"size": 2048, "samples": 512, "margin": 4, "preview_samples": 96},
}

MATERIALS: dict[str, dict] = {
    "ash": {"texture": "ash_veneer", "tile": 1.2, "roughness": 0.45},
    "plaster": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#f6f1e8", "roughness": 0.9},
    "stone": {"texture": "large_floor_tiles_02", "tile": 2.4, "tint": "#efebe4", "roughness": 0.5},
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
X0, X1 = -5.5, 5.5
Y0, Y1 = -7.6, 5.0
H = 5.2
WALL = 0.25
SILL, HEAD = 3.2, 4.9  # clerestory band on the left (-x) wall
WELL = 2.4  # light well over the bench, from here to the back wall
WELL_TOP = 6.2
PANEL_TOP = 4.4

# The bench: dais and desk. The judge's eyes sit about 0.45 m above the desk,
# so their head and shoulders show over it from the floor of the court.
DAIS = 0.7
BENCH_TOP = 1.5
BENCH_X = 2.4  # half width
BENCH_Y = 2.3  # front face

# Witness box (+x side), the witness facing across the room (-x).
WB_X = (3.0, 4.5)
WB_Y = (0.5, 1.9)
WB_FLOOR = 0.3
WB_TOP = 1.35

# Counsel tables, facing the bench.
TABLE_Y = (-1.95, -1.15)
TABLE_TOP = 0.74
CROWN_X = (0.55, 4.1)
DEFENCE_X = (-4.1, -0.55)

BAR_Y = -3.3  # bar rail between the well and the gallery
GALLERY_ROWS = [-4.3, -5.4, -6.5]

# Where people stand or sit: feet (for seated people, the middle of the
# chair seat), the point they face, and whether they sit (the game then
# uses the seated clip).
MARKS = {
    "judge": {"feet": (0.0, 3.42, DAIS), "face": (0.0, -2.0, 1.5), "seated": True},
    "clerk": {"feet": (-1.0, 1.75, 0.0), "face": (-1.0, -3.0, 1.2), "seated": True},
    "witness": {"feet": (3.85, 1.2, WB_FLOOR), "face": (-0.5, -1.0, 1.6)},
    "crown": {"feet": (2.0, -2.35, 0.0), "face": (0.0, 3.0, 2.0)},
    "crown2": {"feet": (3.3, -2.42, 0.0), "face": (3.0, 3.0, 1.5), "seated": True},
    "defence": {"feet": (-2.0, -2.35, 0.0), "face": (0.0, 3.0, 2.0)},
    "defence2": {"feet": (-1.3, -2.42, 0.0), "face": (-1.0, 3.0, 1.5), "seated": True},
    "accused": {"feet": (-3.3, -2.42, 0.0), "face": (-3.0, 3.0, 1.5), "seated": True},
    "sheriff": {"feet": (-4.85, 0.2, 0.0), "face": (0.0, -1.0, 1.6), "seated": True},
}
# the public gallery's places, for the spectators (court-stage.ts gallerySeats)
MARKS.update(kit.gallery_marks(GALLERY_ROWS, [(X0 + 0.5, -0.75), (0.75, X1 - 0.5)]))

def mark_eye(name: str) -> tuple[float, float, float]:
    """Roughly where a person's eyes are at a mark (for aiming cameras)."""
    x, y, z = MARKS[name]["feet"]
    return (x, y, z + 1.6)


# Fixed cameras. fov is vertical at 16:9; the game widens it on a portrait
# phone so the subject still fits. `preview` is the review picture size.
def _cam(name, position, target, fov, preview=(1280, 720)):
    return {"name": name, "position": position, "target": target, "fov": fov, "preview": preview}


CAMERAS = [
    _cam("wide", (3.2, -7.2, 3.0), (-0.4, 2.2, 1.2), 50),
    # Close shots are framed for the phone's courtroom strip (about 6:5).
    _cam("judge", (0.3, 0.9, 1.65), (0.0, 3.42, 1.9), 26, (960, 800)),
    _cam("witness", (1.6, 0.1, 1.65), (3.85, 1.2, 1.85), 26, (960, 800)),
    _cam("crown", (1.3, -0.2, 1.6), (2.0, -2.35, 1.5), 30, (960, 800)),
    _cam("defence", (-1.3, -0.2, 1.6), (-2.0, -2.35, 1.5), 30, (960, 800)),
    # over the questioning lawyer's shoulder at the witness
    _cam("crown_cross", (1.55, -3.15, 1.78), (3.85, 1.2, 1.75), 19, (960, 800)),
    _cam("defence_cross", (-2.45, -3.15, 1.8), (3.85, 1.2, 1.75), 14, (960, 800)),
    _cam("gallery", (0.6, 2.0, 2.4), (-0.4, -5.6, 1.0), 42),
    _cam("bench_wide", (0.0, -3.9, 1.9), (0.3, 2.6, 1.5), 42),
    # the bench view (Bench mode): from the judge's chair, just in front of
    # their eyes, out over the well to both counsel tables
    _cam("chair", (0.0, 3.25, 2.0), (0.0, -2.4, 1.25), 42),
    # from the chair, turned to the witness box and the nearer counsel
    _cam("chair_witness", (0.15, 3.25, 2.0), (2.57, 0.04, 1.45), 42),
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
    # back wall (behind the bench), up to the light well's glass
    b.box("plaster", (X0 - WALL, X1 + WALL), (Y1, Y1 + WALL), (0, WELL_TOP), skip="sbt")
    # right wall
    b.box("plaster", (X1, X1 + WALL), (Y0, Y1), (0, H), skip="ebt")
    # front wall (the public's end), with the double doors as a recess
    b.box("plaster", (X0, X1), (Y0 - WALL, Y0), (0, H), skip="nbt")
    # left wall, clerestory band
    b.box("plaster", (X0 - WALL, X0), (Y0, Y1), (0, SILL), skip="wb")
    b.box("plaster", (X0 - WALL, X0), (Y0, Y1), (HEAD, H), skip="wt")
    y = Y0
    while y < Y1 - 0.1:
        b.box("plaster", (X0 - WALL, X0), (y, min(y + 0.18, Y1)), (SILL, HEAD), skip="w")
        y += 1.5
    b.box("ceiling", (X0, X1), (Y0, WELL), (H, H + 0.15), skip="t")
    b.box("plaster", (X0, X1), (WELL, WELL + 0.12), (H, WELL_TOP), skip="nt")
    b.box("plaster", (X0 - WALL, X0), (WELL, Y1), (H, WELL_TOP), skip="wt")
    b.box("plaster", (X1, X1 + WALL), (WELL, Y1), (H, WELL_TOP), skip="et")
    # ash skirting all round
    b.box("ash", (X0, X0 + 0.03), (Y0, Y1), (0, 0.12), skip="wb")
    b.box("ash", (X1 - 0.03, X1), (Y0, Y1), (0, 0.12), skip="eb")
    b.box("ash", (X0, X1), (Y0, Y0 + 0.03), (0, 0.12), skip="nb")


def build_panelling(b: kit.Builder) -> None:
    """Vertical ash panels on the back wall and the first stretch of the
    right wall, with shadow gaps and a bronze reveal on top."""
    w = 0.92
    x = X0
    while x < X1 - 0.01:
        b.box("ash", (x + 0.008, min(x + w, X1) - 0.008), (Y1 - 0.035, Y1), (0, PANEL_TOP), skip="sb")
        x += w
    b.box("bronze", (X0, X1), (Y1 - 0.045, Y1), (PANEL_TOP, PANEL_TOP + 0.025), skip="s")
    # right wall, from the back wall to past the witness box
    y = Y1
    while y > -0.6:
        b.box("ash", (X1 - 0.035, X1), (max(y - w, -0.6) + 0.008, y - 0.008), (0, PANEL_TOP), skip="eb")
        y -= w
    b.box("bronze", (X1 - 0.045, X1), (-0.6, Y1), (PANEL_TOP, PANEL_TOP + 0.025), skip="e")
    # the judge's door, in the panelling behind the witness box
    dx = (3.7, 4.62)
    b.box("dark", (dx[0] - 0.02, dx[1] + 0.02), (Y1 - 0.04, Y1 - 0.034), (DAIS, DAIS + 2.2), skip="s")
    b.box("ash", (dx[0], dx[1]), (Y1 - 0.06, Y1 - 0.04), (DAIS, DAIS + 2.18), skip="s")
    b.box("steel", (dx[0] + 0.06, dx[0] + 0.09), (Y1 - 0.12, Y1 - 0.06), (DAIS + 0.75, DAIS + 1.25))
    # landing and two steps up to that door, beside the dais
    b.box("ash", (BENCH_X + 0.1, 4.8), (3.4, Y1 - 0.035), (0, DAIS), skip="b")
    b.box("ash", (BENCH_X + 0.1, 4.8), (2.95, 3.4), (0, DAIS * 2 / 3), skip="b")
    b.box("ash", (BENCH_X + 0.1, 4.8), (2.5, 2.95), (0, DAIS / 3), skip="b")


def build_doors(b: kit.Builder) -> None:
    """The public's double doors in the front wall, and the exit sign above."""
    for x0, x1 in ((-1.0, -0.02), (0.02, 1.0)):
        b.box("ash", (x0, x1), (Y0, Y0 + 0.04), (0, 2.4), skip="n")
        hx = x1 - 0.12 if x0 < 0 else x0 + 0.09
        b.box("steel", (hx, hx + 0.03), (Y0 + 0.04, Y0 + 0.1), (0.8, 1.4))
    b.box("dark", (-1.08, 1.08), (Y0, Y0 + 0.03), (2.4, 2.48), skip="n")
    # small glass vision panels read as dark slots from inside
    for x in (-0.6, 0.6):
        b.box("dark", (x - 0.06, x + 0.06), (Y0 + 0.04, Y0 + 0.045), (1.2, 1.9), skip="n")


def build_bench(b: kit.Builder) -> None:
    bx0, bx1 = -BENCH_X, BENCH_X
    b.box("ash", (bx0, bx1), (BENCH_Y + 0.1, Y1 - 0.035), (0, DAIS), skip="bsn")
    b.box("ash", (bx0, bx1), (BENCH_Y, BENCH_Y + 0.1), (0, BENCH_TOP), skip="b")
    b.box("ash", (bx0 - 0.1, bx0), (BENCH_Y, BENCH_Y + 0.8), (0, BENCH_TOP), skip="b")
    b.box("ash", (bx1, bx1 + 0.1), (BENCH_Y, BENCH_Y + 0.8), (0, BENCH_TOP), skip="b")
    b.box("ash", (bx0 - 0.12, bx1 + 0.12), (BENCH_Y - 0.08, BENCH_Y + 0.85), (BENCH_TOP, BENCH_TOP + 0.05))
    # a thin bronze line along the bench front
    b.box("bronze", (bx0, bx1), (BENCH_Y - 0.004, BENCH_Y), (BENCH_TOP - 0.32, BENCH_TOP - 0.3), skip="s")
    # judge's high-backed chair
    cx, cy = 0.0, 3.45
    seat = DAIS + 0.5
    b.box("upholstery", (cx - 0.32, cx + 0.32), (cy - 0.3, cy + 0.25), (seat - 0.1, seat))
    b.box("upholstery", (cx - 0.34, cx + 0.34), (cy + 0.25, cy + 0.4), (seat - 0.05, seat + 1.25))
    b.cylinder("steel", (cx, cy, DAIS), 0.04, 0.4, 8)
    # papers and a monitor on the bench
    b.box("silver", (-0.9, -0.5), (BENCH_Y + 0.3, BENCH_Y + 0.6), (BENCH_TOP + 0.05, BENCH_TOP + 0.07))
    # (the monitor sits well to the judge's left, clear of every shot of them)
    b.box("dark", (1.0, 1.5), (BENCH_Y + 0.55, BENCH_Y + 0.58), (BENCH_TOP + 0.12, BENCH_TOP + 0.42))
    b.box("dark", (1.2, 1.3), (BENCH_Y + 0.58, BENCH_Y + 0.65), (BENCH_TOP + 0.05, BENCH_TOP + 0.14))
    # clerk's desk, below the bench and facing the court
    cy0, cy1 = 0.6, 1.2
    b.box("ash", (-2.0, 2.0), (cy0, cy1), (0, 0.98), skip="b")
    b.box("ash", (-2.06, 2.06), (cy0 - 0.05, cy1 + 0.05), (0.98, 1.02))
    b.box("dark", (-1.55, -0.95), (cy1 - 0.15, cy1 - 0.12), (1.07, 1.4))
    b.box("dark", (-1.3, -1.2), (cy1 - 0.12, cy1 - 0.05), (1.02, 1.08))
    # the exhibits shelf at the clerk's right hand
    b.box("ash", (1.2, 1.9), (cy0 + 0.05, cy1 - 0.05), (1.02, 1.06))


def build_witness_box(b: kit.Builder) -> None:
    x0, x1 = WB_X
    y0, y1 = WB_Y
    t = 0.07
    b.box("ash", (x0, x1), (y0, y1), (0, WB_FLOOR), skip="b")
    # the open side faces the room (-x); a rail on three sides, a gap at the back to step in
    b.box("ash", (x0, x0 + t), (y0, y1), (WB_FLOOR, WB_TOP))
    b.box("ash", (x0 + t, x1), (y0, y0 + t), (WB_FLOOR, WB_TOP))
    b.box("ash", (x0 + t, x1 - 0.6), (y1 - t, y1), (WB_FLOOR, WB_TOP))
    b.box("ash", (x0 - 0.06, x0 + 0.16), (y0 - 0.04, y1 + 0.04), (WB_TOP, WB_TOP + 0.04))
    b.box("ash", (x0 + 0.16, x1 + 0.04), (y0 - 0.04, y0 + 0.12), (WB_TOP, WB_TOP + 0.04))
    b.box("ash", (x0 + 0.16, x1 - 0.6), (y1 - 0.12, y1 + 0.04), (WB_TOP, WB_TOP + 0.04))
    b.box("ash", (x1 - 0.6, x1), (y1, y1 + 0.3), (0, 0.15), skip="b")
    # microphone on the front rail, pointing at the witness
    mx, my = x0 + 0.08, 1.35
    top = WB_TOP + 0.04
    b.cylinder("steel", (mx, my, top), 0.035, 0.03, 10)
    b.box("steel", (mx - 0.006, mx + 0.006), (my - 0.006, my + 0.006), (top + 0.03, top + 0.24), skip="b")
    b.box("steel", (mx, mx + 0.14), (my - 0.006, my + 0.006), (top + 0.24, top + 0.252))
    b.cylinder("dark", (mx + 0.15, my, top + 0.225), 0.018, 0.05, 8)


def build_arms(b: kit.Builder) -> None:
    cx, cz = 0.0, 3.25
    s = 1.3
    wall = Y1 - 0.035
    rot = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    place = Matrix.Translation((cx, wall, cz)) @ rot @ Matrix.Scale(s, 4)
    b.prism("bronze", shield_outline(), 0.05, place)
    b.prism("silver", wave_band(-0.12, 0.06, 0.035), 0.065, place)
    b.prism("silver", star(0.2, 0.08), 0.065, place @ Matrix.Translation((0, 0.28, 0)))


def table(b: kit.Builder, xs: tuple[float, float], ys: tuple[float, float], top: float) -> None:
    x0, x1 = xs
    y0, y1 = ys
    b.box("ash", (x0, x1), (y0, y1), (top - 0.04, top))
    # modesty panel on the bench side, steel legs
    b.box("ash", (x0 + 0.05, x1 - 0.05), (y1 - 0.03, y1), (0.25, top - 0.04))
    for lx in (x0 + 0.08, x1 - 0.08):
        for ly in (y0 + 0.08, y1 - 0.08):
            b.box("steel", (lx - 0.025, lx + 0.025), (ly - 0.025, ly + 0.025), (0, top - 0.04), skip="bt")


def build_counsel(b: kit.Builder) -> None:
    table(b, CROWN_X, TABLE_Y, TABLE_TOP)
    table(b, DEFENCE_X, TABLE_Y, TABLE_TOP)
    # a low lectern on each table, for notes when standing
    for cx in (2.0, -2.0):
        b.box("ash", (cx - 0.28, cx + 0.28), (-1.75, -1.4), (TABLE_TOP, TABLE_TOP + 0.08))
        b.box("dark", (cx - 0.05, cx + 0.05), (-1.3, -1.25), (TABLE_TOP, TABLE_TOP + 0.03))
    # small microphones
    for cx in (1.5, -1.5):
        b.cylinder("dark", (cx, -1.3, TABLE_TOP), 0.03, 0.02, 8)
        b.box("dark", (cx - 0.005, cx + 0.005), (-1.3, -1.2), (TABLE_TOP + 0.02, TABLE_TOP + 0.2), skip="b")


def build_bar_and_gallery(b: kit.Builder) -> None:
    # the bar: solid ash panel with a gate in the middle
    top = 0.92
    for x0, x1 in ((X0 + 0.4, -0.55), (0.55, X1 - 0.4)):
        b.box("ash", (x0, x1), (BAR_Y - 0.04, BAR_Y + 0.04), (0, top), skip="b")
        b.box("ash", (x0 - 0.02, x1 + 0.02), (BAR_Y - 0.07, BAR_Y + 0.07), (top, top + 0.04))
    for x0, x1 in ((-0.54, -0.02), (0.02, 0.54)):
        b.box("ash", (x0, x1), (BAR_Y - 0.02, BAR_Y + 0.02), (0.1, top - 0.05))
    # gallery benches: an aisle down the middle
    for y in GALLERY_ROWS:
        for x0, x1 in ((X0 + 0.5, -0.75), (0.75, X1 - 0.5)):
            seat = 0.45
            b.box("ash", (x0, x1), (y - 0.25, y + 0.2), (seat - 0.05, seat))
            b.box("fabric", (x0 + 0.03, x1 - 0.03), (y - 0.22, y + 0.17), (seat, seat + 0.04))
            # backrest on the public's side (they face the bench, +y)
            b.box("ash", (x0, x1), (y - 0.31, y - 0.25), (seat + 0.05, seat + 0.5))
            for lx in (x0 + 0.06, (x0 + x1) / 2, x1 - 0.06):
                b.box("steel", (lx - 0.02, lx + 0.02), (y - 0.15, y + 0.15), (0, seat - 0.05), skip="bt")


def build_sheriff(b: kit.Builder) -> None:
    """The sheriff's chair and a small table by the left wall."""
    x, y = MARKS["sheriff"]["feet"][:2]
    b.box("upholstery", (x - 0.25, x + 0.25), (y - 0.22, y + 0.22), (0.4, 0.48))
    b.box("upholstery", (x - 0.3, x - 0.22), (y - 0.25, y + 0.25), (0.45, 1.0))
    b.box("steel", (x - 0.03, x + 0.03), (y - 0.03, y + 0.03), (0, 0.4), skip="bt")


def build_extras() -> bpy.types.Object:
    b = kit.Builder(EXTRA_MATERIALS)
    b.box("glass", (X0 - 0.13, X0 - 0.12), (Y0, Y1), (SILL, HEAD), skip="tb")
    b.box("glass", (X0, X1), (WELL, Y1), (WELL_TOP - 0.01, WELL_TOP), skip="")
    for x, y in LIGHTS:
        b.box("fixture", (x - 0.6, x + 0.6), (y - 0.15, y + 0.15), (H - 0.005, H), skip="t")
    # exit sign over the doors (lit)
    b.box("fixture", (-0.25, 0.25), (Y0 + 0.01, Y0 + 0.05), (2.62, 2.78), skip="n")
    ob = b.finish(f"{NAME}_extras")
    ob.visible_shadow = False
    return ob


# ---------------------------------------------------------------------------
# Props (Poly Haven, CC0; each listed in CREDITS.md). Lit live in the game.

# asset, and the share of its triangles to keep (small props are seen from
# metres away; the phone budget is about 200,000 triangles on screen)
PROPS = {
    "chair": ("modern_arm_chair_01", 0.45),
    "notepads": ("office_notepads", 1.0),
    "pens": ("stationery_supplies", 0.35),
    "binder": ("binder_notebook", 0.12),
}


def decimate(objs: list[bpy.types.Object], ratio: float) -> None:
    if ratio >= 1:
        return
    for o in objs:
        mod = o.modifiers.new("decimate", "DECIMATE")
        mod.ratio = ratio
        kit.select_only(o)
        bpy.ops.object.modifier_apply(modifier=mod.name)


def place(objs: list[bpy.types.Object], at: tuple[float, float, float], turn_deg: float, scale: float = 1.0) -> list[bpy.types.Object]:
    """Linked copies of a prop's meshes at a spot, turned about z."""
    out = []
    m = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn_deg), 4, "Z") @ Matrix.Scale(scale, 4)
    for o in objs:
        c = o.copy()
        bpy.context.scene.collection.objects.link(c)
        c.matrix_world = m
        out.append(c)
    return out


# Poly Haven's loose sheets are flat planes at height 0. Laid straight on a
# table they share its surface, and the two fight over every pixel: the
# baked-dark table under a sheet shows through it as black flecks, a noisy
# black-and-white smear from across the room. Raised this far (template
# metres, before place() scales them; 1 to 2 mm in the room) they sit just
# clear of it.
PAPER_LIFT = 0.003

# The writing things laid on a counsel table: piece of stationery_supplies,
# where its middle goes (template metres, along the pen and across it).
# The asset itself floats its pens in a stack over a pencil cup sunk to its
# rim, which reads as clutter hovering over the table.
DESK_SET = {
    "pen_blue": (-0.07, -0.03),
    "pen_fancy": (-0.06, -0.055),
    "pencil_new_a": (-0.07, -0.08),
    "eraser": (0.06, -0.06),
}


def lay_out(objs: list[bpy.types.Object], layout: dict[str, tuple[float, float]]) -> list[bpy.types.Object]:
    """Keep the pieces named in `layout` (by the end of their name), each
    lying on z = 0 with its middle at the given spot; drop the rest."""
    kept = []
    for o in objs:
        spot = next((xy for key, xy in layout.items() if o.name.endswith(key)), None)
        if spot is None:
            bpy.data.objects.remove(o)
            continue
        vs = [v.co for v in o.data.vertices]
        lo = Vector((min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs)))
        hi = Vector((max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs)))
        mid = (lo + hi) / 2
        o.data.transform(Matrix.Translation((spot[0] - mid.x, spot[1] - mid.y, -lo.z)))
        kept.append(o)
    return kept


def rest(objs: list[bpy.types.Object], lift: float = 0.0) -> None:
    """Move a prop's meshes together so its lowest point is at z = lift."""
    low = min(v.co.z for o in objs for v in o.data.vertices)
    for o in objs:
        o.data.transform(Matrix.Translation((0, 0, lift - low)))


def load_props() -> dict[str, list[bpy.types.Object]]:
    """Import the props once, as templates for place(), each sitting on z = 0.
    Shared with the King's Bench and the Court of Appeal."""
    src = {}
    for key, (asset, keep) in PROPS.items():
        src[key] = kit.import_model(kit.polyhaven_model(asset))
        decimate(src[key], keep)
    src["pens"] = lay_out(src["pens"], DESK_SET)
    rest(src["notepads"], PAPER_LIFT)
    rest(src["binder"])
    return src


def build_props() -> list[bpy.types.Object]:
    src = load_props()
    # The chair model faces -y; centre it on its footprint.
    placed: list[bpy.types.Object] = []
    # counsel chairs (behind the tables, facing the bench: turn 180)
    for x in (1.3, 3.3, -1.3, -3.3):
        placed += place(src["chair"], (x, -2.4, 0), 180)
    # clerk's chair, facing the court
    placed += place(src["chair"], (-1.0, 1.7, 0), 0)
    # papers and pens on the tables
    placed += place(src["notepads"], (2.6, -1.6, TABLE_TOP), 8, 0.6)
    placed += place(src["notepads"], (-2.8, -1.55, TABLE_TOP), -5, 0.6)
    placed += place(src["pens"], (1.0, -1.45, TABLE_TOP), 20)
    placed += place(src["pens"], (-1.1, -1.5, TABLE_TOP), -15)
    placed += place(src["binder"], (3.4, -1.55, TABLE_TOP), 95)
    placed += place(src["binder"], (-3.5, -1.5, TABLE_TOP), 80)
    placed += place(src["notepads"], (-0.1, 0.95, 1.02), 0, 0.5)
    # the originals were only templates
    for objs in src.values():
        for o in objs:
            bpy.data.objects.remove(o)
    # one object per material keeps the draw calls down
    kit.select_only(placed[0])
    for o in placed:
        o.data = o.data.copy()
        o.select_set(True)
    bpy.context.view_layer.objects.active = placed[0]
    bpy.ops.object.join()
    props = bpy.context.view_layer.objects.active
    props.name = f"{NAME}_props"
    return [props]


# ---------------------------------------------------------------------------
# Light

LIGHTS = [(x, y) for x in (-3.3, 0.0, 3.3) for y in (-6.4, -4.0, -1.6, 0.9)]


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
    d = Vector((0.86, 0.3, 0.0)).normalized()
    d.z = -math.tan(math.radians(32))
    ob.rotation_euler = d.normalized().to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(ob)

    for i, (x, y) in enumerate(LIGHTS):
        data = bpy.data.lights.new(f"panel{i}", "AREA")
        data.shape = "RECTANGLE"
        data.size, data.size_y = 1.2, 0.3
        data.energy = 70
        data.color = (1.0, 0.88, 0.74)
        lo = bpy.data.objects.new(f"panel{i}", data)
        lo.location = (x, y, H - 0.02)
        lo.visible_camera = False
        scene.collection.objects.link(lo)


# ---------------------------------------------------------------------------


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
                # the shape the shot was framed for (the game adapts it)
                "aspect": round(c["preview"][0] / c["preview"][1], 4),
            }
            for c in CAMERAS
        ],
    }
    (OUT_GAME / f"{NAME}.json").write_text(json.dumps(manifest, indent=2) + "\n")


def main() -> None:
    args = parse_args()
    if args.manifest_only:
        # Marks and cameras only: keep the last bake's scale.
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
    build_arms(b)
    build_counsel(b)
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
        # props stay visible in the bake so they cast shadows into the room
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
