# set-text.py '<old text>' '<new text>' [...pairs]: in the bake worktree (cwd), replaces a text that stands exactly once in
# pipeline/blender/heart/stone-shapes.json; every other character stays; the file must still read as JSON. For a try's numbers.
import json, sys
G = 'pipeline/blender/heart/stone-shapes.json'; t = open(G, encoding='utf8').read(); a = sys.argv[1:]; assert a and len(a) % 2 == 0
for old, new in zip(a[::2], a[1::2]): assert t.count(old) == 1, (old, t.count(old)); t = t.replace(old, new)
json.loads(t); open(G, 'w', encoding='utf8').write(t); print('set', len(a) // 2)
