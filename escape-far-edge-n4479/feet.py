# Note n4479: where the falls come down by the code of main (src/scenes/escape/torrents.ts, torrentSources; src/world/pool.ts, feetOf and the
# sheet's foam), reckoned from the numbers of config/showcase.json and config/look.json, and the rows of the still those places fall in.
import json, math, sys, numpy as np
exec(open('out/work/escape-edge/cast.py').read().split("BOX = {")[0].replace("J = json.load(open(sys.argv[1]))", "J = json.load(open('out/work/escape-boil/main-fb5b11846.escape.test.preview.json'))"))
import subprocess
ROOT, AT = sys.argv[1], sys.argv[2]; WATER = 0.197
show = lambda name: json.loads(subprocess.run(['git', '-C', ROOT, 'show', AT + ':' + name], capture_output=True, check=True).stdout)
K = show('config/showcase.json')['units']['escape']['build']['torrents']
def find(o, key):
    if isinstance(o, dict):
        if key in o: return o[key]
        for v in o.values():
            r = find(v, key)
            if r is not None: return r
R = find(show('config/look.json'), 'water')['risen']
row = lambda x, z: cast(np.array([[x, WATER, z]]))[0]
print('the water at %.3f m (tick 900); the flood runs to (x, z) %s; a foot adds %.2f to the cover %.2f of the foam; it reaches %.2f m past the foot and %.1f times as far down the run' % (WATER, R['runTo'], R['foamFoot01'], R['foamCover01'], R['foamFootM'], R['foamStretch']))
for side, lip in K['lips'].items():
    mid = [(a + b) / 2 for a, b in zip(lip['min'], lip['max'])]; into = 1 if mid[0] < 0 else -1
    drop = mid[1] - WATER; s = min(math.sqrt(2 * drop / K['pullMps2']), K['fall']['lifeS'])
    for name, v in [('first', K['fall']['speedMps'])] + [(m['name'], m['speedMps']) for m in K['more']]:
        x = mid[0] + into * v * s; c = row(x, mid[2])
        print('  %s, fall %s: %.2f m/s for %.3f s: comes down at x %.2f, z %.2f: %.2f m before the eye, row %.0f, col %.0f' % (side, name, v, s, x, mid[2], c[2], c[1], c[0]))
    x = mid[0] + into * K['fall']['speedMps'] * s; half = max(2 * K['spray']['halfWidthM'], lip['max'][2] - lip['min'][2]) / 2
    up, down = mid[2] - half - R['foamFootM'], mid[2] + (half + R['foamFootM']) * R['foamStretch']
    print('  %s, the foot the sheet takes (the spray\'s box of birth): x %.2f, z %.2f, half %.3f m; its foam from z %.2f (row %.0f) to z %.2f (row %.0f), x %.2f..%.2f' % (side, x, mid[2], half, up, row(x, up)[1], down, row(x, down)[1], x - half - R['foamFootM'], x + half + R['foamFootM']))
S = K['spray']
print('the spray: %d a second a side, %.1f s of life, thrown up at %.1f m/s (%.2f m high at most), specks of %.3f m, born over %.2f m across' % (S['perSecond'], S['lifeS'], S['upMps'], S['upMps'] ** 2 / (2 * K['pullMps2']), S['sizeM'], 2 * S['halfWidthM']))
for z in (-20.5, -20.8, -21.0, -22.4, -23.5, -24.0, -28.0): print('  the sheet at x 0, z %.1f: row %.1f' % (z, row(0, z)[1]))
for x in (-1.2, 1.2): print('  the far door\'s jamb at x %.1f, z -28: col %.0f' % (x, row(x, -28.0)[0]))
