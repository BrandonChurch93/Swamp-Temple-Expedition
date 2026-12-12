# What stands at the white bar (rows 529..531, cols 585..732 of escape.test), by code (note n4479, point 2).
# Every triangle of the named made files whose cast corners' box meets the bar's box is listed by its file:
# how many, how far from the eye, how high in the world. No build, no draw; nothing is laid on a picture.
import sys, glob, os, numpy as np
exec(open('out/work/escape-edge/cast.py').read().split("BOX = {")[0].replace("J = json.load(open(sys.argv[1]))", "J = json.load(open('out/work/escape-boil/main-fb5b11846.escape.test.preview.json'))"))
R0, R1, C0, C1 = [int(v) for v in sys.argv[1:5]]
rows = []
for fn in sorted(sys.argv[5:]):
    try: meshes = load(fn)
    except AssertionError as e: print('not read (%s): %s' % (e, os.path.basename(fn))); continue
    for name, pos, tri, mat in meshes:
        c = cast(pos)[tri]; ok = (c[:, :, 2] > 0.2).all(1)
        hit = ok & (c[:, :, 1].max(1) >= R0) & (c[:, :, 1].min(1) <= R1) & (c[:, :, 0].max(1) >= C0) & (c[:, :, 0].min(1) <= C1)
        # only triangles small enough to lie at the bar, not walls that span it: their cast box under 60 rows high
        small = hit & ((c[:, :, 1].max(1) - c[:, :, 1].min(1)) < 60)
        if small.any():
            w = pos[tri[small]]; d = c[small][:, :, 2]
            rows.append((d.min(), '%s | %s | %d triangles (%d of any height) | from the eye %.2f..%.2f m | y %.2f..%.2f | z %.2f..%.2f' % (os.path.basename(fn)[:52], mat.get('name', '')[:28], small.sum(), hit.sum(), d.min(), d.max(), w[:, :, 1].min(), w[:, :, 1].max(), w[:, :, 2].min(), w[:, :, 2].max())))
for _, line in sorted(rows): print(line)
