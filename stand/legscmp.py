# A measure (n3404, point 3): two lists of legs and stands (legsrun.mjs) side by side, in order: where the ticks go.
import json, sys, math
A = json.load(open(sys.argv[1])); B = json.load(open(sys.argv[2])); na, nb = sys.argv[3], sys.argv[4]
print(f"{na}: {len(A)} legs and stands; {nb}: {len(B)}")
def line(r): return f"{r['kind']:<5} {r['from']}-{r['to']} ({r['ticks']:>4}) {r['at']:<16} from ({r['begin'][0]:.2f},{r['begin'][1]:.2f},{r['begin'][2]:.2f}) to ({r['end'][0]:.2f},{r['end'][1]:.2f},{r['end'][2]:.2f}) way {r['wayM']:.2f} m; head turn {r['yaw'][0]:.0f}..{r['yaw'][1]:.0f}, tilt {r['pitch'][0]:.0f}..{r['pitch'][1]:.0f}; sunk at {r['sunkTicks']} ticks, most {r['sunkMost']:.3f}; run {r['runTicks']}"
if len(A) == len(B) and all(a['kind'] == b['kind'] for a, b in zip(A, B)):
    total = 0
    for a, b in zip(A, B):
        d = b['ticks'] - a['ticks']; total += d
        apart = math.dist(a['end'], b['end'])
        print(f"{d:+5d} (so far {total:+5d}) ends {apart:.3f} m apart | {na} {line(a)}\n{'':>37}| {nb} {line(b)}")
else:
    print("NOT the same order of legs and stands: both lists whole")
    for r in A: print(na, line(r))
    for r in B: print(nb, line(r))
