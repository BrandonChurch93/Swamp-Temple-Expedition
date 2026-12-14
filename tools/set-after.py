# set-after.py '<anchor>' <key> '<json value>' [<key> '<json value>' ...]: in the bake worktree (cwd), in pipeline/blender/heart/stone-shapes.json,
# after an anchor text that stands exactly once, the value of the first standing of each "key": is replaced by the new value (by text: every
# other character stays). Afterwards the file is read as JSON before and after, and every path whose value differs is printed: read them.
import json, sys
G = 'pipeline/blender/heart/stone-shapes.json'; t = open(G, encoding='utf8').read(); before = json.loads(t); anchor, a = sys.argv[1], sys.argv[2:]
assert a and len(a) % 2 == 0 and t.count(anchor) == 1, t.count(anchor); dec = json.JSONDecoder()
for key, new in zip(a[::2], a[1::2]):
    json.loads(new); i = t.index(anchor); k = '"%s":' % key; j = t.index(k, i) + len(k)
    while t[j] in ' \n\t': j += 1
    _, end = dec.raw_decode(t, j); t = t[:j] + new + t[end:]
after = json.loads(t)
def diff(x, y, p=''):
    if isinstance(x, dict) and isinstance(y, dict):
        for q in sorted(set(x) | set(y)):
            if q not in x or q not in y: print('  key', p + '.' + q, 'added' if q not in x else 'gone')
            else: diff(x[q], y[q], p + '.' + q)
    elif isinstance(x, list) and isinstance(y, list) and len(x) == len(y) and any(isinstance(v, (dict, list)) for v in x):
        for n, (u, v) in enumerate(zip(x, y)): diff(u, v, p + '[%d]' % n)
    elif x != y: print(' ', p, json.dumps(x)[:80], '->', json.dumps(y)[:80])
diff(before, after); open(G, 'w', encoding='utf8').write(t)
