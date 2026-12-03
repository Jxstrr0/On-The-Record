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
    p.add_argument("--id", default="haddad", help="a cast.json id (or a new id with --avatar)")
    p.add_argument("--avatar", help="group/name, e.g. Professions/Business_Male_01 (default: from cast.json)")
    p.add_argument("--sex", choices=["f", "m"], help="clip set (default: from cast.json)")
    p.add_argument("--tex", type=int, default=1024, help="texture size")
    return p.parse_args(argv)


def cast() -> list[dict]:
    return json.loads(CAST.read_text())["people"]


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


def rebuild_materials(mesh: bpy.types.Object, tex_dir: str, size: int) -> None:
    """Replace the imported materials (their texture paths point at the
    original artist's D: drive) with clean ones the glTF exporter understands."""
    for i, old in enumerate(mesh.data.materials):
        prefix = old.name  # e.g. f014_body, f014_head, f014_opacity
        mat = bpy.data.materials.new(prefix)
        mat.use_nodes = True
        nt = mat.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        bsdf.inputs["Roughness"].default_value = 0.6
        if prefix.endswith("_opacity"):
            # eyelashes, brows and hair cards: colour and coverage in one PNG
            img = texture(fetch(f"{tex_dir}/{prefix}_color.tga"), size, "PNG")
            node = nt.nodes.new("ShaderNodeTexImage")
            node.image = img
            nt.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
            nt.links.new(node.outputs["Alpha"], bsdf.inputs["Alpha"])
            mat["kind"] = "cutout"
        else:
            img = texture(fetch(f"{tex_dir}/{prefix}_color.tga"), size, "JPEG")
            node = nt.nodes.new("ShaderNodeTexImage")
            node.image = img
            nt.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
            nimg = texture(fetch(f"{tex_dir}/{prefix}_normal.tga"), size, "JPEG", colour=False)
            nnode = nt.nodes.new("ShaderNodeTexImage")
            nnode.image = nimg
            nmap = nt.nodes.new("ShaderNodeNormalMap")
            nt.links.new(nnode.outputs["Color"], nmap.inputs["Color"])
            nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
            mat["kind"] = "skin" if prefix.endswith("_head") else "cloth"
        mesh.data.materials[i] = mat
        bpy.data.materials.remove(old)
        mat.name = prefix


def trim_shape_keys(mesh: bpy.types.Object) -> list[str]:
    keys = mesh.data.shape_keys.key_blocks
    missing = [k for k in KEEP if k not in keys]
    if missing:
        raise SystemExit(f"avatar lacks face shapes: {missing}")
    for kb in list(keys):
        if kb.name != keys[0].name and kb.name not in KEEP:
            mesh.shape_key_remove(kb)
    return [kb.name for kb in mesh.data.shape_keys.key_blocks][1:]


def add_clips(arm: bpy.types.Object, sex: str) -> None:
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
    for name, file, first, last in CLIPS:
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
    people = {p["id"]: p for p in cast()}
    if args.all:
        for p in people.values():
            build_person(p["id"], p["avatar"], p["sex"], args.tex)
        return
    entry = people.get(args.id, {})
    avatar = args.avatar or entry.get("avatar")
    sex = args.sex or entry.get("sex")
    if not avatar or not sex:
        raise SystemExit(f"{args.id} isn't in cast.json: pass --avatar and --sex")
    build_person(args.id, avatar, sex, args.tex)


def build_person(pid: str, avatar_path: str, sex: str, tex: int) -> None:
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

    rebuild_materials(mesh, f"{base}/Textures", tex)
    morphs = trim_shape_keys(mesh)
    add_clips(arm, sex)
    kit.log(f"{pid}: {len(mesh.data.vertices)} vertices, {len(morphs)} face shapes, clips {[c[0] for c in CLIPS]}")

    for o in bpy.context.scene.objects:
        o.select_set(o in (arm, mesh))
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
        "clips": [c[0] for c in CLIPS],
        "bones": {"head": "Bip01 Head", "neck": "Bip01 Neck", "leftEye": "Bip01 LEye", "rightEye": "Bip01 REye"},
    }
    (OUT / f"{pid}.json").write_text(json.dumps(manifest, indent=2) + "\n")
    kit.log("done")


if __name__ == "__main__":
    main()
