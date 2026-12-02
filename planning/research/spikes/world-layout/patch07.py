# Seventh small patch (manager's mail of Dec 2, 2026): the clock time leaves the ruling stamp in the "fit" text of the camera of picture 02; the date stays.
# Changes one string and nothing else. Does not rebuild the layout and does not run the camera solve. Throwaway planning code. Run once, after patch06.py.
import json, os, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); LAY = os.path.join(HERE, '..', '..', 'planning', 'Swamp Temple Expedition - World Layout.json')
assert hashlib.sha256(open(LAY, 'rb').read()).hexdigest().startswith('b52080b8'), 'not the file patch06.py wrote'
doc = json.load(open(LAY)); a2 = [a for a in doc['areas'] if a['id'] == '2'][0]; c = a2['cameras'][0]
OLD, NEW = 'RULED (Dec 2, 2026, 12:24 AM MT):', 'RULED (Dec 2, 2026):'
assert c['scene'].startswith('02 ') and c['fit'].count(OLD) == 1
c['fit'] = c['fit'].replace(OLD, NEW)
json.dump(doc, open(LAY, 'w'), indent=1); print('patched', hashlib.sha256(open(LAY, 'rb').read()).hexdigest())
