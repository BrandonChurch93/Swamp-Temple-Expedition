"""Makes the sheets the alligator's skin wears out of the generated picture of this folder (RECIPE.md).

    python3 pipeline/generated/alligator/sheets.py --out <folder>

For each material of `tiles` in sheets.params.json: `<material>.colour.png` (sRGB), `<material>.height.png`
(linear grey, 0 the deepest) and `<material>.normal.png` (linear, +y up in the map), each repeating, as the look
reads them (src/world/maps.ts: row 0 of a file is v = 1). `sheets.json` in the same folder says what was made.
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
OUT = sys.argv[sys.argv.index('--out') + 1]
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

def tile(material, P):
    n, m = P['sizePx'], P['reliefSizePx']
    src = Image.open(os.path.join(HERE, P['from'])).convert('RGB')
    if src.size != (n, n): src = src.resize((n, n), Image.LANCZOS)
    img = np.asarray(src).astype(np.float64) / WHITE8
    img = runs_on(runs_on(img, 1, P['seamBand01']), 0, P['seamBand01'])
    slow = np.stack([ndimage.gaussian_filter(img[..., c], n * P['slowPx01'], mode='wrap') for c in range(img.shape[2])], axis=2)
    img = np.clip(img - P['flatten01'] * (slow - slow.mean(axis=(0, 1), keepdims=True)), 0, 1)
    # The relief: what is bright stands high and what is dark lies deep, counted only up to the width of a scale.
    grey = img @ LUMA
    high = ndimage.gaussian_filter(grey - ndimage.gaussian_filter(grey, n * P['grainPx01'], mode='wrap'), P['smoothPx'], mode='wrap')
    lo, hi = np.quantile(high, P['ends01'][0]), np.quantile(high, P['ends01'][1])
    high = np.clip((high - lo) / (hi - lo), 0, 1)
    if m != n: high = ndimage.zoom(high, m / n, order=1, mode='grid-wrap')
    up = high[::-1]  # row 0 of the file is v = 1: counted from the bottom, v grows
    du = (np.roll(up, -1, 1) - np.roll(up, 1, 1)) / 2 * m / P['tileM'][0] * P['reliefM']
    dv = (np.roll(up, -1, 0) - np.roll(up, 1, 0)) / 2 * m / P['tileM'][1] * P['reliefM']
    long = np.sqrt(du * du + dv * dv + 1)
    normal = np.stack([-du / long, -dv / long, 1 / long], axis=2)[::-1]
    made = {
        'colour': save(np.round(img * WHITE8).astype(np.uint8), f'{material}.colour.png'),
        'height': save(np.round(high * WHITE16).astype(np.uint16), f'{material}.height.png'),
        'normal': save(np.round((normal / 2 + 1 / 2) * WHITE8).astype(np.uint8), f'{material}.normal.png'),
    }
    return {'from': P['from'], 'fromSha256': sha(os.path.join(HERE, P['from'])), 'sizePx': n, 'reliefSizePx': m, 'tileM': P['tileM'], 'reliefM': P['reliefM'], **made}

said = {material: tile(material, P) for material, P in PAR['tiles'].items()}
json.dump({'note': 'What sheets.py made, and out of what (pipeline/generated/alligator/RECIPE.md).', 'tiles': said}, open(os.path.join(OUT, 'sheets.json'), 'w', encoding='utf8'), indent=2)
for material, row in said.items():
    print(f"{material}: " + ', '.join(f"{row[k]['file']} {row[k]['bytes']} bytes" for k in ('colour', 'height', 'normal')))
