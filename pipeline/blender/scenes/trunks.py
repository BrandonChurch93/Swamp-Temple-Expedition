# The shape of a giant buttressed trunk that stands in the fog (kit/02-SUBJECT.md, Backdrop and environment: "giant buttressed
# trunks all round, their crowns out of sight, far trunks as flat grey shapes"; the lead's note n2150 of Dec 3, 2026, 11:53 PM MT,
# point 3; look_builder's two wishes of 12:00 AM MT, Dec 4: "the buttress fins wide at the water" and "no crown, no branch under
# the top (the top goes into the canopy's dark)"). One shape, read by two scripts: the rows that stand as the gate's dressing
# (pipeline/blender/gate/build.py) and the one file of shapes that look_builder's far trunks beyond the areas read
# (pipeline/blender/scenes/far_trunks.py). Plain Python: no number of the world stands here; each comes in from the caller's data.
import math

def trunk(rng, P, R, H, under):
    """A trunk about its own middle line: rings of points (x, y, z), y measured from the water, with their normals and their
    places on the bark's sheet. R: its half-width above its foot. H: its height over the water. under: how far its foot goes
    under the water. P: the numbers of the shape (the caller's data; ringsOverWaterM and the fins' heights are given for a
    trunk ofHeightM tall and are drawn out with H)."""
    k = H / P['ofHeightM']; ys = [-under] + [h * k for h in P['ringsOverWaterM']]
    fins = rng.randint(*P['fins']); at = rng.uniform(0, 2 * math.pi)
    fin = sorted((at + (i + rng.uniform(-P['finStray'], P['finStray'])) * 2 * math.pi / fins, rng.uniform(*P['finStrength']), rng.uniform(*P['finHeightM']) * k) for i in range(fins))
    wide = rng.uniform(*P['finWide']); la = rng.uniform(0, 2 * math.pi); lean = rng.uniform(*P['leanOfWidth']) * R; ph = [rng.uniform(0, 2 * math.pi) for _ in range(4)]
    twist = rng.uniform(-P['finTwist'], P['finTwist']); th = sum(f[2] for f in fin) / fins
    # A trunk that stands aslant from its foot up (tiltOfHeight, where the caller's data has it: how far it stands off its foot for each metre of height, to one side).
    # It is drawn last and only where the key stands, so that a caller without it gets the shapes it had.
    tilt = rng.uniform(*P['tiltOfHeight']) if 'tiltOfHeight' in P else 0.0; ta = rng.uniform(0, 2 * math.pi) if 'tiltOfHeight' in P else 0.0
    # The points round a ring stand where the fins are: one on each fin's ridge, one on each of its flanks, one in each valley between two fins. So a fin is a blade, not a swelling.
    angles = []
    for i, (fa, fs, fh) in enumerate(fin):
        gap = (fin[(i + 1) % fins][0] - fa) % (2 * math.pi) or 2 * math.pi; back = (fa - fin[i - 1][0]) % (2 * math.pi) or 2 * math.pi
        angles += [fa - min(P['finHalfWidthRad'], back * P['finMostOfGap']), fa, fa + min(P['finHalfWidthRad'], gap * P['finMostOfGap']), fa + gap / 2]
    n = len(angles)
    def at_(i, j):
        y = ys[i]; a0 = angles[j % n]; q = max(y, 0.0) / H; a = a0 + twist * (1 - math.exp(-max(y, 0.0) / th))
        core = R * (1 - (1 - P['topOfWidth']) * q ** P['taperPow'])
        out = 0.0
        for fa, fs, fh in fin:
            dlt = (a0 - fa + math.pi) % (2 * math.pi) - math.pi
            out += fs * math.exp(-(dlt / P['finHalfWidthRad']) ** 2) * (math.exp(-max(y, 0.0) / fh) + P['finUnderWater'] * (min(-y, under) / max(under, 1e-6) if y < 0 else 0.0))
        r = core * (1 + wide * out) * (1 + P['lump'] * (math.sin(3 * a + ph[0] + 5 * q) * 0.6 + math.sin(7 * a + ph[1] - 9 * q) * 0.4))
        cx = math.cos(la) * lean * q * q + P['wanderOfWidth'] * R * math.sin(ph[2] + 6 * q) + math.cos(ta) * tilt * max(y, 0.0); cz = math.sin(la) * lean * q * q + P['wanderOfWidth'] * R * math.sin(ph[3] + 5 * q) + math.sin(ta) * tilt * max(y, 0.0)
        return (cx + r * math.cos(a), y, cz + r * math.sin(a))
    rows = [[at_(i, j) for j in range(n + 1)] for i in range(len(ys))]
    def sub(a, b): return (a[0] - b[0], a[1] - b[1], a[2] - b[2])
    normals = []
    for i in range(len(ys)):
        row = []
        for j in range(n + 1):
            da = sub(rows[i][(j + 1) % n], rows[i][(j - 1) % n]); dy = sub(rows[min(i + 1, len(ys) - 1)][j], rows[max(i - 1, 0)][j])
            nx, ny, nz_ = dy[1] * da[2] - dy[2] * da[1], dy[2] * da[0] - dy[0] * da[2], dy[0] * da[1] - dy[1] * da[0]; ln = math.sqrt(nx * nx + ny * ny + nz_ * nz_) or 1.0
            row.append((nx / ln, ny / ln, nz_ / ln))
        normals.append(row)
    uv = [[(P['sheetAround'] * j / n, P['sheetUpPerM'] * P['ofHeightM'] * (ys[i] / H)) for j in range(n + 1)] for i in range(len(ys))]
    reach = R * (1 + wide * max(fs for _, fs, _ in fin))
    return {'rows': rows, 'normals': normals, 'uv': uv, 'reach': reach, 'fins': fins, 'around': n}

def triangles(rings, around):
    """The triangles of a trunk's skin, by the numbers of its points row after row, wound so that each faces outward. The top stays open: it lies over every view."""
    w = around + 1; out = []
    for i in range(rings - 1):
        for j in range(around):
            a, b, c, d = i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j
            out += [(a, d, c), (a, c, b)]
    return out
