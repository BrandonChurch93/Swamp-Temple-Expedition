#!/usr/bin/env python3
# Scratch of tools_builder (paper on the hash term, parts i and ii): for each of the 54 rows, the LAST TREE IN WHICH THE ROW NAMED NO MADE FILE:
# the first parent of the commit at which a made file (.glb under public/models/) first stands in the row of the folder's list. There the row's
# files and their sha256 (of the blobs, by git cat-file), held against the row's files and sums at main. Reads by git only. Usage: python3 grey-tree.py <commit>
import json, subprocess, sys, os, hashlib, functools, collections
os.environ['GIT_NO_LAZY_FETCH'] = '1'; os.environ['TZ'] = 'America/Boise'
M = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
def git(*a, raw=False):
    r = subprocess.run(['git', *a], capture_output=True)
    return (r.stdout if raw else r.stdout.decode()) if r.returncode == 0 else None
@functools.lru_cache(None)
def sha(commit, path):
    b = git('cat-file', 'blob', f'{commit}:{path}', raw=True)
    return hashlib.sha256(b).hexdigest() if b is not None else None
@functools.lru_cache(None)
def lst(commit, unit):
    t = git('show', f'{commit}:src/scenes/{unit}/parts.json')
    try: return {r['id']: r for r in json.loads(t)['parts']} if t else {}
    except Exception: return {}
stamp = lambda c: git('log', '-1', '--format=%h %ad', '--date=format-local:%b %d %H:%M', c).strip()
reg = json.loads(git('show', f'{M}:parts/PARTS.json'))
the54 = [dict(r, unit=u) for u, b in reg['units'].items() for r in b['parts'] if r['state'] == 'built' and r.get('mark') != 'ended' and r.get('standInSha256') and all(r['standInSha256'].get(f['path']) == f['sha256'] for f in r['files'])]
hist = {o['id']: o for o in json.load(open(os.path.join(here, 'history.json')))}
isglb = lambda p: p.startswith('public/models/') and p.endswith('.glb')
kinds = collections.Counter(); out = []
for r in the54:
    first = hist[r['id']]['lmade'][0][0]            # history.json lists them oldest first
    parent = git('rev-parse', f'{first}^').strip()
    was = lst(parent, r['unit']).get(r['id'])
    now = {f['path']: f['sha256'] for f in r['files']}
    # check the register's sums against the blobs at main, once a row
    assert all(sha(M, p) == s for p, s in now.items()), r['id']
    if was is None:
        line = f"{r['id']}: at {stamp(parent)} (the parent of {stamp(first)}) the folder's list holds NO row of it: the part entered the list with its made file"
        kinds['no row before the made file'] += 1
    else:
        then = {p: sha(parent, p) for p in was['madeOf']['files']}
        same = sorted(p for p in then if p in now and then[p] == now[p]); changed = sorted(p for p in then if p in now and then[p] != now[p])
        gone = sorted(p for p in then if p not in now); added = sorted(p for p in now if p not in then)
        k = f"state {was['state']}, by {was['madeOf']['by']}: {len(then)} file(s) then; at main {len(changed)} of them changed, {len(same)} unchanged, {len(gone)} no longer named, {len(added)} added"
        kinds[k] += 1
        line = f"{r['id']}: at {stamp(parent)} (the parent of {stamp(first)}): state {was['state']}, by {was['madeOf']['by']}; then: " + '; '.join(f"{p} {s[:12] if s else 'NOT IN THAT TREE'}" for p, s in then.items()) + f" | at main: changed {changed or 'none'}; unchanged {same or 'none'}; added {[a.split('/')[-1] for a in added]}"
    out.append(line)
print(f'# {len(the54)} rows at {M[:9]} (tool: out/work/parts-hash/grey-tree.py). The register\'s sums of all their files equal the blobs at main (asserted).')
for k, v in kinds.items(): print(f'  {v} rows: {k}')
print()
for l in out: print(l)
