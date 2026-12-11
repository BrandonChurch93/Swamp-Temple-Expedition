#!/usr/bin/env python3
"""note n4126, the floors' lines: writes the scratch copies under out/work/n4126/ov-floor*/ from the tree as it stands. They never land.
A row of the first joined floor is added to both tables of the flooded room; its file is the plain block of the parked branch (23a82dc18),
kept outside the tree under out/work/n4126/floors/ and named by a path that leaves the tree, so that no file is added to the tree."""
import json, os, subprocess, sys
tree = sys.argv[1]; O = os.path.dirname(os.path.abspath(__file__)); PARKED = '23a82dc18'
def put(ov, rel, text):
    p = f'{O}/{ov}/{rel}'; os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf8').write(text)
os.makedirs(f'{O}/floors', exist_ok=True)
old = subprocess.run(['git', '-C', tree, 'show', 'origin/main:src/scenes/flooded/made.test.ts'], capture_output=True, text=True, check=True).stdout
for sub, up in (('', '../../../../n4126/floors'), ('rough/', '../../../../../n4126/floors')):
    joined = json.loads(subprocess.run(['git', '-C', tree, 'show', f'{PARKED}:public/models/flooded/{sub}joined.json'], capture_output=True, text=True, check=True).stdout)
    rows = joined['parts'][:2]
    for k, row in enumerate(rows):
        data = subprocess.run(['git', '-C', tree, 'show', f'{PARKED}:public/models/flooded/{sub}{row["file"]}'], capture_output=True, check=True).stdout
        assert len(data) == row['bytes']; open(f'{O}/floors/{sub.replace("/", "-")}floor-{k + 1}.glb', 'wb').write(data)
    rel = f'public/models/flooded/{sub}models.json'; table = json.load(open(f'{tree}/{rel}', encoding='utf8'))
    def withRow(fileOf):
        d = json.loads(json.dumps(table)); d['parts'].append({**rows[0], 'file': f'{up}/{sub.replace("/", "-")}floor-{fileOf}.glb'}); return json.dumps(d, indent=2) + '\n'
    put('ov-floor', rel, withRow(1)); put('ov-floor-old', rel, withRow(1)); put('ov-floor-red', rel, withRow(2))
    print(rel, 'row added:', rows[0]['part'], rows[0]['materials'], rows[0]['triangles'], rows[0]['bytes'])
put('ov-floor-old', 'src/scenes/flooded/made.test.ts', old)
