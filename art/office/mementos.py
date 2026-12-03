"""The mementos clients leave behind, one small model each, for the office shelf.

Every case file names a memento (`memento.id` in case.json). The game puts
one on the shelf for each case on the career's record, in the order they were
won or lost. Anything without a model here shows as a small wrapped parcel,
so a new case never breaks the shelf.

Each model sits on z = 0, centred on x and y, with its front facing -y. They
are lit live in the game (no bake), so they keep their colour as the light
changes. Run:

    python3 art/office/mementos.py

Writes art/out/tmp/raw/court/mementos_props.glb (one node per memento id,
plus "parcel") and a preview, art/out/office/mementos.jpg.
"""

from __future__ import annotations

import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "lib"))
import kit  # noqa: E402

OUT_GAME = kit.ART / "out" / "tmp" / "raw" / "court"
OUT_PREVIEW = kit.ART / "out" / "office"

MATERIALS: dict[str, dict] = {
    "paper": {"color": "#f3f0e8", "roughness": 0.85},
    "ink": {"color": "#3a3a3a", "roughness": 0.7},
    "black": {"color": "#1e1e1e", "roughness": 0.45},
    "white": {"color": "#f6f6f2", "roughness": 0.35},
    "steel": {"color": "#a7abb0", "roughness": 0.3, "metallic": 0.8},
    "brass": {"color": "#b8913f", "roughness": 0.35, "metallic": 0.8},
    "wood": {"color": "#8a6440", "roughness": 0.6},
    "pink": {"color": "#e7a5b4", "roughness": 0.25},
    "red": {"color": "#b8322c", "roughness": 0.5},
    "navy": {"color": "#22345a", "roughness": 0.6},
    "blue": {"color": "#2f6fb5", "roughness": 0.4},
    "orange": {"color": "#e0702a", "roughness": 0.75},
    "yellow": {"color": "#efc94a", "roughness": 0.6},
    "charcoal": {"color": "#3b3c40", "roughness": 0.9},
    "glass": {"color": "#bcd6cf", "roughness": 0.08},
    "clear": {"color": "#e4e8ea", "roughness": 0.15},
    "kraft": {"color": "#b8946a", "roughness": 0.85},
    "cream": {"color": "#efe2c4", "roughness": 0.8},
    "lilac": {"color": "#b48ce8", "roughness": 0.5},
}


def rect(w: float, h: float, x0: float = 0.0, y0: float = 0.0) -> list[tuple[float, float]]:
    """A rectangle outline, bottom edge centred on (x0, y0), counter-clockwise."""
    return [(x0 - w / 2, y0), (x0 + w / 2, y0), (x0 + w / 2, y0 + h), (x0 - w / 2, y0 + h)]


def circle(r: float, n: int = 20, cx: float = 0.0, cy: float = 0.0) -> list[tuple[float, float]]:
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def upright(x: float = 0.0, y: float = 0.0, z: float = 0.0, lean: float = 0.0, turn: float = 0.0) -> Matrix:
    """Stand a flat outline up: its local y goes up, its thickness goes toward
    -y (the front), leaning back by `lean` degrees."""
    return (
        Matrix.Translation((x, y, z))
        @ Matrix.Rotation(math.radians(turn), 4, "Z")
        @ Matrix.Rotation(math.radians(90 - lean), 4, "X")
    )


def flat(x: float = 0.0, y: float = 0.0, z: float = 0.0, turn: float = 0.0) -> Matrix:
    """Lay a flat outline on the shelf, thickness going up."""
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(turn), 4, "Z")


def easel(b: kit.Builder, w: float, lean: float, mat: str = "black") -> None:
    """A small stand behind a leaning card: a foot and a back leg."""
    b.box(mat, (-w / 2, w / 2), (-0.012, 0.0), (0.0, 0.008))
    # the back leg: its foot well behind, its top resting on the card's back
    leg = upright(0, 0.062, 0, -40)
    b.prism(mat, rect(0.012, 0.075), 0.004, leg)


def card(b: kit.Builder, mat: str, w: float, h: float, t: float, lean: float, z: float = 0.006) -> Matrix:
    """A leaning card on an easel; returns the matrix of its front face for details."""
    m = upright(0, 0, z, lean)
    b.prism(mat, rect(w, h), t, m)
    easel(b, w * 0.6, lean)
    return m @ Matrix.Translation((0, 0, t))


def lines(b: kit.Builder, face: Matrix, mat: str, w: float, ys: list[float], x0: float = 0.0) -> None:
    for y in ys:
        b.prism(mat, rect(w, 0.004, x0, y), 0.0008, face)


# ---------------------------------------------------------------------------
# One builder per memento id (from case.json). Keep them small: 8 to 25 cm.


def disclosure_list(b):
    """Crake's disclosure checklist: a photocopied page in a clear sleeve."""
    face = card(b, "paper", 0.15, 0.2, 0.003, 14)
    lines(b, face, "ink", 0.1, [0.17], 0)
    for i in range(9):
        y = 0.145 - i * 0.014
        b.prism("ink", rect(0.008, 0.008, -0.055, y - 0.002), 0.0008, face)
        b.prism("ink", rect(0.08 if i % 3 else 0.06, 0.003, -0.005, y), 0.0008, face)


def railers_program(b):
    """A bantam game program, standing half open like a tent."""
    for side in (-1, 1):
        m = upright(side * 0.0, 0, 0, 0, side * 28)
        b.prism("navy", [(0, 0), (0.12 * side, 0), (0.12 * side, 0.19), (0, 0.19)][:: side], 0.002, m)
        b.prism("red", [(0.01 * side, 0.15), (0.11 * side, 0.15), (0.11 * side, 0.165), (0.01 * side, 0.165)][:: side], 0.0008, m @ Matrix.Translation((0, 0, 0.002)))
    b.prism("white", rect(0.05, 0.03, -0.06, 0.08), 0.0008, upright(0, 0, 0, 0, -28) @ Matrix.Translation((0, 0, 0.002)))


def pink_tile(b):
    """A 1979 bathroom tile, pink, on a stand."""
    face = card(b, "pink", 0.15, 0.15, 0.008, 10)
    b.prism("white", rect(0.15, 0.004, 0, 0.073), 0.0006, face)
    b.prism("white", [(-0.002, 0.0), (0.002, 0.0), (0.002, 0.15), (-0.002, 0.15)], 0.0006, face)


def snow_shovel(b):
    """A desk-sized novelty snow shovel, lying on the shelf."""
    m = flat(turn=20)
    b.prism("red", [(-0.05, -0.13), (0.05, -0.13), (0.045, -0.03), (-0.045, -0.03)], 0.004, m)
    b.prism("red", [(-0.05, -0.13), (0.05, -0.13), (0.05, -0.125), (-0.05, -0.125)], 0.018, m)
    b.prism("wood", rect(0.012, 0.19, 0, -0.04), 0.012, m @ Matrix.Translation((0, 0, 0.002)))
    b.prism("black", [(-0.03, 0.15), (0.03, 0.15), (0.03, 0.17), (-0.03, 0.17)], 0.014, m)


def shelter_glass(b):
    """A square of old bus shelter safety glass on a wooden foot."""
    b.box("wood", (-0.09, 0.09), (-0.03, 0.03), (0, 0.02))
    m = upright(0, 0.0, 0.006, 0)
    b.prism("glass", rect(0.16, 0.16), 0.008, m @ Matrix.Translation((0, 0, -0.004)))


def name_tag(b):
    """TOMASZ, in label-maker letters, on a black tag."""
    face = card(b, "black", 0.1, 0.035, 0.004, 12)
    b.prism("white", rect(0.07, 0.012, 0, 0.012), 0.0008, face)
    for i in range(6):
        b.prism("ink", rect(0.006, 0.007, -0.027 + i * 0.011, 0.0145), 0.0012, face)


def tracker_tag(b):
    """A bike tracker sealed in a property-room exhibit bag."""
    face = card(b, "clear", 0.12, 0.17, 0.003, 12)
    b.prism("red", rect(0.12, 0.012, 0, 0.145), 0.0008, face)
    b.prism("white", rect(0.08, 0.035, 0, 0.1), 0.0008, face)
    lines(b, face, "ink", 0.06, [0.122, 0.112], 0)
    b.prism("black", rect(0.022, 0.05, 0, 0.03), 0.01, face)


def mouthpiece(b):
    """A breath test mouthpiece, still sealed, with a sticky note."""
    m = flat(turn=-10)
    b.prism("clear", rect(0.12, 0.04, 0, -0.02), 0.003, m)
    tube = Matrix.Translation((0, 0, 0.012)) @ Matrix.Rotation(math.radians(-10), 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "Y")
    b.prism("white", circle(0.009, 12), 0.1, tube @ Matrix.Translation((0, 0, -0.05)))
    face = card(b, "yellow", 0.075, 0.075, 0.002, 18)
    lines(b, face, "ink", 0.055, [0.05, 0.038, 0.026], 0)


def bsr_magnet(b):
    """A BSR Contracting fridge magnet: a little house and the slogan."""
    face = card(b, "white", 0.09, 0.06, 0.004, 12)
    b.prism("red", [(-0.035, 0.03), (-0.015, 0.05), (0.005, 0.03)], 0.001, face)
    b.prism("navy", rect(0.032, 0.018, -0.015, 0.012), 0.001, face)
    lines(b, face, "navy", 0.03, [0.042, 0.03, 0.018], 0.024)


def spare_fob(b):
    """Mara Solberg's spare key fob, returned by court order, with its tag."""
    m = flat(turn=-15)
    b.prism("cream", rect(0.06, 0.1, 0, -0.06), 0.002, m)
    b.prism("black", [(-0.02, 0.03), (0.02, 0.03), (0.022, 0.085), (0, 0.095), (-0.022, 0.085)], 0.014, m @ Matrix.Translation((0.02, -0.02, 0)))
    for i in range(10):
        a = 2 * math.pi * i / 10
        b.box("steel", (0.02 + 0.018 * math.cos(a) - 0.003, 0.02 + 0.018 * math.cos(a) + 0.003), (0.1 + 0.018 * math.sin(a) - 0.003, 0.1 + 0.018 * math.sin(a) + 0.003), (0.0, 0.003))


def swiftbite_fork(b):
    """A Swiftbite lightning-fork pin on its backing card."""
    face = card(b, "lilac", 0.09, 0.12, 0.003, 12)
    bolt = [(-0.004, 0.02), (0.012, 0.055), (0.002, 0.055), (0.016, 0.1), (-0.012, 0.06), (-0.002, 0.06), (-0.014, 0.02)]
    b.prism("yellow", bolt, 0.004, face)
    for x in (-0.012, 0.0, 0.012):
        b.prism("yellow", rect(0.004, 0.012, x, 0.098), 0.004, face)


def ice_scraper(b):
    """An Ashdown Hardware ice scraper with a bow on it."""
    m = flat(turn=15)
    b.prism("blue", [(-0.055, -0.12), (0.055, -0.12), (0.03, -0.04), (-0.03, -0.04)], 0.006, m)
    b.prism("blue", rect(0.03, 0.16, 0, -0.045), 0.018, m)
    # the bow: two loops and a knot
    for side in (-1, 1):
        loop = Matrix.Translation((0.0, 0.03, 0.018)) @ Matrix.Rotation(math.radians(15), 4, "Z") @ Matrix.Rotation(math.radians(side * 35), 4, "Y")
        b.prism("red", [(0, -0.012), (side * 0.035, -0.018), (side * 0.035, 0.018), (0, 0.012)][:: side], 0.006, loop)
    b.box("red", (-0.008, 0.008), (0.022, 0.038), (0.018, 0.03))


def folded_apron(b, mat: str, accent: str):
    m = flat(turn=0)
    b.prism(mat, rect(0.2, 0.15, 0, -0.075), 0.045, m)
    # the neck strap, looped on top
    b.prism(mat, rect(0.02, 0.12, -0.05, -0.06), 0.004, m @ Matrix.Translation((0, 0, 0.045)))
    # marker on the front and top
    for i, (x, w) in enumerate([(-0.04, 0.06), (0.03, 0.05), (-0.01, 0.08)]):
        b.prism(accent, rect(w, 0.004, x, -0.04 + i * 0.03), 0.001, m @ Matrix.Translation((0, 0, 0.045)))
    b.prism(accent, rect(0.12, 0.004, 0, 0.02), 0.0008, upright(0, -0.075, 0, 0))


def ballast_apron(b):
    """A Ballast Room apron, folded, signed by the kitchen."""
    folded_apron(b, "charcoal", "white")


def ashdown_apron(b):
    """An orange Ashdown apron with a KIERAN name tag, signed."""
    folded_apron(b, "orange", "black")
    b.prism("white", rect(0.05, 0.016, 0.05, 0.012), 0.001, upright(0, -0.075, 0, 0))


def er_mug(b):
    """A Westbank General emergency department mug."""
    b.cylinder("white", (0, 0, 0), 0.042, 0.1, 24)
    b.cylinder("blue", (0, 0, 0.055), 0.0425, 0.022, 24)
    b.cylinder("black", (0, 0, 0.1), 0.036, 0.001, 24)
    # the handle, to the right
    b.box("white", (0.04, 0.066), (-0.006, 0.006), (0.075, 0.085))
    b.box("white", (0.056, 0.066), (-0.006, 0.006), (0.025, 0.085))
    b.box("white", (0.04, 0.066), (-0.006, 0.006), (0.025, 0.035))


def cab_receipt(b):
    """A framed cab receipt with an engraved plate."""
    face = card(b, "black", 0.13, 0.18, 0.012, 10)
    b.prism("white", rect(0.11, 0.16, 0, 0.01), 0.001, face)
    b.prism("paper", rect(0.045, 0.11, 0, 0.04), 0.002, face)
    lines(b, face, "ink", 0.032, [0.13, 0.12, 0.11, 0.09, 0.08, 0.06], 0)
    b.prism("brass", rect(0.05, 0.012, 0, 0.018), 0.002, face)


def rink_puck(b):
    """A puck from the Ironbridge rink, on edge in a wooden stand."""
    b.box("wood", (-0.05, 0.05), (-0.03, 0.03), (0, 0.015))
    m = upright(0, 0.0125, 0.052, 0)
    b.prism("black", circle(0.038, 24), 0.025, m)


def chalk_line(b):
    """A roofer's chalk line reel, blue chalk still in it."""
    body = [p for p in circle(0.045, 20, 0, 0.05) if p[1] > 0.02] + [(0.03, 0.005), (0.0, -0.002), (-0.03, 0.005)]
    body.sort(key=lambda p: math.atan2(p[1] - 0.05, p[0]))
    m = upright(0, 0.015, 0, 0)
    b.prism("blue", body, 0.03, m)
    b.prism("steel", circle(0.012, 12, 0, 0.05), 0.034, m @ Matrix.Translation((0, 0, -0.002)))
    b.prism("black", rect(0.01, 0.035, 0.0, 0.05), 0.008, m @ Matrix.Translation((0, 0, 0.032)))
    b.box("steel", (-0.004, 0.004), (-0.02, 0.0), (0.0, 0.01))


def punch_card(b):
    """A full Midnight Perogy punch card: ten stamps."""
    face = card(b, "cream", 0.1, 0.06, 0.002, 14)
    b.prism("red", rect(0.1, 0.01, 0, 0.05), 0.0008, face)
    for row in range(2):
        for col in range(5):
            b.prism("red", circle(0.0045, 8, -0.036 + col * 0.018, 0.034 - row * 0.016), 0.0008, face)


def doorstep_flyer(b):
    """A Doorstep Circulars flyer, folded for a door handle."""
    face = card(b, "yellow", 0.1, 0.2, 0.002, 12)
    b.prism("red", rect(0.1, 0.06, 0, 0.13), 0.0008, face)
    b.prism("white", circle(0.022, 16, 0, 0.09), 0.0008, face)
    lines(b, face, "ink", 0.07, [0.05, 0.04, 0.03], 0)
    # the slit for the handle
    b.prism("black", circle(0.008, 10, 0, 0.175), 0.001, face)


def parcel(b):
    """Anything without a model yet: a small wrapped parcel."""
    b.box("kraft", (-0.06, 0.06), (-0.045, 0.045), (0, 0.07))
    b.box("lilac", (-0.008, 0.008), (-0.047, 0.047), (0, 0.072))
    b.box("lilac", (-0.062, 0.062), (-0.008, 0.008), (0, 0.072))


MODELS = {
    "disclosure-list": disclosure_list,
    "railers-program": railers_program,
    "pink-tile": pink_tile,
    "snow-shovel": snow_shovel,
    "shelter-glass": shelter_glass,
    "name-tag": name_tag,
    "tracker-tag": tracker_tag,
    "mouthpiece": mouthpiece,
    "bsr-magnet": bsr_magnet,
    "spare-fob": spare_fob,
    "swiftbite-fork": swiftbite_fork,
    "ice-scraper": ice_scraper,
    "ballast-apron": ballast_apron,
    "ashdown-apron": ashdown_apron,
    "er-mug": er_mug,
    "cab-receipt": cab_receipt,
    "rink-puck": rink_puck,
    "chalk-line": chalk_line,
    "punch-card": punch_card,
    "doorstep-flyer": doorstep_flyer,
    "parcel": parcel,
}


def build(name: str) -> bpy.types.Object:
    # Only the materials a model uses go on it.
    b = kit.Builder(MATERIALS)
    MODELS[name](b)
    ob = b.finish(name)
    me = ob.data
    used = sorted({p.material_index for p in me.polygons})
    keep = [me.materials[i] for i in used]
    remap = {old: new for new, old in enumerate(used)}
    index = [remap[p.material_index] for p in me.polygons]
    me.materials.clear()  # (this resets every face to slot 0)
    for m in keep:
        m["kind"] = "dynamic"
        me.materials.append(m)
    for p, i in zip(me.polygons, index):
        p.material_index = i
    return ob


def preview(objs: list[bpy.types.Object]) -> None:
    """Lay them out in rows for a picture to check them by."""
    cols = 7
    for i, ob in enumerate(objs):
        ob.location = ((i % cols) * 0.26 - 0.78, (i // cols) * 0.32, 0)
    scene = bpy.context.scene
    world = bpy.data.worlds.new("w")
    world.color = (0.6, 0.6, 0.62)
    scene.world = world
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 3.5
    sun_ob = bpy.data.objects.new("sun", sun)
    sun_ob.rotation_euler = (math.radians(50), 0, math.radians(30))
    scene.collection.objects.link(sun_ob)
    floor = kit.Builder({"floor": {"color": "#d8d4cc", "roughness": 0.8}})
    floor.box("floor", (-1.2, 1.2), (-0.4, 1.2), (-0.01, 0))
    floor.finish("floor")
    kit.configure_cycles(32)
    kit.render_previews([{"name": "all", "position": (0.0, -1.55, 1.1), "target": (0.0, 0.32, 0.03), "fov": 38, "preview": (1600, 900)}], 32, OUT_PREVIEW, "mementos")
    for ob in objs:
        ob.location = (0, 0, 0)


def main() -> None:
    OUT_GAME.mkdir(parents=True, exist_ok=True)
    OUT_PREVIEW.mkdir(parents=True, exist_ok=True)
    kit.reset()
    objs = [build(name) for name in MODELS]
    kit.log(f"{len(objs)} mementos, {sum(len(o.data.polygons) for o in objs)} faces")
    if "--no-preview" not in sys.argv:
        preview(objs)
    kit.export_glb(OUT_GAME / "mementos_props.glb", objs)
    kit.log("done")


if __name__ == "__main__":
    main()
