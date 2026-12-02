# Sixth small patch (manager's mail of Dec 2, 2026): two time stamps in rulings.changed are set to the time the files were written, not the time on the mail.
# Changes two strings and nothing else. Does not rebuild the layout and does not run the camera solve. Throwaway planning code. Run once, after patch05.py.
import json, os, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); LAY = os.path.join(HERE, '..', '..', 'planning', 'Swamp Temple Expedition - World Layout.json')
assert hashlib.sha256(open(LAY, 'rb').read()).hexdigest().startswith('836d88b9'), 'not the fifth-pass file'
doc = json.load(open(LAY)); C = doc['rulings']['changed']
OLD4, NEW4 = 'Fourth pass, Dec 2, 2026, 12:24 AM MT:', 'Fourth pass, Dec 2, 2026, 12:27 AM MT:'   # fit_report.json was written 12:27:08 AM MT
OLD5, NEW5 = 'Fifth pass, Dec 2, 2026, 1:22 AM MT:', 'Fifth pass, Dec 2, 2026, 1:20 AM MT:'       # patch05.py wrote the data 1:20:07 AM MT
assert C[5].startswith(OLD4) and C[6].startswith(OLD5) and len(C) == 7
C[5] = NEW4 + C[5][len(OLD4):]; C[6] = NEW5 + C[6][len(OLD5):]
json.dump(doc, open(LAY, 'w'), indent=1); print('patched', hashlib.sha256(open(LAY, 'rb').read()).hexdigest())
