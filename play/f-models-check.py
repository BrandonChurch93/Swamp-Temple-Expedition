# A check by code: the table of the causeway's made models on a head against main's. Every leaf that differs is named by its path;
# and every file under public/models/causeway/ is named that is another blob than main's. No picture is read, written or opened.
import json, subprocess, sys
head, main = sys.argv[1], sys.argv[2]
show = lambda rev, path: subprocess.check_output(['git', 'show', f'{rev}:{path}'])
T = 'public/models/causeway/models.json'
a, b = json.loads(show(main, T)), json.loads(show(head, T))
out = []
def walk(x, y, p=''):
    if isinstance(x, dict) and isinstance(y, dict):
        for k in sorted(set(x) | set(y)):
            if k not in x: out.append(('only on the head', p + '/' + k, '', json.dumps(y[k])[:120]))
            elif k not in y: out.append(('only on main', p + '/' + k, json.dumps(x[k])[:120], ''))
            else: walk(x[k], y[k], p + '/' + k)
    elif isinstance(x, list) and isinstance(y, list) and len(x) == len(y):
        for i, (u, v) in enumerate(zip(x, y)): walk(u, v, p + '/' + str(i))
    elif x != y: out.append(('differs', p, json.dumps(x)[:120], json.dumps(y)[:120]))
walk(a, b)
leaves = lambda x: sum(leaves(v) for v in (x.values() if isinstance(x, dict) else x)) if isinstance(x, (dict, list)) else 1
print(f'{T}: leaves on main {leaves(a)}, on the head {leaves(b)}; leaves that differ: {len(out)}')
for kind, path, was, now in out: print(f'  {kind}: {path}\n    main: {was}\n    head: {now}')
u = b['tiers']['film']['unseen']
print('the block /tiers/film/unseen is of the stone alone, by its own note:', json.dumps(u.get('note', ''))[:260])
print('every leaf that differs lies in /tiers/film/unseen:', all(p.startswith('/tiers/film/unseen/') for _k, p, _w, _n in out) and len(out) > 0)
ls = lambda rev: dict(line.split('\t')[::-1] for line in subprocess.check_output(['git', 'ls-tree', '-r', rev, '--', 'public/models/causeway/']).decode().splitlines())
la, lb = ls(main), ls(head)
other = sorted(k for k in set(la) | set(lb) if la.get(k) != lb.get(k))
print(f'files under public/models/causeway/: main {len(la)}, the head {len(lb)}; another blob than main\'s: {other}')
g = 'public/models/causeway/head-wrapped-in-roots.glb'
print('the shipped head file:', g, 'main', la[g].split()[2][:12], 'head', lb[g].split()[2][:12], 'THE SAME' if la[g] == lb[g] else 'OTHER')
