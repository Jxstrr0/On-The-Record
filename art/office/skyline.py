"""The view from the stage 3 corner office (docs/HANDOFF.md section 6: "city
and river view"): Carrow from high up a downtown tower on a winter
afternoon. Glass towers along the Sallow River, the river frozen with a dark
channel of open water down it, the Ninth Street bridge, Westbank across the
river, the Flats spreading east on the floodplain, and the flat prairie out
to the horizon (docs/bible/WORLD.md).

It's all made here, nothing downloaded: boxes for buildings and houses,
a ribbon for the river, little crowns for the bare trees, a physical sky
with a low south-west sun. Cycles renders it once as a 240 degree panorama
(the directions you can see through the two glass walls), which the room
script hangs outside the glass as a picture on a big curved screen
(`view_screen`). Distance haze is in every material (`haze`), so there's no
slow volume.

    python3 art/office/skyline.py [--size 4096] [--samples 64] [--out file.png]

stage3.py calls `make_view()`, which renders only when the cached picture is
missing (it takes a few minutes on four cores).

Directions (Blender, z up): +x is east, +y is north. The viewer stands at
the north-east corner of a tower, EYE metres up, and the panorama is centred
on north-east (azimuth 45 degrees, counter-clockwise from +x).
"""

from __future__ import annotations

import argparse
import math
import random
import sys
from pathlib import Path

import bpy  # noqa: I001  (first: it makes bmesh importable)
import bmesh
import numpy as np
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "lib"))
import kit  # noqa: E402

VIEW_IMAGE = kit.CACHE / "office3_view.png"

EYE = 104.0  # metres: about the 28th floor
# The panorama: 240 degrees wide, centred on north-east, from 45 degrees
# below the horizon (the street) to 35 above.
CENTRE = 45.0
SPAN = 240.0
LAT = (-45.0, 35.0)
SIZE = 4096
SAMPLES = 64

# The Sallow River's centre line, west to east, then bending south-east past
# the Flats (metres; the viewer is at the origin).
RIVER = [
    (-9000, 900), (-6000, 620), (-3000, 470), (-1200, 360), (0, 330), (700, 300),
    (1300, 170), (1800, -160), (2300, -620), (3000, -980), (4200, -1250), (9000, -1700),
]
RIVER_HALF = 125.0
CHANNEL_HALF = 30.0  # the open water down the middle
BRIDGE_X = 620.0  # the Ninth Street bridge, north to south

# Haze: the share of the haze colour at a distance d is 1 - exp(-d / HAZE_M).
HAZE_M = 5200.0
HAZE_COLOUR = (0.56, 0.6, 0.68)

rng = random.Random(1907)


# ---------------------------------------------------------------------------
# The river


def _river_np() -> np.ndarray:
    pts = np.array(RIVER, dtype=float)
    # densify (Catmull-Rom) so the ribbon bends smoothly
    out = []
    for i in range(len(pts) - 1):
        p0 = pts[max(i - 1, 0)]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[min(i + 2, len(pts) - 1)]
        for t in np.linspace(0, 1, 24, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(pts[-1])
    return np.array(out)


LINE = None


def river_line() -> np.ndarray:
    global LINE
    if LINE is None:
        LINE = _river_np()
    return LINE


def river_distance(x: float, y: float) -> float:
    """Distance from a point to the river's centre line."""
    line = river_line()
    a, b = line[:-1], line[1:]
    ab = b - a
    ap = np.array([x, y]) - a
    t = np.clip((ap * ab).sum(1) / (ab * ab).sum(1), 0, 1)
    d = ap - ab * t[:, None]
    return float(np.sqrt((d * d).sum(1)).min())


def north_of_river(x: float, y: float) -> bool:
    line = river_line()
    i = int(np.argmin(np.abs(line[:, 0] - x)))
    return y > line[i, 1]


# ---------------------------------------------------------------------------
# Materials


def haze(mat: bpy.types.Material) -> None:
    """Fade the material towards the haze colour with distance from the camera."""
    nt = mat.node_tree
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    src = out.inputs["Surface"].links[0].from_socket
    cam = nt.nodes.new("ShaderNodeCameraData")
    div = nt.nodes.new("ShaderNodeMath")
    div.operation = "DIVIDE"
    div.inputs[1].default_value = -HAZE_M
    nt.links.new(cam.outputs["View Distance"], div.inputs[0])
    exp = nt.nodes.new("ShaderNodeMath")
    exp.operation = "EXPONENT"
    nt.links.new(div.outputs[0], exp.inputs[0])
    inv = nt.nodes.new("ShaderNodeMath")
    inv.operation = "SUBTRACT"
    inv.inputs[0].default_value = 1.0
    nt.links.new(exp.outputs[0], inv.inputs[1])
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*HAZE_COLOUR, 1)
    em.inputs["Strength"].default_value = 1.0
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(inv.outputs[0], mix.inputs[0])
    nt.links.new(src, mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])


def plain(name: str, colour: tuple, rough: float = 0.85, metal: float = 0.0) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*colour, 1)
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    haze(mat)
    return mat


def twigs(name: str, colour: tuple, cover: float) -> bpy.types.Material:
    """A tree's crown: see-through in a fine noise, so a bare elm reads as a
    grey-brown haze of branches rather than a solid lump."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*colour, 1)
    bsdf.inputs["Roughness"].default_value = 1.0
    noise = nt.nodes.new("ShaderNodeTexNoise")
    # fine enough that a crown becomes a dither of twigs: a haze from afar
    noise.inputs["Scale"].default_value = 16.0
    noise.inputs["Detail"].default_value = 3.0
    noise.inputs["Roughness"].default_value = 0.6
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    nt.links.new(geo.outputs["Position"], noise.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeMath")
    ramp.operation = "GREATER_THAN"
    ramp.inputs[1].default_value = 1.0 - cover
    nt.links.new(noise.outputs["Fac"], ramp.inputs[0])
    clear = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(ramp.outputs[0], mix.inputs[0])
    nt.links.new(clear.outputs[0], mix.inputs[1])
    nt.links.new(bsdf.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    haze(mat)
    return mat


def facade(name: str, glass: tuple, band: tuple, lit_share: float, floor_h: float = 3.8, bay: float = 3.0, glass_rough: float = 0.12) -> bpy.types.Material:
    """A tower's skin from object-free world coordinates: floor bands, glass
    bays, and a share of the windows lit (offices with the lights on at
    half past three in December)."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Position"], sep.inputs[0])

    def math_node(op, a, b=None):
        n = nt.nodes.new("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                nt.links.new(v, n.inputs[i])
        return n.outputs[0]

    # which floor, and where in it
    fz = math_node("DIVIDE", sep.outputs["Z"], floor_h)
    floor_i = math_node("FLOOR", fz)
    in_floor = math_node("FRACT", fz)
    # which bay along the wall (x + y works for walls facing any way here)
    along = math_node("ADD", sep.outputs["X"], sep.outputs["Y"])
    bay_i = math_node("FLOOR", math_node("DIVIDE", along, bay))
    in_bay = math_node("FRACT", math_node("DIVIDE", along, bay))
    # the spandrel band at each floor, and a slim mullion between bays
    is_band = math_node("MAXIMUM", math_node("LESS_THAN", in_floor, 0.26), math_node("LESS_THAN", in_bay, 0.07))
    # a random number per window
    comb = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(floor_i, comb.inputs[0])
    nt.links.new(bay_i, comb.inputs[1])
    noise = nt.nodes.new("ShaderNodeTexWhiteNoise")
    noise.noise_dimensions = "3D"
    nt.links.new(comb.outputs[0], noise.inputs["Vector"])
    lit = math_node("LESS_THAN", noise.outputs["Value"], lit_share)
    lit = math_node("MULTIPLY", lit, math_node("SUBTRACT", 1.0, is_band))
    # colour: band or glass
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    nt.links.new(is_band, mix.inputs["Factor"])
    mix.inputs[6].default_value = (*glass, 1)
    mix.inputs[7].default_value = (*band, 1)
    nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    rough = nt.nodes.new("ShaderNodeMix")
    nt.links.new(is_band, rough.inputs["Factor"])
    rough.inputs[2].default_value = glass_rough
    rough.inputs[3].default_value = 0.8
    nt.links.new(rough.outputs[0], bsdf.inputs["Roughness"])
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Specular IOR Level"].default_value = 0.7
    bsdf.inputs["Emission Color"].default_value = (1.0, 0.78, 0.5, 1)
    em = math_node("MULTIPLY", lit, 0.35)
    nt.links.new(em, bsdf.inputs["Emission Strength"])
    haze(mat)
    return mat


def snow_ground() -> bpy.types.Material:
    """Snow, with the plowed street grid in the built-up parts."""
    mat = bpy.data.materials.new("ground")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Position"], sep.inputs[0])

    def m(op, a, b=None):
        n = nt.nodes.new("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                nt.links.new(v, n.inputs[i])
        return n.outputs[0]

    road_x = m("LESS_THAN", m("FRACT", m("DIVIDE", sep.outputs["X"], 100.0)), 0.12)
    road_y = m("LESS_THAN", m("FRACT", m("DIVIDE", sep.outputs["Y"], 100.0)), 0.12)
    road = m("MAXIMUM", road_x, road_y)
    # only in town: fade the grid out past 4.5 km
    r = m("SQRT", m("ADD", m("MULTIPLY", sep.outputs["X"], sep.outputs["X"]), m("MULTIPLY", sep.outputs["Y"], sep.outputs["Y"])))
    town = m("LESS_THAN", r, 4500.0)
    road = m("MULTIPLY", road, town)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 0.02
    nt.links.new(geo.outputs["Position"], noise.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    nt.links.new(road, mix.inputs["Factor"])
    snow = nt.nodes.new("ShaderNodeMix")
    snow.data_type = "RGBA"
    nt.links.new(noise.outputs["Fac"], snow.inputs["Factor"])
    snow.inputs[6].default_value = (0.7, 0.72, 0.76, 1)
    snow.inputs[7].default_value = (0.86, 0.87, 0.9, 1)
    nt.links.new(snow.outputs[2], mix.inputs[6])
    mix.inputs[7].default_value = (0.2, 0.2, 0.21, 1)
    nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.9
    haze(mat)
    return mat


# ---------------------------------------------------------------------------
# Geometry


class Mesh:
    """One bmesh per material group, joined into an object at the end."""

    def __init__(self):
        self.bm = bmesh.new()
        self.mats: list[bpy.types.Material] = []

    def slot(self, mat: bpy.types.Material) -> int:
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def block(self, mat, cx, cy, w, d, h, turn=0.0, z0=0.0, roof=None, ridge=0.0):
        """A box (w along its own x, d along y) turned by `turn` radians, with
        an optional pitched roof `ridge` metres high in material `roof` (or,
        with no ridge, a flat roof in it)."""
        c, s = math.cos(turn), math.sin(turn)

        def p(x, y, z):
            return (cx + x * c - y * s, cy + x * s + y * c, z)

        hw, hd = w / 2, d / 2
        corners = [(-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd)]
        bot = [self.bm.verts.new(p(x, y, z0)) for x, y in corners]
        top = [self.bm.verts.new(p(x, y, z0 + h)) for x, y in corners]
        k = self.slot(mat)
        for i in range(4):
            j = (i + 1) % 4
            self.bm.faces.new((bot[i], bot[j], top[j], top[i])).material_index = k
        if roof is None or ridge <= 0:
            self.bm.faces.new(top).material_index = k if roof is None else self.slot(roof)
            return
        r = self.slot(roof)
        a = self.bm.verts.new(p(-hw, 0, z0 + h + ridge))
        b = self.bm.verts.new(p(hw, 0, z0 + h + ridge))
        self.bm.faces.new((top[0], top[1], b, a)).material_index = r
        self.bm.faces.new((top[2], top[3], a, b)).material_index = r
        self.bm.faces.new((top[1], top[2], b)).material_index = k
        self.bm.faces.new((top[3], top[0], a)).material_index = k

    def crown(self, mat, x, y, r, h, z0=0.0):
        """A tree's crown: a lumpy, rounded blob (two rings) on a short trunk;
        the material makes it see-through like bare branches."""
        k = self.slot(mat)
        n = 7
        rings = []
        for zf, rf in ((0.35, 0.8), (0.65, 1.0)):
            rings.append([
                self.bm.verts.new((
                    x + r * rf * rng.uniform(0.8, 1.15) * math.cos(2 * math.pi * (i + zf) / n),
                    y + r * rf * rng.uniform(0.8, 1.15) * math.sin(2 * math.pi * (i + zf) / n),
                    z0 + h * zf,
                ))
                for i in range(n)
            ])
        top = self.bm.verts.new((x, y, z0 + h))
        bot = self.bm.verts.new((x, y, z0 + h * 0.12))
        a, b = rings
        for i in range(n):
            j = (i + 1) % n
            self.bm.faces.new((b[i], b[j], top)).material_index = k
            self.bm.faces.new((a[i], a[j], b[j], b[i])).material_index = k
            self.bm.faces.new((a[j], a[i], bot)).material_index = k

    def finish(self, name: str) -> bpy.types.Object:
        me = bpy.data.meshes.new(name)
        self.bm.normal_update()
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(m)
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        return ob


def in_view(x: float, y: float, margin: float = 25.0) -> bool:
    """Only build what the panorama can see (plus a margin)."""
    if math.hypot(x, y) < 60:
        return False
    a = math.degrees(math.atan2(y, x))
    lo, hi = CENTRE - SPAN / 2 - margin, CENTRE + SPAN / 2 + margin
    return lo <= a <= hi or lo <= a + 360 <= hi or lo <= a - 360 <= hi


def build_city() -> None:
    M = {
        "snowroof": plain("snowroof", (0.84, 0.85, 0.88), 0.8),
        "wall_a": plain("wall_a", (0.42, 0.38, 0.33)),
        "wall_b": plain("wall_b", (0.3, 0.32, 0.36)),
        "wall_c": plain("wall_c", (0.5, 0.47, 0.42)),
        "wall_d": plain("wall_d", (0.22, 0.2, 0.19)),
        "wall_e": plain("wall_e", (0.38, 0.4, 0.43)),
        "brick": plain("brick", (0.32, 0.17, 0.12)),
        "concrete": plain("concrete", (0.5, 0.49, 0.47), 0.8),
        "tree": twigs("tree", (0.1, 0.085, 0.075), 0.6),
        "spruce": twigs("spruce", (0.05, 0.065, 0.06), 0.8),
        "ice": plain("ice", (0.5, 0.56, 0.63), 0.25),
        "water": plain("water", (0.02, 0.03, 0.04), 0.18),
        "bank": plain("bank", (0.55, 0.56, 0.58), 0.95),
        "steel": plain("steel", (0.25, 0.27, 0.3), 0.4, 0.6),
        "roof": plain("roof", (0.62, 0.63, 0.65), 0.9),
        "plant": plain("plant", (0.34, 0.34, 0.35), 0.7),
    }
    towers = [
        facade("glass_blue", (0.03, 0.045, 0.06), (0.12, 0.13, 0.15), 0.07, glass_rough=0.05),
        facade("glass_bronze", (0.05, 0.038, 0.026), (0.15, 0.13, 0.11), 0.06, glass_rough=0.05),
        facade("glass_grey", (0.045, 0.05, 0.055), (0.22, 0.22, 0.23), 0.08, glass_rough=0.06),
        facade("concrete_windows", (0.05, 0.055, 0.06), (0.4, 0.38, 0.36), 0.1, 3.4, 2.4, 0.3),
    ]
    walls = [M[k] for k in ("wall_a", "wall_b", "wall_c", "wall_d", "wall_e", "brick")]

    city = Mesh()
    # Downtown, south of the river around the viewer: towers near the core,
    # lower blocks further out.
    for i in range(-14, 12):
        for j in range(-14, 4):
            bx, by = i * 100 + 56, j * 100 + 56
            if not in_view(bx, by, 40) or river_distance(bx, by) < RIVER_HALF + 70:
                continue
            core = math.hypot(bx - 100, (by + 250) * 1.3)
            if core < 1100:
                # one to three buildings filling the block
                n = rng.choice((1, 1, 2, 2, 3))
                for k in range(n):
                    w = 88 / n - 6
                    cx = bx - 44 + (k + 0.5) * 88 / n
                    tall = max(0.0, 1 - core / 1100)
                    if rng.random() < 0.06 * tall:
                        tall = 1.25  # now and then a landmark tower
                    h = rng.uniform(12, 28) + tall * tall * rng.uniform(40, 150)
                    if math.hypot(cx, by) < 220:
                        h = min(h, EYE - 30)  # the near neighbours: we look down on their roofs
                    mat = rng.choice(towers) if h > 35 else rng.choice([towers[3], M["brick"], M["concrete"], M["wall_c"]])
                    dd = rng.uniform(55, 84)
                    city.block(mat, cx, by, w, dd, h, 0.0, 0.0, M["roof"])
                    if h > 30:
                        # the mechanical penthouse on the roof
                        city.block(M["plant"], cx + rng.uniform(-w / 5, w / 5), by + rng.uniform(-dd / 5, dd / 5), w * 0.35, dd * 0.3, rng.uniform(3, 6), 0.0, h, M["roof"])
            elif bx > 900 and not north_of_river(bx, by):
                pass  # the Flats, below
            else:
                for k in range(rng.randint(2, 4)):
                    city.block(rng.choice(walls + [M["concrete"]]), bx + rng.uniform(-30, 30), by + rng.uniform(-30, 30), rng.uniform(20, 40), rng.uniform(20, 40), rng.uniform(6, 18), 0.0, 0.0, M["roof"])

    # Houses: the Flats (east, on the floodplain) and Westbank (across the
    # river), out to about 4.5 km; fewer and bigger lumps beyond 2.5 km,
    # where a house is under a pixel.
    for i in range(-45, 46):
        for j in range(-30, 46):
            bx, by = i * 100 + 56, j * 100 + 56
            dist = math.hypot(bx, by)
            if dist > 4600 or not in_view(bx, by, 30):
                continue
            if river_distance(bx, by) < RIVER_HALF + 90:
                continue
            south = not north_of_river(bx, by)
            if south and bx < 900 and by > -1500 and math.hypot(bx - 100, (by + 250) * 1.3) < 1300:
                continue  # downtown, done above
            if south and bx < 900:
                continue
            # Westbank's two big sites: the hospital and the university
            if math.hypot(bx + 700, by - 1050) < 220 or math.hypot(bx - 1000, by - 1300) < 320:
                continue
            if dist < 2500:
                for row in (-24, 24):
                    for k in range(6):
                        cx = bx - 37 + k * 14.8 + rng.uniform(-1, 1)
                        cy = by + row
                        h = rng.choice((3.0, 3.2, 5.8, 6.0))
                        city.block(rng.choice(walls), cx, cy, 10.5, rng.uniform(9, 12), h, 0.0, 0.0, M["snowroof"], rng.uniform(2.2, 3.4))
                # elms along the boulevards and trees in the back yards
                for k in range(rng.randint(5, 10)):
                    city.crown(M["tree"], bx + rng.uniform(-44, 44), by + rng.choice((-44, -5, 0, 5, 44)) + rng.uniform(-3, 3), rng.uniform(4, 7), rng.uniform(10, 17))
            else:
                for row in (-24, 24):
                    for k in range(2):
                        city.block(rng.choice(walls), bx - 22 + k * 44, by + row, 36, 12, rng.uniform(3, 6), 0.0, 0.0, M["snowroof"], 2.5)
                if rng.random() < 0.6:
                    city.crown(M["tree"], bx + rng.uniform(-40, 40), by, rng.uniform(6, 10), rng.uniform(10, 16))

    # The hospital (Westbank General) and the university
    for (cx, cy, w, d, h) in [(-700, 1050, 160, 60, 34), (-760, 980, 50, 120, 46), (-620, 1120, 90, 50, 22), (-830, 1100, 70, 70, 28)]:
        city.block(towers[3], cx, cy, w, d, h)
    for k in range(9):
        a = k * 0.7
        city.block(rng.choice([M["brick"], towers[3], M["concrete"]]), 1000 + 230 * math.cos(a), 1300 + 200 * math.sin(a), rng.uniform(50, 90), rng.uniform(30, 50), rng.uniform(14, 30), a)

    # The river valley: trees along both banks, spruce among them
    line = river_line()
    for (x0, y0), (x1, y1) in zip(line[:-1], line[1:]):
        seg = math.hypot(x1 - x0, y1 - y0)
        nx, ny = -(y1 - y0) / seg, (x1 - x0) / seg
        for t in np.arange(0, seg, 2.5):
            for side in (-1, 1):
                if rng.random() < 0.6:
                    # the river valley parks, a band of trees on each bank
                    off = RIVER_HALF + 8 + rng.random() ** 1.2 * 150
                    x = x0 + (x1 - x0) * t / seg + nx * side * off
                    y = y0 + (y1 - y0) * t / seg + ny * side * off
                    if not in_view(x, y, 30) or math.hypot(x, y) > 6000:
                        continue
                    if rng.random() < 0.12:
                        city.crown(M["spruce"], x, y, rng.uniform(2.5, 3.5), rng.uniform(12, 18))
                    else:
                        city.crown(M["tree"], x, y, rng.uniform(4, 7), rng.uniform(10, 17))

    # Shelterbelts out on the prairie: dark lines of trees round farmyards
    for k in range(70):
        a = math.radians(rng.uniform(CENTRE - SPAN / 2, CENTRE + SPAN / 2))
        r = rng.uniform(5500, 14000)
        x, y = r * math.cos(a), r * math.sin(a)
        if river_distance(x, y) < 400:
            continue
        city.block(M["spruce"], x, y, rng.uniform(120, 300), 14, 12)
        city.block(M["spruce"], x + rng.choice((-70, 70)), y + 50, 14, rng.uniform(80, 160), 12)
        city.block(rng.choice(walls), x, y + 40, 14, 10, 6, 0, 0, M["snowroof"], 3)
    city.finish("city")

    # The river: snow-covered ice, a dark channel of open water, banks
    water = Mesh()
    # (laid just over the ground, which runs on underneath)
    for half, mat, z in ((RIVER_HALF + 14, M["bank"], 0.15), (RIVER_HALF, M["ice"], 0.3), (CHANNEL_HALF, M["water"], 0.4)):
        k = water.slot(mat)
        left, right = [], []
        for idx in range(len(line)):
            p = line[idx]
            q = line[min(idx + 1, len(line) - 1)] - line[max(idx - 1, 0)]
            q = q / np.linalg.norm(q)
            n = np.array([-q[1], q[0]])
            w = half * (1 + 0.15 * math.sin(idx * 0.37)) if mat is M["water"] else half
            left.append(water.bm.verts.new((*(p + n * w), z)))
            right.append(water.bm.verts.new((*(p - n * w), z)))
        for a in range(len(line) - 1):
            water.bm.faces.new((right[a], right[a + 1], left[a + 1], left[a])).material_index = k
    # the Ninth Street bridge: deck, rails and piers, north to south
    y_mid = float(np.interp(BRIDGE_X, line[:, 0], line[:, 1]))
    span = RIVER_HALF + 40
    water.block(M["concrete"], BRIDGE_X, y_mid, 22, span * 2 + 60, 2.2, 0.0, 9.0, M["roof"])
    for side in (-1, 1):
        water.block(M["steel"], BRIDGE_X + side * 10.5, y_mid, 0.6, span * 2 + 60, 1.2, 0.0, 11.2)
    for t in np.linspace(-span + 30, span - 30, 5):
        water.block(M["concrete"], BRIDGE_X, y_mid + t, 16, 5, 9.0, 0.0, -1.5)
    water.finish("river")

    # the ground: snow and plowed streets
    g = bpy.data.meshes.new("ground")
    bm = bmesh.new()
    s = 40000
    vs = [bm.verts.new(v) for v in ((-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0))]
    bm.faces.new(vs)
    bm.to_mesh(g)
    bm.free()
    g.materials.append(snow_ground())
    ob = bpy.data.objects.new("ground", g)
    bpy.context.scene.collection.objects.link(ob)


def build_sky() -> None:
    scene = bpy.context.scene
    world = bpy.data.worlds.new("winter")
    world.use_nodes = True
    nt = world.node_tree
    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = "MULTIPLE_SCATTERING"
    # a quarter past three in December: the sun low in the south-west
    sky.sun_elevation = math.radians(7.5)
    # (the sky's rotation runs clockwise from north; azimuths here run
    # counter-clockwise from east)
    sky.sun_rotation = math.radians(90 - 225)
    sky.altitude = EYE + 480  # Carrow sits on the prairie, about 480 m up
    sky.air_density = 1.0
    sky.aerosol_density = 1.6
    sky.sun_disc = True
    bg = nt.nodes["Background"]
    bg.inputs["Strength"].default_value = 0.14
    nt.links.new(sky.outputs["Color"], bg.inputs["Color"])
    scene.world = world
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 3.2
    sun.angle = math.radians(0.6)
    sun.color = (1.0, 0.78, 0.58)
    ob = bpy.data.objects.new("sun", sun)
    az, el = math.radians(225), math.radians(7.5)
    d = -Vector((math.cos(az) * math.cos(el), math.sin(az) * math.cos(el), math.sin(el)))
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(ob)


def render(out: Path, size: int, samples: int) -> None:
    scene = bpy.context.scene
    kit.configure_cycles(samples)
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = 0.0
    cam_data = bpy.data.cameras.new("view")
    cam_data.type = "PANO"
    cam_data.panorama_type = "EQUIRECTANGULAR"
    cam_data.longitude_min = math.radians(-SPAN / 2)
    cam_data.longitude_max = math.radians(SPAN / 2)
    cam_data.latitude_min = math.radians(LAT[0])
    cam_data.latitude_max = math.radians(LAT[1])
    cam_data.clip_end = 60000
    cam = bpy.data.objects.new("view", cam_data)
    cam.location = (0, 0, EYE)
    # Like any camera it looks down its local -z: tip it level (+y), then
    # turn it to face the panorama's centre.
    cam.rotation_euler = (math.radians(90), 0, math.radians(CENTRE - 90))
    scene.collection.objects.link(cam)
    scene.camera = cam
    scene.render.resolution_x = size
    # A multiple of four: phones and the KTX2 textures the pack step makes
    # store pictures in 4x4 blocks, and a picture that doesn't fit draws black.
    scene.render.resolution_y = 4 * round(size * (LAT[1] - LAT[0]) / SPAN / 4)
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_depth = "8"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.filepath = str(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.render.render(write_still=True)
    kit.log(f"view: {out.name} {scene.render.resolution_x}x{scene.render.resolution_y}")


def make_view(size: int = SIZE, samples: int = SAMPLES, out: Path = VIEW_IMAGE, force: bool = False) -> Path:
    """Render the panorama into the cache unless it's already there. Leaves
    the scene empty for the room script to build in."""
    if out.exists() and not force:
        return out
    kit.reset()
    build_city()
    build_sky()
    render(out, size, samples)
    kit.reset()
    return out


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--size", type=int, default=SIZE)
    p.add_argument("--samples", type=int, default=SAMPLES)
    p.add_argument("--out", type=Path, default=VIEW_IMAGE)
    a = p.parse_args(argv)
    make_view(a.size, a.samples, a.out, force=True)


if __name__ == "__main__":
    main()
