#!/usr/bin/env python3
# The five test files of the scenes that call layoutFaults, run in the sparse tree out/work/water-wt with
# tests/scenes/checks.ts as on main (git show HEAD:...) and as changed: the same cases pass and fail in both.
# (The sparse tree holds no public/models/*.glb: the cases that read those files fail in both runs.)
import json, subprocess, os, hashlib
WT = 'out/work/water-wt'; P = os.path.join(WT, 'tests/scenes/checks.ts')
FILES = ['src/scenes/boardwalk/boardwalk.test.ts', 'src/scenes/causeway/causeway.test.ts', 'src/scenes/crossing/crossing.test.ts', 'src/scenes/gate/gate.test.ts', 'src/scenes/landing/landing.test.ts']
new = open(P, 'rb').read()
old = subprocess.run(['git', 'show', 'HEAD:tests/scenes/checks.ts'], cwd=WT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout
def run():
    out = os.path.join(WT, 'node_modules/.vite-temp/callers.json')
    if os.path.exists(out): os.remove(out)
    r = subprocess.run(['npx', 'vitest', 'run', *FILES, '--reporter=json', '--outputFile=node_modules/.vite-temp/callers.json'], cwd=WT, capture_output=True, text=True, timeout=600)
    d = json.load(open(out)); os.remove(out)
    res = {}
    for f in d['testResults']:
        for t in f['assertionResults']: res[(os.path.relpath(f['name'], os.path.abspath(WT)), t['title'])] = t['status']
    return r.returncode, res
try:
    open(P, 'wb').write(old); rc0, a = run()
finally:
    open(P, 'wb').write(new)
rc1, b = run()
sha = lambda x: hashlib.sha256(x).hexdigest()[:16]
print(f'AS ON MAIN (checks.ts {sha(old)}): rc {rc0}; {sum(v=="passed" for v in a.values())} passed, {sum(v!="passed" for v in a.values())} not passed, of {len(a)}')
print(f'AS CHANGED (checks.ts {sha(new)}): rc {rc1}; {sum(v=="passed" for v in b.values())} passed, {sum(v!="passed" for v in b.values())} not passed, of {len(b)}')
print('THE SAME CASES WITH THE SAME OUTCOME:', a == b)
for f in FILES:
    ks = [k for k in b if k[0] == f]
    print(f'  {f}: {sum(b[k]=="passed" for k in ks)} of {len(ks)} passed; before {sum(a.get(k)=="passed" for k in ks)}')
print('NOT PASSED IN BOTH (each wants a file the sparse tree leaves out, or stands so on main in this tree):')
for k, v in b.items():
    if v != 'passed': print(f'  {k[0]}: {k[1][:150]}')
print('THE CASES THAT CALL layoutFaults:')
for k, v in b.items():
    if 'layout' in k[1] or 'draws every thing of its area' in k[1]: print(f'  {v}: {k[0]}: {k[1][:130]}')
print('PUT BACK:', open(P, 'rb').read() == new)
