"""Clothes and hair masks for the shared pool bodies, so one Rocketbox body
can play a different witness in each case (art/people/casting.json gives
each character a top, bottom and hair colour; game/render/person.ts tints
them).

make_looks() writes one small PNG per body, <id>_looks.png, twice as wide
as it is tall: the body texture's mask on the left, the head texture's on
the right, in the textures' own UV layout. Its channels are how much each
texel is:

    red    the top (shirt, jacket, sleeves; a collar on the head texture)
    green  the bottom (trousers, skirt)
    blue   hair (painted hair, brows and beard on the head texture)

and how bright each region is on average, so the game can keep the
texture's folds and stitching under the new colour.

How a texel is sorted:
1. Which bones move the face it's on: hands, feet, eyes and the head keep
   their own colours; the spine, collarbones and arms are the top; the
   pelvis and legs the bottom.
2. Colour clusters inside the clothes, so a garment changes colour as one
   piece even where its faces move with different bones (an untucked shirt
   over the hips stays the shirt). A cluster that is mostly top bones is the
   top; mostly leg bones the bottom; a mix keeps each face's own bones.
3. Skin: anything close to the colour of the hands keeps its colour (bare
   arms, a neckline, a midriff).
4. Hair, on the head texture: closer to the hair's colour (the hair cards,
   or the crown of the head) than to the skin.
"""

from __future__ import annotations

from pathlib import Path

import bpy
import numpy as np

SIZE = 512  # mask texels per side, for each of the two textures

# Bone-name pieces to region, checked in this order (Rocketbox Biped names
# such as "Bip01 L Forearm", plus face bones on the head).
KEEP_HAND, KEEP_FOOT, KEEP_EYE, TOP, BOTTOM, HEAD = range(6)
BONE_CLASSES = [
    (("Finger", "Hand"), KEEP_HAND),
    (("Toe", "Foot"), KEEP_FOOT),
    (("LEye", "REye"), KEEP_EYE),  # the eyeballs (not the lids or brows)
    (("Spine", "Clavicle", "UpperArm", "Forearm"), TOP),
    (("Pelvis", "Thigh", "Calf"), BOTTOM),
]


def bone_class(name: str) -> int:
    for parts, cls in BONE_CLASSES:
        if cls == KEEP_EYE:
            if name.endswith(parts):
                return cls
        elif any(p in name for p in parts):
            return cls
    return HEAD  # the head, neck and every face bone


def srgb_to_linear(c: np.ndarray) -> np.ndarray:
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def luminance(rgb: np.ndarray) -> np.ndarray:
    """Linear luminance of sRGB colours."""
    lin = srgb_to_linear(rgb)
    return lin[..., 0] * 0.2126 + lin[..., 1] * 0.7152 + lin[..., 2] * 0.0722


def smoothstep(a: float, b: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def base_image(mat: bpy.types.Material) -> bpy.types.Image | None:
    for node in mat.node_tree.nodes:
        if node.type == "TEX_IMAGE" and node.image:
            for link in node.outputs["Color"].links:
                if link.to_socket.name == "Base Color":
                    return node.image
    return None


def pixels(img: bpy.types.Image, size: int) -> np.ndarray:
    """An image's sRGB pixels at size x size, row 0 at the bottom (Blender's
    order, the same as UV v = 0)."""
    copy = img.copy()
    if tuple(copy.size) != (size, size):
        copy.scale(size, size)
    px = np.empty(size * size * 4, dtype=np.float32)
    copy.pixels.foreach_get(px)
    bpy.data.images.remove(copy)
    return px.reshape(size, size, 4)


def raster(tris: list[tuple[np.ndarray, int, float, int, int]], size: int) -> tuple[np.ndarray, ...]:
    """Draw UV triangles into a class map (-1 where nothing is), a height map
    (the triangle's height on the body, 0 to 1), an island map (which piece
    of the UV layout it's on) and a polygon map (which polygon)."""
    cls = np.full((size, size), -1, dtype=np.int8)
    height = np.zeros((size, size), dtype=np.float32)
    island = np.full((size, size), -1, dtype=np.int32)
    polygon = np.full((size, size), -1, dtype=np.int32)
    for uv, c, h, isl, poly in tris:
        p = uv * size - 0.5
        x0, y0 = np.floor(p.min(axis=0)).astype(int)
        x1, y1 = np.ceil(p.max(axis=0)).astype(int)
        x0, y0 = max(x0, 0), max(y0, 0)
        x1, y1 = min(x1, size - 1), min(y1, size - 1)
        if x1 < x0 or y1 < y0:
            continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1))
        (ax, ay), (bx, by), (cx, cy) = p
        det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy)
        if abs(det) < 1e-12:
            continue
        w0 = ((by - cy) * (xs - cx) + (cx - bx) * (ys - cy)) / det
        w1 = ((cy - ay) * (xs - cx) + (ax - cx) * (ys - cy)) / det
        w2 = 1 - w0 - w1
        e = -0.02  # a hair of padding so neighbouring triangles meet
        inside = (w0 >= e) & (w1 >= e) & (w2 >= e)
        cls[ys[inside], xs[inside]] = c
        height[ys[inside], xs[inside]] = h
        island[ys[inside], xs[inside]] = isl
        polygon[ys[inside], xs[inside]] = poly
    return cls, height, island, polygon


def dilate(mask: np.ndarray, valid: np.ndarray, steps: int = 3) -> np.ndarray:
    """Spread a mask a few texels past the edge of its UV islands, so
    filtering at a seam never blends in the empty texels around it."""
    out = mask.copy()
    have = valid.copy()
    for _ in range(steps):
        grown = np.zeros_like(out)
        count = np.zeros(have.shape, dtype=np.float32)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            src = np.roll(np.roll(out, dy, 0), dx, 1)
            ok = np.roll(np.roll(have, dy, 0), dx, 1)
            grown += src * ok[..., None]
            count += ok
        fill = ~have & (count > 0)
        out[fill] = grown[fill] / count[fill][:, None]
        have = have | fill
    return out


def kmeans(x: np.ndarray, k: int, iters: int = 12) -> tuple[np.ndarray, np.ndarray]:
    """Plain k-means, started from evenly spaced brightness quantiles so the
    same texture always gives the same clusters."""
    order = np.argsort(x.sum(axis=1))
    centres = x[order[np.linspace(0, len(x) - 1, k).astype(int)]].copy()
    label = np.zeros(len(x), dtype=np.int32)
    for _ in range(iters):
        d = ((x[:, None, :] - centres[None, :, :]) ** 2).sum(axis=2)
        label = d.argmin(axis=1)
        for i in range(k):
            if (label == i).any():
                centres[i] = x[label == i].mean(axis=0)
    return label, centres


def lab(rgb: np.ndarray) -> np.ndarray:
    """sRGB (0 to 1) to CIE L*a*b* (D65)."""
    lin = srgb_to_linear(np.asarray(rgb, dtype=np.float64))
    m = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = lin @ m.T / np.array([0.9505, 1.0, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def colour_distance(rgb: np.ndarray, ref: np.ndarray, light: float = 0.5) -> np.ndarray:
    """How different colours look (CIE76 distance), with lightness counting
    for less (half by default), so a shadowed or lit patch still matches."""
    d = lab(rgb) - lab(ref)
    return np.sqrt((light * d[..., 0]) ** 2 + d[..., 1] ** 2 + d[..., 2] ** 2)


def skin_likeness(rgb: np.ndarray, skin: np.ndarray, near: float = 10, far: float = 18) -> np.ndarray:
    """1 where a texel is the skin's colour, fading to 0. Mostly by hue, so
    a neck in shadow is still skin; a beige garment may pass for skin and
    keep its colour, which is the safer mistake."""
    return 1 - smoothstep(near, far, colour_distance(rgb, skin, light=0.25))


def garment(lightness: np.ndarray, rgb: np.ndarray, weight: np.ndarray) -> np.ndarray:
    """Keep the details of a garment: its main fabric is its most common
    colour, and anything much lighter or darker than that (a white shirt
    under a waistcoat, stripes, a zip, a belt) keeps its own colour."""
    sel = weight > 0.5
    if sel.sum() < 20:
        return np.ones_like(lightness)
    label, centres = kmeans(lab(rgb[sel]), 4)
    main = int(np.bincount(label, minlength=4).argmax())
    ref = float(np.median(lightness[sel][label == main]))
    return 1 - smoothstep(22, 34, np.abs(lightness - ref))


def grow(seed: np.ndarray, allowed: np.ndarray) -> np.ndarray:
    """The texels of `allowed` that connect to `seed` (a flood fill)."""
    reach = seed & allowed
    while True:
        bigger = reach.copy()
        bigger[1:] |= reach[:-1]
        bigger[:-1] |= reach[1:]
        bigger[:, 1:] |= reach[:, :-1]
        bigger[:, :-1] |= reach[:, 1:]
        bigger &= allowed
        if (bigger == reach).all():
            return reach
        reach = bigger


def uv_islands(me: bpy.types.Mesh) -> list[int]:
    """Which UV island each polygon is on: polygons that share a corner with
    the same UV are on the same piece of the texture."""
    parent = list(range(len(me.polygons)))

    def find(i: int) -> int:
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    uv = me.uv_layers.active.data
    owner: dict[tuple, int] = {}
    for poly in me.polygons:
        for li in poly.loop_indices:
            u, v = uv[li].uv
            key = (me.loops[li].vertex_index, round(u, 5), round(v, 5))
            other = owner.setdefault(key, poly.index)
            a, b = find(other), find(poly.index)
            if a != b:
                parent[a] = b
    return [find(i) for i in range(len(me.polygons))]


def make_looks(mesh: bpy.types.Object, out_png: Path, hair_too: bool = True) -> dict | None:
    """Write the mask (see above) and return the manifest's "looks": the
    mask's file, which materials are body, head and hair cards, and each
    region's average brightness. hair_too=False for a body in a hat (the
    hat would change with the hair)."""
    me = mesh.data
    mats = {m.name: i for i, m in enumerate(me.materials)}
    body = next((n for n in mats if n.endswith("_body")), None)
    head = next((n for n in mats if n.endswith("_head")), None)
    hair = next((n for n in mats if n.endswith("_opacity")), None)
    if body is None or head is None:
        return None

    groups = {g.index: bone_class(g.name) for g in mesh.vertex_groups}
    vclass = np.zeros((len(me.vertices), 6), dtype=np.float32)
    for v in me.vertices:
        for g in v.groups:
            vclass[v.index, groups.get(g.group, HEAD)] += g.weight
    mw = mesh.matrix_world
    z = np.array([(mw @ v.co).z for v in me.vertices])  # height in the world (the FBX is Y-up inside)
    head_verts = vclass.argmax(axis=1) == HEAD
    z_lo, z_hi = float(z[head_verts].min()), float(z[head_verts].max())

    uv_layer = me.uv_layers.active.data
    islands = uv_islands(me)
    island_verts: dict[int, set[int]] = {}
    for poly in me.polygons:
        island_verts.setdefault(islands[poly.index], set()).update(poly.vertices)
    tris: dict[int, list] = {mats[body]: [], mats[head]: []}
    for poly in me.polygons:
        if poly.material_index not in tris:
            continue
        loops = list(poly.loop_indices)
        verts = [me.loops[li].vertex_index for li in loops]
        c = int(vclass[verts].sum(axis=0).argmax())
        h = (float(z[verts].mean()) - z_lo) / max(z_hi - z_lo, 1e-6)
        uvs = np.array([tuple(uv_layer[li].uv) for li in loops])
        for j in range(1, len(loops) - 1):
            tris[poly.material_index].append((uvs[[0, j, j + 1]], c, h, islands[poly.index], poly.index))

    body_cls, body_h, body_isl, _ = raster(tris[mats[body]], SIZE)
    head_cls, head_h, head_isl, head_poly = raster(tris[mats[head]], SIZE)
    body_px = pixels(base_image(me.materials[body]), SIZE)[..., :3]
    head_px = pixels(base_image(me.materials[head]), SIZE)[..., :3]

    # The skin's colour, from the hands (always bare).
    hands = body_px[body_cls == KEEP_HAND]
    skin = np.median(hands, axis=0) if len(hands) > 50 else np.median(head_px[head_cls == HEAD], axis=0)

    # ---- clothes on the body texture ----
    cloth_area = (body_cls == TOP) | (body_cls == BOTTOM)
    top_weight = np.zeros((SIZE, SIZE), dtype=np.float32)
    # Each piece of the UV layout is one garment, or two (a shirt and the
    # trousers' waistband), so decide per piece: all top, all bottom, or
    # split by colour, the colour cluster going with the bones most of its
    # texels move with.
    for isl in np.unique(body_isl[cloth_area]):
        sel = cloth_area & (body_isl == isl)
        is_top = body_cls[sel] == TOP
        share = float(is_top.mean())
        if share > 0.8 or share < 0.2:
            top_weight[sel] = 1.0 if share > 0.5 else 0.0
            continue
        colours = lab(body_px[sel])
        label, centres = kmeans(colours, 2)
        if np.linalg.norm(centres[0] - centres[1]) < 12:
            top_weight[sel] = is_top  # one colour all over: split by the bones
            continue
        w = np.zeros(len(label), dtype=np.float32)
        for i in range(2):
            if (label == i).any():
                w[label == i] = 1.0 if is_top[label == i].mean() > 0.5 else 0.0
        top_weight[sel] = w
    cloth = (1 - skin_likeness(body_px, skin)) * cloth_area
    lightness = lab(body_px)[..., 0]
    body_mask = np.zeros((SIZE, SIZE, 3), dtype=np.float32)
    kept = {}  # what the detail rule left alone, per garment
    for ch, w in ((0, cloth * top_weight), (1, cloth * (1 - top_weight))):
        g = garment(lightness, body_px, w)
        body_mask[..., ch] = w * g
        kept[ch] = w * (1 - g)

    # ---- hair and collar on the head texture ----
    on_head = head_cls == HEAD
    # the face's own skin (painted separately from the hands, often a shade
    # apart): the middle of the face, between the mouth and the eyes, where
    # it's roughly skin-coloured (which leaves out locks at the sides)
    mid_face = on_head & (head_h > 0.25) & (head_h < 0.42) & (colour_distance(head_px, skin) < 25)
    face_skin = np.median(head_px[mid_face], axis=0) if mid_face.sum() > 50 else skin
    head_mask = np.zeros((SIZE, SIZE, 3), dtype=np.float32)
    # the neckline: faces on the spine (hair over the shoulders is taken out
    # again below)
    collar = head_cls == TOP
    # (generous with skin: a neck in shadow is often far off the face's colour)
    head_mask[collar, 0] = (1 - skin_likeness(head_px, face_skin, 16, 26))[collar]

    hair_cards = None
    hair_ref = None
    if hair is not None and hair_too:
        hp = pixels(base_image(me.materials[hair]), 256)
        opaque = hp[..., 3] > 0.5
        if opaque.sum() > 100:
            hair_cards = hp[..., :3][opaque]
            hair_ref = np.median(hair_cards, axis=0)
    crown = on_head & (head_h >= np.quantile(head_h[on_head], 0.85)) if on_head.any() else on_head
    if hair_ref is None and hair_too and crown.sum() > 50:
        hair_ref = np.median(head_px[crown], axis=0)  # no cards: the colour painted on the crown
    # Hair is told from skin by colour, so it only works when the two are
    # clearly apart (dark or red hair; not fair hair on fair skin, or a bald
    # crown). Otherwise the hair keeps its colour, cards and all.
    if hair_ref is not None and float(colour_distance(hair_ref, face_skin)) > 15:
        d_skin = colour_distance(head_px, face_skin)
        d_hair = colour_distance(head_px, hair_ref)
        # long hair lies on the shoulders, so it may be on spine faces too
        hairy = ((on_head & (head_h >= 0.04)) | collar)
        # nearer the hair than the skin, and not some other colour altogether
        likely = np.where(hairy, smoothstep(-2, 6, d_skin - d_hair) * (1 - smoothstep(22, 34, d_hair)), 0)
        # Only hair that joins up with the crown: brows, lashes, nostrils
        # and the shadows round the eyes are dark too, but stand apart.
        reach = grow(crown & (likely > 0.5), likely > 0.3)
        # Locks cut out as their own pieces of the texture (long hair over
        # the shoulders) don't join the crown there, but they do on the
        # model: add any piece that is nearly all hair and shares corners with
        # hair already found (a dark top at the neck, or the inside of the
        # mouth, joins skin instead).
        pieces = {int(i): hairy & (head_isl == i) for i in np.unique(head_isl[hairy])}
        hair_like = {i: sel.sum() > 30 and (likely[sel] > 0.5).mean() > 0.8 for i, sel in pieces.items()}
        # the corners of the polygons found so far that are mostly hair
        polys = head_poly[reach]
        counts = np.bincount(polys, minlength=len(me.polygons))
        totals = np.bincount(head_poly[head_poly >= 0], minlength=len(me.polygons))
        hair_verts = {v for p in np.nonzero(counts > 0.5 * np.maximum(totals, 1))[0] for v in me.polygons[p].vertices}
        grew = True
        while grew:
            grew = False
            for i in pieces:
                if hair_like[i] and not (reach & pieces[i]).any() and island_verts[i] & hair_verts:
                    reach |= pieces[i] & (likely > 0.3)
                    hair_verts |= island_verts[i]
                    grew = True
        head_mask[..., 2] = likely * dilate(reach[..., None].astype(np.float32), reach, 2)[..., 0]
        head_mask[..., 0] *= 1 - head_mask[..., 2]
    else:
        hair_ref = hair_cards = None
    if hair_ref is not None:
        # Long hair down the back is painted on the body texture too, where
        # the top's detail rule left it alone (dark on a light top). Only
        # high on the back, and only what the top didn't already take.
        b_skin = colour_distance(body_px, skin)
        b_hair = colour_distance(body_px, hair_ref)
        hair_like = smoothstep(-2, 6, b_skin - b_hair) * (1 - smoothstep(10, 20, b_hair))
        body_mask[..., 2] = kept[0] * hair_like * smoothstep(-0.6, -0.4, body_h)

    body_mask = dilate(body_mask, body_cls >= 0)
    head_mask = dilate(head_mask, head_cls >= 0)

    def mean_lum(px: np.ndarray, w: np.ndarray) -> float | None:
        total = float(w.sum())
        if total < 20:
            return None
        return round(float((luminance(px) * w).sum() / total), 4)

    lum = {
        "top": mean_lum(body_px, body_mask[..., 0]),
        # the neckline on the head texture is often another garment (a dark
        # top under a jacket), so it keeps its own average
        "collar": mean_lum(head_px, head_mask[..., 0]),
        "bottom": mean_lum(body_px, body_mask[..., 1]),
        "hair": mean_lum(head_px, head_mask[..., 2]) if hair_ref is not None else None,
        "backHair": mean_lum(body_px, body_mask[..., 2]) if hair_ref is not None else None,
        "hairCards": round(float(luminance(hair_cards).mean()), 4) if hair_cards is not None else None,
    }

    out = np.concatenate([body_mask, head_mask], axis=1)
    img = bpy.data.images.new(out_png.stem, SIZE * 2, SIZE, alpha=False)
    img.colorspace_settings.name = "Non-Color"
    rgba = np.concatenate([out, np.ones((SIZE, SIZE * 2, 1), dtype=np.float32)], axis=2)
    img.pixels.foreach_set(rgba.astype(np.float32).ravel())
    out_png.parent.mkdir(parents=True, exist_ok=True)
    img.filepath_raw = str(out_png)
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)
    return {
        "mask": out_png.name,
        "materials": {"body": body, "head": head, **({"hair": hair} if hair and hair_cards is not None else {})},
        "lum": {k: v for k, v in lum.items() if v is not None},
    }
