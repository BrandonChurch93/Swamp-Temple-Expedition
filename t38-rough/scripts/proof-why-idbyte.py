# Scratch measure for why.txt (never in the repo's tree): the three bytes of a name's id colour before rounding.
# The sum is that of src/core/standins.ts 259-268 (colourOfName), copied by hand. No draw, no test run.
import sys
def h32(name):
    h = 0x811c9dc5
    for ch in name:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xffffffff
    return h
for name in sys.argv[1:]:
    h = h32(name)
    raw = [(h >> s) & 0xff for s in (0, 8, 16)]
    unr = [255 * (0.25 + 0.75 * b / 255) for b in raw]
    print('%s: bytes of the sum %s; 255 x (0.25 + 0.75 x byte / 255) = %s; rounded to nearest %s; cut down to a whole number %s' % (name, raw, ['%.2f' % u for u in unr], [int(u + 0.5) for u in unr], [int(u) for u in unr]))
# Second part: of every "id" in parts/PARTS.json (read, never changed), which names land within one step of the px colour the stills bear.
import json, os
P = os.environ.get('PARTS'); T = os.environ.get('TARGET')
if P and T:
    t = [int(x) for x in T.split(',')]
    ids = set()
    def walk(o):
        if isinstance(o, dict):
            if isinstance(o.get('id'), str): ids.add(o['id'])
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(json.load(open(P)))
    near = []
    for name in sorted(ids):
        h = h32(name); unr = [255 * (0.25 + 0.75 * ((h >> s) & 0xff) / 255) for s in (0, 8, 16)]
        if all(abs(u - c) <= 1.0 for u, c in zip(unr, t)): near.append((name, ['%.2f' % u for u in unr]))
    print('names read from parts/PARTS.json: %d; within one step of %s in all three channels: %d' % (len(ids), t, len(near)))
    for n in near: print('   %s %s' % n)
