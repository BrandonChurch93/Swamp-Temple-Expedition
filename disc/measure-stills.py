# Measures the four stills + the judged view by code (no picture opened): python3 measure-stills.py
import json, re, hashlib, sys
from PIL import Image
import numpy as np
R = '/home/user/workspace/ste'; S = R + '/out/work/stills/disc/'
cfg = json.load(open(R + '/config/showcase.json'))
hands = cfg['tools']['parts']['handsUnit']
src = open(R + '/src/core/standins.ts').read()
mark = [float(x) for x in re.search(r'const MARK_STANDIN: Vec3 = \[([^\]]+)\]', src).group(1).split(',')]
def colour(name):
    h = 0x811c9dc5
    for ch in name:
        h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return [0.25 + 0.75 * ((h >> s) & 0xff) / 255 for s in (0, 8, 16)]
def img(n): return np.asarray(Image.open(S + n).convert('RGB')).astype(np.float64)
def shade(a, c, tol=3.0):
    c = np.array(c) * 255.0
    s = (a @ c) / (c @ c)
    res = np.abs(a - s[..., None] * c).max(axis=-1)
    return (res <= tol) & (s > 0.04) & (s < 1.02)
def sha(n): return hashlib.sha256(open(S + n, 'rb').read()).hexdigest()
out = {'markStandIn': mark, 'handsDisc': hands + '.disc', 'colourHandsDisc255': [round(v * 255, 1) for v in colour(hands + '.disc')],
       'door': 'gate.round-stone-door', 'colourDoor255': [round(v * 255, 1) for v in colour('gate.round-stone-door')]}
sm, sf = img('standins-gate-disc-main.png'), img('standins-gate-disc-far.png')
im, if_ = img('ids-gate-disc-main.png'), img('ids-gate-disc-far.png')
jm, jf = img('judged-gate-test-main.png'), img('judged-gate-test-far.png')
out['size'] = [list(x.shape[:2][::-1]) for x in (sm, sf, im, if_, jm, jf)]
fm, ff = shade(sm, mark), shade(sf, mark)
changed = np.abs(sm - sf).max(axis=-1) > 0
ys, xs = np.nonzero(changed)
out['standins'] = {'flaggedPxMain': int(fm.sum()), 'flaggedPxFar': int(ff.sum()), 'pxDiffer': int(changed.sum()),
                   'boxOfDiffer_x0y0x1y1': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None,
                   'flaggedInDifferMain': int((fm & changed).sum()), 'flaggedInDifferFar': int((ff & changed).sum()),
                   'flaggedOutsideDifferMain': int((fm & ~changed).sum()), 'flaggedOutsideDifferFar': int((ff & ~changed).sum())}
if len(xs):
    x0, y0, x1, y1 = out['standins']['boxOfDiffer_x0y0x1y1']
    box = np.zeros_like(changed); box[y0:y1 + 1, x0:x1 + 1] = True
    out['standins']['flaggedInBoxMain'] = int((fm & box).sum()); out['standins']['flaggedInBoxFar'] = int((ff & box).sum())
dm, df = shade(im, colour(hands + '.disc')), shade(if_, colour(hands + '.disc'))
om, of = shade(im, colour('gate.round-stone-door')), shade(if_, colour('gate.round-stone-door'))
chi = np.abs(im - if_).max(axis=-1) > 0
out['ids'] = {'handsDiscPxMain': int(dm.sum()), 'handsDiscPxFar': int(df.sum()), 'doorPxMain': int(om.sum()), 'doorPxFar': int(of.sum()), 'pxDiffer': int(chi.sum()),
              'handsDiscInDifferFar': int((df & chi).sum()), 'idsDifferInsideStandinsDiffer': int((chi & changed).sum())}
out['judged'] = {'pxDiffer': int((np.abs(jm - jf).max(axis=-1) > 0).sum()), 'shaMain': sha('judged-gate-test-main.png'), 'shaFar': sha('judged-gate-test-far.png')}
out['sha256'] = {n: sha(n) for n in ('standins-gate-disc-main.png', 'ids-gate-disc-main.png', 'standins-gate-disc-far.png', 'ids-gate-disc-far.png')}
json.dump(out, open(R + '/out/work/disc/stills-measure.json', 'w'), indent=1)
print(json.dumps(out, indent=1))
