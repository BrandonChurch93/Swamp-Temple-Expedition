# The heart's take 73 (the wall's rings): writes the rings' depth and their `lost` patches into the seven runs' rows of the bake
# tree's stone-shapes.json and into the `wallRings` copy beside them, the same figures in all eight, line by line (no other byte moves).
#   python3 set-shapes.py <deepM> <moss01> <scaleM> <from01> <to01> <seed>      (cwd: out/work/wt-bake)
import re, sys, os, json
assert os.getcwd().endswith('/out/work/wt-bake'); deep, moss, scale, lo, hi, seed = sys.argv[1:7]
p = 'pipeline/blender/heart/stone-shapes.json'; L = open(p).read().split('\n'); n = 0
for i, line in enumerate(L):
    if re.fullmatch(r'\s+"rings": 7,', line):
        assert re.fullmatch(r'\s+"deepM": [0-9.]+,', L[i + 2]) and re.fullmatch(r'\s+"cellM": [0-9.]+,', L[i + 3]), i
        L[i + 2] = re.sub(r'[0-9.]+', deep, L[i + 2])
        m = re.fullmatch(r'(\s+)"moss01": [0-9.]+(, "lost": \{[^}]*\})?(,?)', L[i + 4]); assert m, L[i + 4]
        L[i + 4] = f'{m.group(1)}"moss01": {moss}, "lost": {{"scaleM": {scale}, "from01": {lo}, "to01": {hi}, "seed": {seed}}}{m.group(3)}'; n += 1
assert n == 8, n
open(p, 'w').write('\n'.join(L)); S = json.load(open(p))
rows = [f['of']['rings'] for f in S['stone']['faces'] if isinstance(f.get('of'), dict) and f['of'].get('rings', {}).get('rings') == 7]
assert len(rows) == 7 and all({k: v for k, v in r.items() if k != 'centres'} == {k: v for k, v in rows[0].items() if k != 'centres'} for r in rows)
print({k: v for k, v in rows[0].items() if k != 'centres'})
