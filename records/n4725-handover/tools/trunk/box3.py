# Three crops side by side, unmarked: one box (px of 2720 x 1530) of a first still, of a second still and of S12. Nothing is drawn on them.
#   python3 box3.py <ABS still a> <ABS still b> <ABS out jpg> <left> <top> <right> <bottom> [times]
import sys
from PIL import Image
S12 = '/home/user/workspace/ste/out/work/wt-far2/references/approved/Swamp Temple Expedition - SR3 12 Heart Fix - 2720x1530.png'
B = tuple(int(v) for v in sys.argv[4:8]); T = float(sys.argv[8]) if len(sys.argv) > 8 else 1.0
out = []
for p in (sys.argv[1], sys.argv[2], S12):
    im = Image.open(p).convert('RGB'); k = im.size[0] / 2720; c = im.crop(tuple(round(v * k) for v in B))
    out.append(c.resize((round((B[2] - B[0]) * T), round((B[3] - B[1]) * T)), Image.LANCZOS))
Wd = sum(c.size[0] for c in out); pic = Image.new('RGB', (Wd, out[0].size[1])); x = 0
for c in out: pic.paste(c, (x, 0)); x += c.size[0]
pic.save(sys.argv[3], quality=90); print(pic.size)
