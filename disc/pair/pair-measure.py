# The disc's pair, measured by code (n3521 pt 2, n3525 pt 1). Reads four stills + the gate.test rough pair; opens no picture by eye, marks none. Writes out/work/proof-disc/take38-PAIR.txt.
#   python3 out/work/gates/pair-measure.py
import json, hashlib, os, numpy as np
from PIL import Image
R = '/home/user/workspace/ste'; B, A = 'main-d59e13445', 'disc-after-baf0b0e10'
def rec(label, sub, name):
    p = f'{R}/out/work/rows/{label}/{sub}/{name}'; raw = open(p + '.png', 'rb').read(); j = json.load(open(p + '.json')); im = Image.open(p + '.png').convert('RGBA'); a = np.asarray(im).astype(np.int16)
    log = open(p + '.log').read(); cmd = next(l for l in log.split('\n') if l.startswith('command: '))[9:]
    assert hashlib.sha256(raw).hexdigest() == j['sha256'], p
    return dict(path=f'out/work/rows/{label}/{sub}/{name}.png', bytes=len(raw), sha=j['sha256'], px=j['pixelSha256'], w=j['width'], h=j['height'], tier=j['tier'], diag=j['diagnostic'], seed=j['seed'], commit=j['code']['commit'], dirty=j['code']['commitDirty'], drawn=j.get('drawn'), take=j.get('take'), view=j.get('view'), cmd=cmd, a=a, tree=open(f'{R}/out/work/rows/{label}/{sub}/TREE.txt').read().strip(), log=log)
def box(m):
    ys, xs = np.nonzero(m); return None if len(xs) == 0 else (int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max()))
out = []
def show(tag, r):
    out.append(f"  {tag}: {r['path']}  {r['bytes']} B  {r['w']}x{r['h']}  tier {r['tier']}, diagnostic {r['diag']}, seed {r['seed']}")
    out.append(f"     sha256 {r['sha']} (the file's own bytes hash to the same)")
    out.append(f"     pixelSha256 {r['px']} [the still tool's record]")
    out.append(f"     record: code.commit {r['commit']}, code.commitDirty {r['dirty']}; the tree drawn: {r['tree']} [commit tree]")
    out.append(f"     drawn: {json.dumps(r['drawn'])[:400]}"); out.append(f"     take: {json.dumps(r['take'])[:400]}"); out.append(f"     view: {json.dumps(r['view'])[:300]}")
    out.append(f"     command: {r['cmd']}")
    for k in ('start: ', 'end: ', 'seconds by the clock', 'exit code', 'cut for the disk', 'least free'): out.append('     ' + next(l for l in r['log'].split('\n') if l.startswith(k)))
out.append("take38-PAIR.txt: the one pair the lead's word of 2:09 PM MT, Dec 9 asks for (note n3521), with the rough ids pair that bounds the disc (note n3525). Measured by code; no still opened by eye, none marked, cropped or scaled.")
out.append(f"before = main d59e13445d1216aa1b5800fc38fbd07d3ba035ed; after = baf0b0e1099f5e1c4ab9cebd297f42ab08b06500 (agent/scenes-far-disc-take38). One machine: boot id {open('/proc/sys/kernel/random/boot_id').read().strip()}, {os.cpu_count()} cores. Each side: the scratch tree detached at that head, `npm run build`, no source, config or test changed.")
out.append("tools: sha256 = hashlib over the file's bytes; pixelSha256 = the still tool's own record; differing px = numpy, any of the four channels unequal; a difference = the largest absolute channel difference of a px (0..255).")
out.append("")
out.append("THE VIEW: the last frame (951) of the scratch take of the disc's proof (preset gate, seed 1936, 1,779 inputs, 952 frames; `disc/take-gate-disc.page.json` on the proof branch): the disc fitted in the door's hole, the door shut. Why this view: no judged row has the disc in the door (the gate's row is the preset at tick 0, the hole empty: its pair below is the same bytes).")
out.append("")
pb, pa = rec(B, 'disc-frame', 'disc-frame951'), rec(A, 'disc-frame', 'disc-frame951'); ib, ia = rec(B, 'disc-frame', 'disc-frame951.ids'), rec(A, 'disc-frame', 'disc-frame951.ids')
assert pb['cmd'] == pa['cmd'] and ib['cmd'] == ia['cmd'], 'command lines differ'
assert pb['a'].shape == pa['a'].shape == ib['a'].shape == ia['a'].shape
out.append("PLAIN PAIR (the pair for the reviewer)"); show('before', pb); show('after', pa)
out.append("IDS PAIR (the build's own ids draw, `--diagnostic ids`)"); show('before', ib); show('after', ia)
out.append("")
idm = np.any(ib['a'] != ia['a'], axis=2); n_id = int(idm.sum()); bx = box(idm); total = idm.size
d = np.abs(pb['a'] - pa['a']).max(axis=2); pm = d > 0; n_p = int(pm.sum())
out.append(f"IDS PAIR: {n_id} px differ of {total}; their box: " + (f"x {bx[0]}..{bx[1]}, y {bx[2]}..{bx[3]}" if bx else "none") + " (the px whose id changes: where the disc is drawn; this box bounds the disc)")
if bx:
    inbox = np.zeros_like(idm); inbox[bx[2]:bx[3] + 1, bx[0]:bx[1] + 1] = True
    n_in, n_out = int((pm & inbox).sum()), int((pm & ~inbox).sum()); pbx = box(pm); obx = box(pm & ~inbox)
    out.append(f"PLAIN PAIR: {n_p} px differ of {total}; their box: " + (f"x {pbx[0]}..{pbx[1]}, y {pbx[2]}..{pbx[3]}" if pbx else "none"))
    out.append(f"  inside the disc's box: {n_in} px differ (largest difference {int(d[inbox].max())})")
    out.append(f"  outside the disc's box: {n_out} px differ; largest difference outside {int(d[~inbox].max())}" + (f"; their box x {obx[0]}..{obx[1]}, y {obx[2]}..{obx[3]}" if obx else ""))
    out.append(f"  by the ids' own px (finer than the box): on px whose id changes {int((pm & idm).sum())} differ; on px whose id does not change {int((pm & ~idm).sum())} differ, largest difference there {int(d[~idm].max())}")
    if n_out:
        hist = np.bincount(d[pm & ~inbox].astype(np.int64), minlength=256); out.append("  outside, px by difference: " + ', '.join(f'{v}: {int(c)}' for v, c in enumerate(hist) if c))
    for tag, r in (('before', ib), ('after', ia)):
        sub = r['a'][bx[2]:bx[3] + 1, bx[0]:bx[1] + 1].reshape(-1, 4); cols, cnt = np.unique(sub[idm[bx[2]:bx[3] + 1, bx[0]:bx[1] + 1].reshape(-1)], axis=0, return_counts=True); top = sorted(zip(cnt.tolist(), [tuple(int(v) for v in c) for c in cols]), reverse=True)[:4]
        out.append(f"  ids {tag}, the colours on the px whose id changes (count, RGBA): {top}")
else:
    out.append(f"PLAIN PAIR: {n_p} px differ of {total}")
out.append("")
gb, ga = rec(B, 'rough', 'gate.test'), rec(A, 'rough', 'gate.test')
out.append("ALSO FINISHED: the judged row gate.test at the rough tier, before and after (its named state: preset gate, tick 0, the hole empty)"); show('before', gb); show('after', ga)
out.append(f"  PAIR gate.test rough: {int(np.any(gb['a'] != ga['a'], axis=2).sum())} px differ of {gb['a'].shape[0] * gb['a'].shape[1]}; sha256 equal: {gb['sha'] == ga['sha']}; pixelSha256 equal: {gb['px'] == ga['px']}")
txt = '\n'.join(out) + '\n'
open(f'{R}/out/work/proof-disc/take38-PAIR.txt', 'w').write(txt); print(txt)
