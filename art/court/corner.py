"""Pipeline proof: one corner of a Provincial Court courtroom in the Carrow
Law Courts (docs/bible/WORLD.md). Pale ash panelling, stone floor, a light
well over the bench and clerestory glass with low winter sun.

Builds the room from boxes, bakes a Cycles lightmap (lighting only, on uv1),
exports a glb for the game and renders preview pictures from the game's
fixed cameras.

    python3 art/court/corner.py [--quality preview|full] [--no-bake] [--no-previews]

(or `blender -b -P art/court/corner.py -- --quality preview`)

Writes (then run `node tools/pack.mjs` to compress them for the game):
    art/out/tmp/raw/court/corner.glb            static room, uv0 = texture, uv1 = lightmap
    art/out/tmp/raw/court/corner_lightmap.png   light only, divided by `lightmapScale`
    art/out/tmp/raw/court/corner.json           manifest: scale, cameras (three.js coordinates)
    art/out/court/corner-<camera>.jpg           Cycles previews for review (committed)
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
import kit  # noqa: E402

ROOT = kit.ART.parent
# Raw exports; tools/pack.mjs compresses them into public/proof/court/.
OUT_GAME = kit.ART / "out" / "tmp" / "raw" / "court"
OUT_PREVIEW = kit.ART / "out" / "court"

QUALITY = {
    # lightmap px, bake samples, island margin px, preview samples
    "preview": {"size": 1024, "samples": 128, "margin": 3, "preview_samples": 48},
    "full": {"size": 2048, "samples": 512, "margin": 5, "preview_samples": 96},
}

# Surfaces. `tile` is how many metres one copy of the texture covers.
# Nothing baked is metallic: the bake keeps diffuse light only, so a metal
# would come out black. (The game draws these unlit anyway.)
# Every Poly Haven texture here is listed in CREDITS.md.
MATERIALS: dict[str, dict] = {
    "ash": {"texture": "ash_veneer", "tile": 1.2, "roughness": 0.45},
    "plaster": {"texture": "plastered_wall_04", "tile": 3.0, "tint": "#f6f1e8", "roughness": 0.9},
    "stone": {"texture": "large_floor_tiles_02", "tile": 2.4, "tint": "#efebe4", "roughness": 0.5},
    "ceiling": {"color": "#ebe7de", "roughness": 0.9},
    "bronze": {"color": "#9a7444", "roughness": 0.4},
    "silver": {"color": "#d4d1c9", "roughness": 0.35},
    "upholstery": {"color": "#3d302a", "roughness": 0.7},
    "steel": {"color": "#9a9da2", "roughness": 0.3},
}
# Not baked: drawn by the game on top of the room.
EXTRA_MATERIALS: dict[str, dict] = {
    "glass": {"color": "#dfe9f2", "kind": "glass", "roughness": 0.05},
    "fixture": {"color": "#fffaf0", "kind": "unlit"},
}

# Room extents (Blender metres, z up). The camera side (-y) is the well of
# the court, where counsel sit; the bench and witness box are along +y.
X0, X1 = -5.0, 4.0
Y0, Y1 = -5.5, 4.2
H = 5.2  # ceiling
WALL = 0.25
SILL, HEAD = 3.2, 4.9  # clerestory on the left wall
WELL = 3.4  # light well over the bench, from here to the back wall
WELL_TOP = 6.2

# Fixed cameras (Blender coordinates). fov is vertical, in degrees.
CAMERAS = [
    {"name": "counsel", "position": (1.35, -3.9, 1.3), "target": (1.0, 2.2, 1.45), "fov": 27, "preview": (720, 1280)},
    {"name": "close", "position": (0.95, -0.7, 1.78), "target": (1.0, 2.25, 1.86), "fov": 24, "preview": (720, 1280)},
    {"name": "wide", "position": (3.5, -4.95, 2.0), "target": (-1.0, 2.6, 1.75), "fov": 50, "preview": (1280, 720)},
]
# Where the witness stands (feet), facing the court (-y).
WITNESS = (1.0, 2.25, 0.3)


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--quality", choices=list(QUALITY), default="preview")
    p.add_argument("--no-bake", action="store_true", help="skip the lightmap (geometry checks)")
    p.add_argument("--no-previews", action="store_true")
    return p.parse_args(argv)


# ---------------------------------------------------------------------------
# The room


def build_shell(b: kit.Builder) -> None:
    # floor and the slab under the light well's glass
    b.box("stone", (X0, X1), (Y0, Y1), (-0.1, 0), skip="b")
    # back wall: plaster up to the light well's glass
    b.box("plaster", (X0 - WALL, X1 + WALL), (Y1, Y1 + WALL), (0, WELL_TOP), skip="sbt")
    # right and front walls
    b.box("plaster", (X1, X1 + WALL), (Y0, Y1), (0, H), skip="ebt")
    b.box("plaster", (X0, X1), (Y0 - WALL, Y0), (0, H), skip="nbt")
    # left wall, with a band of clerestory windows (holes; glass is an extra)
    b.box("plaster", (X0 - WALL, X0), (Y0, Y1), (0, SILL), skip="wb")
    b.box("plaster", (X0 - WALL, X0), (Y0, Y1), (HEAD, H), skip="wt")
    y = Y0
    while y < Y1 - 0.1:
        b.box("plaster", (X0 - WALL, X0), (y, min(y + 0.18, Y1)), (SILL, HEAD), skip="w")
        y += 1.45
    # ceiling, stopping at the light well
    b.box("ceiling", (X0, X1), (Y0, WELL), (H, H + 0.15), skip="t")
    # light well: its front face rises from the ceiling to the glass
    b.box("plaster", (X0, X1), (WELL, WELL + 0.12), (H, WELL_TOP), skip="nt")
    b.box("plaster", (X0 - WALL, X0), (WELL, Y1), (H, WELL_TOP), skip="wt")
    b.box("plaster", (X1, X1 + WALL), (WELL, Y1), (H, WELL_TOP), skip="et")
    # low ash skirting along the left wall
    b.box("ash", (X0, X0 + 0.03), (Y0, Y1), (0, 0.12), skip="wb")


def build_panelling(b: kit.Builder) -> None:
    """Vertical ash panels on the back wall, with shadow gaps between them."""
    top = 4.4
    x = X0
    w = 0.9
    while x < X1 - 0.01:
        b.box("ash", (x + 0.008, min(x + w, X1) - 0.008), (Y1 - 0.035, Y1), (0, top), skip="sb")
        x += w
    # thin bronze reveal at the panel tops
    b.box("bronze", (X0, X1), (Y1 - 0.045, Y1), (top, top + 0.025), skip="s")


def build_bench(b: kit.Builder) -> None:
    """The judge's bench on a raised dais, with the clerk's desk in front."""
    bx0, bx1 = -4.0, -0.6
    dais = 0.7
    top = 1.95
    # (no front face: the bench front covers it, and two faces in one place flicker)
    b.box("ash", (bx0, bx1), (2.3, Y1 - 0.035), (0, dais), skip="bsn")
    # bench front and ends
    b.box("ash", (bx0, bx1), (2.2, 2.3), (0, top), skip="b")
    b.box("ash", (bx0 - 0.1, bx0), (2.2, 3.0), (0, top), skip="b")
    b.box("ash", (bx1, bx1 + 0.1), (2.2, 3.0), (0, top), skip="b")
    # bench top, overhanging the front a little
    b.box("ash", (bx0 - 0.12, bx1 + 0.12), (2.12, 3.0), (top, top + 0.06))
    # judge's high-backed chair
    cx = -2.3
    b.box("upholstery", (cx - 0.3, cx + 0.3), (3.25, 3.8), (dais + 0.42, dais + 0.55))
    b.box("upholstery", (cx - 0.33, cx + 0.33), (3.78, 3.92), (dais + 0.5, dais + 1.75))
    b.cylinder("steel", (cx, 3.52, dais), 0.04, 0.42, 8)
    # clerk's desk
    b.box("ash", (-3.6, -1.2), (1.2, 1.85), (0, 0.98), skip="b")
    b.box("ash", (-3.66, -1.14), (1.15, 1.9), (0.98, 1.02))


def build_witness_box(b: kit.Builder) -> None:
    x0, x1 = 0.2, 1.8
    y0, y1 = 1.6, 2.9
    plat = WITNESS[2]
    top = 1.35
    b.box("ash", (x0, x1), (y0, y1), (0, plat), skip="b")
    # front and sides (the right side leaves a gap at the back to step in)
    b.box("ash", (x0, x1), (y0, y0 + 0.07), (plat, top))
    b.box("ash", (x0, x0 + 0.07), (y0 + 0.07, y1), (plat, top))
    b.box("ash", (x1 - 0.07, x1), (y0 + 0.07, y1 - 0.55), (plat, top))
    # rails on top
    b.box("ash", (x0 - 0.04, x1 + 0.04), (y0 - 0.06, y0 + 0.16), (top, top + 0.04))
    b.box("ash", (x0 - 0.04, x0 + 0.12), (y0 + 0.16, y1), (top, top + 0.04))
    b.box("ash", (x1 - 0.12, x1 + 0.04), (y0 + 0.16, y1 - 0.55), (top, top + 0.04))
    # step at the back
    b.box("ash", (x1 - 0.55, x1), (y1, y1 + 0.3), (0, 0.15), skip="b")
    # microphone: base, gooseneck (in two straight runs) and head
    mx, my = 1.25, y0 + 0.08
    b.cylinder("steel", (mx, my, top + 0.04), 0.035, 0.03, 10)
    b.box("steel", (mx - 0.006, mx + 0.006), (my - 0.006, my + 0.006), (top + 0.07, top + 0.27), skip="b")
    b.box("steel", (mx - 0.006, mx + 0.006), (my, my + 0.14), (top + 0.27, top + 0.282))
    b.cylinder("upholstery", (mx, my + 0.15, top + 0.255), 0.018, 0.05, 8)


def shield_outline() -> list[tuple[float, float]]:
    """A heater shield, 0.9 wide, flat top at y = 0.55, point at y = -0.62."""
    pts = [(0.45, 0.55), (-0.45, 0.55), (-0.45, 0.05)]
    for i in range(1, 12):
        t = i / 12
        a = math.pi * 0.5 * t
        pts.append((-0.45 * math.cos(a), 0.05 - 0.67 * math.sin(a)))
    pts.append((0.0, -0.62))
    for i in range(11, 0, -1):
        t = i / 12
        a = math.pi * 0.5 * t
        pts.append((0.45 * math.cos(a), 0.05 - 0.67 * math.sin(a)))
    pts.append((0.45, 0.05))
    return pts  # already counter-clockwise: top edge leftwards, then down the left side


def wave_band(y: float, half: float, amp: float, width: float = 0.82) -> list[tuple[float, float]]:
    """A wavy band across the shield: the Sallow River."""
    n = 16
    top = [(-width / 2 + width * i / n, y + half + amp * math.sin(i / n * 4 * math.pi)) for i in range(n + 1)]
    bottom = [(x, yy - 2 * half) for x, yy in top]
    return bottom + top[::-1]


def star(r_out: float, r_in: float, points: int = 8) -> list[tuple[float, float]]:
    """The north star of Northmark."""
    pts = []
    for i in range(points * 2):
        r = r_out if i % 2 == 0 else r_in
        a = math.pi / 2 + math.pi * i / points
        pts.append((r * math.cos(a), r * math.sin(a)))
    return pts


def build_arms(b: kit.Builder) -> None:
    """The arms of Northmark (invented for the game): a bronze shield with a
    silver river and the north star, on the panelling above the bench."""
    cx, cz = -2.3, 3.35
    s = 1.35  # shield size
    wall = Y1 - 0.035
    # local x -> world x, local y -> world z, local depth -> out of the wall (-y)
    rot = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    place = Matrix.Translation((cx, wall, cz)) @ rot @ Matrix.Scale(s, 4)
    b.prism("bronze", shield_outline(), 0.05, place)
    b.prism("silver", wave_band(-0.12, 0.06, 0.035), 0.065, place)
    b.prism("silver", star(0.2, 0.08), 0.065, place @ Matrix.Translation((0, 0.28, 0)))


def build_counsel_table(b: kit.Builder) -> None:
    x0, x1 = -0.6, 3.2
    y0, y1 = -3.35, -2.55
    b.box("ash", (x0, x1), (y0, y1), (0.72, 0.76))
    b.box("ash", (x0 + 0.05, x1 - 0.05), (y1 - 0.03, y1), (0.25, 0.72))
    for lx in (x0 + 0.08, x1 - 0.08):
        for ly in (y0 + 0.08, y1 - 0.08):
            b.box("steel", (lx - 0.025, lx + 0.025), (ly - 0.025, ly + 0.025), (0, 0.72), skip="bt")


def build_extras() -> bpy.types.Object:
    """Window glass and light fittings: exported, but kept out of the bake."""
    b = kit.Builder(EXTRA_MATERIALS)
    # clerestory panes
    b.box("glass", (X0 - 0.13, X0 - 0.12), (Y0, Y1), (SILL, HEAD), skip="tb")
    # light well roof glass
    b.box("glass", (X0, X1), (WELL, Y1), (WELL_TOP - 0.01, WELL_TOP), skip="")
    # recessed ceiling panels (the area lights sit just under them)
    for x, y in LIGHTS:
        b.box("fixture", (x - 0.6, x + 0.6), (y - 0.15, y + 0.15), (H - 0.005, H), skip="t")
    ob = b.finish("extras")
    # Let sunlight through the glass in the previews (Cycles would otherwise
    # treat the panes as solid for direct light).
    ob.visible_shadow = False
    return ob


# ---------------------------------------------------------------------------
# Light

LIGHTS = [(x, y) for x in (-3.2, -0.4, 2.4) for y in (-3.6, -1.2, 1.4)]


def add_lighting() -> None:
    scene = bpy.context.scene
    world = bpy.data.worlds.new("sky")
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (*kit.hex_to_linear("#a9bedb"), 1)
    bg.inputs["Strength"].default_value = 1.4
    scene.world = world

    # Low winter sun through the clerestory, raking across the witness box.
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 4.0
    sun.angle = math.radians(1.2)
    sun.color = (1.0, 0.9, 0.78)
    ob = bpy.data.objects.new("sun", sun)
    d = Vector((0.86, 0.3, 0.0)).normalized()
    d.z = -math.tan(math.radians(32))
    ob.rotation_euler = d.normalized().to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(ob)

    # Warm recessed ceiling panels.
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


def main() -> None:
    args = parse_args()
    q = QUALITY[args.quality]
    OUT_GAME.mkdir(parents=True, exist_ok=True)
    OUT_PREVIEW.mkdir(parents=True, exist_ok=True)
    kit.reset()

    b = kit.Builder(MATERIALS)
    build_shell(b)
    build_panelling(b)
    build_bench(b)
    build_witness_box(b)
    build_arms(b)
    build_counsel_table(b)
    room = b.finish("corner")
    extras = build_extras()
    add_lighting()
    kit.configure_cycles(q["samples"])
    kit.lightmap_unwrap(room, q["size"], q["margin"])
    tris = sum(len(p.vertices) - 2 for p in room.data.polygons)
    kit.log(f"room: {len(room.data.polygons)} faces, {tris} triangles")

    scale = 1.0
    if not args.no_bake:
        scale = kit.bake_lightmap(room, [extras], q["size"], q["margin"], OUT_GAME, "corner")

    # uv0 first (TEXCOORD_0), lightmap second (TEXCOORD_1)
    room.data.uv_layers.active = room.data.uv_layers["uv0"]
    kit.export_glb(OUT_GAME / "corner.glb", [room, extras])

    manifest = {
        "version": 1,
        "quality": args.quality,
        "baked": not args.no_bake,
        "lightmapSize": q["size"],
        "lightmapScale": scale,
        "samples": q["samples"],
        "blender": bpy.app.version_string,
        "files": {"glb": "corner.glb", "lightmap": "corner_lightmap.png"},
        "witness": kit.to_three(WITNESS),
        "cameras": [
            {"name": c["name"], "position": kit.to_three(c["position"]), "target": kit.to_three(c["target"]), "fov": c["fov"]}
            for c in CAMERAS
        ],
    }
    (OUT_GAME / "corner.json").write_text(json.dumps(manifest, indent=2) + "\n")

    if not args.no_previews:
        # Light fittings glow in the previews (the game draws them unlit).
        fx = bpy.data.materials["fixture"].node_tree.nodes["Principled BSDF"]
        fx.inputs["Emission Color"].default_value = (1, 0.96, 0.9, 1)
        fx.inputs["Emission Strength"].default_value = 6
        kit.render_previews(CAMERAS, q["preview_samples"], OUT_PREVIEW, "corner")
    kit.log("done")


if __name__ == "__main__":
    main()
