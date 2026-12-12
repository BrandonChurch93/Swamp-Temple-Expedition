#!/usr/bin/env python3
# Reads the raw logs of one slow round (out/work/prev/slow-<head>/NN-*.log) and prints one row a file:
# the file, its exit code, cases passed, failed, skipped, seconds. Reads only; writes nothing.
import re, sys, glob, os
d = sys.argv[1]
ansi = re.compile(r'\x1b\[[0-9;]*m')
print('| # | File | RC | Passed | Failed | Skipped | Seconds | Free MB after |')
print('|---|---|---|---|---|---|---|---|')
tot = dict(p=0, f=0, s=0, sec=0)
for path in sorted(glob.glob(os.path.join(d, '[0-9][0-9]-*.log'))):
    t = ansi.sub('', open(path, errors='replace').read())
    name = re.search(r'^COMMAND: npm test -- (\S+)', t, re.M).group(1)
    rc = re.search(r'^RC: (\d+)', t, re.M)
    sec = re.search(r'^SECONDS: (\d+)', t, re.M)
    free = re.search(r'^FREE-MB-AFTER: (\d+)', t, re.M)
    line = [l for l in t.splitlines() if re.match(r'^\s*Tests\s', l)]
    p = f = s = 'UNKNOWN'
    if line:
        l = line[-1]
        g = lambda w: int(m.group(1)) if (m := re.search(r'(\d+) ' + w, l)) else 0
        p, f, s = g('passed'), g('failed'), g('skipped')
        tot['p'] += p; tot['f'] += f; tot['s'] += s
    if sec: tot['sec'] += int(sec.group(1))
    print(f"| {os.path.basename(path)[:2]} | {name} | {rc.group(1) if rc else 'runs'} | {p} | {f} | {s} | {sec.group(1) if sec else ''} | {free.group(1) if free else ''} |")
print(f"| | all | | {tot['p']} | {tot['f']} | {tot['s']} | {tot['sec']} | |")
