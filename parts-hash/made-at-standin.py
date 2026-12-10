#!/usr/bin/env python3
# Scratch of tools_builder (paper on the hash term, part i): the built rows of the register at a commit, by what the kept stand-in sums say of
# their files UNDER public/ (the made files and the bake's table) and of their other files (code). Reads by git show. Usage: python3 made-at-standin.py <commit>
import json, subprocess, sys, os, collections
os.environ['GIT_NO_LAZY_FETCH'] = '1'
reg = json.loads(subprocess.run(['git', 'show', f'{sys.argv[1]}:parts/PARTS.json'], capture_output=True, text=True).stdout)
c = collections.Counter(); ids = collections.defaultdict(list)
for u, b in reg['units'].items():
    for r in b['parts']:
        if r['state'] != 'built' or r.get('mark') == 'ended': continue
        s = r.get('standInSha256')
        if not s: k = 'N. no stand-in sums kept (null): the register never wrote the row as a stand-in'
        else:
            pub = [f for f in r['files'] if f['path'].startswith('public/')]; glb = [f for f in pub if f['path'].endswith('.glb')]
            new = [f for f in r['files'] if s.get(f['path']) != f['sha256']]
            newglb = [f for f in glb if s.get(f['path']) != f['sha256']]
            if not new: k = '1. no file new or changed since the kept sums (the 54)'
            elif glb and not newglb: k = '2. every made file (.glb) at its kept sum; only other files new or changed'
            elif not glb: k = '4. the row names no .glb; some file new or changed'
            else: k = '3. a made file (.glb) new or changed since the kept sums'
        c[k] += 1; ids[k].append(r['id'])
print(f'# built rows at {sys.argv[1][:9]} (tool: out/work/parts-hash/made-at-standin.py)')
for k in sorted(c):
    print(f'  {c[k]} rows: {k}')
    if c[k] <= 12: print('      ' + ', '.join(ids[k]))
