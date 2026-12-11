#!/usr/bin/env python3
"""note n4126: writes the scratch copies of term 3 under out/work/n4126/ov2-*/ from the tree as it stands. They never land."""
import json, os, subprocess, sys
tree = sys.argv[1]; O = os.path.dirname(os.path.abspath(__file__))
def put(ov, rel, text):
    p = f'{O}/{ov}/{rel}'; os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf8').write(text)
def once(s, a, b, what):
    assert s.count(a) == 1, (what, s.count(a)); return s.replace(a, b)
for room in ('sideroom', 'flooded'):
    # no row of the room waits: each row that waits and names a made file under public/ reads built by a script
    rel = f'src/scenes/{room}/parts.json'; d = json.load(open(f'{tree}/{rel}', encoding='utf8')); n = 0
    for row in d['parts']:
        if row['state'] == 'stand-in' and any(f.startswith('public/') and f.endswith('.glb') for f in row['madeOf']['files']):
            row['state'] = 'built'; row['madeOf']['by'] = 'script'; row['madeOf']['script'] = {'branch': 'scratch', 'commit': 'scratch', 'path': 'scratch'}; n += 1
    none = json.dumps(d, indent=2) + '\n'; print(room, 'rows turned in the scratch copy:', n)
    # the guarded checks broken: the drawing's check of the flag (made.ts), the case's own check of a row (made.test.ts)
    made = once(open(f'{tree}/src/scenes/{room}/made.ts', encoding='utf8').read(), "if (t.is !== 'model' || t.standIn !== readsStandIn(row.part)) {", "if (t.is !== 'model') {", 'made.ts')
    test = once(open(f'{tree}/src/scenes/{room}/made.test.ts', encoding='utf8').read(), "      return out;\n    });\n    expect(file.unit).toBe(UNIT);", "      return [];\n    });\n    expect(file.unit).toBe(UNIT);", 'made.test.ts')
    old = subprocess.run(['git', '-C', tree, 'show', f'origin/main:src/scenes/{room}/made.test.ts'], capture_output=True, text=True, check=True).stdout
    put('ov2-none', rel, none)
    put('ov2-red', f'src/scenes/{room}/made.ts', made); put('ov2-red', f'src/scenes/{room}/made.test.ts', test)
    put('ov2-red-none', rel, none); put('ov2-red-none', f'src/scenes/{room}/made.ts', made); put('ov2-red-none', f'src/scenes/{room}/made.test.ts', test)
    put('ov2-old-none', rel, none); put('ov2-old-none', f'src/scenes/{room}/made.test.ts', old)
