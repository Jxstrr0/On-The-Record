"""Photographs of places for the case board (game/render/case-board.ts).

Small stills a lawyer might have pinned up after going out to look, all
modelled here from boxes and cylinders (no outside assets) and rendered in
Cycles, then aged a little like a print or a security camera's picture.

  python3 art/office/board_photos.py                 everything
  python3 art/office/board_photos.py --only gault    one of them

Writes public/board/<name>.webp (480 x 400). Needs `pip install bpy pillow`.
Stage 2's places are in board_photos_stage2.py.
"""

import argparse
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "board"
TMP = ROOT / "art" / "out" / "tmp"
SIZE = (480, 400)


# ---- Building blocks -------------------------------------------------------


def reset(sky, strength):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    world = bpy.data.worlds.new("night")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (*sky, 1)
    bg.inputs[1].default_value = strength


def mat(name, color, rough=0.8, emit=0.0, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*color, 1)
        b.inputs["Emission Strength"].default_value = emit
    return m


def mesh(verts, faces, m, bevel=0.0):
    me = bpy.data.meshes.new("m")
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new("m", me)
    bpy.context.collection.objects.link(o)
    me.materials.append(m)
    if bevel:
        mod = o.modifiers.new("b", "BEVEL")
        mod.width = bevel
        mod.segments = 3
    return o


BOX = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


def box(m, x, y, z, bevel=0.0):
    (x0, x1), (y0, y1), (z0, z1) = x, y, z
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    return mesh(v, BOX, m, bevel)


def rod(m, a, b, r0, r1=None, n=8):
    a, b = Vector(a), Vector(b)
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r0, radius2=r0 if r1 is None else r1, depth=(b - a).length, location=(a + b) / 2)
    o = bpy.context.object
    o.rotation_euler = (b - a).to_track_quat("Z", "Y").to_euler()
    o.data.materials.append(m)
    return o


def ground(m, size, bumps, rng, z=0.0):
    """Lumpy snow: a grid nudged up and down."""
    n = 70
    v = [(-size + 2 * size * i / n, -size + 2 * size * j / n, 0) for j in range(n + 1) for i in range(n + 1)]
    v = [(x, y, z + bumps(x, y) + rng.uniform(-0.02, 0.02)) for x, y, _ in v]
    f = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    o = mesh(v, f, m)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def lamp(at, color, power, radius=0.15):
    d = bpy.data.lights.new("l", "POINT")
    d.color, d.energy, d.shadow_soft_size = color, power, radius
    o = bpy.data.objects.new("l", d)
    o.location = at
    bpy.context.collection.objects.link(o)


def camera(at, target, lens):
    c = bpy.data.cameras.new("c")
    c.lens = lens
    o = bpy.data.objects.new("c", c)
    o.location = at
    o.rotation_euler = (Vector(target) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)
    bpy.context.scene.camera = o


def render(name, exposure):
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = 160
    s.cycles.use_denoising = True
    s.render.resolution_x, s.render.resolution_y = SIZE
    s.view_settings.view_transform = "AgX"
    s.view_settings.exposure = exposure
    TMP.mkdir(parents=True, exist_ok=True)
    s.render.image_settings.file_format = "PNG"
    s.render.filepath = str(TMP / f"board-{name}.png")
    bpy.ops.render.render(write_still=True)
    return Image.open(s.render.filepath).convert("RGB")


def grain(img, amount, rng):
    noise = Image.effect_noise(img.size, amount).convert("L")
    return ImageChops.overlay(img, Image.merge(img.mode, [noise] * len(img.getbands())))


def tree(m, at, height, rng, lean=0.0):
    def grow(p, d, length, r, depth):
        q = p + d * length
        rod(m, p, q, r, r * 0.65, 6)
        if depth == 0:
            return
        for _ in range(3):
            nd = (d + Vector((rng.uniform(-0.7, 0.7), rng.uniform(-0.7, 0.7), rng.uniform(-0.1, 0.5)))).normalized()
            grow(q, nd, length * rng.uniform(0.6, 0.8), r * 0.62, depth - 1)

    grow(Vector(at), Vector((lean, 0, 1)).normalized(), height * 0.34, height * 0.022, 4)


# ---- Gault Street, from Mrs. Becker's side ---------------------------------


def house(x, w, walls, snow, trim, glass, lit=None):
    """A bungalow across the street, its front at y = 9, the gable facing us."""
    y = 9.0
    box(walls, (x - w / 2, x + w / 2), (y, y + 8), (0, 3.0))
    e, top = 0.45, 5.0
    v = [(x - w / 2 - e, y - 0.5, 2.9), (x + w / 2 + e, y - 0.5, 2.9), (x, y - 0.5, top), (x - w / 2 - e, y + 8, 2.9), (x + w / 2 + e, y + 8, 2.9), (x, y + 8, top)]
    mesh([(a, b + 0.15, c - 0.12) for a, b, c in v], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1)], walls)
    # snow on the roof: two thick slabs
    for s in (-1, 1):
        a = (x + s * (w / 2 + e), 2.95)
        t = 0.24
        q = [(a[0], y - 0.55, a[1]), (x, y - 0.55, top + 0.05), (x, y + 8, top + 0.05), (a[0], y + 8, a[1])]
        q += [(p[0], p[1], p[2] + t) for p in q]
        mesh(q, BOX if s < 0 else [f[::-1] for f in BOX], snow, 0.08)
    # a window with trim, and the door on its stoop
    wx = x - w * 0.24
    box(trim, (wx - 0.95, wx + 0.95), (y - 0.06, y), (1.0, 2.35))
    box(lit or glass, (wx - 0.85, wx + 0.85), (y - 0.09, y - 0.05), (1.1, 2.25))
    box(trim, (wx - 0.03, wx + 0.03), (y - 0.11, y - 0.08), (1.1, 2.25))
    dx = x + w * 0.22
    box(trim, (dx - 0.55, dx + 0.55), (y - 0.05, y), (0.45, 2.6))
    box(mat("door", (0.1, 0.05, 0.04)), (dx - 0.45, dx + 0.45), (y - 0.09, y - 0.04), (0.45, 2.5))
    for i in range(3):
        box(snow, (dx - 0.8, dx + 0.8), (y - 0.5 - 0.35 * (i + 1), y - 0.02), (0, 0.45 - 0.15 * i), 0.04)
    return dx, y


def pickup(x, y, paint, black, glass, chrome, red, snow):
    """Parked along the curb, side on, nose to the left."""
    # wheels
    for wx in (-1.75, 1.75):
        for wy in (-0.86, 0.72):
            rod(black, (x + wx, y + wy, 0.4), (x + wx, y + wy + 0.24, 0.4), 0.4, n=28)
            rod(chrome, (x + wx, y + wy - 0.01, 0.4), (x + wx, y + wy + 0.02, 0.4), 0.2, n=20)
    box(paint, (x - 2.75, x + 2.7), (y - 0.88, y + 0.88), (0.5, 1.02), 0.08)
    box(black, (x - 2.6, x + 2.6), (y - 0.8, y + 0.8), (0.34, 0.55))
    # the bed's sides
    box(paint, (x + 0.75, x + 2.7), (y - 0.88, y - 0.78), (0.95, 1.28), 0.03)
    box(paint, (x + 0.75, x + 2.7), (y + 0.78, y + 0.88), (0.95, 1.28), 0.03)
    box(paint, (x + 2.6, x + 2.7), (y - 0.88, y + 0.88), (0.95, 1.28), 0.03)
    box(snow, (x + 0.8, x + 2.6), (y - 0.78, y + 0.78), (0.95, 1.2), 0.08)
    # hood and its snow
    box(paint, (x - 2.72, x - 1.2), (y - 0.84, y + 0.84), (0.98, 1.16), 0.07)
    # cab: a tapered block, glass set into it
    lo, hi, t = 1.02, 1.8, 0.12
    v = [(x - 1.3, y - 0.86, lo), (x + 0.78, y - 0.86, lo), (x + 0.78, y + 0.86, lo), (x - 1.3, y + 0.86, lo),
         (x - 0.62, y - 0.72, hi), (x + 0.6, y - 0.72, hi), (x + 0.6, y + 0.72, hi), (x - 0.62, y + 0.72, hi)]
    mesh(v, BOX, paint, 0.06)
    for a, b in ((-1.02, -0.22), (-0.12, 0.6)):
        q = [(x + a, y - 0.875, 1.12), (x + b, y - 0.875, 1.12), (x + min(b, 0.55), y - 0.745, 1.72), (x + max(a, -0.62), y - 0.745, 1.72)]
        mesh([(p[0], p[1] - 0.012, p[2]) for p in q], [(0, 1, 2, 3)], glass)
    # the windshield, frosted
    mesh([(x - 1.29, y - 0.76, 1.1), (x - 1.29, y + 0.76, 1.1), (x - 0.68, y + 0.66, 1.75), (x - 0.68, y - 0.66, 1.75)], [(0, 1, 2, 3)], mat("frost", (0.55, 0.62, 0.7), 0.5))
    box(snow, (x - 0.6, x + 0.58), (y - 0.7, y + 0.7), (1.79, 1.9), 0.05)
    box(chrome, (x - 2.86, x - 2.7), (y - 0.86, y + 0.86), (0.5, 0.72), 0.03)
    box(red, (x + 2.69, x + 2.73), (y - 0.86, y - 0.72), (0.86, 1.12))


def gault(rng):
    reset((0.012, 0.018, 0.04), 1.0)
    snow = mat("snow", (0.82, 0.86, 0.92), 0.9)
    road = mat("road", (0.34, 0.37, 0.42), 0.6)
    trim, glass = mat("trim", (0.6, 0.6, 0.58)), mat("glass", (0.012, 0.016, 0.025), 0.12)
    bark = mat("bark", (0.05, 0.04, 0.035))
    black, chrome = mat("black", (0.012, 0.012, 0.014), 0.6), mat("chrome", (0.5, 0.52, 0.55), 0.3, metal=1.0)
    warm = mat("warm", (1.0, 0.62, 0.28), emit=2.2)

    def lumps(x, y):
        bank = 0.55 * math.exp(-((y - 4.4) ** 2) / 0.5) + 0.5 * math.exp(-((y + 5.4) ** 2) / 0.6)
        flat = 0.0 if -4.6 < y < 3.8 else 0.1
        return bank * (0.8 + 0.2 * math.sin(x * 1.7)) + flat - 0.02

    ground(snow, 34, lumps, rng)
    box(road, (-40, 40), (-4.6, 3.6), (-0.3, 0.02))
    # ruts of packed snow
    for ry in (-3.0, -1.4, 0.2):
        box(snow, (-40, 40), (ry, ry + 0.55), (0, 0.045), 0.02)
    # three houses: only the middle one (the Szabos') has its porch light out
    house(-11.5, 8.5, mat("wall_a", (0.24, 0.28, 0.33)), snow, trim, glass, warm)
    dx, y = house(0.6, 9.0, mat("wall_b", (0.36, 0.33, 0.28)), snow, trim, glass)
    box(black, (dx - 0.85, dx - 0.72), (y - 0.16, y - 0.02), (2.0, 2.25))
    nx, _ = house(13.0, 8.5, mat("wall_c", (0.3, 0.2, 0.17)), snow, trim, glass)
    box(warm, (nx - 0.85, nx - 0.7), (y - 0.18, y - 0.03), (2.0, 2.25))
    lamp((nx - 0.78, y - 0.45, 2.1), (1.0, 0.66, 0.35), 45, 0.08)
    lamp((-13.4, y - 1.4, 1.7), (1.0, 0.62, 0.3), 25, 0.6)
    pickup(-0.6, 2.5, mat("paint", (0.05, 0.11, 0.17), 0.3), black, glass, chrome, mat("tail", (0.3, 0.01, 0.01), 0.3), snow)
    tree(bark, (-5.6, 6.3, 0), 8.5, rng, 0.05)
    tree(bark, (7.0, 6.6, 0), 7.5, rng, -0.06)
    # the street light, well down the block
    rod(black, (-9.2, 4.6, 0), (-9.2, 4.6, 7.2), 0.09)
    rod(black, (-9.2, 4.6, 7.2), (-9.2, 2.6, 7.5), 0.06)
    box(mat("bulb", (1.0, 0.72, 0.42), emit=30), (-9.35, -9.05), (2.3, 2.8), (7.36, 7.46))
    lamp((-9.2, 2.6, 7.1), (1.0, 0.68, 0.38), 900, 0.25)
    camera((3.4, -19.5, 2.3), (-0.6, 5.0, 1.75), 62)
    img = render("gault", 1.35)
    # a phone held up in the cold: a touch soft, a little noise
    return grain(img.filter(ImageFilter.GaussianBlur(0.4)), 7, rng)


# ---- The one doorbell camera, facing the alley -----------------------------


def alley(rng):
    reset((0.03, 0.035, 0.045), 1.0)
    snow, wood = mat("snow", (0.85, 0.86, 0.88), 0.9), mat("wood", (0.16, 0.14, 0.12))
    metal, dark = mat("metal", (0.33, 0.34, 0.35), 0.5), mat("dark", (0.03, 0.03, 0.035))
    door = mat("door", (0.42, 0.42, 0.42), 0.6)
    ground(snow, 26, lambda x, y: 0.12 * math.sin(x * 0.9) * math.sin(y * 0.7) + (0.3 if abs(x) > 2.7 else 0), rng)
    for s, n in ((-1, 60), (1, 60)):
        for i in range(n):
            y = 1.2 + i * 0.32
            h = 1.75 + rng.uniform(-0.06, 0.05)
            if s > 0 and 6.0 < y < 11.0:
                continue
            box(wood, (s * 3.4 - 0.03, s * 3.4 + 0.03), (y, y + 0.28), (0, h))
        box(snow, (s * 3.4 - 0.08, s * 3.4 + 0.08), (1.2, 6.0 if s > 0 else 20.4), (1.78, 1.88), 0.04)
    # a garage on the right, bins, a power pole
    box(wood, (3.3, 8.5), (6.0, 11.0), (0, 2.7))
    box(snow, (3.0, 8.8), (5.7, 11.3), (2.7, 3.0), 0.1)
    for i in range(5):
        box(door, (3.24, 3.31), (6.6, 10.4), (0.1 + i * 0.44, 0.5 + i * 0.44), 0.02)
    for bx, by in ((-2.7, 4.3), (-2.75, 5.3)):
        box(dark, (bx - 0.32, bx + 0.32), (by - 0.35, by + 0.35), (0.1, 1.05), 0.05)
        box(snow, (bx - 0.36, bx + 0.36), (by - 0.39, by + 0.39), (1.05, 1.25), 0.08)
    rod(wood, (-2.9, 12, 0), (-2.9, 12, 9), 0.15)
    rod(wood, (-4.0, 12, 7.6), (-1.8, 12, 7.6), 0.06)
    box(metal, (-9, 9), (22, 22.3), (0, 3.4))
    lamp((0.0, 0.2, 2.3), (0.9, 0.95, 1.0), 150, 0.1)
    lamp((3.0, 8.4, 2.6), (1.0, 0.95, 0.85), 110, 0.1)
    # falling snow, lit by the camera
    flake = mat("flake", (1, 1, 1), emit=0.9)
    for _ in range(420):
        p = Vector((rng.uniform(-4, 4), rng.uniform(0.9, 12), rng.uniform(0.1, 5)))
        d = Vector((0.03, 0, -0.07)) * rng.uniform(0.6, 1.4)
        rod(flake, p, p + d, 0.008 + 0.0012 * p.y, n=5)
    camera((0, -0.4, 1.35), (0.15, 8, 1.15), 17)
    img = render("alley", 0.9).convert("L")
    # the camera's own picture: bent at the edges, scan lines, a time stamp
    w, h = img.size
    bent = Image.new("L", img.size)
    src, dst = img.load(), bent.load()
    for j in range(h):
        for i in range(w):
            u, v = (i / w - 0.5) * 2, (j / h - 0.5) * 2
            k = 0.78 + 0.13 * (u * u + v * v)
            x, y = int((u * k / 2 + 0.5) * w), int((v * k / 2 + 0.5) * h)
            dst[i, j] = src[min(w - 1, max(0, x)), min(h - 1, max(0, y))]
    lines = Image.new("L", img.size, 255)
    d = ImageDraw.Draw(lines)
    for j in range(0, h, 3):
        d.line([(0, j), (w, j)], fill=226)
    out = grain(ImageChops.multiply(bent, lines), 11, rng)
    d = ImageDraw.Draw(out)
    font = ImageFont.load_default(20)
    d.text((14, h - 34), "FRONT DOOR", fill=235, font=font)
    d.text((w - 14, h - 34), "11:41 PM", fill=235, font=font, anchor="ra")
    return Image.merge("RGB", [out.point(lambda v, k=k: int(v * k)) for k in (0.93, 1.0, 0.97)])


# ---- More places, one or two boxes at a time --------------------------------


def basics():
    """The materials most scenes share."""
    return {
        "snow": mat("snow", (0.82, 0.86, 0.92), 0.9),
        "black": mat("black", (0.012, 0.012, 0.014), 0.6),
        "chrome": mat("chrome", (0.5, 0.52, 0.55), 0.3, metal=1.0),
        "glass": mat("glass", (0.012, 0.016, 0.025), 0.12),
        "red": mat("tail", (0.3, 0.01, 0.01), 0.3),
        "concrete": mat("concrete", (0.3, 0.3, 0.29), 0.85),
        "wood": mat("wood", (0.3, 0.2, 0.12), 0.8),
        "white": mat("white", (0.75, 0.75, 0.73), 0.7),
    }


def truck(x, y, paint, m, snow=None):
    pickup(x, y, paint, m["black"], m["glass"], m["chrome"], m["red"], snow or m["snow"])


def stamp(img, left, right):
    """What a camera prints along the bottom, inside what the print shows."""
    d = ImageDraw.Draw(img)
    d.rectangle((0, img.height - 42, img.width, img.height), fill=(14, 15, 17))
    font = ImageFont.load_default(20)
    d.text((48, img.height - 34), left, fill=(235, 235, 225), font=font)
    d.text((img.width - 48, img.height - 34), right, fill=(235, 235, 225), font=font, anchor="ra")
    return img


def sedan(x, y, paint, m, crumpled=False):
    """Side on, nose to the left."""
    for wx in (-1.4, 1.35):
        for wy in (-0.82, 0.62):
            rod(m["black"], (x + wx, y + wy, 0.33), (x + wx, y + wy + 0.2, 0.33), 0.33, n=28)
            rod(m["chrome"], (x + wx, y + wy - 0.01, 0.33), (x + wx, y + wy + 0.02, 0.33), 0.19, n=20)
    nose = -1.95 if crumpled else -2.25
    top = 0.98 if crumpled else 0.84
    side = [(nose, 0.3), (2.2, 0.3), (2.25, 0.86), (1.5, 0.95), (-0.95, 0.93), (nose, top - 0.14)]
    n = len(side)
    v = [(x + a, y + s, z) for s in (-0.84, 0.84) for a, z in side]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    mesh(v, f, paint, 0.07)
    if crumpled:  # the hood, buckled up in the middle
        q = [(nose + 0.05, 0.86), (-1.5, 1.2), (-0.95, 0.96)]
        v = [(x + a, y + s, z) for s in (-0.74, 0.7) for a, z in q]
        mesh(v, [(0, 1, 4, 3), (1, 2, 5, 4), (0, 2, 1), (3, 4, 5)], paint, 0.02)
    lo, hi = 0.93, 1.42
    v = [(x - 1.0, y - 0.8, lo), (x + 1.65, y - 0.8, lo), (x + 1.65, y + 0.8, lo), (x - 1.0, y + 0.8, lo),
         (x - 0.25, y - 0.62, hi), (x + 0.95, y - 0.62, hi), (x + 0.95, y + 0.62, hi), (x - 0.25, y + 0.62, hi)]
    mesh(v, BOX, paint, 0.06)
    for a, b, c, e in ((-0.8, 0.3, -0.22, 0.3), (0.38, 1.42, 0.38, 0.88)):
        q = [(x + a, y - 0.815, 0.99), (x + b, y - 0.815, 0.99), (x + e, y - 0.66, 1.37), (x + c, y - 0.66, 1.37)]
        mesh([(p[0], p[1] - 0.012, p[2]) for p in q], [(0, 1, 2, 3)], m["glass"])
    box(m["black"], (x - 0.95, x - 0.8), (y - 1.0, y - 0.84), (0.93, 1.05), 0.03)
    if not crumpled:
        box(mat("lamp_glass", (0.7, 0.72, 0.7), 0.2), (x - 2.2, x - 1.95), (y - 0.86, y - 0.6), (0.6, 0.74), 0.03)
    box(m["red"], (x + 2.1, x + 2.27), (y - 0.86, y - 0.6), (0.68, 0.82), 0.02)


def snowbank(rng):
    """Bluffside Crescent: two driveways and what's between them."""
    reset((0.42, 0.52, 0.68), 0.9)
    m = basics()
    ground(m["snow"], 34, lambda x, y: (1.9 + 0.3 * math.sin(x * 2.6 + 1) * math.sin(y * 1.9) + 0.14 * math.sin(x * 6.1 + y * 4.3)) * math.exp(-(((x + 0.3) / 1.75) ** 4) - ((y - 1.8) ** 4) / 40) + (0.25 if 1 < abs(x) < 1.8 and y < 5 else 0), rng)
    slab = mat("drive", (0.3, 0.31, 0.33), 0.8)
    for x in (-5.4, 4.8):
        box(slab, (x - 1.9, x + 1.9), (-3.0, 9), (-0.3, 0.05))
    box(slab, (-40, 40), (-9.0, -3.2), (-0.3, 0.04))
    trim, glass = m["white"], m["glass"]
    house(-6.0, 9.5, mat("wall_a", (0.42, 0.36, 0.28)), m["snow"], trim, glass)
    house(6.4, 9.5, mat("wall_b", (0.2, 0.27, 0.34)), m["snow"], trim, glass)
    # the mailbox, only just showing beside it
    rod(m["wood"], (1.55, -0.9, 0), (1.55, -0.9, 1.05), 0.05)
    box(m["black"], (1.38, 1.72), (-1.2, -0.65), (1.05, 1.32), 0.05)
    box(m["red"], (1.73, 1.76), (-0.95, -0.9), (1.2, 1.5))
    # a shovel, left standing in it
    rod(m["wood"], (-0.9, 0.5, 0.9), (-1.2, 0.1, 2.35), 0.025)
    tree(mat("bark", (0.06, 0.05, 0.04)), (0.4, 11.5, 0), 9, rng, 0.03)
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy, sun.data.angle, sun.data.color = 2.6, 0.03, (1.0, 0.9, 0.76)
    sun.rotation_euler = (math.radians(66), 0, math.radians(62))
    bpy.context.collection.objects.link(sun)
    camera((0.9, -9.5, 1.65), (0.0, 2.0, 1.75), 42)
    return grain(render("snowbank", 0.1), 5, rng)


def parkade(rng):
    """Level 2 of the Sallow Grand's parkade, at midnight."""
    reset((0.01, 0.014, 0.03), 1.0)
    m = basics()
    floor = mat("floor", (0.2, 0.2, 0.2), 0.45)
    box(floor, (-20, 20), (-12, 16), (-0.2, 0))
    box(m["concrete"], (-20, 20), (-12, 16), (2.6, 2.9))
    for y in (1.5, 9.5):
        for x in (-6.2, 3.1, 10) if y > 5 else (-6.2, 6.2):
            box(m["concrete"], (x - 0.3, x + 0.3), (y - 0.3, y + 0.3), (0, 2.6), 0.02)
            box(mat("band", (0.6, 0.42, 0.05)), (x - 0.31, x + 0.31), (y - 0.31, y + 0.31), (0.5, 0.95), 0.02)
    # open to the wind: a low wall, the dark, and drifted snow
    box(m["concrete"], (-20, 20), (15.6, 15.9), (0, 1.0))
    ground(m["snow"], 1, lambda x, y: 0, rng, -1)
    for i in range(9):
        x = -9 + i * 2.3
        box(m["snow"], (x, x + 2.5), (14.4 + rng.uniform(-0.3, 0.4), 15.6), (0, rng.uniform(0.1, 0.3)), 0.1)
    for x in (-4.3, -1.6, 1.1, 3.8):
        box(m["white"], (x - 0.05, x + 0.05), (3.4, 8), (0, 0.006))
    sedan(-0.9, 5.4, mat("silver", (0.42, 0.44, 0.47), 0.28, metal=0.6), m)
    # the lobby door: lit sign, no way in
    box(m["white"], (4.2, 6.4), (11.9, 12.1), (0, 2.6))
    box(m["glass"], (4.7, 5.9), (11.8, 11.9), (0, 2.1))
    box(mat("sign", (0.8, 0.05, 0.03), emit=5), (4.95, 5.65), (11.75, 11.85), (2.2, 2.42))
    tube = mat("tube", (0.8, 0.95, 1.0), emit=14)
    for x, y in ((-3.4, 3), (4.6, 7), (-3.4, 11)):
        box(tube, (x - 0.7, x + 0.7), (y - 0.05, y + 0.05), (2.5, 2.56))
        lamp((x, y, 2.3), (0.82, 0.95, 1.0), 75, 0.4)
    camera((2.5, -4.6, 1.6), (0.35, 6.0, 1.05), 34)
    return grain(render("parkade", 1.9).filter(ImageFilter.GaussianBlur(0.4)), 7, rng)


def perogy(rng):
    """The alley behind the Ballast Room: the staff door, and the truck at the end of it."""
    reset((0.01, 0.014, 0.03), 1.0)
    m = basics()
    brick, brick2 = mat("brick", (0.2, 0.085, 0.06), 0.9), mat("brick2", (0.15, 0.1, 0.085), 0.9)
    ground(mat("slush", (0.4, 0.42, 0.46), 0.55), 34, lambda x, y: 0.03 * math.sin(x * 4) * math.sin(y * 3) - 0.02, rng)
    box(brick, (-5, -2.4), (-6, 21), (0, 8))
    box(brick2, (2.6, 5), (-6, 21), (0, 7))
    for z in range(1, 30):  # courses, so it reads as brick
        box(brick2, (-2.4, -2.385), (-6, 21), (z * 0.24, z * 0.24 + 0.02))
    # the staff door, on the left, under its lamp
    box(m["concrete"], (-2.4, -2.0), (3.0, 4.6), (0, 0.14))
    box(m["black"], (-2.4, -2.33), (3.15, 4.4), (0.14, 2.35))
    box(mat("steel", (0.22, 0.25, 0.27), 0.5), (-2.36, -2.29), (3.25, 4.3), (0.14, 2.25))
    box(m["white"], (-2.3, -2.27), (3.45, 4.1), (1.5, 1.8))
    box(mat("bulb", (1.0, 0.75, 0.45), emit=16), (-2.4, -2.2), (3.65, 3.9), (2.55, 2.68))
    lamp((-2.0, 3.75, 2.5), (1.0, 0.72, 0.42), 70, 0.08)
    # bins across from it
    for y in (5.2, 6.7):
        box(mat("bin", (0.05, 0.12, 0.1)), (1.5, 2.5), (y, y + 1.3), (0.1, 1.25), 0.06)
        box(m["snow"], (1.45, 2.5), (y - 0.03, y + 1.33), (1.25, 1.36), 0.05)
    # the truck, side on across the alley's mouth, hatch lit
    body = mat("van", (0.55, 0.12, 0.08), 0.5)
    box(body, (-3.4, 3.4), (22, 24.2), (0.55, 3.1), 0.12)
    box(mat("hatch", (1.0, 0.78, 0.45), emit=5), (-1.7, 1.5), (21.95, 22.0), (1.35, 2.45))
    box(m["white"], (-1.9, 1.7), (21.0, 22.0), (2.5, 2.57))
    box(m["chrome"], (-1.8, 1.6), (21.6, 22.0), (1.25, 1.33))
    for x in (-2.2, 2.2):
        rod(m["black"], (x, 21.95, 0.45), (x, 22.3, 0.45), 0.45, n=24)
    lamp((0, 20.9, 2.2), (1.0, 0.78, 0.48), 420, 0.5)
    # the line at the window
    coat = [mat(f"coat{i}", c) for i, c in enumerate(((0.05, 0.06, 0.1), (0.14, 0.05, 0.04), (0.06, 0.09, 0.07)))]
    for i, x in enumerate((-1.1, -0.35, 0.7)):
        rod(coat[i], (x, 20.2, 0), (x, 20.2, 1.42), 0.2, 0.26, 14)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.15, location=(x, 20.2, 1.6))
        bpy.context.object.data.materials.append(coat[i])
    camera((0.9, -3.6, 1.6), (-0.25, 12, 1.65), 36)
    return grain(render("perogy", 1.1).filter(ImageFilter.GaussianBlur(0.4)), 7, rng)


def pipewall(rng):
    """Behind the kitchen sink: a split pipe, and newspaper for insulation."""
    reset((0.5, 0.52, 0.55), 0.35)
    m = basics()
    drywall, stud = mat("drywall", (0.62, 0.6, 0.54), 0.9), mat("stud", (0.42, 0.29, 0.17), 0.85)
    boards, copper = mat("boards", (0.16, 0.11, 0.075), 0.95), mat("copper", (0.62, 0.27, 0.13), 0.35, metal=0.9)
    for i in range(12):
        box(boards, (-2, 2), (0.14, 0.18), (i * 0.19, i * 0.19 + 0.182))
    # the wall, cut open: what's left of it round a ragged hole
    box(drywall, (-2, -0.62), (0, 0.02), (0.55, 1.62))
    box(drywall, (0.66, 2), (0, 0.02), (0.55, 1.62))
    box(drywall, (-2, 2), (0, 0.02), (1.62, 2.3))
    box(drywall, (-2, 2), (0, 0.02), (0, 0.55))
    for i in range(110):  # broken edges
        t = rng.random()
        x, z = ((-0.62, 0.55 + t) if i % 4 == 0 else (0.66, 0.55 + t) if i % 4 == 1 else (-0.6 + 1.24 * t, 1.62) if i % 4 == 2 else (-0.6 + 1.24 * t, 0.55))
        s, a = rng.uniform(0.012, 0.045), rng.uniform(0, 6)
        chip = [(x + math.cos(a + k * 1.257) * s * rng.uniform(0.6, 1.2), 0.004 - i * 0.00002, z + math.sin(a + k * 1.257) * s * rng.uniform(0.6, 1.2)) for k in range(5)]
        mesh(chip, [(0, 1, 2, 3, 4)], drywall)
    for x in (-0.42, 0.42):
        box(stud, (x - 0.02, x + 0.02), (0.03, 0.14), (0, 2.3))
    # old newspaper, stuffed in
    for i in range(26):
        x, z = rng.uniform(-0.36, 0.36), rng.uniform(0.6, 1.58)
        a, w, h = rng.uniform(-0.6, 0.6), rng.uniform(0.1, 0.18), rng.uniform(0.07, 0.13)
        c, s = math.cos(a), math.sin(a)
        paper = mat(f"news{i}", (rng.uniform(0.42, 0.55), rng.uniform(0.35, 0.42), rng.uniform(0.2, 0.26)), 0.95)
        y = 0.125 - i * 0.0011
        put = lambda u, v, d=0.0: (x + u * c - v * s, y + rng.uniform(-0.008, 0.008) * (d == 0) - d, z + u * s + v * c)
        mesh([put(-w, -h), put(w, -h), put(w, h), put(-w, h)], [(0, 1, 2, 3)], paper)
        ink = mat(f"ink{i}", (0.16, 0.13, 0.1), 0.95)
        for k in range(9):
            v = -h * 0.85 + k * h * 0.2
            mesh([put(-w * 0.85, v, 0.01), put(w * rng.uniform(0.3, 0.85), v, 0.01), put(w * 0.6, v + h * 0.07, 0.01), put(-w * 0.85, v + h * 0.07, 0.01)], [(0, 1, 2, 3)], ink)
    # the supply line, split where it froze
    rod(copper, (0.06, 0.055, 0), (0.06, 0.055, 2.3), 0.021, n=20)
    rod(m["black"], (0.056, 0.031, 1.02), (0.066, 0.031, 1.26), 0.0045, 0.0035, 8)
    rod(copper, (0.06, 0.055, 1.02), (0.06, 0.055, 1.14), 0.021, 0.029, 20)
    rod(copper, (0.06, 0.055, 1.14), (0.06, 0.055, 1.26), 0.029, 0.021, 20)
    for z in (0.75, 1.45):
        rod(m["chrome"], (0.06, 0.055, z), (0.06, 0.055, z + 0.05), 0.027, n=20)
    box(m["chrome"], (-1.1, 1.1), (-0.5, 0), (0.3, 0.42), 0.02)
    lamp((0.75, -1.1, 1.7), (1.0, 0.93, 0.82), 22, 0.06)
    camera((0.22, -1.75, 1.18), (0.03, 0.05, 1.08), 42)
    return grain(render("pipewall", 0.2), 5, rng)


def lot(rng):
    """Riverbend Foods, from the lot camera: two black trucks and one small light."""
    reset((0.02, 0.024, 0.04), 1.0)
    m = basics()
    ground(mat("ice", (0.42, 0.45, 0.5), 0.4), 40, lambda x, y: 0.03 * math.sin(x) * math.sin(y * 1.3) - 0.03, rng)
    for i in range(9):
        box(m["white"], (-13 + i * 3.4, -12.9 + i * 3.4), (4, 10), (0, 0.03))
    dark = mat("paint_black", (0.012, 0.013, 0.016), 0.25)

    def nose_in(x, make):
        """Turn what `make` builds to face away down its stall."""
        before = set(bpy.context.scene.objects)
        make()
        turn = Matrix.Translation((x, 7.2, 0)) @ Matrix.Rotation(math.radians(-90), 4, "Z")
        bpy.context.view_layer.update()
        for o in set(bpy.context.scene.objects) - before:
            o.matrix_world = turn @ o.matrix_world

    nose_in(-1.05, lambda: truck(0, 0, dark, m))
    nose_in(2.35, lambda: truck(0, 0, dark, m))
    nose_in(-8.0, lambda: sedan(0, 0, mat("tan", (0.35, 0.3, 0.22), 0.4), m))
    nose_in(9.3, lambda: sedan(0, 0, mat("blue", (0.06, 0.1, 0.2), 0.4), m))
    # her Buick, stopped behind them
    sedan(-4.6, 0.2, mat("buick", (0.26, 0.05, 0.06), 0.35), m)
    # Lorraine, bent to a windshield with her flashlight
    coat = mat("coat", (0.36, 0.3, 0.42))
    rod(coat, (0.65, 9.3, 0), (0.65, 9.3, 0.95), 0.2, 0.22, 14)
    rod(coat, (0.65, 9.3, 0.9), (0.5, 9.15, 1.45), 0.22, 0.17, 14)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.15, location=(0.42, 9.05, 1.62))
    bpy.context.object.data.materials.append(m["white"])
    lamp((0.3, 8.8, 1.9), (1.0, 0.92, 0.7), 60, 0.05)
    box(mat("torch", (1.0, 0.92, 0.7), emit=60), (0.24, 0.36), (8.75, 8.87), (1.72, 1.82))
    for x, y in ((-9, 13), (8, 13)):
        rod(m["black"], (x, y, 0), (x, y, 8), 0.1)
        lamp((x, y - 0.6, 7.8), (1.0, 0.74, 0.45), 950, 0.3)
    for y in (17,):
        for i in range(9):
            box(m["snow"], (-20 + i * 4.6, -15 + i * 4.6), (y, y + 3), (0, rng.uniform(0.8, 1.8)), 0.6)
    camera((3.2, -11.5, 8.6), (0.3, 6.4, 0.6), 44)
    img = render("lot", 1.0).resize((200, 167), Image.BILINEAR).resize(SIZE, Image.BILINEAR)
    return stamp(grain(img, 14, rng), "LOT 2", "5:41 PM")


def bathroom(rng):
    """Hilda Varga's bathroom: pink tile, 1979, exactly as it was."""
    reset((0.6, 0.6, 0.6), 0.25)
    m = basics()
    grout, enamel = mat("grout", (0.62, 0.56, 0.54), 0.9), mat("enamel", (0.72, 0.42, 0.43), 0.12)
    tiles = [mat(f"tile{i}", (0.68 + i * 0.02, 0.36 + i * 0.015, 0.37 + i * 0.015), 0.16) for i in range(3)]
    wall = mat("wall", (0.7, 0.66, 0.58), 0.9)
    box(grout, (-1.4, 1.4), (1.6, 1.7), (0, 1.75))
    box(wall, (-1.4, 1.5), (1.6, 1.7), (1.75, 2.6))
    box(wall, (1.4, 1.5), (-1.5, 1.6), (0, 2.6))
    box(m["white"], (-1.5, 1.5), (-1.5, 1.7), (2.6, 2.7))
    box(grout, (-1.5, -1.4), (-1.5, 1.7), (0, 1.75))
    box(wall, (-1.5, -1.4), (-1.5, 1.7), (1.75, 2.6))
    s = 0.125
    for j in range(14):
        for i in range(22):
            x = -1.4 + i * 0.1275
            box(rng.choice(tiles), (x + 0.004, x + s), (1.59, 1.6), (j * s + 0.004, j * s + s), 0.002)
        for i in range(24):
            y = -1.4 + i * 0.125
            box(rng.choice(tiles), (-1.4, -1.39), (y + 0.004, y + s), (j * s + 0.004, j * s + s), 0.002)
    box(mat("lino", (0.45, 0.4, 0.33), 0.5), (-1.5, 1.6), (-2.5, 1.7), (-0.1, 0))
    # the tub: four thick sides, very clean
    x, y, h, t = (-1.38, 0.32), (0.85, 1.58), 0.52, 0.07
    box(enamel, x, (y[0], y[0] + t), (-0.05, h), 0.03)
    box(enamel, x, (y[1] - t, y[1]), (0, h), 0.03)
    box(enamel, (x[0], x[0] + t), y, (0, h), 0.03)
    box(enamel, (x[1] - t, x[1] + 0.002), y, (-0.05, h), 0.03)
    box(enamel, (x[0] + 0.03, x[1] - 0.03), (y[0] + 0.03, y[1] - 0.03), (0.02, 0.14))
    rod(m["chrome"], (-1.39, 1.22, 0.78), (-1.22, 1.22, 0.74), 0.025, n=16)
    for yy in (1.08, 1.36):
        rod(m["chrome"], (-1.39, yy, 0.98), (-1.33, yy, 0.98), 0.045, n=16)
    # the sink on its pedestal, a mirror over it
    rod(enamel, (0.86, 1.3, 0), (0.86, 1.3, 0.72), 0.12, 0.09, 24)
    box(enamel, (0.55, 1.17), (1.05, 1.58), (0.72, 0.88), 0.06)
    rod(m["chrome"], (0.86, 1.5, 0.88), (0.86, 1.4, 1.02), 0.02, n=12)
    box(m["chrome"], (0.55, 1.17), (1.57, 1.585), (1.25, 1.95), 0.005)
    # a bath mat to match
    box(mat("rug", (0.62, 0.3, 0.33), 1.0), (-0.95, -0.1), (0.2, 0.72), (0, 0.03), 0.02)
    lamp((0.2, 0.0, 2.35), (1.0, 0.9, 0.76), 42, 0.18)
    camera((0.75, -1.75, 1.5), (-0.3, 1.3, 0.8), 27)
    return grain(render("bathroom", -0.1), 4, rng)


def trailcam(rng):
    """The point road at 1:52 a.m., from a neighbour's deer camera."""
    reset((0.006, 0.008, 0.014), 1.0)
    m = basics()
    ground(m["snow"], 30, lambda x, y: 0.12 * math.sin(x * 0.8) * math.sin(y) + (0.18 if not 4.6 < y < 8.4 else -0.05), rng)
    bark = mat("bark", (0.09, 0.075, 0.06))
    needle = mat("needle", (0.05, 0.075, 0.05))
    for i in range(16):
        x, y = -13 + i * 1.75 + rng.uniform(-0.5, 0.5), rng.uniform(10, 16)
        rod(bark, (x, y, 0), (x, y, 7), 0.13, 0.05)
        for k in range(6):
            z = 0.9 + k * 0.95
            rod(needle, (x, y, z), (x, y, z + 1.3), 1.25 - k * 0.17, 0.03, 9)
    # a birch close by, out of focus range
    rod(mat("birch", (0.5, 0.48, 0.44)), (-2.55, 1.2, 0), (-2.3, 1.2, 5), 0.11)
    truck(0.5, 6.4, mat("paint_white", (0.7, 0.72, 0.73), 0.3), m)
    rack = mat("rack", (0.95, 0.24, 0.015), 0.45)
    for x in (-0.75, 1.25, 3.05):
        for y in (5.62, 7.18):
            rod(rack, (0.5 + x - 0.1, y, 1.2), (0.5 + x - 0.1, y, 2.3), 0.04)
        rod(rack, (0.5 + x - 0.1, 5.5, 2.3), (0.5 + x - 0.1, 7.3, 2.3), 0.04)
    for y in (5.62, 7.18):
        rod(rack, (-0.75, y, 2.3), (3.6, y, 2.3), 0.045)
    # headlights on the snow ahead, and the camera's flash
    box(mat("beam", (1.0, 0.95, 0.8), emit=30), (-2.4, -2.3), (5.6, 5.85), (0.75, 0.92))
    lamp((-3.0, 5.7, 0.8), (1.0, 0.94, 0.8), 160, 0.08)
    lamp((0.2, -0.2, 1.3), (0.95, 0.98, 1.0), 260, 0.05)
    lamp((0.4, 3.0, 4.2), (0.95, 0.98, 1.0), 170, 0.3)
    camera((0.5, -1.6, 1.25), (0.45, 6.4, 1.2), 26)
    img = render("trailcam", 0.35).filter(ImageFilter.GaussianBlur(0.9))
    return stamp(grain(img, 13, rng), "NOV 9", "1:52 AM")


def impound(rng):
    """Kayla's car in the impound lot, where the tow left it."""
    reset((0.5, 0.54, 0.6), 0.75)
    m = basics()
    ground(mat("gravel", (0.5, 0.52, 0.55), 0.95), 34, lambda x, y: 0.05 * math.sin(x * 2.1) * math.sin(y * 1.7) - 0.03, rng)
    paint = mat("teal", (0.03, 0.2, 0.23), 0.28)
    sedan(0, 4.2, paint, m, crumpled=True)
    sedan(6.2, 7.6, mat("grey", (0.25, 0.25, 0.26), 0.4), m)
    truck(-6.2, 8.0, mat("rust", (0.25, 0.1, 0.06), 0.6), m)
    # bits of the shelter still on the hood, and the tow's sticker
    for i in range(16):
        x, y = rng.uniform(-3.2, -1.4), rng.uniform(2.6, 3.4)
        q = rng.uniform(0.03, 0.08)
        mesh([(x, y, 0.05), (x + q, y, 0.05), (x + q * 0.4, y + q, 0.09)], [(0, 1, 2)], m["chrome"])
    box(mat("sticker", (0.9, 0.55, 0.04)), (0.72, 1.02), (3.51, 3.53), (1.05, 1.24))
    # chain link: posts, rails and wires
    for i in range(11):
        x = -11 + i * 2.2
        rod(m["chrome"], (x, 11, 0), (x, 11, 2.6), 0.035)
    rod(m["chrome"], (-12, 11, 2.55), (12, 11, 2.55), 0.025)
    for i in range(120):
        x = -12 + i * 0.2
        for s in (-1, 1):
            rod(m["chrome"], (x, 11, 0), (x + s * 2.5, 11, 2.5), 0.005, n=4)
    box(mat("shed", (0.3, 0.33, 0.34)), (-9, 9), (15, 18), (0, 3.4))
    camera((-1.3, -2.6, 1.6), (-0.15, 4.2, 0.72), 40)
    return grain(render("impound", 0.0), 5, rng)


def rink(rng):
    """The Ironbridge rink, from the camera in the rafters."""
    reset((0.5, 0.55, 0.6), 0.25)
    m = basics()
    ice = mat("ice", (0.8, 0.86, 0.9), 0.18)
    red, blue = mat("red_line", (0.6, 0.04, 0.05), 0.4), mat("blue_line", (0.04, 0.12, 0.5), 0.4)
    box(ice, (-30, 30), (0, 26), (-0.1, 0))
    box(red, (-0.15, 0.15), (0, 26), (0, 0.005))
    for x in (-8.8, 8.8):
        box(blue, (x - 0.15, x + 0.15), (0, 26), (0, 0.005))
    for a in range(48):
        t, u = a / 48 * math.tau, (a + 1) / 48 * math.tau
        for r0, r1 in ((4.4, 4.52),):
            mesh([(math.cos(q) * r, 13 + math.sin(q) * r, 0.006) for q, r in ((t, r0), (t, r1), (u, r1), (u, r0))], [(0, 1, 2, 3)], blue)
    # the boards on the far side, the benches, and the gate standing open
    def boards(a, b):
        box(m["white"], (a, b), (26, 26.12), (0, 1.1))
        box(red, (a, b), (25.98, 26.14), (1.06, 1.14))
        box(mat("kick", (0.75, 0.6, 0.08)), (a, b), (25.98, 26.0), (0, 0.2))
    boards(-30, 2.6)
    boards(3.6, 30)
    box(m["white"], (2.6, 2.68), (25.05, 26), (0.1, 1.1))
    box(mat("rubber", (0.04, 0.04, 0.045)), (-30, 30), (26.12, 29), (0, 0.1))
    box(m["wood"], (-1, 9), (27.6, 28), (0.4, 0.5))
    for r in range(5):
        box(m["concrete"], (-30, 30), (29 + r * 0.9, 30 + r * 0.9), (0, 0.6 + r * 0.45))

    def person(x, y, body, legs, head, fallen=False):
        parts = [(legs, 0.0, 0.8, 0.13, 0.17), (body, 0.78, 1.42, 0.2, 0.25)]
        for c, a, b, r0, r1 in parts:
            rod(c, (x, y, a), (x, y, b), r0, r1, 12) if not fallen else rod(c, (x - a, y, 0.22), (x - b, y, 0.22), r0, r1, 12)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.16, location=(x, y, 1.62) if not fallen else (x - 1.62, y, 0.2))
        bpy.context.object.data.materials.append(head)

    skin, dark = mat("skin", (0.5, 0.33, 0.25)), m["black"]
    stripe = m["white"]
    jersey = mat("jersey", (0.5, 0.1, 0.05))
    # one man a step past the gate, the referee on his back, the players turned to look
    person(3.0, 24.6, mat("parka", (0.1, 0.13, 0.1)), mat("jeans", (0.05, 0.08, 0.16)), skin)
    person(1.7, 24.0, stripe, dark, dark, fallen=True)
    box(dark, (0.45, 0.6), (23.76, 24.24), (0.02, 0.47))
    box(dark, (0.75, 0.9), (23.76, 24.24), (0.02, 0.47))
    for x, y in ((-2.4, 21.5), (-3.4, 23.4), (5.6, 21.8)):
        person(x, y, jersey, dark, m["white"])
        rod(m["wood"], (x + 0.2, y - 0.1, 1.0), (x + 0.75, y - 0.5, 0.03), 0.025)
    for x in (-0.2, 1.0, 5.0, 6.3, 7.5):
        person(x, 27.3, jersey, dark, m["white"])
    for x in (-6, 2, 10):
        for y in (12, 22):
            lamp((x, y, 11), (0.95, 0.98, 1.0), 900, 0.8)
    camera((-2.5, 6.0, 10.5), (1.9, 24.6, 0.3), 62)
    img = render("rink", 0.0).filter(ImageFilter.GaussianBlur(0.9))
    return stamp(grain(img, 8, rng), "RINKCAST", "3RD")


def drain(rng):
    """A storm drain on Ferry Street, the grate off, and what was in it."""
    reset((0.45, 0.5, 0.58), 0.5)
    m = basics()
    road = mat("road", (0.13, 0.135, 0.14), 0.75)
    iron, mud = mat("iron", (0.07, 0.065, 0.06), 0.55, metal=0.5), mat("mud", (0.05, 0.042, 0.034), 0.35)
    # road round a square hole, a curb behind it
    h = 0.36
    g = h + 0.02
    box(road, (-3, -g), (-3, 0.62), (-0.1, 0))
    box(road, (g, 3), (-3, 0.62), (-0.1, 0))
    box(road, (-g, g), (-3, -g), (-0.1, 0))
    box(road, (-g, g), (g, 0.62), (-0.1, 0))
    box(m["concrete"], (-3, 3), (0.62, 0.8), (-0.1, 0.16), 0.03)
    ground(m["snow"], 0.1, lambda x, y: 0, rng, -5)
    for i in range(14):
        x = -2.8 + i * 0.42
        box(m["snow"], (x, x + 0.5), (0.8, 2.6), (0, rng.uniform(0.2, 0.34)), 0.08)
        if abs(x + 0.2) > 0.75:
            box(m["snow"], (x, x + 0.45), (0.45 + rng.uniform(0, 0.08), 0.63), (0, rng.uniform(0.04, 0.12)), 0.04)
    for a, b in (((-h - 0.02, -h), (-h, h)), ((h, h + 0.02), (-h, h)), ((-h, h), (-h - 0.02, -h)), ((-h, h), (h, h + 0.02))):
        box(m["concrete"], a, b, (-0.6, -0.002))
    box(mud, (-h, h), (-h, h), (-0.34, -0.28))
    for i in range(18):  # leaves and grit
        x, y, q = rng.uniform(-0.33, 0.33), rng.uniform(-0.33, 0.33), rng.uniform(0.02, 0.045)
        mesh([(x, y, -0.276), (x + q, y + q * 0.3, -0.27), (x + q * 0.8, y + q, -0.274), (x - q * 0.2, y + q * 0.7, -0.268)], [(0, 1, 2, 3)], mat(f"leaf{i}", (rng.uniform(0.1, 0.2), rng.uniform(0.07, 0.11), 0.03), 0.8))
    # the grate, dragged to one side
    gx, gy = 0.86, -0.2
    for i in range(8):
        box(iron, (gx - 0.36 + i * 0.1, gx - 0.31 + i * 0.1), (gy - 0.36, gy + 0.36), (0.0, 0.05), 0.006)
    for y in (gy - 0.38, gy + 0.33):
        box(iron, (gx - 0.38, gx + 0.42), (y, y + 0.05), (0.0, 0.055), 0.006)
    # the knife: open, its tip hooked
    steel, grip = mat("blade", (0.72, 0.74, 0.76), 0.18, metal=0.9), mat("grip", (0.12, 0.1, 0.09), 0.5)
    blade = [(0, -0.018), (0.12, -0.02), (0.165, -0.012), (0.195, 0.012), (0.2, 0.048), (0.18, 0.026), (0.14, 0.016), (0, 0.016)]
    a = math.radians(24)
    at = lambda u, v, z: (-0.03 + (u * math.cos(a) - v * math.sin(a)) * 1.35, 0.02 + (u * math.sin(a) + v * math.cos(a)) * 1.35, z)
    n = len(blade)
    v = [at(u, w, z) for z in (-0.262, -0.257) for u, w in blade]
    mesh(v, [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, (i + 1) % n + n, i + n) for i in range(n)], steel)
    rod(grip, at(-0.15, 0, -0.255), at(0.005, 0, -0.255), 0.023, 0.02, 12)
    for u in (-0.12, -0.02):
        rod(m["chrome"], at(u, 0, -0.24), at(u, 0, -0.229), 0.007, n=10)
    # an evidence marker
    y = mat("marker", (0.95, 0.68, 0.03), 0.5)
    mesh([(-0.78, -0.3, 0), (-0.54, -0.3, 0), (-0.54, -0.18, 0.2), (-0.78, -0.18, 0.2), (-0.78, -0.06, 0), (-0.54, -0.06, 0)], [(0, 1, 2, 3), (3, 2, 5, 4), (0, 3, 4), (1, 5, 2)], y)
    box(m["black"], (-0.672, -0.648), (-0.262, -0.25), (0.05, 0.15))
    lamp((-0.5, -1.0, 1.4), (1.0, 0.97, 0.92), 45, 0.05)
    camera((-0.02, -0.95, 1.25), (0.02, 0.0, -0.12), 37)
    return grain(render("drain", 0.7), 6, rng)


PHOTOS = {f.__name__: f for f in (gault, alley, snowbank, parkade, perogy, pipewall, lot, bathroom, trailcam, impound, rink, drain)}


def main(photos=PHOTOS):
    ap = argparse.ArgumentParser()
    ap.add_argument("--only")
    args = ap.parse_args(sys.argv[1:])
    OUT.mkdir(parents=True, exist_ok=True)
    for name, make in photos.items():
        if args.only and name != args.only:
            continue
        make(random.Random(38)).save(OUT / f"{name}.webp", quality=66, method=6)


if __name__ == "__main__":
    main()
