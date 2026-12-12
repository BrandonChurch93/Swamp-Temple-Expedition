# Note n4365 point 1 and n4368: lay the row "heart-leaf-litter" in config/look.json directly after "leaf-litter"
# (a full copy, colour and darkColour its own), and the unit "heart" in surfaces.wearByUnit after "gate".
# use: python3 lay-row.py <r> <g> <b> <dr> <dg> <db>    (run in the tree's root; text edit, the file's own layout kept)
import sys, json
col = [float(v) for v in sys.argv[1:4]]; dark = [float(v) for v in sys.argv[4:7]]
p = 'config/look.json'; L = open(p).read().split('\n')
a = L.index('      "leaf-litter": {'); b = next(i for i in range(a, len(L)) if L[i] == '      },')
assert L[b + 1].startswith('      "core": {'), L[b + 1][:40]
row = json.loads('{' + '\n'.join(L[a:b]) + '}}')['leaf-litter']
WHO = "set by the builder of the heart's ground on Dec 12, 2026 (the lead's word on ask 59, in the deputy's note n4365 of Dec 11, 2026: one row for fallen leaves, worn by the heart alone, the shared row unchanged; leaf colour only)"
row['note'] = "Fallen leaves on the heart's paving: the leaves and twigs the heart's two floors carry, dry, matte. A row of the heart's own, worn by the heart alone through surfaces.wearByUnit in place of leaf-litter, which stays as it is for every other unit (the lead's word on ask 59, in the deputy's note n4365 of Dec 11, 2026). A full copy of leaf-litter as it stood on Dec 12, 2026; only colour and darkColour are its own. No glow, no light term and no value of light, sky or air is touched."
row['colour'] = col
row['colourNote'] = "The build's starting number, " + WHO + ". The colour of the surface where it is lightest. leaf-litter has [0.085, 0.058, 0.034]: at that colour a leaf on the heart's paving reads as the stone it lies on. The hue is leaf-litter's own, kept; the lightness is set by measuring a leaf against the stone beside it in the heart's test view and in S12, each in the same light, never against S12's sunlit patches (agent/hero-report, heart-leaves-n4365). Free to tune."
row['darkColour'] = dark
row['darkColourNote'] = "The build's starting number, " + WHO + ". The colour in its grain, cracks and furrows. leaf-litter has [0.022, 0.015, 0.009]; made lighter by the same share as colour, the hue kept. Free to tune."
for k in row:
    if k.endswith('Note'): assert row[k].startswith("The build's starting number"), k
text = json.dumps({'heart-leaf-litter': row}, indent=2, ensure_ascii=False).split('\n')[1:-1]
text = ['    ' + t for t in text]; text[-1] += ','
assert text[0] == '      "heart-leaf-litter": {' and text[-1] == '      },', (text[0], text[-1])
L[b + 1:b + 1] = text
g = L.index('    "wearByUnit": {'); h = next(i for i in range(g, len(L)) if L[i] == '      "hands": {')
assert L[h - 1] == '      },'
wear = {'heart': {'leaf-litter': {'wears': 'heart-leaf-litter', 'wearsNote': "The build's starting number (here a name: the surface worn), " + WHO + ": the leaves and twigs of the heart's two floors (chamber paving, stepping slabs in front of the altar) wear a row of the heart's own, laid after gate and before hands as the quality team asked (the deputy's note n4368)."}}}
wt = ['    ' + t for t in json.dumps(wear, indent=2, ensure_ascii=False).split('\n')[1:-1]]; wt[-1] += ','
L[h:h] = wt
open(p, 'w').write('\n'.join(L))
j = json.load(open(p)); ks = list(j['surfaces']['byName']); i = ks.index('leaf-litter'); print(ks[i:i + 3], list(k for k in j['surfaces']['wearByUnit'] if k != 'note'), j['surfaces']['byName']['heart-leaf-litter']['colour'])
old = j['surfaces']['byName']['leaf-litter']; new = j['surfaces']['byName']['heart-leaf-litter']
print('keys the same:', list(old) == list(new), '; values that differ:', [k for k in old if old[k] != new[k]])
