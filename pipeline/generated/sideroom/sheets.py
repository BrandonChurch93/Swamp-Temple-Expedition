"""python3 pipeline/generated/sideroom/sheets.py [<out folder>]

The two colour sheets of the skeleton in the side room (area 7a) and the one of the moss on its walls (`moss`, below:
`moss-cushion-green.colour.png`), drawn by this code alone (no picture is generated and no service is called; the same
bytes from every run):

  khaki-cloth-grey-olive.colour.png   his jacket and trousers: old drill cloth, grey olive, with stains and a faint weave;
  bone-old-stained.colour.png         his bones: old bone, grey tan, with brown stains, pits and thin cracks along the shaft.

Why (the near builder's take 2 of the skeleton, Dec 8, 2026; the lead's ruling of 5:11 PM MT passed on in the deputy's note
n3200: `the jacket grey olive with pockets`, counted by the crop's fine detail and its red less blue): the look's own colours
for `khaki-cloth` and `bone` are a yellow khaki and a pale ivory, each one flat colour, and the maker's tone can only darken
them; beside Picture 11 the cloth is a grey olive and the bone a stained grey tan, both full of small marks. A colour sheet
stands in the place of the look's colour for the file whose row names it (`mapsByFile` of public/models/sideroom/models.json:
the skeleton's file alone; the bedroll and the hat keep the look's khaki), so no key of the look is touched.

Each sheet tiles (every wave in it has a whole count of turns across the sheet), holds no light, shadow, moss or wet, and is
256 points wide for one metre of the shape's own unwrap.
"""
import math
import os
import sys

import numpy as np
from PIL import Image

SIZE = 256
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'public', 'models', 'sideroom')
CLOTH = (0.4, 0.445, 0.45)   # take 4 (the lead's word of 7:07 PM MT, Dec 8, 2026: `far more orange than its picture`): a grey green with its blue over its red, since the room's light is warm (0.43, 0.465, 0.415 before). Before that: sRGB, 0 to 1: grey olive, about as bright as the look's khaki, its red and blue all but level (a first sheet, 0.455, 0.47, 0.385, still drew yellow under the room's warm light: the still k270)
BONE = (0.7, 0.7, 0.695)      # take 4 (the lead's word of 7:07 PM MT, Dec 8, 2026: `ribs curved and bone-pale`): pale and all but grey (0.6, 0.57, 0.505 before; under the room's warm light that drew orange: the still k277). Before that: sRGB, 0 to 1: grey tan; the look's ivory is 0.74, 0.69, 0.58 (a first sheet, 0.6, 0.555, 0.475 with stronger stains, drew orange and spotted on the skull: the still k272)


def waves(rng, lo, hi, count):
    """A field of `count` waves, each with a whole count of turns each way, the greater of the two between `lo` and `hi`: it tiles."""
    y, x = np.mgrid[0:SIZE, 0:SIZE] / SIZE
    out = np.zeros((SIZE, SIZE))
    for _ in range(count):
        fx, fy = int(rng.integers(-hi, hi + 1)), int(rng.integers(-hi, hi + 1))
        if max(abs(fx), abs(fy)) < lo:
            fx = lo if rng.random() < 0.5 else fx
            fy = fy if max(abs(fx), abs(fy)) >= lo else lo
        out += rng.uniform(0.4, 1.0) * np.cos(2 * math.pi * (fx * x + fy * y) + rng.uniform(0, 2 * math.pi))
    return out / max(1e-9, np.abs(out).max())


def save(rgb, name, folder):
    out = os.path.join(folder, name)
    Image.fromarray((np.clip(rgb, 0.0, 1.0) * 255.0 + 0.5).astype(np.uint8), 'RGB').save(out, optimize=True)
    print(name, os.path.getsize(out), 'B; mean', [round(float(v), 1) for v in (np.clip(rgb, 0, 1) * 255).reshape(-1, 3).mean(0)])


def cloth(folder):
    rng = np.random.default_rng(7)
    y, x = np.mgrid[0:SIZE, 0:SIZE]
    broad = waves(rng, 1, 3, 10)                       # stains a hand wide and more
    mid = waves(rng, 5, 14, 24)                        # mottle of a few centimetres
    small = waves(rng, 20, 60, 60)                     # wear and dirt of a finger's width
    twill = np.cos(2 * math.pi * (x + y) / 4.0)        # the drill's slanted rib, 64 ribs across the sheet
    thread = np.cos(2 * math.pi * x / 2.0) * 0.5 + np.cos(2 * math.pi * y * 43 / SIZE) * 0.5   # threads both ways
    grit = rng.uniform(-1.0, 1.0, (SIZE, SIZE))        # dust, point by point
    # Take 3 (the lead's word of 6:15 PM MT, Dec 8, 2026: `the cloth's folds as form with less mottling`): the stains, the mottle and the wear fainter (0.13, 0.1, 0.13 before), the darker patches too (0.35 before); the weave and the dust stay.
    tone = 1.0 + 0.07 * broad + 0.04 * mid + 0.06 * small + 0.022 * twill + 0.02 * thread + 0.06 * grit   # take 4: the dust fainter (0.11 before: it drew as speckle on the cloth in the still k277), so that the folds are read and not the grain. the rib and the threads faint (at 0.06 and 0.03 the cloth drew as a coarse net in the still k270)
    tone = tone * (1.0 - 0.15 * np.clip(broad * mid - 0.25, 0.0, 1.0) / 0.75)   # a few darker patches where both fall together
    warm = 0.03 * waves(rng, 1, 4, 8)                  # a stain is a little browner, clean cloth a little greener
    save(np.stack([CLOTH[0] * tone * (1.0 + warm), CLOTH[1] * tone, CLOTH[2] * tone * (1.0 - warm)], axis=-1), 'khaki-cloth-grey-olive.colour.png', folder)


def bone(folder):
    rng = np.random.default_rng(23)
    y, x = np.mgrid[0:SIZE, 0:SIZE]
    broad = waves(rng, 1, 4, 12)                       # stains of a hand's width
    small = waves(rng, 16, 50, 60)                     # blotches of a finger's width
    grit = rng.uniform(0.0, 1.0, (SIZE, SIZE))
    pits = (grit > 0.975).astype(float)                # pores, a point each (take 4: fewer, 0.93 before, and fainter, 0.38 before: they drew as dots on the skull in the still k277)
    crack = (np.abs(np.sin(math.pi * (x * 9.0 / SIZE * 2.0 + 0.35 * small))) < 0.035).astype(float)   # thin cracks along the shaft, wavering
    tone = (1.0 + 0.11 * broad + 0.07 * small + 0.06 * (grit - 0.5)) * (1.0 - 0.25 * pits) * (1.0 - 0.3 * crack)
    stain = np.clip(0.5 - 0.5 * broad - 0.35 * small, 0.0, 1.0)   # where it is darker it is browner
    save(np.stack([BONE[0] * tone * (1.0 + 0.05 * stain), BONE[1] * tone * (1.0 - 0.03 * stain), BONE[2] * tone * (1.0 - 0.07 * stain)], axis=-1), 'bone-old-stained.colour.png', folder)


MOSS = (0.19, 0.245, 0.105)   # sRGB, 0 to 1: a grey green about as bright as the room's stone (take 2: 0.125, 0.165, 0.075 under the look's row `fern` drew near black: the still k283). Before that: a dark grey green, darker than the room's stone (the look's `wet-wall-block-stone` is 0.22, 0.235, 0.24), its tips half again as bright (take 1: 0.2, 0.27, 0.09 under the look's row `vine-leaf` drew as bright leaves: the still k282)


def moss(folder):
    """The moss cushions on the side room's walls, jambs, floor and slab (the near builder's take of Dec 8, 2026; the deputy's notes
    n3284, point 2, and n3286; S11): `moss-cushion-green.colour.png`, 128 points wide for 0.16 m of a face, named for the material
    `fern` in the folder's `maps` (no other file of the folder wears that surface), so no key of the look is touched. Tufts with
    dark gaps between them, fine fibres, paler yellower tips, browner broad patches."""
    n = 128
    rng = np.random.default_rng(31)
    y, x = np.mgrid[0:n, 0:n] / n

    def field(lo, hi, count):
        out = np.zeros((n, n))
        for _ in range(count):
            fx, fy = int(rng.integers(-hi, hi + 1)), int(rng.integers(-hi, hi + 1))
            if max(abs(fx), abs(fy)) < lo:
                fx = lo
            out += rng.uniform(0.4, 1.0) * np.cos(2 * math.pi * (fx * x + fy * y) + rng.uniform(0, 2 * math.pi))
        return out / max(1e-9, np.abs(out).max())

    broad = field(1, 3, 8)                             # patches of a hand's width
    tuft = field(5, 12, 40)                            # tufts of a finger's width
    fibre = field(16, 40, 80)                          # fibres, a few points each
    grit = rng.uniform(0.0, 1.0, (n, n))
    tone = 1.0 + 0.2 * broad + 0.36 * tuft + 0.3 * fibre + 0.3 * (grit - 0.5)
    tone = tone * (1.0 - 0.55 * (tuft < -0.45))        # dark gaps between the tufts
    tips = np.clip(tuft + 0.6 * fibre - 0.4, 0.0, 1.0)  # a tuft's tips are paler and yellower
    dry = np.clip(0.5 + 0.5 * broad, 0.0, 1.0)         # broad patches a little browner
    save(np.stack([MOSS[0] * tone * (1.0 + 0.5 * tips + 0.25 * dry), MOSS[1] * tone * (1.0 + 0.4 * tips), MOSS[2] * tone * (1.0 + 0.1 * tips - 0.2 * dry)], axis=-1), 'moss-cushion-green.colour.png', folder)


if __name__ == '__main__':
    target = sys.argv[1] if len(sys.argv) > 1 else OUT
    cloth(target)
    bone(target)
    moss(target)
