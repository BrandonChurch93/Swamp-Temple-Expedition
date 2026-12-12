"""More hanging moss on a trunk's file, hung from the limbs a named view's camera sees at the top of its frame (take 141).

SEEN before this was written (a frame of the boardwalk's look view at film beside the look picture, unmarked): the
look picture hangs moss down from the top edge of its frame, left of the temple and right of it; our frame's top has
next to none. MEASURED by code through the layout's camera of that picture: the boardwalk's own hanging-moss.glb has 2
of 12,290 points in the frame; the crossing's four trunks that stand in it have 3, 8, 312 and 0 moss triangles there,
while their limbs cross the frame's top edge 13 to 23 m from the camera.

The lead's note n2260, point 1 (the boardwalk's moss): "narrower, thinner strands, hung where a limb is seen. The look
picture's fine pale strands decide."

The step takes a trunk's file as it lies and, with no Blender:
- finds the places: triangles of the bark (`bark`) whose face looks down (the normal's upright part under
  -`underside`), that lie `fromStemM` or more in plan from the stem's line (the middle, in plan, of the bark's points
  lower than `stemFootM`), and whose middle the camera of a named view sees in `band` of its frame (down, in parts of
  the frame's height; below 0 is above the top edge) and inside its sides; of them, in a drawn order, each that is
  `everyM` or more from every place taken before it;
- at each place hangs a number drawn from `perPlace` of tresses: one of the file's own tresses again (drawn among
  those that read as rows of two points), its top's middle at the place, turned about the upright line by an angle of
  its own, made as long as a draw from `lengthM` and as wide at its top as a draw from `wideM`; with `skin`, its
  masks (COLOR_0) are its own: green (wet) and blue (open) a draw each from `skin.wet` and `skin.open`, so that it
  is drawn darker than the sheet, as moss that hangs wet in the shade under a limb;
- shortens a tress that would end lower than `lowestM` to end there (one that would be shorter than the least of
  `lengthM` is not hung), and does not hang one that the view's camera sees before a solid of the layout of a kind of
  thickenMoss.leftAsItIsBeforeKinds (the pictures have no moss before the faces of the great stone heads).
With `bunch` (take 143; without the key the step writes take 141's bytes), a place is a bunch as the pictures have
them: a share `bunch.bare01` of the places is left bare, so that bunches stand apart with gaps; the first tress of a
place is the bunch's long middle, its length one draw from `bunch.longM` raised to `bunch.longSkew` (most bunches
short, a few long); every other tress of the place hangs up to `bunch.asideM` aside of it, is a share from
`bunch.sideShare` of the middle long and narrower by that share's root, and may be as short as `bunch.shortestM`.
`bunch.perPlace`, where it stands, is the number of tresses of a bunch in place of `perPlace`.
With `bunch.crown` (take 145; without the key no draw is made for it and the step writes take 144's bytes), a bunch
has body at its top: after its own tresses a number drawn from `crown.count` of short ones hang up to
`crown.asideM` aside of the place, each as long as a draw from `crown.longM` and as wide at its top as a draw from
`wideM` times `crown.wideTimes`; with `skin`, their masks are a draw each from `crown.wet` and `crown.open`.
A view's row that says `"crown": false` leaves the crown off every file that row holds for (no draw is made for
it there): take 145 keeps the crown at the crossing's four files and leaves the landing's as take 144 wrote them.
A view's row may name `files` (take 144): it then holds for those files alone, so a view added for the landing's
trunks leaves the crossing's files as they were written.
A view's row may say `"own": "<a name>"` (take 146, written Dec 7, 2026, 9:09 PM MT, not run then): its places are
found after those of every row without it, and they and their tresses are drawn from a generator of the row's own
(the config's seed, the file's name and that name), so every tress the other rows hang stays byte for byte and a
second band of the same view may be added lower in its frame. Without such a row the step writes take 145's bytes.
Such a row keeps its places `everyM` apart (its own number, where it says one) from the places of that row alone, so
a long hank may hang where a bunch of another row hangs; and a row may say its own `longM` (in place of bunch.longM)
and its own `lowestM` (MEASURED Dec 7, 10:17 PM MT: the camera of landing.test sees no limb's underside lower than
0.18 of its frame, and a tress cut at lowestM 1.6 ends at 0.18 to 0.20 of the frame 15 to 20 m away: a lower band
finds no place; longer hanks from the same limbs, let lower over the water, are what reaches down the frame). A row
may say `across` (two parts of the frame's width): its places are kept between them, so that hanks let lower than
lowestM stay away from the walker's way (MEASURED after a run by scratch/moss_way_clear.py, not by this step). A row
may say `raggedCut` (take 146's second run): a bunch's side tress is then cut to its own share of the room over
lowestM, so that a bunch cut at lowestM ends ragged and not as a bar with a square foot. Take 146 was run Dec 7,
2026, 10:20 and 10:29 PM MT; without a row that says these keys the step writes take 145's bytes (MEASURED both
times: the crossing's four files and the landing's other four come out as laid).
Take 147 (written Dec 7, 2026, 10:47 PM MT, beside a four; NOT RUN when this is written): a key `bunch.curl` bends a
hung tress's middle line (it leans the way its bunch leans and waves across that way); its draws come from a
generator of their own, so the places, bunches, lengths and widths stay as they are without the key, and without the
key no draw is made and no point moves (to be MEASURED before anything is laid). See curlNote in shapes.json.
Take 151 (written Dec 8, 2026, 4:32 AM MT; run 4:32 and 4:51 AM MT; KEPT as its second run, see rightEdgeNote in
shapes.json): a row with `own` may bring a view of its
own (the crossing's own picture, for the right edge of its frame). Its camera then shields its own tresses alone
(no moss before a great stone head as that camera sees it), and they are shielded by the other rows' cameras as
before; the tresses of the other rows are not asked about the new camera, so they stay byte for byte (MEASURED
4:32 AM MT before the row stood: both runners SAME, four of four and seven of seven; with the row the crossing's
two left files and the landing's seven come out as laid).
Such a row may also say its own `sideShare` (take 151's second run): how long a bunch's side tresses are, as a share
of its middle; with high shares a long hank keeps body down its length and does not end as one thread.
Take 152, AS IT STANDS (Dec 8, 2026, 5:38 AM MT): RUN ONCE, NOT KEPT. The step's lines read `sideShare` and
`raggedCut` from the row of a place whether or not the row says `own`, so the first row may say them too; it said
them for one run and does not say them now. No line of the step changed for it. See bodyNote in shapes.json.
Take 154 (written Dec 8, 2026, 7:35 AM MT, beside a four; RUN ONCE 8:45 to 8:47 AM MT, Dec 8, without an error;
framed and seen; NOT KEPT, taken back: the row's four keys are out of shapes.json again; these lines of code stay,
and with no such key in any row the landing's seven files came out byte for byte as laid, MEASURED in that run):
a row may say its own `bare01` (in place of bunch.bare01), `perPlace` (in place of bunch.perPlace), `asideM` (in
place of bunch.asideM) and `wideM` (in place of the step's wideM, for a bunch's own tresses; the crown's keep the
step's), so that one row may hang fewer, heavier bunches. Without those keys in a row no draw changes and the step
writes the laid files byte for byte (MEASURED for the landing's seven in the run of take 154; for the crossing's
four to be MEASURED before the next take: `hang_moss.sh` must say SAME). See heavyNote in shapes.json.
Take 156 (written Dec 8, 2026, 11:32 AM MT; RUN ONCE 11:34 to 11:35 AM MT, Dec 8, without an error; framed and seen;
NOT KEPT, taken back: the key is out of shapes.json again; these lines of code stay, and without the key both runners
say SAME, MEASURED 11:53 AM MT): a body of its own for a bunch. What takes
152 and 154 taught: longer side tresses and more of the same thin card do not make a clump; a clump wants a mass. With
`bunch.mass`, at a place of a row that says `"mass": true`, after the bunch's own tresses and its crown a number drawn
from `mass.count` of wide dark cards hang crossed about the bunch's middle line (the first at an angle of its own, the
others turned on by equal parts of a half turn, each give or take `mass.turnDeg`), up to `mass.asideM` aside of the
place, each a share from `mass.longShare` of the bunch's long middle (cut to the room over lowestM; not hung if shorter
than bunch.shortestM), as wide at its widest as a draw from `mass.wideM`, and with an outline of its own in place of
the tress's narrowing: `mass.outline` says how wide each of its rows is as a share of that widest (narrow at the limb,
widest a quarter down, to a point at the foot: a hank, not a board); with `skin`, its masks are a draw each from
`mass.wet` and `mass.open`. Every draw for it comes from a generator of its own (the config's seed, the file's name
and `mass`), so without the key, or with no row that says `mass`, no draw is made and the step writes the laid files
byte for byte (MEASURED 11:33 AM MT before the key stood, and again after it went out). See massNote in shapes.json.
Take 157, the hanging's part (written Dec 8, 2026, 12:24 PM MT; RUN TWICE, 12:25 and 12:33 PM MT, Dec 8; KEPT as its
second run, see drapeNote): a row may say its own
`skin` (wet and open, in place of the step's, for a bunch's own tresses; the crown's keep the crown's). Without the
key in a row no draw changes (the draws stay two for a tress) and the step writes the laid files byte for byte (MEASURED
in both runs: the landing's seven and the crossing's two left files came out SAME). See drapeNote in
shapes.json.
Take 175, the landing's hang (written Dec 12, 2026, 1:45 AM MT; the deputy's note n4375, point 4, and n4396, point 4:
"the landing's hang"; named in src/scenes/REPORT-near.md, take 146: "ours hangs from the limbs at the frame's top
alone", where S01's moss is "draped along side limbs at many heights and down the flank of the great left trunk").
MEASURED before it was written (scratch/hang_measure.py, through S01's camera): of 1,531 tresses with the foot in the
frame none is hung lower than the top fifth; 9 in 10 feet end higher than 0.213 of the frame. The camera sees no
limb's underside lower than 0.18 of its frame (above), so a row may say `flank` (with `own`, so every tress the other
rows hang stays byte for byte): its places are triangles of the bark that stand upright (the normal's upright part
no more than `flank.level` either way), that face the view's camera (the normal's part toward the camera `flank.facing`
or more), whose middle is `flank.fromM` or more high and is seen in the row's `band` and `across`; a place stands
`flank.outM` out of the bark along the triangle's own normal. Everything else of such a row is as for any other row
with `own` (its everyM, longM, lowestM, perPlace, asideM, wideM, bare01, raggedCut, skin). Without the key in a row
no draw changes and no place moves.
Take 177 (Dec 12, 2026; SEEN in take 175's frame beside S01: a bunch before the middle of the great trunk reads as a
dark stain on the bark, not as hung moss): `flank.facingMost`, where a row says it, keeps the places to bark that
faces the camera no more than that, the trunk's two edges as the camera sees it.
No tress of the file moves; every other list of the file stays byte for byte; nothing of world/layout.json is
changed. The draws come from a generator seeded with the config's seed and the file's name, so two runs write the
same bytes. A file with no such place comes out byte for byte as it went in. The numbers stand in shapes.json beside
this file (hangMoss). It is run on a file once, after thicken_moss.py, never on its own output: it would hang the
same tresses again. No bpy: binary glTF by hand; the reading and the writing are thicken_moss.py's.

  python3 pipeline/blender/boardwalk/hang_moss.py <trunk.glb in> <trunk.glb out> [<tree whose config and layout are read>]
"""
import json, math, os, random, struct, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from thicken_moss import camera, seen, in_frame, boxes, pieces, KIND, WIDE  # noqa: E402

SHAPES = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))
STEP = SHAPES['hangMoss']; ROWS = SHAPES['moss']['tressRows'] + 1; SKIN = STEP.get('skin'); TIP = STEP.get('tip01'); BUNCH = STEP.get('bunch'); CROWN = BUNCH.get('crown') if BUNCH else None; CURL = BUNCH.get('curl') if BUNCH else None; MASS = BUNCH.get('mass') if BUNCH else None; GS = np.arange(ROWS) / (ROWS - 1)

def main(src, out, root):
    cfg = json.load(open(os.path.join(root, 'config', 'showcase.json'), encoding='utf8'))
    lay = json.load(open(os.path.join(root, cfg['world']['layout']['path']), encoding='utf8'))
    b = open(src, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n]); bin0 = 20 + n + 8
    assert len(g['buffers']) == 1 and 'images' not in g, 'one buffer and no picture inside is read'
    views = g['bufferViews']
    def read(i):
        a = g['accessors'][i]; v = views[a['bufferView']]; k = WIDE[a['type']]; assert v.get('byteStride') in (None, 0)
        return np.frombuffer(b, dtype=KIND[a['componentType']], count=a['count'] * k, offset=bin0 + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    data = [np.array(read(i)) for i in range(len(g['accessors']))]; target = [views[a['bufferView']].get('target') for a in g['accessors']]
    every = [(mi, pr) for mi, mesh in enumerate(g['meshes']) for pr in mesh['primitives']]
    def one(material):
        found = [(mi, pr) for mi, pr in every if g['materials'][pr['material']]['name'] == material]
        assert len(found) == 1, 'one list of triangles wears ' + material
        return found[0]
    parent = {c: i for i, nd in enumerate(g['nodes']) for c in nd.get('children', [])}
    def moved(mi):
        """Where a mesh stands: the moves of its node and of the nodes over it (no turn and no scale is read)."""
        holders = [i for i, nd in enumerate(g['nodes']) if nd.get('mesh') == mi]; assert len(holders) == 1, 'the mesh hangs in the file once'
        move = np.zeros(3); k = holders[0]
        while k is not None:
            nd = g['nodes'][k]; assert 'rotation' not in nd and 'scale' not in nd and 'matrix' not in nd, 'a node is turned or scaled'
            move += np.array(nd.get('translation', [0, 0, 0]), dtype=np.float64); k = parent.get(k)
        return move
    mi, pr = one(STEP['material']); names = list(pr['attributes']); assert set(names) <= {'POSITION', 'NORMAL', 'TEXCOORD_0', 'TANGENT', 'COLOR_0'}, names
    mine = set([pr['indices']] + [pr['attributes'][k] for k in names])
    for _, other in every:
        if other is not pr: assert not (mine & set([other['indices']] + list(other['attributes'].values()))), 'a list of the moss is shared with another part of the file'
    move = moved(mi)
    I = data[pr['indices']].reshape(-1, 3).astype(np.int64); P = data[pr['attributes']['POSITION']].astype(np.float64); count = len(P)
    of_point = pieces(I, count); of_tri = of_point[I[:, 0]]
    # The bark, in the world.
    bmi, bpr = one(STEP['bark']); B = data[bpr['attributes']['POSITION']].astype(np.float64) + moved(bmi); BI = data[bpr['indices']].reshape(-1, 3).astype(np.int64)
    foot = B[B[:, 1] < STEP['stemFootM']]; assert len(foot), 'the bark has no point under stemFootM'
    stem = np.array([np.median(foot[:, 0]), np.median(foot[:, 2])])
    T = B[BI]; mid_t = T.mean(axis=1); nrm = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); ln = np.linalg.norm(nrm, axis=1); nrm = nrm / np.where(ln > 0, ln, 1)[:, None]
    limb = (ln > 0) & (nrm[:, 1] < -STEP['underside']) & (np.hypot(mid_t[:, 0] - stem[0], mid_t[:, 1 + 1] - stem[1]) >= STEP['fromStemM'])
    # A view's row with `files` holds for the files it names alone (take 144); a row without it holds for every file.
    cams = [(row, camera(cfg, lay, row['view'])) for row in STEP['views'] if 'files' not in row or os.path.basename(src) in row['files']]
    also = [(name, camera(cfg, lay, name)) for name in STEP.get('judgedAlsoIn', [])]
    kinds = SHAPES['thickenMoss'].get('leftAsItIsBeforeKinds', []); shields = [(cam, boxes(lay, kinds, cam), row) for row, cam in cams] if kinds else []; before = {}
    rng = np.random.default_rng(random.Random(f"{cfg['seed']}:boardwalk:hang-moss:{os.path.basename(src)}").getrandbits(32))
    # The tresses of the file that read as ROWS rows of two points, each row level and lower than the last: those are hung again.
    readable = []
    for c in np.unique(of_point):
        v = np.nonzero(of_point == c)[0]
        if len(v) != 2 * ROWS: continue
        order = v[np.lexsort((v, -P[v][:, 1]))].reshape(ROWS, 2); R = P[order]
        if np.abs(R[:, 0, 1] - R[:, 1, 1]).max() > 1e-3 or not (np.diff(R[:, 0, 1]) < 0).all(): continue
        d0 = R[0, 1] - R[0, 0]
        for r in range(ROWS):
            if (R[r, 1] - R[r, 0]) @ d0 < 0: order[r] = order[r][::-1]
        if np.linalg.norm(d0) < 1e-4 or P[order].mean(axis=1)[0, 1] - P[order].mean(axis=1)[-1, 1] < 1e-3: continue
        readable.append((int(c), order))
    assert readable, 'no tress of the file reads as rows of two points'
    # The places.
    places = []; in_band = {}
    # A row with `own` (take 146) comes after every row without it and draws from a generator of its own, so that what the other rows hang stays byte for byte.
    for row, cam in [c for c in cams if not c[0].get('own')] + [c for c in cams if c[0].get('own')]:
        own = row.get('own'); gen = np.random.default_rng(random.Random(f"{cfg['seed']}:boardwalk:hang-moss:{os.path.basename(src)}:{own}").getrandbits(32)) if own else rng
        fx, fy, depth = seen(mid_t, cam); lo, hi = row['band']
        left, right = row.get('across', [0, 1])  # (take 146) a row may keep its places to a part of the frame's width
        # (take 175) A row may say `flank`: its places lie on the trunk's upright bark that faces the view's camera (see the note at the file's head), not under a limb.
        flank = row.get('flank'); hold = limb
        if flank:
            to_cam = cam[0] - mid_t; to_cam /= np.linalg.norm(to_cam, axis=1)[:, None]
            toward = (nrm * to_cam).sum(axis=1)
            hold = (ln > 0) & (np.abs(nrm[:, 1]) <= flank['level']) & (toward >= flank['facing']) & (mid_t[:, 1] >= flank['fromM'])
            # (take 177) `flank.facingMost`, where a row says it: no place on bark that faces the camera more than this, so the bunches hang at the trunk's two edges as the camera sees it, against the mist behind, not flat before the bark's middle.
            if 'facingMost' in flank: hold = hold & (toward <= flank['facingMost'])
        ok = hold & (depth > 0.1) & (fx >= left) & (fx <= right) & (fy >= lo) & (fy <= hi); idx = np.nonzero(ok)[0]; in_band[row['view'] + (':' + own if own else '')] = int(len(idx))
        for t in gen.permutation(idx):
            at = mid_t[t] + nrm[t] * flank['outM'] if flank else mid_t[t]
            # (take 146) A row with `own` keeps its places `everyM` (its own number where the row says one) from the places of that row alone: a long hank may hang where a bunch of another row hangs.
            if own:
                if all(np.linalg.norm(at - q) >= row.get('everyM', STEP['everyM']) for q, _, _, r_ in places if r_ is row): places.append((at, cam, gen, row))
            elif all(np.linalg.norm(at - q) >= STEP['everyM'] for q, _, _, _ in places): places.append((at, cam, gen, row))
    lists = {name: [data[pr['attributes'][name]]] for name in names}; more_tris = []; base = count
    hung = 0; too_short = 0; long_ = []; wide_ = []; where = []; also_seen = {name: [] for name, _ in also}
    bare = 0; crown_hung = 0; curled = 0
    # (take 147; without the key `bunch.curl` nothing is drawn for it and no point moves) The curl's draws come from a generator of their own, so the places, the bunches and every tress's length and width stay as they were hung without it.
    curl_gen = np.random.default_rng(random.Random(f"{cfg['seed']}:boardwalk:hang-moss:{os.path.basename(src)}:curl").getrandbits(32)) if CURL else None
    # (take 156; without the key `bunch.mass` nothing is drawn for it) The mass's draws come from a generator of their own, so every other tress stays as it was hung without it.
    mass_gen = np.random.default_rng(random.Random(f"{cfg['seed']}:boardwalk:hang-moss:{os.path.basename(src)}:mass").getrandbits(32)) if MASS else None; mass_hung = 0
    if MASS: assert len(MASS['outline']) == ROWS, 'mass.outline says one share for each row of a tress'
    for at, cam, rng, of_row in places:
        lean = float(curl_gen.uniform(0, 2 * math.pi)) if CURL else 0.0  # one way for the bunch to lean; each tress leans near it
        # (`rng` is the place's generator: the file's for a row without `own`, in the order drawn before take 146; the row's own after them.)
        # (take 154) A row may say its own `bare01`, `perPlace`, `asideM` and `wideM` in place of the bunch's and the step's; without them no draw changes.
        if BUNCH and rng.uniform() < of_row.get('bare01', BUNCH['bare01']): bare += 1; continue
        # A bunch (take 143): its long middle's length is one draw for the place, skewed toward the short end.
        # (take 146) A row may say its own `longM` in place of bunch.longM, and its own `lowestM` (below).
        long_m = of_row.get('longM', BUNCH['longM']) if BUNCH else None
        long_b = long_m[0] + (long_m[1] - long_m[0]) * rng.uniform() ** BUNCH['longSkew'] if BUNCH else None
        per = of_row.get('perPlace', BUNCH.get('perPlace', STEP['perPlace'])) if BUNCH else STEP['perPlace']
        # A crown (take 145; without the key no draw is made for it): short, wide, darker tresses at the bunch's top, hung after the bunch's own.
        n_own = int(rng.integers(per[0], per[1] + 1)); n_crown = int(rng.integers(CROWN['count'][0], CROWN['count'][1] + 1)) if CROWN and all(row.get('crown', True) for row, _ in cams) else 0
        # (take 156) A mass: wide dark cards crossed about the bunch's middle line, hung after its own tresses and its crown, drawn from the mass's own generator.
        n_mass = int(mass_gen.integers(MASS['count'][0], MASS['count'][1] + 1)) if MASS and of_row.get('mass') else 0; turn0 = float(mass_gen.uniform(0, 180)) if n_mass else 0.0
        for j in range(n_own + n_crown + n_mass):
            is_mass = j >= n_own + n_crown; place_gen = rng
            if is_mass: rng = mass_gen  # every draw of a mass card comes from the mass's generator; the place's own is put back at the loop's foot
            c, order = readable[int(rng.integers(len(readable)))]; R = P[order]; mid = R.mean(axis=1); half = (R[:, 1] - R[:, 0]) / 2
            long0 = float(mid[0, 1] - mid[-1, 1]); wide0 = float(np.linalg.norm(half[0]) * 2)
            deg = rng.uniform(0, 360); length = rng.uniform(*STEP['lengthM']); wide = rng.uniform(*(of_row.get('wideM', STEP['wideM']) if BUNCH else STEP['wideM'])); co = math.cos(math.radians(deg)); si = math.sin(math.radians(deg))
            skin = of_row.get('skin', SKIN) if SKIN else None  # (take 157) a row may say its own skin in place of the step's; the draws stay two, so no other draw changes
            wet = rng.uniform(*skin['wet']) if SKIN else 0.0; open_ = rng.uniform(*skin['open']) if SKIN else 1.0
            hang_at = at; least = STEP['lengthM'][0]
            if BUNCH:
                # (take 151, second run) A row may say its own sideShare in place of bunch.sideShare.
                # The first tress of the place is the bunch's long middle; each other hangs a little aside of it, is a share of it long and narrower with it.
                share = 1.0 if j == 0 else rng.uniform(*of_row.get('sideShare', BUNCH['sideShare'])); aside = 0.0 if j == 0 else rng.uniform(0, of_row.get('asideM', BUNCH['asideM'])); way = rng.uniform(0, 2 * math.pi)
                length = long_b * share; wide = wide * share ** 0.5; least = BUNCH['shortestM']
                if j >= n_own and not is_mass:
                    # A tress of the crown: its own short length, wider than a draw of wideM, close to the place; with skin, wetter and less open than the rest, so darker.
                    length = rng.uniform(*CROWN['longM']); wide = rng.uniform(*STEP['wideM']) * CROWN['wideTimes']; aside = rng.uniform(0, CROWN['asideM'])
                    if SKIN and 'wet' in CROWN: wet = rng.uniform(*CROWN['wet']); open_ = rng.uniform(*CROWN['open'])
                if is_mass:
                    # A card of the mass: its own turn (crossed with the others of its bunch), its own share of the bunch's long middle, its own width at its widest, close to the place, dark.
                    deg = turn0 + 180.0 * (j - n_own - n_crown) / n_mass + rng.uniform(-MASS['turnDeg'], MASS['turnDeg']); co = math.cos(math.radians(deg)); si = math.sin(math.radians(deg))
                    share = rng.uniform(*MASS['longShare']); length = long_b * share; wide = rng.uniform(*MASS['wideM']); aside = rng.uniform(0, MASS['asideM'])
                    if SKIN: wet = rng.uniform(*MASS['wet']); open_ = rng.uniform(*MASS['open'])
                hang_at = at + np.array([aside * math.cos(way), 0.0, aside * math.sin(way)])
            room = float(at[1]) - of_row.get('lowestM', STEP['lowestM'])
            # (take 146, second run) A row that says `raggedCut` cuts a bunch's side tress to its own share of the room, so a bunch cut at lowestM ends ragged and not as a bar with a square foot.
            length = min(length, room * share) if of_row.get('raggedCut') and BUNCH and 0 < j < n_own else min(length, room)
            rng = place_gen
            if length < least: too_short += 1; continue
            def turned(a):
                """Vectors turned about the upright line by this tress's angle."""
                return np.stack([a[..., 0] * co + a[..., 2] * si, a[..., 1], -a[..., 0] * si + a[..., 2] * co], axis=-1)
            rel = (mid - mid[0]) * (length / long0); m2 = hang_at + turned(rel); h2 = turned(half) * (wide / wide0)
            if is_mass:
                # The mass card's outline: each row as wide as its share (mass.outline) of the card's widest, in place of the tress's own narrowing.
                was = np.linalg.norm(half, axis=1) / np.linalg.norm(half[0]); h2 = h2 * (np.asarray(MASS['outline'], dtype=np.float64) / np.where(was > 1e-6, was, 1.0))[:, None]
            if CURL and of_row.get('curl', True) and not is_mass:
                # (take 147) A tress no longer hangs as a plumb straight strip: its middle line is carried sideways as it goes down (driftPerM for each metre of its
                # length, by the row's share of the way down to the power `power`) the way its bunch leans, give or take spreadDeg, and waves across that way
                # (waveM wide at the foot, `waves` waves down its length). The top row stays at its place; no row's height changes, so lowestM holds as before.
                drift = float(curl_gen.uniform(*CURL['driftPerM'])) * length; d_way = lean + float(curl_gen.uniform(-1, 1)) * math.radians(CURL['spreadDeg'])
                amp = float(curl_gen.uniform(*CURL['waveM'])); waves = float(curl_gen.uniform(*CURL['waves'])); phase = float(curl_gen.uniform(0, 2 * math.pi))
                down01 = (mid[0, 1] - mid[:, 1]) / long0  # 0 at the tress's top row, 1 at its foot
                along = drift * down01 ** CURL['power']; across = amp * down01 * np.sin(2 * math.pi * waves * down01 + phase)
                m2 = m2 + np.outer(along, [math.cos(d_way), 0.0, math.sin(d_way)]) + np.outer(across, [-math.sin(d_way), 0.0, math.cos(d_way)]); curled += 1
            if TIP is not None:
                # tip01 (take 142): how wide the hung tress is at its lower end, as a share of its top; the rows between follow the bake's own line (1 - (1 - tip) g^1.5).
                was = np.linalg.norm(half, axis=1) / np.linalg.norm(half[0]); h2 = h2 * ((1 - (1 - TIP) * GS ** 1.5) / np.where(was > 1e-6, was, 1.0))[:, None]
            Q = np.stack([m2 - h2, m2 + h2], axis=1).reshape(-1, 3)
            stands = None
            for cam2, rows, of_cam in shields:
                # (take 151) The camera of a row with `own` shields that row's tresses alone: a row that brings a view of its own leaves what the other rows hang byte for byte.
                if of_cam.get('own') and of_cam is not of_row: continue
                ok, fx, fy, depth = in_frame(Q, cam2)
                if not ok.any(): continue
                for name, x0, x1, y0, y1, far in rows:
                    if depth[ok].min() < far and fx[ok].max() >= x0 and fx[ok].min() <= x1 and fy[ok].max() >= y0 and fy[ok].min() <= y1: stands = name; break
                if stands: break
            if stands: before[stands] = before.get(stands, 0) + 1; continue
            flat = order.reshape(-1); place = {int(p_): j for j, p_ in enumerate(flat)}; tris = I[of_tri == c]
            lists['POSITION'].append((Q - move).astype(np.float32))
            for name in names:
                if name == 'POSITION': continue
                a = data[pr['attributes'][name]][flat]
                if name == 'NORMAL': a = turned(a.astype(np.float64)).astype(np.float32)
                if name == 'TANGENT': a = np.concatenate([turned(a[:, :3].astype(np.float64)), a[:, 3:]], axis=-1).astype(np.float32)
                if name == 'COLOR_0' and SKIN:
                    # The hung tress's own masks: green wet, blue open, one draw of each for the tress (the red, the moss, and the fourth stay the file's).
                    top_of = np.iinfo(a.dtype).max if a.dtype.kind == 'u' else 1.0; a = a.copy()
                    a[:, 1] = np.asarray(round(wet * top_of) if a.dtype.kind == 'u' else wet, dtype=a.dtype); a[:, 2] = np.asarray(round(open_ * top_of) if a.dtype.kind == 'u' else open_, dtype=a.dtype)
                lists[name].append(a)
            more_tris.append(np.vectorize(place.get)(tris) + base); base += len(flat); hung += 1; long_.append(length); wide_.append(wide)
            if is_mass: mass_hung += 1
            elif j >= n_own: crown_hung += 1
            ok, fx, fy, depth = in_frame(Q, cam)
            if ok.any(): where.append((float(fx[ok].min()), float(fx[ok].max()), float(fy[ok].min()), float(fy[ok].max()), float(depth[ok].min())))
            for name, cam3 in also:
                ok, fx, fy, depth = in_frame(Q, cam3)
                if ok.any(): also_seen[name].append((float(fx[ok].min()), float(fx[ok].max()), float(fy[ok].min()), float(fy[ok].max()), float(depth[ok].min())))
    def r3(x): return round(float(x), 3)
    def three(a): return [r3(min(a)), r3(float(np.median(a))), r3(max(a))] if a else None
    def box(rows): return {'tresses': len(rows), 'across': [r3(min(q[0] for q in rows)), r3(max(q[1] for q in rows))] if rows else None,
                           'down': [r3(min(q[2] for q in rows)), r3(max(q[3] for q in rows))] if rows else None, 'nearestM': round(min(q[4] for q in rows), 1) if rows else None}
    said = {'file': os.path.basename(src), 'views': STEP['views'], 'seed': cfg['seed'], 'stemAt': [r3(stem[0]), r3(stem[1])], 'barkTrianglesInBand': in_band, 'places': len(places),
            'hung': hung, 'notHungTooShort': too_short, 'notHungBefore': before, 'tressesHungAgainFrom': len(readable), 'skin': SKIN, 'tip01': TIP, 'bunch': BUNCH, 'placesLeftBare': bare, 'hungAsCrown': crown_hung, 'hungAsMass': mass_hung, 'curled': curled, 'longM': three(long_), 'wideAtTopM': three(wide_),
            'inTheFrameOfItsView': box(where), 'judgedAlsoIn': {name: box(rows) for name, rows in also_seen.items()}, 'mossTrianglesBefore': int(len(I))}
    if not hung:
        open(out, 'wb').write(b); said.update({'mossTrianglesNow': int(len(I)), 'bytes': len(b), 'sameBytes': True})
        print('HANG', json.dumps(said)); return
    for name in names:
        i = pr['attributes'][name]; old = data[i]; new = np.concatenate(lists[name], axis=0).reshape(-1, old.shape[1]).astype(old.dtype)
        data[i] = np.ascontiguousarray(new); g['accessors'][i]['count'] = int(len(new))
        if name == 'POSITION': g['accessors'][i]['min'] = [float(x) for x in new.min(axis=0)]; g['accessors'][i]['max'] = [float(x) for x in new.max(axis=0)]
    points = int(len(data[pr['attributes']['POSITION']])); assert points == base
    I2 = np.concatenate([I] + more_tris, axis=0)
    ia = g['accessors'][pr['indices']]; ia['componentType'] = 5123 if points <= 65535 else 5125
    data[pr['indices']] = I2.astype(KIND[ia['componentType']]).reshape(-1, 1); ia['count'] = int(I2.size)
    now = data[pr['attributes']['POSITION']].astype(np.float64); assert now[count:, 1].min() + move[1] >= min([STEP['lowestM']] + [row['lowestM'] for row, _ in cams if 'lowestM' in row]) - 1e-4, 'a hung tress ends lower than lowestM'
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
    said.update({'mossTrianglesNow': int(len(I2)), 'mossPoints': points, 'trianglesOfTheFile': sum(int(g['accessors'][p_['indices']]['count']) // 3 for _, p_ in every), 'bytes': total,
                 'lowestHungM': r3(now[count:, 1].min() + move[1])})
    print('HANG', json.dumps(said))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.abspath(os.path.join(HERE, '..', '..', '..')))
