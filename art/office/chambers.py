"""Chambers: a judge's rooms at the Carrow courthouse, for Bench mode
(docs/BENCH.md section 8). Not a build of its own: the three versions are
the office shells dressed again, as the Crown's offices reuse the defence
rooms.

    python3 art/office/stage2.py --chambers            "chambers1", the Provincial Court
    python3 art/office/stage3.py --chambers            "chambers2", the Court of King's Bench
    python3 art/office/stage3.py --chambers --appeal   "chambers3", the Court of Appeal

Each is a step up: a small beige room with a glass front onto the corridor,
then a corner office high in the courthouse tower, then the same corner in
walnut and limestone. What changes from the lawyer's office:

  - the record wall becomes a bookcase of bound judgments: the game shelves
    one volume for each judgment on the bench record (the manifest's
    `judgments`: a slot per volume, filled in order, and the way the
    bookcase faces);
  - the case board goes (a judge doesn't build a case): a print takes its
    place in the small room, a gown on a valet stand in the corner offices
    (King's Bench and the Court of Appeal are robed courts; the Provincial
    Court sits in suits);
  - the arms of Northmark, and a brass name plate by the door.

The mementos from the lawyer's career keep their shelf.

The helpers here draw in a wall's own frame: `m` puts the piece's local
origin on the wall at floor level, local x along the wall (left to right as
you face it), local y out into the room, z up.
"""

from __future__ import annotations

import math
import random

from mathutils import Matrix, Vector

import kit

# Materials the chambers dressing adds to a room's own.
MATERIALS: dict[str, dict] = {
    "gown": {"color": "#18181a", "roughness": 0.8},
    "tabs": {"color": "#f1efe8", "roughness": 0.85},
    "bronze": {"color": "#9a7444", "roughness": 0.4},
    "silver": {"color": "#c9ccd1", "roughness": 0.3},
    "brass": {"color": "#b8913f", "roughness": 0.3},
    "file_red": {"color": "#9b2f2a", "roughness": 0.6},
    # the reports on the bottom shelf, in their sets
    "report_a": {"color": "#2c3a52", "roughness": 0.6},
    "report_b": {"color": "#6b2d27", "roughness": 0.6},
    "report_c": {"color": "#1d2433", "roughness": 0.6},
    "report_gilt": {"color": "#b39352", "roughness": 0.35},
}

# A bound judgment, as the game draws it (game/render/office.ts): width
# along the shelf, height, depth into the shelf. The slots are spaced for it.
VOLUME = (0.042, 0.27, 0.22)
SLOT_PITCH = 0.047


def wall_frame(origin: tuple[float, float, float], into_room: tuple[float, float]) -> Matrix:
    """A wall's own frame: origin on the wall at floor level, local y along
    `into_room` (a unit vector in the floor plane), z up, and local x the
    way that keeps the frame right-handed (so faces wind outward): right to
    left as you stand in the room facing the wall."""
    ny = Vector((into_room[0], into_room[1], 0.0)).normalized()
    nx = Vector((ny.y, -ny.x, 0.0))
    return Matrix(
        (
            (nx.x, ny.x, 0, origin[0]),
            (nx.y, ny.y, 0, origin[1]),
            (0, 0, 1, origin[2]),
            (0, 0, 0, 1),
        )
    )


def _slab(b: kit.Builder, mat: str, x: tuple[float, float], y: tuple[float, float], z: tuple[float, float], m: Matrix) -> None:
    """A box from local min/max corners, moved by m (a right-handed frame)."""
    b.prism(mat, [(x[0], y[0]), (x[1], y[0]), (x[1], y[1]), (x[0], y[1])], z[1] - z[0], m @ Matrix.Translation((0, 0, z[0])))


def judgments_case(
    b: kit.Builder,
    m: Matrix,
    length: float,
    wood: str,
    *,
    depth: float = 0.34,
    shelves: tuple[float, ...] = (0.05, 0.42, 0.79, 1.16, 1.53),
    top: float = 1.92,
    judgment_shelves: int = 3,
    seed: int = 7,
) -> list[tuple[float, float, float]]:
    """A bookcase against a wall, `length` long, centred on m's origin.
    Bound law reports fill the bottom shelves; the top `judgment_shelves`
    are left for the game's bound judgments. Returns the slot for each
    volume (world, Blender metres: the middle of the volume's bottom, its
    spine flush with the shelf front), filled top shelf first, left to
    right as you face the case."""
    half = length / 2
    # the carcass: sides, top, a back panel and the shelves
    for x in (-half, half - 0.025):
        _slab(b, wood, (x, x + 0.025), (0.0, depth), (0.0, top), m)
    _slab(b, wood, (-half, half), (0.0, depth), (top - 0.03, top), m)
    _slab(b, wood, (-half + 0.025, half - 0.025), (0.0, 0.012), (0.0, top - 0.03), m)
    for z in shelves:
        _slab(b, wood, (-half + 0.025, half - 0.025), (0.012, depth), (z - 0.025, z), m)
    # a plinth
    _slab(b, wood, (-half, half), (depth - 0.02, depth), (0.0, shelves[0] - 0.025), m)

    rng = random.Random(seed)
    fill = len(shelves) - judgment_shelves
    for z in shelves[:fill]:
        x = -half + 0.04
        mat = rng.choice(["report_a", "report_b", "report_c"])
        while x < half - 0.07:
            w = rng.uniform(0.045, 0.06)
            h = rng.uniform(0.27, 0.3)
            if rng.random() < 0.12:
                mat = rng.choice(["report_a", "report_b", "report_c"])
            _slab(b, mat, (x, x + w), (0.04, depth - 0.02), (z, z + h), m)
            # two gilt bands on each spine
            for gz in (0.04, h - 0.06):
                _slab(b, "report_gilt", (x + 0.004, x + w - 0.004), (depth - 0.021, depth - 0.018), (z + gz, z + gz + 0.012), m)
            x += w + 0.003

    slots: list[tuple[float, float, float]] = []
    for z in reversed(shelves[fill:]):
        n = int((length - 0.1) // SLOT_PITCH)
        x0 = -(n - 1) * SLOT_PITCH / 2
        # local x runs right to left as you face the case: count down it
        for i in reversed(range(n)):
            p = m @ Vector((x0 + i * SLOT_PITCH, depth - 0.02 - VOLUME[2] / 2, z + 0.002))
            slots.append((round(p.x, 4), round(p.y, 4), round(p.z, 4)))
    return slots


def robe_stand(b: kit.Builder, m: Matrix) -> None:
    """A judge's gown on a walnut valet stand, its front to local +y: a
    cross base, a post, a shoulder bar, the black gown hanging from it with
    full sleeves, and the white tabs at the neck."""
    # base and post
    for ang in (0, 90):
        _slab(b, "walnut", (-0.22, 0.22), (-0.025, 0.025), (0.0, 0.04), m @ Matrix.Rotation(math.radians(ang), 4, "Z"))
    _slab(b, "walnut", (-0.02, 0.02), (-0.02, 0.02), (0.04, 1.62), m)
    _slab(b, "walnut", (-0.23, 0.23), (-0.03, 0.03), (1.56, 1.6), m)
    # the gown: a long trapezoid front and back, a little proud of the bar
    face = m @ Matrix.Translation((0, 0.035, 0)) @ Matrix.Rotation(math.radians(90), 4, "X")
    outline = [(-0.36, 0.25), (0.36, 0.25), (0.27, 1.5), (0.1, 1.58), (-0.1, 1.58), (-0.27, 1.5)]
    b.prism("gown", outline, 0.1, face)
    # the sleeves, hanging in front either side
    for side in (-1, 1):
        sleeve = [(-0.09, 0.0), (0.09, 0.0), (0.07, 0.62), (-0.06, 0.62)]
        place = m @ Matrix.Translation((side * 0.29, 0.06, 0.8)) @ Matrix.Rotation(math.radians(side * 6), 4, "Y") @ Matrix.Rotation(math.radians(90), 4, "X")
        b.prism("gown", sleeve, 0.12, place)
    # the yoke's open neck and the two white tabs
    _slab(b, "tabs", (-0.06, 0.06), (0.04, 0.05), (1.47, 1.55), m)
    for x in (-0.028, 0.004):
        _slab(b, "tabs", (x, x + 0.024), (0.05, 0.056), (1.33, 1.48), m)


def arms(b: kit.Builder, m: Matrix, scale: float) -> None:
    """The arms of Northmark on a wall, centred on m's origin (its height is
    the arms' centre): bronze shield, silver river and star."""
    from corner import shield_outline, star, wave_band

    # the arms are drawn with x across, y up, extruded along z: turn them so
    # x reads left to right from the room (local -x), y points up and z out
    # of the wall (local +y), still right-handed
    place = m @ Matrix(((-1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1))) @ Matrix.Scale(scale, 4)
    b.prism("bronze", shield_outline(), 0.04, place)
    b.prism("silver", wave_band(-0.12, 0.06, 0.035), 0.05, place)
    b.prism("silver", star(0.2, 0.08), 0.05, place @ Matrix.Translation((0, 0.28, 0)))


def print_frame(b: kit.Builder, m: Matrix, w: float, h: float, bands: tuple[str, ...]) -> None:
    """A framed print on a wall, centred on m's origin (its height the print's
    centre): a thin dark frame round a pale mount and bands of colour."""
    _slab(b, "black", (-w / 2, w / 2), (0.0, 0.03), (-h / 2, h / 2), m)
    _slab(b, "art_c", (-w / 2 + 0.03, w / 2 - 0.03), (0.03, 0.034), (-h / 2 + 0.03, h / 2 - 0.03), m)
    bh = (h - 0.2) / len(bands)
    for i, mat in enumerate(bands):
        z = -h / 2 + 0.1 + i * bh
        _slab(b, mat, (-w / 2 + 0.1, w / 2 - 0.1), (0.034, 0.037), (z + 0.01, z + bh - 0.01), m)


def manifest_judgments(slots: list[tuple[float, float, float]], into_room: tuple[float, float]) -> dict:
    """The manifest's `judgments`: three.js slots, the way the volumes face
    (their spines), and the size the slots were spaced for."""
    return {
        "slots": [kit.to_three(p) for p in slots],
        "normal": kit.to_three((into_room[0], into_room[1], 0.0)),
        "size": list(VOLUME),
    }
