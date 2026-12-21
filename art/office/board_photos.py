"""Night photographs for the case board (game/render/case-board.ts).

Small stills a lawyer might have pinned up after going out to look, all
modelled here from boxes and cylinders (no outside assets) and rendered in
Cycles, then aged a little like a print or a doorbell camera's picture.

  python3 art/office/board_photos.py                 everything
  python3 art/office/board_photos.py --only gault    one of them

Writes public/board/<name>.webp (480 x 400). Needs `pip install bpy pillow`.
"""

import argparse
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Vector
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


PHOTOS = {"gault": gault, "alley": alley}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only")
    args = ap.parse_args(sys.argv[1:])
    OUT.mkdir(parents=True, exist_ok=True)
    for name, make in PHOTOS.items():
        if args.only and name != args.only:
            continue
        make(random.Random(38)).save(OUT / f"{name}.webp", quality=66, method=6)


if __name__ == "__main__":
    main()
