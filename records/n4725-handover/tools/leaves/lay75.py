# The heart's take 75 (the strewn leaves, notes n4482 point 1 and n4494): in the scratch tree (cwd), the three files that wear the leaf litter
# are taken from a bake folder, in the full set and in the smaller set where the bake changed them, and their rows of each table with them;
# `stone.litter` of each table is the bake's; every other file and row stays the tree's. Nothing is committed.   python3 lay75.py <ABS bake folder>
import json, os, shutil, sys, hashlib
src = sys.argv[1]; assert os.path.isabs(src) and os.getcwd().endswith('/out/work/wt-far2')
FILES = {'chamber-paving.glb': 'heart.chamber-paving', 'passage-landing.glb': 'heart.passage-landing', 'stepping-slabs-in-front-of-the-altar.glb': 'heart.stepping-slabs-in-front-of-the-altar'}
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
for sub in ('', 'rough'):
    dst = os.path.join('public/models/heart/stone', sub); s = os.path.join(src, sub)
    mp = os.path.join(dst, 'models.json'); raw = open(mp).read(); M = json.loads(raw); assert json.dumps(M, indent=1) == raw, mp
    T = json.load(open(os.path.join(s, 'models.json'))); assert [q['file'] for q in M['parts']] == [q['file'] for q in T['parts']], 'the same files in the same order'
    got = []; laid = []
    for i, q in enumerate(M['parts']):
        if q['file'] in FILES:
            n = T['parts'][i]; got.append(q['file'])
            assert n['file'] == q['file'] and n['part'] == q['part'] == FILES[q['file']] and {k: v for k, v in n.items() if k not in ('bytes', 'sha256', 'triangles')} == {k: v for k, v in q.items() if k not in ('bytes', 'sha256', 'triangles')}, q['file']
            assert os.path.getsize(os.path.join(s, n['file'])) == n['bytes'] and sha(os.path.join(s, n['file'])) == n['sha256'], n['file']
            if n['sha256'] == q['sha256']: print(sub or 'full', q['file'], 'as the tree has it'); continue
            print(sub or 'full', q['file'], q['bytes'], '->', n['bytes'], 'B;', q['triangles'], '->', n['triangles'], 'tri')
            M['parts'][i] = n; laid.append(q['file'])
    assert sorted(got) == sorted(FILES)
    if 'stone' in M and 'litter' in M['stone']: print(sub or 'full', 'stone.litter', M['stone']['litter'], '->', T['stone']['litter']); M['stone']['litter'] = T['stone']['litter']
    M['triangles'] = sum(q['triangles'] for q in M['parts'])
    for f in laid: shutil.copyfile(os.path.join(s, f), os.path.join(dst, f))
    open(mp, 'w').write(json.dumps(M, indent=1))
    for q in M['parts']:
        if q['file'] in laid: assert sha(os.path.join(dst, q['file'])) == q['sha256']; print('sum read after the copy:', sub or 'full', q['file'], q['sha256'])
    print(sub or 'full', 'laid', len(laid), 'files; the set', M['triangles'], 'triangles')
