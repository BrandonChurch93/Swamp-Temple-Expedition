# The heart shape round: in the clone (cwd), the named files of both sets are taken from a bake folder with their rows of the two tables, and the bake's counts of the broken ends (stone.endCut, stone.endGone); every other file, row and word stays as it is. Nothing is committed.   python3 lay-shape.py <ABS bake folder> <file.glb> [<file.glb> ...]
import json, os, shutil, sys, hashlib
src = sys.argv[1]; FILES = sys.argv[2:]; assert os.path.isabs(src) and FILES and os.path.isdir('public/models/heart/stone')
dst = 'public/models/heart/stone'
for sub in ('', 'rough'):
    mp = os.path.join(dst, sub, 'models.json'); raw = open(mp).read(); M = json.loads(raw); assert json.dumps(M, indent=1) == raw, 'the table is written as json.dumps(indent=1) writes it'
    T = json.load(open(os.path.join(src, sub, 'models.json')))
    for FILE in FILES:
        rows = [i for i, q in enumerate(M['parts']) if q['file'] == FILE]; new = [q for q in T['parts'] if q['file'] == FILE]; assert len(rows) == 1 and len(new) == 1
        q, n = M['parts'][rows[0]], new[0]; assert n["part"] == q["part"] and set(n) == set(q) and (n["materials"] == q["materials"] or os.environ.get("MATERIALS") == "new"), (n, q)   # MATERIALS=new: a file whose surface is named anew (frame 5: the roots on the pier)
        b = open(os.path.join(src, sub, FILE), 'rb').read(); assert len(b) == n['bytes'] and hashlib.sha256(b).hexdigest() == n['sha256']
        print(sub or 'full', FILE, q['bytes'], '->', n['bytes'], 'B;', q['triangles'], '->', n['triangles'], 'tri;', n['sha256'])
        M['parts'][rows[0]] = n; shutil.copyfile(os.path.join(src, sub, FILE), os.path.join(dst, sub, FILE))
        assert hashlib.sha256(open(os.path.join(dst, sub, FILE), 'rb').read()).hexdigest() == n['sha256']
    for k in ('endCut', 'endGone') + tuple(k for k in os.environ.get('FACTS', '').split(',') if k):   # FACTS=ferns,litter: the bake's counts of what was made anew with the laid files (frame 4: the ferns' feet and the leaves follow the paving's stones)
        if '.' in k: a, b = k.split('.'); M['stone'][a][b] = T['stone'][a][b]   # one count inside a group (tree.lying: the strands of the lying root, two since frame 3; the table said three until frame 4)
        elif k in T['stone']: M['stone'][k] = T['stone'][k]
    for i, d in enumerate(M.get('dressing', [])):   # a laid file of the dressing takes its box of the bake's table with it (the heart's stone test holds that box to the file)
        if any(q['part'] == d['part'] and q['file'] in FILES for q in M['parts']):
            n = [x for x in T['dressing'] if x['part'] == d['part']]; assert len(n) == 1 and set(n[0]) == set(d); M['dressing'][i] = n[0]
    M['triangles'] = sum(x['triangles'] for x in M['parts'])
    open(mp, 'w').write(json.dumps(M, indent=1)); print(sub or 'full', 'triangles of the set', M['triangles'], 'table', hashlib.sha256(open(mp, 'rb').read()).hexdigest())
print('laid')
