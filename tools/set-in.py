# set-in.py '<anchor>' '<old>' '<new>' [...pairs of old, new]: in the bake worktree (cwd), after an anchor text that stands exactly once in
# pipeline/blender/heart/stone-shapes.json, replaces the first standing of each old text; every other character stays; the file must still read as JSON.
import json, sys
G = 'pipeline/blender/heart/stone-shapes.json'; t = open(G, encoding='utf8').read(); anchor, a = sys.argv[1], sys.argv[2:]; assert a and len(a) % 2 == 0 and t.count(anchor) == 1, t.count(anchor)
for old, new in zip(a[::2], a[1::2]):
    i = t.index(anchor); j = t.index(old, i); t = t[:j] + new + t[j + len(old):]; print('set', j - i, 'characters after the anchor')
json.loads(t); open(G, 'w', encoding='utf8').write(t)
