"""The gate's hanging moss, narrowed (the narrowing of the laid file; the moss has no count of takes of its own).

SEEN before this was written (a frame of the gate's test view at film beside its approved picture, unmarked): at
the upper left of the gate's frame the moss hangs as a few broad bright strips with square lower ends, where the
picture's moss is fine, grey and ragged. MEASURED by code (every tress of the laid file through the layout's camera
of that view): the tresses there hang 13.9 to 21.4 m off from the thin bare limbs (their tops 0.02 to 0.31 m from a
point of those limbs), 1.0 to 2.8 m long and up to 0.76 m wide.

The boardwalk's own moss was mended the same way in its bake (its take 47, the lead's note n2260, point 1:
"narrower, thinner strands, hung where a limb is seen. The look picture's fine pale strands decide."): a card
0.16 to 0.3 of its picture's width (before 0.45 to 0.75), narrowing to its lower end, and more tresses at a place.
The gate's file was baked with the numbers from before that take.

This step takes the gate's moss file as it lies and, with no Blender:
- narrows each tress about its own middle line to `narrowTo` of its width, and lets it narrow on to `tip01` of
  that at its lower end (the boardwalk bake's own line: half the width times 1 - (1 - tip01) * g ** 1.5, g from 0
  at the top to 1 at the foot), so that the card's strands are drawn thinner and it ends in a point, not a square;
- hangs `twins` more tresses from the same place as each tress: the tress again, turned about the upright line
  through the middle of its top by an angle drawn from `twinTurnDeg` (to either side) and shortened to a share
  drawn from `twinLength` of its length, its width with it. A twin's top is the tress's top, so it hangs from what
  the tress hangs from, and it ends higher than the tress, so none hangs lower than the bake let a tress hang.
No tress moves; nothing of world/layout.json is read or changed. The draws come from a generator seeded with the
config's seed, as the bake's are, so two runs write the same bytes. The numbers stand in shapes.json beside this
file (narrowMoss). No bpy: binary glTF by hand.

Take 136 (Dec 7, 2026; the lead's word of 10:44 AM MT, passed on by the deputy at 10:45 AM MT: "the gate's moss as
tufts"; before it the lead's note n3045: the worst fault of the part beside its approved picture). SEEN in the
gate's test view beside S05, unmarked: the picture's moss hangs in soft grey tufts close under what bears it; ours
hung as single long threads, each apart. `twinSplayM`, if the step holds it: a twin's top is not the tress's own top
but a point at the same height, aside of it by a length drawn from `twinSplayM` in a drawn direction, so that the
twins of a tress stand as a tuft about it and not all on one upright line. Without that key the step writes what it
wrote before, byte for byte. The step always starts from the moss as the bake wrote it (the file of the commit
before the first narrowing), never from its own output.

Take 137 (Dec 7, 2026; WRITTEN beside a running four, NOT RUN when this line is written; the worst place of my
report of 11:54 AM MT: "the moss at the upper left is straight stiff pale strips"). `swayM`, `swayWaves` and
`swayWave01`, if the step holds `swayM`: every tress and twin hangs aside toward its foot in a drawn direction, with a
slow wave on it, so that it does not hang as a ruler. Without `swayM` the step writes what it wrote before.

Take 148 (Dec 8, 2026; written 12:41 AM MT; run twice, framed twice in gate.test, KEPT as its second run, 1:03 AM MT). Why: take 147 of the boardwalk's moss
(the hanks bent, run twice, not kept) taught that the hung moss reads wrong by its body, not by its line: each tress
is one thin card of threads with air between; and MEASURED on the gate's file: a tress is 0.058 m wide at its top in
the middle of them, 0.012 m at its foot, and every one stands at the sheet's full colour (wet 0, open 1). S05's moss
is a soft grey tuft, thick and dark where it leaves what bears it. `crown`, if the step holds it: at each tress of the
bake a number drawn from `count` of short wide cards: its top at the tress's top, aside of it by up to `asideM` in a
drawn direction, turned about the upright line by a drawn angle, as long as a share drawn from `longShare` of the
tress, `wideTimes` as wide as the narrowed tress (no wider at its top than `widestM`), wetter and less open (darker)
by draws from `wet` and `open`. Its draws come from a generator of their own, after every other draw, so the tresses
and twins stay where they hang; a crown card ends higher than its tress, so none hangs lower than the bake let a tress
hang. Without the key the step writes what it wrote before, byte for byte (MEASURED before the key was written).

Take 149 (Dec 8, 2026; written 1:13 AM MT beside a four; run 2:25 AM MT after it, without an error; KEPT).
Why: with take 148 each hank has a dark clump at its top, but under it the hank still
ends in a long fan of thin pale threads, where S05's moss is short, dark and ragged all the way down. `tail`, if the
step holds it: every tress of the bake and its twins come up toward the tress's top by one share drawn from
`longShare` (no top moves, every row stays where it is across, so none hangs lower than before), and every such card
gets one draw from `open` for the blue of its vertex colour (less open draws darker; wet stays as baked, dry, so
nothing shines). Its draws come from a generator of their own, after every other draw; the crown's cards are not
touched (their length is a share of the tress as baked). Without the key the step writes what it wrote before,
byte for byte (MEASURED 2:24 AM MT, before the key stood in the table).

  python3 pipeline/blender/gate/narrow_moss.py <hanging-moss.glb in> <hanging-moss.glb out> [<tree whose config is read>]
"""
import json, os, random, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SHAPES = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))
STEP = SHAPES['narrowMoss']; MOSS = SHAPES['moss']['material']; ROWS = SHAPES['moss']['tressRows'] + 1
KIND = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: '<u1'}
WIDE = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def main(src, out, root):
    cfg = json.load(open(os.path.join(root, 'config', 'showcase.json'), encoding='utf8'))
    b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    assert len(g['buffers']) == 1 and 'images' not in g, 'one buffer and no picture inside is read'
    views = g['bufferViews']
    def read(i):
        a = g['accessors'][i]; v = views[a['bufferView']]; k = WIDE[a['type']]; assert v.get('byteStride') in (None, 0)
        return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    data = [np.array(read(i)) for i in range(len(g['accessors']))]; target = [views[a['bufferView']].get('target') for a in g['accessors']]
    prims = [pr for mesh in g['meshes'] for pr in mesh['primitives']]
    assert len(prims) == 1 and g['materials'][prims[0]['material']]['name'] == MOSS, 'one list of triangles, and it wears ' + MOSS
    pr = prims[0]; names = list(pr['attributes']); assert set(names) == {'POSITION', 'NORMAL', 'TEXCOORD_0', 'TANGENT', 'COLOR_0'}, names
    I = data[pr['indices']].reshape(-1, 3).astype(np.int64); P = data[pr['attributes']['POSITION']].astype(np.float64)
    # A tress is a card of ROWS rows of two points, laid into the file row by row from its top: so the points of the
    # file in their order are the tresses, 2 * ROWS points each. Asserted: each row level, each lower than the last,
    # and every triangle inside one tress.
    per = 2 * ROWS; assert len(P) % per == 0, len(P); count = len(P) // per
    T = P.reshape(count, ROWS, 2, 3)
    assert np.abs(T[:, :, 0, 1] - T[:, :, 1, 1]).max() < 1e-4, 'a row of a tress is not level'
    assert (np.diff(T[:, :, 0, 1], axis=1) < 0).all(), 'the rows of a tress do not go down'
    assert (I // per == (I // per)[:, :1]).all() and len(I) == count * (ROWS - 1) * 2, 'a triangle joins two tresses'
    narrow = float(STEP['narrowTo']); tip = float(STEP['tip01']); twins = int(STEP['twins']); rng = np.random.default_rng(random.Random(f"{cfg['seed']}:gate:narrow-moss").getrandbits(32))
    gs = np.arange(ROWS) / (ROWS - 1); taper = narrow * (1 - (1 - tip) * gs ** 1.5)
    mid = T.mean(axis=2); half = (T[:, :, 1] - T[:, :, 0]) / 2
    wide_before = np.linalg.norm(half[:, 0], axis=1) * 2; long_ = T[:, 0, 0, 1] - T[:, -1, 0, 1]
    half2 = half * taper[None, :, None]
    P2 = np.stack([mid - half2, mid + half2], axis=2)
    lists = {name: [data[pr['attributes'][name]].reshape(count, per, -1)] for name in names}
    lists['POSITION'] = [P2.reshape(count, per, 3).astype(np.float32)]
    turns = []; shares = []
    for _ in range(twins):
        deg = rng.uniform(*STEP['twinTurnDeg'], size=count) * rng.choice([-1.0, 1.0], size=count); share = rng.uniform(*STEP['twinLength'], size=count)
        turns.append(deg); shares.append(share); c = np.cos(np.radians(deg)); s = np.sin(np.radians(deg))
        def turned(v):
            """Vectors of every tress, turned about the upright line by that tress's angle."""
            x = v[..., 0] * c[:, None] + v[..., 2] * s[:, None]; z = -v[..., 0] * s[:, None] + v[..., 2] * c[:, None]
            return np.stack([x, v[..., 1], z], axis=-1)
        top = mid[:, :1]; rel = mid - top; rel = rel * np.array([1.0, 0.0, 1.0]) + rel * np.array([0.0, 1.0, 0.0]) * share[:, None, None]
        if 'twinSplayM' in STEP:                                                                            # take 136: a twin hangs a little aside of its tress, at the same height
            away = rng.uniform(*STEP['twinSplayM'], size=count); toward = rng.uniform(0.0, 2 * np.pi, size=count)
            top = top + np.stack([away * np.cos(toward), np.zeros(count), away * np.sin(toward)], axis=-1)[:, None, :]
        m2 = top + turned(rel); h2 = turned(half2) * share[:, None, None]
        lists['POSITION'].append(np.stack([m2 - h2, m2 + h2], axis=2).reshape(count, per, 3).astype(np.float32))
        nrm = data[pr['attributes']['NORMAL']].reshape(count, per, 3).astype(np.float64); lists['NORMAL'].append(turned(nrm).astype(np.float32))
        tan = data[pr['attributes']['TANGENT']].reshape(count, per, 4).astype(np.float64)
        lists['TANGENT'].append(np.concatenate([turned(tan[..., :3]), tan[..., 3:]], axis=-1).astype(np.float32))
        for name in ('TEXCOORD_0', 'COLOR_0'): lists[name].append(data[pr['attributes'][name]].reshape(count, per, -1))
    if 'swayM' in STEP:                                                                                    # take 137: a tress does not hang as a ruler
        # Its own generator, so that the draws above (the twins') stay what they were. Every row of a tress or a twin
        # moves level, aside, in one drawn direction: nothing at its top, more toward its foot (a drift, g ** 1.5) with a
        # slow wave on it; the length in metres is drawn from swayM for a tress 2 m long and goes with the tress's length.
        # No row changes its height and no top moves. The normals stay the card's own (a card this narrow: STATED, not measured).
        rs = np.random.default_rng(random.Random(f"{cfg['seed']}:gate:narrow-moss:sway").getrandbits(32))
        for k in range(len(lists['POSITION'])):
            a = lists['POSITION'][k].reshape(count, ROWS, 2, 3).astype(np.float64); long_k = a[:, 0, 0, 1] - a[:, -1, 0, 1]
            amp = rs.uniform(*STEP['swayM'], size=count) * long_k / 2.0; toward = rs.uniform(0.0, 2 * np.pi, size=count)
            waves = rs.uniform(*STEP['swayWaves'], size=count); phase = rs.uniform(0.0, 2 * np.pi, size=count)
            off = amp[:, None] * (gs[None, :] ** 1.5 + float(STEP['swayWave01']) * gs[None, :] * np.sin(2 * np.pi * waves[:, None] * gs[None, :] + phase[:, None]))
            a[..., 0] += (off * np.cos(toward)[:, None])[:, :, None]; a[..., 2] += (off * np.sin(toward)[:, None])[:, :, None]
            lists['POSITION'][k] = a.reshape(count, per, 3).astype(np.float32)
    crown_cards = 0
    if 'crown' in STEP:                                                                                    # take 148: body where a tress leaves what bears it
        cr = STEP['crown']; rc = np.random.default_rng(random.Random(f"{cfg['seed']}:gate:narrow-moss:crown").getrandbits(32))
        many = rc.integers(int(cr['count'][0]), int(cr['count'][1]) + 1, size=count)
        nrm0 = data[pr['attributes']['NORMAL']].reshape(count, per, 3).astype(np.float64); tan0 = data[pr['attributes']['TANGENT']].reshape(count, per, 4).astype(np.float64)
        uv0 = data[pr['attributes']['TEXCOORD_0']].reshape(count, per, -1); col0 = data[pr['attributes']['COLOR_0']].reshape(count, per, -1)
        ca = g['accessors'][pr['attributes']['COLOR_0']]; full = {5123: 65535.0, 5121: 255.0, 5126: 1.0}[ca['componentType']]
        wide_now = np.linalg.norm(half2[:, 0], axis=1) * 2 * float(cr['wideTimes']); fit = np.minimum(1.0, float(cr['widestM']) / np.maximum(wide_now, 1e-9)) * float(cr['wideTimes'])
        for k in range(int(cr['count'][1])):
            on = many > k
            deg = rc.uniform(0.0, 180.0, size=count); share = rc.uniform(*cr['longShare'], size=count); away = rc.uniform(0.0, float(cr['asideM']), size=count); toward = rc.uniform(0.0, 2 * np.pi, size=count)
            wet = rc.uniform(*cr['wet'], size=count); open_ = rc.uniform(*cr['open'], size=count)
            if not on.any(): continue
            c = np.cos(np.radians(deg)); s = np.sin(np.radians(deg))
            def turned(v):
                """Vectors of every tress, turned about the upright line by that tress's angle."""
                x = v[..., 0] * c[:, None] + v[..., 2] * s[:, None]; z = -v[..., 0] * s[:, None] + v[..., 2] * c[:, None]
                return np.stack([x, v[..., 1], z], axis=-1)
            top = mid[:, :1] + np.stack([away * np.cos(toward), np.zeros(count), away * np.sin(toward)], axis=-1)[:, None, :]
            m2 = top + turned((mid - mid[:, :1]) * share[:, None, None]); h2 = turned(half2) * fit[:, None, None]
            lists['POSITION'].append(np.stack([m2 - h2, m2 + h2], axis=2).reshape(count, per, 3)[on].astype(np.float32))
            lists['NORMAL'].append(turned(nrm0)[on].astype(np.float32))
            lists['TANGENT'].append(np.concatenate([turned(tan0[..., :3]), tan0[..., 3:]], axis=-1)[on].astype(np.float32))
            lists['TEXCOORD_0'].append(uv0[on])
            col = np.array(col0); col[..., 1] = np.round(wet * full).astype(col.dtype)[:, None] if full > 1 else wet[:, None]; col[..., 2] = np.round(open_ * full).astype(col.dtype)[:, None] if full > 1 else open_[:, None]
            lists['COLOR_0'].append(col[on]); crown_cards += int(on.sum())
    if 'tail' in STEP:                                                                                     # take 149: the threads under a crown shorter and darker
        # Its own generator, after every other draw. One share of its length per tress of the bake, the same for its
        # twins: every row keeps its place across and comes up toward its card's top (no top moves, none hangs lower);
        # and per card one draw of `open` for the blue of COLOR_0. The first twins + 1 lists are the tresses and twins.
        tl = STEP['tail']; rt = np.random.default_rng(random.Random(f"{cfg['seed']}:gate:narrow-moss:tail").getrandbits(32))
        ct = g['accessors'][pr['attributes']['COLOR_0']]; full_t = {5123: 65535.0, 5121: 255.0, 5126: 1.0}[ct['componentType']]
        share_t = rt.uniform(*tl['longShare'], size=count)
        for k in range(twins + 1):
            a = lists['POSITION'][k].reshape(count, ROWS, 2, 3).astype(np.float64); top_y = a[:, :1, :, 1]
            a[..., 1] = top_y - (top_y - a[..., 1]) * share_t[:, None, None]
            lists['POSITION'][k] = a.reshape(count, per, 3).astype(np.float32)
            open_t = rt.uniform(*tl['open'], size=count); col = np.array(lists['COLOR_0'][k])
            col[..., 2] = np.round(open_t * full_t).astype(col.dtype)[:, None] if full_t > 1 else open_t[:, None]
            lists['COLOR_0'][k] = col
    for name in names:
        i = pr['attributes'][name]; old = data[i]; new = np.concatenate(lists[name], axis=0).reshape(-1, old.shape[1]).astype(old.dtype)
        data[i] = np.ascontiguousarray(new); g['accessors'][i]['count'] = int(len(new))
        if name == 'POSITION': g['accessors'][i]['min'] = [float(v) for v in new.min(axis=0)]; g['accessors'][i]['max'] = [float(v) for v in new.max(axis=0)]
    points = int(len(data[pr['attributes']['POSITION']]))
    I2 = np.concatenate([I + k * len(P) for k in range(twins + 1)], axis=0)
    if crown_cards:                                                                                        # a crown card is a tress's own list of points: the first tress's triangles, moved to its place in the file
        own = I[(I // per)[:, 0] == 0] % per; assert len(own) == (ROWS - 1) * 2
        I2 = np.concatenate([I2, ((twins + 1) * len(P) + np.arange(crown_cards)[:, None, None] * per + own[None]).reshape(-1, 3)], axis=0)
    ia = g['accessors'][pr['indices']]; ia['componentType'] = 5123 if points <= 65535 else 5125
    data[pr['indices']] = I2.astype(KIND[ia['componentType']]).reshape(-1, 1); ia['count'] = int(I2.size)
    # The file again: every list of the file in its order, each in a stretch of its own.
    blob = bytearray(); new_views = []
    for i, a in enumerate(g['accessors']):
        while len(blob) % 4: blob.append(0)
        raw = np.ascontiguousarray(data[i]).tobytes(); view = {'buffer': 0, 'byteLength': len(raw), 'byteOffset': len(blob)}
        if target[i] is not None: view['target'] = target[i]
        new_views.append(view); blob.extend(raw); a['bufferView'] = i; a.pop('byteOffset', None)
    while len(blob) % 4: blob.append(0)
    g['bufferViews'] = new_views; g['buffers'][0]['byteLength'] = len(blob)
    js = json.dumps(g, separators=(',', ':')).encode('utf8'); js += b' ' * (-len(js) % 4)
    total = 12 + 8 + len(js) + 8 + len(blob)
    open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, total) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(blob)) + b'BIN\0' + bytes(blob))
    now = data[pr['attributes']['POSITION']].astype(np.float64)
    def r3(v): return round(float(v), 3)
    print('NARROW', json.dumps({'narrowTo': narrow, 'tip01': tip, 'twins': twins, 'twinTurnDeg': STEP['twinTurnDeg'], 'twinLength': STEP['twinLength'], 'twinSplayM': STEP.get('twinSplayM'), 'seed': cfg['seed'],
                                'crown': STEP.get('crown'), 'crownCards': crown_cards, 'tail': STEP.get('tail'),
                                'tressesBefore': count, 'tressesNow': count * (twins + 1) + crown_cards, 'trianglesBefore': int(len(I)), 'trianglesNow': int(len(I2)), 'points': points, 'bytes': total,
                                'wideAtTopBeforeM': [r3(wide_before.min()), r3(np.median(wide_before)), r3(wide_before.max())],
                                'wideAtTopNowM': [r3(wide_before.min() * narrow), r3(np.median(wide_before) * narrow), r3(wide_before.max() * narrow)],
                                'wideAtFootNowM': [r3(wide_before.min() * taper[-1]), r3(np.median(wide_before) * taper[-1]), r3(wide_before.max() * taper[-1])],
                                'longM': [r3(long_.min()), r3(np.median(long_)), r3(long_.max())],
                                'lowestBeforeM': r3(P[:, 1].min()), 'lowestNowM': r3(now[:, 1].min()), 'highestBeforeM': r3(P[:, 1].max()), 'highestNowM': r3(now[:, 1].max())}))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.abspath(os.path.join(HERE, '..', '..', '..')))
