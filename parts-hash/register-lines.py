#!/usr/bin/env python3
# Scratch of tools_builder (paper on the hash term, part ii): the register parts/PARTS.json on EVERY line of main's history (not main's own line alone).
# For each of the 54 rows: the commits at which the row's state turns stand-in -> built against the commit's FIRST parent, the row at that parent,
# and the commits at which standInSha256 took the value it holds at main. Reads by git show only. Usage: python3 register-lines.py <commit>
import json, subprocess, sys, os, functools, collections
os.environ['GIT_NO_LAZY_FETCH'] = '1'; os.environ['TZ'] = 'America/Boise'
M = sys.argv[1]
def git(*a): return subprocess.run(['git', *a], capture_output=True, text=True).stdout
@functools.lru_cache(None)
def rows(commit):
    r = subprocess.run(['git', 'show', f'{commit}:parts/PARTS.json'], capture_output=True, text=True)
    if r.returncode: return {}
    try: reg = json.loads(r.stdout)
    except Exception: return {}
    return {p['id']: p for u, b in (reg.get('units') or {}).items() for p in b.get('parts', [])}
stamp = lambda c: git('log', '-1', '--format=%h %ad', '--date=format-local:%b %d %H:%M', c).strip()
subj = lambda c: git('log', '-1', '--format=%s', c).strip()[:90]
now = rows(M)
the54 = [r for r in now.values() if r['state'] == 'built' and r.get('mark') != 'ended' and r.get('standInSha256') and all(r['standInSha256'].get(f['path']) == f['sha256'] for f in r['files'])]
log = [l.split() for l in git('log', '--topo-order', '--reverse', '--format=%H %P', M, '--', 'parts/PARTS.json').strip().split('\n')]
print(f'# {len(the54)} rows; {len(log)} commits change parts/PARTS.json in the history of {M[:9]} (tool: out/work/parts-hash/register-lines.py)')
sums = lambda r: [(f['path'], f['sha256']) for f in r['files']]
flips = collections.defaultdict(list); took = collections.defaultdict(list)
for c, *ps in log:
    if not ps: continue
    a, b = rows(ps[0]), rows(c)
    for r in the54:
        i = r['id']; was, nw = a.get(i), b.get(i)
        if nw and was and was['state'] == 'stand-in' and nw['state'] == 'built':
            flips[i].append((c, len(ps) > 1, sums(was) == sums(nw), sums(nw) == sums(r), was['madeOf']['by'], any(p.endswith('.glb') for p, _ in sums(was))))
        if nw and nw.get('standInSha256') == r['standInSha256'] and (not was or was.get('standInSha256') != r['standInSha256']):
            took[i].append((c, len(ps) > 1, was['state'] if was else None, sums(was) == sums(r) if was else None))
res = collections.Counter(); out = {}
for r in the54:
    i = r['id']
    f = [(c, m, s, n, by, g) for c, m, s, n, by, g in flips[i] if not m]
    t = [(c, m, st, s) for c, m, st, s in took[i] if not m]
    out[i] = dict(flips=flips[i], took=took[i])
    res[(r['id'].split('.')[0], tuple((c[:9], s, n, by, g) for c, m, s, n, by, g in f), tuple((c[:9], st, s) for c, m, st, s in t))] += 1
for k, v in res.items():
    print(v, 'rows of', k[0])
    for c, s, n, by, g in k[1]: print(f'    state stand-in -> built in the register at {stamp(c)} "{subj(c)}": the row at its parent: by {by}, {"WITH" if g else "with NO"} made file, files and sums {"the same as" if s else "NOT the same as"} after; after: {"the sums of main" if n else "NOT the sums of main"}')
    for c, st, s in k[2]: print(f'    standInSha256 took the value it has at main at {stamp(c)} "{subj(c)}": the row at its parent: state {st}, its sums {"the same as" if s else "NOT the same as"} main\'s')
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'register-lines.json'), 'w'), indent=1)
