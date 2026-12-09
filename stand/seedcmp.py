# Compares two files of seedcount.mjs state by state: the tick of each begin, the values taken from the seed's streams
# up to it (all streams, and those named perform/...), and the streams whose counts differ there.
# Usage: python3 seedcmp.py K.json N.json
import json, sys
A, B = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
print(f"begins: {len(A['begins'])} against {len(B['begins'])}; streams {len(A['end'])} against {len(B['end'])}")
tot = lambda c: sum(c.values()); per = lambda c: sum(v for k, v in c.items() if k.startswith('perform/'))
print("no state                 tick-kept tick-new  shift | all streams kept new diff | perform's kept new diff | streams that differ (name: kept new)")
for i, (a, b) in enumerate(zip(A['begins'], B['begins']), 1):
    names = sorted(set(a['counts']) | set(b['counts']))
    d = [f"{k}: {a['counts'].get(k, 0)} {b['counts'].get(k, 0)}" for k in names if a['counts'].get(k, 0) != b['counts'].get(k, 0)]
    mark = '' if a['at'] == b['at'] else f" (NEW TAKE: {b['at']})"
    print(f"{i:2d} {a['at']:<20s} {a['tick']:8d} {b['tick']:8d} {b['tick']-a['tick']:+5d} | {tot(a['counts']):7d} {tot(b['counts']):7d} {tot(b['counts'])-tot(a['counts']):+5d} | {per(a['counts']):7d} {per(b['counts']):7d} {per(b['counts'])-per(a['counts']):+5d} | {'; '.join(d) if d else 'none'}{mark}")
names = sorted(set(A['end']) | set(B['end']))
print("at the take's end: " + ('; '.join(f"{k}: {A['end'].get(k,0)} {B['end'].get(k,0)}" for k in names if A['end'].get(k,0) != B['end'].get(k,0)) or 'no stream differs'))
