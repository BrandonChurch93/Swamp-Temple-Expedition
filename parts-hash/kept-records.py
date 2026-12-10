#!/usr/bin/env python3
# Scratch of tools_builder (paper on the hash term, part iii): the kept records at a commit that list the stand-ins of a unit, read as
# tools/lib/parts-core.mjs endedFaults reads them (lines 315 to 337): a tracked .json under tools.keep.folders with `made`, `drawn` and a list
# `standIns`; a still of a view of the unit whose view.ofState is true, or a still of the world at the unit's preset, tick 0, index 0.
# Then, for every row of the register: is its id in the newest such record of its unit? Reads by git show; opens no picture. Usage: python3 kept-records.py <commit>
import json, subprocess, sys, os, collections
os.environ['GIT_NO_LAZY_FETCH'] = '1'
M = sys.argv[1]
git = lambda *a: subprocess.run(['git', *a], capture_output=True, text=True).stdout
cfg = json.loads(git('show', f'{M}:config/showcase.json'))
units = list(cfg['units']); views = {i: v['unit'] for i, v in cfg['views'].items() if isinstance(v, dict) and v.get('unit')}
kept = []; seen = 0
for folder in cfg['tools']['keep']['folders']:
    for f in git('ls-tree', '-r', '--name-only', M, '--', folder).split('\n'):
        if not f.endswith('.json'): continue
        seen += 1
        try: read = json.loads(git('show', f'{M}:{f}'))
        except Exception: continue
        rec = read['madeWith']['record'] if isinstance(read, dict) and isinstance(read.get('madeWith'), dict) and isinstance(read['madeWith'].get('record'), dict) else read
        if not isinstance(rec, dict) or not rec.get('made') or not isinstance(rec.get('drawn'), dict) or not isinstance(rec.get('standIns'), list): continue
        at = (rec.get('code') or {}).get('commit') if isinstance(rec.get('code'), dict) else None
        v = rec['view'].get('id') if isinstance(rec.get('view'), dict) else None
        d = rec['drawn']
        if v:
            if views.get(v) and rec['view'].get('ofState') is True: kept.append(dict(file=f, unit=views[v], kind=f'view {v} in its state', made=rec['made'], ids={s.get('part') for s in rec['standIns'] if isinstance(s, dict)}, at=at))
        elif rec.get('view') is None and d.get('scene') == 'world' and d.get('preset') in units and (d.get('tick') or 0) == 0 and (d.get('index') or 0) == 0:
            kept.append(dict(file=f, unit=d['preset'], kind='the world at the preset', made=rec['made'], ids={s.get('part') for s in rec['standIns'] if isinstance(s, dict)}, at=at))
kept.sort(key=lambda k: k['made'], reverse=True)
newest = {}
for k in kept: newest.setdefault(k['unit'], k)
print(f'# at {M[:9]}: {seen} tracked .json under {cfg["tools"]["keep"]["folders"]}; {len(kept)} are records that list the stand-ins of a unit (tool: out/work/parts-hash/kept-records.py)')
by = collections.Counter(k['unit'] for k in kept)
for u in units:
    n = newest.get(u)
    print(f'  {u}: {by[u]} record(s)' + (f'; the newest: {n["file"]} ({n["kind"]}), made {n["made"]}, drawn at commit {n["at"]}, {len(n["ids"])} stand-in parts listed' if n else ''))
reg = json.loads(git('show', f'{M}:parts/PARTS.json'))
rows = [dict(r, unit=u) for u, b in reg['units'].items() for r in b['parts']]
the54 = {r['id'] for r in rows if r['state'] == 'built' and r.get('mark') != 'ended' and r.get('standInSha256') and all(r['standInSha256'].get(f['path']) == f['sha256'] for f in r['files'])}
res = collections.Counter()
for r in rows:
    n = newest.get(r['unit'])
    grp = 'the 54' if r['id'] in the54 else ('ended' if r.get('mark') == 'ended' else r['state'])
    res[(grp, 'no kept record of its unit' if n is None else ('its id IS among the record\'s stand-ins' if r['id'] in n['ids'] else 'its id is NOT among the record\'s stand-ins'))] += 1
print('\n# every row of the register against the newest record of its unit')
for k, v in sorted(res.items()): print(f'  {v} rows, {k[0]}: {k[1]}')
for u in sorted({r['unit'] for r in rows if r['id'] in the54}):
    n = newest.get(u)
    if n: print(f'  {u}: of the 54, in the record\'s stand-ins: ' + (', '.join(sorted(i for i in the54 if i in n['ids'])) or 'none'))
