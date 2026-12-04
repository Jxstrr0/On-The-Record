"""Look at the faces a MakeHuman pool body gives the characters who share it:
one headshot per character, each with their own mix of the body's identity
shapes (makehuman.py IDENTITY), the way the game mixes them
(game/render/person.ts identityWeights).

    python3 art/people/faces.py --id mh_f_mid_01                 everyone cast on that body
    python3 art/people/faces.py --id mh_f_mid_01 --seeds a,b,c   any seeds ("-" is the body as built)

Reads the raw export (art/out/tmp/raw/people/<id>.glb, from makehuman.py)
and writes a contact sheet to art/out/people/faces-<id>.jpg. A review tool:
nothing it makes goes into the game.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import bpy  # first: it puts Blender's own modules on the path
from mathutils import Vector  # noqa: E402
from PIL import Image, ImageDraw, ImageFont  # noqa: E402

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "lib"))
import kit  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "art/out/tmp/raw/people"
OUT = ROOT / "art/out/people"


def identity_weights(seed: str, count: int) -> list[float]:
    """The same numbers as identityWeights in game/render/person.ts: FNV-1a
    for the seed, mulberry32 for the draws, two draws summed per shape."""
    m = 0xFFFFFFFF
    h = 0x811C9DC5
    for ch in seed:
        h = ((h ^ ord(ch)) * 0x01000193) & m
    a = h

    def nxt() -> float:
        nonlocal a
        a = (a + 0x6D2B79F5) & m
        t = a
        t = ((t ^ (t >> 15)) * (t | 1)) & m
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & m)) & m
        return ((t ^ (t >> 14)) & m) / 4294967296

    out = []
    for _ in range(count):
        x = nxt() + nxt() - 1
        out.append(math.floor(x * 1000 + 0.5) / 1000)  # Math.round
    return out


def identity_mix(seed: str, ranges: list) -> list[float]:
    """identityMix in game/render/person.ts: each draw stretched to its shape's range."""
    return [-x * lo if x < 0 else x * hi for x, (lo, hi) in zip(identity_weights(seed, len(ranges)), ranges)]


def headshot(seed: str, names: list[str], ranges: list, meshes: list[bpy.types.Object], path: Path, samples: int) -> None:
    weights = identity_mix(seed, ranges) if seed != "-" else [0.0] * len(names)
    for o in meshes:
        keys = o.data.shape_keys.key_blocks
        for n, w in zip(names, weights):
            if n in keys:
                keys[n].slider_min = -1.0
                keys[n].value = w
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--id", required=True)
    p.add_argument("--seeds", help="comma-separated seeds; default: every character cast on the body")
    p.add_argument("--samples", type=int, default=24)
    p.add_argument("--size", type=int, default=420)
    args = p.parse_args(argv)

    manifest = json.loads((RAW / f"{args.id}.json").read_text())
    names = manifest.get("identity", [])
    ranges = manifest.get("identityRange", [[-1, 1]] * len(names))
    if args.seeds:
        seeds = args.seeds.split(",")
    else:
        casting = json.loads((ROOT / "art/people/casting.json").read_text())["characters"]
        seeds = ["-"] + sorted(k for k, v in casting.items() if v["body"] == args.id)

    kit.reset()
    bpy.ops.import_scene.gltf(filepath=str(RAW / f"{args.id}.glb"))
    rig = next(o for o in bpy.context.scene.objects if o.type == "ARMATURE")
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH" and o.data.shape_keys]
    # stop any clip: the rest pose, face forward
    if rig.animation_data:
        rig.animation_data.action = None
        for t in rig.animation_data.nla_tracks:
            t.mute = True
    bpy.context.view_layer.update()
    head = rig.matrix_world @ rig.pose.bones[manifest["bones"]["head"]].head
    eyes = head + Vector((0, 0, 0.085))
    front = Vector((0, -1, 0))  # MakeHuman faces -Y in Blender

    scene = bpy.context.scene
    kit.configure_cycles(args.samples)
    scene.cycles.use_denoising = True
    scene.render.compositor_device = "CPU"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.exposure = 0.74
    scene.render.resolution_x = args.size
    scene.render.resolution_y = int(args.size * 1.15)
    scene.render.image_settings.file_format = "PNG"
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.48, 0.46, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.6
    scene.world = world
    for name, offset, energy, size in (("key", Vector((-0.9, -1.2, 0.5)), 60, 0.8), ("fill", Vector((1.1, -1.0, 0.1)), 25, 1.2), ("rim", Vector((0.4, 1.2, 0.6)), 30, 0.6)):
        light = bpy.data.lights.new(name, "AREA")
        light.energy = energy
        light.size = size
        ob = bpy.data.objects.new(name, light)
        ob.location = eyes + offset
        ob.rotation_euler = (eyes - ob.location).to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(ob)
    cam_data = bpy.data.cameras.new("cam")
    cam_data.lens = 85
    cam = bpy.data.objects.new("cam", cam_data)
    # a little to one side, so the nose and jaw read in three dimensions
    cam.location = eyes + Vector((-0.33, -0.89, 0.0))
    cam.rotation_euler = (eyes - Vector((0, 0, 0.03)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(cam)
    scene.camera = cam

    tmp = kit.CACHE / "faces"
    tmp.mkdir(parents=True, exist_ok=True)
    shots = []
    for s in seeds:
        path = tmp / f"{args.id}-{s}.png"
        headshot(s, names, ranges, meshes, path, args.samples)
        shots.append((s, path))
        kit.log(f"{s}: {identity_mix(s, ranges) if s != '-' else 'as built'}")

    cols = min(6, len(shots))
    rows = math.ceil(len(shots) / cols)
    w, h = scene.render.resolution_x, scene.render.resolution_y
    sheet = Image.new("RGB", (cols * w, rows * (h + 28)), (20, 20, 19))
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default(size=18)
    for i, (s, path) in enumerate(shots):
        x, y = (i % cols) * w, (i // cols) * (h + 28)
        sheet.paste(Image.open(path).convert("RGB"), (x, y))
        draw.text((x + 8, y + h + 4), "as built" if s == "-" else s, fill=(250, 249, 245), font=font)
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / f"faces-{args.id}.jpg"
    sheet.save(out, quality=88)
    kit.log(f"wrote {out}")


if __name__ == "__main__":
    main()
