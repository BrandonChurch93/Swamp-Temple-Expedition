# Lays pictures side by side, row under row, edge to edge: nothing is drawn on them, no mark, no line, no word.
# usage: pair.py <out.png> <tile width px, or 0 for full size> <row> [<row> ...]; a row is paths joined by '|';
# a path may end in @x0,y0,x1,y1 (a cut of the picture, in its own points).
import sys, hashlib
from PIL import Image
out, across, rows = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
def tile(spec):
    path, _, cut = spec.partition('@')
    picture = Image.open(path).convert('RGB')
    if cut: picture = picture.crop(tuple(int(n) for n in cut.split(',')))
    if across: picture = picture.resize((across, round(picture.height * across / picture.width)), Image.LANCZOS)
    return picture
laid = [[tile(spec) for spec in row.split('|')] for row in rows]
wide = max(sum(p.width for p in row) for row in laid); high = sum(max(p.height for p in row) for row in laid)
sheet = Image.new('RGB', (wide, high)); y = 0
for row in laid:
    x = 0
    for p in row: sheet.paste(p, (x, y)); x += p.width
    y += max(p.height for p in row)
sheet.save(out)
print(out, sheet.size, hashlib.sha256(open(out, 'rb').read()).hexdigest())
