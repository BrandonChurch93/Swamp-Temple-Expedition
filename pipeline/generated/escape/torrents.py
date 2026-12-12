# The torrents through the side walls of the hall as a made file, by a plain script: no Blender, numpy alone.
# The deputy's note n4379 of Dec 12, 2026, 12:31 AM MT, point 2: "A new made file for the stand-in's, by your plain
# script: against S13 a thick torn mass of brown-tan water from each wall, layered and streaked, on the three arcs".
#
# What it makes, from pipeline/generated/escape/torrents.json (the recipe) and config/showcase.json (the lips, the
# pull): for each wall a few sheets of water one over the other, three on each of the three arcs, each torn into
# streaks toward the floor; tongues of water thrown off them; low mounds of churn where they land. One mesh, the
# look's row `torrent-water`, with the attributes the stand-in's file has (_TINT, _FLOW, COLOR_0 as the look's masks).
#
# Run from the repo's root:
#   python3 -B pipeline/generated/escape/torrents.py --dry     counts and measures only, writes nothing
#   python3 -B pipeline/generated/escape/torrents.py           writes both sets' files and their tables
# Two runs write the same bytes: every number that is drawn comes from the recipe's seed through the small generator
# below, never from the clock.
import hashlib, json, math, struct, sys
import numpy as np

ROOT = '.'
RECIPE = 'pipeline/generated/escape/torrents.json'
G = lambda path: json.load(open(f'{ROOT}/{path}'))


class Draws:
    """Numbers in [0, 1) from a seed, the same on every machine (a linear congruential generator of 64 bits)."""
    def __init__(self, seed): self.s = (seed * 2654435761 + 1013904223) % (1 << 64)
    def one(self):
        self.s = (self.s * 6364136223846793005 + 1442695040888963407) % (1 << 64)
        return (self.s >> 11) / float(1 << 53)
    def between(self, a, b): return a + (b - a) * self.one()


def streaks(draws, u, v, across, down, n=5):
    """A field in about -1..1 over a sheet that changes fast across it (u) and slowly down it (v): streaks along the flow."""
    out = np.zeros_like(u); total = 0.0
    for i in range(n):
        fu = draws.between(across[0], across[1]); fv = draws.between(down[0], down[1]); w = 1.0 / (1 + 0.6 * i)
        p1, p2, p3 = draws.one(), draws.one(), draws.one()
        out += w * np.sin(2 * math.pi * (fu * u + p1) + 1.3 * np.sin(2 * math.pi * (fv * v + p2))) * (0.65 + 0.35 * np.sin(2 * math.pi * (0.7 * fv * v + p3)))
        total += w
    return out / total


class Mesh:
    def __init__(self): self.p, self.n, self.uv, self.tan, self.tint, self.flow, self.open, self.tri = [], [], [], [], [], [], [], []; self.count = 0
    def add(self, p, n, uv, tan, tint, flow, open_, tri):
        self.p.append(p); self.n.append(n); self.uv.append(uv); self.tan.append(tan); self.tint.append(tint); self.flow.append(flow); self.open.append(open_)
        self.tri.append(tri + self.count); self.count += len(p)


def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def keep_used(points_shape, cells_kept, rows, cols):
    """The triangles of the kept squares of a grid and the points they use, renumbered."""
    idx = np.arange(rows * cols).reshape(rows, cols)
    a, b, c, d = idx[:-1, :-1][cells_kept], idx[:-1, 1:][cells_kept], idx[1:, :-1][cells_kept], idx[1:, 1:][cells_kept]
    tri = np.concatenate([np.stack([a, c, b], 1), np.stack([b, c, d], 1)])
    used = np.unique(tri); renum = -np.ones(rows * cols, dtype=np.int64); renum[used] = np.arange(len(used))
    return used, renum[tri]


def hangs_from_top(kept):
    """Of the kept squares of a sheet, those that hang on its lip through kept squares (side by side or one under the other)."""
    rows, cols = kept.shape; seen = np.zeros_like(kept); stack = [(0, c) for c in range(cols) if kept[0, c]]
    for cell in stack: seen[cell] = True
    while stack:
        r, c = stack.pop()
        for rr, cc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= rr < rows and 0 <= cc < cols and kept[rr, cc] and not seen[rr, cc]: seen[rr, cc] = True; stack.append((rr, cc))
    return seen


def build(recipe, config, layout, tier, seed):
    t = config['units']['escape']['build']['torrents']; g = t['pullMps2']; s = recipe['sets'][tier]
    speeds = recipe['arcs']['speedsMps']; sh = recipe['sheets']; tg = recipe['tongues']; md = recipe['mounds']; ti = recipe['tint']; op = recipe['open']
    hall = next(a for a in layout['areas'] if a['unit'] == 'roots'); mid = (hall['bounds']['min'][0] + hall['bounds']['max'][0]) / 2; floor = hall['floor_y']
    clear = recipe['wayClearM']; mesh = Mesh(); told = {'sheets': 0, 'tongues': 0, 'mounds': 0, 'each': []}
    for side in ('left', 'right'):
        lip = t['lips'][side]; xw = lip['min'][0]; m = 1.0 if xw < mid else -1.0  # the way the water runs along x
        y0, y1, z0, z1 = lip['min'][1], lip['max'][1], lip['min'][2], lip['max'][2]; zc, wide = (z0 + z1) / 2, z1 - z0
        draws = Draws(seed * 31 + (1 if side == 'left' else 2)); n = sh['aWall']; hosts = []
        for k in range(n):
            arc = len(speeds) - 1 - (k % len(speeds)); v0 = speeds[arc]; yl = y0 + (y1 - y0) * k / (n - 1); rank = k / (n - 1)
            T = math.sqrt(2 * (yl - floor) / g); ns = sh['strands']; c = s['across'] // ns; rows, cols = s['down'] + 1, ns * c
            # The strands of this sheet, drawn the same in every set: where each begins across the lip, where the slit beside it opens,
            # where it ends, how proud of the sheet it stands, how far it strays, how pale its crest is.
            cut = np.array([0.0] + sorted((i + draws.between(-0.32, 0.32)) / ns for i in range(1, ns)) + [1.0])
            slit = np.array([draws.between(sh['tornFrom01'][0], sh['tornFrom01'][1]) for _ in range(ns - 1)])
            short = np.array([draws.one() ** 2 for _ in range(ns)]); proud = np.array([draws.between(sh['ridgeM'][0], sh['ridgeM'][1]) for _ in range(ns)])
            sway = np.array([draws.between(-1, 1) for _ in range(ns)]); pale = np.array([draws.between(0.25, 1.0) for _ in range(ns)])
            # No strand runs on past the walker's way or into the floor: it ends before.
            cap = min(1.0, (abs(xw - mid) - clear - 0.04) / (v0 * (1 + sh['strayMps01']) * T), math.sqrt(1 - 0.05 / (yl - floor)))
            early = np.array([draws.one() for _ in range(ns)]); stop = np.array([draws.between(sh['endsEarly01'][0], sh['endsEarly01'][1]) for _ in range(ns)]); turn = np.array([draws.one() for _ in range(ns)])
            if arc == len(speeds) - 1: slit = np.maximum(slit, sh['bodyWhole01']); early = early * 0 + 1  # the inmost arc's sheets are the body: whole nearly to the floor
            ends = np.minimum(np.where(early < sh['early01'], stop, 1 - sh['raggedEnd01'] * short), cap)  # some strands end in the air, broken off
            i_of = np.arange(cols) // c; sloc = (np.arange(cols) % c) / (c - 1); rnd = (1 - (2 * sloc - 1) ** 2)[None, :]  # 1 on a strand's crest, 0 at its edges
            q = np.linspace(0, 1, rows)[:, None].repeat(cols, 1); gap = sh['slitM'] / wide
            lo = cut[:-1] + np.where(np.arange(ns) > 0, gap / 2, 0); hi = cut[1:] - np.where(np.arange(ns) < ns - 1, gap / 2, 0); w = hi - lo
            sl = np.concatenate([[sh['tornFrom01'][1]], slit]); sr = np.concatenate([slit, [sh['tornFrom01'][1]]])
            h = lambda q0: np.clip((q - q0[i_of][None, :]) / (1 - q0[i_of][None, :]), 0, 1) ** sh['narrowPow']
            hl, hr = h(sl), h(sr); thin = (w[i_of] * 0.5 * (1 - sh['endWidth01']))[None, :]
            left = lo[i_of][None, :] + thin * hl; right = hi[i_of][None, :] - thin * hr
            u = left + (right - left) * sloc[None, :] + (sh['swayM'] / wide) * sway[i_of][None, :] * np.maximum(hl, hr) * q * np.sin(2 * math.pi * (sh['swayTurns'] * q + turn[i_of][None, :]))
            tau = q * ends[i_of][None, :] * (1 - sh['tip01'] * (1 - rnd)); tt = tau * T
            fan = sh['fan01'][0] + (sh['fan01'][1] - sh['fan01'][0]) * (0.8 * rank + 0.2 * draws.one())
            vcol = v0 * (1 + sh['strayMps01'] * streaks(draws, u[:1], u[:1] * 0, (3, 9), (0, 0), 3))
            calm = 1 - 0.85 * np.clip((tau - 0.75) / 0.25, 0, 1)  # the toss dies toward the floor, so the feet stand where the arcs land
            toss = sh['tossM'] * (0.7 + 0.3 * rank) * tau ** 1.2 * calm * streaks(draws, u, tau, (2, 7), (0.5, 2.0))
            L = np.hypot(vcol, g * tt)
            x = xw + m * vcol * tt + toss * (m * g * tt / L)
            y = np.minimum(yl - 0.5 * g * tt * tt + toss * (vcol / L), y1)
            z = zc + (u - 0.5) * wide * (1 + fan * tau ** 1.2) + 0.03 * tau * streaks(draws, u, tau, (2, 6), (1, 3), 3)
            # Round at its two edges: there a sheet bends in to the inmost arc, so the layers close into one body seen from the hall's end.
            if k > 0:
                e = np.clip((np.abs(2 * u - 1) - sh['wrapFrom01']) / (1 - sh['wrapFrom01']), 0, 1); e = e * e * (3 - 2 * e) * np.clip(tau / 0.15, 0, 1) * sh['wrap01']
                tin = tau * math.sqrt(2 * (y0 - floor) / g)
                x = x + (xw + m * speeds[-1] * tin - x) * e; y = y + (y0 - 0.5 * g * tin * tin - y) * e
            # Each strand stands proud of its sheet along its crest, as a rope of water does: nothing at the lip, less where it has grown thin.
            out = np.stack([m * g * tt / L, vcol / L + 0 * tt, 0 * tt], -1)
            width01 = 1 - (1 - sh['endWidth01']) * 0.5 * (hl + hr); rise = proud[i_of][None, :] * rnd * np.clip(tau / 0.1, 0, 1) * width01
            P = np.stack([x, y, z], -1) + out * rise[..., None]
            P[..., 1] = np.minimum(P[..., 1], y1)  # never over the lip's top
            x, y, z = P[..., 0], P[..., 1], P[..., 2]
            # Torn: the slit beside a strand opens at its own place down the fall and widens to the floor; the strands end ragged.
            ok = lambda a: np.minimum(np.minimum(a[:-1, :-1], a[:-1, 1:]), np.minimum(a[1:, :-1], a[1:, 1:]))
            inside = ok(((np.abs(x - mid) >= clear) & (y >= floor + 0.02)).astype(float)) > 0
            between = (np.arange(cols - 1) % c) == c - 1; opens = np.concatenate([slit, [1.0]])[np.arange(cols - 1) // c]
            kept = (~between[None, :] | (q[1:, :-1] <= opens[None, :])) & inside
            kept = hangs_from_top(kept)
            # The sheet's own directions: down the flow; the face's way out of the mass, leaning off a strand's crest to its edges.
            fine = streaks(draws, u, tau, (17, 41), (0.5, 2.0))
            dv = np.gradient(P, axis=0); lean = (sh['round'] * (2 * sloc - 1)[None, :] + sh['roundFine'] * fine) * np.clip(tau / 0.1, 0, 1)
            nrm = unit(out + np.stack([0 * lean, 0 * lean, lean], -1))
            along = np.concatenate([np.zeros((1, cols)), np.cumsum(np.linalg.norm(P[1:] - P[:-1], axis=-1), axis=0)])
            edge = np.maximum(hl * (1 - sloc[None, :]), hr * sloc[None, :])
            tint = np.clip((ti['atLip'] + ti['downFall'] * tau ** 1.3 + ti['crest'] * rnd * pale[i_of][None, :] * (0.3 + 0.7 * tau) + ti['fine'] * fine + ti['tornEdge'] * edge) * (0.75 + 0.25 * rank), 0, 1)
            open_ = np.clip((op['inmost'] + (op['sheetMost'] - op['inmost']) * rank) * (1 - op['furrow'] * (1 - rnd)) + 0 * tau, 0.05, 1)
            used, tri = keep_used(P.shape, kept, rows, cols); flat = lambda a: a.reshape(rows * cols, -1)[used]
            mesh.add(flat(P), flat(nrm), flat(np.stack([u, tau], -1)), np.concatenate([flat(unit(dv)), np.ones((len(used), 1))], 1), flat(tint)[:, 0], flat(np.stack([z, along], -1)), flat(open_)[:, 0], tri)
            told['sheets'] += 1; hosts.append((arc, v0, yl, T, fan, rank))
        # Shreds: lengths of torn water in the air, each a round rope on a flight of its own. Most ride on or near the arcs and
        # cross one another; some fall slower, nearer the wall, the body behind the arcs; some are thrown up and out from the foot.
        reach = [speeds[a] * math.sqrt(2 * ((y0 + y1) / 2 - floor) / g) for a in range(len(speeds))]
        made = 0; pull = np.array([0.0, -g, 0.0])
        while made < tg['aWall']:
            kind = draws.one(); r0 = draws.between(tg['radiusM'][0], tg['radiusM'][1])
            wob = draws.between(0, tg['wobbleM']); turns = draws.between(0.6, 2.2); ph = draws.one()
            if kind < tg['splash01']:
                start = np.array([xw + m * draws.between(min(reach) - 0.5, max(reach) + 0.15), floor + 0.04 + r0, zc + draws.between(-0.5, 0.5) * wide * (1 + sh['fan01'][1]) * 1.25])
                ang = draws.between(-1.3, 1.3); flatv = draws.between(tg['splashOutMps'][0], tg['splashOutMps'][1])
                vel = np.array([m * flatv * math.cos(ang), draws.between(tg['splashUpMps'][0], tg['splashUpMps'][1]), flatv * math.sin(ang)])
                ta = draws.between(0.0, 0.08); last = draws.between(tg['splashS'][0], tg['splashS'][1]); t0, t1 = ti['splash']
            else:
                slow = kind < tg['splash01'] + tg['inner01']; onArc = speeds[int(draws.one() * len(speeds)) % len(speeds)] + draws.between(-tg['offArcMps'], tg['offArcMps'])
                v = draws.between(tg['innerMps'][0], tg['innerMps'][1]) if slow else onArc
                yl = draws.between(y0, y1); T = math.sqrt(2 * (yl - floor) / g)
                start = np.array([xw, yl, zc + draws.between(-0.5, 0.5) * wide * 1.15]); vel = np.array([m * v, 0.0, draws.between(-tg['sideMps'], tg['sideMps'])])
                ta = draws.between(tg['from01'][0], tg['from01'][1]) * T; last = draws.between(tg['length01'][0], tg['length01'][1]) * T; t0, t1 = ti['tongue']
            # Whether the shred may stand is asked of its whole flight at nine places, the same in every set, so both sets hold the same shreds.
            qa = np.linspace(0, 1, 9); tq = ta + qa * last; ca = start[None, :] + vel[None, :] * tq[:, None] + 0.5 * pull[None, :] * (tq ** 2)[:, None]
            if (np.abs(ca[:, 0] - mid) < clear + r0 + 0.03).any() or (ca[:, 1] < floor + 0.03 + r0).any() or (ca[:, 1] > y1 - r0 - 0.01).any() or (np.abs(ca[:, 0] - xw) < 0.05 + r0).any(): continue
            steps, sides_ = s['tongueSteps'], s['shredSides']; q = np.linspace(0, 1, steps + 1); tq = ta + q * last
            centre = start[None, :] + vel[None, :] * tq[:, None] + 0.5 * pull[None, :] * (tq ** 2)[:, None]
            centre[:, 2] += wob * np.sin(2 * math.pi * (turns * q + ph)) * np.sin(math.pi * q)
            run = unit(vel[None, :] + pull[None, :] * tq[:, None]); a = unit(np.cross(run, np.array([0.0, 0.0, 1.0])[None, :])); b = np.cross(run, a)
            rad = r0 * (0.1 + 0.9 * np.sin(math.pi * q) ** 0.8); phi = np.linspace(0, 2 * math.pi, sides_, endpoint=False)
            nrm = np.cos(phi)[None, :, None] * a[:, None, :] + np.sin(phi)[None, :, None] * b[:, None, :]  # steps+1 by sides by 3
            P = centre[:, None, :] + rad[:, None, None] * nrm; qq = q[:, None].repeat(sides_, 1)
            tint = np.clip(t0 + (t1 - t0) * qq ** 1.5 + 0.5 * ti['crest'] * np.maximum(nrm[..., 1], 0), 0, 1)
            open_ = np.clip(op['under'] + (1 - op['under']) * (0.5 + 0.5 * nrm[..., 1]), 0.05, 1)
            along = np.concatenate([[0.0], np.cumsum(np.linalg.norm(centre[1:] - centre[:-1], axis=-1))]) + 3.0 * ph
            idx = np.arange((steps + 1) * sides_).reshape(steps + 1, sides_); i0, i1 = idx[:-1], idx[1:]; j1 = np.roll(np.arange(sides_), -1)
            tri = np.concatenate([np.stack([i0, i1, i0[:, j1]], -1).reshape(-1, 3), np.stack([i0[:, j1], i1, i1[:, j1]], -1).reshape(-1, 3)])
            flat = lambda v: v.reshape((steps + 1) * sides_, -1)
            uv = np.stack([(np.arange(sides_) / sides_)[None, :].repeat(steps + 1, 0), qq], -1)
            mesh.add(flat(P), flat(nrm), flat(uv), np.concatenate([flat(run[:, None, :].repeat(sides_, 1)), np.ones(((steps + 1) * sides_, 1))], 1), flat(tint)[:, 0],
                     flat(np.stack([P[..., 2], along[:, None].repeat(sides_, 1)], -1)), flat(open_)[:, 0], tri)
            made += 1; told['tongues'] += 1
        # The boil at the foot: round humps of churn on the floor, high where the arcs land, lower and longer where it is thrown outward.
        made = 0
        while made < md['aWall']:
            r = draws.between(md['radiusM'][0], md['radiusM'][1]); h = draws.between(md['heightM'][0], md['heightM'][1]); long = draws.between(1.0, md['longMost'])
            far = draws.between(0.3, max(reach) + md['outM']); cx = xw + m * far; halfw = 0.5 * wide * (1 + sh['fan01'][1]); cz = zc + draws.between(-1, 1) * (halfw + md['outM'])
            if not (min(reach) - 0.3 <= far <= max(reach) + 0.15 and abs(cz - zc) <= halfw): h *= md['thrownLow01']  # thrown outward: lower
            if abs(cx - mid) < clear + r * long + 0.01 or far < r * long + 0.02: continue
            rings, sides = s['moundRings'], s['moundSides']; rho = np.linspace(0, 1, rings + 1)[1:]; th = np.linspace(0, 2 * math.pi, sides, endpoint=False)
            ph = [draws.one(), draws.one(), draws.one()]  # the same draws in every set, so both sets hold the same mounds
            lump = np.array([[1 + 0.14 * math.sin(2 * a + 6.28 * ph[0]) + 0.09 * math.sin(3 * a + 4 * q0 + 6.28 * ph[1]) + 0.05 * math.sin(4 * a - 3 * q0 + 6.28 * ph[2]) for a in th] for q0 in rho])
            px = cx + (rho[:, None] * np.cos(th)[None, :]) * r * long; pz = cz + (rho[:, None] * np.sin(th)[None, :]) * r
            py = floor + h * np.cos(rho[:, None] * math.pi / 2) ** 0.6 * lump; py[-1, :] = floor  # a round hump, no peak
            P = np.concatenate([np.array([[cx, floor + h, cz]]), np.stack([px, py, pz], -1).reshape(-1, 3)])
            tri = [[0, 1 + j, 1 + (j + 1) % sides] for j in range(sides)]
            for i in range(rings - 1):
                for j in range(sides):
                    a, b = 1 + i * sides + j, 1 + i * sides + (j + 1) % sides; c, d = a + sides, b + sides
                    tri += [[a, c, b], [b, c, d]]
            tri = np.array(tri); fn = np.zeros_like(P)
            for a, b, c in tri:
                f = np.cross(P[b] - P[a], P[c] - P[a]); f = f if f[1] >= 0 else -f
                fn[a] += f; fn[b] += f; fn[c] += f
            nrm = unit(fn); rr = np.concatenate([[0.0], rho[:, None].repeat(sides, 1).ravel()])
            tint = ti['mound'][1] - (ti['mound'][1] - ti['mound'][0]) * rr
            outw = unit(np.stack([P[:, 0] - cx, np.zeros(len(P)) - 0.3, P[:, 2] - cz], -1) + np.array([1e-6, 0, 0]))
            mesh.add(P, nrm, np.stack([0.5 + 0.5 * (P[:, 0] - cx) / (r * long), 0.5 + 0.5 * (P[:, 2] - cz) / r], -1), np.concatenate([outw, np.ones((len(P), 1))], 1), tint, np.stack([P[:, 2], rr * r], -1), np.full(len(P), op['mound']), tri)
            made += 1; told['mounds'] += 1
        told['each'].append({'wall': side, 'lip': lip, 'arcsMps': speeds, 'feetFromWallM': [round(v, 3) for v in reach]})
    P = np.concatenate(mesh.p).astype('<f4'); tri = np.concatenate(mesh.tri).astype('<u4')
    told.update({'triangles': int(len(tri)), 'points': int(len(P)), 'min': [round(float(v), 4) for v in P.min(0)], 'max': [round(float(v), 4) for v in P.max(0)],
                 'nearestToTheWayM': round(float(np.abs(P[:, 0] - mid).min()), 3), 'topOverTheFloorM': round(float(P[:, 1].max() - floor), 4)})
    col = np.zeros((len(P), 4), dtype='<u2'); col[:, 2] = np.round(np.concatenate(mesh.open) * 65535); col[:, 3] = 65535
    parts = [('_TINT', np.concatenate(mesh.tint).astype('<f4'), 'SCALAR', 5126), ('_FLOW', np.concatenate(mesh.flow).astype('<f4'), 'VEC2', 5126), ('POSITION', P, 'VEC3', 5126),
             ('NORMAL', np.concatenate(mesh.n).astype('<f4'), 'VEC3', 5126), ('TEXCOORD_0', np.concatenate(mesh.uv).astype('<f4'), 'VEC2', 5126),
             ('TANGENT', np.concatenate(mesh.tan).astype('<f4'), 'VEC4', 5126), ('COLOR_0', col, 'VEC4', 5123)]
    return parts, tri, told


def glb(recipe, parts, tri):
    blob = b''; views = []; accessors = []; attributes = {}
    for name, data, kind, comp in parts:
        raw = data.tobytes(); views.append({'buffer': 0, 'byteLength': len(raw), 'byteOffset': len(blob), 'target': 34962})
        acc = {'bufferView': len(views) - 1, 'componentType': comp, 'count': int(len(data)), 'type': kind}
        if name == 'COLOR_0': acc['normalized'] = True
        if name == 'POSITION': acc['max'] = [float(v) for v in data.max(0)]; acc['min'] = [float(v) for v in data.min(0)]
        attributes[name] = len(accessors); accessors.append(acc); blob += raw + b'\0' * (-len(raw) % 4)
    raw = tri.tobytes(); views.append({'buffer': 0, 'byteLength': len(raw), 'byteOffset': len(blob), 'target': 34963})
    accessors.append({'bufferView': len(views) - 1, 'componentType': 5125, 'count': int(tri.size), 'type': 'SCALAR'}); blob += raw
    name = f"{recipe['part']}:{recipe['surface']}"[:63]
    doc = {'asset': {'generator': 'pipeline/generated/escape/torrents.py', 'version': '2.0'}, 'scene': 0, 'scenes': [{'name': 'Scene', 'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': name}],
           'materials': [{'doubleSided': True, 'name': recipe['surface'], 'pbrMetallicRoughness': {'baseColorFactor': [0.8, 0.8, 0.8, 1], 'metallicFactor': 0, 'roughnessFactor': 0.4}}],
           'meshes': [{'name': name, 'primitives': [{'attributes': attributes, 'indices': len(accessors) - 1, 'material': 0}]}],
           'accessors': accessors, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
    text = json.dumps(doc, separators=(',', ':')).encode(); text += b' ' * (-len(text) % 4)
    return struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(text) + 8 + len(blob)) + struct.pack('<I4s', len(text), b'JSON') + text + struct.pack('<I4s', len(blob), b'BIN\0') + blob


def main():
    dry = '--dry' in sys.argv; recipe = G(RECIPE); config = G('config/showcase.json'); layout = G('world/layout.json')
    seed = G(recipe['sets']['full']['table'])['seed']  # the bake's seed, the one the particles of the torrents are born by
    for tier, s in recipe['sets'].items():
        if tier == 'note': continue
        parts, tri, told = build(recipe, config, layout, tier, seed); data = glb(recipe, parts, tri)
        print(f"{tier}: {told['sheets']} sheets, {told['tongues']} tongues, {told['mounds']} mounds; {told['triangles']} triangles, {told['points']} points, {len(data)} bytes; "
              f"box {told['min']} to {told['max']}; nearest to the way {told['nearestToTheWayM']} m; top {told['topOverTheFloorM']} m over the floor; sha256 {hashlib.sha256(data).hexdigest()[:16]}")
        if dry: continue
        table_path = f"{ROOT}/{s['table']}"; table = json.load(open(table_path)); folder = table_path.rsplit('/', 1)[0]
        open(f"{folder}/{recipe['file']}", 'wb').write(data)
        row = next(r for r in table['parts'] if r['part'] == recipe['part'])
        row.update({'triangles': told['triangles'], 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
        table['triangles'] = sum(r['triangles'] for r in table['parts'])
        d = next(r for r in table['dressing'] if r['part'] == recipe['part']); d['min'] = told['min']; d['max'] = told['max']
        table['stone']['torrents'] = {'madeBy': 'pipeline/generated/escape/torrents.py, a plain script without Blender, from pipeline/generated/escape/torrents.json', 'sheets': told['sheets'], 'tongues': told['tongues'],
                                      'mounds': told['mounds'], 'each': told['each'], 'top': {'isM': told['topOverTheFloorM'], 'floorY': 0}, 'nearestToTheWayM': told['nearestToTheWayM']}
        open(table_path, 'w').write(json.dumps(table, indent=1))
        print(f"  written: {folder}/{recipe['file']} and {s['table']}")


if __name__ == '__main__': main()
