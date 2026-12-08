"""Shared helpers for the headless Blender build scripts.

Run any build script with Blender (or the `bpy` Python module), never by hand
in the Blender window. Much of the bake code is adapted from Lombard's
bake/bake.py (same studio, same pipeline: lighting-only Cycles lightmap on
uv1, colour textures on uv0, MeshBasicMaterial at runtime).
"""

from __future__ import annotations

import math
import time
import urllib.request
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

ART = Path(__file__).resolve().parent.parent
# Downloaded textures live here, never in git (see .gitignore).
CACHE = ART / "out" / "tmp" / "cache"


def log(msg: str) -> None:
    print(f"[art] {msg}", flush=True)


# ---------------------------------------------------------------------------
# Poly Haven (CC0). Each texture used must be listed in CREDITS.md.


def polyhaven(asset: str, res: str = "1k", kind: str = "diff") -> Path:
    """Download a Poly Haven texture map once and return its cached path."""
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / f"{asset}_{kind}_{res}.jpg"
    if not path.exists():
        url = f"https://dl.polyhaven.org/file/ph-assets/Textures/jpg/{res}/{asset}/{asset}_{kind}_{res}.jpg"
        log(f"downloading {url}")
        with urllib.request.urlopen(url, timeout=60) as r:
            path.write_bytes(r.read())
    return path


def even_texture(src: Path) -> Path:
    """A grey copy of a photo texture with its own colour taken out, its
    pattern kept but softened, and its average brightness set to one half
    (in linear light). A material's tint then sets the colour on its own:
    the surface averages half the tint.

    Why: a few photos are very dark. Poly Haven's dirty_carpet averages about
    0.035, so a tinted carpet came out near black in the game. Cycles hid it
    with the carpet's faint shine, which the game's baked light doesn't have."""
    path = src.with_name(f"{src.stem}_even.png")
    if path.exists():
        return path
    img = bpy.data.images.load(str(src))
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)  # a JPEG's stored values, still sRGB-encoded
    bpy.data.images.remove(img)
    c = px.reshape(-1, 4)[:, :3]
    lin = np.where(c <= 0.04045, c / 12.92, np.power((c + 0.055) / 1.055, 2.4))
    grey = lin @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    grey = np.power(grey / max(float(grey.mean()), 1e-6), 0.5)  # softer pattern: less sparkle at a distance
    grey = np.clip(grey / float(grey.mean()) * 0.5, 0, 1)
    v = np.where(grey <= 0.0031308, grey * 12.92, 1.055 * np.power(grey, 1 / 2.4) - 0.055)
    rgba = np.repeat(v[:, None], 4, axis=1)
    rgba[:, 3] = 1
    out = bpy.data.images.new(path.stem, w, h, alpha=False, float_buffer=False)
    out.colorspace_settings.name = "sRGB"
    out.pixels.foreach_set(rgba.astype(np.float32).ravel())
    out.filepath_raw = str(path)
    out.file_format = "PNG"
    out.save()
    bpy.data.images.remove(out)
    return path


def _get(url: str) -> bytes:
    """Fetch a URL. Poly Haven's API refuses Python's default user agent."""
    req = urllib.request.Request(url, headers={"User-Agent": "on-the-record-art-build"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def polyhaven_model(asset: str, res: str = "1k") -> Path:
    """Download a Poly Haven model (glTF, its .bin and textures) once and
    return the cached .gltf path. Each model used must be in CREDITS.md."""
    import json as _json

    folder = CACHE / "models" / f"{asset}_{res}"
    gltf = folder / f"{asset}.gltf"
    if gltf.exists():
        return gltf
    folder.mkdir(parents=True, exist_ok=True)
    files = _json.loads(_get(f"https://api.polyhaven.com/files/{asset}"))["gltf"][res]["gltf"]
    for rel, info in files.get("include", {}).items():
        target = folder / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        log(f"downloading {info['url']}")
        target.write_bytes(_get(info["url"]))
    log(f"downloading {files['url']}")
    gltf.write_bytes(_get(files["url"]))
    return gltf


def import_model(path: Path) -> list[bpy.types.Object]:
    """Import a glTF file and return its mesh objects, parents applied, so
    each can be placed on its own."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == "MESH"]
    for o in meshes:
        mw = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = mw
    bpy.context.view_layer.update()
    for o in new:
        if o.type != "MESH":
            bpy.data.objects.remove(o)
    # Bake the transform into the mesh so placing it later starts from zero.
    for o in meshes:
        o.data.transform(o.matrix_world)
        o.matrix_world = Matrix.Identity(4)
    return meshes


# ---------------------------------------------------------------------------
# Scene setup


def reset() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"


def srgb_to_linear(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_to_linear(h: str) -> tuple[float, float, float]:
    h = h.lstrip("#")
    return tuple(srgb_to_linear(int(h[i : i + 2], 16) / 255) for i in (0, 2, 4))  # type: ignore[return-value]


def make_material(name: str, spec: dict) -> bpy.types.Material:
    """spec: color (hex), roughness, metallic, texture (Poly Haven id) or image
    (a local file), tile (m), tint (hex), even (True: the photo is evened to a
    plain grey first, see even_texture, so the surface averages half the tint),
    kind (baked | glass | unlit | dynamic). `kind` goes to the glTF extras for the game."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    r, g, b = hex_to_linear(spec.get("color", "#ffffff"))
    bsdf.inputs["Base Color"].default_value = (r, g, b, 1)
    bsdf.inputs["Roughness"].default_value = spec.get("roughness", 0.6)
    bsdf.inputs["Metallic"].default_value = spec.get("metallic", 0.0)
    if "texture" in spec or "image" in spec:
        # a Poly Haven texture, or a picture made by the build script
        src = spec["image"] if "image" in spec else polyhaven(spec["texture"])
        if spec.get("even"):
            src = even_texture(Path(src))
        img = bpy.data.images.load(str(src))
        img.colorspace_settings.name = "sRGB"
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        uv = nt.nodes.new("ShaderNodeUVMap")
        uv.uv_map = "uv0"
        nt.links.new(uv.outputs["UV"], node.inputs["Vector"])
        if "tint" in spec:
            # Multiply the photo by a tint so it lands on the art direction's colour.
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            mix.blend_type = "MULTIPLY"
            mix.inputs["Factor"].default_value = 1.0
            tr, tg, tb = hex_to_linear(spec["tint"])
            mix.inputs[7].default_value = (tr, tg, tb, 1)
            nt.links.new(node.outputs["Color"], mix.inputs[6])
            nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
        else:
            nt.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    if spec.get("kind") == "glass":
        bsdf.inputs["Transmission Weight"].default_value = 1.0
        bsdf.inputs["IOR"].default_value = 1.45
    mat["kind"] = spec.get("kind", "baked")
    if "tint" in spec:
        mat["tint"] = spec["tint"]
    return mat


# ---------------------------------------------------------------------------
# Geometry kit: everything is boxes and simple extrusions in one bmesh per
# material set, so the whole static room joins into a single lightmapped mesh.


class Builder:
    def __init__(self, materials: dict[str, dict]):
        self.names = list(materials)
        self.specs = materials
        self.bm = bmesh.new()

    def mat(self, name: str) -> int:
        return self.names.index(name)

    def box(self, mat: str, x: tuple[float, float], y: tuple[float, float], z: tuple[float, float], skip: str = "") -> None:
        """Axis-aligned box from min/max corners. `skip` drops faces nobody sees
        (letters: b = bottom, t = top, n/s = -y/+y, w/e = -x/+x) to save lightmap space."""
        x0, x1 = x
        y0, y1 = y
        z0, z1 = z
        v = [self.bm.verts.new(p) for p in [
            (x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
            (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1),
        ]]
        faces = {
            "b": (v[0], v[3], v[2], v[1]),
            "t": (v[4], v[5], v[6], v[7]),
            "n": (v[0], v[1], v[5], v[4]),
            "s": (v[2], v[3], v[7], v[6]),
            "w": (v[3], v[0], v[4], v[7]),
            "e": (v[1], v[2], v[6], v[5]),
        }
        m = self.mat(mat)
        for key, quad in faces.items():
            if key in skip:
                continue
            f = self.bm.faces.new(quad)
            f.material_index = m

    def prism(self, mat: str, outline: list[tuple[float, float]], depth: float, place: Matrix) -> None:
        """Extrude a 2D outline (x, y in its own plane, counter-clockwise) by
        `depth` along local +z, then move it with `place`."""
        m = self.mat(mat)
        front = [self.bm.verts.new(place @ Vector((x, y, depth))) for x, y in outline]
        back = [self.bm.verts.new(place @ Vector((x, y, 0))) for x, y in outline]
        f = self.bm.faces.new(front)
        f.material_index = m
        n = len(outline)
        for i in range(n):
            j = (i + 1) % n
            s = self.bm.faces.new((back[i], back[j], front[j], front[i]))
            s.material_index = m

    def cylinder(self, mat: str, centre: tuple[float, float, float], radius: float, height: float, segments: int = 12) -> None:
        m = self.mat(mat)
        cx, cy, cz = centre
        bottom = [self.bm.verts.new((cx + radius * math.cos(a), cy + radius * math.sin(a), cz)) for a in (2 * math.pi * i / segments for i in range(segments))]
        top = [self.bm.verts.new((v.co.x, v.co.y, cz + height)) for v in bottom]
        self.bm.faces.new(top).material_index = m
        for i in range(segments):
            j = (i + 1) % segments
            self.bm.faces.new((bottom[i], bottom[j], top[j], top[i])).material_index = m

    def finish(self, name: str) -> bpy.types.Object:
        # Faces are wound outward as they're made; no normal recalculation
        # (it guesses wrong on open boxes).
        bm = self.bm
        uv = bm.loops.layers.uv.new("uv0")
        tiles = [self.specs[n].get("tile", 1.0) for n in self.names]
        box_project_uv(bm, uv, tiles)
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me)
        bm.free()
        for n in self.names:
            me.materials.append(make_material(n, self.specs[n]))
        ob = bpy.data.objects.new(name, me)
        bpy.context.scene.collection.objects.link(ob)
        return ob


def box_project_uv(bm: bmesh.types.BMesh, layer, tiles: list[float]) -> None:
    """uv0 from the dominant face axis: world metres / the material's texture tile."""
    # New bmesh faces start with a zero normal: work them out from the
    # winding first (this doesn't flip anything), or every face would be
    # projected as if it faced x and floors and back walls would smear.
    bm.normal_update()
    for f in bm.faces:
        k = 1.0 / tiles[f.material_index]
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        for loop in f.loops:
            co = loop.vert.co
            if ax == 2:
                uv = (co.x, co.y)
            elif ax == 0:
                uv = (-co.y if n.x > 0 else co.y, co.z)
            else:
                uv = (co.x if n.y > 0 else -co.x, co.z)
            loop[layer].uv = (uv[0] * k, uv[1] * k)


# ---------------------------------------------------------------------------
# Cycles bake


def select_only(ob: bpy.types.Object) -> None:
    for o in bpy.context.scene.objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob


def lightmap_unwrap(ob: bpy.types.Object, size: int, margin_px: int) -> None:
    mesh = ob.data
    lm = mesh.uv_layers.new(name="lightmap")
    mesh.uv_layers.active = lm
    select_only(ob)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.0, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    # A fresh UV layer starts unselected and pack only moves selected islands.
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method="FRACTION", margin=margin_px / size)
    bpy.ops.object.mode_set(mode="OBJECT")


def configure_cycles(samples: int) -> None:
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 4
    scene.cycles.seed = 1907


def coverage_mask(ob: bpy.types.Object, size: int) -> np.ndarray:
    """Texels whose centre lies inside a lightmap triangle."""
    me = ob.data
    me.calc_loop_triangles()
    uv = me.uv_layers["lightmap"].data
    mask = np.zeros((size, size), dtype=bool)
    for t in me.loop_triangles:
        p = np.array([list(uv[li].uv) for li in t.loops]) * size
        x0, y0 = np.floor(p.min(axis=0)).astype(int).clip(0, size - 1)
        x1, y1 = np.ceil(p.max(axis=0)).astype(int).clip(0, size - 1)
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        (ax, ay), (bx, by), (cx, cy) = p
        den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(den) < 1e-12:
            continue
        l1 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / den
        l2 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / den
        mask[y0 : y1 + 1, x0 : x1 + 1] |= (l1 >= 0) & (l2 >= 0) & (l1 + l2 <= 1)
    return mask


def dilate(rgb: np.ndarray, mask: np.ndarray, steps: int) -> np.ndarray:
    """Grow each island's own light outward so texture filtering at island
    edges never reads a neighbour's light (which shows as seams)."""
    rgb = rgb.copy()
    done = mask.copy()
    rgb[~done] = 0
    for _ in range(steps):
        acc = np.zeros_like(rgb)
        cnt = np.zeros(mask.shape, dtype=np.float32)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx == 0 and dy == 0:
                    continue
                src = np.roll(np.roll(done, dy, axis=0), dx, axis=1)
                val = np.roll(np.roll(rgb, dy, axis=0), dx, axis=1)
                acc += val * src[..., None]
                cnt += src
        grow = ~done & (cnt > 0)
        if not grow.any():
            break
        rgb[grow] = acc[grow] / cnt[grow][:, None]
        done |= grow
    return rgb


def bake_lightmap(ob: bpy.types.Object, hidden: list[bpy.types.Object], size: int, margin: int, out: Path, name: str) -> float:
    """Bake diffuse light (direct + indirect, no surface colour) into uv1,
    denoise, save `<name>_lightmap.png`, return the brightness scale."""
    img = bpy.data.images.new("lightmap", size, size, alpha=False, float_buffer=True)
    for mat in ob.data.materials:
        nt = mat.node_tree
        uv = nt.nodes.new("ShaderNodeUVMap")
        uv.uv_map = "lightmap"
        uv.name = "lightmap_uv"
        node = nt.nodes.new("ShaderNodeTexImage")
        node.image = img
        node.name = "lightmap_target"
        nt.links.new(uv.outputs["UV"], node.inputs["Vector"])
        nt.nodes.active = node
    for o in hidden:
        o.hide_render = True
    scene = bpy.context.scene
    scene.render.bake.use_pass_direct = True
    scene.render.bake.use_pass_indirect = True
    scene.render.bake.use_pass_color = False
    scene.render.bake.margin = margin * 2
    scene.render.bake.margin_type = "EXTEND"
    scene.render.bake.target = "IMAGE_TEXTURES"
    select_only(ob)
    t0 = time.time()
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, use_clear=True)
    log(f"baked {size}px x {scene.cycles.samples} samples in {time.time() - t0:.0f}s")
    for o in hidden:
        o.hide_render = False
    for mat in ob.data.materials:
        nt = mat.node_tree
        for n in [n for n in nt.nodes if n.name in ("lightmap_target", "lightmap_uv")]:
            nt.nodes.remove(n)

    mask = coverage_mask(ob, size)
    steps = margin * 2
    px = np.empty(size * size * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    rgb = dilate(px.reshape(size, size, 4)[..., :3], mask, steps)
    rgb = dilate(denoise(rgb, size, out), mask, steps)
    return encode_png(rgb, out / f"{name}_lightmap.png", size)


def denoise(rgb: np.ndarray, size: int, out: Path) -> np.ndarray:
    """OpenImageDenoise through the compositor, in a throwaway scene.
    Falls back to the raw bake (with a note in the log) if the compositor
    API isn't available in this Blender."""
    raw = out / "tmp_lightmap_raw.exr"
    src = bpy.data.images.new("lightmap_raw", size, size, alpha=False, float_buffer=True)
    rgba = np.concatenate([rgb, np.ones((size, size, 1), dtype=np.float32)], axis=2)
    src.pixels.foreach_set(rgba.ravel())
    src.filepath_raw = str(raw)
    src.file_format = "OPEN_EXR"
    src.save()
    scene = bpy.data.scenes.new("denoise")
    try:
        cam = bpy.data.objects.new("denoise_cam", bpy.data.cameras.new("denoise_cam"))
        scene.collection.objects.link(cam)
        scene.camera = cam
        scene.render.resolution_x = size
        scene.render.resolution_y = size
        scene.render.resolution_percentage = 100
        scene.render.image_settings.file_format = "OPEN_EXR"
        scene.render.image_settings.color_depth = "32"
        scene.view_settings.view_transform = "Standard"
        scene.view_settings.look = "None"
        scene.render.use_compositing = True
        if hasattr(scene.render, "compositor_device"):
            scene.render.compositor_device = "CPU"
        if hasattr(scene, "compositing_node_group"):
            # Blender 5: the compositor is a node group the scene points at.
            nt = bpy.data.node_groups.new("denoise", "CompositorNodeTree")
            scene.compositing_node_group = nt
            out_node = nt.nodes.new("NodeGroupOutput")
            nt.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
            out_socket = out_node.inputs[0]
        else:
            scene.use_nodes = True
            nt = scene.node_tree
            for n in list(nt.nodes):
                nt.nodes.remove(n)
            out_socket = nt.nodes.new("CompositorNodeComposite").inputs["Image"]
        image_node = nt.nodes.new("CompositorNodeImage")
        image_node.image = bpy.data.images.load(str(raw))
        dn = nt.nodes.new("CompositorNodeDenoise")
        for key, val in (("use_hdr", True), ("prefilter", "ACCURATE")):
            if hasattr(dn, key):
                setattr(dn, key, val)
        nt.links.new(image_node.outputs["Image"], dn.inputs["Image"])
        nt.links.new(dn.outputs["Image"], out_socket)
        target = out / "tmp_lightmap_denoised.exr"
        scene.render.filepath = str(target)
        t0 = time.time()
        bpy.ops.render.render(write_still=True, scene=scene.name)
        log(f"denoised in {time.time() - t0:.1f}s")
        res = bpy.data.images.load(str(target))
        px = np.empty(size * size * 4, dtype=np.float32)
        res.pixels.foreach_get(px)
        result = px.reshape(size, size, 4)[:, :, :3]
        target.unlink(missing_ok=True)
    except Exception as e:  # noqa: BLE001 - a missing denoiser must not stop the build
        log(f"denoise skipped ({e}); using the raw bake")
        result = rgb
    finally:
        bpy.data.scenes.remove(scene)
        raw.unlink(missing_ok=True)
    return result


def encode_png(rgb: np.ndarray, path: Path, size: int) -> float:
    """Scale linear light into 0..1, sRGB-encode, save an 8-bit PNG. Returns the scale."""
    rgb = np.clip(rgb, 0, None)
    lum = rgb.max(axis=2)
    lit = lum[lum > 1e-4]
    peak = float(np.percentile(lit, 99.7)) if lit.size else 1.0
    scale = max(0.25, math.ceil(peak / 0.95 * 4) / 4)  # rounded up to a quarter
    v = np.clip(rgb / scale, 0, 1)
    srgb = np.where(v <= 0.0031308, v * 12.92, 1.055 * np.power(v, 1 / 2.4) - 0.055)
    rgba = np.concatenate([srgb, np.ones((size, size, 1), dtype=np.float32)], axis=2)
    img = bpy.data.images.new("lightmap_png", size, size, alpha=False, float_buffer=False)
    img.colorspace_settings.name = "sRGB"
    img.pixels.foreach_set(rgba.astype(np.float32).ravel())
    img.filepath_raw = str(path)
    img.file_format = "PNG"
    img.save()
    log(f"lightmap peak {peak:.3f}, scale {scale}")
    return scale


# ---------------------------------------------------------------------------
# Cameras: written in three.js coordinates (y up) so the game can use the
# same numbers. three (x, y, z) = Blender (x, -z, y).

THREE_TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))


def gallery_marks(rows: list[float], benches: list[tuple[float, float]], spacing: float = 0.62) -> dict:
    """A seat mark on every gallery bench place ("gallery1", "gallery2", ...,
    front row first), for the spectators the game seats there: each sits
    at the place's centre, facing the bench (+y). `back`: the bench's
    backrest is 0.23 m behind the mark (its front face at y - 0.25), and the
    game keeps a sitter's back and hair clear of it (person.ts)."""
    marks = {}
    n = 0
    for y in rows:
        for x0, x1 in benches:
            room = x1 - x0 - 0.2
            k = int(room // spacing)
            for i in range(k):
                x = round(x0 + 0.1 + (room - k * spacing) / 2 + spacing * (i + 0.5), 3)
                n += 1
                marks[f"gallery{n}"] = {"feet": (x, y - 0.02, 0.0), "face": (x, y + 4.0, 1.2), "seated": True, "back": 0.23}
    return marks


def to_three(v: tuple[float, float, float]) -> list[float]:
    x, y, z = v
    return [round(x, 4), round(z, 4), round(-y, 4)]


def render_previews(cameras: list[dict], samples: int, out: Path, prefix: str) -> None:
    scene = bpy.context.scene
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "AgX"
    # The game uses three's AgX at exposure 1.67 (= 2^0.74), the same curve as this.
    scene.view_settings.exposure = 0.74
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 86
    scene.render.resolution_percentage = 100
    for spec in cameras:
        cam_data = bpy.data.cameras.new(spec["name"])
        cam_data.sensor_fit = "VERTICAL"
        cam_data.angle_y = math.radians(spec["fov"])
        cam = bpy.data.objects.new(spec["name"], cam_data)
        pos = Vector(spec["position"])
        cam.location = pos
        cam.rotation_euler = (Vector(spec["target"]) - pos).to_track_quat("-Z", "Y").to_euler()
        scene.collection.objects.link(cam)
        scene.camera = cam
        w, h = spec.get("preview", (720, 1280))
        scene.render.resolution_x = w
        scene.render.resolution_y = h
        scene.render.filepath = str(out / f"{prefix}-{spec['name']}.jpg")
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        log(f"rendered {spec['name']} in {time.time() - t0:.0f}s")


def export_glb(path: Path, objects: list[bpy.types.Object], normals: bool = False) -> None:
    """Write objects to a glb. A baked room is unlit in the game, so it needs
    no normals; anything the game lights live (props, mementos) does: without
    them three.js falls back to flat shading worked out per pixel, which
    turns thin paper and decimated chairs into a faceted, speckled mess."""
    for o in bpy.context.scene.objects:
        o.select_set(o in objects)
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        use_selection=True,
        export_extras=True,
        export_texcoords=True,
        export_normals=normals,
        export_materials="EXPORT",
        export_image_format="JPEG",
        export_image_quality=82,
        export_cameras=False,
        export_lights=False,
        export_yup=True,
        export_apply=False,
    )
