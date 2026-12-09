# Compares two files of walkerdump.mjs tick for tick from the state's begin (the shift taken off): for every field of
# the walker (by its path), the first tick into the state at which it differs; listed in the order of that tick.
# The same for the inputs and for the performer's own plain numbers, apart. Usage: python3 walkercmp.py K.jsonl N.jsonl
import json, sys
def flat(o, p=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from flat(v, f"{p}.{k}" if p else k)
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from flat(v, f"{p}[{i}]")
    else: yield p, o
A = [json.loads(l) for l in open(sys.argv[1])]; B = [json.loads(l) for l in open(sys.argv[2])]
n = min(len(A), len(B)); print(f"begins: tick {A[0]['tick']} against {B[0]['tick']} (shift {B[0]['tick']-A[0]['tick']:+d}); {n} ticks compared")
for part in ('walker', 'inputs', 'performer'):
    first = {}
    for i in range(n):
        a, b = dict(flat(A[i][part])), dict(flat(B[i][part]))
        for k in set(a) | set(b):
            if k not in first and a.get(k, '<none>') != b.get(k, '<none>'): first[k] = (i, a.get(k, '<none>'), b.get(k, '<none>'))
    rows = sorted(first.items(), key=lambda kv: (kv[1][0], kv[0]))
    print(f"\n{part}: {len(rows)} fields differ at some tick of the {n}" + (f"; the first at tick {rows[0][1][0]} into the state" if rows else ""))
    for k, (i, a, b) in rows[:int(sys.argv[3]) if len(sys.argv) > 3 else 45]:
        print(f"  +{i:4d} (kept tick {A[i]['tick']}, new {B[i]['tick']}) {k}: {str(a)[:28]} against {str(b)[:28]}")
