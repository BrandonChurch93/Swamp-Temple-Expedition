#!/usr/bin/env python3
"""note n4130: lays the first take of one joined floor of the flooded room (run floors-b) into a tree of main: its two made files, a row
of its own at the end of each table with the table's total, and the row of the unit's parts. Text edits by exact match, each once.
   apply-floor.py <tree> <the folder the run wrote> <1|2|3>"""
import hashlib, json, shutil, sys
tree, take, n = sys.argv[1], sys.argv[2], sys.argv[3]
ID = f'flooded.floor-joined-where-the-layout-lists-none-{n}'; NAME = f'floor-joined-where-the-layout-lists-none-{n}.glb'
for sub in ('', 'rough/'):
    new = json.load(open(f'{take}/{sub}models.json'))
    row = [r for r in new['parts'] if r['part'] == ID]; assert len(row) == 1; row = row[0]
    glb = f'{take}/{sub}{NAME}'; data = open(glb, 'rb').read()
    assert len(data) == row['bytes'] and hashlib.sha256(data).hexdigest() == row['sha256'] and row['file'] == NAME
    p = f'{tree}/public/models/flooded/{sub}models.json'; text = open(p, encoding='utf8').read(); old = json.loads(text)
    assert text == json.dumps(old, indent=1) and not [r for r in old['parts'] if r['part'] == ID]
    assert list(row.keys()) == list(old['parts'][-1].keys())
    lines = '\n'.join('  ' + l for l in json.dumps(row, indent=1).split('\n'))
    a = '  }\n ],\n "held": [],'; assert text.count(a) == 1; text = text.replace(a, '  },\n' + lines + '\n ],\n "held": [],')
    total = old['triangles'] + row['triangles']
    a = f'\n "triangles": {old["triangles"]},'; assert text.count(a) == 1; text = text.replace(a, f'\n "triangles": {total},')
    now = json.loads(text); assert text == json.dumps(now, indent=1) and now['triangles'] == sum(r['triangles'] for r in now['parts']) and now['parts'][-1] == row
    open(p, 'w', encoding='utf8').write(text)
    shutil.copyfile(glb, f'{tree}/public/models/flooded/{sub}{NAME}')
    print(sub or 'film', 'row added:', row['triangles'], 'triangles,', row['bytes'], 'bytes; total', old['triangles'], '->', total, '; rows', len(now['parts']))
p = f'{tree}/src/scenes/flooded/parts.json'; text = open(p, encoding='utf8').read()
a = f'''      "id": "{ID}",
      "name": "Floor joined where the layout lists none, {n}",
      "method": "The places",
      "state": "stand-in",
      "madeOf": {{
        "by": "stand-in",
        "files": [
          "src/scenes/flooded/draw.ts"
        ]
      }}
'''
b = f'''      "id": "{ID}",
      "name": "Floor joined where the layout lists none, {n}",
      "method": "The places",
      "state": "built",
      "madeOf": {{
        "by": "script",
        "files": [
          "src/scenes/flooded/draw.ts",
          "public/models/flooded/{NAME}",
          "public/models/flooded/models.json",
          "src/scenes/flooded/made.ts"
        ],
        "script": {{
          "branch": "agent/scenes-far-bake",
          "commit": "b4476878",
          "path": "pipeline/blender/flooded/joined-floors.sh"
        }}
      }}
'''
assert text.count(a) == 1; open(p, 'w', encoding='utf8').write(text.replace(a, b)); print('row turned')
