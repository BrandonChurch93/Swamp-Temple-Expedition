# A measure (n3404, point 3): two takes' ticks (tickrun.mjs) over one leg each: the ticks each needs for every further
# piece of the way (by the way his feet went since the leg's first tick), and where the two counts part.
import json, sys
def load(f, a, b): return [r for r in map(json.loads, open(f)) if a <= r['tick'] <= b]
A = load(sys.argv[1], int(sys.argv[3]), int(sys.argv[4])); B = load(sys.argv[2], int(sys.argv[5]), int(sys.argv[6])); step = float(sys.argv[7])
def marks(rows):
    out, way, k = [], 0.0, 1
    for i, r in enumerate(rows):
        way += r['moved']
        while way >= k * step: out.append((i + 1, r)); k += 1
    return out, way
ma, wa = marks(A); mb, wb = marks(B)
print(f"ways: {wa:.3f} m in {len(A)} ticks, {wb:.3f} m in {len(B)} ticks; pieces of {step} m")
last = None
for k, ((ta, ra), (tb, rb)) in enumerate(zip(ma, mb), 1):
    d = tb - ta
    if d != last:
        print(f"at {k*step:5.2f} m: {ta:>4} ticks ({ra['tick']}, {ra['at']}, ({ra['feet'][0]:.2f},{ra['feet'][1]:.2f},{ra['feet'][2]:.2f}), {ra['moved']*60:.2f} m/s, sunk {ra['sunk']:.3f}, headIn {ra['inputs']['head']['p'][1]:.3f}) | {tb:>4} ticks ({rb['tick']}, {rb['at']}, ({rb['feet'][0]:.2f},{rb['feet'][1]:.2f},{rb['feet'][2]:.2f}), {rb['moved']*60:.2f} m/s, sunk {rb['sunk']:.3f}, headIn {rb['inputs']['head']['p'][1]:.3f}) | {d:+d}")
        last = d
