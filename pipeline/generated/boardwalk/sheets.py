"""Makes the sheets the boardwalk's models wear out of the generated pictures of this folder (RECIPE.md).

    python3 pipeline/generated/boardwalk/sheets.py --out <folder>

For each material of `tiles` in sheets.params.json: `<material>.colour.png` (sRGB), `<material>.height.png` and
`<material>.normal.png` (linear), each repeating. For each material of `cards`: `<material>.colour.png`, the
picture with its own alpha, the colour of the leaves spread under the clear pixels. `sheets.json` in the same
folder says what was made, and for a card sheet where each sprig lies. The generated pictures are read and
never written. No number is this script's own: sizes and shares come from sheets.params.json, the cap on a
shipped file from config/showcase.json.
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
PAR = json.load(open(os.path.join(HERE, 'sheets.params.json'), encoding='utf8'))
CAP = CFG['repo']['hostedFileMaxMb'] * 1024 * 1024
OUT = sys.argv[sys.argv.index('--out') + 1]
os.makedirs(OUT, exist_ok=True)

def save(arr, name):
    path = os.path.join(OUT, name)
    Image.fromarray(arr).save(path, optimize=True)
    size = os.path.getsize(path)
    if size > CAP: raise SystemExit(f'{name} is {size} bytes, over repo.hostedFileMaxMb')
    return size

def step(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)

def repeat_along(img, axis, band):
    """Lays the picture over its own middle near two edges, so that it runs on into itself along one axis."""
    n = img.shape[axis]; x = np.arange(n) / n
    w = step(np.minimum(x, 1 - x) / band)                      # 0 at the two edges, 1 inside
    w = w.reshape([-1 if a == axis else 1 for a in range(img.ndim)])
    mean = img.mean(axis=(0, 1), keepdims=True)
    other = np.roll(img, n // 2, axis=axis)                    # its seam lies in the middle, where w is 1
    return mean + (w * (img - mean) + (1 - w) * (other - mean)) / np.sqrt(w * w + (1 - w) * (1 - w))

def tile(material, P):
    src = Image.open(os.path.join(HERE, P['from'])).convert('RGB')
    n = P['sizePx']
    if src.size != (n, n): src = src.resize((n, n), Image.LANCZOS)
    img = np.asarray(src).astype(np.float64) / 255
    img = repeat_along(repeat_along(img, 1, P['seamBand']), 0, P['seamBand'])
    slow = np.stack([ndimage.gaussian_filter(img[..., c], n / 8, mode='wrap') for c in range(3)], axis=2)
    img = np.clip(img - P['flatten'] * (slow - slow.mean(axis=(0, 1), keepdims=True)), 0, 1)
    # Relief: bright stands high, dark lies deep, counted only up to the width of a ridge.
    grey = img @ np.array([0.2126, 0.7152, 0.0722])
    h = ndimage.gaussian_filter(grey - ndimage.gaussian_filter(grey, P['grainPx'], mode='wrap'), 0.8, mode='wrap')
    lo, hi = np.percentile(h, 0.5), np.percentile(h, 99.5); h = np.clip((h - lo) / (hi - lo), 0, 1)
    m = P['reliefSizePx']                                      # the relief may be coarser than the colour
    if m != n: h = np.asarray(Image.fromarray(np.round(np.pad(h, n // 8, mode='wrap') * 65535).astype(np.uint16)).resize((m + m // 4, m + m // 4), Image.LANCZOS)).astype(np.float64)[m // 8:m // 8 + m, m // 8:m // 8 + m] / 65535
    hv = h[::-1]                                               # row 0 of the file is v = 1
    du = (np.roll(hv, -1, 1) - np.roll(hv, 1, 1)) / 2 * m / P['tileM'][0] * P['reliefM']
    dv = (np.roll(hv, -1, 0) - np.roll(hv, 1, 0)) / 2 * m / P['tileM'][1] * P['reliefM']
    ln = np.sqrt(du * du + dv * dv + 1); nrm = np.stack([-du / ln, -dv / ln, 1 / ln], axis=2)[::-1]
    files = {'colour': f'{material}.colour.png', 'normal': f'{material}.normal.png', 'height': f'{material}.height.png'}
    # tone (the lead's note n2480, Dec 4, 2026, 1:21 PM MT, point 4: the bark reads orange in the frame): the colour sheet alone keeps keepColour of
    # each pixel's colour beside its own grey and is made gain times as bright; the relief is that of the picture as it came. reliefOf: the relief is
    # the named material's own files, and none is written here.
    tone = P.get('tone'); col = img
    if tone: g3 = grey[..., None]; col = np.clip((g3 + tone['keepColour'] * (img - g3)) * tone['gain'], 0, 1)
    sizes = {'colour': save(np.round(col * 255).astype(np.uint8), files['colour'])}
    if P.get('reliefOf'): files.update(normal=f"{P['reliefOf']}.normal.png", height=f"{P['reliefOf']}.height.png")
    else: sizes.update(normal=save(np.round(127.5 + 127.5 * nrm).astype(np.uint8), files['normal']), height=save(np.round(h * 255).astype(np.uint8), files['height']))
    return {**files, 'sizePx': n, 'reliefSizePx': m, 'tileM': P['tileM'], 'reliefM': P['reliefM'], 'bytes': sizes, 'from': P['from'],
            'reads': 'colour: sRGB, 8 bits a channel, made out of a generated picture (pipeline/generated/' + os.path.basename(HERE) + '/RECIPE.md), laid over its own middle at the edges so that it repeats; the furrows of the picture are dark in it. normal and height: linear, made by script from the brightness of that colour sheet; the normal map has +y up in the map, in the tangent frame of the mesh; the height is 0 at the deepest and 1 at the highest, reliefM metres between. Row 0 of each file is v = 1; each sheet repeats.'}

def cards(material, P):
    src = np.asarray(Image.open(os.path.join(HERE, P['from'])).convert('RGBA')); h, w = src.shape[:2]
    seen = ndimage.binary_dilation(src[..., 3] > 127, iterations=P['joinPx'])
    lab, count = ndimage.label(seen, structure=np.ones((3, 3)))
    bits = []
    for k, sl in enumerate(ndimage.find_objects(lab)):
        own = lab[sl] == k + 1
        if own.sum() < P['smallestShare'] * h * w: continue
        bit = src[sl].copy(); bit[..., 3] = np.where(own, bit[..., 3], 0)   # a sprig alone, without what its neighbours reach into its box
        bits.append((sl[0].start, sl[1].start, bit))
    bits.sort(key=lambda b: (b[0], b[1]))
    # The sprigs are laid out again in rows, each in a box of its own, on a sheet of the picture's size.
    out = np.zeros_like(src); pad = P['padPx']; x = y = pad; row = 0; boxes = []
    for _, _, bit in sorted(bits, key=lambda b: -b[2].shape[0]):
        bh, bw = bit.shape[:2]
        if x + bw + pad > w: x = pad; y += row + 2 * pad; row = 0
        if y + bh + pad > h: raise SystemExit(f'the sprigs of {material} do not fit a sheet of the size of the picture')
        out[y:y + bh, x:x + bw] = bit; boxes.append((y - pad, x - pad, y + bh + pad, x + bw + pad)); x += bw + 2 * pad; row = max(row, bh)
    solid = out[..., 3] >= P['solidOver'] * 255
    _, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
    out[..., :3] = out[iy, ix, :3]                              # the nearest leaf's colour under every clear pixel
    name = f'{material}.colour.png'
    size = save(out, name)
    return {'colour': name, 'alpha': True, 'sizePx': [w, h], 'bytes': {'colour': size}, 'from': P['from'],
            'cards': [{'uv': [x0 / w, 1 - y1 / h, x1 / w, 1 - y0 / h], 'px': [x1 - x0, y1 - y0]} for (y0, x0, y1, x1) in boxes],
            'reads': 'colour: sRGB with alpha, 8 bits a channel: the sprigs of a generated picture (pipeline/generated/' + os.path.basename(HERE) + '/RECIPE.md) at their own size and with their own alpha, laid out again in rows so that each has a box to itself, the colour of the nearest leaf written under the clear pixels. cards: the box of each sprig as u0, v0, u1, v1 (row 0 of the file is v = 1) and its size in pixels. It does not repeat.'}

table = {'tiles': {m: tile(m, P) for m, P in PAR['tiles'].items()}, 'cards': {m: cards(m, P) for m, P in PAR['cards'].items()}}
json.dump(table, open(os.path.join(OUT, 'sheets.json'), 'w', encoding='utf8'), indent=1, ensure_ascii=False)
for kind in table.values():
    for m, t in kind.items(): print('SHEET', m, t['bytes'], len(t.get('cards', [])) or '')
