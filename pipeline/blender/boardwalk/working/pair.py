# Two pictures side by side, unmarked: each cut to the same box of its own frame (parts of width and height, from the top left), scaled to one height, a plain gap between. No line, no mark.
import sys
from PIL import Image
a, b, out = sys.argv[1], sys.argv[2], sys.argv[3]
def box(s): return [float(v) for v in s.split(',')] if s != '-' else None
ba, bb = box(sys.argv[4]), box(sys.argv[5]); H = int(sys.argv[6]) if len(sys.argv) > 6 else 700
def cut(path, bx):
    im = Image.open(path).convert('RGB'); w, h = im.size
    if bx: im = im.crop((round(bx[0] * w), round(bx[2] * h), round(bx[1] * w), round(bx[3] * h)))
    return im.resize((round(im.size[0] * H / im.size[1]), H), Image.LANCZOS)
A, Bm = cut(a, ba), cut(b, bb); gap = 16
sheet = Image.new('RGB', (A.size[0] + gap + Bm.size[0], H), (255, 255, 255)); sheet.paste(A, (0, 0)); sheet.paste(Bm, (A.size[0] + gap, 0)); sheet.save(out, quality=88); print(out, sheet.size)
