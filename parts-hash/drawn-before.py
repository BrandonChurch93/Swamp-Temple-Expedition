#!/usr/bin/env python3
# Scratch of tools_builder (paper on the hash term, part ii, "how the scene drew it before"): for each of the 54 rows, the tree JUST BEFORE its
# state changed in the folder's list (the first parent of the commit that turned it stand-in -> built; where two such commits stand, the last).
# There: the row's state; whether the bake's table names the part with a file the row names (the rule of handedInBy in the folder's made.ts /
# stone.ts: such a thing is drawn as its made file, standIn false); whether the files that draw (made.ts or stone.ts/roots.ts, draw.ts) are byte
# for byte main's. Writes one line a row: the table of the paper. Reads by git only. Usage: python3 drawn-before.py <commit>
import json, subprocess, sys, os, functools, collections
os.environ['GIT_NO_LAZY_FETCH'] = '1'; os.environ['TZ'] = 'America/Boise'
M = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
git = lambda *a: subprocess.run(['git', *a], capture_output=True, text=True).stdout
@functools.lru_cache(None)
def js(c, p):
    t = git('show', f'{c}:{p}')
    try: return json.loads(t)
    except Exception: return None
@functools.lru_cache(None)
def stamp(c): return git('log', '-1', '--format=%h %ad', '--date=format-local:%b %d %H:%M', c).strip()
@functools.lru_cache(None)
def last(p): return git('log', '-1', '--format=%H', M, '--', p).strip()
blob = functools.lru_cache(None)(lambda c, p: git('rev-parse', f'{c}:{p}').strip())
TABLE = {'flooded': 'public/models/flooded/models.json', 'sideroom': 'public/models/sideroom/models.json', 'heart': 'public/models/heart/stone/models.json'}
reg = js(M, 'parts/PARTS.json')
the54 = [dict(r, unit=u) for u, b in reg['units'].items() for r in b['parts'] if r['state'] == 'built' and r.get('mark') != 'ended' and r.get('standInSha256') and all(r['standInSha256'].get(f['path']) == f['sha256'] for f in r['files'])]
hist = {o['id']: o for o in json.load(open(os.path.join(here, 'history.json')))}
regl = json.load(open(os.path.join(here, 'register-lines.json')))
tally = collections.Counter(); lines = []
short = lambda p: p.split('/')[-1]
for n, r in enumerate(the54, 1):
    h = hist[r['id']]; u = r['unit']
    flip = h['lflip'][-1]; B = git('rev-parse', f'{flip}^').strip()
    row = next((x for x in js(B, f'src/scenes/{u}/parts.json')['parts'] if x['id'] == r['id']), None)
    table = js(B, TABLE[u])
    handed = [m['file'] for m in table['parts'] if m.get('part') == r['id'] and any(f.endswith('/' + m['file']) for f in row['madeOf']['files'])] if row and table else []
    code = [f['path'] for f in r['files'] if f['path'].endswith('.ts')]
    samecode = all(blob(B, p) == blob(M, p) for p in code)
    glbs_same = all(blob(B, f['path']) == blob(M, f['path']) for f in r['files'] if f['path'].endswith('.glb'))
    regflip = [c for c, merge, *_ in regl[r['id']]['flips'] if not merge][-1]
    first, st = h['lmade'][0]
    drew = ('the made file, standIn false' if handed and samecode else 'NOT SHOWN') 
    tally[(u, row['state'] if row else None, bool(handed), samecode, glbs_same)] += 1
    files = '; '.join(f"{short(f['path'])} {stamp(last(f['path']))}" for f in r['files'])
    lines.append(f"{n:2d}. {r['id']}\n    files, each with the commit that last changed it: {files}\n    state: the folder's list {stamp(flip)}; the register {stamp(regflip)}"
                 + (f" (the list read built once before, {stamp(h['lflip'][0])}, and stand-in again from {stamp(h['lmade'][1][0])})" if len(h['lflip']) > 1 else '')
                 + f"\n    before (the tree {stamp(B)}): the row read {row['state']} and named {', '.join(handed) or 'NO made file'}; drawn as {drew}; a made file stands in its row since {stamp(first)}"
                 + ('' if glbs_same else '; the made file\'s bytes at that tree are NOT main\'s') )
print(f'# {len(the54)} rows at {M[:9]} (tool: out/work/parts-hash/drawn-before.py; times Mountain; a commit is named by its short hash and the time it was written)')
for k, v in tally.items(): print(f'#   {v} rows of {k[0]}: at the tree before the state changed the row read {k[1]}; the table hands its made file in: {k[2]}; the .ts files of the row byte for byte main\'s: {k[3]}; its made file(s) byte for byte main\'s: {k[4]}')
print()
print('\n'.join(lines))
