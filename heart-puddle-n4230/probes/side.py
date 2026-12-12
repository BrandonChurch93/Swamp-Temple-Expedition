# Scratch: three stills laid beside each other, unmarked (no line, no mark, no text on any picture; a plain gap between them).
# use: python3 side.py <before.png> <after.png> <S12.png> <out-stem>
import sys
from PIL import Image
before, after, s12, stem = sys.argv[1:5]
ims = [Image.open(p).convert('RGB') for p in (before, after, s12)]
assert all(i.size == (2720, 1530) for i in ims), [i.size for i in ims]
GAP = 24
half = [i.resize((1360, 765), Image.LANCZOS) for i in ims]
wide = Image.new('RGB', (3 * 1360 + 2 * GAP, 765), (0, 0, 0))
for k, h in enumerate(half): wide.paste(h, (k * (1360 + GAP), 0))
wide.save(stem + '.side-by-side.half.jpg', quality=90)
BOX = (560, 1230, 2240, 1530)  # the pool's part of the picture, whole size
crops = [i.crop(BOX) for i in ims]
w, h = crops[0].size
tall = Image.new('RGB', (w, 3 * h + 2 * GAP), (0, 0, 0))
for k, c in enumerate(crops): tall.paste(c, (0, k * (h + GAP)))
tall.save(stem + '.pool-one-over-the-other.jpg', quality=92)
print('wrote', wide.size, tall.size)
