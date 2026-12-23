"""The stage 2 cases' photographs of places, made the same way as
board_photos.py (its boxes, cars and camera), with people in them.

  python3 art/office/board_photos_stage2.py                 everything
  python3 art/office/board_photos_stage2.py --only cooler   one of them
"""

import math

import bpy
from mathutils import Matrix, Vector
from PIL import Image, ImageChops, ImageFilter

from board_photos import SIZE, basics, box, camera, grain, ground, house, lamp, main, mat, mesh, render, reset, rod, sedan, stamp, tree, truck

# ---- Shared pieces ---------------------------------------------------------


def ball(m, at, r, squash=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=at, segments=24, ring_count=14)
    o = bpy.context.object
    o.scale = squash
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o


def limb(m, a, b, r0, r1=None):
    """A rounded limb from a to b."""
    r1 = r0 if r1 is None else r1
    rod(m, a, b, r0, r1, 16)
    ball(m, a, r0)
    ball(m, b, r1)


def ring(m, at, r, thick, tilt=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(location=at, rotation=tilt, major_radius=r, minor_radius=thick, major_segments=40, minor_segments=14)
    o = bpy.context.object
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o


def words(m, text, at, size, tilt=(math.pi / 2, 0, 0)):
    """Lettering, standing up and facing -y unless tilted."""
    bpy.ops.object.text_add(location=at, rotation=tilt)
    o = bpy.context.object
    o.data.body, o.data.size, o.data.align_x, o.data.align_y = text, size, "CENTER", "CENTER"
    o.data.extrude = 0.002
    o.data.materials.append(m)
    return o


def turned(make, at, turn):
    """Move what `make` builds round the origin to a place, turned by `turn` degrees."""
    before = set(bpy.context.scene.objects)
    make()
    move = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn), 4, "Z")
    bpy.context.view_layer.update()
    for o in set(bpy.context.scene.objects) - before:
        o.matrix_world = move @ o.matrix_world


# A standing person's joints: x to their right, y the way they face.
STAND = {
    "hip": (0.1, 0, 0.92), "knee": (0.11, 0.03, 0.5), "foot": (0.12, 0, 0.07),
    "waist": (0, 0, 0.98), "chest": (0, 0, 1.36), "shoulder": (0.2, 0, 1.42), "elbow": (0.27, -0.03, 1.14), "hand": (0.27, 0.08, 0.88),
    "head": (0, 0.03, 1.66),
}


def person(at, turn, coat, legs, skin, hat=None, hood=False, **joints):
    """Someone, far enough off to need no face. A joint is given for both
    sides, or with _l or _r for one."""

    def make():
        def j(name, side):
            p = joints.get(f"{name}_{'l' if side < 0 else 'r'}")
            if p:
                return p
            p = joints.get(name) or STAND[name]
            return (p[0] * side, p[1], p[2])

        waist, chest, head = (joints.get(k) or STAND[k] for k in ("waist", "chest", "head"))
        for s in (-1, 1):
            limb(legs, j("hip", s), j("knee", s), 0.095, 0.07)
            limb(legs, j("knee", s), j("foot", s), 0.07, 0.055)
            f = Vector(j("foot", s))
            ball(SHOE, f + Vector((0, 0.07, -0.02)), 0.07, (0.8, 1.7, 0.7))
            limb(coat, j("shoulder", s), j("elbow", s), 0.075, 0.06)
            limb(coat, j("elbow", s), j("hand", s), 0.06, 0.05)
            h, e = Vector(j("hand", s)), Vector(j("elbow", s))
            ball(skin, h + (h - e).normalized() * 0.07, 0.05)
            limb(coat, chest, j("shoulder", s), 0.13, 0.085)
        limb(coat, waist, chest, 0.17, 0.18)
        up = (Vector(head) - Vector(chest)).normalized()
        limb(skin, Vector(chest), Vector(head) - up * 0.08, 0.07)
        ball(skin, head, 0.115, (0.85, 1, 1.1))
        if hood:
            ball(coat, Vector(head) + Vector((0, -0.035, 0.015)), 0.14, (0.95, 1, 1.1))
        else:
            ball(hat or HAIR, Vector(head) + up * 0.035 + Vector((0, -0.02, 0)), 0.122, (0.88, 1, 0.95))

    global SHOE, HAIR
    SHOE, HAIR = mat("shoe", (0.02, 0.02, 0.022)), mat("hair", (0.06, 0.04, 0.03))
    turned(make, at, turn)


def bicycle(paint, m):
    """Side on, pointing +y, its wheels on the ground under x = 0."""
    side = (0, math.pi / 2, 0)
    for y in (-0.52, 0.52):
        ring(m["black"], (0, y, 0.34), 0.32, 0.022, side)
        rod(m["chrome"], (-0.05, y, 0.34), (0.05, y, 0.34), 0.03)
        for k in range(12):
            a = k / 12 * math.tau
            rod(m["chrome"], (0, y, 0.34), (0, y + math.cos(a) * 0.31, 0.34 + math.sin(a) * 0.31), 0.003, n=4)
    seat, crank, neck = (0, -0.22, 0.86), (0, -0.08, 0.32), (0, 0.36, 0.84)
    for a, b in ((seat, crank), (crank, neck), (seat, neck), (seat, (0, -0.52, 0.34)), (crank, (0, -0.52, 0.34)), (neck, (0, 0.52, 0.34)), (neck, (0, 0.34, 1.02))):
        rod(paint, a, b, 0.022)
    rod(m["black"], (-0.28, 0.32, 1.03), (0.28, 0.32, 1.03), 0.016)
    box(m["black"], (-0.07, 0.07), (-0.36, -0.1), (0.88, 0.94), 0.03)


def rider(coat, legs, skin, hood=True):
    """Someone on `bicycle`."""
    person(
        (0, 0, 0), 0, coat, legs, skin, hood=hood,
        waist=(0, -0.2, 1.0), chest=(0, 0.06, 1.34), head=(0, 0.2, 1.6), hip=(0.09, -0.2, 0.98), shoulder=(0.19, 0.06, 1.37), elbow=(0.27, 0.2, 1.14), hand=(0.25, 0.3, 1.06),
        knee_r=(0.12, 0.16, 0.78), foot_r=(0.12, 0.0, 0.42), knee_l=(-0.12, 0.1, 0.6), foot_l=(-0.12, -0.12, 0.2),
    )


def sun(tilt, turn, power, color=(1.0, 0.93, 0.82), soft=0.03):
    o = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    o.data.energy, o.data.angle, o.data.color = power, soft, color
    o.rotation_euler = (math.radians(tilt), 0, math.radians(turn))
    bpy.context.collection.objects.link(o)


def video(img, left, right, rng, small=230, noise=11, grey=False):
    """A security camera's picture: fewer dots, some noise, its stamp."""
    img = img.resize((small, small * SIZE[1] // SIZE[0]), Image.BILINEAR).resize(SIZE, Image.BICUBIC)
    if grey:
        img = Image.merge("RGB", [img.convert("L").point(lambda v, k=k: int(v * k)) for k in (0.95, 1.0, 0.98)])
    return stamp(grain(img, noise, rng), left, right)


def flakes(rng, n, x, y, z, drift, size=0.006):
    m = mat("flake", (1, 1, 1), emit=0.5)
    for _ in range(n):
        p = Vector((rng.uniform(*x), rng.uniform(*y), rng.uniform(*z)))
        rod(m, p, p + Vector(drift) * rng.uniform(0.5, 1.3), size + 0.0008 * abs(p.y), n=5)


def street_light(x, y, m, power=700, h=6.5):
    rod(m["black"], (x, y, 0), (x, y, h), 0.08)
    ball(mat("bulb", (1.0, 0.74, 0.44), emit=25), (x, y - 0.3, h), 0.14)
    lamp((x, y - 0.4, h - 0.3), (1.0, 0.72, 0.42), power, 0.2)


def wall_of_brick(x, y, h, a, b):
    """A brick front facing -y."""
    box(a, x, (y, y + 0.3), (0, h))
    for k in range(int(h / 0.24)):
        box(b, x, (y - 0.012, y), (k * 0.24, k * 0.24 + 0.02))


def marker(at, turn, m, number):
    """A yellow evidence marker."""

    def make():
        y = mat("marker", (0.95, 0.68, 0.03), 0.5)
        mesh([(-0.05, -0.05, 0), (0.05, -0.05, 0), (0.05, 0, 0.11), (-0.05, 0, 0.11), (-0.05, 0.05, 0), (0.05, 0.05, 0)], [(0, 1, 2, 3), (3, 2, 5, 4), (0, 3, 4), (1, 5, 2)], y)
        words(m["black"], number, (0, -0.03, 0.055), 0.075, (math.radians(65), 0, 0))

    turned(make, at, turn)


def ruler(x, y, z, m, length=0.15):
    """A white scale, a mark every centimetre."""
    box(m["white"], (x, x + length), (y, y + 0.022), (z, z + 0.001))
    for i in range(int(length * 100) + 1):
        box(m["black"], (x + i * 0.01 - 0.0005, x + i * 0.01 + 0.0005), (y + 0.022 - (0.014 if i % 5 == 0 else 0.008), y + 0.0221), (z + 0.001, z + 0.0014))


# ---- Defence cases ---------------------------------------------------------


def cooler(rng):
    """Grace's walk-in cooler, on the long weekend."""
    reset((0.6, 0.65, 0.7), 0.25)
    m = basics()
    steel = mat("steel", (0.55, 0.57, 0.58), 0.35, metal=0.7)
    bag = mat("bag", (0.72, 0.74, 0.76), 0.25)
    dough = mat("dough", (0.72, 0.58, 0.36), 0.6)
    for i in range(6):
        box(steel, (-2.0 + i * 0.7, -1.32 + i * 0.7), (1.6, 1.65), (0, 2.4), 0.01)
    box(steel, (-2.05, -2.0), (-2, 1.6), (0, 2.4))
    box(steel, (1.75, 1.8), (-2, 1.6), (0, 2.4))
    for z in (0.5, 1.0, 1.5):
        for k in range(9):
            rod(m["chrome"], (-1.95, 0.85 + k * 0.08, z), (1.7, 0.85 + k * 0.08, z), 0.006)
        for i in range(8):
            x = -1.7 + i * 0.42 + rng.uniform(-0.03, 0.03)
            if x > 1.5:
                continue
            o = box(bag, (x - 0.17, x + 0.17), (0.88, 1.3), (z + 0.01, z + rng.uniform(0.13, 0.2)), 0.06)
            o.rotation_euler = (0, 0, rng.uniform(-0.04, 0.04))
            for _ in range(7):
                ball(dough, (x + rng.uniform(-0.12, 0.12), 0.865, z + rng.uniform(0.04, 0.12)), 0.034, (1.2, 0.5, 0.8))
            for _ in range(2):  # sweating
                sx = x + rng.uniform(-0.12, 0.12)
                rod(m["chrome"], (sx, 0.835, z - 0.05), (sx, 0.835, z - 0.02), 0.004, 0.002)
    for x in (-1.9, 1.65):
        rod(m["chrome"], (x, 0.85, 0), (x, 0.85, 2.1), 0.02)
    # the thermometer, hung on the front of the shelf
    box(m["white"], (0.0, 0.46), (0.62, 0.7), (1.1, 1.4), 0.02)
    box(mat("lcd", (0.42, 0.5, 0.36), 0.3), (0.04, 0.42), (0.612, 0.62), (1.19, 1.36))
    words(m["black"], "14.0°", (0.23, 0.61, 1.272), 0.15)
    words(m["black"], "COOLER 2", (0.23, 0.617, 1.143), 0.045)
    lamp((0.3, -0.9, 2.2), (0.95, 0.98, 1.0), 45, 0.15)
    camera((0.45, -1.45, 1.4), (0.1, 1.0, 1.17), 38)
    return grain(render("cooler", 0.1), 5, rng)


def driveway(rng):
    """4:10 p.m. on Bluffside Crescent, the whole of the doorbell's clip."""
    reset((0.55, 0.6, 0.66), 0.95)
    m = basics()
    grass = mat("grass", (0.13, 0.14, 0.05), 0.95)
    ground(grass, 30, lambda x, y: 0.03 * math.sin(x * 3) - 0.03, rng)
    slab = mat("slab", (0.33, 0.33, 0.32), 0.85)
    box(slab, (0.3, 4.6), (0, 9), (-0.1, 0.03))
    box(mat("road", (0.12, 0.12, 0.125)), (-40, 40), (9.4, 15), (-0.1, 0.02))
    # the garage's open door, close on the right
    side = mat("siding", (0.5, 0.48, 0.42))
    box(side, (4.6, 9), (1.2, 7.2), (0, 3))
    box(m["black"], (4.54, 4.62), (2.0, 5.8), (0, 2.3))
    box(m["white"], (4.5, 4.6), (1.85, 2.0), (0, 2.4))
    box(m["white"], (4.5, 4.6), (5.8, 5.95), (0, 2.4))
    box(m["white"], (4.5, 4.6), (1.85, 5.95), (2.3, 2.45))
    turned(lambda: house(0, 9, mat("wall_a", (0.4, 0.33, 0.26)), mat("roof", (0.13, 0.11, 0.1)), m["white"], m["glass"]), (-7, 9.5, 0), 0)
    turned(lambda: house(0, 9, mat("wall_b", (0.24, 0.3, 0.34)), mat("roof2", (0.1, 0.1, 0.11)), m["white"], m["glass"]), (5.5, 9.5, 0), 0)
    leaf = [mat(f"leaf{i}", c) for i, c in enumerate(((0.5, 0.22, 0.03), (0.42, 0.13, 0.03), (0.5, 0.35, 0.06)))]
    for _ in range(260):
        x, y, q = rng.uniform(-6, 5), rng.uniform(1, 9), rng.uniform(0.04, 0.09)
        mesh([(x, y, 0.05), (x + q, y + q * 0.3, 0.07), (x + q * 0.6, y + q, 0.05)], [(0, 1, 2)], rng.choice(leaf))
    tree(mat("bark", (0.08, 0.06, 0.05)), (-3.4, 7.6, 0), 7, rng)
    # him, turning out of the driveway with the clubs across the handlebars
    grey, jeans, skin = mat("hoodie", (0.24, 0.245, 0.25)), mat("jeans", (0.05, 0.07, 0.13)), mat("skin", (0.45, 0.3, 0.22))

    def ride():
        bicycle(mat("frame", (0.3, 0.05, 0.04), 0.4), m)
        rider(grey, jeans, skin)
        tan = mat("golf", (0.42, 0.24, 0.08), 0.6)
        rod(tan, (-0.6, 0.42, 1.1), (0.42, 0.42, 1.16), 0.13, 0.12, 18)
        for i in range(7):
            a = i / 7 * math.tau
            tip = (0.74 + 0.05 * (i % 3), 0.42 + 0.08 * math.cos(a), 1.18 + 0.08 * math.sin(a))
            rod(m["chrome"], (0.4, 0.42, 1.16), tip, 0.008)
            ball(m["chrome"], tip, 0.035, (0.7, 1, 1))

    turned(ride, (1.5, 6.4, 0.04), 62)
    sun(55, 40, 1.6, soft=0.2)
    camera((0.2, -0.3, 1.35), (1.5, 7, 1.0), 29)
    return video(render("driveway", -0.15), "FRONT DOOR", "4:10 PM", rng, 300, 7)


def stump(rng):
    """What's left of Mrs. Gerwing's poplar."""
    reset((0.5, 0.58, 0.68), 0.75)
    m = basics()
    ground(mat("grass", (0.1, 0.15, 0.045), 0.95), 20, lambda x, y: 0.05 * math.sin(x * 2) * math.sin(y * 1.6) - 0.04, rng)
    blade = mat("blades", (0.12, 0.19, 0.05), 0.9)
    for _ in range(1500):
        x, y = rng.uniform(-3, 3), rng.uniform(-1.6, 3)
        if math.hypot(x, y) > 0.55:
            rod(blade, (x, y, -0.05), (x + rng.uniform(-0.05, 0.05), y, rng.uniform(0.06, 0.17)), 0.007, 0.001, 4)
    bark, raw, rot = mat("bark", (0.17, 0.155, 0.13), 0.95), mat("raw", (0.62, 0.42, 0.2), 0.85), mat("rot", (0.07, 0.04, 0.022), 1.0)
    n = 72
    out = [0.5 + 0.03 * math.sin(k * 0.9) + 0.02 * math.sin(k * 2.7) for k in range(n)]
    top = [1.02 + 0.18 * math.sin(k / n * math.tau + 0.6) + rng.uniform(-0.1, 0.14) for k in range(n)]
    pt = lambda k, r, z: (math.cos(k / n * math.tau) * r, math.sin(k / n * math.tau) * r, z)
    v = [pt(k, out[k] * 1.25, -0.1) for k in range(n)] + [pt(k, out[k], 0.35) for k in range(n)] + [pt(k, out[k], top[k]) for k in range(n)]
    v += [pt(k, out[k] * 0.8, top[k] - 0.04 + rng.uniform(-0.05, 0.05)) for k in range(n)] + [pt(k, out[k] * 0.7, 0.42) for k in range(n)]

    for i, layer in enumerate((bark, bark, raw, rot)):
        mesh(v, [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for k in range(n)], layer)
    mesh(v, [tuple(range(4 * n, 5 * n))], rot)
    for k in range(0, n, 2):  # ridges in the bark, and splinters
        a, b = pt(k, out[k] * 1.01, 0.0), pt(k + rng.uniform(-0.6, 0.6), out[k] * 1.005, top[k] - 0.05)
        rod(bark, a, b, 0.022, 0.014, 5)
        rod(raw, pt(k, out[k] * 0.9, top[k] - 0.1), pt(k, out[k] * 0.92, top[k] + rng.uniform(0.02, 0.2)), 0.018, 0.002, 4)
    # shelf mushrooms, at the base and up the side
    shelf, edge = mat("conk", (0.28, 0.15, 0.07), 0.8), mat("conk_edge", (0.72, 0.6, 0.42), 0.8)
    for a, z, r in ((-1.9, 0.2, 0.17), (-1.45, 0.34, 0.2), (-1.75, 0.5, 0.13), (-1.05, 0.2, 0.12), (-2.3, 0.33, 0.1)):
        x, y = math.cos(a) * 0.54, math.sin(a) * 0.54
        ball(edge, (x, y, z), r, (1, 1, 0.3))
        ball(shelf, (x, y, z + 0.018), r * 0.95, (1, 1, 0.32))
    # the trunk where it fell, and the garage beyond it
    rod(bark, (-0.4, 1.1, 0.5), (-6.5, 6.6, 0.9), 0.5, 0.42, 30)
    rod(raw, (-0.35, 1.05, 0.5), (-0.42, 1.12, 0.505), 0.45, 0.45, 30)
    rod(rot, (-0.33, 1.03, 0.5), (-0.4, 1.1, 0.505), 0.3, 0.3, 30)
    fence = mat("fence", (0.3, 0.22, 0.15), 0.9)
    for i in range(46):
        x = -1.2 + i * 0.2
        box(fence, (x, x + 0.17), (5.0, 5.04), (0, 1.7 + rng.uniform(-0.02, 0.02)))
    sun(50, 35, 2.4)
    camera((1.0, -2.35, 1.75), (-0.12, 0.2, 0.62), 36)
    return grain(render("stump", -0.35), 5, rng)


def bus(rng):
    """The night 9, from the camera over the driver."""
    reset((0.01, 0.014, 0.025), 1.0)
    m = basics()
    wall, floor = mat("panel", (0.42, 0.43, 0.42), 0.5), mat("floor", (0.1, 0.1, 0.11), 0.6)
    seat, pole = mat("seat", (0.05, 0.12, 0.3), 0.8), mat("pole", (0.8, 0.52, 0.03), 0.3)
    box(floor, (-1.3, 1.3), (0, 11), (-0.1, 0))
    box(wall, (-1.3, 1.3), (0, 11), (2.25, 2.35))
    box(wall, (-1.3, 1.3), (11, 11.1), (0, 2.3))
    for s in (-1, 1):
        x = (s * 1.3 - 0.03, s * 1.3 + 0.03)
        box(wall, x, (0, 11), (0, 0.95))
        box(wall, x, (0, 11), (1.85, 2.3))
        for i in range(7):
            box(m["glass"], (s * 1.29 - 0.01, s * 1.29 + 0.01), (0.2 + i * 1.6, 1.7 + i * 1.6), (0.95, 1.85))
            box(wall, x, (1.7 + i * 1.6, 1.8 + i * 1.6), (0.95, 1.85))
        for i in range(8):
            y = 2.6 + i * 1.0
            a, b = sorted((s * 0.5, s * 1.22))
            box(seat, (a, b), (y, y + 0.45), (0.42, 0.52), 0.04)
            box(seat, (a, b), (y + 0.4, y + 0.5), (0.45, 1.1), 0.05)
            box(m["black"], (a + 0.3, b - 0.3), (y + 0.1, y + 0.3), (0, 0.42))
            if i % 2 == 0:
                rod(pole, (s * 0.48, y + 0.45, 0), (s * 0.48, y + 0.45, 2.25), 0.02, n=14)
        rod(pole, (s * 0.48, 2, 2.0), (s * 0.48, 11, 2.0), 0.018, n=14)
    tube = mat("tube", (0.85, 0.95, 1.0), emit=6)
    for i in range(4):
        box(tube, (-0.15, 0.15), (1.5 + i * 2.6, 3.0 + i * 2.6), (2.23, 2.25))
        lamp((0, 2.2 + i * 2.6, 2.1), (0.88, 0.96, 1.0), 26 if i else 9, 0.3)
    # Elmer: coat hanging open, both hands on the pole, swaying
    coat, shirt = mat("coat", (0.13, 0.1, 0.07)), mat("shirt", (0.42, 0.36, 0.28))
    skin, grey = mat("skin", (0.5, 0.33, 0.25)), mat("grey", (0.22, 0.22, 0.22))
    person(
        (-0.12, 3.1, 0), 195, coat, mat("trousers", (0.06, 0.06, 0.07)), skin, hat=grey,
        waist=(0.02, 0, 0.98), chest=(-0.08, 0.1, 1.34), head=(-0.14, 0.2, 1.62), shoulder_r=(0.12, 0.1, 1.41), shoulder_l=(-0.28, 0.1, 1.39),
        elbow_r=(0.36, 0.2, 1.24), hand_r=(0.4, 0.0, 1.42), elbow_l=(-0.12, 0.36, 1.2), hand_l=(0.22, 0.2, 1.28), knee=(0.14, 0.12, 0.5),
    )
    turned(lambda: limb(shirt, (0.02, 0.125, 0.94), (-0.07, 0.235, 1.38), 0.062, 0.055), (-0.12, 3.1, 0), 195)
    # one passenger, asleep at the back
    person((0.86, 9.1, 0), 180, mat("puffer", (0.05, 0.1, 0.08)), m["black"], skin, waist=(0, 0, 0.6), chest=(0, 0.02, 1.0), head=(0.12, 0.08, 1.26), hip=(0.1, 0, 0.56), knee=(0.1, 0.42, 0.56), foot=(0.1, 0.42, 0.1), shoulder=(0.2, 0, 1.05), elbow=(0.25, 0.1, 0.8), hand=(0.08, 0.3, 0.7))
    camera((0.62, 0.05, 2.12), (-0.18, 4.2, 0.95), 24)
    return video(render("bus", 0.3), "ROUTE 9  INT", "NIGHT", rng, 260, 9)


def atm(rng):
    """Whoever drew the last $400, from the machine's own camera."""
    reset((0.35, 0.4, 0.45), 0.3)
    m = basics()
    navy, cap, skin = mat("fleece", (0.025, 0.04, 0.1), 1.0), mat("cap", (0.05, 0.05, 0.055), 0.9), mat("skin", (0.42, 0.28, 0.21), 0.6)
    # the vestibule behind him: a door, a mat, the dark outside
    wall = mat("wall", (0.45, 0.45, 0.42))
    box(wall, (-4, 4), (4.2, 4.4), (0, 3))
    box(m["glass"], (-1.5, 0.9), (4.15, 4.2), (0.1, 2.4))
    for x in (-1.55, -0.3, 0.9):
        box(m["chrome"], (x, x + 0.07), (4.1, 4.22), (0, 2.45))
    box(m["chrome"], (-1.55, 0.97), (4.1, 4.22), (2.4, 2.48))
    box(mat("floor", (0.25, 0.25, 0.26), 0.4), (-4, 4), (0, 4.4), (-0.1, 0))
    box(mat("poster", (0.5, 0.42, 0.2)), (1.5, 2.6), (4.16, 4.2), (1.1, 2.1))
    # head down, the peak hiding him
    limb(navy, (0.0, 1.2, 0.8), (0.0, 1.12, 1.3), 0.24, 0.22)
    for s in (-1, 1):
        limb(navy, (0, 1.12, 1.32), (s * 0.24, 1.12, 1.33), 0.14, 0.115)
        limb(navy, (s * 0.24, 1.12, 1.33), (s * 0.33, 0.95, 1.02), 0.1, 0.08)
        limb(navy, (s * 0.33, 0.95, 1.02), (s * 0.12, 0.62, 1.05), 0.08, 0.06)
    limb(navy, (0, 1.1, 1.4), (0, 1.07, 1.48), 0.105, 0.095)
    ball(skin, (0.02, 1.0, 1.62), 0.125, (0.85, 1, 1.12))
    ball(cap, (0.02, 1.02, 1.68), 0.138, (0.9, 1.05, 0.85))
    peak = ball(cap, (0.02, 0.87, 1.645), 0.115, (0.95, 1.15, 0.1))
    peak.rotation_euler = (math.radians(24), 0, 0)
    box(m["white"], (0.07, 0.17), (0.892, 0.905), (1.24, 1.285), 0.004)
    lamp((0.0, 2.2, 2.8), (1.0, 0.98, 0.92), 60, 0.4)
    lamp((0.3, 0.1, 1.2), (0.7, 0.85, 1.0), 5, 0.15)
    camera((-0.1, 0.0, 1.75), (0.04, 1.2, 1.5), 27)
    return video(render("atm", 0.5), "IRONBRIDGE", "APR 4", rng, 190, 13, grey=True)


def pharmacy(rng):
    """Heights Pharmacy's door, and the strip that says how tall he was."""
    reset((0.4, 0.42, 0.45), 0.35)
    m = basics()
    wall, tile = mat("wall", (0.58, 0.58, 0.54)), mat("tile", (0.42, 0.42, 0.41), 0.35)
    box(tile, (-5, 5), (-2, 5), (-0.1, 0))
    box(wall, (-5, -0.75), (4, 4.2), (0, 3))
    box(wall, (0.75, 5), (4, 4.2), (0, 3))
    box(wall, (-0.75, 0.75), (4, 4.2), (2.3, 3))
    box(m["black"], (-0.75, 0.75), (4.6, 4.7), (0, 2.3))
    turned(lambda: (box(m["glass"], (0.03, 0.7), (-0.02, 0.02), (0.1, 2.2)), box(m["chrome"], (0, 0.75), (-0.03, 0.03), (0, 0.1)), box(m["chrome"], (0, 0.75), (-0.03, 0.03), (2.2, 2.28)), box(m["chrome"], (0.69, 0.75), (-0.03, 0.03), (0, 2.28))), (-0.75, 4.1, 0), 70)
    # the strip: a band of colour for each foot above four
    for i, c in enumerate(((0.08, 0.35, 0.12), (0.75, 0.6, 0.05), (0.62, 0.05, 0.04))):
        z = 1.219 + i * 0.3048
        box(mat(f"band{i}", c), (0.82, 1.0), (3.985, 4), (z, z + 0.3048))
        words(m["white"], f"{4 + i}", (0.91, 3.98, z + 0.07), 0.13)
    # shelves down one side
    box(m["white"], (1.7, 1.8), (0.4, 4), (0, 1.9))
    for z in (0.4, 0.85, 1.3):
        box(m["white"], (1.35, 1.7), (0.4, 3.8), (z, z + 0.03))
        for i in range(15):
            y = 0.5 + i * 0.22
            box(mat(f"pack{z}{i}", (rng.uniform(0.1, 0.7), rng.uniform(0.1, 0.6), rng.uniform(0.1, 0.6))), (1.38, 1.52), (y, y + 0.16), (z + 0.03, z + rng.uniform(0.15, 0.3)))
    grey, dark, skin = mat("hoodie", (0.2, 0.205, 0.21)), mat("trousers", (0.03, 0.035, 0.05)), mat("skin", (0.45, 0.3, 0.22))
    who = lambda: person((0, 0, 0), 0, grey, dark, skin, hood=True, knee_l=(-0.1, 0.22, 0.52), foot_l=(-0.1, 0.3, 0.12), knee_r=(0.1, 0.02, 0.5), foot_r=(0.1, -0.28, 0.12), elbow_r=(0.3, -0.1, 1.14), hand_r=(0.32, -0.02, 0.9))
    before = set(bpy.context.scene.objects)
    turned(who, (0.42, 3.72, 0), 8)
    for o in set(bpy.context.scene.objects) - before:  # six foot one
        o.matrix_world = Matrix.Scale(1.045, 4) @ o.matrix_world
    blue = mat("bag", (0.03, 0.16, 0.5), 0.4)
    box(blue, (0.6, 0.92), (3.66, 3.8), (0.46, 0.8), 0.04)
    box(m["white"], (0.68, 0.84), (3.645, 3.66), (0.58, 0.68))
    for x, y in ((-1.4, 1.5), (0.6, 2.4)):
        lamp((x, y, 2.85), (0.95, 0.98, 1.0), 70, 0.4)
    camera((-1.15, -0.9, 2.45), (0.3, 3.8, 1.2), 33)
    return video(render("pharmacy", 0.2), "DOOR", "8:48 PM", rng, 270, 9)


def trunk(rng):
    """The trunk of the borrowed car, the tarp pulled back."""
    reset((0.015, 0.02, 0.035), 1.0)
    m = basics()
    paint, felt = mat("paint", (0.12, 0.02, 0.025), 0.3), mat("felt", (0.045, 0.045, 0.05), 1.0)
    canvas = [mat(f"canvas{i}", c, 0.95) for i, c in enumerate(((0.4, 0.33, 0.21), (0.32, 0.3, 0.2), (0.42, 0.36, 0.26)))]
    # the opening: floor, sides, the back seat's back, the sill and bumper
    box(felt, (-0.72, 0.72), (0, 0.95), (0.42, 0.45))
    box(felt, (-0.74, -0.66), (0, 0.95), (0.42, 0.88))
    box(felt, (0.66, 0.74), (0, 0.95), (0.42, 0.88))
    box(felt, (-0.72, 0.72), (0.95, 1.0), (0.42, 0.9))
    box(paint, (-0.95, -0.68), (-0.05, 1.7), (0.3, 0.92), 0.07)
    box(paint, (0.68, 0.95), (-0.05, 1.7), (0.3, 0.92), 0.07)
    box(paint, (-0.9, 0.9), (-0.12, 0.03), (0.35, 0.72), 0.04)
    box(m["black"], (-0.95, 0.95), (-0.24, -0.08), (0.28, 0.5), 0.05)
    for s in (-1, 1):  # one tail light burnt out
        box(m["red"] if s < 0 else mat("lit", (0.9, 0.03, 0.02), emit=3), (s * 0.82 - 0.12, s * 0.82 + 0.12), (-0.15, -0.05), (0.62, 0.84), 0.02)
    box(m["white"], (-0.17, 0.17), (-0.255, -0.24), (0.33, 0.45))
    lid = [(-0.72, 0.95, 0.95), (0.72, 0.95, 0.95), (0.68, 0.75, 1.75), (-0.68, 0.75, 1.75)]
    mesh(lid + [(x, y + 0.05, z) for x, y, z in lid], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 3, 7, 4), (1, 5, 6, 2), (3, 2, 6, 7)], paint)
    mesh([(-0.6, 0.94, 1.02), (0.6, 0.94, 1.02), (0.57, 0.77, 1.66), (-0.57, 0.77, 1.66)], [(0, 1, 2, 3)], felt)
    # three contractor bags, zipped
    for i, (x, y, w, d, h, a) in enumerate(((-0.34, 0.36, 0.27, 0.17, 0.23, 0.06), (0.27, 0.3, 0.29, 0.16, 0.25, -0.08), (0.0, 0.68, 0.3, 0.15, 0.27, 0.02))):

        def bag():
            c = canvas[i]
            box(c, (-w, w), (-d, d), (0, h), 0.055)
            box(m["black"], (-w * 0.86, w * 0.86), (-0.008, 0.008), (h - 0.002, h + 0.006))
            for s in (-1, 1):
                pts = [(s * w * 0.45, -d - 0.005, h * 0.35), (s * w * 0.42, -d - 0.02, h * 0.95), (s * w * 0.18, -d * 0.4, h + 0.09), (0, -d * 0.2, h + 0.1)]
                for p, q in zip(pts, pts[1:]):
                    rod(m["wood"], p, q, 0.012)
            box(m["wood"], (-w * 0.3, w * 0.3), (-d - 0.012, -d + 0.01), (h * 0.35, h * 0.6), 0.004)

        turned(bag, (x, y, 0.45), math.degrees(a))
    # a blue tarp, bunched to one side
    tarp = mat("tarp", (0.03, 0.14, 0.4), 0.45)
    n = 26
    v = [(0.25 + 0.5 * i / n + 0.03 * math.sin(j), 0.05 + 0.85 * j / n, 0.62 + 0.22 * (i / n) + 0.03 * math.sin(i * 0.55 + j * 0.3) + 0.022 * math.sin(j * 0.7 - i * 0.2) + 0.09 * math.sin(math.pi * j / n)) for j in range(n + 1) for i in range(n + 1)]
    mesh(v, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], tarp).data.shade_smooth()
    lamp((-0.25, -1.1, 1.75), (1.0, 0.97, 0.9), 32, 0.03)
    camera((-0.12, -1.3, 1.72), (0.0, 0.42, 0.68), 34)
    return grain(render("trunk", 0.8), 9, rng)


def tubing(rng):
    """The top of lane 4, off Brandi's phone."""
    reset((0.012, 0.018, 0.045), 1.0)
    m = basics()
    ground(m["snow"], 34, lambda x, y: 0.05 * math.sin(x * 2) * math.sin(y * 1.4) - max(0, y - 5) * 0.32, rng)
    for x in (-2.6, 2.6):  # the lane's edges
        for i in range(16):
            y = -1 + i * 0.7
            box(m["snow"], (x - 0.3, x + 0.3), (y, y + 0.8), (-0.6 - max(0, y - 5) * 0.32, 0.36 - max(0, y - 5) * 0.32), 0.14)
    skin = mat("skin", (0.55, 0.37, 0.29))
    for i, (x, tube, coat, hat) in enumerate(((-0.62, (0.55, 0.05, 0.05), (0.5, 0.13, 0.32), (0.75, 0.75, 0.7)), (0.62, (0.04, 0.2, 0.55), (0.08, 0.36, 0.36), (0.7, 0.5, 0.1)))):
        ring(mat(f"tube{i}", tube, 0.35), (x, 3.0, 0.2), 0.42, 0.19)
        up = {"elbow_l": (-0.42, 0.1, 0.98), "hand_l": (-0.42, 0.12, 1.32)} if i == 0 else {"elbow_r": (0.3, 0.2, 0.62), "hand_r": (0.44, 0.35, 0.52)}
        person((x, 2.92, 0.0), 6 if i else -6, mat(f"coat{i}", coat), m["black"], skin, hat=mat(f"hat{i}", hat), waist=(0, -0.05, 0.38), chest=(0, -0.14, 0.78), head=(0, -0.1, 1.08), hip=(0.1, 0, 0.36), knee=(0.14, 0.42, 0.56), foot=(0.15, 0.74, 0.36), shoulder=(0.19, -0.13, 0.82), elbow=(0.3, 0.0, 0.6), hand=(0.3, 0.2, 0.5), **up)
        ball(mat(f"pom{i}", hat), (x - (0.012 if i else -0.012), 2.8, 1.23), 0.05)
    rod(mat("strap", (0.8, 0.6, 0.05)), (-0.15, 2.7, 0.33), (0.15, 2.7, 0.33), 0.022)
    # the sign
    for x in (0.95, 2.35):
        rod(m["wood"], (x, 5.4, -0.3), (x, 5.4, 2.4), 0.05)
    box(mat("sign", (0.85, 0.7, 0.05), 0.6), (0.8, 2.5), (5.3, 5.36), (1.3, 2.35), 0.01)
    for i, line in enumerate(("ONE RIDER", "PER TUBE", "NO LINKING")):
        words(m["black"], line, (1.65, 5.29, 2.13 - i * 0.3), 0.25)
    # the lights down the hill, and the town past it
    for x in (-3.4, 3.6):
        for y in (4.5, 13):
            z = -max(0, y - 5) * 0.32
            rod(m["black"], (x, y, z), (x, y, z + 5), 0.07)
            ball(mat("flood", (0.95, 0.97, 1.0), emit=30), (x, y - 0.1, z + 5), 0.16)
            lamp((x, y - 0.3, z + 4.8), (0.95, 0.97, 1.0), 420, 0.3)
    warm = mat("town", (1.0, 0.7, 0.35), emit=6)
    for _ in range(90):
        x, z = rng.uniform(-26, 26), rng.uniform(-7.5, -4.6)
        box(warm, (x, x + 0.1), (48, 48.1), (z, z + 0.1))
    lamp((0.2, -0.3, 1.8), (1, 1, 1), 40, 0.05)
    flakes(rng, 130, (-3, 3), (0.5, 8), (0, 4), (0.02, 0, -0.04))
    camera((-0.25, -0.75, 1.62), (0.35, 4.0, 0.95), 28)
    return grain(render("tubing", 0.9).filter(ImageFilter.GaussianBlur(0.4)), 8, rng)


def bridgeroad(rng):
    """Bridge Road at night: the stop, the path everyone wears, the hospital."""
    reset((0.02, 0.026, 0.045), 1.0)
    m = basics()

    def bank(x, y):
        gap = 1 - 0.96 * math.exp(-(((x - 0.4) / 0.62) ** 4))
        far = 1 - 0.96 * math.exp(-(((x - 1.0) / 0.7) ** 4))
        lump = 0.8 + 0.2 * math.sin(x * 2.3) * math.sin(x * 0.9 + 1)
        return (0.95 * math.exp(-(((y - 2.6) / 0.85) ** 2)) * gap + 1.0 * math.exp(-(((y - 11.6) / 0.9) ** 2)) * far) * lump - 0.02

    ground(m["snow"], 26, bank, rng)
    box(mat("road", (0.3, 0.32, 0.36), 0.6), (-40, 40), (3.7, 10.5), (-0.3, 0.05))
    for y in (4.9, 6.3, 7.9, 9.2):
        box(m["snow"], (-40, 40), (y, y + 0.5), (0, 0.08), 0.02)
    trod = mat("trod", (0.45, 0.47, 0.5), 0.8)
    for i in range(34):  # boot prints, across and through
        y = 0.4 + i * 0.36
        x = 0.4 + 0.6 * max(0, y - 3) / 9 + (0.12 if i % 2 else -0.12) + rng.uniform(-0.05, 0.05)
        z = 0.09 if 3.7 < y < 10.5 else 0.06
        ball(trod, (x, y, z), 0.12, (0.55, 1.2, 0.18))
    # the stop, on this side
    rod(m["chrome"], (-1.5, 2.3, 0), (-1.5, 2.3, 2.9), 0.035)
    box(mat("stop", (0.03, 0.12, 0.4)), (-1.78, -1.22), (2.25, 2.29), (2.3, 2.95), 0.01)
    words(m["white"], "BUS", (-1.5, 2.24, 2.72), 0.24)
    words(m["white"], "9", (-1.5, 2.24, 2.45), 0.24)
    # the hospital
    box(mat("block", (0.2, 0.21, 0.22)), (-15, 17), (24, 30), (0, 13))
    for r in range(4):
        for c in range(15):
            lit = rng.random() < 0.5
            box(mat(f"w{r}{c}", (0.9, 0.9, 0.75), emit=1.3) if lit else m["glass"], (-14 + c * 2.05, -12.7 + c * 2.05), (23.9, 24), (3.6 + r * 2.3, 4.9 + r * 2.3))
    box(mat("canopy", (0.6, 0.6, 0.6)), (-0.6, 3.4), (21.5, 24), (2.7, 2.95))
    box(mat("door", (1.0, 0.93, 0.75), emit=4), (0.1, 2.7), (23.85, 23.95), (0, 2.5))
    words(mat("staff", (0.9, 0.05, 0.03), emit=1.4), "STAFF ENTRANCE", (1.4, 21.45, 3.25), 0.42)
    lamp((1.4, 21, 2.5), (1.0, 0.93, 0.8), 260, 0.4)
    street_light(-3.6, 11.4, m, 900, 7)
    street_light(12, 11.4, m, 900, 7)
    flakes(rng, 420, (-5, 5), (0.5, 14), (0.1, 5), (0.22, 0, -0.07))
    camera((-0.4, -3.6, 1.95), (0.45, 8, 1.35), 30)
    return grain(render("bridgeroad", 1.0).filter(ImageFilter.GaussianBlur(0.5)), 8, rng)


def lane(rng):
    """The lane behind the tavern at 1:24, before anyone sees a flame."""
    reset((0.015, 0.02, 0.035), 1.0)
    m = basics()
    ground(m["snow"], 26, lambda x, y: 0.05 * math.sin(x * 1.7) * math.sin(y * 1.1) - 0.03, rng)
    brick, brick2 = mat("brick", (0.2, 0.09, 0.065), 0.9), mat("brick2", (0.12, 0.08, 0.07), 0.9)
    board, metal = mat("clapboard", (0.32, 0.31, 0.27)), mat("bin", (0.06, 0.13, 0.11), 0.6)
    # the tavern, its kitchen door and step
    wall_of_brick((-12, -2.2), 10, 6.5, brick, brick2)
    box(m["concrete"], (-4.6, -3.2), (9.2, 10), (0, 0.25))
    box(m["black"], (-4.4, -3.4), (9.95, 10), (0.25, 2.4))
    rod(m["chrome"], (-3.0, 9.6, 0), (-3.0, 9.6, 0.25), 0.1, n=18)
    box(mat("exit", (1, 0.7, 0.4), emit=8), (-4.1, -3.7), (9.85, 9.98), (2.55, 2.7))
    lamp((-3.9, 9.3, 2.6), (1.0, 0.72, 0.42), 45, 0.1)
    # the corral: a fence round the dumpster
    for i in range(12):
        x = -1.9 + i * 0.2
        if not 0.1 < i / 12 < 0.8:
            box(m["wood"], (x, x + 0.17), (8.2, 8.24), (0, 1.7))
    for i in range(9):
        y = 8.2 + i * 0.2
        box(m["wood"], (-1.95, -1.9), (y, y + 0.17), (0, 1.7))
        box(m["wood"], (0.5, 0.55), (y, y + 0.17), (0, 1.7))
    box(metal, (-1.6, 0.2), (8.6, 9.7), (0.12, 1.35), 0.04)
    turned(lambda: box(m["black"], (0, 1.8), (0, 1.05), (0, 0.05), 0.02), (-1.6, 8.62, 1.38), 0)
    # Mrs. Unruh's garage, and the light where there shouldn't be one
    box(board, (1.6, 7.5), (7.4, 13), (0, 2.7))
    for k in range(17):
        box(mat(f"lap{k}", (0.25, 0.24, 0.21)), (1.57, 7.5), (7.37, 7.4), (k * 0.16, k * 0.16 + 0.015))
    mesh([(1.3, 7.1, 2.65), (7.8, 7.1, 2.65), (4.5, 7.1, 4.2), (1.3, 13, 2.65), (7.8, 13, 2.65), (4.5, 13, 4.2)], [(0, 1, 2), (0, 2, 5, 3), (2, 1, 4, 5)], m["snow"])
    for i in range(6):
        box(m["white"], (3.4, 6.6), (7.3, 7.38), (0.08 + i * 0.36, 0.41 + i * 0.36), 0.02)
    glow = mat("glow", (1.0, 0.34, 0.05), emit=16)
    for i in range(7):
        x = 1.72 + i * 0.05
        rod(glow, (x, 7.3, 0.5), (x + rng.uniform(-0.04, 0.05), 7.28, 0.62 + rng.uniform(0.05, 0.32)), 0.045, 0.004, 8)
    lamp((1.75, 6.95, 0.8), (1.0, 0.42, 0.1), 110, 0.12)
    rod(m["black"], (1.72, 7.3, 0.5), (2.5, 6.9, 0.03), 0.015)
    lamp((0.0, 0.5, 5), (0.7, 0.8, 1.0), 260, 0.5)
    camera((0.3, -1.8, 2.7), (0.5, 8.4, 1.1), 29)
    return video(render("lane", 1.0), "LANE", "1:24 AM", rng, 260, 11)


# ---- Crown cases -----------------------------------------------------------


def cafe(rng):
    """3:02 a.m. behind Westbank Cycle Works, from the café's camera."""
    reset((0.02, 0.025, 0.04), 1.0)
    m = basics()
    brick, brick2 = mat("brick", (0.18, 0.1, 0.075), 0.9), mat("brick2", (0.1, 0.075, 0.065), 0.9)
    box(mat("asphalt", (0.1, 0.1, 0.105), 0.45), (-20, 20), (-5, 9), (-0.1, 0))
    wall_of_brick((-20, 20), 9, 7, brick, brick2)
    for x, c in ((-4.8, (0.05, 0.13, 0.1)), (-3.4, (0.05, 0.13, 0.1)), (-2.0, (0.03, 0.08, 0.2))):
        box(mat(f"bin{x}", c, 0.6), (x, x + 1.15), (7.7, 8.8), (0.12, 1.3), 0.05)
        box(m["black"], (x - 0.03, x + 1.18), (7.65, 8.85), (1.3, 1.38), 0.03)
    # the back door
    box(m["concrete"], (2.5, 4.1), (8.3, 9), (0, 0.15))
    box(mat("frame", (0.07, 0.07, 0.075)), (2.65, 3.95), (8.93, 9), (0.15, 2.45))
    box(mat("steel", (0.27, 0.3, 0.3), 0.5), (2.75, 3.85), (8.9, 8.95), (0.15, 2.35))
    box(m["white"], (3.0, 3.6), (8.87, 8.9), (1.5, 1.85))
    words(m["black"], "WCW", (3.3, 8.86, 1.67), 0.2)
    box(mat("bulb", (1, 0.85, 0.6), emit=12), (3.1, 3.5), (8.8, 9), (2.65, 2.78))
    lamp((3.3, 8.4, 2.7), (1.0, 0.82, 0.55), 55, 0.1)
    for i in range(3):  # a stack of pallets
        box(m["wood"], (5.6, 6.8), (7.9, 8.8), (i * 0.16, i * 0.16 + 0.12))
    dark = mat("hoodie", (0.035, 0.037, 0.045))
    person((0.6, 7.1, 0), -84, dark, mat("trousers", (0.03, 0.03, 0.035)), dark, hood=True, chest=(0, 0.06, 1.35), head=(0, 0.14, 1.63), knee_r=(0.1, 0.2, 0.53), foot_r=(0.1, 0.34, 0.12), knee_l=(-0.1, -0.02, 0.5), foot_l=(-0.1, -0.32, 0.13), elbow_r=(0.27, -0.1, 1.14), hand_r=(0.2, 0.12, 1.02))
    rod(m["chrome"], (0.1, 6.86, 1.03), (1.05, 6.88, 1.13), 0.022)
    lamp((-1, 1, 4.6), (0.85, 0.92, 1.0), 420, 0.4)
    camera((-1.9, -1.9, 3.3), (0.95, 7.6, 1.05), 40)
    return video(render("cafe", 0.9), "BACK LANE", "3:02 AM", rng, 240, 13, grey=True)


def geotag(rng):
    """Up inside the rear wheel well of Mara's car."""
    reset((0.35, 0.4, 0.45), 0.25)
    m = basics()
    liner, paint = mat("liner", (0.035, 0.035, 0.037), 0.85), mat("paint", (0.05, 0.12, 0.22), 0.25)
    dirt = mat("dirt", (0.15, 0.12, 0.09), 1.0)
    # the arch: a tunnel of black plastic with the fender's edge round it
    n, r, deep = 40, 0.42, 0.34
    a = [math.pi * k / n for k in range(n + 1)]
    v = [(math.cos(t) * r, y, 0.28 + math.sin(t) * r) for y in (0, deep) for t in a]
    mesh(v, [(k, k + 1, n + 2 + k, n + 1 + k) for k in range(n)], liner)
    box(liner, (-0.6, 0.6), (deep, deep + 0.02), (0, 0.8))
    v = [(math.cos(t) * r, -0.005, 0.28 + math.sin(t) * r) for t in a] + [(math.cos(t) * 1.3, -0.005, 0.28 + math.sin(t) * 1.3) for t in a]
    mesh(v, [(k, n + 1 + k, n + 2 + k, k + 1) for k in range(n)], paint)
    for t0, t1 in zip(a, a[1:]):
        rod(paint, (math.cos(t0) * r, -0.005, 0.28 + math.sin(t0) * r), (math.cos(t1) * r, -0.005, 0.28 + math.sin(t1) * r), 0.012)
    for _ in range(900):
        t, y = rng.uniform(0.1, 3.0), rng.uniform(0.02, deep)
        ball(dirt, (math.cos(t) * (r - 0.003), y, 0.28 + math.sin(t) * (r - 0.003)), rng.uniform(0.0004, 0.0018))
    # the tire below
    ring(m["black"], (0, 0.14, 0.2), 0.24, 0.095, (math.pi / 2, 0, 0))
    for k in range(60):
        t = k / 60 * math.tau
        rod(liner, (math.cos(t) * 0.333, 0.07, 0.2 + math.sin(t) * 0.333), (math.cos(t + 0.05) * 0.333, 0.21, 0.2 + math.sin(t + 0.05) * 0.333), 0.006, n=5)

    # the tag, under two strips of tape, high on the back wall
    def tag():
        rod(m["white"], (0, 0, 0), (0, -0.012, 0), 0.034, 0.032, 40)
        rod(mat("tag_ring", (0.35, 0.36, 0.38), 0.3), (0, -0.012, 0), (0, -0.0135, 0), 0.02, 0.02, 40)
        words(mat("tag_word", (0.2, 0.2, 0.22)), "BEARING", (0, -0.0145, 0), 0.0075)
        tape = mat("tape", (0.09, 0.09, 0.095), 0.35)
        for x, turn in ((-0.026, 0.12), (0.027, -0.07)):
            o = box(tape, (-0.0085, 0.0085), (-0.0165, -0.0145), (-0.062, 0.062))
            o.rotation_euler, o.location = (0, turn, 0), (x, 0, 0)

    turned(tag, (0.02, deep - 0.002, 0.615), 0)
    lamp((-0.12, -0.35, 0.5), (1.0, 0.98, 0.93), 6.5, 0.02)
    camera((-0.05, -0.48, 0.5), (0.015, 0.3, 0.585), 58)
    return grain(render("geotag", 0.4), 7, rng)


def burned(rng):
    """The slab behind Gordon Holloway's house, the morning after."""
    reset((0.5, 0.56, 0.64), 0.85)
    m = basics()
    ground(m["snow"], 30, lambda x, y: 0.06 * math.sin(x) * math.sin(y * 1.3) + (0.1 if abs(x) > 3.6 or not -0.3 < y < 6.8 else -0.1), rng)
    char, ash, scorched = mat("char", (0.014, 0.013, 0.012), 0.75), mat("ash", (0.17, 0.165, 0.16), 1.0), mat("slab", (0.1, 0.095, 0.09), 0.95)
    box(scorched, (-3.4, 3.4), (0, 6.5), (-0.1, 0.04))
    for i in range(18):  # what's left of the studs, tallest away from the corner
        x = -3.3 + i * 0.39
        h = 0.35 + 1.75 * max(0, (2.3 - x) / 5.4) * rng.uniform(0.5, 1.1)
        rod(char, (x, 6.4, 0), (x + rng.uniform(-0.06, 0.06), 6.4, h), 0.055, 0.04, 5)
    for i in range(14):
        y = 0.3 + i * 0.45
        h = (0.7 + 1.5 * rng.random()) * (1.0 - 0.6 * y / 6.5)
        rod(char, (-3.3, y, 0), (-3.3 + rng.uniform(-0.05, 0.08), y, h + 0.3), 0.055, 0.04, 5)
        rod(char, (3.3, y, 0), (3.3, y + rng.uniform(-0.05, 0.05), max(0.12, h * 0.4)), 0.055, 0.04, 5)
    rod(char, (-3.3, 6.4, 1.9), (0.4, 6.35, 0.9), 0.06, 0.04, 5)
    rod(char, (-3.3, 0.3, 2.0), (-3.3, 4.8, 1.1), 0.06, 0.04, 5)
    for _ in range(190):  # fallen roof
        x, y, z, t = rng.uniform(-3.1, 3.1), rng.uniform(0.6, 6.2), rng.uniform(0.04, 0.3), rng.uniform(0, 6)
        d = Vector((math.cos(t), math.sin(t), rng.uniform(-0.2, 0.3))) * rng.uniform(0.15, 0.75)
        rod(rng.choice((char, char, ash)), (x, y, z), Vector((x, y, z)) + d, rng.uniform(0.02, 0.05), 0.015, 4)
    for _ in range(260):
        ball(rng.choice((ash, char)), (rng.uniform(-3.2, 3.2), rng.uniform(0.2, 6.3), 0.05), rng.uniform(0.02, 0.09), (1, 1, 0.4))
    # the bench's iron legs over the deepest char, a shell of a mower, a coil of cord
    iron = mat("iron", (0.13, 0.065, 0.035), 0.8, metal=0.4)
    for x in (1.2, 2.9):
        for y in (5.3, 6.0):
            rod(iron, (x, y, 0), (x, y, 0.9), 0.025)
        rod(iron, (x, 5.3, 0.9), (x, 6.0, 0.9), 0.025)
    rod(iron, (1.2, 5.3, 0.9), (2.9, 5.3, 0.78), 0.025)
    ball(mat("deep", (0.004, 0.004, 0.004), 1.0), (2.05, 5.5, 0.03), 1.0, (1.0, 0.7, 0.05))
    box(iron, (-1.9, -1.0), (3.1, 3.7), (0.2, 0.5), 0.1)
    for x in (-1.85, -1.05):
        ring(iron, (x, 3.05, 0.2), 0.14, 0.035, (math.pi / 2, 0, 0))
    for k in range(4):
        ring(m["black"], (0.35, 2.3, 0.07 + k * 0.022), 0.26 - k * 0.012, 0.011)
    # police tape
    tape = mat("tape", (0.9, 0.68, 0.03), 0.5)
    for x in (-4.3, 0.2, 4.4):
        rod(m["wood"], (x, -0.7, 0), (x, -0.7, 1.15), 0.03)
    for a, b in ((-4.3, 0.2), (0.2, 4.4)):
        for i in range(12):
            t, u = i / 12, (i + 1) / 12
            z = lambda q: 1.02 - 0.16 * math.sin(math.pi * q)
            x0, x1 = a + (b - a) * t, a + (b - a) * u
            mesh([(x0, -0.74, z(t)), (x1, -0.74, z(u)), (x1, -0.74, z(u) + 0.075), (x0, -0.74, z(t) + 0.075)], [(0, 1, 2, 3)], tape)
    turned(lambda: house(0, 9, mat("wall_a", (0.36, 0.38, 0.4)), m["snow"], m["white"], m["glass"]), (-3.0, 3.4, 0), 0)
    sun(62, 30, 1.7)
    camera((-0.6, -4.7, 2.3), (0.35, 3.2, 0.62), 32)
    return grain(render("burned", 0.05), 6, rng)


def padlock(rng):
    """The side door's padlock, in the exhibit locker."""
    reset((0.7, 0.72, 0.75), 0.4)
    m = basics()
    box(mat("paper", (0.62, 0.6, 0.55), 0.95), (-0.4, 0.4), (-0.3, 0.3), (-0.01, 0))
    brass, soot, steel = mat("brass", (0.36, 0.21, 0.06), 0.45, metal=0.8), mat("soot", (0.03, 0.026, 0.022), 0.95), mat("steel", (0.16, 0.15, 0.15), 0.5, metal=0.8)
    # the hasp, torn off with a strip of charred door
    box(soot, (-0.15, 0.13), (0.045, 0.115), (0, 0.022), 0.006)
    box(steel, (-0.1, 0.045), (0.06, 0.1), (0.022, 0.027), 0.003)
    for x in (-0.082, -0.055):
        for y in (0.068, 0.092):
            rod(steel, (x, y, 0.027), (x, y, 0.032), 0.005, n=14)
    ring(steel, (0.02, 0.08, 0.036), 0.013, 0.0032, (math.pi / 2, 0, 0))

    # the lock beside it: its shackle is out of the hole and swung right round
    def lock():
        box(brass, (-0.03, 0.03), (-0.056, 0), (0.0, 0.026), 0.006)
        for _ in range(150):  # melted, sooted
            ball(soot, (rng.uniform(-0.03, 0.03), rng.uniform(-0.056, 0.0), 0.0258), rng.uniform(0.001, 0.0055), (1, rng.uniform(0.6, 1.2), 0.08))
        ball(brass, (0.022, -0.058, 0.006), 0.011, (1.2, 1, 0.6))
        rod(m["black"], (0, -0.0565, 0.013), (0, -0.057, 0.013), 0.006, n=16)
        z, h = 0.013, 0.026
        pts = [(-0.019, -0.005, z), (-0.019, h, z)] + [(-0.019 * math.cos(t), h + 0.019 * math.sin(t), z) for t in [math.pi * k / 12 for k in range(1, 13)]] + [(0.019, h - 0.004, z)]
        # turned about the leg that's still in, so the short end stands clear
        c, s = math.cos(math.radians(155)), math.sin(math.radians(155))
        put = lambda p: (-0.019 + (p[0] + 0.019) * c, p[1] + 0.012, z + (p[0] + 0.019) * s)
        for p, q in zip(pts, pts[1:]):
            limb(steel, put(p), put(q), 0.0042)
        rod(m["black"], (0.019, 0.0, z), (0.019, 0.0005, z), 0.0055, n=16)

    turned(lock, (0.06, -0.042, 0.0), 9)
    ruler(-0.08, -0.135, 0.0, m)
    tag = mat("tag", (0.62, 0.45, 0.2), 0.9)
    turned(lambda: (box(tag, (-0.04, 0.04), (-0.022, 0.022), (0, 0.001)), words(m["black"], "EXHIBIT", (0, 0.008, 0.0015), 0.014, (0, 0, 0)), words(m["black"], "6", (0, -0.01, 0.0015), 0.02, (0, 0, 0))), (-0.085, -0.045, 0), 8)
    lamp((-0.35, -0.1, 0.45), (1.0, 0.97, 0.92), 5, 0.05)
    lamp((0.3, 0.3, 0.5), (0.9, 0.95, 1.0), 2, 0.1)
    camera((0.02, -0.32, 0.34), (0.0, -0.015, 0.01), 56)
    return grain(render("padlock", 0.1), 5, rng)


def backlane(rng):
    """The lane behind Gault Street at 2:09, from Walter Kaminski's car."""
    reset((0.012, 0.018, 0.035), 1.0)
    m = basics()
    ground(m["snow"], 30, lambda x, y: 0.05 * math.sin(x * 2) * math.sin(y) + (0.3 if abs(x) > 2.3 else -0.03), rng)
    wood, door = mat("fence", (0.2, 0.15, 0.11), 0.9), mat("garage", (0.34, 0.35, 0.33))
    for s in (-1, 1):
        for i in range(70):
            y = 2 + i * 0.3
            if s > 0 and 5.3 < y < 13.4:
                continue
            box(wood, (s * 3.0 - 0.03, s * 3.0 + 0.03), (y, y + 0.26), (0, 1.75 + rng.uniform(-0.05, 0.05)))
        box(m["snow"], (s * 3.0 - 0.09, s * 3.0 + 0.09), (2, 5.4 if s > 0 else 23), (1.78, 1.9), 0.04)
    # Holloway's garage, its side door toward us
    box(door, (2.7, 8), (8.0, 13.4), (0, 2.6))
    mesh([(2.4, 7.7, 2.55), (8.3, 7.7, 2.55), (5.35, 7.7, 4.0), (2.4, 13.7, 2.55), (8.3, 13.7, 2.55), (5.35, 13.7, 4.0)], [(0, 1, 2), (0, 2, 5, 3), (2, 1, 4, 5), (3, 5, 4)], m["snow"])
    box(m["white"], (3.05, 4.05), (7.95, 8.0), (0, 2.15))
    box(mat("side_door", (0.12, 0.15, 0.13)), (3.12, 3.98), (7.92, 7.96), (0.02, 2.08))
    box(m["glass"], (4.7, 5.7), (7.95, 8.0), (1.1, 1.9))
    # him, his hand on the door, stripes catching the headlight glass
    parka, stripe = mat("parka", (0.03, 0.035, 0.045)), mat("reflective", (0.9, 0.95, 0.85), emit=1.6)
    person((2.75, 7.1, 0), -28, parka, m["black"], parka, hood=True, elbow_r=(0.28, 0.24, 1.2), hand_r=(0.2, 0.5, 1.1), chest=(0, 0.04, 1.36))

    def bands():
        for z in (1.08, 1.26):
            rod(stripe, (0, 0.015, z), (0, 0.02, z + 0.05), 0.195, 0.197, 26)
        rod(stripe, (-0.24, -0.02, 1.26), (-0.25, -0.02, 1.21), 0.078, 0.078, 16)

    turned(bands, (2.75, 7.1, 0), -28)
    rod(wood, (-2.6, 15, 0), (-2.6, 15, 8), 0.14)
    rod(wood, (-3.5, 15, 7), (-1.7, 15, 7), 0.05)
    street_light(-2.6, 18, m, 420, 6)
    lamp((1.2, 3.4, 4.5), (0.8, 0.88, 1.0), 190, 0.4)
    # the car's own hood, along the bottom
    ball(mat("hood", (0.06, 0.07, 0.08), 0.25), (0, 0.55, 0.62), 0.95, (1.2, 0.7, 0.42))
    camera((0, -0.4, 1.42), (1.75, 8, 1.2), 34)
    return video(render("backlane", 1.1), "PARKING MODE", "2:09 AM", rng, 240, 12)


def carwash(rng):
    """Spotless Car Wash's lot, Saturday afternoon."""
    reset((0.5, 0.56, 0.64), 0.85)
    m = basics()
    box(mat("wet", (0.2, 0.21, 0.23), 0.3), (-40, 40), (-12, 30), (-0.1, 0))
    wall, blue = mat("block", (0.6, 0.6, 0.57)), mat("blue", (0.03, 0.16, 0.42), 0.5)
    # the bays
    box(wall, (-14, 14), (16, 22), (3.0, 4.4))
    box(blue, (-14, 14), (15.9, 16), (3.3, 4.2))
    words(m["white"], "SPOTLESS CAR WASH", (0, 15.88, 3.75), 0.72)
    for i in range(6):
        x = -13.5 + i * 5.2
        box(wall, (x - 0.5, x + 0.5), (16, 22), (0, 3))
    box(m["black"], (-14, 14), (21.9, 22), (0, 3))
    for i, n in enumerate("1234"):
        x = -10.9 + i * 5.2
        box(mat(f"plate{i}", (0.75, 0.6, 0.05)), (x - 0.35, x + 0.35), (15.82, 15.88), (2.45, 3.05))
        words(m["black"], n, (x, 15.8, 2.74), 0.5)
    lamp((-5.7, 19, 2.7), (0.95, 1.0, 1.0), 220, 0.4)
    lamp((-0.5, 19, 2.7), (0.95, 1.0, 1.0), 160, 0.4)
    # Riley, well back in bay two
    person((-5.4, 18.6, 0), 180, mat("yellow", (0.75, 0.55, 0.04)), m["black"], mat("skin", (0.5, 0.35, 0.27)), elbow=(0.24, 0.12, 1.16), hand=(0.12, 0.32, 1.1))
    # the vacuums nobody went out to get
    for x in (4.5, 7.2):
        rod(m["chrome"], (x, 12.5, 0), (x, 12.5, 1.5), 0.24, n=20)
        ball(m["red"], (x, 12.5, 1.55), 0.27, (1, 1, 0.7))

    def f150():
        truck(0, 0, mat("red", (0.42, 0.02, 0.02), 0.28), m, mat("bed", (0.08, 0.08, 0.085)))
        rack = m["black"]
        for x in (-0.3, 2.5):
            for y in (-0.75, 0.75):
                rod(rack, (x, y, 1.2), (x, y, 2.05), 0.03)
            rod(rack, (x, -0.8, 2.05), (x, 0.8, 2.05), 0.03)
        alu = mat("ladder", (0.6, 0.62, 0.64), 0.35, metal=0.7)
        for y in (-0.55, -0.12):
            box(alu, (-2.2, 3.0), (y - 0.03, y + 0.03), (2.07, 2.16))
        for i in range(17):
            rod(alu, (-2.05 + i * 0.31, -0.55, 2.11), (-2.05 + i * 0.31, -0.12, 2.11), 0.018)

    turned(f150, (-2.6, 5.6, 0), -62)
    for i in range(12):
        x = -14 + i * 2.7
        box(m["white"], (x, x + 0.1), (2.5, 8), (0, 0.005))
    for i in range(10):
        box(m["snow"], (-18 + i * 3.8, -14 + i * 3.8), (22, 26), (0, 0.6), 0.3)
    sun(58, -30, 1.8)
    camera((3.4, -4.8, 4.9), (-2.4, 9.2, 1.35), 32)
    return video(render("carwash", -0.05), "LOT EAST", "2:41 PM", rng, 300, 7)


def pump(rng):
    """The Ironbridge Cardlock, one of forty-one times."""
    reset((0.015, 0.02, 0.035), 1.0)
    m = basics()
    ground(mat("yard", (0.36, 0.38, 0.42), 0.6), 34, lambda x, y: 0.04 * math.sin(x * 1.6) * math.sin(y * 1.2) - 0.03, rng)
    # the canopy and its lights
    box(m["white"], (-8, 8), (1.5, 10), (4.4, 4.9))
    box(mat("stripe", (0.7, 0.3, 0.02)), (-8.02, 8.02), (1.45, 1.5), (4.45, 4.85))
    for x in (-5, 5):
        rod(m["chrome"], (x, 6.4, 0), (x, 6.4, 4.4), 0.14, n=18)
    panel = mat("panel", (0.95, 0.98, 1.0), emit=9)
    for x in (-4, 0, 4):
        box(panel, (x - 0.5, x + 0.5), (4.5, 5.5), (4.36, 4.4))
        lamp((x, 5, 4.2), (0.95, 0.98, 1.0), 170, 0.5)
    # two pumps on their island
    box(m["concrete"], (-3.6, 3.6), (5.9, 6.9), (0, 0.18), 0.04)
    for x in (-2.6, 1.9):
        box(mat(f"pump{x}", (0.6, 0.6, 0.58), 0.4), (x, x + 0.75), (6.1, 6.7), (0.18, 2.0), 0.04)
        box(mat(f"head{x}", (0.7, 0.3, 0.02), 0.4), (x, x + 0.75), (6.08, 6.72), (2.0, 2.35), 0.03)
        box(m["black"], (x + 0.12, x + 0.63), (6.06, 6.1), (1.3, 1.75))
        words(mat(f"digits{x}", (0.4, 1.0, 0.4), emit=4), "DIESEL", (x + 0.375, 6.05, 1.53), 0.12)
    # the silver pickup: black headache rack, a tank in the box
    truck(0.3, 4.2, mat("silver", (0.5, 0.52, 0.54), 0.28, metal=0.5), m, mat("bed", (0.05, 0.05, 0.055)))
    for y in (3.45, 4.95):
        rod(m["black"], (1.2, y, 1.2), (1.2, y, 2.05), 0.06)
    for z in (1.6, 1.82, 2.05):
        rod(m["black"], (1.2, 3.45, z), (1.2, 4.95, z), 0.05)
    box(mat("tank", (0.45, 0.46, 0.47), 0.35, metal=0.7), (1.45, 2.25), (3.6, 4.85), (1.1, 1.72), 0.05)
    rod(m["black"], (1.85, 4.0, 1.72), (1.85, 4.0, 1.86), 0.09, n=18)
    pts = [(2.0, 6.08, 1.0), (2.1, 5.7, 0.7), (2.05, 5.2, 1.35), (1.9, 4.5, 1.98), (1.85, 4.05, 1.92)]
    for a, b in zip(pts, pts[1:]):
        limb(m["black"], a, b, 0.03)
    lamp((1.5, -1.5, 4), (0.95, 0.98, 1.0), 150, 0.4)
    person((3.15, 3.3, 0), 60, mat("work", (0.12, 0.13, 0.08)), m["black"], mat("skin", (0.45, 0.3, 0.22)), hat=m["black"], elbow_r=(0.28, 0.2, 1.3), hand_r=(0.12, 0.45, 1.5), chest=(0, 0.03, 1.36))
    box(mat("office", (0.24, 0.25, 0.27)), (-16, -9), (14, 20), (0, 3.2))
    flakes(rng, 120, (-5, 5), (0, 9), (0, 4.3), (0.03, 0, -0.06))
    camera((-1.6, -4.4, 3.3), (0.75, 4.9, 1.3), 31)
    return video(render("pump", 0.55), "PUMP 2", "CARD 14", rng, 270, 10)


def glass(rng):
    """The lower pane of Tallgrass Cannabis's door, and what was on the break."""
    reset((0.25, 0.3, 0.36), 0.7)
    m = basics()
    frame, pane = mat("frame", (0.12, 0.125, 0.13), 0.4, metal=0.5), mat("pane", (0.42, 0.55, 0.56), 0.08)
    b = pane.node_tree.nodes["Principled BSDF"]
    b.inputs["Transmission Weight"].default_value = 0.82
    b.inputs["Alpha"].default_value = 0.55
    edge, blood = mat("edge", (0.35, 0.62, 0.56), 0.15), mat("blood", (0.26, 0.004, 0.004), 0.22)
    box(mat("floor", (0.3, 0.29, 0.27), 0.5), (-2, 2), (0.05, 4), (-0.02, 0))
    box(mat("sill", (0.3, 0.3, 0.3)), (-2, 2), (-2, 0.05), (-0.1, -0.02))
    box(mat("inside", (0.25, 0.27, 0.25)), (-2, 2), (3.6, 3.7), (0, 2.4))
    box(m["white"], (-1.3, 0.2), (2.4, 3.0), (0, 0.9))
    box(frame, (-0.56, -0.48), (-0.03, 0.03), (0, 2.1), 0.006)
    box(frame, (0.48, 0.56), (-0.03, 0.03), (0, 2.1), 0.006)
    box(frame, (-0.5, 0.5), (-0.03, 0.03), (0, 0.1), 0.006)
    box(frame, (-0.5, 0.5), (-0.03, 0.03), (1.0, 1.08), 0.006)
    # what's left of the pane: long teeth round a hole
    n = 34
    hole = []
    for k in range(n):
        t = k / n * math.tau
        r = 0.3 + (0.085 if k % 2 else -0.05) + rng.uniform(-0.04, 0.05)
        hole.append((max(-0.45, min(0.45, math.cos(t) * r * 1.05)), max(0.13, min(0.96, 0.53 + math.sin(t) * r))))

    def rim(t):
        c, s = math.cos(t), math.sin(t)
        k = min(0.49 / max(1e-6, abs(c)), 0.455 / max(1e-6, abs(s)))
        return (c * k, 0.55 + s * k)

    for k in range(n):
        q = (k + 1) % n
        a, c, d, e = hole[k], hole[q], rim(q / n * math.tau), rim(k / n * math.tau)
        v = [(x, y, z) for y in (-0.004, 0.004) for x, z in (a, c, d, e)]
        mesh(v, [(0, 1, 2, 3), (7, 6, 5, 4)], pane)
        mesh(v, [(0, 4, 5, 1)], edge)
        for g in range(2):  # cracks running out from it
            o = rim((k + rng.uniform(-0.5, 0.5)) / n * math.tau)
            rod(m["white"], (a[0], -0.006, a[1]), (a[0] + (o[0] - a[0]) * rng.uniform(0.4, 0.95), -0.006, a[1] + (o[1] - a[1]) * rng.uniform(0.4, 0.95)), 0.0008, 0.0004, 4)
    # blood along three of the raw edges, and a run of it
    for k in (28, 29, 30):
        a, c = hole[k], hole[(k + 1) % n]
        pts = [(a[0] + (c[0] - a[0]) * t / 9, -0.003, a[1] + (c[1] - a[1]) * t / 9) for t in range(10)]
        for p, q in zip(pts, pts[1:]):
            limb(blood, p, q, rng.uniform(0.002, 0.0055))
    a = hole[29]
    limb(blood, (a[0], -0.006, a[1]), (a[0] + 0.004, -0.006, a[1] - 0.075), 0.0022, 0.004)
    for i in range(8):
        ball(blood, (0.05 + i * 0.03 + rng.uniform(-0.06, 0.06), 0.3 + i * 0.22, 0.001), rng.uniform(0.008, 0.016), (1, 1, 0.1))
    for _ in range(120):  # crumbs of glass on the floor
        x, y, q = rng.uniform(-0.6, 0.6), rng.uniform(0.06, 0.9), rng.uniform(0.008, 0.035)
        mesh([(x, y, 0.002), (x + q, y + q * 0.4, 0.004), (x + q * 0.3, y + q, 0.002)], [(0, 1, 2)], edge)
    marker((0.36, -0.12, -0.02), -8, m, "3")
    # the arrow the ident officer stuck on
    box(m["white"], (a[0] + 0.05, a[0] + 0.17), (-0.012, -0.008), (a[1] - 0.012, a[1] + 0.012))
    mesh([(a[0] + 0.05, -0.012, a[1] - 0.026), (a[0] + 0.05, -0.012, a[1] + 0.026), (a[0] + 0.02, -0.012, a[1])], [(0, 1, 2)], m["white"])
    lamp((-0.5, -1.0, 1.3), (1, 0.98, 0.95), 26, 0.05)
    lamp((0, 2, 2.2), (1.0, 0.95, 0.85), 40, 0.4)
    camera((-0.1, -1.15, 0.72), (0.06, 0.05, 0.42), 42)
    return grain(render("glass", 0.0), 6, rng)


def toque(rng):
    """Just inside Old Market Liquor's door."""
    reset((0.6, 0.62, 0.65), 0.35)
    m = basics()
    tile = [mat(f"tile{i}", (0.36 + i * 0.02,) * 3, 0.4) for i in range(3)]
    for i in range(12):
        for j in range(10):
            x, y = -1.8 + i * 0.3, -1.2 + j * 0.3
            box(rng.choice(tile), (x + 0.004, x + 0.3), (y + 0.004, y + 0.3), (-0.02, 0), 0.002)
    box(m["black"], (-2, 2), (-1.4, 2), (-0.03, -0.006))
    # the mat, one corner kicked up
    rubber = mat("rubber", (0.035, 0.036, 0.04), 0.95)
    box(rubber, (-0.95, 0.75), (0.1, 1.1), (0, 0.014), 0.004)
    for i in range(41):
        box(mat(f"rib{i}", (0.06, 0.06, 0.066), 1.0), (-0.92 + i * 0.041, -0.9 + i * 0.041), (0.14, 1.06), (0.012, 0.02), 0.003)
    # the toque: ribs of knitting, crushed flat, its cuff turned up
    navy, cuff = mat("navy", (0.02, 0.035, 0.11), 1.0), mat("cuff", (0.028, 0.046, 0.14), 1.0)

    def hat():
        for k in range(26):
            t = k / 25 * math.pi
            x = -math.cos(t) * 0.12
            deep = 0.1 + 0.1 * math.sin(t)
            pts = [Vector((x * (1 - 0.72 * u * u), 0.05 + deep * u, 0.012 + 0.05 * math.sin(math.pi * (0.25 + 0.75 * u)) * (0.45 + 0.55 * math.sin(t)))) for u in [q / 7 for q in range(8)]]
            for a, b in zip(pts, pts[1:]):
                limb(navy, a, b, 0.0088)
            limb(cuff, (x * 1.06, -0.012, 0.018 + 0.02 * math.sin(t)), (x * 1.05, 0.062, 0.024 + 0.024 * math.sin(t)), 0.0098)

    turned(hat, (0.1, -0.02, 0.0), -28)
    marker((-0.24, -0.06, 0), 14, m, "7")
    turned(lambda: ruler(0, 0, 0.0, m), (0.02, -0.17, 0), -6)
    box(m["chrome"], (-2, 2), (1.18, 1.26), (0, 0.03))
    box(m["glass"], (-2, 2), (1.2, 1.24), (0.03, 2))
    lamp((0.6, -0.9, 1.4), (1.0, 0.96, 0.9), 40, 0.08)
    camera((-0.06, -0.72, 0.68), (0.0, 0.08, 0.02), 44)
    return grain(render("toque", 0.1), 6, rng)


def strobes(rng):
    """Coulee Road after midnight, out of Mackenzie's back window."""
    reset((0.01, 0.014, 0.03), 1.0)
    m = basics()
    ground(mat("ditch", (0.05, 0.05, 0.035), 1.0), 60, lambda x, y: -0.05 if abs(x - 0.5) < 5 else -0.25, rng)
    box(mat("road", (0.075, 0.075, 0.08), 0.6), (-4.5, 5.5), (-5, 60), (-0.1, 0))
    for i in range(12):
        box(mat(f"dash{i}", (0.6, 0.45, 0.05)), (2.4, 2.52), (i * 5, i * 5 + 2.5), (0, 0.006))
    box(m["white"], (-2.6, -2.5), (-5, 60), (0, 0.006))
    # the Charger, nose on
    black, gloss = mat("body", (0.008, 0.008, 0.01), 0.18), mat("lamp_glass", (1.0, 0.97, 0.9), emit=22)
    side = [(-0.02, 0.28), (-0.06, 0.62), (0.05, 0.86), (1.35, 1.02), (2.2, 1.46), (3.6, 1.48), (4.9, 1.05), (5.0, 0.3)]
    n = len(side)
    v = [(s * (0.95 if z < 1.03 else 0.72), 6.2 + y, z) for s in (-1, 1) for y, z in side]
    mesh(v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)], black, 0.06)
    mesh([(-0.66, 7.62, 1.07), (0.66, 7.62, 1.07), (0.57, 8.32, 1.42), (-0.57, 8.32, 1.42)], [(0, 1, 2, 3)], m["glass"])
    box(m["black"], (-0.62, 0.62), (6.1, 6.2), (0.36, 0.72), 0.03)
    for i in range(6):
        box(m["chrome"], (-0.6, 0.6), (6.085, 6.1), (0.4 + i * 0.055, 0.408 + i * 0.055))
    for s in (-1, 1):
        box(gloss, (s * 0.78 - 0.1, s * 0.78 + 0.1), (6.12, 6.2), (0.6, 0.71), 0.02)
        lamp((s * 0.78, 5.9, 0.66), (1.0, 0.95, 0.85), 26, 0.06)
        rod(m["black"], (s * 0.76, 7.1, 0.34), (s * 0.97, 7.1, 0.34), 0.34, n=26)
        box(black, (s * 1.02 - 0.09, s * 1.02 + 0.09), (7.5, 7.62), (1.05, 1.18), 0.03)
    # the strobes, behind the grille
    for x, c in ((-0.36, (1.0, 0.015, 0.01)), (0.36, (0.02, 0.1, 1.0))):
        box(mat(f"strobe{x}", c, emit=60), (x - 0.15, x + 0.15), (6.07, 6.085), (0.5, 0.58))
        lamp((x * 1.6, 5.7, 0.6), c, 260, 0.05)
    # him, walking up beside it
    jacket = mat("jacket", (0.02, 0.02, 0.025))
    person((1.55, 6.0, 0), 172, jacket, m["black"], mat("skin", (0.4, 0.27, 0.2)), elbow_r=(0.3, 0.16, 1.16), hand_r=(0.16, 0.36, 1.3), knee_l=(-0.1, 0.16, 0.52), foot_l=(-0.1, 0.24, 0.1))
    box(mat("badge", (0.75, 0.5, 0.08), 0.25, metal=0.8), (1.32, 1.4), (5.53, 5.55), (1.3, 1.41), 0.01)
    # the frame of her own back window
    box(m["black"], (-3, 3), (0.3, 0.34), (0.2, 0.93), 0.02)
    box(m["black"], (-3, 3), (0.3, 0.34), (1.62, 2.4), 0.02)
    camera((0.15, -0.6, 1.25), (0.3, 6.2, 0.98), 36)
    img = render("strobes", 0.9)
    glare = img.filter(ImageFilter.GaussianBlur(16)).point(lambda v: min(255, int(v * 0.55)))
    return video(ImageChops.screen(img, glare), "REAR CAM", "12:47 AM", rng, 260, 11)


def crossing(rng):
    """Gault and Quarter at 9:14, from the front of the 4 bus."""
    reset((0.012, 0.018, 0.035), 1.0)
    m = basics()
    road = mat("road", (0.07, 0.07, 0.075), 0.35)
    box(road, (-30, 30), (-5, 60), (-0.1, 0))
    for x in (-9, 5.4):
        box(m["concrete"], (x, x + 3.6), (-5, 8), (0, 0.14), 0.02)
        box(m["concrete"], (x, x + 3.6), (19, 60), (0, 0.14), 0.02)
    for i in range(9):
        box(m["white"], (-4.8 + i * 1.15, -4.2 + i * 1.15), (6.2, 8.4), (0, 0.006))
    box(m["white"], (-5, 5.2), (5.0, 5.4), (0, 0.006))
    brick, brick2 = mat("brick", (0.17, 0.085, 0.065), 0.9), mat("brick2", (0.1, 0.06, 0.05), 0.9)
    wall_of_brick((-30, -7.5), 21, 9, brick, brick2)
    wall_of_brick((7.5, 30), 21, 8, mat("block", (0.2, 0.2, 0.2)), brick2)
    warm = mat("window", (1.0, 0.75, 0.42), emit=2.4)
    for x in (-15, -11.5, 8.6, 12.2):
        box(warm, (x, x + 2.5), (20.9, 20.98), (0.7, 2.7))
    for i in range(7):
        box(warm if rng.random() < 0.4 else m["glass"], (-26 + i * 2.8, -24.8 + i * 2.8), (20.9, 20.98), (4.4, 6.0))
    # the signal: red
    for x, y in ((5.9, 8.5), (5.9, 19)):
        rod(m["black"], (x, y, 0), (x, y, 5.4), 0.08)
        rod(m["black"], (x, y, 5.3), (1.0, y, 5.5), 0.06)
        for hx in (1.2, 5.75):
            hz = 4.75 if hx < 2 else 3.0
            box(mat(f"head{y}{hx}", (0.55, 0.42, 0.04)), (hx - 0.2, hx + 0.2), (y - 0.25, y - 0.05), (hz - 0.55, hz + 0.55), 0.03)
            for k, c in enumerate(((1.0, 0.02, 0.01), (0.12, 0.08, 0.01), (0.01, 0.1, 0.05))):
                ball(mat(f"l{y}{hx}{k}", c, emit=22 if k == 0 else 0), (hx, y - 0.26, hz + 0.34 - k * 0.34), 0.12, (1, 0.4, 1))
    # Leah, halfway over with her lights on, coming from the right
    coat = mat("coat", (0.04, 0.045, 0.06))

    def leah():
        bicycle(mat("frame", (0.05, 0.25, 0.25), 0.4), m)
        rider(coat, m["black"], mat("skin", (0.5, 0.35, 0.27)), hood=False)
        ball(mat("front", (1, 1, 1), emit=70), (0, 0.5, 1.0), 0.05)
        ball(mat("rear", (1.0, 0.02, 0.01), emit=50), (0, -0.52, 0.8), 0.045)
        lamp((0, 0.8, 1.0), (1, 1, 1), 45, 0.04)
        lamp((0, -0.75, 0.8), (1, 0.05, 0.03), 14, 0.04)

    turned(leah, (1.9, 13.4, 0), 90)
    # the hatchback, going by on the left
    def hatch():
        sedan(0, 0, mat("hatch", (0.28, 0.3, 0.33), 0.3, metal=0.4), m)
        for y in (-0.74, 0.74):
            box(mat(f"tail{y}", (1.0, 0.02, 0.01), emit=5), (2.2, 2.29), (y - 0.13, y + 0.13), (0.66, 0.84), 0.02)
            lamp((2.6, y, 0.75), (1, 0.05, 0.03), 8, 0.05)
            lamp((-2.6, y, 0.65), (1, 0.95, 0.85), 60, 0.08)

    turned(hatch, (-2.0, 8.6, 0), -88)
    street_light(-6.6, 19.6, m, 900, 7)
    street_light(6.8, 9.4, m, 500, 7)
    lamp((0, 0.5, 2.6), (1, 0.97, 0.9), 220, 0.4)
    camera((1.5, -2.6, 2.4), (0.3, 11, 1.6), 32)
    return video(render("crossing", 0.75), "BUS 4  FWD", "9:14 PM", rng, 300, 9)


def blade(rng):
    """The right corner of SW-14's blade."""
    reset((0.6, 0.63, 0.68), 0.55)
    m = basics()
    orange, bare = mat("orange", (0.75, 0.2, 0.015), 0.45), mat("bare", (0.5, 0.5, 0.5), 0.3, metal=0.9)
    rust, red = mat("rust", (0.16, 0.06, 0.025), 0.95), mat("wool", (0.55, 0.012, 0.02), 1.0)
    # a curved face, standing up from the floor
    n = 24
    z = [0.62 * k / n for k in range(n + 1)]
    bend = lambda h: 0.13 * (h / 0.62 - 0.45) ** 2 * 1.6
    v = [(x, -bend(h), h) for x in (-1.0, 0.36) for h in z]
    o = mesh(v, [(k, n + 1 + k, n + 2 + k, k + 1) for k in range(n)], orange)
    o.modifiers.new("t", "SOLIDIFY").thickness = 0.014
    box(rust, (-1.0, 0.36), (-0.075, -0.04), (0, 0.1), 0.004)
    box(rust, (0.352, 0.37), (-0.08, 0.05), (0, 0.62), 0.004)
    # the fresh scrape: long bright scratches down to the steel
    for _ in range(80):
        x, h, l = rng.gauss(0.2, 0.06), rng.uniform(0.17, 0.42), rng.uniform(0.04, 0.17)
        w = rng.uniform(0.0008, 0.004)
        e = min(0.34, x + l)
        h2 = h + rng.uniform(-0.015, 0.015)
        mesh([(x, -bend(h) - 0.0155, h - w), (e, -bend(h2) - 0.0155, h2 - w * 0.4), (e, -bend(h2) - 0.0155, h2 + w * 0.4), (x, -bend(h) - 0.0155, h + w)], [(0, 1, 2, 3)], bare)
    for _ in range(140):  # road dirt and old chips
        x, h = rng.uniform(-0.6, 0.34), rng.uniform(0.02, 0.6)
        ball(rust, (x, -bend(h) - 0.014, h), rng.uniform(0.0008, 0.0045), (1, 0.15, rng.uniform(0.6, 1.4)))
    # carriage bolts, and what's caught under one of them
    for x in (-0.55, -0.22, 0.11):
        for h in (0.14, 0.44):
            y = -bend(h) - 0.014
            rod(bare, (x, y, h), (x, y - 0.006, h), 0.026, 0.026, 28)
            rod(rust, (x, y - 0.006, h), (x, y - 0.022, h), 0.018, 0.017, 6)
    y = -bend(0.44) - 0.026
    for _ in range(30):
        a = rng.uniform(math.pi * 0.95, math.pi * 1.95)
        p = Vector((0.11 + math.cos(a) * 0.018, y + 0.004, 0.44 + math.sin(a) * 0.018))
        d = Vector((math.cos(a) + rng.uniform(-0.4, 0.4), rng.uniform(-0.6, 0.0), math.sin(a) - rng.uniform(0.2, 0.9))) * rng.uniform(0.015, 0.05)
        mid = p + d * 0.55 + Vector((rng.uniform(-0.012, 0.012), rng.uniform(-0.01, 0.0), 0.006))
        rod(red, p, mid, 0.0011, n=5)
        rod(red, mid, p + d, 0.001, 0.0004, 5)
    box(mat("shop", (0.22, 0.23, 0.24), 0.7), (-4, 4), (-3, 4), (-0.05, 0))
    box(mat("shop_wall", (0.35, 0.37, 0.4)), (-4, 4), (3, 3.1), (0, 3))
    # a paper scale, taped beside it
    box(m["white"], (0.17, 0.32), (-bend(0.52) - 0.02, -bend(0.52) - 0.016), (0.5, 0.525))
    for i in range(16):
        box(m["black"], (0.17 + i * 0.0098, 0.171 + i * 0.0098), (-bend(0.52) - 0.0208, -bend(0.52) - 0.02), (0.5, 0.516 if i % 5 == 0 else 0.51))
    lamp((-0.35, -0.8, 0.9), (1.0, 0.98, 0.94), 15, 0.05)
    camera((0.0, -0.78, 0.5), (0.1, 0.0, 0.38), 50)
    return grain(render("blade", 0.0), 5, rng)


def shoebox(rng):
    """Hedda Vold's shoebox, back on her kitchen table."""
    reset((0.6, 0.6, 0.6), 0.45)
    m = basics()
    cloth, lace = mat("cloth", (0.62, 0.6, 0.55), 0.95), mat("check", (0.36, 0.45, 0.5), 0.95)
    box(cloth, (-1, 1), (-0.8, 0.9), (-0.02, 0))
    for i in range(22):
        box(lace, (-1 + i * 0.095, -0.975 + i * 0.095), (-0.8, 0.9), (0, 0.0006))
        box(lace, (-1, 1), (-0.8 + i * 0.08, -0.78 + i * 0.08), (0, 0.0009))
    card, inside = mat("card", (0.27, 0.07, 0.06), 0.7), mat("inside", (0.52, 0.45, 0.36), 0.9)
    tissue = mat("tissue", (0.78, 0.77, 0.74), 0.9)

    def carton():
        w, d, h, t = 0.165, 0.1, 0.11, 0.003
        box(inside, (-w, w), (-d, d), (0, t))
        for x in ((-w, -w + t), (w - t, w)):
            box(card, x, (-d, d), (0, h))
        for y in ((-d, -d + t), (d - t, d)):
            box(card, (-w, w), y, (0, h))
        box(m["white"], (w, w + 0.001), (-0.05, 0.05), (0.03, 0.085))
        for i in range(24):  # tissue paper, folded back
            x, y, a = rng.uniform(-0.13, 0.13), rng.choice((-1, 1)) * rng.uniform(0.07, 0.09), rng.uniform(-0.007, 0.007)
            mesh([(x - 0.05, y, 0.06), (x + 0.05, y + a, 0.065), (x + 0.045, y * 1.03, 0.114 + a), (x - 0.04, y * 1.02, 0.121)], [(0, 1, 2, 3)], tissue)
        # nine bundles of twenties, green, under paper bands
        note, band = mat("note", (0.16, 0.34, 0.2), 0.8), mat("band", (0.75, 0.68, 0.5), 0.8)
        for k in range(9):
            x, y, z = -0.1 + (k % 3) * 0.1, 0.0, 0.004 + (k // 3) * 0.024
            o = box(note, (-0.036, 0.036), (-0.076, 0.076), (0, 0.021), 0.001)
            for q in range(5):
                box(mat(f"edge{k}{q}", (0.5, 0.58, 0.5)), (x - 0.0362, x + 0.0362), (y - 0.0762, y + 0.0762), (z + 0.002 + q * 0.004, z + 0.003 + q * 0.004))
            o.location = (x, y, z)
            box(band, (x - 0.037, x + 0.037), (y - 0.014, y + 0.014), (z - 0.0002, z + 0.0216))
            ball(mat(f"seal{k}", (0.09, 0.22, 0.13)), (x, y + 0.045, z + 0.021), 0.018, (1, 1, 0.03))

    turned(carton, (0.0, 0.0, 0.001), 16)
    turned(lambda: (box(card, (-0.17, 0.17), (-0.105, 0.105), (0, 0.003)), box(card, (-0.17, 0.17), (-0.108, -0.105), (0, 0.028)), box(card, (-0.17, 0.17), (0.105, 0.108), (0, 0.028)), box(card, (-0.173, -0.17), (-0.108, 0.108), (0, 0.028)), box(card, (0.17, 0.173), (-0.108, 0.108), (0, 0.028)), words(m["white"], "Size 7", (0, 0, 0.004), 0.05, (0, 0, 0))), (-0.31, 0.16, 0.001), -24)
    # the good cups
    china, gold, tea = mat("china", (0.78, 0.77, 0.74), 0.12), mat("gold", (0.7, 0.45, 0.1), 0.25, metal=0.9), mat("tea", (0.2, 0.07, 0.015), 0.1)
    for x, y in ((0.31, 0.17), (0.36, -0.13)):
        rod(china, (x, y, 0.002), (x, y, 0.012), 0.045, 0.078, 40)
        rod(china, (x, y, 0.012), (x, y, 0.062), 0.024, 0.044, 40)
        ring(gold, (x, y, 0.062), 0.0435, 0.0014)
        rod(tea, (x, y, 0.0622), (x, y, 0.0624), 0.041, 0.041, 40)
        ring(china, (x + 0.05, y, 0.04), 0.014, 0.003, (math.pi / 2, 0, 0))
    sun(48, -50, 2.0, (1.0, 0.92, 0.78), 0.02)
    camera((0.06, -0.52, 0.52), (0.03, 0.03, 0.035), 44)
    return grain(render("shoebox", -0.35), 5, rng)


def jeweller(rng):
    """Halcyon's counter camera at 2:41."""
    reset((0.55, 0.56, 0.58), 0.35)
    m = basics()
    carpet, wood = mat("carpet", (0.1, 0.1, 0.13), 1.0), mat("walnut", (0.14, 0.075, 0.04), 0.4)
    box(carpet, (-5, 5), (-4, 6), (-0.05, 0))
    # the counter, across the picture: walnut below, a glass top with trays under it
    box(wood, (-3, 3), (1.0, 1.65), (0, 0.8), 0.01)
    top = mat("case_glass", (0.5, 0.58, 0.6), 0.05)
    box(mat("velvet", (0.03, 0.035, 0.07), 1.0), (-2.95, 2.95), (1.03, 1.62), (0.8, 0.86))
    gold = mat("gold", (0.8, 0.52, 0.14), 0.2, metal=1.0)
    stone = mat("stone", (0.95, 0.97, 1.0), 0.05, emit=0.4)
    for i in range(26):
        for y in (1.15, 1.32, 1.5):
            x = -2.8 + i * 0.225
            if abs(x - 0.1) > 0.42:
                ring(gold, (x, y, 0.875), 0.02, 0.005, (math.pi / 2, 0, 0))
                ball(stone, (x, y, 0.9), 0.012)
    for x in (-3, 2.98):
        box(m["chrome"], (x, x + 0.03), (1.0, 1.65), (0.8, 0.98))
    for y in (1.0, 1.63):
        box(m["chrome"], (-3, 3), (y, y + 0.02), (0.96, 0.985))
    # the pad, five rings on it, one gap
    box(mat("pad", (0.05, 0.05, 0.055), 1.0), (-0.22, 0.32), (1.14, 1.46), (0.985, 1.005), 0.006)
    for k in range(6):
        x, y = -0.12 + (k % 3) * 0.17, 1.22 + (k // 3) * 0.15
        if k != 1:
            ring(gold, (x, y, 1.025), 0.021, 0.0055, (math.pi / 2, 0, 0))
            ball(stone, (x, y, 1.052), 0.014)
        else:
            box(m["black"], (x - 0.03, x + 0.03), (y - 0.006, y + 0.006), (1.005, 1.007))
    skin, hair = mat("skin", (0.55, 0.38, 0.3)), mat("hair_l", (0.16, 0.08, 0.035))
    # Larissa on her stool, both hands below the counter's edge
    person((0.12, 0.62, 0), 0, mat("camel", (0.45, 0.3, 0.16)), m["black"], skin, hat=hair, waist=(0, -0.05, 0.72), chest=(0, 0.02, 1.1), head=(0, 0.1, 1.4), hip=(0.1, 0, 0.7), knee=(0.11, 0.3, 0.68), foot=(0.11, 0.24, 0.26), shoulder=(0.19, 0.02, 1.15), elbow=(0.27, 0.02, 0.9), hand=(0.07, 0.24, 0.8))
    ball(hair, (0.12, 0.665, 1.35), 0.12, (0.98, 0.8, 1.25))
    rod(m["chrome"], (0.12, 0.58, 0), (0.12, 0.58, 0.55), 0.03)
    rod(m["black"], (0.12, 0.58, 0.55), (0.12, 0.58, 0.62), 0.19, n=24)
    box(mat("bag", (0.3, 0.05, 0.06), 0.5), (0.55, 0.9), (0.5, 0.68), (0, 0.3), 0.04)
    # Holly, her back turned, at the case on the wall
    person((-0.75, 2.45, 0), 8, mat("blazer", (0.06, 0.065, 0.09)), m["black"], skin, hat=mat("blond", (0.55, 0.38, 0.16)), elbow=(0.24, 0.22, 1.2), hand=(0.14, 0.42, 1.28))
    box(wood, (-7, 5), (3.1, 3.5), (0, 2.6))
    for z in (1.0, 1.45, 1.9):
        box(mat(f"shelf{z}", (0.9, 0.85, 0.7), emit=0.12), (-2.8, 2.8), (3.02, 3.1), (z, z + 0.32))
        for i in range(16):
            box(m["black"], (-2.6 + i * 0.34, -2.45 + i * 0.34), (2.98, 3.04), (z, z + 0.14), 0.01)
    lamp((0.5, 0.6, 2.7), (1.0, 0.95, 0.88), 60, 0.25)
    lamp((-1.5, 2.2, 2.7), (1.0, 0.95, 0.88), 40, 0.25)
    camera((1.5, -0.5, 2.75), (-0.05, 1.4, 0.98), 31)
    return video(render("jeweller", 0.15), "COUNTER 1", "2:41 PM", rng, 290, 9)


def market(rng):
    """Outside the Ferry Street Market, at the edge of its camera's frame."""
    reset((0.015, 0.02, 0.035), 1.0)
    m = basics()
    walk = mat("walk", (0.25, 0.25, 0.25), 0.6)
    for i in range(16):
        for j in range(3):
            box(walk, (-12 + i * 1.5 + 0.01, -10.5 + i * 1.5), (1.0 + j * 1.5 + 0.01, 2.5 + j * 1.5), (-0.1, 0.12), 0.01)
    box(mat("road", (0.07, 0.07, 0.075), 0.4), (-20, 20), (5.6, 22), (-0.1, 0))
    box(m["concrete"], (-20, 20), (5.5, 5.72), (-0.1, 0.13), 0.02)
    box(m["snow"], (-20, -1.5), (5.8, 6.5), (0, 0.22), 0.1)
    # the window's light across the sidewalk
    lamp((-2.4, 0.9, 2.0), (1.0, 0.93, 0.75), 160, 0.6)
    lamp((2.6, 0.9, 2.4), (1.0, 0.93, 0.75), 130, 0.4)
    # the cruiser at the curb
    car = mat("cruiser", (0.65, 0.67, 0.7), 0.3)
    sedan(-1.4, 7.2, car, m)
    box(mat("door_blue", (0.03, 0.08, 0.3)), (-2.2, 0.4), (6.33, 6.345), (0.5, 0.78))
    box(m["black"], (-1.35, -0.75), (6.75, 7.65), (1.42, 1.5), 0.03)
    for y, c in ((6.95, (1, 0.02, 0.01)), (7.45, (0.02, 0.12, 1.0))):
        ball(mat(f"flash{y}", c, emit=45), (-1.05, y, 1.55), 0.09)
        lamp((-1.05, y - 0.3, 1.9), c, 120, 0.1)
    navy, skin = mat("uniform", (0.025, 0.03, 0.055)), mat("skin", (0.48, 0.32, 0.24))
    plaid = mat("jacket", (0.3, 0.13, 0.06))
    # Thorsby, face down, hands behind him
    x, y = 2.55, 3.4
    for s in (-1, 1):
        limb(mat(f"jeans{s}", (0.05, 0.07, 0.13)), (x - 0.35, y + s * 0.1, 0.24), (x - 1.15, y + s * 0.16, 0.2), 0.095, 0.06)
        ball(m["black"], (x - 1.27, y + s * 0.17, 0.19), 0.075, (1.5, 0.8, 0.8))
        limb(plaid, (x + 0.12, y + s * 0.21, 0.29), (x - 0.1, y + s * 0.24, 0.42), 0.075, 0.06)
        limb(plaid, (x - 0.1, y + s * 0.24, 0.42), (x - 0.25, y + s * 0.05, 0.46), 0.06, 0.048)
        ball(skin, (x - 0.3, y + s * 0.035, 0.47), 0.048)
        ring(m["chrome"], (x - 0.26, y + s * 0.04, 0.465), 0.052, 0.009, (0, math.pi / 2, 0))
    limb(plaid, (x - 0.33, y, 0.27), (x + 0.12, y, 0.29), 0.17, 0.18)
    ball(skin, (x + 0.42, y, 0.24), 0.115, (1.1, 0.95, 0.9))
    ball(mat("hair_t", (0.1, 0.06, 0.03)), (x + 0.44, y, 0.275), 0.115, (1.05, 0.95, 0.85))
    # Kell, over him
    person((x + 0.1, y - 0.42, 0.12), 8, navy, navy, skin, hat=m["black"], waist=(0, -0.02, 0.72), chest=(0.02, 0.2, 1.05), head=(0.03, 0.32, 1.32), hip=(0.1, 0, 0.68), knee_r=(0.2, 0.36, 0.5), foot_r=(0.2, 0.05, 0.16), knee_l=(-0.12, 0.26, 0.62), foot_l=(-0.16, -0.08, 0.07), shoulder=(0.2, 0.2, 1.1), elbow=(0.28, 0.36, 0.84), hand=(0.14, 0.46, 0.6))
    box(mat("case", (0.55, 0.42, 0.2)), (0.4, 0.85), (2.2, 2.5), (0.12, 0.42), 0.02)
    camera((-1.7, 0.3, 3.3), (1.1, 4.4, 0.45), 29)
    return video(render("market", 0.7), "OUTSIDE", "11:02:40 PM", rng, 240, 12)


PHOTOS = {f.__name__: f for f in (cooler, driveway, stump, bus, atm, pharmacy, trunk, tubing, bridgeroad, lane, cafe, geotag, burned, padlock, backlane, carwash, pump, glass, toque, strobes, crossing, blade, shoebox, jeweller, market)}

if __name__ == "__main__":
    main(PHOTOS)
