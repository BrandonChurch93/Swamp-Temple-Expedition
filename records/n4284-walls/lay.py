# The heart's take 73 (the wall's rings): in the scratch tree (cwd), the files of the seven runs behind the tree (5 to 11) of both sets are taken
# from a bake folder, and their rows of the two tables with them; every other file and row stays as the tree has it. Nothing is committed.
#   python3 lay.py <ABS bake folder>
import json, os, shutil, sys, hashlib
src = sys.argv[1]; assert os.path.isabs(src) and os.getcwd().endswith('/out/work/wt-far2')
FILES = {f'chamber-wall-run-{k}.glb': f'heart.chamber-wall-run-{k}' for k in range(5, 12)}
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
for sub in ('', 'rough'):
    dst = os.path.join('public/models/heart/stone', sub); frm = os.path.join(src, sub)
    mp = os.path.join(dst, 'models.json'); raw = open(mp).read(); M = json.loads(raw); assert json.dumps(M, indent=1) == raw
    T = json.load(open(os.path.join(frm, 'models.json'))); assert [q['file'] for q in M['parts']] == [q['file'] for q in T['parts']], 'the same files in the same order'
    got = []
    for i, q in enumerate(M['parts']):
        if q['file'] in FILES:
            n = T['parts'][i]; assert n['part'] == q['part'] == FILES[q['file']] and {k: v for k, v in n.items() if k not in ('bytes', 'sha256', 'triangles')} == {k: v for k, v in q.items() if k not in ('bytes', 'sha256', 'triangles')}, q['file']
            assert os.path.getsize(os.path.join(frm, n['file'])) == n['bytes'] and sha(os.path.join(frm, n['file'])) == n['sha256'], n['file']
            print(sub or 'full', q['file'], q['bytes'], '->', n['bytes'], 'B;', q['triangles'], '->', n['triangles'], 'tri')
            M['parts'][i] = n; got.append(q['file'])
    assert sorted(got) == sorted(FILES); M['triangles'] = sum(q['triangles'] for q in M['parts'])
    for f in FILES: shutil.copyfile(os.path.join(frm, f), os.path.join(dst, f))
    open(mp, 'w').write(json.dumps(M, indent=1))
    for q in M['parts']:
        if q['file'] in FILES: assert sha(os.path.join(dst, q['file'])) == q['sha256']
    print('sums read after the copy:', sub or 'full', len(got), 'files; the set', M['triangles'], 'triangles')
