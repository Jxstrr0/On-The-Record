"""Build one talking character for the game from a Microsoft Rocketbox avatar
(MIT licence, see CREDITS.md).

    python3 art/people/build.py --id okafor     one person from cast.json
    python3 art/people/build.py --all           the whole cast in cast.json
    python3 art/people/build.py --avatar Professions/Business_Male_01 --id test --sex m

(or `blender -b -P art/people/build.py -- --all`)

Takes the avatar's "_facial" version (it carries 15 visemes and the 52
ARKit face shapes), keeps only the face shapes the game drives, adds three
motion-capture clips from the same library (idle, talk, listen), shrinks
the textures, and writes:

    art/out/tmp/raw/people/<id>.glb
    art/out/tmp/raw/people/<id>.json   morph target names the game uses

then `node tools/pack.mjs` compresses it into public/proof/people/.
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.request
from pathlib import Path

import bpy
from mathutils import Matrix, Quaternion, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "lib"))
import kit  # noqa: E402

sys.path.insert(0, str(Path(__file__).resolve().parent))
from looks import make_looks  # noqa: E402

ROOT = kit.ART.parent
# Raw exports; tools/pack.mjs compresses them into public/proof/people/.
OUT = kit.ART / "out" / "tmp" / "raw" / "people"

# Pinned to one commit of github.com/microsoft/Microsoft-Rocketbox so a
# rebuild always gets the same files.
ROCKETBOX = "https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/0943055db6ec570bcef9f2c8b41c9e5467c808f9/"

# Face shapes the game drives. Everything else (about 150 more) is dropped
# to keep the file small.
KEEP = [
    # visemes (Oculus set): the mouth shapes for speech
    "AA_VI_00_Sil", "AA_VI_01_PP", "AA_VI_02_FF", "AA_VI_03_TH", "AA_VI_04_DD",
    "AA_VI_05_KK", "AA_VI_06_CH", "AA_VI_07_SS", "AA_VI_08_nn", "AA_VI_09_RR",
    "AA_VI_10_aa", "AA_VI_11_E", "AA_VI_12_I", "AA_VI_13_O", "AA_VI_14_U",
    # blinks and expressions (ARKit names)
    "AK_09_EyeBlinkLeft", "AK_10_EyeBlinkRight",
    "AK_01_BrowDownLeft", "AK_02_BrowDownRight", "AK_03_BrowInnerUp",
    "AK_04_BrowOuterUpLeft", "AK_05_BrowOuterUpRight",
    "AK_19_EyeSquintLeft", "AK_20_EyeSquintRight", "AK_21_EyeWideLeft", "AK_22_EyeWideRight",
    "AK_30_MouthFrownLeft", "AK_31_MouthFrownRight", "AK_44_MouthSmileLeft", "AK_45_MouthSmileRight",
    "AK_36_MouthPressLeft", "AK_37_MouthPressRight",
]

# Background people (jurors, `"background": true` in cast.json) never speak
# and are seen from across the room: they keep only blinks and a few brow and
# mouth shapes for reactions, only the seated clip, and smaller textures, so
# twelve of them cost about what four of the speaking cast do.
BACKGROUND_KEEP = [
    "AK_09_EyeBlinkLeft", "AK_10_EyeBlinkRight",
    "AK_01_BrowDownLeft", "AK_02_BrowDownRight", "AK_03_BrowInnerUp",
    "AK_30_MouthFrownLeft", "AK_31_MouthFrownRight", "AK_44_MouthSmileLeft", "AK_45_MouthSmileRight",
]
BACKGROUND_CLIPS = ["sit"]
BACKGROUND_TEX = 512

# Robes (counsel and judges in King's Bench and the Court of Appeal; suits
# in Provincial Court, docs/bible/WORLD.md). A robe is a second skinned mesh
# in the same file, `<id>_robe`, hidden until a robed court shows it: the
# body's own clothes (torso, arms, thighs) cut out, pushed a little way out
# and made black wool, with a white collar band and the two white tabs at the
# throat. It moves on the same bones, so every clip and pose fits it.
# `"robe": true` in cast.json.
# Bones the gown covers; anything else (head, neck, hands, feet) is cut away.
ROBE_BONES = ("Pelvis", "Spine", "Clavicle", "UpperArm", "Forearm", "Thigh", "Calf")
# The bone names add_robe reads, for a Rocketbox (Biped) skeleton; the
# MakeHuman people pass their own (makehuman.py, ROBE_RIG). Parts are matched
# as pieces of the vertex group names; the *_bone entries are whole names.
ROBE_RIG = {
    "cover": ROBE_BONES,
    "neck": ("Neck",),
    "forearm": ("Forearm",),
    "upperarm": ("UpperArm",),
    "legs": ("Thigh", "Calf"),
    "neck_bone": "Bip01 Neck",
    "pelvis_bone": "Bip01 Pelvis",
    "tabs_bone": "Bip01 Spine2",
}
ROBE_HEM = 0.34  # metres off the floor: the gown stops at mid-calf
ROBE_GAP = 0.014  # metres off the suit
SLEEVE_GAP = 0.04  # the gown's wide sleeves stand further off the forearm
HEM_FLARE = 0.035  # and the skirt widens towards the hem
ROBE_BLACK = (0.014, 0.014, 0.017)  # linear; the lit black of a wool gown
ROBE_SILK = (0.02, 0.02, 0.024)  # the silk facings down the front: glossier
ROBE_WHITE = (0.78, 0.77, 0.74)

# Motion capture clips (Rocketbox Animations, in-place versions).
# (game name, file, first frame, last frame): long takes are trimmed.
# "{s}" is the body's clip set: "f" (female) or "m" (male) takes.
CLIPS = [
    ("idle", "{s}_idle_breathe_01", 1, 81),
    ("talk", "{s}_gestic_talk_neutral_01", 1, 300),
    ("listen", "{s}_gestic_listen_neutral_01", 1, 300),
    # seated (judge, clerk, people at counsel tables); the game uses it for
    # everything a seated person does
    ("sit", "{s}_sit_chair_breathe_01", 1, 300),
]

CAST = Path(__file__).resolve().parent / "cast.json"


def fetch(path: str) -> Path:
    """Download a Rocketbox file once into the git-ignored cache."""
    local = kit.CACHE / "rocketbox" / path
    if not local.exists():
        local.parent.mkdir(parents=True, exist_ok=True)
        kit.log(f"downloading {path}")
        with urllib.request.urlopen(ROCKETBOX + path, timeout=120) as r:
            local.write_bytes(r.read())
    return local


def import_fbx(path: Path) -> None:
    try:
        bpy.ops.wm.fbx_import(filepath=str(path))
    except AttributeError:
        bpy.ops.import_scene.fbx(filepath=str(path))


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--all", action="store_true", help="build everyone in cast.json")
    p.add_argument("--jurors", action="store_true", help="build only the jurors (entries with \"juror\")")
    p.add_argument("--id", default="haddad", help="a cast.json id (or a new id with --avatar)")
    p.add_argument("--avatar", help="group/name, e.g. Professions/Business_Male_01 (default: from cast.json)")
    p.add_argument("--sex", choices=["f", "m"], help="clip set (default: from cast.json)")
    p.add_argument("--tex", type=int, default=1024, help="texture size")
    return p.parse_args(argv)


def cast() -> list[dict]:
    """Every cast.json entry, with each juror filled in from the pool body it
    copies: a `"juror": "<pool id>"` entry is a lighter copy of that body for
    the jury box (background build, same clothes mask or parts), so it takes
    the body's avatar or makehuman spec, sex and pool details."""
    people = json.loads(CAST.read_text())["people"]
    by_id = {p["id"]: p for p in people}
    out = []
    for p in people:
        if "juror" in p:
            src = by_id[p["juror"]]
            p = {**{k: src[k] for k in ("avatar", "makehuman", "sex", "pool") if k in src}, **p, "background": True}
        out.append(p)
    return out


def texture(path: Path, size: int, fmt: str, colour: bool = True) -> bpy.types.Image:
    """Load a Rocketbox TGA, shrink it and re-save it as JPEG or PNG so the
    glTF carries a small file."""
    img = bpy.data.images.load(str(path))
    if img.size[0] > size:
        img.scale(size, size)
    ext = "jpg" if fmt == "JPEG" else "png"
    out = kit.CACHE / "people" / f"{path.stem}_{size}.{ext}"
    out.parent.mkdir(parents=True, exist_ok=True)
    img.filepath_raw = str(out)
    img.file_format = fmt
    img.save()
    small = bpy.data.images.load(str(out))
    small.colorspace_settings.name = "sRGB" if colour else "Non-Color"
    return small


def linked_images(mat: bpy.types.Material) -> dict[str, str]:
    """The texture file names the FBX's own material uses, by job: "color"
    (into Base Color), "alpha" (into Alpha) and "normal" (through a normal
    map). Most avatars follow <material>_color.tga, but some don't
    (f110_A_head uses f110_head_color_a.tga, military bodies add _acu)."""
    found: dict[str, str] = {}
    if not mat or not mat.node_tree:
        return found
    for node in mat.node_tree.nodes:
        if node.type != "TEX_IMAGE" or not node.image:
            continue
        name = (node.image.filepath or node.image.name).replace("\\", "/").rsplit("/", 1)[-1]
        for out in ("Color", "Alpha"):
            for link in node.outputs[out].links:
                if link.to_socket.name == "Base Color" and out == "Color":
                    found["color"] = name
                elif link.to_socket.name == "Alpha":
                    found["alpha"] = name
                elif link.to_node.type == "NORMAL_MAP":
                    found["normal"] = name
    return found


def rebuild_materials(mesh: bpy.types.Object, tex_dir: str, size: int) -> None:
    """Replace the imported materials (their texture paths point at the
    original artist's D: drive) with clean ones the glTF exporter understands."""
    for i, old in enumerate(mesh.data.materials):
        prefix = old.name  # e.g. f014_body, f014_head, f014_opacity
        files = linked_images(old)
        mat = bpy.data.materials.new(prefix)
        mat.use_nodes = True
        nt = mat.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        bsdf.inputs["Roughness"].default_value = 0.6
        if "alpha" in files or prefix.endswith("_opacity") or prefix.endswith("_glasses"):
            # eyelashes, brows, hair cards and glasses: colour and coverage in
            # one PNG
            colour = files.get("color") or f"{prefix}_color.tga"
            img = texture(fetch(f"{tex_dir}/{colour}"), size, "PNG")
            node = nt.nodes.new("ShaderNodeTexImage")
            node.image = img
            nt.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
            nt.links.new(node.outputs["Alpha"], bsdf.inputs["Alpha"])
            mat["kind"] = "cutout"
        else:
            colour = files.get("color") or f"{prefix}_color.tga"
            img = texture(fetch(f"{tex_dir}/{colour}"), size, "JPEG")
            node = nt.nodes.new("ShaderNodeTexImage")
            node.image = img
            nt.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
            normal = files.get("normal") or f"{prefix}_normal.tga"
            nimg = texture(fetch(f"{tex_dir}/{normal}"), size, "JPEG", colour=False)
            nnode = nt.nodes.new("ShaderNodeTexImage")
            nnode.image = nimg
            nmap = nt.nodes.new("ShaderNodeNormalMap")
            nt.links.new(nnode.outputs["Color"], nmap.inputs["Color"])
            nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
            mat["kind"] = "skin" if prefix.endswith("_head") else "cloth"
        mesh.data.materials[i] = mat
        bpy.data.materials.remove(old)
        mat.name = prefix


def add_robe(arm: bpy.types.Object, mesh: bpy.types.Object, pid: str, rig: dict = ROBE_RIG) -> bpy.types.Object:
    """The gown, collar band and tabs (see ROBE_BONES above). Works in world
    space, so a Rocketbox mesh in centimetres and a MakeHuman one in metres
    come out alike."""
    import bmesh

    robe = mesh.copy()
    robe.data = mesh.data.copy()
    robe.name = robe.data.name = f"{pid}_robe"
    for c in mesh.users_collection:
        c.objects.link(robe)
    robe.shape_key_clear()
    me = robe.data

    # The body's normal map gives the gown the suit's creases for free. A
    # MakeHuman person has none on the body, so their gown is plain: their
    # clothes' maps belong to other layouts (a shoe's map laid over the
    # sweater's layout made a shiny stripe down the front).
    def normal_of(m) -> bpy.types.Image | None:
        return next((
            n.image for n in (m.node_tree.nodes if m and m.use_nodes else [])
            if n.type == "TEX_IMAGE" and n.image and n.image.colorspace_settings.name == "Non-Color"
        ), None)

    body_mat = next((m for m in me.materials if m and m.name.endswith("_body")), None)
    normal_img = normal_of(body_mat)

    def cloth(name: str, colour: tuple, rough: float, folds: bool) -> bpy.types.Material:
        mat = bpy.data.materials.new(name)
        mat.use_nodes = True
        nt = mat.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        bsdf.inputs["Base Color"].default_value = (*colour, 1)
        bsdf.inputs["Roughness"].default_value = rough
        if folds and normal_img:
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = normal_img
            nmap = nt.nodes.new("ShaderNodeNormalMap")
            nt.links.new(tex.outputs["Color"], nmap.inputs["Color"])
            nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
        mat["kind"] = "robe"
        return mat

    me.materials.clear()
    me.materials.append(cloth("robe_black", ROBE_BLACK, 0.85, True))
    me.materials.append(cloth("robe_white", ROBE_WHITE, 0.6, False))
    me.materials.append(cloth("robe_silk", ROBE_SILK, 0.32, False))

    names = {g.index: g.name for g in robe.vertex_groups}

    def weights(v) -> dict[str, float]:
        return {names[g.group]: g.weight for g in v.groups if g.weight > 0}

    def share(w: dict[str, float], parts: tuple[str, ...]) -> float:
        return sum(x for n, x in w.items() if any(p in n for p in parts)) / (sum(w.values()) or 1)

    # Keep a vertex the gown would cover: mostly on its bones and above the
    # hem. Both materials count: the shirt and tie are part of the head's.
    to_world = robe.matrix_world
    neck = arm.matrix_world @ arm.data.bones[rig["neck_bone"]].head_local
    # A rig that counts the neck as covered (MakeHuman's neck reaches out
    # over the shoulders) stops the gown a little above the neck's base.
    top = neck.z + rig.get("collar_above", 10.0)
    covered = {
        v.index for v in me.vertices
        if share(weights(v), rig["cover"]) > 0.6 and ROBE_HEM < (to_world @ v.co).z < top
    }
    keep_faces = [p.index for p in me.polygons if all(i in covered for i in p.vertices)]
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.faces.ensure_lookup_table()
    keep = set(keep_faces)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.index not in keep], context="FACES")
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    for f in bm.faces:
        f.material_index = 0
    bm.to_mesh(me)
    bm.free()
    me.update()
    # Push out along the normal: further on the sleeves, and more towards the
    # hem. Each leg's inner side is drawn in to the middle so the two legs
    # read as one skirt. The weights came through the cut, so they're read
    # again here.
    hips = arm.matrix_world @ arm.data.bones[rig["pelvis_bone"]].head_local
    inv = to_world.inverted()
    normals = [(to_world.to_3x3() @ v.normal).normalized() for v in me.vertices]
    collar = set()
    for v in me.vertices:
        w = weights(v)
        n = normals[v.index]
        p = to_world @ v.co
        flat_from_neck = Vector((p.x - neck.x, p.y - neck.y)).length
        if share(w, rig["neck"]) > 0.03 and flat_from_neck < rig.get("collar_radius", 10.0) and p.z > neck.z - rig.get("collar_below", 10.0):
            collar.add(v.index)  # the ring round the neck: kept close, white
            p += n * 0.004
        else:
            sleeve = share(w, rig["forearm"]) * (SLEEVE_GAP - ROBE_GAP) + share(w, rig["upperarm"]) * 0.006
            p += n * (ROBE_GAP + sleeve)
            leg = share(w, rig["legs"])
            if leg > 0.5 and p.z < hips.z:
                side = 1 if p.x > hips.x else -1
                drop = (hips.z - p.z) / max(hips.z - ROBE_HEM, 0.1)
                flat = Vector((n.x, n.y, 0))
                if flat.length > 0:
                    p += flat.normalized() * HEM_FLARE * drop
                inward = max(0.0, -n.x * side)
                if inward > 0.2:
                    p.x = hips.x + side * 0.004 + (p.x - hips.x - side * 0.004) * (1 - min(1.0, inward * 1.4))
        v.co = inv @ p
    for poly in me.polygons:
        if all(i in collar for i in poly.vertices):
            poly.material_index = 1
            continue
        c = to_world @ poly.center
        # A coarse body (MakeHuman's clothes) would show the facings as
        # shiny blocks, so its rig turns them off: a plain gown.
        if rig.get("facings", True) and c.y < hips.y and abs(c.x - neck.x) < 0.075 and ROBE_HEM < c.z < neck.z - 0.06 and normals[poly.vertices[0]].y < -0.3:
            poly.material_index = 2  # the facings

    # The tabs: two white bands hanging from the throat, a little apart at
    # the bottom, laid on the gown's front (the avatars face -y).
    front = [to_world @ v.co for v in me.vertices if abs((to_world @ v.co).x - neck.x) < 0.06]

    def front_y(x: float, z: float) -> float:
        near = [q.y for q in front if abs(q.z - z) < 0.03 and abs(q.x - x) < 0.03]
        return (min(near) if near else neck.y - 0.08) - 0.006

    top = neck.z - 0.025
    length = 0.11
    bm = bmesh.new()
    bm.from_mesh(me)
    deform = bm.verts.layers.deform.verify()
    spine2 = robe.vertex_groups[rig["tabs_bone"]].index
    for side in (-1, 1):
        rows = []
        for t in (0.0, 0.2, 0.4, 0.6, 0.8, 1.0):
            z = top - t * length
            inner = 0.002 + t * 0.006
            outer = inner + 0.024 + t * 0.004
            y = front_y(neck.x + side * 0.015, z)
            rows.append([
                bm.verts.new(inv @ Vector((neck.x + side * inner, y, z))),
                bm.verts.new(inv @ Vector((neck.x + side * outer, y, z))),
            ])
        for a, b in zip(rows, rows[1:]):
            quad = [a[0], a[1], b[1], b[0]] if side > 0 else [a[1], a[0], b[0], b[1]]
            f = bm.faces.new(quad)
            f.material_index = 1
        for row in rows:
            for v in row:
                v[deform][spine2] = 1.0
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    me.update()
    kit.log(f"{pid}: robe {len(me.vertices)} vertices")
    return robe


def trim_shape_keys(mesh: bpy.types.Object, keep: list[str] = KEEP) -> list[str]:
    keys = mesh.data.shape_keys.key_blocks
    missing = [k for k in keep if k not in keys]
    if missing:
        raise SystemExit(f"avatar lacks face shapes: {missing}")
    for kb in list(keys):
        if kb.name != keys[0].name and kb.name not in keep:
            mesh.shape_key_remove(kb)
    return [kb.name for kb in mesh.data.shape_keys.key_blocks][1:]


def add_clips(arm: bpy.types.Object, sex: str, clips: list[tuple] = CLIPS) -> None:
    """Import each clip on its own and retarget it onto our avatar, then
    stack the clips as NLA strips so the glTF exporter writes one animation
    per clip.

    The clip files store each bone's motion relative to *their own* rest
    pose, which isn't the avatar's (the avatar rests in an A-pose), so the
    keys can't just be copied. For every bone we rebuild its pose relative
    to its parent in the clip's skeleton and express that against the
    avatar's rest instead. The skeletons are the same Biped, so bone frames
    line up; only rotations move over (plus the pelvis position)."""
    ad = arm.animation_data or arm.animation_data_create()
    for name, file, first, last in clips:
        file = file.format(s=sex)
        before = set(bpy.data.objects)
        actions_before = set(bpy.data.actions)
        import_fbx(fetch(f"Assets/Animations/all_animations_max_motextr_static/{file}.max.fbx"))
        new_objects = [o for o in bpy.data.objects if o not in before]
        source = next(o for o in new_objects if o.type == "ARMATURE")
        clip_action = next(a for a in bpy.data.actions if a not in actions_before)
        # some takes are shorter than the range asked for
        last = min(last, int(clip_action.frame_range[1]))
        action = retarget(source, clip_action, arm, name, first, last)
        for o in new_objects:
            bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.actions.remove(clip_action)
        track = ad.nla_tracks.new()
        track.name = name
        strip = track.strips.new(name, int(first), action)
        if hasattr(strip, "action_slot") and action.slots:
            strip.action_slot = action.slots[0]
        track.mute = True
    ad.action = None


def _parent_relative(bone: bpy.types.Bone) -> Matrix:
    """A bone's rest transform relative to its parent's rest."""
    if bone.parent:
        return bone.parent.matrix_local.inverted() @ bone.matrix_local
    return bone.matrix_local.copy()


def retarget(source: bpy.types.Object, clip: bpy.types.Action, target: bpy.types.Object, name: str, first: int, last: int) -> bpy.types.Action:
    curves: dict[tuple[str, str], list] = {}
    for fc in _fcurves(clip):
        if not fc.data_path.startswith('pose.bones["'):
            continue
        bone = fc.data_path.split('"')[1]
        prop = fc.data_path.rsplit(".", 1)[1]
        curves.setdefault((bone, prop), [None] * 4)[fc.array_index] = fc
    root = "Bip01 Pelvis"
    frames = list(range(first, last + 1))
    action = bpy.data.actions.new(name)
    action.use_fake_user = True
    ad = target.animation_data or target.animation_data_create()
    ad.action = action  # gives the action a slot for this armature
    for bone in target.data.bones:
        src = source.data.bones.get(bone.name)
        rot_fc = curves.get((bone.name, "rotation_quaternion"))
        if src is None or rot_fc is None or None in rot_fc:
            continue
        loc_fc = curves.get((bone.name, "location"))
        rest_src = _parent_relative(src)
        rest_dst_inv = _parent_relative(bone).inverted()
        quats, locs = [], []
        for f in frames:
            q = Quaternion([c.evaluate(f) for c in rot_fc])
            basis = q.to_matrix().to_4x4()
            if bone.name == root and loc_fc and None not in loc_fc:
                basis.translation = Vector([c.evaluate(f) for c in loc_fc])
            m = rest_dst_inv @ rest_src @ basis
            quats.append(m.to_quaternion())
            locs.append(m.translation.copy())
        # keep each quaternion on the same side as the last, so the game's
        # interpolation never takes the long way round
        for i in range(1, len(quats)):
            if quats[i].dot(quats[i - 1]) < 0:
                quats[i].negate()
        path = f'pose.bones["{bone.name}"]'
        _write(action, target, f"{path}.rotation_quaternion", frames, [[q[i] for q in quats] for i in range(4)], bone.name)
        if bone.name == root:
            _write(action, target, f"{path}.location", frames, [[v[i] for v in locs] for i in range(3)], bone.name)
    ad.action = None
    return action


def _write(action: bpy.types.Action, target: bpy.types.Object, path: str, frames: list[int], channels: list[list[float]], group: str) -> None:
    for index, values in enumerate(channels):
        fc = action.fcurve_ensure_for_datablock(target, path, index=index, group_name=group)
        fc.keyframe_points.add(len(frames))
        co = [x for pair in zip(frames, values) for x in pair]
        fc.keyframe_points.foreach_set("co", co)
        fc.update()


def _fcurves(action: bpy.types.Action):
    if hasattr(action, "layers") and action.layers:
        for layer in action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    yield from bag.fcurves
    else:
        yield from action.fcurves


def main() -> None:
    args = parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    # MakeHuman people are built by makehuman.py
    people = {p["id"]: p for p in cast() if "makehuman" not in p}
    if args.all or args.jurors:
        for p in people.values():
            if args.jurors and "juror" not in p:
                continue
            build_person(p["id"], p["avatar"], p["sex"], args.tex, bool(p.get("background")), bool(p.get("robe")), p.get("pool"))
        return
    entry = people.get(args.id, {})
    avatar = args.avatar or entry.get("avatar")
    sex = args.sex or entry.get("sex")
    if not avatar or not sex:
        raise SystemExit(f"{args.id} isn't in cast.json: pass --avatar and --sex")
    build_person(args.id, avatar, sex, args.tex, bool(entry.get("background")), bool(entry.get("robe")), entry.get("pool"))


def build_person(
    pid: str, avatar_path: str, sex: str, tex: int, background: bool = False, robe: bool = False, pool: dict | None = None
) -> None:
    kit.reset()
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)
    group, avatar = avatar_path.split("/")
    base = f"Assets/Avatars/{group}/{avatar}"
    import_fbx(fetch(f"{base}/Export/{avatar}_facial.fbx"))
    # The import also brings the original take; it isn't used.
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)
    arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    mesh = next(o for o in bpy.data.objects if o.type == "MESH")
    arm.name = pid
    mesh.name = f"{pid}_body"
    mesh.data.name = f"{pid}_body"
    for o in bpy.data.objects:
        if o.animation_data:
            o.animation_data.action = None

    clips = [c for c in CLIPS if c[0] in BACKGROUND_CLIPS] if background else CLIPS
    rebuild_materials(mesh, f"{base}/Textures", min(tex, BACKGROUND_TEX) if background else tex)
    # A pool body plays many witnesses, each in their own clothes and hair
    # colour: write the mask that says where those are (looks.py).
    looks = make_looks(mesh, OUT / f"{pid}_looks.png", hair_too=not pool.get("hat")) if pool else None
    morphs = trim_shape_keys(mesh, BACKGROUND_KEEP if background else KEEP)
    if robe:
        add_robe(arm, mesh, pid)
    add_clips(arm, sex, clips)
    kit.log(f"{pid}: {len(mesh.data.vertices)} vertices, {len(morphs)} face shapes, clips {[c[0] for c in clips]}")

    for o in bpy.context.scene.objects:
        o.select_set(o in (arm, mesh) or o.name == f"{pid}_robe")
    bpy.context.scene.render.fps = 30
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / f"{pid}.glb"),
        export_format="GLB",
        use_selection=True,
        export_extras=True,
        # WebP (EXT_texture_webp) keeps the hair cards' transparency at a
        # fraction of PNG's size; three.js reads it on every current browser.
        export_image_format="WEBP",
        export_image_quality=80,
        export_texcoords=True,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_skins=True,
        export_morph=True,
        export_morph_normal=False,
        export_morph_tangent=False,
        export_animations=True,
        export_animation_mode="NLA_TRACKS",
        export_optimize_animation_size=True,
        export_force_sampling=True,
        export_frame_step=2,  # 15 samples a second; the game interpolates
        export_cameras=False,
        export_lights=False,
        export_yup=True,
    )
    manifest = {
        "version": 1,
        "id": pid,
        "source": f"Microsoft Rocketbox {avatar} (MIT)",
        "glb": f"{pid}.glb",
        "morphs": morphs,
        "clips": [c[0] for c in clips],
        **({"robe": f"{pid}_robe"} if robe else {}),
        **({"looks": looks} if looks else {}),
        **({"background": True} if background else {}),
        "bones": {"head": "Bip01 Head", "neck": "Bip01 Neck", "leftEye": "Bip01 LEye", "rightEye": "Bip01 REye"},
    }
    (OUT / f"{pid}.json").write_text(json.dumps(manifest, indent=2) + "\n")
    kit.log("done")


if __name__ == "__main__":
    main()
