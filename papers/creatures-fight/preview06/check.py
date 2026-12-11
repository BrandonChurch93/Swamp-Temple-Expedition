#!/usr/bin/env python3
"""Preview 06, range 7: black and frozen stretches, by code alone (no picture is opened).
Reads the range file's own luma through a pipe, one drawn frame in every HOLD video frames.
Usage: check.py <range mp4> <fromTick> <hold> <frames-s1.json>"""
import json, subprocess, sys
import numpy as np
path, from_tick, hold, table = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), json.load(open(sys.argv[4]))
W, H = 960, 540; fs = W * H * 3 // 2
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], capture_output=True).stdout
n = len(raw) // fs
print(f'video frames read: {n}; drawn frames by the hold of {hold}: {n // hold}')
held_bad = 0; rows = []; prev = None
for d in range(n // hold):
    ys = [np.frombuffer(raw, dtype=np.uint8, count=W * H, offset=(d * hold + j) * fs).astype(np.int16) for j in range(hold)]
    held_bad += sum(1 for y in ys[1:] if np.abs(y - ys[0]).max() > 6)   # a held frame should read as its first (the encoder's loss aside)
    y = ys[0]
    rows.append({'tick': from_tick + d * hold * 2, 'meanY': float(y.mean()), 'dark': float((y < 24).mean()), 'spread': float(y.std()),
                 'diff': None if prev is None else float(np.abs(y - prev).mean())})
    prev = y
def stretches(flags):
    out = []; start = None
    for i, f in enumerate(flags + [False]):
        if f and start is None: start = i
        if not f and start is not None: out.append((start, i - 1)); start = None
    return out
black = [r['meanY'] < 20 or r['dark'] > 0.98 for r in rows]
single = [r['spread'] < 1.0 for r in rows]
frozen = [r['diff'] is not None and r['diff'] < 0.05 for r in rows]
by_tick = {x['tick']: x for x in table}
same_sum = [i > 0 and by_tick[rows[i]['tick']]['pixelSha256'] == by_tick[rows[i - 1]['tick']]['pixelSha256'] for i in range(len(rows))]
def tell(name, flags):
    st = stretches(flags)
    longest = max((b - a + 1 for a, b in st), default=0)
    print(f'{name}: {sum(flags)} drawn frames of {len(rows)} in {len(st)} stretches; the longest {longest} drawn frames ({longest * hold / 30:.2f} s)')
    for a, b in st: print(f'   ticks {rows[a]["tick"]} to {rows[b]["tick"]} ({b - a + 1} drawn frames)')
tell('BLACK (mean luma under 20 of 16..235, or over 98% of the picture under 24)', black)
tell('ONE COLOUR (luma spread under 1.0)', single)
tell('FROZEN by the video (mean luma change from the drawn frame before under 0.05)', frozen)
tell('FROZEN by the page (the same pixel sum as the drawn frame before, from the records)', same_sum)
print(f'held video frames that differ from their first by more than 6 of luma: {held_bad}')
m = [r['meanY'] for r in rows]; d = [r['diff'] for r in rows if r['diff'] is not None]
print(f'mean luma: least {min(m):.1f}, most {max(m):.1f}; change between drawn frames: least {min(d):.3f}, median {float(np.median(d)):.3f}, most {max(d):.3f}')
json.dump(rows, open(path + '.check.json', 'w'), indent=0)
