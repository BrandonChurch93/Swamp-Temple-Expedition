# set-right.py <key=json> ...: sets keys (dotted for a key inside a key; a value of `null` removes the key) of the entry of claspRoots named
# "Roots that clasp the end of the passage wall at the right" in the bake worktree's stone-shapes.json; the entry stays on its one line, every other line as it is.
import json, sys
P = '/home/user/workspace/Swamp-Temple-Expedition/out/work/wt-bake/pipeline/blender/heart/stone-shapes.json'
L = open(P).read().split('\n'); n = [i for i, l in enumerate(L) if '"name": "Roots that clasp the end of the passage wall at the right"' in l]; assert len(n) == 1; i = n[0]
lead = L[i][:len(L[i]) - len(L[i].lstrip())]; body = L[i].strip(); tail = ',' if body.endswith(',') else ''; E = json.loads(body.rstrip(','))
for a in sys.argv[1:]:
    k, v = a.split('=', 1); v = json.loads(v); o = E; ks = k.split('.')
    for q in ks[:-1]: o = o[q]
    if v is None: o.pop(ks[-1], None)
    else: o[ks[-1]] = v
L[i] = lead + json.dumps(E, ensure_ascii=False) + tail; open(P, 'w').write('\n'.join(L)); print({k: v for k, v in E.items() if k not in ('note',)})
