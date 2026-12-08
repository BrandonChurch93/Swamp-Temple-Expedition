"""Makes the sheets the boardwalk's models wear out of the generated pictures of this folder (RECIPE.md).

    python3 pipeline/generated/boardwalk/sheets.py --out <folder>
    python3 pipeline/generated/boardwalk/sheets.py --out <folder> --only <material> --for <unit>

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
FOR = sys.argv[sys.argv.index('--for') + 1] if '--for' in sys.argv else None   # --for <unit>: a card sheet's tone of that unit's own (toneFor), if its row holds one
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

def bodied(bit, B, solid_over, gen):
    """A sprig with a body (take 157, Dec 8, 2026): where the sprig's own threads lie close together the gaps between them are closed, so that
    the sprig reads as a full ragged hank that tapers with its threads, and not as a comb of single threads. The share of the sprig's alpha
    within `reachPx` (a soft mean) is taken at every pixel, made uneven by `fuzz01` of a fine noise `fuzzPx` wide (a ragged, fuzzy edge), and
    where it is `fromShare` or more the pixel becomes solid. A pixel that was clear gets the mean colour of the threads near it, `shade`
    times as bright (the threads stay lighter than the ground between them) and streaked down the hank by `grain01` of a noise `grainPx`
    long and wide; a thread's own pixel keeps its colour. The box, its size and the sprig's place stay as they are."""
    a = bit[..., 3].astype(np.float64) / 255; rgb = bit[..., :3].astype(np.float64) / 255
    near = ndimage.gaussian_filter(a, B['reachPx'])
    mean = np.stack([ndimage.gaussian_filter(rgb[..., c] * a, B['reachPx']) for c in range(3)], axis=-1) / np.maximum(near, 1e-4)[..., None]
    fuzz = ndimage.gaussian_filter(gen.standard_normal(a.shape), B['fuzzPx']); fuzz /= fuzz.std()
    grain = ndimage.gaussian_filter(gen.standard_normal(a.shape), B['grainPx']); grain /= grain.std()
    full = near * (1 + B['fuzz01'] * fuzz) >= B['fromShare']
    ground = np.clip(mean * B['shade'] * (1 + B['grain01'] * grain[..., None]), 0, 1)
    out = bit.copy(); mixed = rgb * a[..., None] + ground * (1 - a[..., None])
    out[..., :3] = np.where(full[..., None], np.round(mixed * 255), bit[..., :3]).astype(np.uint8); out[..., 3] = np.where(full, 255, bit[..., 3])
    return out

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
    # body (take 157): a row may give its sprigs a body (see bodied above); a unit named in body.notFor keeps the sheet without it (made with
    # --for <unit>); without the key no draw is made and the sheet is the one written before, byte for byte.
    body = P.get('body') if P.get('body') and FOR not in P.get('body', {}).get('notFor', []) else None
    gen = np.random.default_rng([int(CFG['seed']), len(material), len(bits)]) if body else None
    for _, _, bit in sorted(bits, key=lambda b: -b[2].shape[0]):
        if body: bit = bodied(bit, body, P['solidOver'], gen)
        bh, bw = bit.shape[:2]
        if x + bw + pad > w: x = pad; y += row + 2 * pad; row = 0
        if y + bh + pad > h: raise SystemExit(f'the sprigs of {material} do not fit a sheet of the size of the picture')
        out[y:y + bh, x:x + bw] = bit; boxes.append((y - pad, x - pad, y + bh + pad, x + bw + pad)); x += bw + 2 * pad; row = max(row, bh)
    solid = out[..., 3] >= P['solidOver'] * 255
    _, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
    out[..., :3] = out[iy, ix, :3]                              # the nearest leaf's colour under every clear pixel
    # tone (the same two numbers as a tile's, above; the lead's word of Dec 7, 2026, 10:44 AM MT, passed on at 10:45 AM MT: "the hanging moss's
    # sheet toward grey at the boardwalk, the crossing and the gate"): the colour keeps keepColour of each pixel's colour beside its own grey and
    # is made gain times as bright; the alpha, the boxes and the sprigs' places are those of the picture, untouched.
    tone = P.get('tone')
    # toneFor (take 138, Dec 7, 2026): a unit that keeps its own copy of the sheet may have a tone of its own, made with --for <unit>; without
    # --for, or for a unit the row does not name, the sheet is the one above, byte for byte.
    if FOR and FOR in P.get('toneFor', {}): tone = P['toneFor'][FOR]
    if tone:
        rgb = out[..., :3].astype(np.float64) / 255; g3 = (rgb @ np.array([0.2126, 0.7152, 0.0722]))[..., None]
        out[..., :3] = np.round(np.clip((g3 + tone['keepColour'] * (rgb - g3)) * tone['gain'], 0, 1) * 255).astype(np.uint8)
    name = f'{material}.colour.png'
    size = save(out, name)
    return {'colour': name, 'alpha': True, 'sizePx': [w, h], 'bytes': {'colour': size}, 'from': P['from'],
            'cards': [{'uv': [x0 / w, 1 - y1 / h, x1 / w, 1 - y0 / h], 'px': [x1 - x0, y1 - y0]} for (y0, x0, y1, x1) in boxes],
            'reads': 'colour: sRGB with alpha, 8 bits a channel: the sprigs of a generated picture (pipeline/generated/' + os.path.basename(HERE) + '/RECIPE.md) at their own size and with their own alpha, laid out again in rows so that each has a box to itself, the colour of the nearest leaf written under the clear pixels. cards: the box of each sprig as u0, v0, u1, v1 (row 0 of the file is v = 1) and its size in pixels. It does not repeat.'}

def face(material, P):
    """A cut end of a felled trunk drawn by this script alone, from no picture: year rings round a dark heart, cracks out from it, fine grain."""
    n = P['sizePx']; rng = np.random.default_rng(P['seed'])
    y, x = np.mgrid[0:n, 0:n]; x = (x + 0.5) / n * 2 - 1; y = (y + 0.5) / n * 2 - 1
    rho = np.sqrt(x * x + y * y); th = np.arctan2(y, x)
    slow = ndimage.gaussian_filter(rng.standard_normal((n, n)), P['wanderPx']); slow /= np.abs(slow).max()
    r = rho * (1 + sum(share * np.sin(lobes * th + rng.uniform(0, 2 * np.pi)) for lobes, share in P['ringLobes'])) + P['ringWander'] * slow
    line = (0.5 + 0.5 * np.cos(2 * np.pi * r * P['rings'])) ** P['ringSharp']
    t = np.clip(r, 0, 1)[..., None]
    col = np.array(P['heart']) * (1 - t) + np.array(P['rim']) * t
    col = col * (1 - P['ringDark'] * line[..., None])
    col = col * (1 - (1 - P['rimDark']) * step((rho - P['rimFrom']) / (1 - P['rimFrom'])))[..., None]
    for _ in range(P['checks']):
        a = rng.uniform(0, 2 * np.pi); far = rng.uniform(*P['checkLong']); bend = rng.uniform(-P['checkBend'], P['checkBend'])
        d = np.angle(np.exp(1j * (th - a - bend * rho))) * rho               # how far aside of the crack's line
        wide = P['checkWide'] * np.clip(1 - rho / far, 0, 1)
        col = col * (1 - (1 - P['checkDark']) * np.clip(1 - np.abs(d) / np.maximum(wide, 1e-6), 0, 1) * (rho < far))[..., None]
    fine = ndimage.gaussian_filter(rng.standard_normal((n, n)), P['grainPx']); fine /= np.abs(fine).max()
    col = np.clip(col * (1 + P['grain'] * fine[..., None]), 0, 1)
    name = f'{material}.colour.png'
    return {'colour': name, 'sizePx': n, 'bytes': {'colour': save(np.round(col * 255).astype(np.uint8), name)},
            'reads': 'colour: sRGB, 8 bits a channel, drawn by script from no picture (pipeline/generated/' + os.path.basename(HERE) + '/RECIPE.md, Sheets drawn by script): the cut end of a felled trunk seen flat on, its heart in the middle of the sheet and its rim at the edge. It does not repeat; row 0 of the file is v = 1.'}

# --only <name>: makes that one sheet alone (a take of one sheet does not make the others again).
ONLY = sys.argv[sys.argv.index('--only') + 1] if '--only' in sys.argv else None
def wanted(rows): return {m: P for m, P in rows.items() if ONLY in (None, m)}
table = {'tiles': {m: tile(m, P) for m, P in wanted(PAR['tiles']).items()}, 'cards': {m: cards(m, P) for m, P in wanted(PAR['cards']).items()},
         'faces': {m: face(m, P) for m, P in wanted(PAR.get('faces', {})).items()}}
json.dump(table, open(os.path.join(OUT, 'sheets.json'), 'w', encoding='utf8'), indent=1, ensure_ascii=False)
for kind in table.values():
    for m, t in kind.items(): print('SHEET', m, t['bytes'], len(t.get('cards', [])) or '')
