# The film pair of the seated frame, measured by code (n3539 pt 3). Reads the film stills (plain pair; the film ids pair if both lie there, else the rough ids pair's box carried over by the two sizes with a margin); opens no picture by eye, marks none. Writes out/work/proof-disc/take38-FILM-PAIR.txt.
#   python3 out/work/gates/film-measure.py
import json, hashlib, os, math, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
R = '/home/user/workspace/ste'; B, A = 'main-d59e13445', 'disc-after-baf0b0e10'
def rec(label, sub, name):
    p = f'{R}/out/work/rows/{label}/{sub}/{name}'; raw = open(p + '.png', 'rb').read(); j = json.load(open(p + '.json')); im = Image.open(p + '.png').convert('RGBA'); a = np.asarray(im).astype(np.int16)
    log = open(p + '.log').read(); cmd = next(l for l in log.split('\n') if l.startswith('command: '))[9:]
    assert hashlib.sha256(raw).hexdigest() == j['sha256'], p
    return dict(path=f'out/work/rows/{label}/{sub}/{name}.png', bytes=len(raw), sha=j['sha256'], px=j['pixelSha256'], w=j['width'], h=j['height'], tier=j['tier'], diag=j['diagnostic'], seed=j['seed'], commit=j['code']['commit'], dirty=j['code']['commitDirty'], drawn=j.get('drawn'), take=j.get('take'), cmd=cmd, a=a, tree=open(f'{R}/out/work/rows/{label}/{sub}/TREE.txt').read().strip(), log=log)
def box(m):
    ys, xs = np.nonzero(m); return None if len(xs) == 0 else (int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()))
out = []
def show(tag, r):
    out.append(f"  {tag}: {r['path']}  {r['bytes']} B  {r['w']}x{r['h']}  tier {r['tier']}, diagnostic {r['diag']}, seed {r['seed']}")
    out.append(f"     sha256 {r['sha']} (the file's own bytes hash to the same)")
    out.append(f"     pixelSha256 {r['px']} [the still tool's record]")
    out.append(f"     record: code.commit {r['commit']}, code.commitDirty {r['dirty']}; the tree drawn: {r['tree']} [commit tree]")
    d = r['drawn']; out.append("     drawn: " + ', '.join(f"{k} {json.dumps(d.get(k))}" for k in ('kind', 'index', 'tick', 'take', 'width', 'height', 'format', 'tier', 'samples', 'diagnostic', 'seed', 'preset', 'drawCalls', 'triangles')))
    out.append(f"     take: {json.dumps(r['take'])}")
    out.append(f"     command: {r['cmd']}")
    for k in ('start: ', 'free before', 'end: ', 'seconds by the clock', 'exit code', 'cut for the disk', 'least free'): out.append('     ' + next(l for l in r['log'].split('\n') if l.startswith(k)))
out.append("take38-FILM-PAIR.txt: the film pair of the seated frame (the lead's word of 2:28 PM MT, Dec 9, in note n3539: in place of the film pair of gate.test asked in lead-0213, where the hole is empty). Measured by code; no still opened by eye, none marked, cropped or scaled.")
out.append(f"before = main d59e13445d1216aa1b5800fc38fbd07d3ba035ed; after = baf0b0e1099f5e1c4ab9cebd297f42ab08b06500 (agent/scenes-far-disc-take38). One machine: boot id {open('/proc/sys/kernel/random/boot_id').read().strip()}, {os.cpu_count()} cores. Each side: the scratch tree detached at that head, `npm run build`, no source, config or test changed.")
out.append("tools: sha256 = hashlib over the file's bytes; pixelSha256 = the still tool's own record; differing px = numpy, any of the four channels unequal; a difference = the largest absolute channel difference of a px (0..255).")
out.append("THE VIEW: frame 951 of `disc/take-gate-disc.page.json` (the proof branch), the disc fitted in the door's hole, the door shut; the film tier; the same command line as the rough pair but the tier.")
out.append("")
F = 'disc-frame-film'; pb, pa = rec(B, F, 'disc-frame951.film'), rec(A, F, 'disc-frame951.film')
assert pb['cmd'] == pa['cmd'] and pb['a'].shape == pa['a'].shape and pb['tier'] == pa['tier'] == 'film'
out.append("PLAIN PAIR, film tier"); show('before', pb); show('after', pa); out.append("")
H, Wd = pa['a'].shape[:2]; total = H * Wd
d = np.abs(pb['a'] - pa['a']).max(axis=2); pm = d > 0; n_p = int(pm.sum()); pbx = box(pm)
have_ids = all(os.path.exists(f'{R}/out/work/rows/{l}/{F}/disc-frame951.film.ids.{e}') for l in (A, B) for e in ('png', 'json'))
idm = None
if have_ids:
    ib, ia = rec(B, F, 'disc-frame951.film.ids'), rec(A, F, 'disc-frame951.film.ids'); assert ib['cmd'] == ia['cmd'] and ib['a'].shape == ia['a'].shape == pa['a'].shape
    out.append("IDS PAIR, film tier (the build's own ids draw, `--diagnostic ids`)"); show('before', ib); show('after', ia); out.append("")
    idm = np.any(ib['a'] != ia['a'], axis=2); bx = box(idm)
    out.append(f"THE DISC'S BOX, from the film ids pair: {int(idm.sum())} px differ of {total}; box x {bx[0]}..{bx[1]}, y {bx[2]}..{bx[3]}")
else:
    RB_, RA_ = (np.asarray(Image.open(f'{R}/out/work/rows/{l}/disc-frame/disc-frame951.ids.png').convert('RGBA')) for l in (B, A)); rm = np.any(RB_ != RA_, axis=2); rb = box(rm); rh, rw = rm.shape
    sx, sy = Wd / rw, H / rh; MARG = 2 * math.ceil(max(sx, sy))
    bx = (max(0, math.floor(rb[0] * sx) - MARG), min(Wd - 1, math.ceil((rb[1] + 1) * sx) - 1 + MARG), max(0, math.floor(rb[2] * sy) - MARG), min(H - 1, math.ceil((rb[3] + 1) * sy) - 1 + MARG))
    out.append(f"THE DISC'S BOX, carried over (no film ids pair: its still passed the cap of 300 s or was not kept): the rough ids pair's box x {rb[0]}..{rb[1]}, y {rb[2]}..{rb[3]} of {rw}x{rh}, times {sx:g} across and {sy:g} down, with a margin of {MARG} px on each side (two rough px, for the edge's smoothing at the film tier: my choice): box x {bx[0]}..{bx[1]}, y {bx[2]}..{bx[3]} of {Wd}x{H}")
inbox = np.zeros((H, Wd), bool); inbox[bx[2]:bx[3] + 1, bx[0]:bx[1] + 1] = True
n_in, n_out = int((pm & inbox).sum()), int((pm & ~inbox).sum()); obx = box(pm & ~inbox)
out.append(f"PLAIN PAIR: {n_p} px differ of {total}; their box: " + (f"x {pbx[0]}..{pbx[1]}, y {pbx[2]}..{pbx[3]}" if pbx else "none"))
out.append(f"  inside the disc's box: {n_in} px differ (largest difference {int(d[inbox].max())})")
out.append(f"  outside the disc's box: {n_out} px differ; largest difference outside {int(d[~inbox].max())}" + (f"; their own box x {obx[0]}..{obx[1]}, y {obx[2]}..{obx[3]}" if obx else ""))
if idm is not None:
    out.append(f"  by the ids' own px (finer than the box): on px whose id changes {int((pm & idm).sum())} differ; on px whose id does not change {int((pm & ~idm).sum())} differ, largest difference there {int(d[~idm].max())}")
if n_out:
    o = pm & ~inbox; hist = np.bincount(d[o].astype(np.int64), minlength=256); out.append("  outside, px by difference: " + ', '.join(f'{v}: {int(c)}' for v, c in enumerate(hist) if c))
    ys, xs = np.nonzero(o); cx, cy = (bx[0] + bx[1]) / 2, (bx[2] + bx[3]) / 2
    dist = np.maximum(np.maximum(bx[0] - xs, xs - bx[1]), np.maximum(bx[2] - ys, ys - bx[3])).clip(min=0)   # px from the box's edge (Chebyshev)
    for lim in (1, 2, 4, 8, 16, 32, 64, 128, 256): out.append(f"  outside, within {lim} px of the box's edge: {int((dist <= lim).sum())} px")
    out.append(f"  outside, farthest from the box's edge: {int(dist.max())} px; mean difference outside {float(d[o].mean()):.2f}; brighter after {int(((pa['a'][..., :3].sum(axis=2) > pb['a'][..., :3].sum(axis=2)) & o).sum())}, darker after {int(((pa['a'][..., :3].sum(axis=2) < pb['a'][..., :3].sum(axis=2)) & o).sum())}")
    out.append(f"  outside, by side of the box: left {int((xs < bx[0]).sum())}, right {int((xs > bx[1]).sum())}, above {int((ys < bx[2]).sum())}, below {int((ys > bx[3]).sum())} (a px may count on two sides)")
    if idm is not None:
        cols, cnt = np.unique(ia['a'][o].reshape(-1, 4), axis=0, return_counts=True); top = sorted(zip(cnt.tolist(), [tuple(int(v) for v in c) for c in cols]), reverse=True)[:6]
        out.append(f"  outside, the after ids still's colours under the differing px (count, RGBA): {top}")
if idm is not None:
    def grow(m):   # one px more on every side and corner (8 neighbours), by numpy alone
        g = m.copy(); P = np.pad(m, 1)
        for dy in (0, 1, 2):
            for dx in (0, 1, 2): g |= P[dy:dy + m.shape[0], dx:dx + m.shape[1]]
        return g
    rest = pm & ~idm; g = idm.copy(); prev = 0
    for k in (1, 2, 3, 4):
        g = grow(g); c = int((rest & g).sum()); out.append(f"  the {int(rest.sum())} differing px whose id does not change: within {k} px of a px whose id changes: {c}"); prev = c
    far = rest & ~g; out.append(f"  farther than 4 px from every px whose id changes: {int(far.sum())}" + (f"; their box {box(far)}; largest difference {int(d[far].max())}" if far.any() else ""))
    ring = rest & grow(idm); out.append(f"  of those within 1 px: largest difference {int(d[ring].max()) if ring.any() else 0}; brighter after {int(((pa['a'][..., :3].sum(axis=2) > pb['a'][..., :3].sum(axis=2)) & ring).sum())}, darker after {int(((pa['a'][..., :3].sum(axis=2) < pb['a'][..., :3].sum(axis=2)) & ring).sum())}")
    ys, xs = np.nonzero(pm & ~inbox); out.append("  the px outside the box, each (x, y, difference): " + ', '.join(f"({int(x)}, {int(y)}, {int(d[y, x])})" for y, x in zip(ys, xs)))
    out.append(f"  the samples a px: plain {pa['drawn'].get('samples')}, ids {ia['drawn'].get('samples')} [the records]")
txt = '\n'.join(out) + '\n'
open(f'{R}/out/work/proof-disc/take38-FILM-PAIR.txt', 'w').write(txt); print(txt)
