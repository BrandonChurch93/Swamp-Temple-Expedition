# The torrents' stills, counted by code (n3658/n3659 (c)): the view escape.test drawn before (main) and after (the flag's branch), three kinds each.
# No still is opened by eye, none is marked, cropped or scaled.
#   python3 out/work/gates/torrents-measure.py   -> out/work/torrents/measure.json + .txt
import json, re, hashlib
from PIL import Image
import numpy as np
R = '/home/user/workspace/ste'; T = R + '/out/work/wt-far2'; S = R + '/out/work/torrents/stills/'
src = open(T + '/src/core/standins.ts').read()
mark = [float(x) for x in re.search(r'const MARK_STANDIN: Vec3 = \[([^\]]+)\]', src).group(1).split(',')]
def colour(name):
    h = 0x811c9dc5
    for ch in name:
        h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return [0.25 + 0.75 * ((h >> s) & 0xff) / 255 for s in (0, 8, 16)]
def img(p): return np.asarray(Image.open(S + p).convert('RGB')).astype(np.float64)
def shade(a, c, tol=3.0):   # px whose colour is the named colour times one share of light (as the wave's measure read it)
    c = np.array(c) * 255.0; s = (a @ c) / (c @ c); res = np.abs(a - s[..., None] * c).max(axis=-1)
    return (res <= tol) & (s > 0.04) & (s < 1.02)
def box(m):
    ys, xs = np.nonzero(m); return None if len(xs) == 0 else [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
TOR = 'escape.torrents-through-the-side-walls-of-the-hall'; VIEW = 'escape.test'
rows = json.load(open(T + '/src/scenes/escape/parts.json')); reg = json.load(open(T + '/parts/PARTS.json'))
names_all = set()
def walk(o):
    if isinstance(o, dict):
        if isinstance(o.get('id'), str) and '.' in o['id']: names_all.add(o['id'])
        for v in o.values(): walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(reg); walk(rows); assert TOR in names_all, 'the torrents are not named in the lists'
tc = np.array(colour(TOR)); near = []
for n in sorted(names_all):
    if n == TOR: continue
    c = np.array(colour(n)); k = (c @ tc) / (tc @ tc); d = float(np.abs(c - k * tc).max() * 255)
    if d <= 6.0: near.append([n, round(d, 2)])
out = {'part': TOR, 'view': VIEW, 'partsColour255': [round(v * 255, 1) for v in colour(TOR)], 'markStandIn': mark, 'namesRead': len(names_all), 'namesWhoseColourComesWithin6StepsOfAShareOfTheParts': near, 'sides': {}}
masks = {}
for side, tag in (('A', 'before'), ('B', 'after')):
    rec = {k: json.load(open(S + f'{side}/{VIEW}.{k}.json')) for k in ('plain', 'ids', 'standins')}
    o = {'side': tag, 'commit': rec['ids']['code']['commit'], 'files': {}}
    for k in ('plain', 'ids', 'standins'):
        raw = open(S + f'{side}/{VIEW}.{k}.png', 'rb').read(); assert hashlib.sha256(raw).hexdigest() == rec[k]['sha256'], (side, k)
        assert rec[k]['code']['commit'] == o['commit'] and rec[k]['code']['commitDirty'] is False and rec[k]['tier'] == 'rough' and rec[k]['drawn']['tick'] == 900 and rec[k]['drawn']['view'] == VIEW, (side, k)
        a = np.asarray(Image.open(S + f'{side}/{VIEW}.{k}.png').convert('RGBA'))
        o['files'][k] = {'file': f'out/work/torrents/stills/{side}/{VIEW}.{k}.png', 'bytes': len(raw), 'sha256': rec[k]['sha256'], 'pixelSha256': rec[k]['pixelSha256'], 'decodedRgbaSha256 (mine)': hashlib.sha256(a.tobytes()).hexdigest(), 'size': [rec[k]['width'], rec[k]['height']], 'tier': rec[k]['tier'], 'diagnostic': rec[k]['diagnostic'], 'tick': rec[k]['drawn']['tick']}
    o['recordsStandInParts'] = sorted(s['part'] for s in rec['ids'].get('standIns', []))
    o['partNamedAmongTheRecordsStandIns'] = {k: any(s.get('part') == TOR for s in rec[k].get('standIns', [])) for k in rec}
    o['things'] = {k: rec[k].get('things') for k in rec}
    ids, st = img(f'{side}/{VIEW}.ids.png'), img(f'{side}/{VIEW}.standins.png'); assert ids.shape == st.shape
    tm = shade(ids, colour(TOR)); mm = shade(st, mark); masks[side] = (tm, mm, ids, st)
    grey = (np.abs(st[..., 0] - st[..., 1]) <= 1) & (np.abs(st[..., 1] - st[..., 2]) <= 1)
    o['ids'] = {'px': int(tm.size), 'partsPx': int(tm.sum()), 'partsBox_x0y0x1y1': box(tm)}
    o['standins'] = {'markPxInTheFrame': int(mm.sum()), 'markBox_x0y0x1y1': box(mm), 'markPxOnThePartsPx': int((mm & tm).sum()), 'greyPxOnThePartsPx (r, g, b within 1 step)': int((grey & tm).sum()), 'neitherGreyNorMarkOnThePartsPx': int((tm & ~grey & ~mm).sum())}
    if tm.sum():
        sub = st[tm].astype(np.int64); cols, cnt = np.unique(sub, axis=0, return_counts=True)
        o['standins']['coloursOnThePartsPx (count, RGB), the five most'] = sorted(zip(cnt.tolist(), [tuple(int(v) for v in c) for c in cols]), reverse=True)[:5]
        def resid(c):
            c = np.array(c) * 255.0; a = ids[tm]; k = (a @ c) / (c @ c); return np.abs(a - k[..., None] * c).max(axis=-1)
        rw = resid(colour(TOR)); o['ids']['largestRestAgainstThePartsColour'] = round(float(rw.max()), 3)
        for n, _ in near:
            rn = resid(colour(n)); o['ids']['against ' + n] = {'pxNearerThePart': int((rw < rn).sum()), 'pxNearerThatName': int((rn < rw).sum()), 'pxEqual': int((rn == rw).sum())}
    out['sides'][tag] = o
A, B = out['sides']['before'], out['sides']['after']
rawA = open(S + f'A/{VIEW}.plain.png', 'rb').read(); rawB = open(S + f'B/{VIEW}.plain.png', 'rb').read()
out['theJudgedView (plain)'] = {'bytesBefore': len(rawA), 'bytesAfter': len(rawB), 'fileBytesTheSame': rawA == rawB, 'bytesThatDiffer': (sum(x != y for x, y in zip(rawA, rawB)) + abs(len(rawA) - len(rawB))), 'sha256TheSame': A['files']['plain']['sha256'] == B['files']['plain']['sha256'], 'pixelSha256TheSame': A['files']['plain']['pixelSha256'] == B['files']['plain']['pixelSha256'], 'decodedPxThatDiffer': int((np.asarray(Image.open(S + f'A/{VIEW}.plain.png').convert('RGBA')) != np.asarray(Image.open(S + f'B/{VIEW}.plain.png').convert('RGBA'))).any(axis=-1).sum())}
out['theIdsView'] = {'fileBytesTheSame': open(S + f'A/{VIEW}.ids.png', 'rb').read() == open(S + f'B/{VIEW}.ids.png', 'rb').read(), 'partsMaskTheSame': bool((masks['A'][0] == masks['B'][0]).all())}
dst = (masks['A'][3] != masks['B'][3]).any(axis=-1)
out['theStandinsView'] = {'pxThatDifferBeforeToAfter': int(dst.sum()), 'ofThoseOnThePartsPx (after)': int((dst & masks['B'][0]).sum()), 'ofThoseOffThePartsPx': int((dst & ~masks['B'][0]).sum()), 'boxOfThePxThatDiffer_x0y0x1y1': box(dst), 'markPxBefore': A['standins']['markPxInTheFrame'], 'markPxAfter': B['standins']['markPxInTheFrame'], 'markPxGained': int((masks['B'][1] & ~masks['A'][1]).sum()), 'markPxLost': int((masks['A'][1] & ~masks['B'][1]).sum())}
out['standInPartsInTheRecord'] = {'onlyAfter': sorted(set(B['recordsStandInParts']) - set(A['recordsStandInParts'])), 'onlyBefore': sorted(set(A['recordsStandInParts']) - set(B['recordsStandInParts'])), 'before': len(A['recordsStandInParts']), 'after': len(B['recordsStandInParts'])}
json.dump(out, open(R + '/out/work/torrents/measure.json', 'w'), indent=1); txt = json.dumps(out, indent=1); open(R + '/out/work/torrents/measure.txt', 'w').write(txt + '\n'); print(txt)
