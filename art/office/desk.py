"""The things on the player's desk in the stage 1 office: the case file, the
laptop, the desk phone, a mug, a pen and a pad of sticky notes.

They are the closest things the office camera ever sees (the Case file,
Laptop and Phone shots), so they get more detail than the rest of the room:
keys on the keyboard, a keypad and a coiled cord on the phone, papers inside
the folder. They are lit live in the game like the plant (in
office1_props.glb), and they stay in the scene while the room bakes, so the
desk under them still gets their shadows.

stage1.py builds them with `build(desk_top)`. To look at them on their own:

    python3 art/office/desk.py

which renders art/out/office/desk-props.jpg (not used by the game).
"""

from __future__ import annotations

import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "lib"))
import kit  # noqa: E402

MATERIALS: dict[str, dict] = {
    "manila": {"color": "#d9c08a", "roughness": 0.8},
    "manila_dark": {"color": "#c7ab72", "roughness": 0.8},
    "paper": {"color": "#f4f1ea", "roughness": 0.85},
    "ink": {"color": "#3a3a3a", "roughness": 0.7},
    "label": {"color": "#faf9f5", "roughness": 0.6},
    "clay": {"color": "#d97757", "roughness": 0.6},
    "purple": {"color": "#7b3fc4", "roughness": 0.5},
    "aluminium": {"color": "#a9adb3", "roughness": 0.32, "metallic": 0.6},
    "bezel": {"color": "#16171a", "roughness": 0.4},
    "key": {"color": "#2a2b2f", "roughness": 0.55},
    "pad": {"color": "#b8bcc2", "roughness": 0.25, "metallic": 0.4},
    "phone": {"color": "#1d1e21", "roughness": 0.45},
    "button": {"color": "#3a3c42", "roughness": 0.5},
    "mug": {"color": "#faf9f5", "roughness": 0.3},
    "coffee": {"color": "#3a2516", "roughness": 0.15},
    "note": {"color": "#efc94a", "roughness": 0.75},
    "pen": {"color": "#22345a", "roughness": 0.35},
    "chrome": {"color": "#c9ccd1", "roughness": 0.2, "metallic": 0.9},
    # These three glow (see `glow` below): the laptop screen and what's on it,
    # and the phone's little display.
    "screen": {"color": "#eef1f6", "roughness": 0.2},
    "ui_bar": {"color": "#7b3fc4", "roughness": 0.2},
    "ui_line": {"color": "#9aa3b0", "roughness": 0.2},
    "display": {"color": "#8fa3b8", "roughness": 0.2},
}
GLOW = {"screen": 0.9, "ui_bar": 0.9, "ui_line": 0.9, "display": 0.6}

# Where everything stands (Blender metres; the player sits at -y facing +y).
FILE = (-0.45, 0.31, -4.0)  # centre x, y, turn (degrees)
LAPTOP = (0.15, 0.32, 0.0)
PHONE = (-0.85, 0.53, 12.0)
MUG = (0.47, 0.14)
NOTES = (-0.78, 0.2, 8.0)
PEN = (-0.2, 0.2, 63.0)


# ---------------------------------------------------------------------------
# Shapes. Everything goes into one kit.Builder (one mesh, one object).


def place(x: float, y: float, z: float, turn: float = 0.0) -> Matrix:
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn), 4, "Z")


def solid(b: kit.Builder, mat: str, outline: list[tuple[float, float]], depth: float, m: Matrix, caps: str = "fb") -> None:
    """Like Builder.prism, but closed at both ends: a 2D outline
    (counter-clockwise in its own x, y) pushed `depth` along its own +z."""
    i = b.mat(mat)
    front = [b.bm.verts.new(m @ Vector((x, y, depth))) for x, y in outline]
    back = [b.bm.verts.new(m @ Vector((x, y, 0.0))) for x, y in outline]
    if "f" in caps:
        b.bm.faces.new(front).material_index = i
    if "b" in caps:
        b.bm.faces.new(list(reversed(back))).material_index = i
    n = len(outline)
    for k in range(n):
        j = (k + 1) % n
        b.bm.faces.new((back[k], back[j], front[j], front[k])).material_index = i


def rect(w: float, d: float, cx: float = 0.0, cy: float = 0.0) -> list[tuple[float, float]]:
    return [(cx - w / 2, cy - d / 2), (cx + w / 2, cy - d / 2), (cx + w / 2, cy + d / 2), (cx - w / 2, cy + d / 2)]


def rounded(w: float, d: float, r: float, steps: int = 4, cx: float = 0.0, cy: float = 0.0) -> list[tuple[float, float]]:
    """A rectangle with rounded corners, counter-clockwise."""
    pts = []
    corners = [(w / 2 - r, -d / 2 + r, -90), (w / 2 - r, d / 2 - r, 0), (-w / 2 + r, d / 2 - r, 90), (-w / 2 + r, -d / 2 + r, 180)]
    for ccx, ccy, a0 in corners:
        for s in range(steps + 1):
            a = math.radians(a0 + 90 * s / steps)
            pts.append((cx + ccx + r * math.cos(a), cy + ccy + r * math.sin(a)))
    return pts


def block(b: kit.Builder, mat: str, w: float, d: float, h: float, m: Matrix, r: float = 0.0) -> None:
    """A box w x d, h tall, standing on its own z = 0, centred on x and y."""
    solid(b, mat, rounded(w, d, r) if r else rect(w, d), h, m)


def tube(b: kit.Builder, mat: str, points: list[Vector], radius: float, sides: int = 6) -> None:
    """A thin round tube through a list of points (open ends)."""
    i = b.mat(mat)
    rings = []
    for k, p in enumerate(points):
        a = points[max(k - 1, 0)]
        c = points[min(k + 1, len(points) - 1)]
        t = (c - a).normalized()
        side = t.cross(Vector((0, 0, 1)))
        if side.length < 1e-4:
            side = t.cross(Vector((1, 0, 0)))
        side.normalize()
        up = side.cross(t).normalized()
        rings.append([b.bm.verts.new(p + radius * (math.cos(2 * math.pi * s / sides) * side + math.sin(2 * math.pi * s / sides) * up)) for s in range(sides)])
    for r0, r1 in zip(rings, rings[1:]):
        for s in range(sides):
            n = (s + 1) % sides
            b.bm.faces.new((r0[s], r0[n], r1[n], r1[s])).material_index = i


# ---------------------------------------------------------------------------
# The things.


def case_file(b: kit.Builder, top: float) -> None:
    """A manila folder with the case's papers inside, the front cover open a
    crack at the far edge, a tab with a typed label and a clay sticker."""
    cx, cy, turn = FILE
    m = place(cx, cy, top, turn)
    w, d = 0.31, 0.245
    # back cover, with its tab on the far edge
    solid(b, "manila", [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (0.06, d / 2), (0.045, d / 2 + 0.018), (-0.06, d / 2 + 0.018), (-0.075, d / 2), (-w / 2, d / 2)], 0.0012, m)
    # the papers: a few sheets, each a little out of line
    z = 0.0012
    for k, (dx, dy, dt) in enumerate([(0.004, -0.002, 0.6), (-0.003, 0.003, -0.8), (0.002, 0.001, 1.4), (-0.002, -0.003, -0.3)]):
        sheet = m @ place(dx, dy, z, dt)
        block(b, "paper", 0.279, 0.216, 0.0008, sheet)
        z += 0.0008
    # what shows of the top sheet past the cover's edge: a few typed lines
    sheet_top = m @ place(-0.002, -0.003, z, -0.3)
    for k in range(3):
        block(b, "ink", 0.15 - 0.03 * k, 0.003, 0.0002, sheet_top @ Matrix.Translation((-0.05, -0.098 + k * 0.006, 0)))
    # the front cover, a little shorter than the back (as folders are), open
    # a few degrees at the near edge so the papers show
    hinge = m @ Matrix.Translation((0, d / 2 - 0.001, z + 0.0004)) @ Matrix.Rotation(math.radians(-3.5), 4, "X")
    solid(b, "manila_dark", [(-w / 2 + 0.002, -d + 0.012), (w / 2 - 0.002, -d + 0.012), (w / 2 - 0.002, 0), (-w / 2 + 0.002, 0)], 0.0012, hinge)
    # the label on the tab and a clay sticker: this file is live
    tab = m @ Matrix.Translation((-0.008, d / 2 + 0.008, 0.0013))
    block(b, "label", 0.09, 0.012, 0.0003, tab)
    block(b, "ink", 0.06, 0.002, 0.0004, tab @ Matrix.Translation((-0.008, 0.0, 0.0)))
    block(b, "clay", 0.012, 0.012, 0.0004, hinge @ Matrix.Translation((w / 2 - 0.03, -0.03, 0.0012)), r=0.005)
    # a red elastic around the folder, short way
    block(b, "clay", 0.006, d + 0.004, 0.0003, hinge @ Matrix.Translation((0.08, -d / 2 + 0.006, 0.0012)))


def laptop(b: kit.Builder, top: float) -> None:
    """A thin aluminium laptop, open, its screen showing the case list."""
    cx, cy, turn = LAPTOP
    m = place(cx, cy, top, turn)
    w, d, t = 0.31, 0.215, 0.012
    # base, with small rubber feet under it
    for fx in (-0.13, 0.13):
        for fy in (-0.09, 0.09):
            block(b, "key", 0.012, 0.012, 0.002, m @ Matrix.Translation((fx, fy, 0)), r=0.005)
    base = m @ Matrix.Translation((0, 0, 0.002))
    block(b, "aluminium", w, d, t, base, r=0.01)
    deck = base @ Matrix.Translation((0, 0, t))
    # the keyboard well and its keys: six rows, the last one with a space bar
    block(b, "bezel", 0.27, 0.105, 0.0004, deck @ Matrix.Translation((0, 0.04, 0)))
    pitch = 0.0188
    for row in range(5):
        y = 0.08 - row * pitch
        n = 14
        x0 = -(n - 1) * pitch / 2
        for k in range(n):
            block(b, "key", 0.0158, 0.0158 if row else 0.009, 0.0012, deck @ Matrix.Translation((x0 + k * pitch, y, 0.0004)), r=0.002)
    y = 0.08 - 5 * pitch
    for x, kw in [(-0.112, 0.024), (-0.087, 0.016), (-0.068, 0.016), (-0.047, 0.02), (0.0, 0.07), (0.047, 0.02), (0.069, 0.016), (0.1, 0.044)]:
        block(b, "key", kw, 0.0158, 0.0012, deck @ Matrix.Translation((x, y, 0.0004)), r=0.002)
    # trackpad
    block(b, "pad", 0.115, 0.07, 0.0004, deck @ Matrix.Translation((0, -0.065, 0)), r=0.006)
    # the lid: up from the hinge at the far edge, leaning back 18 degrees
    hinge = m @ Matrix.Translation((0, d / 2 - 0.004, 0.002 + t)) @ Matrix.Rotation(math.radians(72), 4, "X")
    # (the lid's own x, y are across and up; its thickness goes toward the player)
    lid_h = 0.205
    block(b, "aluminium", w, lid_h, -0.006, hinge @ Matrix.Translation((0, lid_h / 2, 0.0)), r=0.01)
    face = hinge @ Matrix.Translation((0, lid_h / 2, 0.0))
    block(b, "bezel", w - 0.006, lid_h - 0.006, 0.0006, face, r=0.008)
    scr = face @ Matrix.Translation((0, 0.004, 0.0006))
    sw, sh = 0.285, 0.178
    block(b, "screen", sw, sh, 0.0003, scr)
    ui = scr @ Matrix.Translation((0, 0, 0.0003))
    # what's on the screen: a purple title bar, a side list, lines of text
    block(b, "ui_bar", sw, 0.014, 0.0002, ui @ Matrix.Translation((0, sh / 2 - 0.007, 0)))
    block(b, "ui_line", 0.07, sh - 0.024, 0.0001, ui @ Matrix.Translation((-sw / 2 + 0.041, -0.007, 0)))
    for k in range(8):
        block(b, "ui_line", 0.14 - (k % 3) * 0.03, 0.004, 0.0002, ui @ Matrix.Translation((0.01 - (k % 3) * 0.015, 0.058 - k * 0.016, 0)))
    block(b, "ui_bar", 0.05, 0.012, 0.0002, ui @ Matrix.Translation((0.09, -0.07, 0)), r=0.003)


def desk_phone(b: kit.Builder, top: float) -> None:
    """An office desk phone: a sloped body, a handset on the left with a
    coiled cord, a keypad and a small display."""
    cx, cy, turn = PHONE
    m = place(cx, cy, top, turn)
    w, d = 0.2, 0.19
    lo, hi = 0.025, 0.07
    # the body's side profile (y forward-back, z up) pushed across x
    across = m @ Matrix(((0, 0, 1, -w / 2), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1)))
    solid(b, "phone", [(-d / 2, 0), (d / 2, 0), (d / 2, hi), (d / 2 - 0.02, hi + 0.004), (-d / 2 + 0.01, lo), (-d / 2, lo - 0.006)], w, across)
    # the sloped top: a frame for everything that sits on it
    slope = math.atan2(hi + 0.004 - lo, d - 0.03)
    deck = m @ Matrix.Translation((0, -d / 2 + 0.01, lo)) @ Matrix.Rotation(slope, 4, "X")
    # the handset rests in a cradle on the left
    hs = deck @ Matrix.Translation((-0.058, 0.09, 0.0))
    block(b, "phone", 0.056, 0.17, 0.016, hs, r=0.012)
    for end in (-0.065, 0.065):
        block(b, "phone", 0.06, 0.05, 0.026, hs @ Matrix.Translation((0, end, 0)), r=0.014)
    # the display and the keypad on the right
    block(b, "bezel", 0.1, 0.05, 0.002, deck @ Matrix.Translation((0.042, 0.135, 0)), r=0.004)
    block(b, "display", 0.086, 0.036, 0.0005, deck @ Matrix.Translation((0.042, 0.135, 0.002)))
    for row in range(4):
        for col in range(3):
            block(b, "button", 0.018, 0.013, 0.004, deck @ Matrix.Translation((0.024 + col * 0.022, 0.085 - row * 0.018, 0)), r=0.004)
    # a row of line keys and the speaker button
    for k in range(4):
        block(b, "button", 0.012, 0.008, 0.003, deck @ Matrix.Translation((0.089, 0.085 - k * 0.018, 0)), r=0.003)
    block(b, "clay", 0.016, 0.01, 0.003, deck @ Matrix.Translation((0.089, 0.02, 0)), r=0.004)
    # the coiled cord: from the handset's near end, down the side, to the body
    start = (deck @ Matrix.Translation((-0.058, 0.0, 0.004))) @ Vector((0, 0, 0))
    end = (m @ Matrix.Translation((-w / 2, -0.06, 0.012))) @ Vector((0, 0, 0))
    mid = (m @ Matrix.Translation((-w / 2 - 0.05, -d / 2 - 0.03, 0.006))) @ Vector((0, 0, 0))
    pts = []
    turns, steps = 22, 22 * 8
    for s in range(steps + 1):
        u = s / steps
        # a soft curve through the three points, then a coil around it
        p = (1 - u) ** 2 * start + 2 * (1 - u) * u * mid + u**2 * end
        dp = (2 * (1 - u) * (mid - start) + 2 * u * (end - mid)).normalized()
        side = dp.cross(Vector((0, 0, 1)))
        side = side.normalized() if side.length > 1e-4 else Vector((1, 0, 0))
        up = side.cross(dp).normalized()
        a = 2 * math.pi * turns * u
        pts.append(p + 0.004 * (math.cos(a) * side + math.sin(a) * up))
    tube(b, "phone", pts, 0.0016, 5)


def mug(b: kit.Builder, top: float) -> None:
    """A white mug with a clay band, half full of coffee."""
    x, y = MUG
    i_mug, i_coffee, i_clay = b.mat("mug"), b.mat("coffee"), b.mat("clay")
    r_out, r_in, h, n = 0.041, 0.036, 0.096, 28

    def ring(r: float, z: float) -> list:
        return [b.bm.verts.new((x + r * math.cos(2 * math.pi * k / n), y + r * math.sin(2 * math.pi * k / n), top + z)) for k in range(n)]

    def band(r0: list, r1: list, mat: int) -> None:
        for k in range(n):
            j = (k + 1) % n
            b.bm.faces.new((r0[k], r0[j], r1[j], r1[k])).material_index = mat

    o0, o1, o2, o3 = ring(r_out, 0.0), ring(r_out, 0.052), ring(r_out, 0.064), ring(r_out, h)
    band(o0, o1, i_mug)
    band(o1, o2, i_clay)
    band(o2, o3, i_mug)
    inner_top, inner_low = ring(r_in, h), ring(r_in, 0.07)
    band(o3, inner_top, i_mug)  # the rim
    band(inner_top, inner_low, i_mug)
    b.bm.faces.new(inner_low).material_index = i_coffee
    b.bm.faces.new(list(reversed(o0))).material_index = i_mug
    # the handle, on the side away from the laptop
    pts = [Vector((x + r_out - 0.004 + 0.03 * math.sin(math.pi * u), y, top + 0.024 + 0.05 * u - 0.012 * math.sin(math.pi * u) * 0)) for u in [k / 12 for k in range(13)]]
    tube(b, "mug", pts, 0.006, 8)


def notes_and_pen(b: kit.Builder, top: float) -> None:
    x, y, turn = NOTES
    block(b, "note", 0.076, 0.076, 0.012, place(x, y, top, turn))
    # the top note half peeled
    block(b, "note", 0.076, 0.076, 0.0004, place(x + 0.002, y - 0.001, top + 0.012, turn + 3))
    px, py, pturn = PEN
    pm = place(px, py, top + 0.005, pturn)
    tube(b, "pen", [pm @ Vector((-0.065, 0, 0)), pm @ Vector((0.05, 0, 0))], 0.005, 8)
    tube(b, "chrome", [pm @ Vector((0.05, 0, 0)), pm @ Vector((0.068, 0, 0))], 0.0045, 8)
    tube(b, "chrome", [pm @ Vector((0.068, 0, 0)), pm @ Vector((0.074, 0, -0.002))], 0.002, 6)
    tube(b, "chrome", [pm @ Vector((-0.06, 0.0, 0.006)), pm @ Vector((-0.02, 0.0, 0.006))], 0.0012, 4)


def build(desk_top: float, name: str = "desk_props", place_at: Matrix | None = None) -> bpy.types.Object:
    """Everything above, as one object. The layout is the stage 1 desk's
    (the player at -y facing +y, the desk's centre at x -0.2, y 0.375);
    `place_at` moves the lot to another desk (see stage2.py)."""
    b = kit.Builder(MATERIALS)
    case_file(b, desk_top)
    laptop(b, desk_top)
    desk_phone(b, desk_top)
    mug(b, desk_top)
    notes_and_pen(b, desk_top)
    ob = b.finish(name)
    if place_at is not None:
        ob.data.transform(place_at)
    for mat in ob.data.materials:
        mat["kind"] = "dynamic"
        if mat.name.split(".")[0] in GLOW:
            bsdf = mat.node_tree.nodes["Principled BSDF"]
            bsdf.inputs["Emission Color"].default_value = bsdf.inputs["Base Color"].default_value
            bsdf.inputs["Emission Strength"].default_value = GLOW[mat.name.split(".")[0]]
    return ob


def main() -> None:
    """A quick look at the desk things on their own."""
    out = kit.ART / "out" / "office"
    out.mkdir(parents=True, exist_ok=True)
    kit.reset()
    top = 0.73
    ob = build(top)
    kit.log(f"desk props: {len(ob.data.polygons)} faces")
    slab = kit.Builder({"laminate": {"color": "#e9e5dc", "roughness": 0.5}})
    slab.box("laminate", (-1.0, 0.6), (0.0, 0.75), (top - 0.025, top))
    slab.finish("desk")
    scene = bpy.context.scene
    world = bpy.data.worlds.new("w")
    world.color = (0.55, 0.55, 0.58)
    scene.world = world
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 3.0
    sun_ob = bpy.data.objects.new("sun", sun)
    sun_ob.rotation_euler = (math.radians(40), 0, math.radians(200))
    scene.collection.objects.link(sun_ob)
    kit.configure_cycles(32)
    cams = [
        {"name": "all", "position": (-0.25, -0.75, 1.55), "target": (-0.25, 0.4, 0.74), "fov": 50, "preview": (900, 1000)},
        {"name": "phone", "position": (-0.62, 0.0, 1.08), "target": (-0.86, 0.53, 0.76), "fov": 36, "preview": (900, 1000)},
        {"name": "laptop", "position": (0.15, -0.32, 1.17), "target": (0.15, 0.38, 0.86), "fov": 40, "preview": (900, 1000)},
        {"name": "file", "position": (-0.4, -0.12, 1.25), "target": (-0.44, 0.3, 0.74), "fov": 42, "preview": (900, 1000)},
    ]
    only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None
    kit.render_previews([c for c in cams if not only or c["name"] in only], 32, kit.ART / "out" / "tmp", "desk")
    kit.log("done")


if __name__ == "__main__":
    main()
