# Scratch (never in the repo): for rows of one tier's folder, counts by code the differing px of the before and
# after stills that lie ON the animal (its id colour in the before or the after ids still, 2 px of edge allowed,
# the lead's test of n3391) and OFF it, with the box of those off it as numbers. No picture is marked or written.
# usage: python3 proof-onanimal.py <folder with before/ and after/> <ste tree> <commit of the parts file> <row...>
import sys, json, os, subprocess
import numpy as np
from PIL import Image
root, S, C, rows = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
parts = json.loads(subprocess.check_output(['git', '-C', S, 'show', C + ':src/creatures/spider/parts.json']))
names = [p['id'] for p in parts['parts']]
def colour(name):                       # as colourOfName of src/core/standins.ts: FNV-1a over the letters
    h = 0x811c9dc5
    for ch in name:
        h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return [0.25 + 0.75 * ((h >> s) & 0xff) / 255 for s in (0, 8, 16)]
srgb = lambda v: 12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055
cands = {}
for n in names:
    c = colour(n)
    cands[n + ' as written'] = [round(255 * v) for v in c]
    cands[n + ' as shown'] = [round(255 * srgb(v)) for v in c]
def grow(m, k):                         # m grown by k px each way
    out = m.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            sh = np.zeros_like(m)
            ys = slice(max(dy, 0), m.shape[0] + min(dy, 0)); yd = slice(max(-dy, 0), m.shape[0] + min(-dy, 0))
            xs = slice(max(dx, 0), m.shape[1] + min(dx, 0)); xd = slice(max(-dx, 0), m.shape[1] + min(-dx, 0))
            sh[yd, xd] = m[ys, xs]; out |= sh
    return out
for r in rows:
    b, a = (os.path.join(root, s, r) for s in ('before', 'after'))
    ib, ia = (np.asarray(Image.open(p + '.png').convert('RGB')).astype(int) for p in (b, a))
    jb, ja = (np.asarray(Image.open(p + '.ids.png').convert('RGB')).astype(int) for p in (b, a))
    if not (ib.shape == ia.shape == jb.shape == ja.shape):
        print(f'{r}\tSIZES DIFFER {ib.shape} {ia.shape} {jb.shape} {ja.shape}'); continue
    d = (ib != ia).any(axis=2)
    animal = np.zeros(d.shape, bool); used = []
    for k, c in cands.items():
        m = np.zeros(d.shape, bool)
        for j in (jb, ja): m |= (np.abs(j - np.array(c)) <= 2).all(axis=2)
        if m.any(): used.append('%s %s: %d px' % (k, c, int(m.sum()))); animal |= m
    near = grow(animal, 2); off = d & ~near; n, no = int(d.sum()), int(off.sum())
    box = ''
    if no:
        ys, xs = np.nonzero(off); box = f'box of those off it x {xs.min()}..{xs.max()} y {ys.min()}..{ys.max()}'
    print(f"{r}\t{d.shape[1]}x{d.shape[0]}\tdiffering px {n}\ton the animal or within 2 px {n - no}\toff it {no}\t{box}\tanimal px in the ids stills {int(animal.sum())} ({'; '.join(used) or 'NO ID COLOUR FOUND'})")
