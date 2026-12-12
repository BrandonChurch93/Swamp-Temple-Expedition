# pairs.py <left picture> <right picture> <out jpg>: the two pictures side by side, unmarked, each made small by a plain downscale;
# nothing is drawn on either. The sizes are read by code and printed.
import sys
from PIL import Image
HALF_W = 646
def small(path):
    im = Image.open(path).convert('RGB'); w, h = im.size
    out = im.resize((HALF_W, round(h * HALF_W / w)), Image.LANCZOS)
    print(f'{path}: {w} by {h} -> {out.size[0]} by {out.size[1]}')
    return out
a, b = small(sys.argv[1]), small(sys.argv[2])
h = min(a.size[1], b.size[1])
pair = Image.new('RGB', (a.size[0] + b.size[0], h))
pair.paste(a.crop((0, 0, a.size[0], h)), (0, 0)); pair.paste(b.crop((0, 0, b.size[0], h)), (a.size[0], 0))
pair.save(sys.argv[3], quality=92)
print(f'{sys.argv[3]}: {Image.open(sys.argv[3]).size[0]} by {Image.open(sys.argv[3]).size[1]}')
