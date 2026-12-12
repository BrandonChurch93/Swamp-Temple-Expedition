# tools_builder, n4634: one line a tick of a take: the tick, a sum of that tick's inputs (keys in letter order), the head's place.
import json, hashlib, sys
t = json.load(open(sys.argv[1]))['take']
with open(sys.argv[2], 'w') as o:
    for i, x in enumerate(t['inputs']):
        y = {k: v for k, v in x.items() if k != 'tick'}
        h = hashlib.sha256(json.dumps(y, sort_keys=True, separators=(',', ':')).encode()).hexdigest()[:16]
        o.write('%d %s %s %r %r %r\n' % (i, x.get('tick'), h, *x['head']['p']))
print(len(t['inputs']), 'ticks; preset', t.get('preset'), 'seed', t.get('seed'))
