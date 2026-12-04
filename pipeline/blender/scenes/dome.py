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

def field(key, cells_across, cells_up):
    """A soft field between 0 and 1 over the whole picture, the same at its two side edges."""
    rf = rng_for(key); g = rf.uniform(0, 1, (cells_up + 1, cells_across)); g = np.concatenate([g, g[:, :3]], axis=1)  # three cells more, the first again
    im = Image.fromarray(g.astype(np.float32), 'F').resize((round(W * (cells_across + 3) / cells_across), H), Image.BICUBIC)
    return np.asarray(im, dtype=np.float64)[:, round(W / cells_across):round(W / cells_across) + W]

T = D['trunks']; Cr = D['crowns']; Ms = D['moss']; r = rng_for('trunks')
# Leaves: two fine fields over the whole picture. The first frays every mass's edge, the second opens gaps of sky in it.
LEAF = [field(f'leaf:{k}', ca, cu) for k, (ca, cu) in enumerate(Cr['leafCells'])]
def cols_of(x0, n): return (x0 + np.arange(n)) % W
def wander(rs, cells):
    """A soft wandering line up the picture, about 0: one value a cell of the rise, eased between them. No trunk is ruled straight."""
    v = rs.normal(size=cells + 2); x = UP / TOP * cells; i = np.clip(x.astype(int), 0, cells); f = x - i; f = f * f * (3 - 2 * f)
    return v[i] * (1 - f) + v[i + 1] * f
# Where the sky shows through: wide openings (the third field) with torn edges (the second), by the share Cr['gapWide01'].
GAPS = Cr['gapWide01'] * LEAF[2] + (1 - Cr['gapWide01']) * LEAF[1]
trunks = []
for i in range(T['count']):
    u = r.uniform() ** T['nearerPower']  # thicker near than far, as the look's own far trunks stand
    trunks.append({'d': NEAR_M + (FAR_M - NEAR_M) * u, 'u': u, 'at': r.uniform(0, W), 'g': r.uniform(*far['girthM']), 'lean': r.uniform(-1, 1) * T['leanRadPerUp'],
                   'crown': r.uniform(*Cr['radiusM']), 'k': r.uniform(0, 1000)})
# No two alike (the lead's note n2100, point 5): each its own girth, lean, bow and height; many stand in groups, some fork.
r2 = rng_for('trunks:uneven')
for i, t in enumerate(trunks):
    t['g'] *= math.exp(r2.uniform(*T['girthSpread'])); t['lean'] = r2.normal() * T['leanRadPerUp']; t['bow'] = r2.normal() * T['bowRadPerUp2']
    t['tall'] = r2.uniform(*T['heightShare']); t['fork'] = r2.uniform(*T['forkAt']) if r2.uniform() < T['forkShare'] else None; t['apart'] = r2.uniform(*T['forkApartRadPerUp'])
    if i and r2.uniform() < T['groupShare']:
        # It stands by one made before it: a little to its side and near its distance.
        o = trunks[r2.randint(0, i)]; t['at'] = (o['at'] + r2.normal() * T['groupPx']) % W; t['u'] = float(np.clip(o['u'] + r2.normal() * T['groupDeep'], 0, 1)); t['d'] = NEAR_M + (FAR_M - NEAR_M) * t['u']
for t in sorted(trunks, key=lambda t: -t['d']):  # the farthest first
    c = T['coverNear01'] + (T['coverFar01'] - T['coverNear01']) * t['u']
    px_per_rad = W / (2 * math.pi); top_up = up_of(far['heightM'] * t['tall'], t['d']); flare_up = up_of(far['flareHeightM'], t['d'])
    half = t['g'] / t['d'] * px_per_rad  # half its width, in columns, above the foot
    # Its half width at each row: the foot flares at the water as the look's far trunks do, the top is narrower.
    g = np.clip(UP / max(1e-9, flare_up), 0, 1); wide = half * (1 + (far['flare'] - 1) * (1 - g) ** 2) * (1 - (1 - far['topShare01']) * np.clip(UP / max(1e-9, top_up), 0, 1))
    mid = (t['lean'] * UP + t['bow'] * UP * UP) * px_per_rad  # where its middle stands at each row, from its foot: it leans and bows
    # Take 3: its line wanders a little as it rises and its girth swells and narrows, so that no edge is a ruled line (T['wanderM'], T['girthWander01']).
    rw = rng_for(f"wander:{t['k']:.3f}"); mid = mid + wander(rw, T['wanderCells']) * (T['wanderM'] / t['d'] * px_per_rad) * np.clip(UP / max(1e-9, flare_up), 0, 1)
    wide = wide * (1 + T['girthWander01'] * wander(rw, T['wanderCells']))
    fork_up = top_up * t['fork'] if t['fork'] else None
    part = (t['apart'] * np.clip(UP - fork_up, 0, None) * px_per_rad) if t['fork'] else None  # how far each limb stands from the middle above the fork
    reach = int(math.ceil(half * far['flare'] + (abs(t['lean']) * TOP + abs(t['bow']) * TOP * TOP + (t['apart'] * TOP if t['fork'] else 0)) * px_per_rad + 3)); xs = np.arange(-reach, reach + 1)
    if t['fork']:
        # Above its fork it is two limbs, each thinner, that part as they rise.
        limb = (1 - (1 - T['limbOfTrunk']) * smooth(fork_up, fork_up + T['forkBlendOfHeight'] * top_up, UP)) * wide  # take 3: the limbs thin over a stretch, with no step in girth at the fork
        block = c * np.maximum(smooth(0, T['edgePx'], limb[:, None] - np.abs(xs[None, :] - (mid + part)[:, None]) + T['edgePx'] / 2), smooth(0, T['edgePx'], limb[:, None] - np.abs(xs[None, :] - (mid - part)[:, None]) + T['edgePx'] / 2))
    else: block = c * smooth(0, T['edgePx'], wide[:, None] - np.abs(xs[None, :] - mid[:, None]) + T['edgePx'] / 2)
    block *= (1 - smooth(top_up * 0.95, top_up * 1.05, UP))[:, None] * (T['footFade01'] + (1 - T['footFade01']) * smooth(0, flare_up, UP))[:, None]
    lay(int(round(t['at'])) - reach, block)
    # Its crown: a flat mass of a few soft lobes over its top, each lobe its own size and place.
    rad = t['crown'] / t['d'] * px_per_rad; reach = int(math.ceil(rad * 2.2 + 3)); xs = np.arange(-reach, reach + 1)
    rows_up = (UP - top_up) * px_per_rad  # the same measure across and up, near the horizon
    rc = rng_for(f"crown:{t['k']:.3f}"); mass = np.zeros((H, xs.size)); cx = (t['lean'] * top_up + t['bow'] * top_up * top_up) * px_per_rad
    x0 = int(round(t['at'])) - reach; fray = LEAF[0][:, cols_of(x0, xs.size)] - 0.5; gaps = GAPS[:, cols_of(x0, xs.size)]; lobes = []
    for _ in range(rc.randint(Cr['lobes'][0], Cr['lobes'][1] + 1)):
        lx = cx + rc.uniform(-1, 1) * rad * Cr['spread']; ly = rc.uniform(-0.15, 0.7) * rad * Cr['flat']; lr = rad * rc.uniform(*Cr['lobeOfRadius'])
        dist = np.hypot(xs[None, :] - lx, (rows_up[:, None] - ly) / Cr['flat']); lobes.append((lx, ly, lr))
        # A leaf mass, not a puff: its edge is frayed by the leaves' field and the sky shows through it in gaps.
        mass = 1 - (1 - mass) * (1 - smooth(0, max(1.5, lr * Cr['soft']), lr * (1 + Cr['fray'] * 2 * fray) - dist))
    mass *= Cr['thin01'] + (1 - Cr['thin01']) * smooth(Cr['gaps'][0], Cr['gaps'][1], gaps)
    lay(x0, np.clip(c * Cr['coverOfTrunk'], 0, 1) * mass)
    # Moss hangs from its crown in strands: each from under a lobe, thin, fading to its lower end.
    for (lx, ly, lr) in lobes:
        for _ in range(rc.randint(Ms['strands'][0], Ms['strands'][1] + 1)):
            sx = lx + rc.uniform(-0.8, 0.8) * lr; top_r = ly - rc.uniform(0.2, 0.8) * lr * Cr['flat']; ln = rc.uniform(*Ms['lengthM']) / t['d'] * px_per_rad; wd = max(Ms['minPx'], rc.uniform(*Ms['widthM']) / t['d'] * px_per_rad)
            down = (top_r - rows_up) / max(1e-6, ln)  # 0 at its top, 1 at its lower end
            strand = (down > 0) * (down < 1) * np.clip(1 - down, 0, 1) ** Ms['fade']
            block = c * Ms['coverOfTrunk'] * strand[:, None] * smooth(0, 1.0, wd / 2 - np.abs(xs[None, :] - sx - Ms['swayPx'] * np.sin(down * 3.0 + sx)[:, None]) + 0.5)
            lay(x0, np.clip(block, 0, 1))

# The canopy closes overhead: a roof of leaf masses from where the crowns stand up to the picture's top, its lower edge
# in clumps (a field of clumps that closes on itself round the turn), thinner where the sky shows through.
R = D['roof']; clumps = np.zeros((H, W)); share = 0.0
for k, (ca, cu, part) in enumerate(R['clumps']): clumps += field(f'roof:{k}', ca, cu) * part; share += part
clumps = clumps / share
roof = R['cover01'] * smooth(R['fromUp01'], R['fullUp01'], UP[:, None] + (clumps - 0.5) * R['ragged'] + (LEAF[0] - 0.5) * R['fray']) * (R['thin01'] + (1 - R['thin01']) * smooth(R['holes'][0], R['holes'][1], clumps))
# Broken leaf masses with gaps of sky (the lead's note n2100, point 5): the leaves' second field opens the roof too.
roof *= R['gapThin01'] + (1 - R['gapThin01']) * smooth(R['gaps'][0], R['gaps'][1], GAPS)
# Take 3: the mass itself is broken into leaves by the finest field, so that it reads as foliage and not as soft blots.
roof *= R['leafThin01'] + (1 - R['leafThin01']) * smooth(R['leaf'][0], R['leaf'][1], LEAF[0])
cover[:, :] = 1 - (1 - cover) * (1 - roof)

# Take 4: over the soft roof, leaf masses laid one by one as the crowns are (lobes with frayed edges, opened by the gaps' field),
# each its own size, place and faintness, larger toward the picture's top where the roof is nearer the eye. Between them the sky shows.
Rm = R.get('masses')
if Rm:
    rr = rng_for('roof:masses'); px_up = (H - 1) / TOP
    for _ in range(Rm['count']):
        up0 = rr.uniform(Rm['fromUp01'], TOP); rad = rr.uniform(*Rm['radiusPx']) * (Rm['lowSize'] + (1 - Rm['lowSize']) * up0 / TOP); c = rr.uniform(*Rm['cover01'])
        reach = int(math.ceil(rad * 2.2 + 3)); xs = np.arange(-reach, reach + 1); x0 = int(rr.uniform(0, W)) - reach; rows_up = (UP - up0) * px_up
        fray = LEAF[0][:, cols_of(x0, xs.size)] - 0.5; gaps = GAPS[:, cols_of(x0, xs.size)]; mass = np.zeros((H, xs.size))
        for _ in range(rr.randint(Rm['lobes'][0], Rm['lobes'][1] + 1)):
            lx = rr.uniform(-1, 1) * rad * Rm['spread']; ly = rr.uniform(-0.5, 0.5) * rad * Rm['flat']; lr = rad * rr.uniform(*Rm['lobeOfRadius'])
            dist = np.hypot(xs[None, :] - lx, (rows_up[:, None] - ly) / Rm['flat'])
            mass = 1 - (1 - mass) * (1 - smooth(0, max(1.5, lr * Rm['soft']), lr * (1 + Rm['fray'] * 2 * fray) - dist))
        mass *= Rm['thin01'] + (1 - Rm['thin01']) * smooth(Rm['gaps'][0], Rm['gaps'][1], gaps)
        lay(x0, c * mass)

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
