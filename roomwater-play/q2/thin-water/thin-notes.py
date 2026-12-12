#!/usr/bin/env python3
# thin-notes.py: thin water over the hall's floor (n4545), on top of 63780517d: two numbers of water.risen and a
# sentence more in each one's note.
import re, json
p = 'config/look.json'
lines = open(p).read().split('\n')
a = next(i for i, l in enumerate(lines) if l.strip() == '"risen": {')
b = next(i for i in range(a, len(lines)) if lines[i].strip() in ('},', '}'))
def at(key):
    hit = [i for i in range(a, b) if re.match(r'\s*"%s": ' % re.escape(key), lines[i])]; assert len(hit) == 1, key
    i = hit[0]; return i, re.match(r'(\s*"%s": )' % re.escape(key), lines[i]).group(1), ',' if lines[i].rstrip().endswith(',') else ''
def put(key, value): i, head, comma = at(key); lines[i] = head + value + comma
def more(key, text):
    i, head, comma = at(key); old = json.loads(lines[i][len(head):].rstrip().rstrip(','))
    lines[i] = head + json.dumps(old + ' ' + text, ensure_ascii=False) + comma
put('sightOverM', '0.4'); put('seeIntoM', '0.4')
more('sightOverMNote', "Taken from 0.15 to 0.4 by the same on Dec 12, 2026 (the deputy's note n4545), which turns back the setting of n4305: a reader beside S13 read the sheet as deep and still as a pond, with no floor stones through it, where S13's water lies thin over slabs. The flood of the escape's hall stands 0.2 m over its floor; at 0.15 the eye of the view escape.test, 8 cm over the water, had under a tenth of the floor even in the water nearest it, and at 0.4 it has about a quarter of it there and a twentieth at the falls' feet, so the floor is no longer lost a hand's depth down: the slabs and their joints show near the eye and the far water keeps its silt. Chosen from two trial stills: at 0.8 the slabs near the eye came out paler than the water round them and the sheet read as a wet floor, not as water, at phone size.")
more('seeIntoMNote', "Taken from 0.25 to 0.4 by the same on Dec 12, 2026 (the deputy's note n4545), with sightOverM from 0.15 to 0.4: the floor that now shows through the flood near the eye keeps more of its own colour under the water's hue.")
open(p, 'w').write('\n'.join(lines))
