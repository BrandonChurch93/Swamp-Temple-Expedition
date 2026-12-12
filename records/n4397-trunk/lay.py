# The heart's take 72 (the trunk, note n4397 point 4): in the scratch tree (cwd), the trunk's file and the flare's of the full set are taken from a bake folder, and their rows of the table with them;
# every other file and row stays main's, and the smaller set whole (its two files are asserted to be main's bytes). Nothing is committed.   python3 lay.py <ABS bake folder>
import json, os, shutil, sys, hashlib
src = sys.argv[1]; assert os.path.isabs(src) and os.getcwd().endswith('/out/work/wt-far2')
dst = 'public/models/heart/stone'; FILES = {'giant-tree-of-the-heart-trunk.glb': 'heart.giant-tree-of-the-heart-trunk', 'giant-tree-of-the-heart-root-flare.glb': 'heart.giant-tree-of-the-heart-root-flare'}
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
for f in FILES: assert sha(os.path.join(src, 'rough', f)) == sha(os.path.join(dst, 'rough', f)), 'the smaller set: ' + f
mp = os.path.join(dst, 'models.json'); raw = open(mp).read(); M = json.loads(raw); assert json.dumps(M, indent=1) == raw
T = json.load(open(os.path.join(src, 'models.json'))); assert [q['file'] for q in M['parts']] == [q['file'] for q in T['parts']], 'the same files in the same order'
got = []
for i, q in enumerate(M['parts']):
    if q['file'] in FILES:
        n = T['parts'][i]; assert n['file'] == q['file'] and n['part'] == q['part'] == FILES[q['file']] and n['materials'] == q['materials'] and {k: v for k, v in n.items() if k not in ('bytes', 'sha256', 'triangles')} == {k: v for k, v in q.items() if k not in ('bytes', 'sha256', 'triangles')}, q['file']
        assert len(open(os.path.join(src, n['file']), 'rb').read()) == n['bytes'] and sha(os.path.join(src, n['file'])) == n['sha256'], n['file']
        print(q['file'], q['bytes'], '->', n['bytes'], 'B;', q['triangles'], '->', n['triangles'], 'tri')
        M['parts'][i] = n; got.append(q['file'])
assert sorted(got) == sorted(FILES)
print('stone.tree', M['stone']['tree'], '->', T['stone']['tree']); M['stone']['tree'] = T['stone']['tree']; M['triangles'] = sum(q['triangles'] for q in M['parts'])
for f in FILES: shutil.copyfile(os.path.join(src, f), os.path.join(dst, f))
open(mp, 'w').write(json.dumps(M, indent=1))
for i, q in enumerate(M['parts']):
    if q['file'] in FILES: assert sha(os.path.join(dst, q['file'])) == q['sha256']; print('sum read after the copy:', q['file'], q['sha256'])
print('laid; the set', M['triangles'], 'triangles')
