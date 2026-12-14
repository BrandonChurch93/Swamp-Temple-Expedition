# add-right-row.py <8-char bake commit>: in the clone (cwd), src/scenes/heart/parts.json gets one new row after the row of the roots that clasp the pier:
# the roots that clasp the end of the passage wall at the right, state stand-in (its word is the lead's), made by script on agent/heart-shape-bake.
# By text: every other character stays. Nothing is committed.
import json, sys
p = 'src/scenes/heart/parts.json'; t = open(p, encoding='utf8').read(); J = json.loads(t); c = sys.argv[1]; assert len(c) == 8
new_id = 'heart.roots-that-clasp-the-end-of-the-passage-wall-at-the-right'; assert new_id not in t
a = t.index('"id": "heart.roots-that-clasp-the-pier-at-the-near-right"'); o = t.rindex('{', 0, a); _, end = json.JSONDecoder().raw_decode(t, o); old = t[o:end]
row = old.replace('heart.roots-that-clasp-the-pier-at-the-near-right', new_id).replace('Roots that clasp the pier at the near right', 'Roots that clasp the end of the passage wall at the right') \
         .replace('roots-that-clasp-the-pier-at-the-near-right.glb', 'roots-that-clasp-the-end-of-the-passage-wall-at-the-right.glb').replace('"state": "built"', '"state": "stand-in"')
R = json.loads(row); S = R['madeOf']['script']; i = row.index('"script"'); row = row[:i] + row[i:].replace(S['branch'], 'agent/heart-shape-bake').replace(S['commit'], c)
assert json.loads(row)['madeOf']['script'] == {'branch': 'agent/heart-shape-bake', 'commit': c, 'path': 'pipeline/blender/heart/stone.py'} and json.loads(row)['state'] == 'stand-in'
ind = t[t.rindex('\n', 0, o) + 1:o]; t = t[:end] + ',\n' + ind + row + t[end:]; K = json.loads(t); assert len(K['parts']) == len(J['parts']) + 1 and [x for x in K['parts'] if x['id'] != new_id] == J['parts']
open(p, 'w', encoding='utf8').write(t); print('row added:', json.dumps(json.loads(row))[:400])
