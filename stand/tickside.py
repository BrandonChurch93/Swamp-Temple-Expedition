# A measure (n3404, point 3): two takes' ticks (tickrun.mjs) side by side, tick for tick, from one tick of each.
import json, sys
def load(f): return {r['tick']: r for r in map(json.loads, open(f))}
A, B = load(sys.argv[1]), load(sys.argv[2]); a0, b0, n = int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]); step = int(sys.argv[6]) if len(sys.argv) > 6 else 1
def cell(r):
    m = r['inputs']['move']; return f"{r['tick']} {r['at'][:14]:<14} fwd {m['forward']:+.2f} rt {m['right']:+.2f} went {r['moved']*60:4.2f} m/s yaw {r['yaw']:6.1f} tilt {r['pitch']:5.1f} sunk {r['sunk']:.3f} headIn {r['inputs']['head']['p'][1]:.4f} ({r['feet'][0]:.2f},{r['feet'][2]:.2f})"
for i in range(0, n, step): print(cell(A[a0 + i]), '|', cell(B[b0 + i]))
