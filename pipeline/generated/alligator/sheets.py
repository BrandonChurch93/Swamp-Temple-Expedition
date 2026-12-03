"""Makes the sheets the alligator's skin wears out of the generated picture of this folder (RECIPE.md).

    python3 pipeline/generated/alligator/sheets.py --out <folder> [--table <name>] [--record <file>]

For each material of `tiles` in sheets.params.json: `<material>.colour.png` (sRGB), `<material>.height.png`
(linear grey, 0 the deepest) and `<material>.normal.png` (linear, +y up in the map), each repeating, as the look
reads them (src/world/maps.ts: row 0 of a file is v = 1). The tile is cut from the even field of scales about the
picture's middle (`window`). `--record` names the file that says what was made (without it, `sheets.json` in the
folder). `--table` names the folder's table, the one the look finds a material's sheets in (`maps`, by the
material's name): the script sets its own materials' entries there and leaves every other line of it as it is.
The generated picture is read and never written. No number is this script's own: they come from
sheets.params.json, the cap on a shipped file from config/showcase.json.
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
PAR = json.load(open(os.path.join(HERE, 'sheets.params.json'), encoding='utf8'))
MEGA = 1024 * 1024
CAP = CFG['repo']['hostedFileMaxMb'] * MEGA
WHITE8, WHITE16 = 255, 65535
LUMA = np.array([0.2126, 0.7152, 0.0722])  # Rec. 709: how bright a colour reads
def flag(name): return sys.argv[sys.argv.index('--' + name) + 1] if '--' + name in sys.argv else None
OUT = flag('out')
os.makedirs(OUT, exist_ok=True)

def sha(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()

def save(arr, name):
    path = os.path.join(OUT, name)
    Image.fromarray(arr).save(path, optimize=True)
    size = os.path.getsize(path)
    if size > CAP: raise SystemExit(f'{name} is {size} bytes, over repo.hostedFileMaxMb')
    return {'file': name, 'bytes': size, 'sha256': sha(path)}

def ease(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)

def runs_on(img, axis, band01):
    """Lays the picture over itself, moved by half its side, near the two edges of one axis: there it runs on into
    itself. The two are mixed so that the mix is as lively as each (their spread is kept), not a grey blur."""
    n = img.shape[axis]
    x = np.arange(n) / n
    w = ease(np.minimum(x, 1 - x) / band01)  # 0 at the two edges, 1 inside
    w = w.reshape([-1 if a == axis else 1 for a in range(img.ndim)])
    mean = img.mean(axis=(0, 1), keepdims=True)
    moved = np.roll(img, n // 2, axis=axis)  # its own seam lies in the middle, where it is not used
    return mean + (w * (img - mean) + (1 - w) * (moved - mean)) / np.sqrt(w * w + (1 - w) * (1 - w))

def step_of(grey, axis, least, most):
    """How far apart the rows of scales lie along one axis, in pixels: the shift at which the picture, laid over
    itself, agrees with itself best."""
    fine = grey - ndimage.gaussian_filter(grey, most)
    spectrum = np.abs(np.fft.rfft(fine, axis=axis)) ** 2
    agree = np.fft.irfft(spectrum.mean(axis=1 - axis), n=grey.shape[axis])
    lags = agree[least:most + 1]
    # Laid over itself by nothing a picture agrees wholly, and less and less as it is moved: the step is the best
    # agreement after the first place where it stops falling.
    fell = next((i for i in range(1, len(lags) - 1) if lags[i] <= lags[i - 1] and lags[i] < lags[i + 1]), 0)
    return least + fell + int(np.argmax(lags[fell:]))

def window(src, P):
    """The part of the picture the tile is cut from: the even field of scales about its middle, a whole count of
    rows of scales wide and high, set within one row's step where its two edges agree best. The picture's
    borders, where its scales change kind, stay out: laid side by side they made bands."""
    grey = np.asarray(src).astype(np.float64) / WHITE8 @ LUMA
    side = grey.shape[0]
    want = P['window01'] * side
    first = int(round((P['windowMid01'][1] - P['window01'] / 2) * side)), int(round((P['windowMid01'][0] - P['window01'] / 2) * side))
    field = grey[first[0]:first[0] + int(want), first[1]:first[1] + int(want)]
    least, most = int(P['stepEnds01'][0] * side), int(P['stepEnds01'][1] * side)
    steps = step_of(field, 0, least, most), step_of(field, 1, least, most)
    size = [max(1, round(want / step)) * step for step in steps]
    strip = max(2, int(P['agreeStrip01'] * side))
    def miss(y, x):
        a = grey[y:y + size[0], x:x + size[1]]
        return np.mean((a[:, :strip] - grey[y:y + size[0], x + size[1]:x + size[1] + strip]) ** 2) + np.mean((a[:strip] - grey[y + size[0]:y + size[0] + strip, x:x + size[1]]) ** 2)
    tries = [(miss(first[0] + dy, first[1] + dx), first[0] + dy, first[1] + dx) for dy in range(0, steps[0], P['agreeEveryPx']) for dx in range(0, steps[1], P['agreeEveryPx'])]
    _, y, x = min(tries)
    return (x, y, x + size[1], y + size[0]), steps

def tile(material, P):
    n, m = P['sizePx'], P['reliefSizePx']
    src = Image.open(os.path.join(HERE, P['from'])).convert('RGB')
    box, steps = window(src, P)
    tile_m = [P['pictureM'] * (box[2] - box[0]) / src.size[0], P['pictureM'] * (box[3] - box[1]) / src.size[1]]
    src = src.crop(box).resize((n, n), Image.LANCZOS)
    img = np.asarray(src).astype(np.float64) / WHITE8
    img = runs_on(runs_on(img, 1, P['seamBand01']), 0, P['seamBand01'])
    slow = np.stack([ndimage.gaussian_filter(img[..., c], n * P['slowPx01'], mode='wrap') for c in range(img.shape[2])], axis=2)
    img = np.clip((img - P['flatten01'] * (slow - slow.mean(axis=(0, 1), keepdims=True))) * P['lift'], 0, 1)
    # The relief: what is bright stands high and what is dark lies deep, counted only up to the width of a scale.
    grey = img @ LUMA
    high = ndimage.gaussian_filter(grey - ndimage.gaussian_filter(grey, n * P['grainPx01'], mode='wrap'), P['smoothPx'], mode='wrap')
    lo, hi = np.quantile(high, P['ends01'][0]), np.quantile(high, P['ends01'][1])
    high = np.clip((high - lo) / (hi - lo), 0, 1)
    if m != n: high = ndimage.zoom(high, m / n, order=1, mode='grid-wrap')
    up = high[::-1]  # row 0 of the file is v = 1: counted from the bottom, v grows
    du = (np.roll(up, -1, 1) - np.roll(up, 1, 1)) / 2 * m / tile_m[0] * P['reliefM']
    dv = (np.roll(up, -1, 0) - np.roll(up, 1, 0)) / 2 * m / tile_m[1] * P['reliefM']
    long = np.sqrt(du * du + dv * dv + 1)
    normal = np.stack([-du / long, -dv / long, 1 / long], axis=2)[::-1]
    made = {
        'colour': save(np.round(img * WHITE8).astype(np.uint8), f'{material}.colour.png'),
        'height': save(np.round(high * WHITE16).astype(np.uint16), f'{material}.height.png'),
        'normal': save(np.round((normal / 2 + 1 / 2) * WHITE8).astype(np.uint8), f'{material}.normal.png'),
    }
    return {'from': os.path.relpath(os.path.join(HERE, P['from']), ROOT).replace(os.sep, '/'), 'fromSha256': sha(os.path.join(HERE, P['from'])), 'cutPx': list(box), 'scaleStepPx': list(steps), 'sizePx': n, 'reliefSizePx': m, 'tileM': [round(v, 4) for v in tile_m], 'reliefM': P['reliefM'], **made}

said = {material: tile(material, P) for material, P in PAR['tiles'].items()}
record = flag('record') or os.path.join(OUT, 'sheets.json')
json.dump({'note': 'What pipeline/generated/alligator/sheets.py made, and out of what (pipeline/generated/alligator/RECIPE.md): written by that script, none of it by hand. cutPx: the part of the picture the tile is cut from (left, top, right, bottom); scaleStepPx: how far a row of scales lies from the next there, down and across; tileM: the size of one tile on the body, along and round, in metres.', 'tiles': said},
          open(record, 'w', encoding='utf8'), indent=2)
open(record, 'a', encoding='utf8').write('\n')
if flag('table'):
    path = os.path.join(OUT, flag('table'))
    table = json.load(open(path, encoding='utf8')) if os.path.exists(path) else {}
    for material, row in said.items(): table.setdefault('maps', {})[material] = {kind: row[kind]['file'] for kind in ('colour', 'normal', 'height')}
    json.dump(table, open(path, 'w', encoding='utf8'), indent=2)
    open(path, 'a', encoding='utf8').write('\n')
for material, row in said.items():
    print(f"{material}: cut {row['cutPx']} of the picture, a tile of {row['tileM']} m; " + ', '.join(f"{row[k]['file']} {row[k]['bytes']} bytes" for k in ('colour', 'height', 'normal')))
