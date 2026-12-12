# Builds the body of the alligator as one skin over a skeleton and writes it as binary glTF (kit/06-ASSETS.md, Built
# assets: "with skeletons and actions inside for the creatures"; the lead's ruling of Dec 3, 2026, 9:12 AM MT: the spine
# and the tail as one chain, the jaw, four legs, so that no seam shows where it bends; the script is the recipe).
# The rig that sets the bones is code, under src/creatures/alligator/ on the branch agent/creatures.
#   python3 pipeline/blender/alligator/measure.py        (writes sheet.json from the sheet; no bpy)
#   blender -b --python pipeline/blender/alligator/build.py -- --out <folder> [--render <png>] [--view <a name of render.views>]
# Lives only on the bake branch: it imports bpy. What it writes goes onto agent/creatures with this branch and commit named.
# Sizes: world/layout.json (the solid of the alligator). Pieces and their widths: creatures.alligator.build.widths01
# of the config. The outline of the back: sheet.json, measured on the sheet. Everything else: proportions.json.
# The frame of world/layout.json is +y up and the nose toward -z; Blender's is +z up: a point (x, y, z) stands at (x, -z, y).
import bpy, json, math, os, struct, sys
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
UNIT = os.path.basename(HERE)
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def flag(name, default=None):
    return ARGS[ARGS.index('--' + name) + 1] if '--' + name in ARGS else default

CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
LAY = json.load(open(os.path.join(ROOT, CFG['world']['layout']['path']), encoding='utf8'))
PR = json.load(open(os.path.join(HERE, 'proportions.json'), encoding='utf8'))
SHEET = json.load(open(os.path.join(HERE, 'sheet.json'), encoding='utf8'))
CREATURE = [c for c in CFG['creatures'].values() if isinstance(c, dict) and c.get('unit') == UNIT][0]
WIDTHS = CREATURE['build']['widths01']
SOLID = [s for a in LAY['areas'] for s in a.get('solids', []) if s.get('moves') and 'line' in s and UNIT in s['name'].lower()][0]
WIDE, SOLID_TALL, LONG = SOLID['size']
# The body's own height: the back's peak over the ground the animal lies on, measured on the sheet as a share of its
# length. The solid's height is what the walk and the danger read; the body follows the sheet and is not held to it.
TALL = SHEET['peakOverLength01'] * LONG
GROUND = -TALL / 2  # the ground the animal of the sheet lies on, in the body's frame: the spine's line runs at half the body's height
MATERIAL = PR['material']['name']  # kit/02-SUBJECT.md, Materials: named in proportions.json, with where it comes from
B, HD, SC, LG, UVS, JW, FL, FD = PR['body'], PR['head'], PR['scutes'], PR['legs'], PR['uv'], PR['jaw'], PR['afloat'], PR['folds']
N = len(WIDTHS)
TWO_PI = 2 * math.pi
SIDES = (-1, 1)  # the left and the right of the animal
LEGS = len(SIDES) * 2  # a front pair and a hind pair
ROWS = LEGS + 1  # the rows of the UV strip beside the body's skin: one for each leg and one for the lower jaw
HINGE = SHEET['headTo01'] * JW['hingeOfHead01']  # where the lower jaw hangs, as a share of the length
TAIL_FROM = SHEET['trunkTo01']  # where the tail begins: measured on the sheet

SK = PR['skeleton']
JAW = SK['jaw']
# The joints of the spine and the tail, as shares of the length: the nose, the neck a little behind the skull (the skull does
# not bend), the trunk in equal bones to where the sheet's tail begins, the tail in equal bones to its tip. One chain.
JOINTS = [0.0, SHEET['headTo01'] + SK['neckBehind01']]
JOINTS += [JOINTS[1] + (TAIL_FROM - JOINTS[1]) * i / SK['trunkBones'] for i in range(1, SK['trunkBones'] + 1)]
JOINTS += [TAIL_FROM + (1 - TAIL_FROM) * i / SK['tailBones'] for i in range(1, SK['tailBones'] + 1)]
SPINE = [SK['head']] + [f"{SK['trunk']}{i + 1}" for i in range(SK['trunkBones'])] + [f"{SK['tail']}{i + 1}" for i in range(SK['tailBones'])]

def clamp(v, a=0.0, b=1.0): return max(a, min(b, v))
def lerp(a, b, k): return a + (b - a) * k
def spow(v, e): return math.copysign(abs(v) ** e, v)

def sampled(values, at01):
    """A list of even samples read at a share of its length, straight between two samples."""
    f = clamp(at01) * (len(values) - 1)
    i = min(int(f), len(values) - 2)
    return lerp(values[i], values[i + 1], f - i)

def eased(pairs, at01):
    """A row of [share of the length, value] read at a share, eased between its two neighbours."""
    if at01 <= pairs[0][0]: return pairs[0][1]
    for (a, va), (b, vb) in zip(pairs, pairs[1:]):
        if at01 <= b:
            k = (at01 - a) / (b - a)
            return lerp(va, vb, k * k * (3 - 2 * k))
    return pairs[-1][1]

def chance(i, r, salt):
    """A share from 0 to 1 that is the same at every run for the same three numbers: no dice are thrown."""
    h = math.sin(i * SC['mix'][0] + r * SC['mix'][1] + salt * SC['mix'][2]) * SC['mix'][3]
    return h - math.floor(h)

def z_of(s): return -LONG / 2 + s * LONG

def bone_of(s):
    """The bone of the spine in whose span a share of the length lies."""
    return max(k for k in range(len(SPINE)) if JOINTS[k] <= clamp(s) or k == 0)

def spine_weights(s):
    """How the bones of the spine hold a point at a share of the length: one bone alone in the middle of its span, two across
    a joint, eased from the one to the other, so that the skin bends there and shows no seam. The skull is held by the head alone."""
    s = clamp(s); k = bone_of(s)
    def across(j):
        h = SK['blend01'] * min(JOINTS[j] - JOINTS[j - 1], JOINTS[j + 1] - JOINTS[j])
        if j == 1: h = min(h, SK['neckBehind01'])
        t = clamp((s - (JOINTS[j] - h)) / (2 * h))
        return t * t * (3 - 2 * t)
    if k + 1 < len(SPINE) and across(k + 1) > 0: w = across(k + 1); return {SPINE[k]: 1 - w, SPINE[k + 1]: w}
    if k > 0 and across(k) < 1: w = across(k); return {SPINE[k - 1]: 1 - w, SPINE[k]: w}
    return {SPINE[k]: 1.0}

def nose_close(s, round01, small01, blunt):
    """How far a section has closed toward the nose's tip: small01 of itself at the tip, whole from round01 of the length on; blunt shapes the way
    between (2 a circle's arc, more a blunter end that closes later)."""
    k = clamp(s / round01)
    return lerp(small01, 1.0, (1 - (1 - k) ** blunt) ** (1 / blunt))

def nose_round(s):
    """The body closes round at the nose, seen from the side: its height, from a small ring at the tip to the whole section."""
    return nose_close(s, B['noseRound01'], B['noseSmall01'], B.get('noseBlunt', 2.0))

def nose_wide(s):
    """The body closes round at the nose, seen from above: its breadth. The snout's tip is broad and blunt from above and round from the side,
    so the breadth closes by numbers of its own (noseWide) where the data gives them."""
    W = B.get('noseWide')
    return nose_close(s, W['round01'], W['small01'], W['blunt']) if W else nose_round(s)

def nose_stations(first=0.0):
    """More rings where the nose closes, closer toward the tip, so that its round end is a curve and no cut: shares of the length behind `first`."""
    n = B.get('noseRings', 0)
    far = max(B['noseRound01'], B['noseWide']['round01'] if 'noseWide' in B else 0.0)
    return [first + (far - first) * (i / (n + 1)) ** 2 for i in range(1, n + 1)] if far > first else []

def with_nose(stations):
    """A row of stations with the nose's rings laid in, in order, none twice."""
    out = sorted(stations + nose_stations(stations[0]))
    return [s for i, s in enumerate(out) if i == 0 or s - out[i - 1] > 1e-5]

def half_width(s):
    """Half the body's width at a share of its length: the config's widths at the middles of the pieces, the tail running out to its tip,
    and broader by the builder's own share where the sheet's animal is broader than the rig's rough pieces (wider01)."""
    f = s * N - 0.5
    if f <= 0: share = WIDTHS[0]
    elif f >= N - 1: share = lerp(WIDTHS[-1], B['tailTipWidth01'], clamp((f - (N - 1)) / 0.5))
    else: share = lerp(WIDTHS[int(f)], WIDTHS[int(f) + 1], f - int(f))
    return share * WIDE / 2 * eased(B['wider01'], s)

SKIN_TALL = TALL * (1 - B['scuteRoom01'])
def top_share(s):
    """The top edge as a share of the highest. Behind the skull the neck rises evenly (neckEven01): the top runs straight from the back of the skull to the shoulder, with no notch between."""
    if 'neckEven01' in B and B['neckEven01'][0] < s < B['neckEven01'][1]:
        a, b = B['neckEven01']
        return lerp(top_plain(a), top_plain(b), (s - a) / (b - a))
    return top_plain(s)

def top_plain(s):
    """The top edge as a share of the highest: the sheet's as far as the tail, then the builder's own fall to the tip."""
    # taller01: the builder's own share on the sheet's top edge (the head on the sheet is turned toward the eye and stands deeper than its measured edge).
    if s <= TAIL_FROM: return sampled(SHEET['top01'], s) * (eased(B['taller01'], s) if 'taller01' in B else 1.0)
    k = clamp((s - TAIL_FROM) / (1 - TAIL_FROM)) ** B['tailEase']
    return lerp(sampled(SHEET['top01'], TAIL_FROM), B['tailTipTop01'], k)

def under_y(s):
    """The underside: the chin and the throat off the ground, the belly sagging onto it at the middle of the trunk, the tail lying low."""
    return GROUND + eased(B['under01'], s) * TALL

def rounds(s):
    """How square the section is, above its widest line and below: the trunk round, the tail with flat sides."""
    k = clamp((s - TAIL_FROM) / B['tailFlatOver01'])
    # The head's top is flat across, the table of the skull, and eases into the round of the trunk over the neck.
    h = clamp((s - SHEET['headTo01']) / HD['tableEase01'])
    table = HD['tableRound']
    # Before the skull the snout is rounder across than the table (snoutRound), and grows flat as the table eases in (tableFrom01): its tip is no box.
    if 'snoutRound' in HD:
        t = clamp((s - HD['tableFrom01'][0]) / (HD['tableFrom01'][1] - HD['tableFrom01'][0]))
        table = lerp(HD['snoutRound'], table, t * t * (3 - 2 * t))
    return lerp(lerp(table, B['topRound'], h * h * (3 - 2 * h)), B['tailRound'], k), lerp(B['bellyRound'], B['tailRound'], k)

def table_under(s):
    """How far the skin of the skull lies under the sheet's top edge: on the sheet that edge is the eyes on their ridges, and the table of the skull between them lies lower. Eased in before the eyes and out over the neck."""
    ease = lambda t: t * t * (3 - 2 * t)
    a, b = HD['tableFrom01'], HD['tableTo01']
    return HD['tableUnder01'] * TALL * ease(clamp((s - a[0]) / (a[1] - a[0]))) * (1 - ease(clamp((s - b[0]) / (b[1] - b[0]))))

def roof_narrow(s, up01):
    """How much narrower the skull is toward its roof: the head is broadest at the line of the jaws and its sides lean in to a roof that is roofWide01 of that breadth, so that the eyes stand
    at the roof's edges, close together, over cheeks that slope away under them. Eased in before the eyes (roofFrom01) and out over the neck (roofTo01); up01: how far up from the widest line to the top."""
    if 'roofWide01' not in HD: return 1.0
    ease = lambda t: t * t * (3 - 2 * t)
    a, b = HD['roofFrom01'], HD['roofTo01']
    there = ease(clamp((s - a[0]) / (a[1] - a[0]))) * (1 - ease(clamp((s - b[0]) / (b[1] - b[0]))))
    return 1 - (1 - HD['roofWide01']) * there * clamp(up01) ** HD['roofEase']

def section(s):
    """The section of the skin at a share of the length: half width, the underside, the widest line and the top."""
    lo = under_y(s)
    hi = max(lo + B['thinnest01'] * TALL, GROUND + SKIN_TALL * top_share(s) - table_under(s))
    return half_width(s), lo, lo + B['bellyShare01'] * (hi - lo), hi

HIDE = PR['hide']
MASKS_IN_FILE = 'COLOR_0'  # glTF's own name for the first colour of a point: the look reads its masks there
def tone_of(p, tag):
    """The hide's tone at a point: the number the look multiplies onto the sheet's colour (1 the sheet as it is). Near black on the back, paler
    bands on flank and tail, pale under the jaw: read by how high the point lies in the body's own section at its place along the length."""
    # A kind that wears a material of its own (material.own; not with --materials one) has its colour from the look's row of that name:
    # its tone is counted on that colour, not on the hide's sheet (hide.byKindOwn).
    if flag('materials') != 'one' and tag != 'note' and tag in HIDE.get('byKindOwn', {}): return HIDE['byKindOwn'][tag]
    if tag in HIDE['byKind']: return HIDE['byKind'][tag]
    ease = lambda t: t * t * (3 - 2 * t)
    s = clamp((p[2] + LONG / 2) / LONG)
    _, lo, _, hi = section(s)
    up = clamp((p[1] - lo) / (hi - lo))
    # On the tail the pale bands climb its flat sides nearly to the crest (hide.tail): the dark of the back narrows to the crest's foot there.
    TL = HIDE.get('tail')
    t = ease(clamp((s - TAIL_FROM) / TL['over01'])) if TL else 0.0
    dark_from, dark_to = (lerp(HIDE[k], TL[k], t) if TL else HIDE[k] for k in ('darkFrom01', 'darkTo01'))
    pale_to = lerp(HIDE['paleTo01'], TL['paleTo01'], t) if TL else HIDE['paleTo01']
    # On the head the dark keeps to the skull's top and the snout's top (hide.head): the sides of both jaws are pale down from there.
    HD = HIDE.get('head')
    h = 1 - ease(clamp((s - HD['to01']) / HD['over01'])) if HD else 0.0
    if HD:
        dark_from, dark_to, pale_to = (lerp(v, HD[k], h) for v, k in ((dark_from, 'darkFrom01'), (dark_to, 'darkTo01'), (pale_to, 'paleTo01')))
    dark = lerp(1.0, HIDE['darkest01'], ease(clamp((up - dark_from) / (dark_to - dark_from))))
    pale = 1 - ease(clamp((up - HIDE['paleFrom01']) / (pale_to - HIDE['paleFrom01'])))
    band = 1.0 if s <= HIDE['bandsFrom01'] else lerp(HIDE['bandLow01'], 1.0, 0.5 + 0.5 * math.cos(TWO_PI * HIDE['bands'] * (s - HIDE['bandsFrom01']) / (1 - HIDE['bandsFrom01'])))
    # The bands grow from none to whole over bandsEase01 of the length: the first of them is no hard step behind the head.
    if 'bandsEase01' in HIDE: band = lerp(1.0, band, ease(clamp((s - HIDE['bandsFrom01']) / HIDE['bandsEase01'])))
    lift = lerp(HIDE['paleLift01'], TL.get('paleLift01', HIDE['paleLift01']), t) if TL else HIDE['paleLift01']
    if HD: lift = lerp(lift, HD.get('paleLift01', lift), h)
    tone = dark * (1 + lift * pale * band)
    # The back is not one dark grey (hide.back): slow patches, the same at every run, lift and lower the tone, most where the hide is darkest.
    BK = HIDE.get('back')
    if BK:
        field = sum(math.sin(TWO_PI * BK['scale'] * (a * p[2] + b_ * p[0] + c * p[1]) + shift + BK['shift']) for a, b_, c, shift in HIDE['waves']) / len(HIDE['waves'])
        tone *= 1 + BK['mottle01'] * field * clamp((1 - dark) / (1 - HIDE['darkest01']))
    return lerp(tone, HIDE['lip']['tone'], lip_of(p, s)) if 'lip' in HIDE else tone

def lip_of(p, s):
    """How far a point of the head lies in the pale band along the lips (hide.lip): 1 on the line of the mouth, eased to 0 at halfTall01 of the
    head's height over and under it; none behind the hinge."""
    LP = HIDE['lip']
    if s >= HINGE: return 0.0
    line, lo_r, hi_r = mouth(s)
    k = 1 - clamp(abs(p[1] - line) / max(hi_r - lo_r, 1e-9) / LP['halfTall01'])
    return k * k * (3 - 2 * k) * (1 - clamp((s / HINGE - LP['fadeFrom01']) / (1 - LP['fadeFrom01'])))

def tint_of(p, tag):
    """How far the hide's colour goes toward the look's second tint at a point (hide.tint; 0 the hide's own colour, 1 the tint: the grey goes tan):
    most on the belly and under the jaw, eased out up the flank. None on a leg, a tooth or an eye."""
    T = HIDE.get('tint')
    if not T or tag in T['noneOn']: return 0.0
    s = clamp((p[2] + LONG / 2) / LONG)
    _, lo, _, hi = section(s)
    k = clamp(((p[1] - lo) / (hi - lo) - T['from01']) / (T['to01'] - T['from01']))
    tint = T['most01'] * (1 - k * k * (3 - 2 * k))
    # The band along the lips is tan as the belly is (hide.lip).
    return max(tint, HIDE['lip']['tint01'] * lip_of(p, s)) if 'lip' in HIDE else tint

def fleck_of(p, tag):
    """How much moss lies on a point, for the red of the look's masks (0 none, the hide as it is; up to 1 in a fleck): small green flecks strewn over
    the back, the head's top and the upper flank, in drifts, the same at every run. None on a tooth or an eye."""
    F = HIDE.get('flecks')
    if not F or tag in F['noneOn']: return 0.0
    s = clamp((p[2] + LONG / 2) / LONG)
    _, lo, _, hi = section(s)
    if clamp((p[1] - lo) / (hi - lo)) < F['from01']: return 0.0
    drift = 0.5 + 0.5 * sum(math.sin(TWO_PI * (a * p[2] + b_ * p[0] + c * p[1]) + shift + F['driftShift']) for a, b_, c, shift in HIDE['waves']) / len(HIDE['waves'])
    h = math.sin(p[0] * F['mix'][0] + p[1] * F['mix'][1] + p[2] * F['mix'][2]) * F['mix'][3]
    h -= math.floor(h)
    share = F['share01'] * 2 * drift
    return 0.0 if h >= share else lerp(F['least01'], F.get('most01', 1.0), h / share)

def wet_of(p, ridge=False):
    """How wet the hide is at a point, for the green of the look's masks: patches, the same at every run.
    On the top of the animal (hide.wetTop: over from01 of the section's height at the point's place along the length) the patches reach most01 only,
    and ridge01 on the ridge of a plate: the top dries first, and the ridges of its plates stay the wettest of it."""
    field = sum(math.sin(TWO_PI * (a * p[2] + b_ * p[0] + c * p[1]) + shift) for a, b_, c, shift in HIDE['waves']) / len(HIDE['waves'])
    k = clamp((0.5 + 0.5 * field - HIDE['wetFrom01']) / (HIDE['wetTo01'] - HIDE['wetFrom01']))
    most = HIDE['wetMost01']
    WT = HIDE.get('wetTop')
    if WT:
        _, lo, _, hi = section(clamp((p[2] + LONG / 2) / LONG))
        if (p[1] - lo) / (hi - lo) > WT['from01']: most = WT['ridge01'] if ridge else WT['most01']
    return most * k * k * (3 - 2 * k)

def mouth(s):
    """The line of the mouth at a share of the length: its height, and the underside and the top of the head there."""
    w, lo, mid, hi = section(s)
    r = nose_round(s)
    lo_r, hi_r = mid - (mid - lo) * r, mid + (hi - mid) * r
    # The line of the mouth rises from the nose to the back of the skull.
    k = clamp(s / HINGE)
    share = lerp(JW['mouth01'], JW['mouthBack01'], k ** JW['mouthEase'])
    # The line is no straight cut: it waves between the nose and the hinge (mouthWave), and is the plain line at both ends.
    if 'mouthWave' in JW:
        W = JW['mouthWave']
        share += W['tall01'] * math.sin(TWO_PI * (W['waves'] * k + W['shift'])) * (4 * k * (1 - k)) ** W['ease']
    return lo_r + share * (hi_r - lo_r), lo_r, hi_r

def jaw_s(s):
    """Where the lower jaw's own tip closes: the lower jaw ends tipBack01 of the length behind the snout's tip, under the upper jaw's overhang,
    and closes there as the snout does at its own tip. Gives the share of the length at which the snout has the jaw's closing."""
    back = JW.get('tipBack01', 0.0)
    return s if s >= HINGE or back <= 0 else max(0.0, (s - back) * HINGE / (HINGE - back))

def jowl(s):
    """How far the jowl stands at a share of the length, 0 to 1: the heavy muscle of the jaw behind the corner of the mouth, which hangs under the line of the jaws
    from before the hinge to the neck behind it."""
    if 'jowl' not in JW: return 0.0
    a, b = JW['jowl']['from01'] * HINGE, JW['jowl']['to01'] * HINGE
    return math.sin(math.pi * (s - a) / (b - a)) ** JW['jowl']['ease'] if a < s < b else 0.0

def fold(s, theta):
    """How far the skin stands out in a fold, as a share of its distance from the body's line: rolls of skin round the neck behind the skull, and down the flank between the legs.
    Under the plates of the back there is none: a fold fades out from the widest line of the body to its top."""
    cs = -math.cos(theta)
    out = 0.0
    for row in FD['rows']:
        a, b = row['from01'], row['to01']
        if not a < s < b: continue
        # A row may fade out above the widest line by a share of its own (the rings of the tail climb its flat sides to the crest's foot).
        low = 1.0 if cs <= 0 else clamp(1 - cs / row.get('fadeUp01', FD['fadeUp01']))
        k = (s - a) / (b - a)
        window = math.sin(math.pi * k) ** row['ease']
        # lean: the folds do not run straight round the body but lean back as they climb, by this many folds from the belly's middle to the top.
        # uneven01: the folds of a row are not one fold told over: each stands at its own distance from the next and is of its own depth,
        # by this share (the waves of proportions.json, folds.unevenWaves: how many times along the row the spacing and the depth swing).
        un = row.get('uneven01', 0.0)
        ku = k + un * math.sin(TWO_PI * FD['unevenWaves'][0] * k + 1.0) / max(row['count'], 1.0)
        deep = 1 + un * math.sin(TWO_PI * FD['unevenWaves'][1] * k + 2.0)
        ridge = deep * (0.5 - 0.5 * math.cos(TWO_PI * (row['count'] * ku + row.get('lean', 0.0) * abs(math.sin(theta / 2))))) ** row['sharp']
        # cutIn: the fold is a crease cut into the skin, not a roll standing out of it: the body's breadth does not grow by it.
        # hang: the fold is loose skin that hangs low on the flank: it is nothing at the body's widest line and at the belly's middle and fullest
        # between the two, so that the body's breadth does not grow by it; the number shapes how narrow that band is.
        if 'hang' in row:
            u = clamp(-cs)
            where = (4 * u * (1 - u)) ** row['hang']
        else:
            where = low if row['lowOnly'] else low * abs(math.sin(theta)) ** row['flank']
        out += (-1 if row.get('cutIn') else 1) * row['deep01'] * window * ridge * where
    return out

def skin(s, theta, shrink=1.0, part='upper'):
    """A point of the skin: at a share of the length, and round the spine from the belly's middle (0) over the right side to the top (pi) and on."""
    p = whole_skin(s, theta, shrink, part)
    # Toward the hinge the skull's floor draws in to the head's own outline at the height of the mouth (lipFadeFrom01): the lip's overhang over the lower jaw
    # is gone at the corner of the mouth, so the wall behind the jaw's end stands inside the outline and no fin of it shows beside the jaw.
    # The point's height is held in 32 bits: it is compared with the mouth's line a micrometre loose, never tighter than those bits can tell (at 1e-9 the lip
    # was drawn in on some rings and left at its full overhang on others, which stood as a fin before the hinge: the dark line back from the mouth's corner).
    if part == 'upper' and 'lipFadeFrom01' in JW and JW['lipFadeFrom01'] * HINGE < s < HINGE and p.y <= mouth(s)[0] + 1e-6 and abs(p.x) > 0:
        e = clamp((s / HINGE - JW['lipFadeFrom01']) / (1 - JW['lipFadeFrom01'])); e = e * e * (3 - 2 * e)
        a, b = math.pi / 2, math.pi
        for _ in range(24):
            m = (a + b) / 2
            if whole_skin(s, m, shrink, part, False).y < mouth(s)[0]: a = m
            else: b = m
        most = abs(whole_skin(s, (a + b) / 2, shrink, part, False).x)
        if abs(p.x) > most: p.x = math.copysign(lerp(abs(p.x), most, e), p.x)
    return p

def whole_skin(s, theta, shrink=1.0, part='upper', cut=True):
    """The skin's point before the skull's floor is drawn in (skin); cut False: the head not yet cut along the line of the mouth."""
    w, lo, mid, hi = section(s)
    sc = jaw_s(s) if part == 'jaw' else s
    r, rw = nose_round(sc) * shrink, nose_wide(sc) * shrink
    sn, cs = math.sin(theta), -math.cos(theta)
    top_round, belly_round = rounds(s)
    x = w * spow(sn, 2 / (top_round if cs > 0 else belly_round))
    y = mid + (hi - mid) * abs(cs) ** (2 / top_round) if cs > 0 else mid - (mid - lo) * abs(cs) ** (2 / belly_round)
    # The jowl: under the widest line the section hangs deeper and stands out a little between that line and the belly's middle; at the widest line itself the breadth does not grow.
    jw = jowl(s) if cs <= 0 else 0.0
    if jw > 0:
        y = mid - (mid - lo) * (1 + JW['jowl']['deep01'] * jw) * abs(cs) ** (2 / belly_round)
        x *= 1 + JW['jowl']['out01'] * jw * 4 * abs(cs) * (1 - abs(cs))
    if cs > 0 and part == 'upper' and hi > mid: x *= roof_narrow(s, (y - mid) / (hi - mid))
    f = 1 + fold(s, theta)
    p = Vector((x * rw * f, mid + (y - mid) * r * (f if cs <= 0 else 1), z_of(s)))
    # Before the hinge the head is cut along the line of the mouth: the skull above it, the lower jaw, a piece of its own, below.
    if s < HINGE and cut:
        if part == 'upper': p.y = max(p.y, mouth(s)[0])
        # The jaw is narrower than the skull over it at the nose and as broad as the neck at its hinge (narrowEase): no step stands where the jaw ends.
        if part == 'jaw': p.x *= lerp(JW['narrow01'], 1.0, clamp(s / HINGE) ** JW['narrowEase']) if 'narrowEase' in JW else JW['narrow01']; p.y = min(p.y, mouth(s)[0] - JW['gap01'] * TALL)
    elif part == 'jaw' and 'wallBefore01' in JW:
        # At the hinge and inside the throat behind it the jaw is still only what lies under the line of the mouth: its last rings do not climb over the back of the skull.
        p.y = min(p.y, mouth(HINGE)[0] - JW['gap01'] * TALL)
    return p

def top_at(s, across01):
    """A point on the top of the skin, by how far across it lies: -1 the left side's widest line, 0 the middle of the back, 1 the right's."""
    return skin(s, math.pi - across01 * math.pi / 2)

class Shell:
    """The faces of the one skin, gathered in the layout's frame, each face turned away from a point inside; each point with the bones that hold it."""
    def __init__(self, tag='skin'): self.v, self.uv, self.f, self.t, self.w, self.tag, self.bind, self.m, self.mat, self.l, self.lift, self.r, self.ridge = [], [], [], [], [], tag, None, [], None, [], 0.0, [], False
    def point(self, p, uv):
        # Each point keeps the name of what it is a point of (the skin, an eye bump, a nostril, a scute, a tooth, the jaw, a leg): the proof of what shows over the water reads it.
        # lift: the share by which the point's tone stands over its place's (a plate's own tone, a keel's worn ridge): 0 where nothing is said.
        # ridge: whether the point is one of a plate's ridge (hide.wetTop reads it).
        self.v.append(Vector(p)); self.uv.append(uv); self.t.append(self.tag); self.w.append(self.bind); self.l.append(self.lift); self.r.append(self.ridge); return len(self.v) - 1
    def face(self, idx, inside):
        a, b, c = (self.v[i] for i in idx[:3])
        n = (b - a).cross(c - a)
        middle = sum((self.v[i] for i in idx), Vector()) / len(idx)
        self.f.append(list(idx) if n.dot(middle - Vector(inside)) >= 0 else list(idx)[::-1])
        self.m.append(self.mat)  # the material of the face: None is the hide, else a kind that has a material of its own
    def tris(self): return sum(len(f) - 2 for f in self.f)

ARCS = []
def round_m(s, around01):
    """How far round the body a place lies, in metres along the skin from the belly's middle, at a share of the length: read off the rings the skin is built of."""
    if not ARCS:
        A, n = B['around'], B['rings']
        for i in range(n + 1):
            ring = [skin(i / n, TWO_PI * j / A) for j in range(A + 1)]
            run = [0.0]
            for a, b in zip(ring, ring[1:]): run.append(run[-1] + (b - a).length)
            ARCS.append(run)
    f = clamp(s) * (len(ARCS) - 1)
    i = min(int(f), len(ARCS) - 2)
    return lerp(sampled(ARCS[i], around01), sampled(ARCS[i + 1], around01), f - i)

def fine(s):
    """How many times finer than on the trunk the sheet lies at this place along the body (`uv.fine`): `most` on the head, up to `to01` of the length, eased down to 1 over `over01` of the length behind it. The head of the sheet (T-F) has small scales where the back has large plates."""
    F = UVS.get('fine')
    if not F: return 1.0
    t = clamp((s - F['to01']) / F['over01'])
    return F['most'] + (1 - F['most']) * t * t * (3 - 2 * t)

ALONG_STEPS = 2000
ALONG = []
def along_tiles(s):
    """u at a place along the body, in tiles from the nose: the length up to it, each stretch counted as many times as the sheet is finer there, so that a scale stays as long as it is wide where the sheet grows finer."""
    if not ALONG:
        run = [0.0]
        for i in range(ALONG_STEPS): run.append(run[-1] + fine((i + 0.5) / ALONG_STEPS) / ALONG_STEPS)
        ALONG.extend(run)
    if s <= 0: return s * fine(0) * LONG / UVS['tileM'][0]
    if s >= 1: return (ALONG[-1] + (s - 1) * fine(1)) * LONG / UVS['tileM'][0]
    f = s * ALONG_STEPS
    i = min(int(f), ALONG_STEPS - 1)
    return lerp(ALONG[i], ALONG[i + 1], f - i) * LONG / UVS['tileM'][0]

def uv_body(around01, s):
    """The skin's place on its sheets, counted in tiles (the look lays a sheet that repeats, found by the material's name): u runs along the animal from the nose; v runs round it by the metre, from the middle of the back down each side alike to the belly's middle, so that a scale is as wide as it is long on the head and the tail as on the trunk, and the two sides meet on the belly with no seam."""
    return (along_tiles(s), fine(s) * abs(round_m(s, around01) - round_m(s, 1 / 2)) / UVS['tileM'][1])

def uv_strip(around01, row, v01):
    """The same for a leg: u along it, v round it, each on a stretch of the sheet of its own."""
    return (row * UVS['stripStep'] + v01 * UVS['stripAlongTiles'], around01 * UVS['stripAroundTiles'])

def uv_metres(row, along_m, around01, girth_m):
    """The same for a small part, by its own size: as many tiles along it and round it as its length and its girth hold."""
    return (row * UVS['stripStep'] + along_m / UVS['tileM'][0], around01 * girth_m / UVS['tileM'][1])

def body_uv(s, theta):
    """For what stands on the skin (a bump, a scute, a tooth): its place round the body, counted on from the middle of the back to both sides, so that no face of it lies over the line where the skin's sheet turns."""
    return (along_tiles(s), fine(s) * (round_m(s, (theta % TWO_PI) / TWO_PI) - round_m(s, 1 / 2)) / UVS['tileM'][1])

TENTHS = 10
def drawn_out(sh):
    """How far the sheet is drawn out on each face: the longer side of a tile's square as it lies on the face over the shorter. By kind of point: the share of the area that is drawn out more than the proportions allow."""
    over = UVS['drawnOutOver']
    by, along = {}, {}
    for f in sh.f:
        for k in range(1, len(f) - 1):
            a, b, c = f[0], f[k], f[k + 1]
            e1, e2 = sh.v[b] - sh.v[a], sh.v[c] - sh.v[a]
            area = e1.cross(e2).length / 2
            if area <= 0: continue
            d1 = [(sh.uv[b][i] - sh.uv[a][i]) * UVS['tileM'][i] for i in range(2)]
            d2 = [(sh.uv[c][i] - sh.uv[a][i]) * UVS['tileM'][i] for i in range(2)]
            det = d1[0] * d2[1] - d1[1] * d2[0]
            rows = [by.setdefault(sh.t[a], [0.0, 0.0])]
            if sh.t[a] == 'skin': rows.append(along.setdefault(min(TENTHS - 1, int((sh.v[a].z + LONG / 2) / LONG * TENTHS)), [0.0, 0.0]))
            for row in rows: row[0] += area
            if abs(det) < 1e-12:
                for row in rows: row[1] += area
                continue
            # The face's two sides as the sheet's two ways lie on it: [e1 e2] = J [d1 d2].
            ju = (e1 * d2[1] - e2 * d1[1]) / det
            jv = (e2 * d1[0] - e1 * d2[0]) / det
            g11, g22, g12 = ju.dot(ju), jv.dot(jv), ju.dot(jv)
            half, root = (g11 + g22) / 2, math.sqrt(max(0.0, ((g11 - g22) / 2) ** 2 + g12 * g12))
            if half - root <= 0 or math.sqrt((half + root) / (half - root)) > over:
                for row in rows: row[1] += area
    return {tag: (round(area, 4), round(out / area, 4)) for tag, (area, out) in sorted(by.items())}, [round(along[i][1] / along[i][0], 3) if i in along else 0.0 for i in range(TENTHS)]

def body_skin(sh):
    """The skin of the body: one run of rings from the nose to the tip of the tail, closed at both, each ring held by the bones of the spine at its place."""
    A = B['around']
    sh.tag = 'skin'
    stations = with_nose([i / B['rings'] for i in range(B['rings'] + 1)])
    # Before the hinge the skin under the line of the mouth is the skull's floor; from the hinge on it is the whole throat. Between the two stands a wall.
    # It stands upright at the hinge itself, behind the lower jaw's end (a ring just before the hinge and one on it), and no longer leans across a ring's
    # width of the neck, where it showed from the side as a dark flap behind the corner of the mouth.
    if 'wallBefore01' in JW:
        stations = sorted([s for s in stations if not HINGE - 2 * JW['wallBefore01'] < s <= HINGE] + [HINGE - JW['wallBefore01'], HINGE])
    def ring_at(s):
        sh.bind = spine_weights(s)
        # The seam of the skin lies on the belly's middle: its points stand twice, once at each end of u.
        return [sh.point(skin(s, TWO_PI * j / A), uv_body(j / A, s)) for j in range(A + 1)]
    rings = [ring_at(s) for s in stations]
    for a, (ra, rb) in enumerate(zip(rings, rings[1:])):
        s = (stations[a] + stations[a + 1]) / 2
        inside = Vector((0, section(s)[2], z_of(s)))
        # The wall at the hinge has points of its own: the skin before it and behind it is not shaded as if it turned into the wall.
        if 'wallBefore01' in JW and abs(stations[a + 1] - HINGE) < 1e-9: ra, rb = ring_at(stations[a]), ring_at(stations[a + 1])
        for j in range(A): sh.face([ra[j], ra[j + 1], rb[j + 1], rb[j]], inside)
    for ring, s, away in ((rings[0], stations[0], 1), (rings[-1], stations[-1], -1)):
        sh.bind = spine_weights(s)
        centre = Vector((0, section(s)[2], z_of(s)))
        c = sh.point(centre, uv_body(1 / 2, s))
        for j in range(A): sh.face([ring[j], ring[j + 1], c], centre + Vector((0, 0, away * LONG / B['rings'])))

def bump(sh, s, across01, long_m, wide_m, tall_m, tag):
    """A round bump that stands on the top of the skin: an eye, the ridge it sits on, or a nostril."""
    sh.tag = tag
    sh.bind = spine_weights(s)  # a bump is held whole as the skin under its middle is: it does not shear
    base = top_at(s, across01)
    sink = Vector((0, -tall_m * HD['bumpSink01'], 0))
    R, A = HD['bumpRings'], HD['bumpAround']
    inside = base + sink
    rings = []
    for i in range(R):
        up = i / R * math.pi / 2
        ring = []
        for j in range(A):
            a = TWO_PI * j / A
            p = base + sink + Vector((math.cos(a) * wide_m / 2 * math.cos(up), tall_m * HD['bumpRise01'] * math.sin(up), math.sin(a) * long_m / 2 * math.cos(up)))
            ring.append(sh.point(p, body_uv(clamp(s + (p.z - base.z) / LONG), math.pi - across01 * math.pi / 2 - (p.x - base.x) / max(half_width(s), 1e-6) * math.pi / 2)))
        rings.append(ring)
    tip = sh.point(base + sink + Vector((0, tall_m * HD['bumpRise01'], 0)), body_uv(s, math.pi - across01 * math.pi / 2))
    for ra, rb in zip(rings, rings[1:]):
        for j in range(A): sh.face([ra[j], ra[(j + 1) % A], rb[(j + 1) % A], rb[j]], inside)
    for j in range(A): sh.face([rings[-1][j], rings[-1][(j + 1) % A], tip], inside)

def ridge(sh, s, across01, long_m, wide_m, tall_m, tag):
    """A low ridge that lies on the skin and follows it: the bony brow over an eye, the mound of a nostril. Its rim stands on the skin all round, so it nowhere hangs over it."""
    sh.tag = tag
    sh.bind = spine_weights(s)  # held whole as the skin under its middle is: it does not shear
    w = max(half_width(s), 1e-6)
    R, A = HD['bumpRings'], HD['bumpAround']
    def at(dx, dz, up):
        s_at = clamp(s + dz / LONG)
        across = across01 + dx / w
        base = top_at(s_at, across)
        return sh.point(base + Vector((0, tall_m * (HD['bumpRise01'] * math.sin(up) - HD['bumpSink01'] * math.cos(up)), 0)), body_uv(s_at, math.pi - across * math.pi / 2))
    inside = top_at(s, across01) - Vector((0, tall_m * HD['bumpSink01'], 0))
    rings = [[at(math.cos(TWO_PI * j / A) * wide_m / 2 * math.cos(i / R * math.pi / 2), math.sin(TWO_PI * j / A) * long_m / 2 * math.cos(i / R * math.pi / 2), i / R * math.pi / 2) for j in range(A)] for i in range(R)]
    tip = at(0, 0, math.pi / 2)
    for ra, rb in zip(rings, rings[1:]):
        for j in range(A): sh.face([ra[j], ra[(j + 1) % A], rb[(j + 1) % A], rb[j]], inside)
    for j in range(A): sh.face([rings[-1][j], rings[-1][(j + 1) % A], tip], inside)

def orb(sh, middle, half, tag, bind, uv, finer=1.0):
    """A closed lump round a middle, with its own half sizes: the ball of an eye, a lid."""
    sh.tag, sh.bind = tag, bind
    R, A = HD['bumpRings'], HD['bumpAround']
    # Its UVs are laid out from its top, by how far each point lies from there over the lump: true to size on its top, which is what shows.
    far = sum(half) / len(half)
    at = lambda a, j: (uv[0] + finer * a * far * math.sin(TWO_PI * j / A) / UVS['tileM'][0], uv[1] + finer * a * far * math.cos(TWO_PI * j / A) / UVS['tileM'][1])
    top = sh.point(middle + Vector((0, half[1], 0)), uv)
    rows = []
    for i in range(1, R):
        a = math.pi * i / R
        rows.append([sh.point(middle + Vector((half[0] * math.sin(a) * math.cos(TWO_PI * j / A), half[1] * math.cos(a), half[2] * math.sin(a) * math.sin(TWO_PI * j / A))), at(a, j)) for j in range(A)])
    bottom = sh.point(middle - Vector((0, half[1], 0)), (uv[0], uv[1] + finer * math.pi * far / UVS['tileM'][1]))
    for j in range(A):
        sh.face([top, rows[0][j], rows[0][(j + 1) % A]], middle)
        sh.face([bottom, rows[-1][j], rows[-1][(j + 1) % A]], middle)
    for ra, rb in zip(rows, rows[1:]):
        for j in range(A): sh.face([ra[j], ra[(j + 1) % A], rb[(j + 1) % A], rb[j]], middle)

def eye(sh, s, side):
    """An eye as the sheet has it: a bony brow that runs along the skull, and on its outer flank, under its top, the ball of the eye inside its lids, looking out to the side through an opening the shape of an almond."""
    w = half_width(s)
    brow_tall = HD['browTall01'] * TALL
    ridge(sh, s + HD['browAhead01'], side * HD['eyeOut01'], HD['browLong01'] * LONG, HD['browWide01'] * w * 2, brow_tall, 'eye')
    base = top_at(s, side * (HD['eyeOut01'] + HD['browWide01'] * HD['eyeSide01']))
    bind, uv = spine_weights(s), body_uv(s, math.pi - side * HD['eyeOut01'] * math.pi / 2)
    r = HD['eyeBall01'] * TALL
    middle = base + Vector((0, brow_tall * HD['eyeUp01'], 0))
    half = (r, r, r * HD['eyeLong'])
    # The axis the eye looks along: out to the side, turned eyeLookUpDeg up from there and eyeLookAheadDeg toward the nose (the nose points to -z). With both 0 it looks straight out, as the first eye did.
    look_up, look_ahead = math.radians(HD.get('eyeLookUpDeg', 0.0)), math.radians(HD.get('eyeLookAheadDeg', 0.0))
    straight = look_up == 0 and look_ahead == 0
    out = Vector((side, 0, 0)) if straight else Vector((side * math.cos(look_up) * math.cos(look_ahead), math.sin(look_up), -math.cos(look_up) * math.sin(look_ahead)))
    ahead = Vector((0, 0, 1)) if straight else (Vector((0, 0, 1)) - out * out.z).normalized()
    upward = Vector((0, 1, 0)) if straight else ahead.cross(out).normalized() * side
    def at(theta, psi, k):
        """A point round the eye's middle: theta from the axis that looks out to the side, psi round that axis (0 up, a quarter turn the corner ahead), k times the ball's own size."""
        d = math.cos(theta) * out + math.sin(theta) * (math.cos(psi) * upward + math.sin(psi) * ahead)
        return middle + Vector((half[0] * d.x, half[1] * d.y, half[2] * d.z)) * k
    sh.bind = bind
    # The ball: one flat place of the sheet on all of it (no scales on an eye), paler than the lids by its tone, with an upright slit of a pupil on the axis that looks out.
    sh.mat = 'eye'  # the ball alone: the brow and the lids are hide
    A, R = HD['ballAround'], HD['ballRings']
    def ball_uv(theta, psi):
        """With a material of its own the ball's UVs spread over it by its own size, round the axis that looks out (a part whose UVs lie on one point takes no surface); with --materials one they stay on one place of the hide's sheet, as the file was handed in."""
        if flag('materials') == 'one': return uv
        reach = theta * sum(half) / len(half)
        return (uv[0] + reach * math.sin(psi) / UVS['tileM'][0], uv[1] + reach * math.cos(psi) / UVS['tileM'][1])
    def ball_point(theta, psi):
        across, tall = abs(math.sin(theta) * math.sin(psi)), abs(math.sin(theta) * math.cos(psi))
        sh.tag = 'pupil' if theta < math.pi / 2 and across <= HD['pupilWide01'] and tall <= HD['pupilTall01'] else 'ball'
        return sh.point(at(theta, psi, 1), ball_uv(theta, psi))
    front = ball_point(0, 0)
    rows = [[ball_point(math.pi * i / R, TWO_PI * j / A) for j in range(A)] for i in range(1, R)]
    back = ball_point(math.pi, 0)
    for j in range(A):
        sh.face([front, rows[0][j], rows[0][(j + 1) % A]], middle)
        sh.face([back, rows[-1][j], rows[-1][(j + 1) % A]], middle)
    for ra, rb in zip(rows, rows[1:]):
        for j in range(A): sh.face([ra[j], ra[(j + 1) % A], rb[(j + 1) % A], rb[j]], middle)
    sh.mat = None
    # The lids: one shell round the ball, a little larger than it, open on its outer side in the shape of an almond, taller over the eye's middle than under it and closing to a corner ahead and behind. The opening's edge turns in to the ball, so the lids have a thickness.
    A, R, k, k_in, f = HD['lidAround'], HD['lidRings'], HD['lidWide'], HD['lidEdgeIn'], fine(s)
    far = sum(half) / len(half) * k
    def open_to(psi):
        c, q, n = math.cos(psi), math.sin(psi), HD['lidPoint']
        tall = math.radians(HD['lidOpenUpDeg'] if c >= 0 else HD['lidOpenDownDeg'])
        return ((abs(c) / tall) ** n + (abs(q) / math.radians(HD['lidCornerDeg'])) ** n) ** (-1 / n)
    def lid_point(theta, psi, size, tag):
        sh.tag = tag
        return sh.point(at(theta, psi, size), (uv[0] + f * theta * far * math.sin(psi) / UVS['tileM'][0], uv[1] + f * theta * far * math.cos(psi) / UVS['tileM'][1]))
    edge = [lid_point(open_to(TWO_PI * j / A), TWO_PI * j / A, k_in, 'lid') for j in range(A)]
    rows = [[lid_point(lerp(open_to(TWO_PI * j / A), math.pi, i / R), TWO_PI * j / A, k, 'lid' if i == 0 else 'eye') for j in range(A)] for i in range(R)]
    back = lid_point(math.pi, 0, k, 'eye')
    for j in range(A):
        psi = TWO_PI * (j + 0.5) / A
        sh.face([edge[j], edge[(j + 1) % A], rows[0][(j + 1) % A], rows[0][j]], at(open_to(psi) + HD['lidEdgeTurn'], psi, (k + k_in) / 2))
        sh.face([back, rows[-1][j], rows[-1][(j + 1) % A]], middle)
    for ra, rb in zip(rows, rows[1:]):
        for j in range(A): sh.face([ra[j], ra[(j + 1) % A], rb[(j + 1) % A], rb[j]], middle)

LIFT = None  # while the plates of a brow are made: how far over the skin the brow's own top stands at a place (top_plus)

def top_plus(s, across01):
    """A point on the top of what a plate stands on: the skin, or, while LIFT is set, the brow that lies on it."""
    p = top_at(s, across01)
    return p if LIFT is None else p + Vector((0, LIFT(s, across01), 0))

def scute(sh, s, across01, long01, wide01, tall_m, front_tall01=None, pad_up01=None, outward=False):
    """One keeled scute: its base on the skin, its ridge along the body. front_tall01: how high the ridge's front end stands, of its rear end; left out, it is the crest's.
    outward: the scute stands out of the skin where it lies (a knob of the flank), not straight up as a plate of the back does."""
    knob = front_tall01 is not None  # a plate of the back; the crest of the tail keeps its leaning ridge
    if front_tall01 is None: front_tall01 = SC.get('crestFrontTall01', SC['ridgeFrontTall01'])
    if pad_up01 is None: pad_up01 = SC['padUp01']
    sh.tag = 'scute'
    sh.bind = spine_weights(s)  # a plate is held whole as the skin under its middle is
    s0, s1 = clamp(s - long01 / 2), clamp(s + long01 / 2)
    corners = [top_plus(s0, across01 - wide01 / 2), top_plus(s0, across01 + wide01 / 2), top_plus(s1, across01 + wide01 / 2), top_plus(s1, across01 - wide01 / 2)]
    middle = sum(corners, Vector()) / 4
    up = Vector((0, 1, 0))
    if outward:
        _, lo, _, hi = section(s)
        up = (corners[1] - corners[0]).cross(corners[3] - corners[0]).normalized()
        if up.dot(middle - Vector((0, (lo + hi) / 2, middle.z))) < 0: up = -up
    sink = up * (-tall_m * SC['sink01'])
    theta = lambda a: math.pi - a * math.pi / 2
    uvs = [body_uv(s0, theta(across01 - wide01 / 2)), body_uv(s0, theta(across01 + wide01 / 2)), body_uv(s1, theta(across01 + wide01 / 2)), body_uv(s1, theta(across01 - wide01 / 2))]
    # A plate has a tone of its own, and its ridge is worn paler than its foot (hide.back): the rows read as plates, not as one dark sheet.
    BK = HIDE.get('back')
    own = BK['plate01'] * (2 * chance(round(s * 1000), round(across01 * 100), 9) - 1) if BK else 0.0
    keel = BK['keelLift01'] if BK else 0.0
    sh.lift = own
    base = [sh.point(c + sink, uv) for c, uv in zip(corners, uvs)]
    sh.lift = own + keel
    # The ridge leans back: low at the front, highest near the rear end, as a scute stands.
    # A blade of the tail's crest has places of its own for the two ends of its ridge (crestFrontAt01, crestBackAt01): its top end may stand past its foot's rear end, so that it leans.
    front_at, back_at = (SC['ridgeFrontAt01'], SC['ridgeBackAt01']) if knob else (SC.get('crestFrontAt01', SC['ridgeFrontAt01']), SC.get('crestBackAt01', SC['ridgeBackAt01']))
    sh.ridge = True
    front = sh.point(lerp(top_plus(s0, across01), top_plus(s1, across01), front_at) + up * (tall_m * front_tall01), body_uv(lerp(s0, s1, front_at), theta(across01)))
    back = sh.point(lerp(top_plus(s0, across01), top_plus(s1, across01), back_at) + up * (tall_m * (front_tall01 if knob else 1)), body_uv(lerp(s0, s1, back_at), theta(across01)))
    sh.ridge = False
    inside = middle + sink
    # The plate itself: a low slab on the skin, drawn in a little from its foot, and the keel stands on that.
    rise = up * (tall_m * pad_up01)
    sh.lift = own + keel * (BK['padLift01'] if BK else 0.0)
    pad = [sh.point(lerp(c, middle, SC['padIn01']) + rise, uv) for c, uv in zip(corners, uvs)]
    sh.lift = own + keel
    for j in range(len(base)): sh.face([base[j], base[(j + 1) % len(base)], pad[(j + 1) % len(base)], pad[j]], inside)
    sh.face([pad[0], pad[1], front], inside); sh.face([pad[2], pad[3], back], inside)
    if knob:
        # A plate of the back is a low knob with a ridge: the keel is highest at plateMidAt01 of its run and falls to both ends.
        at = SC['plateMidAt01']
        sh.ridge = True
        mid = sh.point(lerp(top_plus(s0, across01), top_plus(s1, across01), at) + up * tall_m, body_uv(lerp(s0, s1, at), theta(across01)))
        sh.ridge = False
        for a, b in ((pad[1], pad[2]), (pad[3], pad[0])):
            first, last = (front, back) if a is pad[1] else (back, front)
            sh.face([a, b, mid], inside); sh.face([b, last, mid], inside); sh.face([a, mid, first], inside)
    else:
        sh.face([pad[1], pad[2], back, front], inside); sh.face([pad[3], pad[0], front, back], inside)
    sh.lift = 0.0

def tube(sh, joints, radii, flats, row, v_from, wide_last=None, claw_from=None):
    """A tube through its joints, closed at both ends: a toe. Its UVs lie in the leg's row of the strip beside the body's skin, from v_from metres on.
    claw_from: the joint from which on the tube is the toe's claw, a kind of its own (hide.byKind.claw: pale): the ring there stands twice, once as
    the toe's end and once as the claw's root, so that the claw is pale from its root on and the toe is not paler toward it."""
    kind = sh.tag
    A = LG['around']
    rings = []
    # Its UVs count by its own size: how far each ring lies along it, and its girth in the mean.
    runs = [0.0]
    for a, b in zip(joints, joints[1:]): runs.append(runs[-1] + (b - a).length)
    girth = TWO_PI * sum(radii) / len(radii)
    for i, p in enumerate(joints):
        along = (joints[min(i + 1, len(joints) - 1)] - joints[max(i - 1, 0)]).normalized()
        sidev = along.cross(Vector((0, 1, 0))).normalized()
        upv = sidev.cross(along).normalized()
        wide = wide_last if (wide_last is not None and i == len(joints) - 1) else radii[i]
        ring = lambda: [sh.point(p + sidev * math.cos(TWO_PI * j / A) * wide + upv * math.sin(TWO_PI * j / A) * radii[i] * flats[i], uv_metres(row, v_from + runs[i], j / A, girth)) for j in range(A + 1)]
        rings.append((i, ring()))
        if claw_from is not None and i == claw_from:
            sh.tag = 'claw'
            rings.append((i, ring()))
    for (ia, ra), (ib, rb) in zip(rings, rings[1:]):
        if ia == ib: continue  # the toe's end and the claw's root stand at one place: no face lies between them
        inside = (joints[ia] + joints[ib]) / 2
        for j in range(A): sh.face([ra[j], ra[j + 1], rb[j + 1], rb[j]], inside)
    for ring, p, inward, run, of in ((rings[0][1], joints[0], joints[1], runs[0], kind), (rings[-1][1], joints[-1], joints[-2], runs[-1], sh.tag)):
        sh.tag = of
        c = sh.point(p, uv_metres(row, v_from + run, 1 / 2, girth))
        for j in range(A): sh.face([ring[j], ring[j + 1], c], lerp(p, inward, LG['capInside01']))
    sh.tag = kind

def limb(sh, joints, radii, flats, wides, row, cuts, names):
    """One run of rings through the joints of a leg, closed at both ends: no seam at the elbow or the wrist. A ring in the middle
    of a part is held by that part's bone alone; toward a joint it is shared with the next bone, half and half at the joint itself."""
    A, M = LG['around'], SK['limbRings']
    h = SK['limbBlend01']
    last = len(joints) - 2
    c = LG['bendRound01']
    def way(i, u):
        """Where the middle of the leg runs: straight along a part, and round a joint in a bow, so that no ring folds into the next at an elbow."""
        def bow(a, b, d, t): return lerp(lerp(a, b, t), lerp(b, d, t), t)
        if u > 1 - c and i < last: return bow(lerp(joints[i], joints[i + 1], 1 - c), joints[i + 1], lerp(joints[i + 1], joints[i + 2], c), (u - (1 - c)) / (2 * c))
        if u < c and i > 0: return bow(lerp(joints[i - 1], joints[i], 1 - c), joints[i], lerp(joints[i], joints[i + 1], c), 1 / 2 + u / (2 * c))
        return lerp(joints[i], joints[i + 1], u)
    rows = []
    for i in range(last + 1):
        for m in range(M + (1 if i == last else 0)):
            u = m / M
            bind = {names[i]: 1.0}
            if u < h and i > 0: k = (1 + u / h) / 2; bind = {names[i]: k, names[i - 1]: 1 - k}
            elif u > 1 - h and i < last: k = (1 + (1 - u) / h) / 2; bind = {names[i]: k, names[i + 1]: 1 - k}
            swell = 1 + LG['swell01'][i] * math.sin(math.pi * u)  # the muscle of a part: thickest in its middle, the joints lean
            rows.append((way(i, u), lerp(radii[i], radii[i + 1], u) * swell, lerp(flats[i], flats[i + 1], u), lerp(wides[i], wides[i + 1], u) * swell, lerp(([0] + cuts)[i], cuts[i], u), bind))
    rings = []
    before = None
    for i, (p, radius, flat, wide, v, bind) in enumerate(rows):
        along = (rows[min(i + 1, len(rows) - 1)][0] - rows[max(i - 1, 0)][0]).normalized()
        sidev = along.cross(Vector((0, 1, 0)))
        # Where a part runs nearly straight up or down its side has no way of its own: it keeps the side of the ring before, and never turns over against it.
        if before is not None and (sidev.length < LG['steepLeast'] or sidev.dot(before) < 0): sidev = before - along * before.dot(along)
        sidev = sidev.normalized()
        before = sidev
        upv = sidev.cross(along).normalized()
        sh.bind = bind
        rings.append([sh.point(p + sidev * math.cos(TWO_PI * j / A) * wide + upv * math.sin(TWO_PI * j / A) * radius * flat, uv_strip(j / A, row, v)) for j in range(A + 1)])
    for i, (ra, rb) in enumerate(zip(rings, rings[1:])):
        inside = (rows[i][0] + rows[i + 1][0]) / 2
        for j in range(A): sh.face([ra[j], ra[j + 1], rb[j + 1], rb[j]], inside)
    for ring, at, inward in ((rings[0], rows[0], rows[1]), (rings[-1], rows[-1], rows[-2])):
        sh.bind = at[5]
        c = sh.point(at[0], uv_strip(1 / 2, row, at[4]))
        for j in range(A): sh.face([ring[j], ring[j + 1], c], lerp(at[0], inward[0], LG['capInside01']))

def leg(sh, bones, name, at01, side, long01, row, toes, stance):
    """One leg under the one skin, on three bones, in the stance of the sheet: the upper part stands out from the flank to the elbow or the knee, the lower part comes down from there to the ground, and the foot lies flat on it, turned out, with its toes spread."""
    w, lo, mid, hi = section(at01)
    long_m = long01 * LONG
    thick = stance['thick01'] * LG['thick01'] * (hi - lo) / 2  # a share of the body's height where the leg stands: the hips are taller than the shoulders, the thigh is not thicker by as much
    r = [thick * share for share in LG['radii01']]
    root = Vector((side * w * LG['rootOut01'], lerp(lo, hi, LG['rootUp01']), z_of(at01)))
    out, up, back = stance['upper']
    elbow = root + Vector((side * out, up, back)) * long_m
    out, back = stance['lower']
    wrist = elbow + Vector((side * out, 0, back)) * long_m
    wrist.y = GROUND + r[2]
    turn = math.radians(stance['footTurnDeg'])
    pad = wrist + Vector((side * math.sin(turn), 0, -math.cos(turn))) * LG['footLong01'] * LONG
    pad.y = GROUND + r[3] * LG['footFlat01']
    joints = [root, elbow, wrist, pad]
    # No part of a leg hangs under the ground the animal lies on.
    for p, radius in zip(joints, r): p.y = max(p.y, GROUND + radius)
    names = [f'{name}-{part}' for part in LG['partNames']]
    cuts = LG['uvCuts01']
    first = len(sh.v)
    sh.tag = 'leg'
    limb(sh, joints, r, [1, 1, 1, LG['footFlat01']], [r[0], r[1], r[2], LG['footWide01'] * LONG / 2], row, cuts[:3], names)
    # The toes fan from the end of the foot, each a short tube that runs out to a claw; the foot's bone holds them.
    sh.bind = {names[-1]: 1.0}
    heading = (pad - wrist).normalized()
    across = heading.cross(Vector((0, 1, 0))).normalized()
    lines = []
    for i in range(toes):
        k = (i + 1 / 2) / toes * 2 - 1
        base = pad + across * k * LG['footWide01'] * LONG / 2 * LG['toesAcross01'] - heading * LG['toeLong01'] * LONG * LG['toeInFoot01']
        reach = (heading + across * k * LG['toeSpread01']).normalized() * LG['toeLong01'] * LONG
        root = pad + across * k * LG['footWide01'] * LONG / 2 * LG['toesAcross01']
        # A toe of three joints: it rises to its knuckle, comes down to the ground, and ends in a claw that hooks down and on.
        knuckle = root + reach * LG['knuckleAt01'] + Vector((0, LG['knuckleUp01'] * LG['toeLong01'] * LONG, 0))
        pad_end = root + reach
        pad_end.y = GROUND + r[3] * LG['toeThick01'] * LG['toeEnd01']
        claw = pad_end + reach.normalized() * LG['clawLong01'] * LONG
        claw.y = GROUND
        # A toe is thicker at its root, where it leaves the foot, than at its knuckle (toeRootThick01).
        tube(sh, [base, knuckle, pad_end, claw], [r[3] * LG['toeThick01'] * LG.get('toeRootThick01', 1.0), r[3] * LG['toeThick01'] * LG['knuckleThick01'], r[3] * LG['toeThick01'] * LG['toeEnd01'], r[3] * LG['clawThick01']], [1, 1, 1, 1], row, (i + 1) * LG['toeLong01'] * LONG * UVS['toeApart'], claw_from=2 if 'claw' in HIDE['byKind'] else None)
        lines.append((root, knuckle, pad_end))
    # The web: between each two toes a skin from the foot out to web.to01 of the way from knuckle to toe end, its free edge drawn back in the middle (sag01)
    # and its middle lying a little lower than the toes (dip01 of a toe's thickness); closed down to the ground at its free edge.
    WB = LG.get('web')
    if WB:
        thick = r[3] * LG['toeThick01']
        for n, ((ra, ka, ea), (rb, kb, eb)) in enumerate(zip(lines, lines[1:])):
            fa, fb = lerp(ka, ea, WB['to01']), lerp(kb, eb, WB['to01'])
            down = Vector((0, WB['dip01'] * thick, 0))
            m0, m1 = (ra + rb) / 2 - down, (ka + kb) / 2 - down
            m2 = lerp((fa + fb) / 2, (ka + kb) / 2, WB['sag01']) - down
            girth, v0 = 2 * (rb - ra).length, (toes + 1 + n) * LG['toeLong01'] * LONG * UVS['toeApart']
            def pt(p, across01, origin=ra):
                return sh.point(p, uv_metres(row, v0 + (p - origin).length, across01, girth))
            ground = lambda p: Vector((p.x, GROUND, p.z))
            top = [[pt(ra, 0), pt(m0, 0.5), pt(rb, 1)], [pt(ka, 0), pt(m1, 0.5), pt(kb, 1)], [pt(fa, 0), pt(m2, 0.5), pt(fb, 1)]]
            under = ground((ra + rb + fa + fb) / 4)
            for row_a, row_b in zip(top, top[1:]):
                for j in range(2): sh.face([row_a[j], row_a[j + 1], row_b[j + 1], row_b[j]], under)
            edge = [pt(fa, 0), pt(m2, 0.5), pt(fb, 1)]
            foot_of = [pt(ground(fa), 0), pt(ground(m2), 0.5), pt(ground(fb), 1)]
            for j in range(2): sh.face([edge[j], edge[j + 1], foot_of[j + 1], foot_of[j]], (m0 + m1) / 2)
    # Every point of a leg is held to the ground the animal lies on.
    for v in sh.v[first:]: v.y = max(v.y, GROUND)
    rides = SPINE[bone_of(at01)]
    for bone, head, tail, parent in zip(names, joints, joints[1:], [rides] + names): bones.append((bone, head, tail, parent))

def tooth(sh, base, tall_m, wide_m, uv):
    """One tooth: a small cone that stands on the line of the mouth; down from the skull, up from the lower jaw.
    Where the data gives jaw.toothPeg it is a blunt peg: rings of `sides` points at shares of its height, each a share of its breadth, closed by its tip."""
    PG = JW.get('toothPeg')
    if PG:
        n = PG['sides']
        rows = [[sh.point(base + Vector((math.cos(TWO_PI * j / n) * wide_m / 2 * wide01, tall_m * up01, math.sin(TWO_PI * j / n) * wide_m / 2 * wide01)), uv) for j in range(n)]
                for up01, wide01 in PG['rows']]
        tip = sh.point(base + Vector((0, tall_m, 0)), uv)
        inside = base + Vector((0, tall_m * JW['toothInside01'], 0))
        for ra, rb in zip(rows, rows[1:]):
            for j in range(n): sh.face([ra[j], ra[(j + 1) % n], rb[(j + 1) % n], rb[j]], inside)
        for j in range(n): sh.face([rows[-1][j], rows[-1][(j + 1) % n], tip], inside)
        return
    ring = [sh.point(base + Vector((dx * wide_m / 2, 0, dz * wide_m / 2)), uv) for dx, dz in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    tip = sh.point(base + Vector((0, tall_m, 0)), uv)
    inside = base + Vector((0, tall_m * JW['toothInside01'], 0))
    for j in range(len(ring)): sh.face([ring[j], ring[(j + 1) % len(ring)], tip], inside)

def jaw_piece(sh):
    """The lower jaw: the part of the head under the line of the mouth, held whole by its own bone, which hangs on the hinge; with its teeth."""
    sh.tag = 'jaw'
    sh.bind = {JAW: 1.0}
    A = B['around']
    uv = lambda s, j: uv_body(j / A, s)  # the jaw wears the sheet as the skull over it does
    stations = with_nose([lerp(JW['from01'], 1, i / JW['rings']) * HINGE for i in range(JW['rings'] + 1)])
    # The lower jaw's tip lies tipBack01 of the length behind the snout's: its stations are those of the snout, drawn together behind that place.
    back = JW.get('tipBack01', 0.0)
    stations = [back + s * (HINGE - back) / HINGE for s in stations]
    shrinks = [1.0] * len(stations)
    # Behind the hinge the jaw runs on a little way inside the throat, so that no gap opens between its end and the skin of the neck.
    stations.append(HINGE + JW['tuck01']); shrinks.append(JW['tuckShrink01'])
    def ring_at(s, shrink):
        ring = [skin(s, TWO_PI * j / A, shrink, 'jaw') for j in range(A + 1)]
        # Round the jaw the sheet counts by the metre along the jaw's own skin, from its upper middle down both sides alike.
        run = [0.0]
        for a, b in zip(ring, ring[1:]): run.append(run[-1] + (b - a).length)
        return [sh.point(p, (along_tiles(s), fine(s) * abs(run[j] - run[-1] / 2) / UVS['tileM'][1])) for j, p in enumerate(ring)]
    rings = [ring_at(s, shrink) for s, shrink in zip(stations, shrinks)]
    middle = lambda s: Vector((0, (mouth(s)[1] + mouth(s)[0] - JW['gap01'] * TALL) / 2, z_of(s)))
    for a, (ra, rb) in enumerate(zip(rings, rings[1:])):
        inside = middle((stations[a] + stations[a + 1]) / 2)
        # The part inside the throat hangs on points of its own at the hinge: the jaw's last ring is not shaded as if it turned in there.
        if 'wallBefore01' in JW and a == len(rings) - 2: ra = ring_at(stations[a], shrinks[a])
        for j in range(A): sh.face([ra[j], ra[j + 1], rb[j + 1], rb[j]], inside)
    for ring, s, away in ((rings[0], stations[0], 1), (rings[-1], stations[-1], -1)):
        c = sh.point(middle(s), uv(s, A / 2))
        for j in range(A): sh.face([ring[j], ring[j + 1], c], middle(s) + Vector((0, 0, away * LONG / B['rings'])))

def teeth(sh):
    """The teeth along the line of the mouth: those of the skull point down and show beside the lower jaw; those of the lower jaw point up inside the skull's edge and show when the jaw opens."""
    n = JW['teeth']
    sh.tag = sh.mat = 'tooth'
    for i in range(n):
        for k, side in enumerate(SIDES):
            s = lerp(JW['teethFrom01'], JW['teethTo01'], (i + 1 / 2) / n) * HINGE
            x = half_width(s) * nose_wide(s)
            # Few and uneven, as the sheet has them: some places stand empty and each tooth has a height of its own.
            if chance(i, k, JW['toothMix'][0]) < JW['toothGaps01']: continue
            tall = JW['toothTall01'] * TALL * lerp(1, JW['toothBackTall01'], i / n) * (1 - JW['toothDiffer01'] * chance(i, k, JW['toothMix'][1]))
            sh.bind = spine_weights(s)
            tooth(sh, Vector((side * x * JW['teethOut01'], mouth(s)[0], z_of(s))), -tall, JW['toothWide01'] * TALL, body_uv(s, math.pi + side * math.pi / 2))
            s2 = lerp(JW['teethFrom01'], JW['teethTo01'], (i + 1) / n) * HINGE
            # No lower tooth stands before the lower jaw's own first ring.
            if s2 < JW.get('tipBack01', 0.0) + JW['from01'] * HINGE: continue
            x2 = half_width(s2) * nose_wide(jaw_s(s2)) * JW['narrow01']
            sh.bind = {JAW: 1.0}
            tooth(sh, Vector((side * x2 * JW['teethOut01'], mouth(s2)[0] - JW['gap01'] * TALL, z_of(s2))), tall * JW['lowerToothTall01'], JW['toothWide01'] * TALL,
                  body_uv(HINGE / 2, 0))
    sh.mat = None

def build():
    """The one skin, and the skeleton under it: each bone as (its name, its head and its tail in the animal's frame, the bone it hangs on or None)."""
    sh = Shell()
    body_skin(sh)
    # What shows over the water: the two eyes on their ridges, the nostrils, and the plates of the back and the tail.
    eye_at = SHEET['eyeAt01']
    for side in SIDES:
        # The raised ridge over the eye, running along the skull, and the lidded eye under its top, on its outer flank.
        eye(sh, eye_at, side)
        w_nose = half_width(HD['nostrilAt01']) * nose_wide(HD['nostrilAt01'])
        # The nostril's mound lies on the skin and follows it, as the brow does: it hangs nowhere over the tip of the snout.
        ridge(sh, HD['nostrilAt01'], side * HD['nostrilOut01'], HD['nostrilLong01'] * LONG, HD['nostrilWide01'] * w_nose * 2, HD['nostrilTall01'] * TALL, 'nostril')
    # The plates of the head (head.plates): the skull's top and the snout's carry low plates as the back does, smaller toward the nose, each of its own
    # size and tone, here and there one missing; none where a brow, an eye or a nostril's mound stands. And along the edge of the upper jaw, over the
    # line of the mouth, one row of lip plates on each side: the jaw line.
    HP = HD.get('plates')
    if HP:
        brow_s, brow_long = eye_at + HD['browAhead01'], HD['browLong01'] * HP['browClear']
        nose_to = HD['nostrilAt01'] + HD['nostrilLong01'] * HP['nostrilClear']
        s, i = HP['from01'], 0
        while s < HP['to01']:
            k = clamp((s - HP['from01']) / (HP['to01'] - HP['from01']))
            size_m = lerp(HP['sizeM'][0], HP['sizeM'][1], k)
            w = max(half_width(s) * nose_wide(s), 1e-6)
            count = max(2, round(2 * HP['reach01'] * w / size_m))
            for r in range(count):
                across = ((r + 0.5) / count * 2 - 1) * HP['reach01']
                at_s = s + size_m / LONG * HP['stagger01'] * (r % 2)
                if chance(i, r, 21) < HP['gaps01'] or at_s < nose_to: continue
                # Clear of the brow and of the eye on its flank: an oval round the brow's middle, browClear times the brow's own size.
                # (Toward the head's middle the oval is as wide as the brow; outward of the brow's middle the eye stands, and no plate does.)
                inner = HD['eyeOut01'] - abs(across)
                if ((at_s - brow_s) / (brow_long / 2)) ** 2 + (max(inner, 0.0) / (HD['browWide01'] * HP['browClear'])) ** 2 < 1: continue
                differ = 1 + HP['differ01'] * (2 * chance(i, r, 22) - 1)
                scute(sh, at_s, across, size_m / LONG * HP['long01'] * differ, 2 * HP['reach01'] / count * HP['wide01'] * differ, HP['tall01'] * TALL * lerp(HP['tallAtNose01'], 1, k) * (1 + HP['differ01'] * (2 * chance(i, r, 23) - 1)), HP['frontTall01'], HP['padUp01'], True)
            s += size_m / LONG
            i += 1
        LP = HP.get('lip')
        if LP:
            s, i = LP['from01'], 0
            while s < min(LP['to01'], HINGE):
                # Where the upper jaw's skin stands lipUp01 of the head's height over the line of the mouth: found on the skin itself.
                want = mouth(s)[0] + LP['up01'] * (mouth(s)[2] - mouth(s)[1])
                lo_a, hi_a = 0.0, 1.0
                for _ in range(24):
                    mid_a = (lo_a + hi_a) / 2
                    if top_at(s, mid_a).y > want: lo_a = mid_a
                    else: hi_a = mid_a
                across = (lo_a + hi_a) / 2
                long_m = LP['longM'] * (1 + LP['differ01'] * (2 * chance(i, 0, 24) - 1))
                for side in SIDES:
                    scute(sh, s, side * across, long_m / LONG * LP['long01'], LP['wide01'], LP['tall01'] * TALL * (1 + LP['differ01'] * (2 * chance(i, side, 25) - 1)), LP['frontTall01'], LP['padUp01'], True)
                s += long_m / LONG
                i += 1
    # The plates of the brows (head.plates.brow): each brow carries small plates on its top, as the skull beside it does, so that it reads as scaled
    # bone and not as a smooth lump; none where the eye and its lids stand.
    BP = HP.get('brow') if HP else None
    if BP:
        global LIFT
        w_b = max(half_width(eye_at + HD['browAhead01']), 1e-6)
        b_s, b_long, b_wide, b_tall = eye_at + HD['browAhead01'], HD['browLong01'] * LONG, HD['browWide01'] * half_width(eye_at) * 2, HD['browTall01'] * TALL
        lid_r = HD['eyeBall01'] * TALL * HD['lidWide'] * BP['eyeClear']
        for side in SIDES:
            # The eye of this side as eye() makes it: its middle, its lids' half sizes, and the axes its opening is laid out round.
            e_mid = top_at(eye_at, side * (HD['eyeOut01'] + HD['browWide01'] * HD['eyeSide01'])) + Vector((0, b_tall * HD['eyeUp01'], 0))
            e_r = HD['eyeBall01'] * TALL * HD['lidWide']
            e_half = (e_r, e_r, e_r * HD['eyeLong'])
            lu, la = math.radians(HD.get('eyeLookUpDeg', 0.0)), math.radians(HD.get('eyeLookAheadDeg', 0.0))
            e_out = Vector((side * math.cos(lu) * math.cos(la), math.sin(lu), -math.cos(lu) * math.sin(la)))
            e_ahead = (Vector((0, 0, 1)) - e_out * e_out.z).normalized()
            e_up = e_ahead.cross(e_out).normalized() * side
            on_lids = BP.get('onLids', False)
            def over(s_at, across, side=side, e_mid=e_mid, e_half=e_half):
                rho = math.hypot((across - side * HD['eyeOut01']) * w_b / (b_wide / 2), (s_at - b_s) * LONG / (b_long / 2))
                dome = max(0.0, b_tall * (HD['bumpRise01'] * math.sqrt(1 - rho * rho) - HD['bumpSink01'] * rho)) if rho < 1 else 0.0
                if not on_lids: return dome
                # Where the upper lid stands over the brow, a plate stands on the lid.
                p = top_at(s_at, across)
                q = 1 - ((p.x - e_mid.x) / e_half[0]) ** 2 - ((p.z - e_mid.z) / e_half[2]) ** 2
                return max(dome, e_mid.y + e_half[1] * math.sqrt(q) - p.y) if q > 0 else dome
            def in_opening(c, e_mid=e_mid, e_half=e_half, e_out=e_out, e_ahead=e_ahead, e_up=e_up):
                """Whether a point lies in the lids' opening, or within lidClearDeg of its edge, seen from the eye's middle; only for points no further than lidNear times the lids' size from there."""
                d = Vector(((c.x - e_mid.x) / e_half[0], (c.y - e_mid.y) / e_half[1], (c.z - e_mid.z) / e_half[2]))
                if d.length > BP['lidNear'] or d.length < 1e-9: return False
                d.normalize()
                theta, psi = math.acos(clamp(d.dot(e_out), -1, 1)), math.atan2(d.dot(e_ahead), d.dot(e_up))
                cs, qs, n = math.cos(psi), math.sin(psi), HD['lidPoint']
                tall = math.radians(HD['lidOpenUpDeg'] if cs >= 0 else HD['lidOpenDownDeg'])
                return theta < ((abs(cs) / tall) ** n + (abs(qs) / math.radians(HD['lidCornerDeg'])) ** n) ** (-1 / n) + math.radians(BP['lidClearDeg'])
            LIFT = over
            rows = max(1, round(b_long * BP['reach01'] / BP['sizeM']))
            count = max(1, round(b_wide * BP['reach01'] / BP['sizeM']))
            for i in range(rows):
                for r in range(count):
                    dz = ((i + 0.5 + BP['stagger01'] * (r % 2 - 0.5)) / rows - 0.5) * b_long * BP['reach01']
                    dx = ((r + 0.5) / count - 0.5) * b_wide * BP['reach01']
                    if math.hypot(dx / (b_wide / 2), dz / (b_long / 2)) > BP['reach01']: continue
                    at_s, across = b_s + dz / LONG, side * HD['eyeOut01'] + dx / w_b
                    if on_lids:
                        # Clear of the lids' opening alone: the upper lid carries plates as the brow does.
                        if in_opening(top_plus(at_s, across)): continue
                    else:
                        # Clear of the eye and its lids: an oval round the eye's middle, eyeClear times the lids' own size.
                        ex, ez = (across - side * (HD['eyeOut01'] + HD['browWide01'] * HD['eyeSide01'])) * w_b, (at_s - eye_at) * LONG
                        if (side * ex > -lid_r * BP['innerClear01']) and math.hypot(ex / lid_r, ez / (lid_r * HD['eyeLong'])) < 1: continue
                    differ = 1 + BP['differ01'] * (2 * chance(i, r + 7 * (side > 0), 26) - 1)
                    scute(sh, at_s, across, b_long * BP['reach01'] / rows / LONG * BP['long01'] * differ, b_wide * BP['reach01'] / count / w_b * BP['wide01'] * differ, BP['tall01'] * TALL * (1 + BP['differ01'] * (2 * chance(i, r + 7 * (side > 0), 27) - 1)), BP['frontTall01'], BP['padUp01'], True)
            LIFT = None
    step = (SC['to01'] - SC['from01']) / SC['alongCount']
    for i in range(SC['alongCount']):
        s = SC['from01'] + (i + 0.5) * step
        if SC['neckGap01'][0] <= s < SC['neckGap01'][1]: continue  # the bare ring of skin between the plates of the neck and the rows of the back
        if s < SC['crestFrom01']:
            # The rows of the back: the plates grow from the neck to the middle of the back and shrink to the hips, the middle rows stand higher
            # than the outer ones, each differs a little from its neighbour, and here and there one is missing: the rows stand broken.
            grow = lerp(SC['smallest01'], 1, math.sin(math.pi * clamp((s - SC['from01']) / (SC['crestFrom01'] - SC['from01']))) ** SC['growEase'])
            # The rows are not of one breadth (rowWide01: the middle rows broad, the outer ones narrow), and every second row is set off along the body
            # by stagger01 of a step, so that the plates lie over the back as a cover of many sizes and not as a comb of even blocks.
            shares = SC.get('rowWide01') or [1.0] * SC['rowsAcross']
            edges = [sum(shares[:r]) / sum(shares) for r in range(len(shares) + 1)]
            for r in range(len(shares)):
                across = (edges[r] + edges[r + 1] - 1) * SC['rowsReach01']
                if chance(i, r, 0) < SC['gaps01']: continue
                size = grow * lerp(SC['edgeTall01'], 1, 1 - abs(across) / SC['rowsReach01']) * (1 + SC['differ01'] * (2 * chance(i, r, 1) - 1))
                foot = lerp(SC['smallFoot01'], 1, clamp(size)) * (1 + SC.get('footDiffer01', 0.0) * (2 * chance(i, r, 2) - 1))  # a low plate is a small plate: the rows show skin between them toward the flank and the neck
                scute(sh, s + step * SC.get('stagger01', 0.0) * (r % 2), across, step * SC['long01'] * lerp(SC['shortest01'], 1, grow) * foot, 2 * SC['rowsReach01'] * (edges[r + 1] - edges[r]) * SC['wide01'] * foot, SC['tall01'] * TALL * size, SC['plateFrontTall01'])
            continue
        elif s < SC['oneCrestFrom01']:
            k = (s - SC['crestFrom01']) / (SC['oneCrestFrom01'] - SC['crestFrom01'])
            off = lerp(SC['rowsReach01'] / 2, SC['crestOff01'], k)
            rows, wide, tall = [-off, off], SC['crestWide01'], lerp(SC['tall01'], SC['crestTall01'], k) * TALL
        else:
            k = (s - SC['oneCrestFrom01']) / (SC['to01'] - SC['oneCrestFrom01'])
            rows, wide, tall = [0.0], SC['oneCrestWide01'], lerp(SC['crestTall01'], SC['tipCrestTall01'], k) * TALL
        # The crest's teeth are smaller and more than the plates of the back: crestPerStep of them stand in one step of the back's rows.
        per = SC.get('crestPerStep', 1)
        for j in range(per):
            # No comb of even triangles: each tooth of the crest is up to crestDiffer01 lower than its place gives, and as much shorter along.
            for a, across in enumerate(rows):
                less = 1 - SC.get('crestDiffer01', 0.0) * chance(i, a + 2 * j, 7)
                scute(sh, s + step * ((j + 0.5) / per - 0.5), across, step * SC['long01'] / per * lerp(1, less, 0.5), wide, tall * less, None, SC.get('crestPadUp01'))
    # The knobs of the flank: under the plates of the back the skin of the flank carries rows of small low knobs, smaller row by row toward the belly,
    # each row set off against the one above it, here and there one missing. They stand out of the skin where they lie.
    FK = SC.get('flank')
    if FK:
        fstep = (FK['to01'] - FK['from01']) / FK['alongCount']
        for i in range(FK['alongCount']):
            for r, across in enumerate(FK['rows01']):
                s = FK['from01'] + (i + 0.5 + FK['stagger01'] * (r % 2)) * fstep
                k = clamp((s - FK['from01']) / (FK['to01'] - FK['from01']))
                down = lerp(1, FK['lowest01'], r / max(len(FK['rows01']) - 1, 1))
                for side in SIDES:
                    salt = 5 if side < 0 else 8
                    if chance(i, r, salt) < FK['gaps01']: continue
                    size = lerp(FK['smallest01'], 1, math.sin(math.pi * k) ** FK['growEase']) * down * (1 + FK['differ01'] * (2 * chance(i, r, salt + 1) - 1))
                    scute(sh, s, side * across, fstep * FK['long01'] * size, FK['wide01'] * size, FK['tall01'] * TALL * size, FK['frontTall01'], FK['padUp01'], True)
    jaw_piece(sh)
    teeth(sh)
    # The skeleton: the spine and the tail as one chain along the spine's line, from the nose to the tip of the tail; the lower jaw on the head; a leg of three bones on the bone of the spine at its shoulder or its hip.
    spine_at = lambda j: Vector((0, 0, z_of(JOINTS[j])))
    bones = [(name, spine_at(k), spine_at(k + 1), SPINE[k - 1] if k else None) for k, name in enumerate(SPINE)]
    bones.append((JAW, Vector((0, mouth(HINGE)[0], z_of(HINGE))), Vector((0, mouth(JW['from01'] * HINGE)[0], z_of(JW['from01'] * HINGE))), SPINE[bone_of(HINGE)]))
    trunk = TAIL_FROM - SHEET['headTo01']
    row = 0
    for pair, at_trunk, long01, toes in (('front', LG['frontAtTrunk01'], LG['frontLong01'], LG['frontToes']), ('hind', LG['hindAtTrunk01'], LG['hindLong01'], LG['hindToes'])):
        stance = LG[f'{pair}Stance']
        for side, side_name in zip(SIDES, LG['sideNames']):
            leg(sh, bones, f'leg-{pair}-{side_name}', SHEET['headTo01'] + at_trunk * trunk, side, long01, row, toes, stance); row += 1
    return sh, bones

def to_blender(p): return (p[0], -p[2], p[1])

TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # the layout's frame (+y up, -z ahead) into Blender's (+z up, +y ahead)

def make_objects(sh, bones):
    """The one mesh and its skeleton in Blender: a group of points for each bone, with its weights, and the skeleton set on the mesh."""
    for ob in list(bpy.data.objects): bpy.data.objects.remove(ob, do_unlink=True)
    mat = bpy.data.materials.new(MATERIAL)
    mat.use_nodes = True
    clay = PR['render']['clay']
    bsdf = mat.node_tree.nodes['Principled BSDF']
    bsdf.inputs['Base Color'].default_value = (clay[0], clay[1], clay[2], 1)
    bsdf.inputs['Roughness'].default_value = PR['render']['clayRough01']
    me = bpy.data.meshes.new(UNIT)
    me.from_pydata([to_blender(v) for v in sh.v], [], sh.f)
    uv = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        poly.use_smooth = True
        for li in poly.loop_indices: uv.data[li].uv = sh.uv[me.loops[li].vertex_index]
    me.materials.append(mat)
    # The kinds with a material of their own (the lead, Dec 3, 2026, 11:18 AM MT: teeth and eyes), each a plain colour in the working render.
    # --materials one: the file as it is handed in while the lead's ruling on a second material is owed (his notes of Dec 3, 2026, 11:35 AM and 12:44 PM MT):
    # every face wears the body's one material, and the working names stay in proportions.json.
    own = [] if flag('materials') == 'one' else list(PR['material']['own'])
    for kind in own:
        m = bpy.data.materials.new(PR['material']['own'][kind]['name']); m.use_nodes = True
        m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*PR['material']['own'][kind]['clay'], 1)
        m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = PR['material']['own'][kind]['rough01']
        me.materials.append(m)
    for poly, kind in zip(me.polygons, sh.m): poly.material_index = 0 if kind not in own else 1 + own.index(kind)
    me.update()
    if len(me.vertices) != len(sh.v): raise RuntimeError('the mesh does not hold the points as they were built')
    # The hide's tone, one number a point, in an attribute of its own; and the look's masks as the mesh's colour (never a colour: red moss, green wet, blue open).
    tone = me.attributes.new(HIDE['attribute'], 'FLOAT', 'POINT')
    masks = me.color_attributes.new(HIDE['masks'], 'FLOAT_COLOR', 'POINT')
    # The tint, one number a point, in an attribute of its own (hide.tint), as the look reads it: only where the table has it.
    tint = me.attributes.new(HIDE['tint']['attribute'], 'FLOAT', 'POINT') if HIDE.get('tint') else None
    # The eye, one number a point, in an attribute of its own (hide.eye): 1 on the ball of an eye and its slit, 0 elsewhere, for the look's light on the eyes.
    eye = me.attributes.new(HIDE['eye']['attribute'], 'FLOAT', 'POINT') if HIDE.get('eye') else None
    # Each is fetched again by its name once all are made: a handle taken before a later one was made no longer holds.
    tone, masks = me.attributes[HIDE['attribute']], me.color_attributes[HIDE['masks']]
    if tint: tint = me.attributes[HIDE['tint']['attribute']]
    if eye: eye = me.attributes[HIDE['eye']['attribute']]
    for i, (p, tag) in enumerate(zip(sh.v, sh.t)):
        tone.data[i].value = tone_of(p, tag) * (1 + sh.l[i])
        if tint: tint.data[i].value = tint_of(p, tag)
        if eye: eye.data[i].value = 1.0 if tag in HIDE['eye']['on'] else 0.0
        masks.data[i].color = (fleck_of(p, tag), 0.0 if tag in HIDE['dryKinds'] else wet_of(p, sh.r[i]), 1.0, 1.0)
    me.color_attributes.active_color = masks; me.color_attributes.render_color_index = 0
    skin_ob = bpy.data.objects.new(UNIT, me)
    bpy.context.scene.collection.objects.link(skin_ob)
    arm = bpy.data.armatures.new(SK['name'])
    rig = bpy.data.objects.new(SK['name'], arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    made = {}
    for name, head, tail, parent in bones:
        b = arm.edit_bones.new(name)
        b.head, b.tail, b.roll = to_blender(head), to_blender(tail), 0
        if parent: b.parent = made[parent]; b.use_connect = False
        made[name] = b
    bpy.ops.object.mode_set(mode='OBJECT')
    groups = {name: skin_ob.vertex_groups.new(name=name) for name, _, _, _ in bones}
    for i, bind in enumerate(sh.w):
        if abs(sum(bind.values()) - 1) > SK['weightSlack']: raise RuntimeError(f'point {i} is not held whole: {bind}')
        for name, w in bind.items():
            if w > 0: groups[name].add([i], w, 'REPLACE')
    skin_ob.parent = rig
    mod = skin_ob.modifiers.new(SK['name'], 'ARMATURE'); mod.object = rig
    return skin_ob, rig

def export(objects, folder):
    os.makedirs(folder, exist_ok=True)
    file = os.path.join(folder, f'{UNIT}.glb')
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects: ob.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.export_scene.gltf(filepath=file, export_format='GLB', use_selection=True, export_yup=True, export_tangents=True, export_skins=True,
                              export_extras=False, export_animations=False, export_cameras=False, export_lights=False,
                              export_attributes=True, export_vertex_color='ACTIVE', export_all_vertex_colors=True, export_active_vertex_color_when_no_material=True)
    return file

def file_hide(file):
    """The tone and the masks as the written file holds them, read back from it: for each primitive its material, its count of points, the tone's
    type, least and most, and the masks' type with the most of red, the least and most of green and the least of blue."""
    with open(file, 'rb') as f:
        f.seek(struct.calcsize('<4sII'))
        size, _ = struct.unpack('<I4s', f.read(struct.calcsize('<I4s')))
        doc = json.loads(f.read(size).decode('utf8'))
        f.read(struct.calcsize('<I4s'))
        blob = f.read()
    kinds = {5126: ('f', 1.0), 5121: ('B', 255.0), 5123: ('H', 65535.0)}
    widths = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}
    def numbers(index):
        acc = doc['accessors'][index]; view = doc['bufferViews'][acc['bufferView']]
        letter, full = kinds[acc['componentType']]
        n = widths[acc['type']]; one = struct.calcsize('<' + letter * n); step = view.get('byteStride', one)
        start = view.get('byteOffset', 0) + acc.get('byteOffset', 0)
        scale = full if acc.get('normalized') else 1.0
        return acc, [[c / scale for c in struct.unpack_from('<' + letter * n, blob, start + i * step)] for i in range(acc['count'])]
    rows = []
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            row = {'material': doc['materials'][prim['material']]['name'], 'points': doc['accessors'][prim['attributes']['POSITION']]['count']}
            if HIDE['attribute'] in prim['attributes']:
                acc, v = numbers(prim['attributes'][HIDE['attribute']])
                row['tone'] = {'type': acc['type'], 'component': acc['componentType'], 'count': acc['count'], 'least': min(x[0] for x in v), 'most': max(x[0] for x in v)}
            if HIDE.get('tint') and HIDE['tint']['attribute'] in prim['attributes']:
                acc, v = numbers(prim['attributes'][HIDE['tint']['attribute']])
                row['tint'] = {'type': acc['type'], 'component': acc['componentType'], 'count': acc['count'], 'least': min(x[0] for x in v), 'most': max(x[0] for x in v),
                               'over0': sum(1 for x in v if x[0] > 0), 'overHalf': sum(1 for x in v if x[0] > 0.5)}
            if HIDE.get('eye') and HIDE['eye']['attribute'] in prim['attributes']:
                acc, v = numbers(prim['attributes'][HIDE['eye']['attribute']])
                row['eye'] = {'type': acc['type'], 'count': acc['count'], 'on': sum(1 for x in v if x[0] > 0.5)}
            if MASKS_IN_FILE in prim['attributes']:
                acc, v = numbers(prim['attributes'][MASKS_IN_FILE])
                row['masks'] = {'type': acc['type'], 'component': acc['componentType'], 'normalized': bool(acc.get('normalized')), 'count': acc['count'],
                                'redMost': max(x[0] for x in v), 'redOver': sum(1 for x in v if x[0] > 0), 'greenLeast': min(x[1] for x in v), 'greenMost': max(x[1] for x in v), 'blueLeast': min(x[2] for x in v)}
            rows.append(row)
    return rows

def file_bones(file):
    """What the written file holds, read back from it: its skins, and each joint of the first as the file has it at rest: its name, the joint it hangs on, and its place and its turn in that joint's frame (glTF: x, y, z and x, y, z, w)."""
    with open(file, 'rb') as f:
        f.seek(struct.calcsize('<4sII'))
        size, _ = struct.unpack('<I4s', f.read(struct.calcsize('<I4s')))
        doc = json.loads(f.read(size).decode('utf8'))
    skins = doc.get('skins', [])
    joints = skins[0]['joints'] if skins else []
    on = {child: i for i, node in enumerate(doc['nodes']) for child in node.get('children', [])}
    rows = {}
    for i in joints:
        node = doc['nodes'][i]
        rows[node['name']] = {'on': doc['nodes'][on[i]]['name'] if on.get(i) in joints else None, 'p': node.get('translation', [0, 0, 0]), 'q': node.get('rotation', [0, 0, 0, 1])}
    outer = [doc['nodes'][on[i]] for i in joints if i in on and on[i] not in joints]
    still = all(k not in node for node in outer for k in ('translation', 'rotation', 'scale', 'matrix'))
    return {'skins': len(skins), 'meshes': len(doc.get('meshes', [])), 'bones': rows, 'outerStill': still, 'materials': [m['name'] for m in doc.get('materials', [])]}

def bones_for_the_page(rows, pose):
    """A pose as the page takes it (engine_builder, Dec 3, 2026, 9:24 AM MT): for each bone its turn q and its place p in the frame of the bone it hangs on, as glTF holds a node. The file's rest values carry each bone to where it stands at rest; the pose carries it on from there."""
    def local(row): return Matrix.Translation(Vector(row['p'])) @ Quaternion((row['q'][3], row['q'][0], row['q'][1], row['q'][2])).to_matrix().to_4x4()
    rest = {}
    def rest_of(name):
        if name not in rest: rest[name] = (rest_of(rows[name]['on']) if rows[name]['on'] else Matrix.Identity(4)) @ local(rows[name])
        return rest[name]
    out = {}
    for name, row in rows.items():
        mine = pose[name] @ rest_of(name)
        m = ((pose[row['on']] @ rest_of(row['on'])).inverted() @ mine) if row['on'] else mine
        q = m.to_quaternion()
        out[name] = {'q': [round(c, 6) for c in (q.x, q.y, q.z, q.w)], 'p': [round(c, 5) for c in m.to_translation()]}
    return out

def pose_of(nose_up, pitches):
    """The skeleton posed: the nose lifted by nose_up, each bone of the spine pitched in turn (its front end over its rear end), the chain unbroken and no bone stretched;
    the jaw and the legs carried by the bones they hang on. Gives, for each bone, the turn and the move that carry a point of the animal at rest to where the bone takes it."""
    pose, at = {}, Vector((0, nose_up, z_of(JOINTS[0])))
    for k, name in enumerate(SPINE):
        m = Matrix.Translation(at) @ Matrix.Rotation(pitches[k], 4, 'X') @ Matrix.Translation(-Vector((0, 0, z_of(JOINTS[k]))))
        pose[name] = m
        at = m @ Vector((0, 0, z_of(JOINTS[k + 1])))
    for name, _, _, parent in BONES:
        if name not in pose: pose[name] = pose[parent]
    return pose

def curved(yaws_deg, head_deg=0.0):
    """The skeleton with a curve in its tail, as the sheet's animal lies: each bone of the tail turned to a side on the one before it, the chain unbroken and no bone stretched.
    head_deg: the head turned at the neck toward the eye of the view, as the sheet's animal holds it.
    A pose for a picture only: in the file the tail lies straight and the head looks straight on, and in the world the rig bends them."""
    pose, at, turn = {}, Vector((0, 0, z_of(JOINTS[0]))), Matrix.Identity(4)
    first = len(SPINE) - SK['tailBones']
    for k, name in enumerate(SPINE):
        if k >= first: turn = turn @ Matrix.Rotation(math.radians(yaws_deg[k - first]), 4, 'Y')
        m = Matrix.Translation(at) @ turn @ Matrix.Translation(-Vector((0, 0, z_of(JOINTS[k]))))
        pose[name] = m
        at = m @ Vector((0, 0, z_of(JOINTS[k + 1])))
    if head_deg:
        neck = Vector((0, 0, z_of(JOINTS[1])))
        pose[SPINE[0]] = Matrix.Translation(neck) @ Matrix.Rotation(math.radians(head_deg), 4, 'Y') @ Matrix.Translation(-neck)
    for name, _, _, parent in BONES:
        if name not in pose: pose[name] = pose[parent]
    return pose

def held(v, bind, pose):
    """Where the skin's point stands under a pose: each bone that holds it carries it, and the point lies between, by their weights."""
    p = Vector()
    for name, w in bind.items(): p += (pose[name] @ v) * w
    return p

def flat_plane(name, y, colour, half, rough):
    me = bpy.data.meshes.new(name)
    me.from_pydata([to_blender(p) for p in ((-half, y, -half), (half, y, -half), (half, y, half), (-half, y, half))], [], [[0, 3, 2, 1]])
    m = bpy.data.materials.new(name); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*colour, 1)
    m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = rough
    me.materials.append(m)
    bpy.context.scene.collection.objects.link(bpy.data.objects.new(name, me))

def meeting():
    """Where the walker meets the animal (views.alligator.test of the config; world/layout.json): the walker's stop at the end of the path that lies nearest the animal's line, his eyes at walk.eyeHeightM over it, the animal on its line at the point nearest him, the water at its height. All in the animal's frame."""
    line = SOLID['line']
    areas = [a.strip() for a in CREATURE['area'].split(',')]
    def nearest(p):
        best = None
        for a, b in zip(line, line[1:]):
            dx, dz = b[0] - a[0], b[2] - a[2]
            k = clamp(((p[0] - a[0]) * dx + (p[2] - a[2]) * dz) / (dx * dx + dz * dz))
            q = (a[0] + dx * k, a[2] + dz * k)
            d = math.hypot(q[0] - p[0], q[1] - p[2])
            if best is None or d < best[0]: best = (d, q, math.atan2(-dx, -dz))
        return best
    stops = [(nearest(a['path'][-1]['p']), a) for a in LAY['areas'] if a['id'] in areas and a.get('path')]
    (far, on, yaw), area = min(stops, key=lambda s: s[0][0])
    stop = area['path'][-1]['p']
    centre = Vector((on[0], SOLID['centre'][1], on[1]))
    def into(p):
        v = Vector(p) - centre
        return Vector((v.x * math.cos(-yaw) + v.z * math.sin(-yaw), v.y, -v.x * math.sin(-yaw) + v.z * math.cos(-yaw)))
    eye = into((stop[0], stop[1] + CFG['walk']['eyeHeightM'], stop[2]))
    return {'eye': eye, 'look': Vector((0, 0, 0)), 'waterY': area['water_level_y'] - centre.y, 'bedY': area['bed_y'] - centre.y, 'farM': far, 'area': area['id'], 'fovDeg': CFG['formats']['captureFovDegrees']}

def afloat(sh, water_y):
    """The rest pose in the water, set in the skeleton (kit/02-SUBJECT.md: only the eye bumps, the nostrils and a broken row of scute tips show above it; the lead's rulings of Dec 3, 2026, 9:00 and 9:12 AM MT: no solid moved).
    The head's bone is pitched, the nose up, until an eye and a nostril stand at one height, and the nose is lifted until the water stands at awash01 of their height; the bones of the trunk and the tail run on from the neck,
    pitched until the highest point of the skin of the back lies skinUnderM under the water, so that only the tips of the highest plates stand out of it; tailPitchDeg more is given to each bone of the tail in turn.
    Returns the pose, and what is dry under it: by kind of point, and by kind and the bone that holds it most, how many points, the highest of them over the water and from where to where along the length they lie."""
    def solve(f, a, b):
        """Where f crosses nought between a and b: halved FL['halvings'] times."""
        fa = f(a)
        for _ in range(FL['halvings']):
            m = (a + b) / 2
            if (f(m) > 0) == (fa > 0): a = m
            else: b = m
        return (a + b) / 2
    probe = lambda s, across01, tall_m: (top_at(s, across01) + Vector((0, tall_m, 0)), spine_weights(s))
    eye = probe(SHEET['eyeAt01'] + HD['browAhead01'], HD['eyeOut01'], HD['browTall01'] * TALL * (HD['bumpRise01'] - HD['bumpSink01']) * FL['awash01'])
    nostril = probe(HD['nostrilAt01'], HD['nostrilOut01'], HD['nostrilTall01'] * TALL * (HD['bumpRise01'] - HD['bumpSink01']) * FL['awash01'])
    # The skin of the back and the tail: every point of the skin that the head's bone does not hold.
    back = [(v, bind) for v, bind, tag in zip(sh.v, sh.w, sh.t) if tag == 'skin' and SK['head'] not in bind]
    tail = math.radians(FL['tailPitchDeg'])
    def pitches(head_pitch, trunk_pitch):
        return [head_pitch] + [trunk_pitch] * SK['trunkBones'] + [trunk_pitch + tail * (i + 1) for i in range(SK['tailBones'])]
    high = lambda pr, head_pitch, trunk_pitch, nose_up: held(pr[0], pr[1], pose_of(nose_up, pitches(head_pitch, trunk_pitch))).y
    most = math.radians(FL['mostPitchDeg'])
    head_pitch = solve(lambda a: high(eye, a, 0, 0) - high(nostril, a, 0, 0), 0, most)
    nose_up = water_y - high(eye, head_pitch, 0, 0)
    def back_over(a):
        pose = pose_of(nose_up, pitches(head_pitch, a))
        return max(held(v, bind, pose).y for v, bind in back) - (water_y - FL['skinUnderM'])
    trunk_pitch = solve(back_over, -most, most)
    turned = pitches(head_pitch, trunk_pitch)
    pose = pose_of(nose_up, turned)
    posed = [held(v, bind, pose) for v, bind in zip(sh.v, sh.w)]
    by_kind, by_bone = {}, {}
    for v, p, tag, bind in zip(sh.v, posed, sh.t, sh.w):
        over = p.y - water_y
        if over <= 0: continue
        at01 = (v.z + LONG / 2) / LONG
        for rows, key in ((by_kind, tag), (by_bone, f'{tag} on {max(bind, key=bind.get)}')):
            row = rows.setdefault(key, {'points': 0, 'highestM': 0.0, 'from01': 1.0, 'to01': 0.0})
            row['points'] += 1; row['highestM'] = round(max(row['highestM'], over), 4)
            row['from01'], row['to01'] = round(min(row['from01'], at01), 3), round(max(row['to01'], at01), 3)
    joints = [(pose[SPINE[min(j, len(SPINE) - 1)]] @ Vector((0, 0, z_of(JOINTS[j])))).y for j in range(len(JOINTS))]
    return {'pose': pose, 'posed': posed, 'noseUp': nose_up, 'pitches': turned, 'joints': joints, 'byKind': by_kind, 'byBone': by_bone, 'low': min(p.y for p in posed)}

def set_pose(rig, pose):
    """Sets the bones of the skeleton in Blender as a pose has them (None: at rest), each by its name, the bone it hangs on before it."""
    for name, _, _, _ in BONES:
        pb = rig.pose.bones[name]
        rest = rig.data.bones[name].matrix_local
        pb.matrix = (TO_BLENDER @ pose[name] @ TO_BLENDER.inverted() @ rest) if pose else rest
        bpy.context.view_layer.update()

def skin_follows(skin_ob, rig, rest):
    """The proof that the file's skin does what the code says: the skeleton is set in the rest pose in Blender, and each point of the skin as Blender bends it is held against where the code's own sum puts it. Gives the farthest apart, in metres."""
    set_pose(rig, rest['pose'])
    shown = skin_ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    worst = max((shown.matrix_world @ shown.data.vertices[i].co - Vector(to_blender(p))).length for i, p in enumerate(rest['posed']))
    set_pose(rig, None)
    return worst

def render(png):
    R = PR['render']
    name = flag('view', R['view'])
    view = R['views'][name]
    sc = bpy.context.scene
    half = LONG * R['floorLengths']
    cam = bpy.data.cameras.new('view')
    ob = bpy.data.objects.new('view', cam); sc.collection.objects.link(ob); sc.camera = ob
    width, height = R['width'], R['height']
    if view.get('from') == 'sheet':
        # The sheet's own side and frame: the animal as long in the frame as on the sheet, its nose and the ground where the sheet has them, the picture the sheet's size over sheetShrink.
        W, H = SHEET['picturePx']
        width, height = W // view['sheetShrink'], H // view['sheetShrink']
        wide_m = LONG * W / (SHEET['animalToPx'] - SHEET['animalFromPx'])
        cam.type = 'ORTHO'; cam.ortho_scale = wide_m
        z = -LONG / 2 + ((W / 2 - SHEET['animalFromPx']) / W) * wide_m
        y = GROUND + ((sum(SHEET['groundPx']) / 2 - H / 2) / W) * wide_m
        look = Vector((0, y, z))
        tilt = math.radians(view['tiltDeg'])
        eye = look + Vector((-math.cos(tilt), math.sin(tilt), 0)) * view['backM']
        flat_plane('floor', GROUND, R['floor'], half, 1)
        if view.get('tailYawDeg'): set_pose(RIG, curved(view['tailYawDeg'], view.get('headYawDeg', 0.0)))
    elif view.get('from') == 'meeting':
        m = MEET
        eye, look = m['eye'], m['look']
        cam.sensor_fit = 'VERTICAL'; cam.angle_y = math.radians(m['fovDeg'])
        flat_plane('bed', m['bedY'], R['floor'], half, 1)
        flat_plane('water', m['waterY'], view['water'], half, view['waterRough01'])
        # The animal lies in its rest pose in the water: the bones are set, each by its name, as the rig will set them, and the skin follows.
        set_pose(RIG, REST['pose'])
        print(f"{UNIT}: the meeting: the stop of area {m['area']}, {m['farM']:.2f} m from the line; the eye at {tuple(round(c, 2) for c in eye)} in the animal's frame; the water {m['waterY']:.2f} m over the animal's middle; fov {m['fovDeg']}")
    elif view.get('from') == 'head':
        # Round the head, by angles: the look rests on the skull's top between the eyes; the eye of the view stands backM from it, awayDeg off the way the nose points (toward the animal's +x side) and upDeg over the ground.
        cam.lens = view['lensMm']
        look = top_at(SHEET['eyeAt01'], 0.0)
        away, up = math.radians(view['awayDeg']), math.radians(view['upDeg'])
        eye = look + Vector((math.cos(up) * math.sin(away), math.sin(up), -math.cos(up) * math.cos(away))) * view['backM']
        flat_plane('floor', GROUND, R['floor'], half, 1)
    else:
        cam.lens = view['lensMm']
        eye, look = Vector(view['eyeAt']), Vector(view['lookAt'])
        flat_plane('floor', GROUND, R['floor'], half, 1)
    eye, look = Vector(to_blender(eye)), Vector(to_blender(look))
    ob.location = eye
    ob.rotation_euler = (look - eye).to_track_quat('-Z', 'Y').to_euler()
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = R['sunStrength']; sun.angle = math.radians(R['sunWideDeg'])
    so = bpy.data.objects.new('sun', sun); so.rotation_euler = [math.radians(d) for d in view.get('sunDeg', R['sunDeg'])]; sc.collection.objects.link(so)
    world = bpy.data.worlds.new('sky'); world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (*R['skyColour'], 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = R['sky']
    sc.world = world
    sheet = flag('sheet')
    if sheet:
        # The working render wears a colour sheet, laid as the look lays it: repeating, by the skin's UVs. Only the render: the file was written before and holds no picture.
        tree = bpy.data.materials[MATERIAL].node_tree
        tex = tree.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(os.path.abspath(sheet)); tex.extension = 'REPEAT'
        tree.links.new(tex.outputs['Color'], tree.nodes['Principled BSDF'].inputs['Base Color'])
        if flag('tone') and R.get('tone'):
            # The working render wears what the file holds, as the look will lay it: the sheet's colour times the point's tone,
            # darkened where the masks' green says wet, and smoother there.
            T = R['tone']
            bsdf = tree.nodes['Principled BSDF']
            tone = tree.nodes.new('ShaderNodeAttribute'); tone.attribute_name = HIDE['attribute']
            masks = tree.nodes.new('ShaderNodeAttribute'); masks.attribute_name = HIDE['masks']
            green = tree.nodes.new('ShaderNodeSeparateColor'); tree.links.new(masks.outputs['Color'], green.inputs['Color'])
            wet = tree.nodes.new('ShaderNodeMapRange')
            for name, v in (('From Min', 0.0), ('From Max', 1.0), ('To Min', 1.0), ('To Max', 1.0 - T['wetDark01'])): wet.inputs[name].default_value = v
            tree.links.new(green.outputs['Green'], wet.inputs['Value'])
            both = tree.nodes.new('ShaderNodeMath'); both.operation = 'MULTIPLY'
            tree.links.new(tone.outputs['Fac'], both.inputs[0]); tree.links.new(wet.outputs['Result'], both.inputs[1])
            toned = tree.nodes.new('ShaderNodeVectorMath'); toned.operation = 'SCALE'
            tree.links.new(tex.outputs['Color'], toned.inputs[0]); tree.links.new(both.outputs['Value'], toned.inputs['Scale'])
            # The tint, as the look lays it: the colour times a mix from white to the look's second tint by the point's number (hide.tint).
            if HIDE.get('tint') and 'secondTint' in T:
                by = tree.nodes.new('ShaderNodeAttribute'); by.attribute_name = HIDE['tint']['attribute']
                tan = tree.nodes.new('ShaderNodeMix'); tan.data_type = 'RGBA'
                tan.inputs[6].default_value = (1, 1, 1, 1); tan.inputs[7].default_value = (*T['secondTint'], 1)
                tree.links.new(by.outputs['Fac'], tan.inputs[0])
                tinted = tree.nodes.new('ShaderNodeVectorMath'); tinted.operation = 'MULTIPLY'
                tree.links.new(toned.outputs['Vector'], tinted.inputs[0]); tree.links.new(tan.outputs[2], tinted.inputs[1])
                toned = tinted
            tree.links.new(toned.outputs['Vector'], bsdf.inputs['Base Color'])
            # The flecks, for the take's picture only: where the masks' red says moss, the colour goes toward a green (in the page the look draws the moss itself).
            if 'mossColour' in T:
                moss = tree.nodes.new('ShaderNodeMix'); moss.data_type = 'RGBA'
                moss.inputs[7].default_value = (*T['mossColour'], 1)
                tree.links.new(green.outputs['Red'], moss.inputs[0]); tree.links.new(toned.outputs['Vector'], moss.inputs[6])
                tree.links.new(moss.outputs[2], bsdf.inputs['Base Color'])
            rough = tree.nodes.new('ShaderNodeMapRange')
            for name, v in (('From Min', 0.0), ('From Max', 1.0), ('To Min', T['rough01']), ('To Max', T['wetRough01'])): rough.inputs[name].default_value = v
            tree.links.new(green.outputs['Green'], rough.inputs['Value']); tree.links.new(rough.outputs['Result'], bsdf.inputs['Roughness'])
        relief = flag('relief')
        if relief:
            high = tree.nodes.new('ShaderNodeTexImage'); high.image = bpy.data.images.load(os.path.abspath(relief)); high.image.colorspace_settings.name = 'Non-Color'; high.extension = 'REPEAT'
            bump = tree.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = R['sheetBump01']; bump.inputs['Distance'].default_value = R['sheetReliefM']
            tree.links.new(high.outputs['Color'], bump.inputs['Height']); tree.links.new(bump.outputs['Normal'], tree.nodes['Principled BSDF'].inputs['Normal'])
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(flag('samples', R['samples'])); sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = width, height, 100
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = os.path.abspath(png)
    bpy.ops.render.render(write_still=True)

SKIN, BONES = build()
SKIN_OB, RIG = make_objects(SKIN, BONES)
MEET = meeting()
REST = afloat(SKIN, MEET['waterY'])
out = flag('out')
if out:
    file = export([SKIN_OB, RIG], os.path.abspath(out))
    apart = skin_follows(SKIN_OB, RIG, REST)
    HELD = file_bones(file)
    HIDE_HELD = file_hide(file)
    for row in HIDE_HELD:
        if 'tone' not in row or 'masks' not in row or row['tone']['count'] != row['points'] or row['masks']['count'] != row['points']:
            raise RuntimeError(f"the file does not hold the hide's tone and the look's masks on every point of {row['material']}: {row}")
    if HELD['skins'] != 1 or HELD['meshes'] != 1 or not HELD['outerStill'] or sorted(HELD['bones']) != sorted(name for name, _, _, _ in BONES):
        raise RuntimeError(f"the file is not one skin over the skeleton built: {HELD['skins']} skins, {HELD['meshes']} meshes, bones {sorted(HELD['bones'])}, what the skeleton hangs on stands still: {HELD['outerStill']}")
    # The rest places the file holds are those the script built: each bone's head, through the bones it hangs on.
    def stands(name): return (stands(HELD['bones'][name]['on']) if HELD['bones'][name]['on'] else Matrix.Identity(4)) @ Matrix.Translation(Vector(HELD['bones'][name]['p'])) @ Quaternion((HELD['bones'][name]['q'][3], *HELD['bones'][name]['q'][:3])).to_matrix().to_4x4()
    off = max((stands(name).to_translation() - head).length for name, head, _, _ in BONES)
    # What the rig needs of the file and cannot read on the page: each bone, the bone it hangs on, where its two ends stand in the animal's frame at rest; and the rest pose in the water.
    rnd = lambda v: [round(c, 5) for c in v]
    json.dump({'skin': UNIT, 'skeleton': SK['name'], 'material': HELD['materials'],
               # The hide as the file holds it, read back from it: the attribute of the tone and that of the look's masks by their names in the file,
               # and for each material the tone's least and most and the most of the wet.
               'hide': {'tone': HIDE['attribute'], 'masks': MASKS_IN_FILE, 'by': [{'material': row['material'], 'toneFrom': round(row['tone']['least'], 4), 'toneTo': round(row['tone']['most'], 4), 'wetMost': round(row['masks']['greenMost'], 4), 'mossShare': math.ceil(1e4 * row['masks']['redOver'] / row['points']) / 1e4} for row in HIDE_HELD]},
               'bones': [{'name': name, 'on': parent, 'head': rnd(head), 'tail': rnd(tail), 'rest': {'p': HELD['bones'][name]['p'], 'q': HELD['bones'][name]['q']}} for name, head, tail, parent in BONES],
               'afloat': {'noseUpM': round(REST['noseUp'], 4), 'pitchDeg': {name: round(math.degrees(a), 3) for name, a in zip(SPINE, REST['pitches'])}, 'jointsUpM': [round(u, 4) for u in REST['joints']], 'bones': bones_for_the_page(HELD['bones'], REST['pose']),
                          'waterOverMiddleM': round(MEET['waterY'], 4), 'dry': REST['byBone'], 'skinFollowsWithinM': round(apart, 6)}},
              open(os.path.join(os.path.abspath(out), f'{UNIT}.skeleton.json'), 'w', encoding='utf8'), indent=2)
    low_high = [(min(v[i] for v in SKIN.v), max(v[i] for v in SKIN.v)) for i in range(3)]
    spans = [b - a for a, b in low_high]
    half = (WIDE / 2, SOLID_TALL / 2, LONG / 2)
    past = [max(0.0, -half[i] - low_high[i][0], low_high[i][1] - half[i]) for i in range(3)]
    two = sum(1 for bind in SKIN.w if len([w for w in bind.values() if w > 0]) > 1)
    print(f'{UNIT}: {file}, {os.path.getsize(file)} bytes: one skin of {len(SKIN.v)} points and {SKIN.tris()} triangles over a skeleton of {len(BONES)} bones ({", ".join(name for name, _, _, _ in BONES)}); {two} points are held by two bones, the rest by one; the solid of world/layout.json is {WIDE} x {SOLID_TALL} x {LONG} m, the points built span {spans[0]:.3f} x {spans[1]:.3f} x {spans[2]:.3f} m and pass it by {past[0]:.3f} m to a side, {past[1]:.3f} m up or down and {past[2]:.3f} m along; the spine\'s line (the bones of the spine at rest) lies on the solid\'s middle line, from end to end of it')
    print(f"{UNIT}: afloat, set in the skeleton: the nose lifted {REST['noseUp']:+.3f} m; the bones pitched, the front end over the rear, by {', '.join(f'{name} {math.degrees(a):.2f}' for name, a in zip(SPINE, REST['pitches']))} degrees; the joints stand, from the nose to the tip of the tail, {', '.join(f'{u:+.3f}' for u in REST['joints'])} m over the animal's middle at rest; the water stands {MEET['waterY']:+.3f} m over it and the bed {MEET['bedY']:+.3f} m; the lowest point lies {REST['low'] - MEET['bedY']:+.3f} m over the bed")
    print(f"{UNIT}: read back from the file: {HELD['skins']} skin on {HELD['meshes']} mesh, material {', '.join(HELD['materials'])}, {len(HELD['bones'])} joints, each named as built and hung on the bone built for it: {all(HELD['bones'][name]['on'] == parent for name, _, _, parent in BONES)}; each bone's rest place in the file lies within {off * 1000:.3f} mm of the head the script built")
    print(f"{UNIT}: afloat: the skin as Blender bends it under that pose lies within {apart * 1000:.3f} mm of where the code's sum puts each of its {len(SKIN.v)} points")
    DRAWN = drawn_out(SKIN)
    print(f"{UNIT}: the sheet on the skin: by kind, the area in square metres and the share of it on which a tile is drawn out more than {UVS['drawnOutOver']} times as long as wide: " + ', '.join(f'{tag} {area} m2 {share:.3f}' for tag, (area, share) in DRAWN[0].items()) + f'; of the skin, by tenths of the length from the nose: {DRAWN[1]}')
    for tag in sorted(set(SKIN.t)):
        row = REST['byKind'].get(tag)
        print(f"{UNIT}: afloat: {tag}: " + (f"{row['points']} points dry, the highest {row['highestM'] * 1000:.0f} mm over the water, from {row['from01']} to {row['to01']} of the length" if row else 'wholly under the water'))
    print(f"{UNIT}: afloat: dry, by kind and bone: " + ', '.join(f"{name} ({row['points']} points, to {row['highestM'] * 1000:.0f} mm, {row['from01']} to {row['to01']})" for name, row in REST['byBone'].items()) + '; nothing else is dry')
if out:
    for row in HIDE_HELD:
        print(f"{UNIT}: the hide in the file: {row['material']}: {row['points']} points; {HIDE['attribute']} {row['tone']['type']} of component {row['tone']['component']}, from {row['tone']['least']:.3f} to {row['tone']['most']:.3f}; {MASKS_IN_FILE} {row['masks']['type']} of component {row['masks']['component']}{' normalised' if row['masks']['normalized'] else ''}: red at most {row['masks']['redMost']:.3f}, green {row['masks']['greenLeast']:.3f} to {row['masks']['greenMost']:.3f}, blue at least {row['masks']['blueLeast']:.3f}")
        if 'tint' in row: print(f"{UNIT}: the tint in the file: {HIDE['tint']['attribute']} {row['tint']['type']} of component {row['tint']['component']} on {row['tint']['count']} points, from {row['tint']['least']:.3f} to {row['tint']['most']:.3f}; over 0 on {row['tint']['over0']}, over 0.5 on {row['tint']['overHalf']}")
if flag('render'): render(flag('render')); print(f'{UNIT}: render {flag("render")}')
