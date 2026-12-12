"""Makes a card sheet of lighter, thinner strands out of a made card sheet of the boardwalk's folder (RECIPE.md, A sheet made from a made sheet).

    python3 pipeline/generated/boardwalk/thread_sheet.py --out <folder> [--only <name>]

For each row of `threads` in sheets.params.json: the made sheet `public/models/boardwalk/<of>.colour.png` is read and never written, and
`<out>/<name>.colour.png` is written: the same size, every sprig in the same box (so the cards of the meshes fit it as they fit the first).
- The colour: every texel's three values `gain` times as large (8 bits, sRGB, held at 255), the clear ones too, so that no dark rim shows.
- The cut-out: a texel is strand where its alpha is at or over the look's cut (`surfaces.sheets.alphaCut01`, config/look.json, read only).
  A hank is combed into threads: a noise drawn out down the sheet (`lenPx` long, `widePx` wide, its threads wandering aside by up to about
  `wanderPx` over `wanderLenPx`) keeps `runTo` of every `runFrom` strand texels, those where the noise is highest; a strand no thicker than
  `thinPx` to a side (a loose thread of the sprig) is kept whole. What is not kept, and the faint texels under the cut, become clear
  (alpha 0). A kept texel keeps its alpha.
`thread-sheets.json` in the same folder says what was made, with the measured figures. No number is this script's own: the numbers come from
sheets.params.json, the seed from config/showcase.json, the cut from config/look.json, the cap on a shipped file from config/showcase.json.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LOOK = json.load(open(os.path.join(ROOT, 'config', 'look.json'), encoding='utf8'))
PAR = json.load(open(os.path.join(HERE, 'sheets.params.json'), encoding='utf8'))
CAP = CFG['repo']['hostedFileMaxMb'] * 1024 * 1024
CUT = int(np.ceil(LOOK['surfaces']['sheets']['alphaCut01'] * 255))
FOLDER = os.path.join(ROOT, 'public', 'models', os.path.basename(HERE))
OUT = sys.argv[sys.argv.index('--out') + 1]
ONLY = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
os.makedirs(OUT, exist_ok=True)

def figures(rgba):
    """What the strand of a sheet measures: its share of the sheet, its middle colour, and its level runs (the middle one, and three quarters)."""
    strand = rgba[..., 3] >= CUT; lengths = []
    for row in strand:
        d = np.diff(np.concatenate(([0], row.astype(np.int8), [0])))
        lengths.extend((np.nonzero(d == -1)[0] - np.nonzero(d == 1)[0]).tolist())
    lengths = np.array(lengths)
    return {'strandShare': round(float(strand.mean()), 4), 'strandMiddleColour': [int(v) for v in np.median(rgba[..., :3][strand], axis=0)],
            'runMiddle': float(np.median(lengths)), 'runThreeQuarters': float(np.percentile(lengths, 75)), 'runs': int(len(lengths))}

def thread(name, P):
    src = np.asarray(Image.open(os.path.join(FOLDER, P['of'] + '.colour.png')).convert('RGBA')); h, w = src.shape[:2]
    out = src.copy()
    out[..., :3] = np.clip(np.round(src[..., :3].astype(np.float64) * P['gain']), 0, 255).astype(np.uint8)
    strand = src[..., 3] >= CUT
    gen = np.random.default_rng([int(CFG['seed']), len(name), w, h])
    comb = ndimage.gaussian_filter(gen.standard_normal((h, w)), (P['lenPx'], P['widePx']))
    aside = ndimage.gaussian_filter(gen.standard_normal((h, w)), P['wanderLenPx']); aside *= P['wanderPx'] / (2 * aside.std())
    yy, xx = np.mgrid[0:h, 0:w]
    comb = ndimage.map_coordinates(comb, [yy, xx + aside], order=1, mode='wrap')            # the threads wander aside as they fall
    high = comb >= np.quantile(comb[strand], 1 - P['runTo'] / P['runFrom'])
    # A loose thread: strand that no disc of thinPx + 1 fits into (the strand less its opening by that disc).
    core = ndimage.distance_transform_edt(strand) >= P['thinPx'] + 1
    loose = strand & ~(ndimage.distance_transform_edt(~core) < P['thinPx'] + 1)
    keep = strand & (high | loose)
    out[..., 3] = np.where(keep, src[..., 3], 0)
    path = os.path.join(OUT, name + '.colour.png'); Image.fromarray(out).save(path, optimize=True)
    size = os.path.getsize(path)
    if size > CAP: raise SystemExit(f'{name}.colour.png is {size} bytes: over the cap on a shipped file')
    return {'colour': name + '.colour.png', 'alpha': True, 'of': P['of'] + '.colour.png', 'sizePx': [w, h], 'bytes': {'colour': size},
            'before': figures(src), 'after': figures(out)}

table = {name: thread(name, P) for name, P in PAR['threads'].items() if ONLY in (None, name)}
json.dump(table, open(os.path.join(OUT, 'thread-sheets.json'), 'w', encoding='utf8'), indent=1, ensure_ascii=False)
for name, t in table.items(): print('THREAD SHEET', name, t['bytes'], 'before', t['before'], 'after', t['after'])
