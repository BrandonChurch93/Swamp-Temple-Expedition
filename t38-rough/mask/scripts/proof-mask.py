# Scratch (never in the repo's code): numbers for the proof with the see-through models away (the deputy's note n3436).
# Reads the PNG's px as numbers and the records; writes text alone. No picture is opened by eye, marked or written.
# usage: python3 proof-mask.py <proof folder with rough/ and mask/> <repo> away|measure
import sys, os, json, numpy as np
from PIL import Image
from collections import Counter
root, repo, what = sys.argv[1], sys.argv[2], sys.argv[3]
ROWS = ['roots.walker', 'roots.test', 'logrun.test']; SIDES = ['before', 'after']
def h32(name):
    h = 0x811c9dc5
    for ch in name:
        h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return h
def unrounded(name):  # the sum of src/core/standins.ts colourOfName, copied by hand, as bytes before rounding
    h = h32(name); return [255 * (0.25 + 0.75 * ((h >> s) & 0xff) / 255) for s in (0, 8, 16)]
def near(col, name): return all(abs(c - u) <= 1 for c, u in zip(col, unrounded(name)))
ids = set()
def walk(o):
    if isinstance(o, dict):
        if isinstance(o.get('id'), str): ids.add(o['id'])
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(json.load(open(os.path.join(repo, 'parts/PARTS.json'))))
look = {k: v for k, v in json.load(open(os.path.join(repo, 'config/look.json')))['surfaces']['byName'].items() if isinstance(v, dict) and 'clear01' in v}
rec = {(s, r): json.load(open(os.path.join(root, 'mask', s, r + '.ids.json'))) for s in SIDES for r in ROWS}
away = {}
for k, d in rec.items():
    for m in d['drawn']['modelsAway']: away.setdefault(m['part'], m); ids.add(m['part'])
names = sorted(ids)
def name_of(col):
    n = [x for x in names if near(col, x)]
    return ' or '.join(n) if n else 'no name of parts/PARTS.json'
def pairs(n, k, mask):  # counts of (colour in n, colour in k) over the px of a mask, by whole colours
    a = (n[mask][:, 0] << 16) | (n[mask][:, 1] << 8) | n[mask][:, 2]; b = (k[mask][:, 0] << 16) | (k[mask][:, 1] << 8) | k[mask][:, 2]
    u, c = np.unique(np.stack([a, b], axis=1), axis=0, return_counts=True)
    col = lambda v: (int(v) >> 16, (int(v) >> 8) & 255, int(v) & 255)
    return sorted(((col(x[0]), col(x[1]), int(cnt)) for x, cnt in zip(u, c)), key=lambda t: -t[2])
def px(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
N = {(s, r): px(os.path.join(root, 'rough', s, r + '.ids.png')) for s in SIDES for r in ROWS}
K = {(s, r): px(os.path.join(root, 'mask', s, r + '.ids.png')) for s in SIDES for r in ROWS}
def is_part(img, part): 
    u = np.array(unrounded(part)); return (np.abs(img - u) <= 1).all(axis=2)
def grow(m, k):
    out = m.copy()
    for dy in range(-k, k + 1):
        for dx in range(-k, k + 1):
            sh = np.zeros_like(m)
            ys = slice(max(dy, 0), m.shape[0] + min(dy, 0)); yd = slice(max(-dy, 0), m.shape[0] + min(-dy, 0))
            xs = slice(max(dx, 0), m.shape[1] + min(dx, 0)); xd = slice(max(-dx, 0), m.shape[1] + min(-dx, 0))
            sh[yd, xd] = m[ys, xs]; out |= sh
    return out
if what == 'away':
    print('THE MODELS PUT AWAY IN THE IDS VIEW BY THE PATCH (tool: next/proof-mask.py away; read from the six records, field drawn.modelsAway, which the patched page writes itself; clear01 read from config/look.json by the surface name)')
    lists = {k: sorted(m['part'] for m in d['drawn']['modelsAway']) for k, d in rec.items()}
    for k in sorted(lists): print('record mask/%s/%s.ids.json: %d models away; built models %d, stand-in pieces %d' % (k[0], k[1], len(lists[k]), rec[k]['things']['builtModels'], rec[k]['things']['standInPieces']))
    print()
    for part in sorted(away):
        m = away[part]; u = unrounded(part)
        print('MODEL %s' % part)
        print('  file %s' % m['file'])
        for s in m['surfaces']: print('  surface %s: clear01 %s in config/look.json; on the page see-through %s, opacity %s' % (s['name'], look[s['name']]['clear01'], 'yes' if s['clear'] else 'no', round(s['opacity'], 4)))
        print('  set: %s' % ('MIXED: it carries surfaces that are not see-through too. The patch puts the WHOLE model away, those surfaces with it.' if m['mixed'] else 'see-through alone.'))
        print('  in the records of: %s' % ', '.join('%s/%s' % k for k in sorted(lists) if part in lists[k]))
        print('  id colour by the hand sum, before rounding: %.2f, %.2f, %.2f; other names of parts/PARTS.json within one step of it: %s' % (u[0], u[1], u[2], ', '.join(x for x in names if x != part and all(abs(a - b) <= 2 for a, b in zip(unrounded(x), u))) or 'none'))
        print('  px of that colour, normal ids still -> scratch ids still: ' + '; '.join('%s/%s %d -> %d' % (s, r, int(is_part(N[(s, r)], part).sum()), int(is_part(K[(s, r)], part).sum())) for r in ROWS for s in SIDES))
        print()
    cl = sorted(n for n in look if look[n]['clear01'] > 0)
    print('SURFACES OF config/look.json WITH clear01 OVER 0 (all %d surfaces read): %s. No other.' % (len(look), ', '.join('%s %s' % (n, look[n]['clear01']) for n in cl)))
    print('Surfaces among them that no model put away carries: %s' % (', '.join(n for n in cl if not any(s['name'] == n for m in away.values() for s in m['surfaces'])) or 'none'))
if what == 'measure':
    A = np.array([176, 218, 242])
    print('GUARD AND TEST OF THE LEAD\'S POINT 5, MEASURED BY ME (tool: next/proof-mask.py measure; px read as numbers; the lead\'s own measure decides)')
    print('normal ids stills: rough/<side>/<row>.ids.png; scratch ids stills: mask/<side>/<row>.ids.png; look pairs: rough/before/<row>.png against rough/after/<row>.png; all 2720 by 1530')
    print('the animal\'s id colour: 176, 218, 242, each channel within 2 (as in my earlier measures); a put-away model\'s colour: within one step of its hand sum')
    for r in ROWS:
        print(); print('ROW %s' % r)
        d = (px(os.path.join(root, 'rough', 'before', r + '.png')) != px(os.path.join(root, 'rough', 'after', r + '.png'))).any(axis=2)
        print('  differing px of the look pair: %d' % int(d.sum()))
        print('  scratch still before against scratch still after: %d px differ' % int((K[('before', r)] != K[('after', r)]).any(axis=2).sum()))
        for s in SIDES:
            n, k = N[(s, r)], K[(s, r)]
            put = np.zeros(n.shape[:2], bool)
            for part in away: put |= is_part(n, part)
            ch = (n != k).any(axis=2)
            print('  %s: GUARD: px of the normal still not on a put-away model\'s colour: %d; of them changed in the scratch still: %d. Px on a put-away colour: %d; of them changed: %d, unchanged: %d' % (s, int((~put).sum()), int((ch & ~put).sum()), int(put.sum()), int((ch & put).sum()), int((~ch & put).sum())))
            an, ak = (np.abs(n - A) <= 2).all(axis=2), (np.abs(k - A) <= 2).all(axis=2)
            print('  %s: the animal\'s px: normal still %d, scratch still %d; lost %d, won %d' % (s, int(an.sum()), int(ak.sum()), int((an & ~ak).sum()), int((ak & ~an).sum()))) 
            off = d & ~grow(ak, 2)
            print('  %s: TEST: differing px on the animal\'s colour in the scratch still: %d; within 2 px of it: %d more; NOT within 2 px: %d' % (s, int((d & ak).sum()), int((d & grow(ak, 2) & ~ak).sum()), int(off.sum())))
            off0 = d & ~grow(an, 2)
            print('  %s: (the same count against the normal still, as measured before: %d)' % (s, int(off0.sum())))
            if off.sum():
                ys, xs = np.nonzero(off); c = Counter(tuple(int(v) for v in k[y, x]) for y, x in zip(ys, xs))
                print('  %s: those px bear in the scratch still: %s; box x %d..%d, y %d..%d' % (s, '; '.join('%s (%s) %d' % (col, name_of(col), cnt) for col, cnt in c.most_common(6)), xs.min(), xs.max(), ys.min(), ys.max()))
            print('  %s: the differing px by colour, normal still -> scratch still:' % s)
            for a_, b_, cnt in pairs(n, k, d)[:12]: print('      %d px: %s (%s) -> %s (%s)' % (cnt, a_, name_of(a_), b_, name_of(b_)))
            t = pairs(n, k, ch)
            print('  %s: every changed px of the whole still (%d), by colour, normal -> scratch (the %d largest groups of %d):' % (s, int(ch.sum()), min(14, len(t)), len(t)))
            for a_, b_, cnt in t[:14]: print('      %d px: %s (%s) -> %s (%s)' % (cnt, a_, name_of(a_), b_, name_of(b_)))
