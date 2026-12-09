# The wave's stills, counted by code (n3567 pt 4): the ids still and the stand-ins still of ONE frame of the performer's whole take. No still is opened by eye, none is marked, cropped or scaled.
#   python3 out/work/gates/wave-measure.py     -> out/work/wave/stills-measure.json + .txt
import json, re, hashlib
from PIL import Image
import numpy as np
R = '/home/user/workspace/ste'; T = R + '/out/work/wt-far2'; S = R + '/out/work/wave/stills/'
src = open(T + '/src/core/standins.ts').read()
mark = [float(x) for x in re.search(r'const MARK_STANDIN: Vec3 = \[([^\]]+)\]', src).group(1).split(',')]
def colour(name):
    h = 0x811c9dc5
    for ch in name:
        h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return [0.25 + 0.75 * ((h >> s) & 0xff) / 255 for s in (0, 8, 16)]
def img(n): return np.asarray(Image.open(S + n).convert('RGB')).astype(np.float64)
def shade(a, c, tol=3.0):   # px whose colour is the named colour times one share of light (as the disc's measure of Dec 9 read it)
    c = np.array(c) * 255.0; s = (a @ c) / (c @ c); res = np.abs(a - s[..., None] * c).max(axis=-1)
    return (res <= tol) & (s > 0.04) & (s < 1.02)
def box(m):
    ys, xs = np.nonzero(m); return None if len(xs) == 0 else [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
WAVE = 'escape.the-wave'
rows = json.load(open(T + '/src/scenes/escape/parts.json'))
reg = json.load(open(T + '/parts/PARTS.json'))
def walk(o):
    if isinstance(o, dict):
        if isinstance(o.get('id'), str) and '.' in o['id']: names_all.add(o['id'])   # a part's own name: unit.part
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
names_all = set(); walk(reg); walk(rows); assert WAVE in names_all, 'the wave is not named in the lists'
wc = np.array(colour(WAVE)); near = []
for n in sorted(names_all):
    if n == WAVE: continue
    c = np.array(colour(n)); k = (c @ wc) / (wc @ wc)   # the nearest that name's colour comes to a share of the wave's colour, in steps of 255
    d = float(np.abs(c - k * wc).max() * 255)
    if d <= 6.0: near.append([n, round(d, 2)])
out = {'wave': WAVE, 'colourWave255': [round(v * 255, 1) for v in colour(WAVE)], 'markStandIn': mark, 'namesRead': len(names_all), 'namesWhoseColourComesWithin6StepsOfAShareOfTheWaves': near, 'sets': {}}
for tag, stem, wantInputs, wantTick in (('the take played (the set that counts)', 'wave-take-frame20198', 41152, 40396), ('drawn in error (the take NOT played; counts for nothing)', 'wave-frame40397', None, None)):
    rec = {k: json.load(open(S + f'{stem}.{k}.json')) for k in ('plain', 'ids', 'standins')}
    o = {'files': {}, 'take': rec['ids']['take'], 'drawn': {k: rec['ids']['drawn'].get(k) for k in ('kind', 'index', 'tick', 'seconds', 'tier', 'samples', 'standIn')}, 'lookLeftOut': rec['ids']['drawn'].get('lookLeftOut'), 'things': rec['ids'].get('things')}
    for k in ('plain', 'ids', 'standins'):
        raw = open(S + f'{stem}.{k}.png', 'rb').read(); assert hashlib.sha256(raw).hexdigest() == rec[k]['sha256'], (stem, k)
        o['files'][k] = {'file': f'out/work/wave/stills/{stem}.{k}.png', 'bytes': len(raw), 'sha256': rec[k]['sha256'], 'pixelSha256': rec[k]['pixelSha256'], 'size': [rec[k]['width'], rec[k]['height']], 'tier': rec[k]['tier'], 'diagnostic': rec[k]['diagnostic'], 'commit': rec[k]['code']['commit'], 'commitDirty': rec[k]['code']['commitDirty'], 'tick': rec[k]['drawn']['tick'], 'inputsHandled': rec[k]['take']['inputsHandled']}
    if wantInputs is not None:
        for k in rec: assert rec[k]['take']['inputs'] == wantInputs and rec[k]['take']['inputsHandled'] == wantInputs and rec[k]['drawn']['tick'] == wantTick, (k, rec[k]['take'], rec[k]['drawn']['tick'])
    o['waveNamedAmongTheRecordsStandIns'] = any(s.get('part') == WAVE for s in rec['ids'].get('standIns', []))
    o['standInPartsOfTheEscapeInTheRecord'] = sorted(s['part'] for s in rec['ids'].get('standIns', []) if s.get('unit') == 'escape')
    ids, st = img(f'{stem}.ids.png'), img(f'{stem}.standins.png'); assert ids.shape == st.shape
    wm = shade(ids, colour(WAVE)); mm = shade(st, mark); total = wm.size
    o['ids'] = {'px': int(total), 'wavePx': int(wm.sum()), 'waveBox_x0y0x1y1': box(wm)}
    grey = (np.abs(st[..., 0] - st[..., 1]) <= 1) & (np.abs(st[..., 1] - st[..., 2]) <= 1)
    o['standins'] = {'markPxInTheFrame': int(mm.sum()), 'markBox_x0y0x1y1': box(mm), 'markPxOnTheWavesPx': int((mm & wm).sum()), 'greyPxOnTheWavesPx (r, g, b within 1 step)': int((grey & wm).sum()), 'neitherGreyNorMarkOnTheWavesPx': int((wm & ~grey & ~mm).sum())}
    if wm.sum() and near:   # a name whose colour comes near a share of the wave's: which of the two does each px of the mask lie nearer?
        def resid(c):
            c = np.array(c) * 255.0; a = ids[wm]; k = (a @ c) / (c @ c); return np.abs(a - k[..., None] * c).max(axis=-1)
        rw = resid(colour(WAVE)); o['ids']['largestRestAgainstTheWavesColour'] = round(float(rw.max()), 3); o['ids']['coloursOnTheMask (count, RGB), the five most'] = sorted(zip(*[x.tolist() for x in np.unique(ids[wm].astype(np.int64), axis=0, return_counts=True)][::-1]), reverse=True)[:5]
        for n, _ in near:
            rn = resid(colour(n)); o['ids']['against ' + n] = {'pxNearerTheWave': int((rw < rn).sum()), 'pxNearerThatName': int((rn < rw).sum()), 'pxEqual': int((rn == rw).sum()), 'thatNamesColour255': [round(v * 255, 1) for v in colour(n)]}
    if wm.sum():
        sub = st[wm].astype(np.int64); cols, cnt = np.unique(sub, axis=0, return_counts=True)
        o['standins']['coloursOnTheWavesPx (count, RGB), the five most'] = sorted(zip(cnt.tolist(), [tuple(int(v) for v in c) for c in cols]), reverse=True)[:5]
    out['sets'][tag] = o
json.dump(out, open(R + '/out/work/wave/stills-measure.json', 'w'), indent=1); txt = json.dumps(out, indent=1); open(R + '/out/work/wave/stills-measure.txt', 'w').write(txt + '\n'); print(txt)
