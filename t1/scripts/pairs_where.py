#!/usr/bin/env python3
"""n3437: where the differing px of the film pair of roots.test lie, by the ids stills of the same view (numpy, PIL; no still
opened as a picture). For each differing px of the film pair the id colour under it is read in the before ids still and in
the after ids still, and named by colourOfName (src/core/standins.ts line 259: FNV-1a over the part's id) over every part id
of parts/PARTS.json. Classes: the animal (the parts of the unit spider), a see-through model (a part that a row of
public/models/*/models.json or src/hands/*.json gives the surface spider-web or lantern-glass: clear01 over 0 in
config/look.json), any other part, no part's colour (a blend at an edge of the ids still, or what lies behind everything).
Appends its lines to t1/pairs.txt when run with --write. Run from /home/user/workspace/ste."""
import json, sys, glob, os
from PIL import Image
import numpy as np

T = 'out/work/near/pairs/t1'; W = '/home/user/workspace/ste-pairs'
def colour(name):
    h = 0x811c9dc5
    for ch in name:
        h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return tuple(round(255 * (0.25 + 0.75 * ((h >> s) & 0xff) / 255)) for s in (0, 8, 16))

parts = json.load(open(f'{W}/parts/PARTS.json'))
unit_of = {r['id']: u for u, v in parts['units'].items() for r in v['parts']}
by_colour = {}
for pid in unit_of: by_colour.setdefault(colour(pid), []).append(pid)

# Parts that wear a see-through surface: every dict in the models tables that names a part and, anywhere inside it, one of the two surfaces.
CLEAR = ('spider-web', 'lantern-glass'); clear_parts = {}
def walk(o, src):
    if isinstance(o, dict):
        p = o.get('part')
        if isinstance(p, str):
            s = json.dumps(o)
            for c in CLEAR:
                if c in s: clear_parts.setdefault(p, set()).add(c)
        for v in o.values(): walk(v, src)
    elif isinstance(o, list):
        for v in o: walk(v, src)
for f in sorted(glob.glob(f'{W}/public/models/*/models.json') + glob.glob(f'{W}/src/hands/*.json')):
    try: walk(json.load(open(f)), f)
    except Exception as e: print('not read', f, e)

def load(side, base):
    return np.asarray(Image.open(f'{T}/{side}/{base}.png').convert('RGB'))
fa = load('A', 'view-roots.test-film-2720x1530'); fb = load('B', 'view-roots.test-film-2720x1530')
ia = load('A', 'view-roots.test-ids-film-2720x1530'); ib = load('B', 'view-roots.test-ids-film-2720x1530')
out = []; w = out.append
w('== where the differing px lie (n3437; pairs_where.py; numpy over the four stills of roots.test; colourOfName over the ids of parts/PARTS.json) ==')
clear_list = ', '.join(p + ' (' + '/'.join(sorted(c)) + ')' for p, c in sorted(clear_parts.items())) or 'none found'
w('parts that wear a see-through surface, by the models tables of the worktree: ' + clear_list)
def name_of(c):
    c = tuple(int(x) for x in c)
    ids = by_colour.get(c)
    if ids: return ids[0] if len(ids) == 1 else '+'.join(ids)
    # MEASURED on the before ids still: the page's colour is at times one step of 255 off this code's rounding.
    near = [p for col, ps in by_colour.items() if max(abs(col[i] - c[i]) for i in range(3)) <= 1 for p in ps]
    if len(near) == 1: return near[0]
    if c == (0, 0, 0): return None
    # A stand-in piece is not flat in the ids view: its faces are the part's colour times one shade below 1.
    best = None
    for col, ps in by_colour.items():
        r = [c[i] / col[i] for i in range(3)]; s = sum(r) / 3
        if s <= 0 or s > 1: continue
        err = max(abs(x - s) for x in r) / s
        if err < 0.01 and (best is None or err < best[0]): best = (err, ps[0])
    return best[1] if best else None
def klass(pid):
    if pid is None: return 'no part\'s colour'
    if unit_of.get(pid) == 'spider': return 'the animal'
    if pid in clear_parts: return 'a see-through model'
    return 'another part'
def table(diff, title):
    n = int(diff.sum()); w(f'{title}: {n} differing px of {diff.size}')
    if n == 0: return {}
    ys, xs = np.nonzero(diff)
    ca = ia[ys, xs]; cb = ib[ys, xs]
    keys = {}
    pa = (ca[:, 0].astype(np.int64) << 16) | (ca[:, 1].astype(np.int64) << 8) | ca[:, 2]
    pb = (cb[:, 0].astype(np.int64) << 16) | (cb[:, 1].astype(np.int64) << 8) | cb[:, 2]
    both = pa * (1 << 24) + pb
    tot = {}
    for k in np.unique(both):
        m = both == k; a = int(k >> 24); b = int(k & 0xffffff)
        ca3 = ((a >> 16) & 255, (a >> 8) & 255, a & 255); cb3 = ((b >> 16) & 255, (b >> 8) & 255, b & 255)
        na = name_of(ca3); nb = name_of(cb3); ka = klass(na); kb = klass(nb)
        # A px is ON the animal when the animal's id colour lies under it in either half.
        if 'the animal' in (ka, kb): kl = 'on the animal (in the before or the after ids still)'
        elif ka == kb: kl = 'off the animal: ' + ka
        else: kl = f'off the animal: {ka} before, {kb} after'
        x = xs[m]; y = ys[m]; c = int(m.sum())
        e = tot.setdefault(kl, {'n': 0, 'x0': 10**9, 'x1': -1, 'y0': 10**9, 'y1': -1, 'rows': []})
        e['n'] += c; e['x0'] = min(e['x0'], int(x.min())); e['x1'] = max(e['x1'], int(x.max())); e['y0'] = min(e['y0'], int(y.min())); e['y1'] = max(e['y1'], int(y.max()))
        e['rows'].append((c, na or f'colour {ca3}', nb or f'colour {cb3}', int(x.min()), int(x.max()), int(y.min()), int(y.max())))
    for kl, e in sorted(tot.items(), key=lambda t: -t[1]['n']):
        w(f'  {kl}: {e["n"]} px; box x {e["x0"]} to {e["x1"]}, y {e["y0"]} to {e["y1"]}')
        rows = sorted(e['rows'], reverse=True)
        for c, na, nb, x0, x1, y0, y1 in rows[:12]:
            w(f'    {c} px: under it before = {na}; after = {nb}; box x {x0} to {x1}, y {y0} to {y1}')
        if len(rows) > 12: w(f'    and {len(rows) - 12} smaller groups, {sum(r[0] for r in rows[12:])} px together')
    return tot
t1 = table(np.any(fa != fb, axis=2), 'film pair, before against after')
t2 = table(np.any(ia != ib, axis=2), 'ids pair, before against after')
# How far the differing px off the animal lie from the animal's id colour, and how great their step is (a measure, no judgement).
animal = {col for col, ps in by_colour.items() if any(unit_of[p] == 'spider' for p in ps)}
def is_animal(img):
    m = np.zeros(img.shape[:2], bool)
    for col in animal: m |= np.all(img == np.array(col, np.uint8), axis=2)
    return m
an = is_animal(ia) | is_animal(ib)
d = np.any(fa != fb, axis=2); off = d & ~an
step = np.abs(fa.astype(np.int16) - fb.astype(np.int16)).max(axis=2)
ay, ax = np.nonzero(an); oy, ox = np.nonzero(off)
w(f'the animal\'s id colour (unit spider, either ids still): {int(an.sum())} px; box x {int(ax.min())} to {int(ax.max())}, y {int(ay.min())} to {int(ay.max())}' if an.any() else 'the animal\'s id colour: 0 px')
if off.any() and an.any():
    dist = np.sqrt(((oy[:, None] - ay[None, :]) ** 2 + (ox[:, None] - ax[None, :]) ** 2).min(axis=1))
    w(f'differing px off the animal: {int(off.sum())}; distance to the nearest px of the animal\'s id colour: least {dist.min():.1f}, median {np.median(dist):.1f}, greatest {dist.max():.1f} px; within 2 px: {int((dist <= 2).sum())}, within 8 px: {int((dist <= 8).sum())}, beyond 8 px: {int((dist > 8).sum())}')
    w(f'their greatest step in one channel: {int(step[off].max())} of 255; steps of 1: {int((step[off] == 1).sum())} px, of 2 to 4: {int(((step[off] >= 2) & (step[off] <= 4)).sum())} px, of 5 or more: {int((step[off] >= 5).sum())} px')
    w(f'differing px on the animal: {int((d & an).sum())}; their greatest step in one channel: {int(step[d & an].max())} of 255')
text = '\n'.join(out) + '\n'
print(text[:7000])
if '--write' in sys.argv:
    open(f'{T}/pairs.txt', 'a').write('\n' + text)
