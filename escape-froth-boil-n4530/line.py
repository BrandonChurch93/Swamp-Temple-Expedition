# Scratch (note n4530, point 2): the upper outline of the falls' foot as it is cast into the frame, by code. Numbers only.
# use: line.py <still.json> <made file .glb> [the file before the mend]
import sys, json, numpy as np
exec(open('out/work/escape-edge/cast.py').read().split("BOX = {")[0].replace("J = json.load(open(sys.argv[1]))", "J = json.load(open(sys.argv[1]))"))
name, pos, tri, mat = load(sys.argv[2])[0]
WATER, TOP = 0.1972, 0.7
first = load(sys.argv[3])[0][1] if len(sys.argv) > 3 else pos
c = first[tri]; low = (c[:, :, 1].max(1) < TOP) & (c[:, :, 1].max(1) > WATER)
m = mask(pos, tri[low])
top = np.where(m.any(0), m.argmax(0), -1)
print('columns with the foot cast into them: %d of %d' % ((top >= 0).sum(), W))
for a in range(0, W, 80):
    s = top[a:a + 80]; s = s[s >= 0]
    if len(s) < 8: print('  columns %4d..%4d: none' % (a, a + 79)); continue
    d = np.abs(np.diff(s.astype(float)))
    print('  columns %4d..%4d: upper outline rows %3d..%3d, middle %3d, spread (tenth to nine tenths) %2d px, mean step column to column %.2f px' % (a, a + 79, s.min(), s.max(), np.median(s), np.percentile(s, 90) - np.percentile(s, 10), d.mean()))
