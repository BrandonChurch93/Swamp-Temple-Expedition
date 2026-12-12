# Cuts the same plain rectangle out of two stills of one view and lays the two cuts side by side on a plain ground, the first at the left.
# Nothing is drawn on either: no line, number, cell or ruler.   python3 crop_pair.py <before.png> <after.png> <x0> <y0> <x1> <y1> <out.png>
import sys
from PIL import Image
a, b, x0, y0, x1, y1, out = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7]), sys.argv[7]
A = Image.open(a).convert('RGB'); B = Image.open(b).convert('RGB'); assert A.size == B.size, (A.size, B.size)
ca, cb = A.crop((x0, y0, x1, y1)), B.crop((x0, y0, x1, y1)); gap = 24
sheet = Image.new('RGB', (ca.width * 2 + gap * 3, ca.height + gap * 2), (32, 32, 32)); sheet.paste(ca, (gap, gap)); sheet.paste(cb, (gap * 2 + ca.width, gap)); sheet.save(out)
diff = sum(1 for p, q in zip(ca.getdata(), cb.getdata()) if p != q)
print('wrote', out, sheet.size, 'pixels of the cut that differ', diff, 'of', ca.width * ca.height)
