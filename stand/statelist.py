# n3404, point 2: per table state in order: its name, its begin tick in the kept take and in the new one, the shift,
# and the walker's place at that begin in both (equal to 0.01 m, or named).
import json, sys, math
K = json.load(open(sys.argv[1])); N = json.load(open(sys.argv[2]))
print(f"kept: {K['ticks']} ticks; new: {N['ticks']} ticks; states kept {len(K['rows'])}, new {len(N['rows'])}; same names in the same order: {[a['at'] for a in K['rows']] == [b['at'] for b in N['rows']]}")
print(f"end table the same text: {K['endTable'] == N['endTable']}; end state (without its tick) sha256 kept {K['endSha']} new {N['endSha']}")
ke, ne = K['each'], N['each']
first = next(i for i in range(min(len(ke), len(ne))) if ke[i]['sha'] != ne[i]['sha'])
print(f"first tick whose state differs: {ke[first]['tick']} (kept in {ke[first]['at']}, new in {ne[first]['at']}); ticks before it, all the same text: {first}")
same_after = sum(1 for i in range(first, min(len(ke), len(ne))) if ke[i]['sha'] == ne[i]['sha'])
print(f"ticks from it on at which the two takes have the same text at the same tick: {same_after}; last differing tick: {max(K['ticks'], N['ticks'])} (the end)")
print("n  state  begin kept  begin new  shift  place kept  place new  apart")
named = 0
for i, (a, b) in enumerate(zip(K['rows'], N['rows'])):
    d = math.dist(a['feet'], b['feet']); flag = '' if d <= 0.01 else '  NAMED: over 0.01 m'
    named += d > 0.01
    print(f"{i+1:>2} {a['at']:<20} {a['tick']:>6} {b['tick']:>6} {b['tick']-a['tick']:+4d}  ({a['feet'][0]:.3f},{a['feet'][1]:.3f},{a['feet'][2]:.3f}) ({b['feet'][0]:.3f},{b['feet'][1]:.3f},{b['feet'][2]:.3f}) {d:.4f} m{flag}")
print(f"places apart by more than 0.01 m: {named}")
