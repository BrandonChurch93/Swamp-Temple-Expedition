# Compares two files of poserun.mjs: count of ticks, ticks whose pose differs (count, first, last, by state), and the
# largest change of the height of his eyes in metres with its tick. Usage: python3 posecmp.py A.tsv B.tsv
import sys
def load(p):
    return [l.rstrip('\n').split('\t') for l in open(p)]
A, B = load(sys.argv[1]), load(sys.argv[2])
print(f"ticks: {len(A)} against {len(B)}")
n = min(len(A), len(B)); diff = [i for i in range(n) if A[i][4] != B[i][4] or A[i][1] != B[i][1]]
print(f"ticks whose pose differs (of the first {n}, tick for tick): {len(diff)}" + (f"; first {A[diff[0]][0]}, last {A[diff[-1]][0]}" if diff else ""))
by = {}
for i in diff: by.setdefault(A[i][1], []).append(int(A[i][0]))
for s, t in by.items(): print(f"  in {s} (the first take's state): {len(t)} ticks, {t[0]} to {t[-1]}")
runs = []
for i in diff:
    t = int(A[i][0])
    if runs and t == runs[-1][1] + 1: runs[-1][1] = t
    else: runs.append([t, t])
print(f"  runs of ticks on end: {len(runs)}: " + ", ".join(f"{a}-{b}" for a, b in runs[:40]) + (" ..." if len(runs) > 40 else ""))
best = max(range(n), key=lambda i: abs(float(A[i][2]) - float(B[i][2])))
d = float(B[best][2]) - float(A[best][2])
print(f"largest change of the height of his eyes: {abs(d):.6f} m at tick {A[best][0]} ({A[best][1]}): {float(A[best][2]):.6f} against {float(B[best][2]):.6f}")
de = [abs(float(A[i][2]) - float(B[i][2])) for i in diff]
if de: print(f"over the differing ticks: mean change {sum(de)/len(de):.6f} m; ticks with a change over 0.001 m: {sum(1 for x in de if x > 0.001)}")
