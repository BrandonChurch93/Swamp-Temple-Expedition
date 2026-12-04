# The picture for the painted dome beyond the fog (kit/03-METHOD.md, The places; the lead's note n2040, Dec 3, 2026, point 5):
# far trunks and canopy masses as faint shapes round the whole horizon. Painted by this script alone, from the seed; no
# generated picture and no picture of a view goes into it. It needs no Blender: python3 with numpy and Pillow.
#
#   python3 pipeline/blender/scenes/dome.py --out <folder>
#
# Across: the compass angle about +y, one full turn. Up: the upward part of the eye ray, from 0 at the picture's foot.
# One channel: how much a far shape covers the sky behind it. The look tints it from its own keys.
import json, math, os, sys, zlib
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
ARGS = sys.argv[1:]
def flag(name, default=None): return ARGS[ARGS.index('--' + name) + 1] if '--' + name in ARGS else default
CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LOOK = json.load(open(os.path.join(ROOT, CFG['look']['file']), encoding='utf8'))
D = json.load(open(flag('shapes') or os.path.join(HERE, 'dome.json'), encoding='utf8'))
SEED = CFG['seed']
def rng_for(name): return np.random.RandomState(zlib.crc32(f'{SEED}:dome:{name}'.encode('utf8')))
def smooth(a, b, x): t = np.clip((x - a) / max(1e-9, b - a), 0.0, 1.0); return t * t * (3 - 2 * t)

W, H = D['size']; TOP = D['topUp01']
far = LOOK['farTrunks']; sky = LOOK['sky']
NEAR_M, FAR_M = far['farM'], sky['domeRadiusM']  # the painted trunks stand where the built ones end, out to the dome
UP = (H - 1 - np.arange(H)) / (H - 1) * TOP  # the upward part of the eye ray of each row, the foot of the picture at 0

def up_of(height_m, dist_m): return height_m / math.hypot(height_m, dist_m)

cover = np.zeros((H, W), dtype=np.float64)
def lay(x0, block):
    """Lays a block of cover over the picture at column x0, round the turn: what is covered once is covered more by the next."""
    cols = (x0 + np.arange(block.shape[1])) % W
    cover[:, cols] = 1 - (1 - cover[:, cols]) * (1 - block)

T = D['trunks']; Cr = D['crowns']; r = rng_for('trunks')
trunks = []
for i in range(T['count']):
    u = r.uniform() ** T['nearerPower']  # thicker near than far, as the look's own far trunks stand
    trunks.append({'d': NEAR_M + (FAR_M - NEAR_M) * u, 'u': u, 'at': r.uniform(0, W), 'g': r.uniform(*far['girthM']), 'lean': r.uniform(-1, 1) * T['leanRadPerUp'],
                   'crown': r.uniform(*Cr['radiusM']), 'k': r.uniform(0, 1000)})
for t in sorted(trunks, key=lambda t: -t['d']):  # the farthest first
    c = T['coverNear01'] + (T['coverFar01'] - T['coverNear01']) * t['u']
    px_per_rad = W / (2 * math.pi); top_up = up_of(far['heightM'], t['d']); flare_up = up_of(far['flareHeightM'], t['d'])
    half = t['g'] / t['d'] * px_per_rad  # half its width, in columns, above the foot
    # Its half width at each row: the foot flares at the water as the look's far trunks do, the top is narrower.
    g = np.clip(UP / max(1e-9, flare_up), 0, 1); wide = half * (1 + (far['flare'] - 1) * (1 - g) ** 2) * (1 - (1 - far['topShare01']) * np.clip(UP / max(1e-9, top_up), 0, 1))
    mid = t['lean'] * UP * px_per_rad  # where its middle stands at each row, from its foot
    reach = int(math.ceil(half * far['flare'] + abs(t['lean']) * TOP * px_per_rad + 3)); xs = np.arange(-reach, reach + 1)
    block = c * smooth(0, T['edgePx'], wide[:, None] - np.abs(xs[None, :] - mid[:, None]) + T['edgePx'] / 2)
    block *= (1 - smooth(top_up * 0.95, top_up * 1.05, UP))[:, None] * (T['footFade01'] + (1 - T['footFade01']) * smooth(0, flare_up, UP))[:, None]
    lay(int(round(t['at'])) - reach, block)
    # Its crown: a flat mass of a few soft lobes over its top, each lobe its own size and place.
    rad = t['crown'] / t['d'] * px_per_rad; reach = int(math.ceil(rad * 2.2 + 3)); xs = np.arange(-reach, reach + 1)
    rows_up = (UP - top_up) * px_per_rad  # the same measure across and up, near the horizon
    rc = rng_for(f"crown:{t['k']:.3f}"); mass = np.zeros((H, xs.size)); cx = t['lean'] * top_up * px_per_rad
    for _ in range(rc.randint(Cr['lobes'][0], Cr['lobes'][1] + 1)):
        lx = cx + rc.uniform(-1, 1) * rad * Cr['spread']; ly = rc.uniform(-0.15, 0.7) * rad * Cr['flat']; lr = rad * rc.uniform(*Cr['lobeOfRadius'])
        dist = np.hypot(xs[None, :] - lx, (rows_up[:, None] - ly) / Cr['flat'])
        mass = 1 - (1 - mass) * (1 - smooth(0, max(2.0, lr * Cr['soft']), lr - dist))
    lay(int(round(t['at'])) - reach, np.clip(c * Cr['coverOfTrunk'], 0, 1) * mass)

# The canopy closes overhead: a roof of leaf masses from where the crowns stand up to the picture's top, its lower edge
# in clumps (a field of clumps that closes on itself round the turn), thinner where the sky shows through.
def field(key, cells_across, cells_up):
    """A soft field between 0 and 1 over the whole picture, the same at its two side edges."""
    rf = rng_for(key); g = rf.uniform(0, 1, (cells_up + 1, cells_across)); g = np.concatenate([g, g[:, :3]], axis=1)  # three cells more, the first again
    im = Image.fromarray(g.astype(np.float32), 'F').resize((round(W * (cells_across + 3) / cells_across), H), Image.BICUBIC)
    return np.asarray(im, dtype=np.float64)[:, round(W / cells_across):round(W / cells_across) + W]
R = D['roof']; clumps = np.zeros((H, W)); share = 0.0
for k, (ca, cu, part) in enumerate(R['clumps']): clumps += field(f'roof:{k}', ca, cu) * part; share += part
clumps = clumps / share
roof = R['cover01'] * smooth(R['fromUp01'], R['fullUp01'], UP[:, None] + (clumps - 0.5) * R['ragged']) * (R['thin01'] + (1 - R['thin01']) * smooth(R['holes'][0], R['holes'][1], clumps))
cover[:, :] = 1 - (1 - cover) * (1 - roof)

# One channel (look_builder, Dec 3, 2026, 8:58 PM MT): the value is how much of the sky the far shape covers, 0 none, 255 whole;
# far things are fainter by a lower value, so the haze is in the picture. Every colour stays with the look's own keys.
out = np.round(np.clip(cover, 0, 1) * 255).astype(np.uint8)
folder = flag('out') or os.path.join(ROOT, 'public', 'models', 'scenes'); os.makedirs(folder, exist_ok=True)
png = os.path.join(folder, 'painted-dome.png'); Image.fromarray(out, 'L').save(png, optimize=True)
import hashlib
facts = {'file': 'painted-dome.png', 'size': [W, H], 'kind': 'one channel, 8 bits: how much of the sky the far shape covers, 0 none, 255 whole',
         'across': 'by the eye ray d in the world\'s axes: u = atan2(d.x, -d.z) / a full turn + 0.5, wrapped to 0 to 1: the middle of the picture looks along -z, u grows toward +x, the seam lies at +z',
         'up': 'v = d.y, the upward part of the eye ray, linear: 0 at the water\'s line (the last row of the file), topUp01 at the first row', 'topUp01': TOP,
         'trunks': len(trunks), 'seed': SEED, 'coverMean01': round(float(cover.mean()), 4), 'coverMax01': round(float(cover.max()), 4), 'bytes': os.path.getsize(png), 'sha256': hashlib.sha256(open(png, 'rb').read()).hexdigest()}
json.dump(facts, open(os.path.join(folder, 'painted-dome.json'), 'w', encoding='utf8'), indent=1); print(json.dumps(facts))
