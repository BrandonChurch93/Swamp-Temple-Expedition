# Round 3 of the hands' quality (agent/hands-quality-two-bake, Dec 12, 2026): the numbers of the bake changed from round 2's, by rule.
# tools.json of this branch is what this script writes from round 2's tools.json (agent/hands-quality-bake at 87cf192d):
#   git show 87cf192d:pipeline/blender/hands/tools.json > /tmp/tools.r2.json
#   python3 pipeline/blender/hands/q3.py /tmp/tools.r2.json pipeline/blender/hands/tools.json
# The numbers of the rule are the defaults of P below; a key=value after the two paths changes one for a trial.
# What each is for (the lead's mail 59, point 3 a, in the reader's order), each MEASURED on stills of hands.test at
# the preview tier, 1280 by 720, tick 0, seed 1936, beside T-B (the tin's red over green and blue over green, of 255):
# - red, green, blue, value: the tin's grey. Round 1 and round 2 held it as (1, 0.95, 1.24) of its value; on the page
#   the walls then stood red over green by 1.15 to 1.17 (T-B: 1.03 to 1.05), a mauve. Now (0.86, 0.95, 1.184) of a
#   value a quarter higher: the walls stand at 1.04, blue over green 0.96 to 0.99.
# - upR, upG, upB: the faces that look up take the green of the light among the leaves (red over green 0.88 where the
#   walls stood at 1.02 with one grey for all); a tint worked into the greys there, by how far a face looks up.
# - pale, edge: the pale layers and the worn rims a little lighter, for the metal's spread of tone.
# - sheen: a soft paler band on the tank's shoulder.
# - rustR, rustG, rustB, rustCrisp, flake*, shoulder*: rust browner and darker, its patches with a crisper rim and
#   less of the broad patch on the tank's shoulder.
# - wickWorn: the burner's dome is brass again (round 1's), marked for the brass's own dull handled layer.
# - pits*: more of the small dark pits, finer.
# - soot*: the chimney's wall darker again, in patches, its holes still seen.
# - flameW, flameH: the flame's breadth and height as shares of round 2's, as a tear with its broadest low; its
#   middle stays at 0.3457 to the last digit.
# - lid*: the lid's dark tin away from the green it took from above, its red held down (0.8) so that it stands no redder
#   than the walls (MEASURED: at 0.97 the lid stood red over green 1.17 in hands.test and in the alligator's view; at 0.85, 1.08).
# python3 q3.py <round 2's tools.json> <out tools.json> [key=value ...]
import json, sys
src, dst = sys.argv[1:3]
P = dict(red=0.86, green=1.0, blue=0.955, value=1.25, pale=1.15, edge=1.2, rustR=0.72, rustG=0.95, rustB=1.25, rustCrisp=0.5, pitsFrom=0.665, pitsTo=0.7, pitsPer=230.0,
         sootFrom=0.41, sootTo=0.72, wickWorn=0.75, flameW=0.86, flameH=0.86, lidB=1.3, lidR=0.8, lidSpeck=0.85, sheen=0.3, upR=1.18, upG=0.96, upB=1.08, flakeFrom=0.69, flakeTo=0.72, shoulderFrom=0.725, shoulderTo=0.755, lidUp=1.0)
for a in sys.argv[3:]:
    k, v = a.split('='); P[k] = float(v)
t = json.load(open(src)); tin = t['swatches']['tin']; W = tin['wear']
def is_grey(c): return abs(c[1] / c[0] - 0.95) < 0.012 and abs(c[2] / c[0] - 1.24) < 0.012
def is_rust(c): return c[0] > 1.5 * c[2]
def r4(c): return [round(x, 4) for x in c]
def grey(c, more=1.0):       # the tin's grey: of the value v that stood as (1, 0.95, 1.24) v, now (red, 0.95 green, 1.24 blue) v, lighter by value
    v = c[0] * P['value'] * more; return r4([v * P['red'], v * 0.95 * P['green'], v * 1.24 * P['blue']])
tin['colour'] = grey(tin['colour'])
for i, l in enumerate(W):
    c = l['colour']
    if is_grey(c): l['colour'] = grey(c, P['pale'] if i in (2, 3) else P['edge'] if i == 10 else 1.0)
    elif is_rust(c):
        l['colour'] = r4([c[0] * P['rustR'], c[1] * P['rustG'], c[2] * P['rustB']])
        if i in (11, 14, 15, 16, 17) and P['rustCrisp'] < 1:       # the broad patches and the bands: a crisper rim (the mask's rise is narrower, its middle where it was)
            m = (l['from'] + l['to']) / 2; h = (l['to'] - l['from']) / 2 * P['rustCrisp']; l['from'] = round(m - h, 4); l['to'] = round(m + h, 4)
W[15]['from'] = P['shoulderFrom']; W[15]['to'] = P['shoulderTo']
W[12]['from'] = P['flakeFrom']; W[12]['to'] = P['flakeTo']
W[27]['from'] = P['pitsFrom']; W[27]['to'] = P['pitsTo']; W[27]['perMetre'] = P['pitsPer']
W[28]['from'] = P['sootFrom']; W[28]['to'] = P['sootTo']
if P['sheen'] > 0:       # a soft paler band on the tank's shoulder and on the hood's skirt: the faces that look up and out
    W.insert(9, {'note': 'round 3: a soft paler sheen on the tank', 'colour': grey([0.2805, 0.2665, 0.3478], 1 + P['sheen']), 'rough': 0.4, 'perMetre': 12.0, 'detail': 3.0, 'from': 0.4, 'to': 0.7, 'band01': [0.1, 0.16, 0.2, 0.235]})
if P['upR'] != 1 or P['upB'] != 1:       # a tint of the faces that look up, worked into the greys under it and laid under the grime and the rust: the world's light from above is green
    W.insert(10 if P['sheen'] > 0 else 9, {'note': 'round 3: the faces that look up take the green of the light among the leaves; the tin there is tinted against it, by how far the face looks up, and keeps its own light and dark', 'colour': [P['upR'], P['upG'], P['upB']], 'blend': 'MULTIPLY', 'perMetre': 10.0, 'detail': 2.0, 'from': 0.9, 'to': 1.3, 'up': [0.05, 0.55, 1.0]})
L = t['lantern']; L['wickKind'] = 'brass'; L['wickWorn'] = P['wickWorn']
mid = 0.3457; f = json.load(open(src))['lantern']['flame']
shape = [(0.0, -1.0), (0.60, -0.90), (1.0, -0.56), (0.93, -0.28), (0.60, 0.16), (0.28, 0.56), (0.09, 0.83), (0.0, 1.0)]       # a tear: its broadest low, a long taper to the tip (shares of the half breadth and of the half height)
hw = 0.1231 * P['flameW']; hh = (0.3888 - 0.3026) / 2 * P['flameH']
L['flame'] = [[round(a * hw, 4), round(mid + b * hh, 4)] for a, b in shape]
assert abs((L['flame'][0][1] + L['flame'][-1][1]) / 2 - mid) < 1e-9
R = t['swatches']['rust']
def lid(c, more=1.0): return r4([c[0] * P['lidR'] * more, c[1] * more, c[2] * P['lidB'] * more])
R['colour'] = lid(R['colour']); R['wear'][0]['colour'] = lid(R['wear'][0]['colour'], P['lidSpeck']); R['wear'][2]['colour'] = lid(R['wear'][2]['colour'])
if P['lidUp'] > 0:       # the lid looks up: the same tint against the green from above, under its grain
    R['wear'].insert(0, {'note': 'round 3: the tint of the faces that look up, as the tin has it', 'colour': [P['upR'], P['upG'], P['upB']], 'blend': 'MULTIPLY', 'perMetre': 10.0, 'detail': 2.0, 'from': 0.9, 'to': 1.3, 'up': [0.05, 0.55, 1.0]})
t['q3'] = {'note': 'Round 3 of the hands quality (agent/hands-quality-two-bake, Dec 12, 2026): written by q3.py from the numbers of round 2 (87cf192d); the numbers of the rule are here.', 'numbers': P}
json.dump(t, open(dst, 'w'), indent=1); open(dst, 'a').write('\n')
print(json.dumps(P))
