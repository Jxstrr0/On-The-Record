"""Build one talking character from MakeHuman (CC0, see CREDITS.md): a face
of their own instead of one of the Rocketbox library's faces.

    python3 art/people/makehuman.py --id mh_test     one person from cast.json
    python3 art/people/makehuman.py --all            everyone with "makehuman" in cast.json

Needs the MPFB add-on for Blender (MakeHuman's own, GPL, used as a tool and
not shipped) and its system assets pack, both CC0 data: see art/README.md.

A cast.json entry says who the person is:

    "makehuman": {
      "gender": 1, "age": 0.55,                 0 female to 1 male; 0.5 is 25, 1 is 90
      "race": {"african": 0.1, "asian": 0.1, "caucasian": 0.8},
      "weight": 0.5, "muscle": 0.5, "height": 0.5,
      "face": 0.6,                              how far the seeded face wanders from average
      "build": "big", "buildAmount": 1.0,       optional: a fuller build (BUILDS), scaled
      "shape": {"torso/measure-waist-circ-incr": 0.6},   optional: single targets/ by weight
      "beard": "beard", "beardColour": "#6b4a30",  optional: facial hair (mh-assets.json, part "beard")
      "clothesTint": {"suit_f2": "#2b3445"},    optional: a garment's main colour changed
      "skin": "middleage_caucasian_male",       skins/<name>
      "skinColour": "#a57858",                  optional: the skin moved to this tone
      "eyes": "brown",                          eyes/materials/<name>
      "hair": "short02", "hairColour": "#3b2a20",
      "eyebrows": "eyebrow001", "eyelashes": "eyelashes01",
      "clothes": ["male_elegantsuit01", "shoes02"]
    }

The steps: shape the body and face (MakeHuman's sliders; the face's small
features are drawn from a seed so every person is different), give it the
game-engine skeleton plus two eye bones, dress it, add the 15 visemes and the
ARKit face shapes the game drives (named as on the Rocketbox people, so
game/render/person.ts treats both alike), fit the brows, lashes and hair to
every face shape, cut away the body under the clothes, join it all into one
mesh, move the Rocketbox motion-capture clips over to the new skeleton, and
write the same two files build.py does:

    art/out/tmp/raw/people/<id>.glb
    art/out/tmp/raw/people/<id>.json

then `node tools/pack.mjs` compresses it into public/proof/people/.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import random
import sys
from pathlib import Path

import bpy  # first: it puts Blender's own modules (addon_utils, bmesh) on the path
import addon_utils  # noqa: E402
import bmesh  # noqa: E402
import numpy as np
from mathutils import Matrix, Quaternion, Vector
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "lib"))
import kit  # noqa: E402

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build  # noqa: E402  (fetch, import_fbx, CLIPS, KEEP, cast)

MPFB = "bl_ext.user_default.mpfb"
addon_utils.enable(MPFB, default_set=True)
from bl_ext.user_default.mpfb.entities.clothes.mhclo import Mhclo  # noqa: E402
from bl_ext.user_default.mpfb.services.clothesservice import ClothesService  # noqa: E402
from bl_ext.user_default.mpfb.services.faceservice import FaceService  # noqa: E402
from bl_ext.user_default.mpfb.services.humanservice import HumanService  # noqa: E402
from bl_ext.user_default.mpfb.services.locationservice import LocationService  # noqa: E402
from bl_ext.user_default.mpfb.services.targetservice import TargetService  # noqa: E402

OUT = build.OUT
DEBUG_BLEND = ""  # --blend <file> saves the finished scene for a look in Blender
TEX = kit.CACHE / "makehuman"


COMMUNITY = json.loads((Path(__file__).resolve().parent / "mh-assets.json").read_text())["assets"]


def community(name: str) -> Path:
    """A clothes item from the MakeHuman community repository (mh-assets.json),
    downloaded once into the cache. Returns its .mhclo."""
    import urllib.parse
    import urllib.request

    folder = kit.CACHE / "makehuman-community" / name
    folder.mkdir(parents=True, exist_ok=True)
    for url in COMMUNITY[name]["files"]:
        local = folder / url.rsplit("/", 1)[1]
        if not local.exists():
            kit.log(f"downloading {name}: {local.name}")
            with urllib.request.urlopen(urllib.parse.quote(url, safe=":/"), timeout=120) as r:
                tmp = local.with_name(f"{local.name}.{os.getpid()}.part")
                tmp.write_bytes(r.read())
                os.replace(tmp, local)
    # a material that names a file differently from the upload ("alias")
    for alias, real in COMMUNITY[name].get("alias", {}).items():
        if not (folder / alias).exists():
            (folder / alias).write_bytes((folder / real).read_bytes())
    return next(folder.glob("*.mhclo"))


def data(sub: str) -> Path:
    """A file in MPFB's assets (the system assets pack lands in user data),
    or "community:<name>/..." for a community item."""
    if sub.startswith("community:"):
        name, _, rest = sub[len("community:"):].partition("/")
        mhclo = community(name)
        return mhclo.parent / rest if rest else mhclo
    for root in (LocationService.get_user_data(), LocationService.get_mpfb_data()):
        p = Path(root) / sub
        if p.exists():
            return p
    raise SystemExit(f"MakeHuman asset missing: {sub} (is the system assets pack installed?)")


# The game's names for MakeHuman's face shapes: the Oculus visemes as Meta
# names them, and ARKit's in camelCase.
def mh_shape_name(game_name: str) -> str:
    if game_name.startswith("AA_VI_"):
        v = game_name.split("_", 3)[3]
        return "viseme_" + {"Sil": "sil", "KK": "kk"}.get(v, v)
    tail = game_name.split("_", 2)[2]
    return tail[0].lower() + tail[1:]


# The small features of a face. Each person gets a seeded nudge on every one
# of these (both sides alike where the slider has a left and right).
FACE_GROUPS = ("nose", "mouth", "eyes", "chin", "cheek", "forehead", "head", "ears", "eyebrows", "neck")
# Sliders that make a caricature at full strength: kept to a quarter.
FACE_GENTLE = ("head-age", "head-angle", "mouth-angles", "eyes-bag", "ears-lobe", "head-fat")


def face_targets(seed: str, strength: float) -> list[tuple[str, float]]:
    """[(target file under targets/, weight)] for this person's face."""
    rng = random.Random(int(hashlib.sha256(seed.encode()).hexdigest()[:12], 16))
    table = json.loads(data("targets/target.json").read_text())
    picks: list[tuple[str, float]] = []
    for group in FACE_GROUPS:
        for cat in table[group]["categories"]:
            amount = rng.gauss(0, 0.35) * strength
            if any(cat["name"].startswith(g) for g in FACE_GENTLE):
                amount *= 0.25
            amount = max(-1.0, min(1.0, amount))
            if "opposites" not in cat:
                # one-way sliders (the head shapes): only ever a little
                if amount > 0:
                    picks.append((f"{group}/{cat['targets'][0]}.target.gz", round(amount * 0.5, 3)))
                continue
            side = "positive" if amount > 0 else "negative"
            names = [cat["opposites"].get(f"{side}-unsided")] if not cat["has_left_and_right"] else [
                cat["opposites"].get(f"{side}-left"), cat["opposites"].get(f"{side}-right")]
            # a touch of asymmetry, as real faces have
            for i, n in enumerate(names):
                if n:
                    w = abs(amount) * (1 + (rng.random() - 0.5) * 0.15 if i else 1)
                    picks.append((f"{group}/{n}.target.gz", round(min(1.0, w), 3)))
    return picks


# A pool body's identity shapes: a few face shapes that change who the face
# is, not what it's doing. The game mixes them per character (seeded by the
# character's id, game/render/person.ts `identityWeights`), so the people who
# share a pool body each get a face of their own. Each shape is a few of
# MakeHuman's sliders together, at these weights at full strength; the game
# also runs them backwards (a weight below 0 gives the opposite face), as far
# as each shape's range: a narrow jaw and a weak chin turn odd quickly, so
# those go only halfway that way, and thinner lips part the mouth, so they go
# less than half.
# Nothing here moves the eyes themselves (the eyeballs aren't refitted); the
# one head shape (squarer, or run backwards, rounder) moves the hair a little,
# and the hair is refitted to it like every face shape.
IDENTITY = (
    ("ID_01_NoseSize", (-1.0, 1.0), (("nose", "nose-scale-horiz", 0.9), ("nose", "nose-scale-vert", 0.6), ("nose", "nose-volume", 0.7), ("nose", "nose-nostrils-width", 0.6))),
    ("ID_02_NoseProfile", (-1.0, 1.0), (("nose", "nose-hump", 1.0), ("nose", "nose-scale-depth", 0.6), ("nose", "nose-point-width", 0.45))),
    ("ID_03_Lips", (-0.4, 1.0), (("mouth", "mouth-upperlip-volume", 1.0), ("mouth", "mouth-lowerlip-volume", 1.0), ("mouth", "mouth-scale-horiz", 0.45))),
    ("ID_04_Jaw", (-0.5, 1.0), (("chin", "chin-width", 1.0), ("chin", "chin-bones", 1.0))),
    ("ID_05_Chin", (-0.5, 1.0), (("chin", "chin-prominent", 0.85), ("chin", "chin-height", 0.4))),
    ("ID_06_Cheeks", (-1.0, 1.0), (("cheek", "cheek-bones", 1.0), ("cheek", "cheek-volume", 0.4))),
    ("ID_07_Brows", (-1.0, 1.0), (("eyebrows", "eyebrows-angle", 0.9), ("eyebrows", "eyebrows-trans-down-up", 0.6))),
    ("ID_08_Midface", (-1.0, 1.0), (("nose", "nose-trans-down-up", 0.6), ("mouth", "mouth-trans-down-up", 0.6))),
    ("ID_09_FaceShape", (-1.0, 1.0), (("head", "head-square", 0.45),)),
)


def identity_targets(parts: tuple) -> list[tuple[str, float]]:
    """[(target file under targets/, weight)] for one identity shape: each
    slider's positive end (both sides for a left-and-right slider)."""
    table = json.loads(data("targets/target.json").read_text())
    out: list[tuple[str, float]] = []
    for group, prefix, weight in parts:
        cat = next(c for c in table[group]["categories"] if c["name"].startswith(prefix))
        if "opposites" not in cat:  # a one-way slider (the head shapes)
            names = [cat["targets"][0]]
        elif cat["has_left_and_right"]:
            names = [cat["opposites"]["positive-left"], cat["opposites"]["positive-right"]]
        else:
            names = [cat["opposites"]["positive-unsided"]]
        out += [(f"{group}/{n}.target.gz", weight) for n in names]
    return out


def add_identity_shapes(human: bpy.types.Object) -> list[str]:
    """Add the IDENTITY shapes to the body as shape keys (after the face
    shapes, all at 0). Returns their names."""
    keys = human.data.shape_keys.key_blocks
    for kb in list(keys)[1:]:
        kb.value = 0.0
    names = []
    for name, _range, parts in IDENTITY:
        loaded = []
        for path, weight in identity_targets(parts):
            kb = TargetService.load_target(human, str(data("targets/" + path)), weight=weight, name=f"_part_{len(loaded)}")
            loaded.append(kb.name)
        human.shape_key_add(name=name, from_mix=True)
        for n in loaded:
            human.shape_key_remove(keys[n])
        keys[name].value = 0.0
        names.append(name)
    return names


# The gown (build.add_robe) on the game-engine skeleton: the same parts as
# Rocketbox's under MakeHuman's bone names.
ROBE_RIG = {
    "cover": ("pelvis", "spine", "clavicle", "upperarm", "lowerarm", "thigh", "calf", "neck"),
    # the white band: only the ring round the neck itself, not the
    # shoulders the neck bone also moves
    "collar_above": 0.045,
    "collar_radius": 0.075,
    "collar_below": 0.02,
    "neck": ("neck",),
    "forearm": ("lowerarm",),
    "upperarm": ("upperarm",),
    "legs": ("thigh", "calf"),
    "neck_bone": "neck_01",
    "pelvis_bone": "pelvis",
    "tabs_bone": "spine_03",
    "facings": False,
}


def _both(path: str, weight: float) -> dict[str, float]:
    """A target with a left and a right, both alike."""
    folder, name = path.split("/")
    return {f"{folder}/l-{name}": weight, f"{folder}/r-{name}": weight}


# Builds the macro sliders can't reach (a cast.json "build", scaled by
# "buildAmount"): big = broad and heavy-set all over, from the neck to the
# calves; curvy = full hips, thighs and arms with a softer waist.
BUILDS: dict[str, dict[str, float]] = {
    "big": {
        "torso/measure-waist-circ-incr": 0.9, "stomach/stomach-pregnant-incr": 0.35,
        "torso/torso-scale-horiz-incr": 0.45, "torso/torso-scale-depth-incr": 0.4,
        "torso/measure-shoulder-dist-incr": 0.4, "hip/hip-scale-horiz-incr": 0.35, "hip/hip-scale-depth-incr": 0.3,
        **_both("arms/upperarm-fat-incr", 0.7), **_both("arms/lowerarm-fat-incr", 0.4),
        **_both("legs/upperleg-fat-incr", 0.6), **_both("legs/lowerleg-fat-incr", 0.3), "legs/measure-thigh-circ-incr": 0.4,
        "neck/measure-neck-circ-incr": 0.7, "head/head-fat-incr": 0.5, **_both("cheek/cheek-volume-incr", 0.4),
    },
    "curvy": {
        "torso/measure-hips-circ-incr": 0.8, "hip/hip-scale-horiz-incr": 0.5, "torso/measure-waist-circ-incr": 0.45,
        "stomach/stomach-pregnant-incr": 0.15, **_both("legs/upperleg-fat-incr", 0.6), "legs/measure-thigh-circ-incr": 0.5,
        **_both("arms/upperarm-fat-incr", 0.5), "neck/measure-neck-circ-incr": 0.3,
        "head/head-fat-incr": 0.3, **_both("cheek/cheek-volume-incr", 0.3),
    },
}


def build_person(pid: str, spec: dict, sex: str, tex: int, robe: bool = False, pool: dict | None = None,
                 background: bool = False, player: bool = False) -> None:
    """background: a juror (build.py's background people): smaller textures,
    blinks and a few reaction shapes, the seated clip only. The face is drawn
    from `pid`, so a juror copied from a pool body has a face of its own."""
    kit.reset()
    if background:
        tex = min(tex, build.BACKGROUND_TEX)
    clips = [c for c in build.CLIPS if c[0] in build.BACKGROUND_CLIPS] if background else build.CLIPS
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)
    human = make_body(pid, spec)
    rig = human.parent
    proxies = dress(human, spec)
    morphs = add_face_shapes(human, proxies, build.BACKGROUND_KEEP if background else build.KEEP, identity=bool(pool) and not background)
    for role, o in proxies.items():
        if role.startswith("clothes:") and COMMUNITY.get(role[8:], {}).get("part") in ("top", "bottom", "suit", "coat"):
            tuck(o, human, gap=0.004, below=True)
    masks = materials(human, proxies, spec, tex, player)
    looks = pool_looks(spec, proxies) if pool else player_looks(pid, human, spec, proxies, masks) if player else None
    cut_hidden(human)
    mesh = join(human, proxies, pid)
    rig.name = pid
    gown = build.add_robe(rig, mesh, pid, ROBE_RIG) if robe else None
    add_clips(rig, sex, clips)
    if DEBUG_BLEND:
        bpy.ops.wm.save_as_mainfile(filepath=DEBUG_BLEND)
    kit.log(f"{pid}: {len(mesh.data.vertices)} vertices, {len(morphs)} face shapes, clips {[c[0] for c in clips]}")
    export(pid, rig, mesh, morphs, spec, gown, looks, clips, background)


def make_body(pid: str, spec: dict) -> bpy.types.Object:
    macro = TargetService.get_default_macro_info_dict()
    for k in ("gender", "age", "weight", "muscle", "height", "proportions"):
        if k in spec:
            macro[k] = float(spec[k])
    if "race" in spec:
        macro["race"] = dict(spec["race"])
    human = HumanService.create_human(macro_detail_dict=macro, scale=0.1)
    for path, weight in face_targets(pid, float(spec.get("face", 0.6))):
        TargetService.load_target(human, str(data("targets/" + path)), weight=weight)
    # "build": more of a build than the macro sliders give (MakeHuman's own
    # weight slider barely fills a waist), and "shape" for single targets
    amount = float(spec.get("buildAmount", 1.0))
    shape = {k: v * amount for k, v in BUILDS.get(spec.get("build", ""), {}).items()}
    shape.update(spec.get("shape", {}))
    for path, weight in shape.items():
        TargetService.load_target(human, str(data(f"targets/{path}.target.gz")), weight=float(weight))
    # Fold every slider into the mesh: the face shapes added later are
    # offsets from this final shape.
    TargetService.bake_targets(human)
    HumanService.add_builtin_rig(human, "game_engine")
    return human


def dress(human: bpy.types.Object, spec: dict) -> dict[str, bpy.types.Object]:
    """Eyes, brows, lashes, hair and clothes, each fitted and weighted to the
    body by MPFB. Returns {role: object}."""
    out: dict[str, bpy.types.Object] = {}
    items = [
        ("eyes", "eyes/high-poly/high-poly.mhclo", "Eyes"),
        ("eyebrows", f"eyebrows/{spec.get('eyebrows', 'eyebrow001')}/{spec.get('eyebrows', 'eyebrow001')}.mhclo", "Eyebrows"),
        ("eyelashes", f"eyelashes/{spec.get('eyelashes', 'eyelashes01')}/{spec.get('eyelashes', 'eyelashes01')}.mhclo", "Eyelashes"),
        ("teeth", "teeth/teeth_base/teeth_base.mhclo", "Teeth"),
        ("tongue", "tongue/tongue01/tongue01.mhclo", "Tongue"),
    ]
    if spec.get("hair"):
        h = spec["hair"]
        items.append(("hair", f"community:{h}" if h in COMMUNITY else f"hair/{h}/{h}.mhclo", "Hair"))
    if spec.get("beard"):
        # facial hair is a community "clothes" item that follows the face
        items.append(("beard", f"community:{spec['beard']}", "Clothes"))
    for c in spec.get("clothes", []):
        path = f"community:{c}" if c in COMMUNITY else f"clothes/{c}/{c}.mhclo"
        items.append((f"clothes:{c}", path, "Clothes"))
    for role, path, kind in items:
        before = set(bpy.data.objects)
        HumanService.add_mhclo_asset(str(data(path)), human, asset_type=kind, subdiv_levels=0, material_type="MAKESKIN")
        new = [o for o in bpy.data.objects if o not in before and o.type == "MESH"]
        out[role] = new[0]
        out[role]["mh_asset"] = path
    tops = [o for r, o in out.items() if r.startswith("clothes:") and COMMUNITY.get(r[8:], {}).get("part") == "top"]
    bottoms = [o for r, o in out.items() if r.startswith("clothes:") and COMMUNITY.get(r[8:], {}).get("part") == "bottom"]
    for top in tops:
        for bottom in bottoms:
            tuck(top, bottom)
    # a coat (a lab coat, overalls) goes over everything else
    coats = [o for r, o in out.items() if r.startswith("clothes:") and COMMUNITY.get(r[8:], {}).get("part") == "coat"]
    for coat in coats:
        for under in tops + bottoms:
            tuck_under_coat(coat, under)
    # (the skin is tucked under every garment later, once it has its face
    # shapes: see add_face_shapes)
    eye_bones(human.parent, out["eyes"])
    drop_cornea(out["eyes"], data(f"eyes/materials/{spec.get('eyes', 'brown')}_eye.png"))
    return out


def drop_cornea(eyes: bpy.types.Object, texture: Path) -> None:
    """MakeHuman's eyes carry a clear cornea over the eyeball, drawn from the
    see-through part of the eye texture. The game draws eyes opaque, so the
    cornea would hide the iris: remove the faces that sample clear texels."""
    alpha = np.asarray(Image.open(texture).convert("RGBA"))[..., 3]
    h, w = alpha.shape
    me = eyes.data
    uv = me.uv_layers.active.data
    clear = []
    for poly in me.polygons:
        u = sum(uv[i].uv.x for i in poly.loop_indices) / poly.loop_total
        v = sum(uv[i].uv.y for i in poly.loop_indices) / poly.loop_total
        x, y = min(w - 1, max(0, int(u * w))), min(h - 1, max(0, int((1 - v) * h)))
        if alpha[y, x] < 128:
            clear.append(poly.index)
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.faces[i] for i in clear], context="FACES")
    bm.to_mesh(me)
    bm.free()
    kit.log(f"eyes: {len(clear)} cornea faces removed")


def tuck(top: bpy.types.Object, under: bpy.types.Object, gap: float = 0.008, below: bool = False) -> None:
    """Keep what's under a garment under it. MakeHuman fits each garment to
    the body on its own, so a trouser waistband can stand out through a
    sweater's hem, or the skin through a close-fitting top. Any vertex of
    `under` with the garment's surface just inside it, or closer outside it
    than `gap`, is pulled in to `gap` beneath that surface. Shape keys (the
    body's face shapes) move with it. below=True also works under the
    garment's lowest edge (for skin; trousers stop at the hem)."""
    from mathutils.bvhtree import BVHTree

    tw = [top.matrix_world @ v.co for v in top.data.vertices]
    tree = BVHTree.FromPolygons(tw, [tuple(p.vertices) for p in top.data.polygons])
    hem = min(p.z for p in tw)
    centre = sum(tw, Vector()) / len(tw)
    inv = under.matrix_world.inverted()
    nm = under.matrix_world.to_3x3().inverted().transposed()
    keys = under.data.shape_keys.key_blocks if under.data.shape_keys else []
    moved = 0
    for v in under.data.vertices:
        p = under.matrix_world @ v.co
        if not below and p.z < hem - 0.01:
            continue
        n = (nm @ v.normal).normalized()
        if not below:
            # a waistband's inside faces point in: aim them out from the
            # body's middle like the rest
            out = Vector((p.x - centre.x, p.y - centre.y, 0))
            if n.dot(out) < 0:
                n = -n
        hit = tree.ray_cast(p + n * 0.001, -n, 0.05)
        if hit[0] is None:
            hit = tree.ray_cast(p, n, gap)
        if hit[0] is None:
            continue
        shift = inv.to_3x3() @ ((hit[0] - n * gap) - p)
        v.co += shift
        for kb in keys:
            kb.data[v.index].co += shift
        moved += 1
    kit.log(f"{under.name}: {moved} vertices tucked under {top.name}")


def tuck_under_coat(coat: bpy.types.Object, under: bpy.types.Object, gap: float = 0.008, reach: float = 0.06) -> None:
    """Keep a top's sleeves and collar inside a coat. tuck() follows the
    garment underneath's own normals, which a loose sleeve's folds turn every
    way; here each vertex goes by the coat instead: the nearest point of the
    coat and that face's outward normal. A vertex outside the coat, or less
    than `gap` inside it, is pulled in to `gap` beneath it."""
    from mathutils.bvhtree import BVHTree

    cw = [coat.matrix_world @ v.co for v in coat.data.vertices]
    tree = BVHTree.FromPolygons(cw, [tuple(p.vertices) for p in coat.data.polygons])
    inv = under.matrix_world.inverted()
    moved = 0
    for v in under.data.vertices:
        p = under.matrix_world @ v.co
        hit, normal, _, dist = tree.find_nearest(p, reach)
        if hit is None:
            continue
        if (p - hit).dot(normal) > -gap:
            v.co += inv.to_3x3() @ ((hit - normal * gap) - p)
            moved += 1
    kit.log(f"{under.name}: {moved} vertices kept inside {coat.name}")


def eye_bones(rig: bpy.types.Object, eyes: bpy.types.Object) -> None:
    """Two bones at the eyeballs' centres, children of the head, pointing
    forward (-Y in Blender, the way MakeHuman faces); each eyeball's
    vertices move only with its own bone."""
    world = [eyes.matrix_world @ v.co for v in eyes.data.vertices]
    left = [i for i, p in enumerate(world) if p.x > 0]  # the character's left is +X
    right = [i for i, p in enumerate(world) if p.x <= 0]
    centres = {}
    for side, ids in (("l", left), ("r", right)):
        pts = [world[i] for i in ids]
        centres[side] = sum(pts, Vector()) / len(pts)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode="EDIT")
    inv = rig.matrix_world.inverted()
    for side, c in centres.items():
        b = rig.data.edit_bones.new(f"eye_{side}")
        b.head = inv @ c
        b.tail = inv @ (c + Vector((0, -0.03, 0)))
        b.parent = rig.data.edit_bones["head"]
    bpy.ops.object.mode_set(mode="OBJECT")
    for g in list(eyes.vertex_groups):
        eyes.vertex_groups.remove(g)
    for side, ids in (("l", left), ("r", right)):
        g = eyes.vertex_groups.new(name=f"eye_{side}")
        g.add(ids, 1.0, "REPLACE")


def add_face_shapes(human: bpy.types.Object, proxies: dict[str, bpy.types.Object], keep: list[str],
                    identity: bool = False) -> list[str]:
    """Load MakeHuman's visemes and ARKit face units, keep the ones the game
    drives under the game's names, and give the brows, lashes and hair the
    same shapes by refitting them to the face in each one. identity: a pool
    body, which also gets the IDENTITY shapes."""
    FaceService.load_targets(human, load_microsoft_visemes=False, load_meta_visemes=True, load_arkit_faceunits=True)
    keys = human.data.shape_keys.key_blocks
    wanted = {mh_shape_name(n): n for n in keep}
    missing = [n for n in wanted if n not in keys]
    if missing:
        raise SystemExit(f"MakeHuman lacks face shapes: {missing}")
    for kb in list(keys)[1:]:
        if kb.name not in wanted:
            human.shape_key_remove(kb)
    for kb in list(keys)[1:]:
        kb.name = wanted[kb.name]
        kb.value = 0.0
    if identity:
        add_identity_shapes(human)
    morphs = [kb.name for kb in keys][1:]
    # Every proxy that sits on the face follows it.
    followers = [proxies[r] for r in ("eyebrows", "eyelashes", "teeth", "tongue", "hair", "beard") if r in proxies]
    # so does anything worn round the face (a hijab)
    followers += [o for r, o in proxies.items() if r.startswith("clothes:") and COMMUNITY.get(r[8:], {}).get("part") == "head"]
    rest = {o.name: [v.co.copy() for v in o.data.vertices] for o in followers}
    shapes: dict[str, dict[str, list[Vector]]] = {o.name: {} for o in followers}
    # MPFB finds an asset's fitting file by name only among its own assets;
    # hand it each one's file so community hair refits too.
    fitting = {}
    for o in followers:
        m = Mhclo()
        m.load(str(data(o["mh_asset"])))
        m.clothes = o
        fitting[o.name] = m
    for name in morphs:
        keys[name].value = 1.0
        for o in followers:
            ClothesService.fit_clothes_to_human(o, human, mhclo=fitting[o.name])
            shapes[o.name][name] = [v.co.copy() for v in o.data.vertices]
        keys[name].value = 0.0
    for o in followers:
        for v, co in zip(o.data.vertices, rest[o.name]):
            v.co = co
        o.shape_key_add(name="Basis")
        for name in morphs:
            kb = o.shape_key_add(name=name)
            moved = shapes[o.name][name]
            # only keep the key's offsets where it really moves (hair barely does)
            for i, co in enumerate(moved):
                kb.data[i].co = co
    return morphs


def _image(path: Path, size: int, tint: tuple[float, float, float] | None = None, ao: Path | None = None,
           alpha_gain: float = 1.0, scalp: list[tuple[np.ndarray, tuple[float, float, float]]] | None = None,
           dilate: int = 0, retint: tuple[float, float, float] | None = None) -> bpy.types.Image:
    """Load an MPFB texture, shrink it, optionally multiply in an ambient
    occlusion map and a colour, and save it into the cache for the glTF.
    alpha_gain thickens soft see-through strands (brows, lashes) so they
    survive the game's alpha cut-off (person.ts: 0.4). scalp is a list of
    masks and colours to paint under the hair and beard (scalp_mask), after
    any tint, so the skin's new tone doesn't move them."""
    im = Image.open(path)
    has_alpha = im.mode in ("RGBA", "LA") or "transparency" in im.info
    im = im.convert("RGBA" if has_alpha else "RGB")
    if im.size[0] > size:
        im = im.resize((size, size * im.size[1] // im.size[0]), Image.LANCZOS)
    if has_alpha and dilate:
        # fatten fine strands (a beard's) so they survive the smaller mip
        # levels a face seen across a room is drawn from
        from PIL import ImageFilter

        rgba = np.asarray(im).astype(np.float32)
        thin = rgba[..., 3] < 128
        if (~thin).any():
            # the texels the strands grow into take the strands' colour, not
            # whatever the clear part held (it reads as pale specks)
            rgba[thin, :3] = rgba[~thin, :3].mean(0)
        r, g, b, al = Image.fromarray(rgba.astype(np.uint8)).split()
        im = Image.merge("RGBA", (r, g, b, al.filter(ImageFilter.MaxFilter(dilate))))
    if tint or ao or alpha_gain != 1.0 or scalp or has_alpha or retint:
        a = np.asarray(im).astype(np.float32) / 255.0
        if has_alpha:
            a[..., 3] = np.clip(a[..., 3] * alpha_gain, 0, 1)
            # The clear texels' colour bleeds into the strands' edges when
            # the texture is filtered: make it the strands' own average.
            solid = a[..., 3] > 0.5
            if solid.any():
                a[~solid, :3] = a[solid, :3].mean(0)
        rgb = a[..., :3]
        if ao:
            occ = np.asarray(Image.open(ao).convert("L").resize(im.size, Image.LANCZOS)).astype(np.float32) / 255.0
            rgb *= (0.35 + 0.65 * occ)[..., None]
        if tint:
            rgb = recolour(rgb, a[..., 3] if has_alpha else None, tint)
        if retint:
            rgb = recolour_main(rgb, retint)
        for mask, colour in scalp or []:
            m = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).resize(im.size, Image.BILINEAR)).astype(np.float32)[..., None] / 255
            rgb = rgb * (1 - m) + np.array(colour, np.float32) * m
        a[..., :3] = rgb
        im = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    extra = hashlib.sha1(b"".join(m.tobytes() + repr(c).encode() for m, c in scalp)).hexdigest()[:8] if scalp else ""
    tag = hashlib.sha1(f"{path}{size}{tint}{ao}{alpha_gain}{extra}{dilate or ''}{retint or ''}".encode()).hexdigest()[:8]
    out = TEX / f"{path.stem}_{size}_{tag}.{'png' if has_alpha else 'jpg'}"
    out.parent.mkdir(parents=True, exist_ok=True)
    if not out.exists():
        # written under a temporary name first: several builds can run at
        # once and must never read each other's half-written files
        tmp = out.with_name(f"{out.stem}.{os.getpid()}.tmp{out.suffix}")
        im.save(tmp, quality=90) if not has_alpha else im.save(tmp)
        os.replace(tmp, out)
    img = bpy.data.images.load(str(out))
    img.colorspace_settings.name = "sRGB"
    return img


def recolour(rgb: np.ndarray, alpha: np.ndarray | None, colour: tuple[float, float, float]) -> np.ndarray:
    """Give hair a new colour but keep its strands: scale every texel so the
    texture's average becomes the colour, keeping each texel's lightness
    relative to that average (as the game's own recolour does, person.ts)."""
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    mask = alpha > 0.5 if alpha is not None else np.ones(lum.shape, bool)
    avg = max(1e-4, float(lum[mask].mean()))
    # strands keep their light and dark, a little evened out so the bright
    # ones don't turn a colour of their own
    shade = np.clip(lum / avg, 0, 2.0) ** 0.75
    return np.clip(shade[..., None] * np.array(colour, np.float32)[None, None, :], 0, 1)


def recolour_main(rgb: np.ndarray, colour: tuple[float, float, float]) -> np.ndarray:
    """Give a garment's main colour (its most common strong hue: a pink
    suit's pink) a new one, leaving the rest (the shirt, buttons, stitching)
    as it is: a cast.json "clothesTint". Each texel of that hue keeps its
    lightness relative to the hue's average, as recolour() does."""
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = np.where(mx > 1e-4, (mx - mn) / np.maximum(mx, 1e-4), 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    d = np.maximum(mx - mn, 1e-4)
    hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) / 6
    strong = sat > 0.25
    hist, edges = np.histogram(hue[strong], bins=36, range=(0, 1))
    main = (edges[hist.argmax()] + edges[hist.argmax() + 1]) / 2
    off = np.abs(((hue - main) + 0.5) % 1 - 0.5)
    weight = np.clip((0.09 - off) / 0.04, 0, 1) * np.clip((sat - 0.1) / 0.15, 0, 1)
    lum = rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    avg = max(1e-4, float((lum * weight).sum() / max(weight.sum(), 1e-4)))
    shade = np.clip(lum / avg, 0, 2.0) ** 0.85
    new = np.clip(shade[..., None] * np.array(colour, np.float32)[None, None, :], 0, 1)
    return rgb * (1 - weight[..., None]) + new * weight[..., None]


def _average(path: Path) -> tuple[float, float, float]:
    a = np.asarray(Image.open(path).convert("RGBA")).astype(np.float32) / 255
    return tuple(a[a[..., 3] > 0.5, :3].mean(0))  # type: ignore[return-value]


def scalp_mask(human: bpy.types.Object, hair: bpy.types.Object, hair_tex: Path, size: int, floor: float = 0.0) -> np.ndarray:
    """Where the hair covers the skin, as a soft mask over the skin texture.
    The game cuts hair strands off sharply, so bare skin showing between
    them reads as a bald band; painting the scalp in the hair's colour (as
    game artists do) makes the gaps look like more hair. Each body vertex
    looks outwards for the hair mesh; how opaque the hair is where it hits
    is how much hair colour the skin there gets."""
    from mathutils.bvhtree import BVHTree

    alpha = np.asarray(Image.open(hair_tex).convert("RGBA"))[..., 3].astype(np.float32) / 255
    ah, aw = alpha.shape
    hm = hair.data
    hw = [hair.matrix_world @ v.co for v in hm.vertices]
    tree = BVHTree.FromPolygons(hw, [tuple(p.vertices) for p in hm.polygons])
    huv = hm.uv_layers.active.data
    me = human.data
    mw = human.matrix_world
    nm = mw.to_3x3().inverted().transposed()
    cover = np.zeros(len(me.vertices), np.float32)
    for v in me.vertices:
        o = mw @ v.co
        n = (nm @ v.normal).normalized()
        hit = tree.ray_cast(o - n * 0.002, n, 0.06)
        if hit[0] is None:
            continue
        poly = hm.polygons[hit[2]]
        # the texel under the hit point: its place in the face's texture
        # (a strand card's corners sit on its clear edges, so a corner
        # won't do; beards come out bare that way)
        u, vv = _uv_at(hit[0], poly, hm, hw, huv)
        # any hair at all over it: the strands' own gaps should look dark
        # (floor: a beard's sparse strands are painted as a whole under it)
        cover[v.index] = min(1.0, floor + 3 * alpha[min(ah - 1, max(0, int((1 - vv) * ah))), min(aw - 1, max(0, int(u * aw)))])
    from PIL import ImageDraw, ImageFilter

    img = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(img)
    uv = me.uv_layers.active.data
    for p in me.polygons:
        c = float(np.mean([cover[i] for i in p.vertices]))
        if c <= 0.02:
            continue
        pts = [(uv[i].uv.x * size, (1 - uv[i].uv.y) * size) for i in p.loop_indices]
        draw.polygon(pts, fill=int(c * 255))
    img = img.filter(ImageFilter.GaussianBlur(size / 256))
    return np.asarray(img).astype(np.float32) / 255


def _uv_at(point, poly, mesh, world: list, uv) -> tuple[float, float]:
    """The texture coordinate at a point on a face (fan-triangulated)."""
    from mathutils import geometry

    loops = list(poly.loop_indices)
    best = None
    for k in range(1, len(loops) - 1):
        tri = [loops[0], loops[k], loops[k + 1]]
        a, b, c = (world[mesh.loops[i].vertex_index] for i in tri)
        near = geometry.closest_point_on_tri(point, a, b, c)
        d = (near - point).length
        if best is None or d < best[0]:
            best = (d, tri, a, b, c)
    _, tri, a, b, c = best
    ua, ub, uc = (Vector((uv[i].uv.x, uv[i].uv.y, 0.0)) for i in tri)
    t = geometry.barycentric_transform(point, a, b, c, ua, ub, uc)
    return float(t.x), float(t.y)


def _hex(c: str) -> tuple[float, float, float]:
    c = c.lstrip("#")
    return tuple(int(c[i : i + 2], 16) / 255 for i in (0, 2, 4))  # type: ignore[return-value]


def _material(name: str, img: bpy.types.Image, kind: str, normal: bpy.types.Image | None = None) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.6
    node = nt.nodes.new("ShaderNodeTexImage")
    node.image = img
    nt.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    if kind == "cutout":
        nt.links.new(node.outputs["Alpha"], bsdf.inputs["Alpha"])
    if normal:
        nn = nt.nodes.new("ShaderNodeTexImage")
        nn.image = normal
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nt.links.new(nn.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])
    mat["kind"] = kind
    return mat


def _mhmat(path: Path) -> dict[str, str]:
    out = {}
    for line in path.read_text().splitlines():
        parts = line.split(None, 1)
        if len(parts) == 2 and not line.startswith(("#", "//")):
            value = parts[1].strip()
            # texture paths are relative to the asset's folder; some carry
            # a subfolder or Windows separators from their author's disk
            out[parts[0]] = value.replace("\\", "/").rsplit("/", 1)[-1] if parts[0].endswith("Texture") else value
    return out


def materials(human: bpy.types.Object, proxies: dict[str, bpy.types.Object], spec: dict, tex: int,
              player: bool = False) -> dict[str, np.ndarray]:
    """Plain glTF materials from the MakeHuman textures: skin, eyes, the
    alpha-cut brows, lashes, hair and beard (in the person's colour), and the
    clothes with their occlusion baked into the colour.

    The skin under the hair and beard is painted their colour (scalp_mask).
    For a player look (player=True) it isn't: the game paints it, so the
    player can change the hair colour or take the beard off (person.ts
    dressPlayer). Returns those masks, {"hair": ..., "beard": ...}."""
    skin_dir = data(f"skins/{spec['skin']}")
    skin = _mhmat(next(skin_dir.glob("*.mhmat")))
    human.data.materials.clear()
    masks: dict[str, np.ndarray] = {}
    under = []
    for role, key in (("hair", "hairColour"), ("beard", "beardColour")):
        if role not in proxies:
            continue
        folder = data(proxies[role]["mh_asset"]).parent
        role_tex = folder / _mhmat(next(folder.glob("*.mhmat")))["diffuseTexture"]
        hexc = spec.get(key) or spec.get("hairColour")
        colour = _hex(hexc) if hexc else _average(role_tex)
        masks[role] = scalp_mask(human, proxies[role], role_tex, 512, floor=0.7 if role == "beard" else 0.0)
        if role == "beard":
            # solid under the beard: its strands add texture over a full
            # shadow, or it reads as spots from across the room
            masks[role] = np.clip(masks[role] * 1.8, 0, 1)
        under.append((masks[role], tuple(c * 0.75 for c in colour)))
    # "skinColour" moves the skin texture to another tone, keeping its detail
    # (MakeHuman's skins come in three backgrounds; this fills the gaps)
    tone = _hex(spec["skinColour"]) if spec.get("skinColour") else None
    human.data.materials.append(_material("skin", _image(skin_dir / skin["diffuseTexture"], tex, tint=tone, scalp=None if player else under), "skin"))
    eye = data(f"eyes/materials/{spec.get('eyes', 'brown')}_eye.png")
    for role, obj in proxies.items():
        folder = data(obj["mh_asset"]).parent
        if role == "eyes":
            mat = _material("eyes", _image(eye, 256), "eye")
        elif role in ("teeth", "tongue"):
            m = _mhmat(next(folder.glob("*.mhmat")))
            mat = _material(role, _image(folder / m["diffuseTexture"], 256), "mouth")
        elif role == "eyebrows":
            # brows in the hair's colour, a shade darker, unless given
            m = _mhmat(next(folder.glob("*.mhmat")))
            brow = spec.get("browColour") or spec.get("hairColour")
            tint = _hex(brow) if brow else None
            if tint and not spec.get("browColour"):
                tint = tuple(c * 0.85 for c in tint)  # type: ignore[assignment]
            mat = _material(role, _image(folder / m["diffuseTexture"], 512, tint, alpha_gain=1.7), "cutout")
        elif role == "eyelashes":
            m = _mhmat(next(folder.glob("*.mhmat")))
            mat = _material(role, _image(folder / m["diffuseTexture"], 512, alpha_gain=1.6), "cutout")
        elif role == "beard":
            # the beard in its own colour, or the hair's
            m = _mhmat(next(folder.glob("*.mhmat")))
            colour = spec.get("beardColour") or spec.get("hairColour")
            # fine strands: full size and thickened, or the alpha cut-off
            # leaves only stubble
            mat = _material("beard", _image(folder / m["diffuseTexture"], tex, _hex(colour) if colour else None, alpha_gain=2.2, dilate=3), "cutout")
        elif role == "hair":
            m = _mhmat(next(folder.glob("*.mhmat")))
            tint = _hex(spec["hairColour"]) if spec.get("hairColour") else None
            mat = _material("hair", _image(folder / m["diffuseTexture"], tex // 2, tint), "cutout")
        elif COMMUNITY.get(role.split(":")[1], {}).get("part") == "glasses":
            # frames only: the lenses are clear in the texture, so cut away
            m = _mhmat(next(folder.glob("*.mhmat")))
            mat = _material(role.split(":")[1], _image(folder / m["diffuseTexture"], 512), "cutout")
        else:
            m = _mhmat(next(folder.glob("*.mhmat")))
            ao = folder / m["aoTexture"] if "aoTexture" in m else None
            normal = _image(folder / m["normalmapTexture"], tex // 2) if "normalmapTexture" in m else None
            if normal:
                normal.colorspace_settings.name = "Non-Color"
            name = role.split(":")[1]
            diffuse = _image(folder / m["diffuseTexture"], tex, None, ao if ao and ao.exists() else None,
                             retint=_hex(spec["clothesTint"][name]) if name in spec.get("clothesTint", {}) else None)
            mat = _material(name, diffuse, "cloth", normal)
        obj.data.materials.clear()
        obj.data.materials.append(mat)
    return masks


def pool_looks(spec: dict, proxies: dict[str, bpy.types.Object]) -> dict:
    """For a pool body, which materials take a character's colours (person.ts
    dressPerson): tops and bottoms from mh-assets.json "part" (a suit, a
    coat and shoes keep their own), the hair, and the brows a shade darker than it;
    with each one's average linear brightness, which the recolour keeps the
    folds and strands relative to. No mask is needed: each garment is its
    own material."""
    parts: dict[str, list[str]] = {}
    for c in spec.get("clothes", []):
        part = COMMUNITY.get(c, {}).get("part")
        if part in ("top", "bottom"):
            parts.setdefault(part, []).append(c)
    if "hair" in proxies:
        parts["hair"] = ["hair"]
        parts["brows"] = ["eyebrows"]
    lum = {}
    for part, names in parts.items():
        values = []
        for o in proxies.values():
            for m in o.data.materials:
                if m and m.name in names:
                    img = next(n.image for n in m.node_tree.nodes if n.type == "TEX_IMAGE" and n.image)
                    a = np.asarray(Image.open(bpy.path.abspath(img.filepath)).convert("RGBA")).astype(np.float32) / 255
                    rgb = a[a[..., 3] > 0.5, :3]
                    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
                    values.append(float((lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)).mean()))
        if values:
            lum[part] = round(sum(values) / len(values), 4)
    return {"parts": {k: v for k, v in parts.items() if k in lum}, "lum": lum}


def _lum_of(proxies: dict[str, bpy.types.Object], names: list[str]) -> float | None:
    """The average linear brightness of the named materials' textures (their
    opaque texels), which the game's recolour keeps folds and strands
    relative to."""
    values = []
    for o in proxies.values():
        for m in o.data.materials:
            if m and m.name in names:
                img = next(n.image for n in m.node_tree.nodes if n.type == "TEX_IMAGE" and n.image)
                a = np.asarray(Image.open(bpy.path.abspath(img.filepath)).convert("RGBA")).astype(np.float32) / 255
                rgb = a[a[..., 3] > 0.5, :3]
                lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
                values.append(float((lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)).mean()))
    return round(sum(values) / len(values), 4) if values else None


def player_looks(pid: str, human: bpy.types.Object, spec: dict, proxies: dict[str, bpy.types.Object],
                 masks: dict[str, np.ndarray]) -> dict:
    """For a player look (cast.json "player": true), what the game needs to
    let the player change it (person.ts dressPlayer): which materials are the
    hair, brows and beard and how bright each is; the skin's average colour,
    for moving it to another tone; the default hair and beard colours; and
    <id>_scalp.png, where the hair (red) and the beard (green) cover the
    skin, which the game paints in their colour."""
    OUT.mkdir(parents=True, exist_ok=True)
    size = 512
    rgb = np.zeros((size, size, 3), np.uint8)
    for channel, role in ((0, "hair"), (1, "beard")):
        if role in masks:
            m = Image.fromarray((masks[role] * 255).astype(np.uint8)).resize((size, size), Image.BILINEAR)
            rgb[..., channel] = np.asarray(m)
    Image.fromarray(rgb).save(OUT / f"{pid}_scalp.png", optimize=True)
    # the skin's average colour, linear, over bare skin only
    skin = next(m for m in human.data.materials if m and m.name == "skin")
    img = next(n.image for n in skin.node_tree.nodes if n.type == "TEX_IMAGE" and n.image)
    a = np.asarray(Image.open(bpy.path.abspath(img.filepath)).convert("RGB")).astype(np.float32) / 255
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    cover = np.asarray(Image.fromarray(rgb).resize(a.shape[1::-1], Image.BILINEAR)).astype(np.float32)[..., :2].max(-1) / 255
    bare = (cover < 0.05) & (lin.mean(-1) > 0.01)
    avg = lin[bare].mean(0)
    parts = {"hair": ["hair"], "brows": ["eyebrows"], **({"beard": ["beard"]} if "beard" in proxies else {})}
    lum = {k: _lum_of(proxies, v) for k, v in parts.items()}
    return {
        "parts": {k: v for k, v in parts.items() if lum[k]},
        "lum": {k: v for k, v in lum.items() if v},
        "player": {
            "scalp": f"{pid}_scalp.png",
            "skin": [round(float(c), 4) for c in avg],
            "hair": spec.get("hairColour", "#3a2a1f"),
            **({"beard": spec.get("beardColour") or spec.get("hairColour", "#3a2a1f")} if "beard" in proxies else {}),
            # a beard the look goes without unless the player turns it on
            **({"beardOff": True} if "beard" in proxies and spec.get("beardOff") else {}),
        },
    }


def cut_hidden(human: bpy.types.Object) -> None:
    """Delete what the body's mask modifiers hide (MakeHuman's helper
    geometry, and the skin under the clothes) so it costs nothing in the
    game. Done by hand: Blender can't apply a modifier to a mesh with shape
    keys."""
    me = human.data
    groups = {g.name: g.index for g in human.vertex_groups}
    drop = np.zeros(len(me.vertices), bool)
    for mod in [m for m in human.modifiers if m.type == "MASK"]:
        gi = groups.get(mod.vertex_group)
        inside = np.zeros(len(me.vertices), bool)
        if gi is not None:
            for v in me.vertices:
                for g in v.groups:
                    if g.group == gi and g.weight > 0.0:
                        inside[v.index] = True
                        break
        keep = ~inside if mod.invert_vertex_group else inside
        drop |= ~keep
        human.modifiers.remove(mod)
    bm = bmesh.new()
    bm.from_mesh(me)
    bm.verts.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.nonzero(drop)[0]], context="VERTS")
    bm.to_mesh(me)
    bm.free()
    me.update()


def join(human: bpy.types.Object, proxies: dict[str, bpy.types.Object], pid: str) -> bpy.types.Object:
    # MakeHuman marks body regions with vertex groups too (helpers, joints);
    # only the bones' groups matter for skinning.
    bones = set(human.parent.data.bones.keys())
    for o in [human, *proxies.values()]:
        for g in [g for g in o.vertex_groups if g.name not in bones]:
            o.vertex_groups.remove(g)
    for o in bpy.context.scene.objects:
        o.select_set(False)
    for o in [human, *proxies.values()]:
        for m in [m for m in o.modifiers if m.type != "ARMATURE"]:
            o.modifiers.remove(m)
        o.select_set(True)
    bpy.context.view_layer.objects.active = human
    bpy.ops.object.join()
    human.name = f"{pid}_body"
    human.data.name = f"{pid}_body"
    return human


# The Rocketbox Biped skeleton the clips were captured on, bone by bone onto
# MakeHuman's game-engine skeleton.
BONES = {
    "Bip01 Pelvis": "pelvis", "Bip01 Spine": "spine_01", "Bip01 Spine1": "spine_02", "Bip01 Spine2": "spine_03",
    "Bip01 Neck": "neck_01", "Bip01 Head": "head",
}
for _s, _t in (("L", "l"), ("R", "r")):
    BONES.update({
        f"Bip01 {_s} Clavicle": f"clavicle_{_t}", f"Bip01 {_s} UpperArm": f"upperarm_{_t}",
        f"Bip01 {_s} Forearm": f"lowerarm_{_t}", f"Bip01 {_s} Hand": f"hand_{_t}",
        f"Bip01 {_s} Thigh": f"thigh_{_t}", f"Bip01 {_s} Calf": f"calf_{_t}",
        f"Bip01 {_s} Foot": f"foot_{_t}", f"Bip01 {_s} Toe0": f"ball_{_t}",
    })
    for _i, _f in enumerate(("thumb", "index", "middle", "ring", "pinky")):
        BONES.update({f"Bip01 {_s} Finger{_i}": f"{_f}_01_{_t}", f"Bip01 {_s} Finger{_i}1": f"{_f}_02_{_t}",
                      f"Bip01 {_s} Finger{_i}2": f"{_f}_03_{_t}"})
# Which bone each one points at, to line the two skeletons' rest poses up.
AIM = {"spine_01": "spine_02", "spine_02": "spine_03", "spine_03": "neck_01", "neck_01": "head"}
for _t in ("l", "r"):
    AIM.update({f"clavicle_{_t}": f"upperarm_{_t}", f"upperarm_{_t}": f"lowerarm_{_t}", f"lowerarm_{_t}": f"hand_{_t}",
                f"hand_{_t}": f"middle_01_{_t}", f"thigh_{_t}": f"calf_{_t}", f"calf_{_t}": f"foot_{_t}", f"foot_{_t}": f"ball_{_t}"})
    for _f in ("thumb", "index", "middle", "ring", "pinky"):
        AIM.update({f"{_f}_01_{_t}": f"{_f}_02_{_t}", f"{_f}_02_{_t}": f"{_f}_03_{_t}"})


def add_clips(rig: bpy.types.Object, sex: str, clips: list) -> None:
    ad = rig.animation_data or rig.animation_data_create()
    for name, file, first, last in clips:
        file = file.format(s=sex)
        before = set(bpy.data.objects)
        actions_before = set(bpy.data.actions)
        build.import_fbx(build.fetch(f"Assets/Animations/all_animations_max_motextr_static/{file}.max.fbx"))
        new_objects = [o for o in bpy.data.objects if o not in before]
        source = next(o for o in new_objects if o.type == "ARMATURE")
        clip_action = next(a for a in bpy.data.actions if a not in actions_before)
        last = min(last, int(clip_action.frame_range[1]))
        action = retarget(source, rig, name, first, last)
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


def retarget(source: bpy.types.Object, target: bpy.types.Object, name: str, first: int, last: int) -> bpy.types.Action:
    """Move a clip from the Biped skeleton to MakeHuman's.

    The two skeletons have different bone axes and slightly different rest
    poses, so each bone copies how far its Biped twin has turned *in the
    world* since rest, applied on top of its own rest pose turned to point
    the way the Biped bone points at rest. The hips also copy the Biped
    pelvis's movement, scaled by the difference in leg length."""
    sw, tw = source.matrix_world, target.matrix_world
    s_bones, t_bones = source.data.bones, target.data.bones
    pairs = {t: s for s, t in BONES.items() if s in s_bones and t in t_bones}

    def s_head(b: str) -> Vector:
        return sw @ s_bones[b].head_local

    def t_head(b: str) -> Vector:
        return tw @ t_bones[b].head_local

    s_rest = {b.name: (sw @ b.matrix_local).to_quaternion() for b in s_bones}
    t_rest = {b.name: (tw @ b.matrix_local).to_quaternion() for b in t_bones}
    align: dict[str, Quaternion] = {}
    for b in t_bones:  # parents first
        t = b.name
        aim = AIM.get(t)
        if t in pairs and aim in pairs:
            dt = t_head(aim) - t_head(t)
            ds = s_head(pairs[aim]) - s_head(pairs[t])
            align[t] = dt.rotation_difference(ds) if dt.length > 1e-5 and ds.length > 1e-5 else Quaternion()
        else:
            align[t] = align.get(b.parent.name, Quaternion()) if b.parent else Quaternion()
    hip_ratio = t_head("pelvis").z / max(1e-4, s_head("Bip01 Pelvis").z)
    tw3 = tw.to_3x3().normalized()
    tw_q = tw3.to_quaternion()

    action = bpy.data.actions.new(name)
    action.use_fake_user = True
    ad = target.animation_data or target.animation_data_create()
    ad.action = action
    frames = list(range(first, last + 1))
    quats: dict[str, list[Quaternion]] = {b.name: [] for b in t_bones}
    hips: list[Vector] = []
    scene = bpy.context.scene
    for f in frames:
        scene.frame_set(f)
        pose = source.pose.bones
        # world rotation each target bone should have this frame, in the
        # target armature's own space, then made local to the parent
        arm_rot: dict[str, Quaternion] = {}
        for b in t_bones:
            t = b.name
            if t in pairs:
                s = pairs[t]
                now = (sw @ pose[s].matrix).to_quaternion()
                world = now @ s_rest[s].inverted() @ align[t] @ t_rest[t]
                arm_rot[t] = tw_q.inverted() @ world
            elif b.parent:
                arm_rot[t] = arm_rot[b.parent.name] @ (b.parent.matrix_local.to_quaternion().inverted() @ b.matrix_local.to_quaternion())
            else:
                arm_rot[t] = b.matrix_local.to_quaternion()
        for b in t_bones:
            rest_local = b.matrix_local.to_quaternion()
            if b.parent:
                parent_pose = arm_rot[b.parent.name]
                parent_rest = b.parent.matrix_local.to_quaternion()
                # pose = parent_pose @ (parent_rest^-1 @ rest) @ basis
                basis = (parent_pose @ parent_rest.inverted() @ rest_local).inverted() @ arm_rot[b.name]
            else:
                basis = rest_local.inverted() @ arm_rot[b.name]
            quats[b.name].append(basis.normalized())
        moved = (sw @ pose["Bip01 Pelvis"].head) - s_head("Bip01 Pelvis")
        # into the pelvis bone's own rest frame (basis location is local)
        local = (tw3 @ t_bones["pelvis"].matrix_local.to_3x3()).inverted() @ (moved * hip_ratio)
        hips.append(local)
    for t, qs in quats.items():
        for i in range(1, len(qs)):
            if qs[i].dot(qs[i - 1]) < 0:
                qs[i].negate()
        # Every bone gets a track, even a still one: the game turns the eye
        # bones on top of the clip each frame, and a bone no clip touches
        # would keep adding up those turns.
        path = f'pose.bones["{t}"]'
        build._write(action, target, f"{path}.rotation_quaternion", frames, [[q[i] for q in qs] for i in range(4)], t)
    build._write(action, target, 'pose.bones["pelvis"].location', frames, [[v[i] for v in hips] for i in range(3)], "pelvis")
    for pb in target.pose.bones:
        pb.rotation_mode = "QUATERNION"
    ad.action = None
    return action


def export(pid: str, rig: bpy.types.Object, mesh: bpy.types.Object, morphs: list[str], spec: dict,
           robe: bpy.types.Object | None = None, looks: dict | None = None, clips: list = build.CLIPS,
           background: bool = False) -> None:
    for o in bpy.context.scene.objects:
        o.select_set(o in (rig, mesh, robe))
    bpy.context.scene.render.fps = 30
    OUT.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(OUT / f"{pid}.glb"),
        export_format="GLB",
        use_selection=True,
        export_extras=True,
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
        export_frame_step=2,
        export_cameras=False,
        export_lights=False,
        export_yup=True,
    )
    manifest = {
        "version": 1,
        "id": pid,
        "source": "MakeHuman (CC0), built by art/people/makehuman.py",
        "glb": f"{pid}.glb",
        "morphs": morphs,
        "clips": [c[0] for c in clips],
        "bones": {"head": "head", "neck": "neck_01", "leftEye": "eye_l", "rightEye": "eye_r", "spine": "spine_03"},
        **({"robe": robe.name} if robe else {}),
        **({"looks": looks} if looks else {}),
        # the identity shapes the game mixes per character (IDENTITY)
        # and how far each may go either way ([low, high], low below 0)
        **({"identity": [m for m in morphs if m.startswith("ID_")],
            "identityRange": [list(r) for n, r, _ in IDENTITY if n in morphs]} if any(m.startswith("ID_") for m in morphs) else {}),
        **({"background": True} if background else {}),
    }
    (OUT / f"{pid}.json").write_text(json.dumps(manifest, indent=2) + "\n")
    kit.log("done")


def parse_args() -> argparse.Namespace:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else sys.argv[1:]
    p = argparse.ArgumentParser()
    p.add_argument("--all", action="store_true", help="build everyone with a makehuman entry in cast.json")
    p.add_argument("--jurors", action="store_true", help="build only the jurors copied from MakeHuman pool bodies")
    p.add_argument("--id", help="a cast.json id")
    p.add_argument("--spec", help="a makehuman spec as JSON, for trying one out (with --id and --sex)")
    p.add_argument("--sex", choices=["f", "m"])
    p.add_argument("--player", action="store_true", help="with --spec: build it as a player look (robed, changeable)")
    p.add_argument("--tex", type=int, default=1024, help="texture size")
    p.add_argument("--blend", default="", help="also save the scene as this .blend")
    return p.parse_args(argv)


def main() -> None:
    args = parse_args()
    global DEBUG_BLEND
    DEBUG_BLEND = args.blend
    people = {p["id"]: p for p in build.cast() if "makehuman" in p}  # jurors come filled in from their pool body
    if args.all or args.jurors:
        for p in people.values():
            if args.jurors and "juror" not in p:
                continue
            build_person(p["id"], p["makehuman"], p["sex"], args.tex, bool(p.get("robe")), p.get("pool"), bool(p.get("background")), bool(p.get("player")))
        return
    if args.spec:
        build_person(args.id, json.loads(args.spec), args.sex or "m", args.tex, robe=args.player, player=args.player)
        return
    p = people.get(args.id)
    if not p:
        raise SystemExit(f"{args.id} has no makehuman entry in cast.json")
    build_person(p["id"], p["makehuman"], p["sex"], args.tex, bool(p.get("robe")), p.get("pool"), bool(p.get("background")), bool(p.get("player")))


if __name__ == "__main__":
    main()
