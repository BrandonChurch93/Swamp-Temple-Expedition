#!/usr/bin/env python3
"""n3424 / n3429 / n3433: writes t1/pairs.txt from the stills, records, logs and status files in out/work/near/pairs/t1.
Opens no still as a picture: the PNGs are decoded to numbers by PIL and counted by numpy.
Run from /home/user/workspace/ste: python3 out/work/near/scratch/pairs_txt.py"""
import json, hashlib, os, re, subprocess, sys
from PIL import Image
import numpy as np

T = 'out/work/near/pairs/t1'
HEADS = {'A': '1ae62470a4108e88a644ba32346c424128668f49', 'B': '84ccf40d59186aaaf8ff218db1478d13c3b7ee64'}
WHAT = {'A': 'BEFORE, main', 'B': 'AFTER, the creatures\' head (origin/agent/creatures-take38)'}
ROW = 'roots.test'
KINDS = [('film', 'view-roots.test-film-2720x1530', 'roots.test'), ('ids', 'view-roots.test-ids-film-2720x1530', 'roots.test.ids')]

def status_line(side, name):
    """The script's own line of a draw in <side>.status: start, end, seconds, least free (the last such line)."""
    found = None
    p = f'{T}/{side}.status'
    if not os.path.exists(p): return None
    for line in open(p):
        m = re.match(rf'^{re.escape(name)} rc (\d+) start (\S+) end (\S+) seconds (\d+) least free (\d+) MB', line)
        if m: found = m.groups()
    return found

def command(side, name):
    p = f'{T}/{side}/{name}.log'
    if not os.path.exists(p): return None
    first = open(p).readline().strip()
    return first

out = []
w = out.append
clock = subprocess.check_output(['date', '+%H:%M:%S'], env={**os.environ, 'TZ': 'America/Boise'}).decode().strip()
boot = open('/proc/sys/kernel/random/boot_id').read().strip()
w(f'pairs.txt of scenes_near_builder, turn 1 (the creatures\' take), n3424, n3429, n3433 of the deputy. Written {clock} MT, Dec 9, 2026 (clock read by this script).')
w(f'Machine: {os.cpu_count()} cores (os.cpu_count), boot id {boot} (/proc/sys/kernel/random/boot_id). One draw at a time; no test and no build beside a draw.')
w('Share (n3433): the row roots.test ALONE, four stills: before film, before ids, after film, after ids. Nothing of roots.walker is drawn here.')
w('Worktree: /home/user/workspace/ste-pairs, ONE scratch worktree, detached at the named head, built there by `npm run build` before its stills; no source, config or test changed; nothing committed.')
w('Tools: file sha256 = python hashlib.sha256 over the file\'s bytes; pixel hash = python hashlib.sha256 over PIL Image.convert("RGB").tobytes() (the same figure the still tool writes as pixelSha256 in its record, where both are given they are compared); differing px = numpy, a px differs when any of its three channels differs; times = the script\'s clock (date, TZ America/Boise) around the command; least free = df -m of /home/user/workspace, read before the draw and every 5 s while it runs.')
w('No still was opened as a picture.')
w('')
arrays = {}
for side in ('A', 'B'):
    w(f'== t1/{side}/ : {WHAT[side]} {HEADS[side]} ==')
    for kind, base, name in KINDS:
        png = f'{T}/{side}/{base}.png'; rec = f'{T}/{side}/{base}.json'
        if not (os.path.exists(png) and os.path.exists(rec)):
            w(f'{ROW} {kind}: NOT DRAWN YET (no file) at {clock} MT'); continue
        b = open(png, 'rb').read(); d = json.load(open(rec))
        im = Image.open(png); rgb = im.convert('RGB'); arr = np.asarray(rgb); arrays[(side, kind)] = arr
        fsha = hashlib.sha256(b).hexdigest(); psha = hashlib.sha256(rgb.tobytes()).hexdigest()
        st = status_line(side, name)
        w(f'{ROW} {kind}: t1/{side}/{base}.png ({len(b)} bytes, {im.size[0]}x{im.size[1]}, PNG) + record t1/{side}/{base}.json + log t1/{side}/{name}.log')
        w(f'  file sha256 {fsha} (record says {"the same" if d.get("sha256") == fsha else d.get("sha256")})')
        w(f'  pixel hash  {psha} (record pixelSha256 {"the same" if d.get("pixelSha256") == psha else d.get("pixelSha256")})')
        if st: w(f'  clock: start {st[1]}, end {st[2]} MT, {st[3]} s (rc {st[0]}); least free {st[4]} MB; the record\'s own seconds {d.get("seconds")}, loadSeconds {d.get("loadSeconds")}')
        w(f'  {command(side, name)}')
        db = d.get('drawnBy') or {}; g = d.get('graphics') or {}; br = d.get('browser') or {}; mc = d.get('machine') or {}
        own = "its own tree's head" if db.get("commit") == HEADS[side] else "NOT the tree's head"
        w(f'  record: tier {d.get("tier")}, diagnostic {d.get("diagnostic")}, drawnBy.commit {db.get("commit")} ({own}), changed {db.get("changed")}, tools sha256 {(db.get("tools") or {}).get("sha256")}')
        w(f'  record: machine {mc.get("host")}, {mc.get("platform")}, {mc.get("cpus")} cpus, {mc.get("cpu")}, node {mc.get("node")}; graphics {g.get("renderer")}; browser {json.dumps(br)}; versions {json.dumps(d.get("versions"))}')
    w('')
w('== pairs: before against after, the count of differing px (numpy) ==')
for kind, base, name in KINDS:
    a = arrays.get(('A', kind)); b = arrays.get(('B', kind))
    if a is None or b is None:
        w(f'{ROW} {kind}: NO PAIR YET ({"before" if a is None else "after"} not drawn) at {clock} MT'); continue
    if a.shape != b.shape:
        w(f'{ROW} {kind}: sizes differ {a.shape} / {b.shape}: no count'); continue
    diff = np.any(a != b, axis=2); n = int(diff.sum()); total = diff.size
    if n == 0:
        w(f'{ROW} {kind}: THE SAME: 0 of {total} px differ')
    else:
        ys, xs = np.nonzero(diff)
        dmax = int(np.abs(a.astype(int) - b.astype(int)).max())
        w(f'{ROW} {kind}: DIFFERS: {n} of {total} px differ; box x {int(xs.min())} to {int(xs.max())}, y {int(ys.min())} to {int(ys.max())} (px, from the top left); the greatest step in one channel {dmax} of 255')
w('')
w('I offer nothing and judge nothing: the offer stays with creatures.')
open(f'{T}/pairs.txt', 'w').write('\n'.join(out) + '\n')
print('\n'.join(out)[:6000])
