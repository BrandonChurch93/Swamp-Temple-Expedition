# Scratch: the same part of two stills side by side, unmarked, a dark gutter between.
import sys
from PIL import Image
a, b, out = sys.argv[1], sys.argv[2], sys.argv[3]
box = tuple(int(v) for v in sys.argv[4:8])
scale = int(sys.argv[8]) if len(sys.argv) > 8 else 2
ims = [Image.open(p).convert('RGB').crop(box) for p in (a, b)]
ims = [im.resize((im.width * scale, im.height * scale), Image.LANCZOS) for im in ims]
w, h = ims[0].size
sheet = Image.new('RGB', (w * 2 + 20, h), (0, 0, 0))
sheet.paste(ims[0], (0, 0)); sheet.paste(ims[1], (w + 20, 0))
sheet.save(out)
