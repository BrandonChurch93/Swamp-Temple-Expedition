# The murals (notes n4291, n4299): in the scratch tree (cwd), the murals' file of both sets is taken from a bake folder and its row of the two tables with it, and the table's words of the murals (stone.murals); every other file and row stays main's. Nothing is committed.   python3 lay.py <ABS bake folder>
import json, os, shutil, sys, hashlib
src = sys.argv[1]; assert os.path.isabs(src) and os.getcwd().endswith('/out/work/wt-far2')
dst = 'public/models/roots'; FILE = 'murals-on-the-right-wall.glb'; PART = 'roots.murals-on-the-right-wall'
for sub in ('', 'rough'):
    mp = os.path.join(dst, sub, 'models.json'); raw = open(mp).read(); M = json.loads(raw); assert json.dumps(M, indent=1) == raw, 'the table is written as json.dumps(indent=1) writes it'
    T = json.load(open(os.path.join(src, sub, 'models.json'))); rows = [i for i, q in enumerate(M['parts']) if q['file'] == FILE]; new = [q for q in T['parts'] if q['file'] == FILE]; assert len(rows) == 1 and len(new) == 1
    q, n = M['parts'][rows[0]], new[0]; assert n['part'] == q['part'] == PART and n['materials'] == q['materials'] and set(n) == set(q), (n, q)
    b = open(os.path.join(src, sub, FILE), 'rb').read(); assert len(b) == n['bytes'] and hashlib.sha256(b).hexdigest() == n['sha256']
    print(sub or 'full', FILE, q['bytes'], '->', n['bytes'], 'B;', q['triangles'], '->', n['triangles'], 'tri')
    M['parts'][rows[0]] = n; M['stone']['murals'] = T['stone']['murals']; M['triangles'] = sum(x['triangles'] for x in M['parts'])
    shutil.copyfile(os.path.join(src, sub, FILE), os.path.join(dst, sub, FILE)); open(mp, 'w').write(json.dumps(M, indent=1))
    print(sub or 'full', 'triangles of the set', M['triangles'])
print('laid')
