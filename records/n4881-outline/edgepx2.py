# note n4902 (LLL1), by code, no Blender, no bake, no site build: after the mend (cut_fine), how far the wall of a cut stands in the stone's net from where
# the rule has it, in pixels of the film frame at the view roots.murals; the plain net of take 63 beside it; and every spot still over 2 px, named.
# The bake's own lines run (dry.py); the rule is the bake's own `groove`; the net's faces are what the bake's own cut_fine (or cut_in) gives back.
#   python3 edgepx2.py <build.py> <shapes with murals.film.outlineCut>
import sys, math, bisect, json, os
sys.path.insert(0, '/home/user/workspace/ste/out/work/n4881'); sys.dont_write_bytecode = True
import dry
g = dry.load(sys.argv[1], sys.argv[2]); SH = g['SH']; full = SH.get('fullTier', 'film'); g['TIER'].clear(); g['TIER'].update(SH.get('tiers', {}).get(full, {}))
caught = []
def free(fn): return dict(zip(fn.__code__.co_freevars, [c.cell_contents for c in fn.__closure__]))
real_in, real_fine = g['cut_in'], g['cut_fine']
def catch_in(nb, nd, kind, cross): f = real_in(nb, nd, kind, cross); caught.append((nb, nd, f, free(cross))); return f
def catch_fine(nb, nd, deep, point, kind, cross, rough): f = real_fine(nb, nd, deep, point, kind, cross, rough); caught.append((nb, nd, f, free(cross))); return f
g['cut_in'], g['cut_fine'] = catch_in, catch_fine; facts = g['build_murals'](); stone = [sh for mats in g['PARTS'].values() for m, sh in mats.items() if m != SH['murals']['paintOn']['surface']][0]
NP, NT = len(stone.v), sum(len(f) - 2 for f in stone.f); BYTES = 5090072 + (NP - 39833) * 60 + (NT - 75802) * 6
print('the stone as the bake would lay it: %d points (take 63: 39833; added in all %d), %d triangles (take 63: 75802); the file by code: %d B (take 63\'s 5090072 B, 60 B a point, 6 B a triangle)' % (NP, NP - 39833, NT, BYTES))
PXM = {0: 1191.0, 1: 1156.0, 2: 1133.0}; NAME = ('the stone of the order', 'the ring relief', 'the disc over the crescent')
DEPTHS = (0.25, 0.5, 0.75, 0.9); OVER = {}; WORST = {}; SPOTS = []
PO = SH['murals']['paintOn']; SUNK = PO['film']['sunk']; START = PO['order'].get('start') or {}; FP = facts['paint']
def names(n, fv, q):
    """Where a place of the carved face lies (to the right and up from the carving's middle, metres) and which shapes of the cut it lies at."""
    carve, c = free(fv['groove'])['carve'], free(fv['groove'])['c']; bb, dd = (carve['axis'] + 1) % 3, (carve['axis'] + 2) % 3
    u, v = c[bb] + q[bb] - carve['centre'][bb], c[dd] + q[dd] - carve['centre'][dd]
    if g['axis_up'](carve['axis']) != bb: u, v = v, u
    hits = []
    if carve.get('signs'):
        S = carve['signs']; x = v / S['rs']; SG = FP.get('signs', [])
        for k, (ca, cb, rm, hw) in enumerate(S['rings']): hits.append((abs(math.hypot(x - ca, u - cb) - rm) - hw, 'the ring of turn %d' % (k + 1) if k < len(SG) else 'a round of the way'))
        for ca, cb, rm, em in S.get('dots', ()):
            if START and abs(em - START['edgeM']) < 1e-9:
                feet = FP.get('start', {}).get('feet', []); best = None
                for fk, ft in enumerate(feet):
                    for part in ('heel', 'ball'):
                        if abs(ft[part][0] - ca) < 1e-3 and abs(ft[part][1] - cb) < 1e-3: best = 'the %s of foot %d' % (part, fk + 1)
                if not best: fk = min(range(len(feet)), key=lambda k_: abs(feet[k_]['ball'][1] - cb)) if feet else 0; best = 'a toe of foot %d' % (fk + 1)
                nm = best
            elif abs(rm - SUNK['dots']['roundM']) < 1e-9: t = min(range(len(SG)), key=lambda k_: math.hypot(SG[k_]['rightM'] - ca, SG[k_]['upM'] - cb)); nm = 'a dot of turn %d' % (t + 1)
            else: nm = 'a cup of the way'
            hits.append((math.hypot(x - ca, u - cb) - rm, nm))
        for xa, ya, xb, yb, hw, em in S.get('lines', ()):
            ex, ey = xb - xa, yb - ya; f = max(0.0, min(1.0, ((x - xa) * ex + (u - ya) * ey) / (ex * ex + ey * ey + 1e-12))); dist = math.hypot(x - xa - f * ex, u - ya - f * ey) - hw
            hits.append((dist, 'the neck of a foot' if START and abs(em - START['edgeM']) < 1e-9 else 'the water\'s line' if abs(hw - SUNK['water']['halfM']) < 1e-9 else 'a stroke of the way'))
        reach = 0.006 + 0.004
    elif carve.get('figure'):
        G = carve['figure']; x = v
        hits = [(abs(math.hypot(u - G['discUpM'], v) - G['discM']), 'the disc\'s edge'), (abs(math.hypot(u - G['moonUpM'], v) - G['moonM']), 'the crescent\'s outer edge'), (abs(math.hypot(u - G['moonUpM'] - G['moonBiteUpM'], v) - G['moonM'] * G['moonInner01']), 'the crescent\'s inner edge')]; reach = G['edgeM'] + 0.004
    else: x = v; hits = [(0.0, 'a ring at %.0f mm from the middle' % (1000 * math.hypot(u, v)))]; reach = 1.0
    seen = []
    for dist, nm in sorted(hits):
        if dist < reach and nm not in seen: seen.append(nm)
    return x, u, seen[:3] or [sorted(hits)[0][1]]
for n, (nb, nd, faces, fv) in enumerate(caught):
    groove, QS, a, b, d = fv['groove'], fv['QS'], fv['a'], fv['b'], fv['d']; NQ = nb * nd; kind = fv['kind'][:NQ]; tb = [QS[i * nd][b] for i in range(nb)]; td = [QS[j][d] for j in range(nd)]
    fixed = QS[0][a]; at = lambda u, v: [fixed if x == a else (u if x == b else v) for x in range(3)]
    pts = [(q[b], q[d], groove(q)) for q in QS]; plain = [[i * nd + j, (i + 1) * nd + j, (i + 1) * nd + j + 1, i * nd + j + 1] for i in range(nb - 1) for j in range(nd - 1)]
    def cells(fs):
        out = {}
        for f in fs:
            for t in range(1, len(f) - 1):
                tri = (f[0], f[t], f[t + 1]); cu = sum(pts[k][0] for k in tri) / 3; cv = sum(pts[k][1] for k in tri) / 3
                out.setdefault((min(nb - 2, max(0, bisect.bisect_right(tb, cu) - 1)), min(nd - 2, max(0, bisect.bisect_right(td, cv) - 1))), []).append(tri)
        return out
    nets = {'before': cells(plain), 'after': cells(faces)}
    def lines_of(net, L):
        out = {}
        for c_, tris in net.items():
            for tri in tris:
                P = [pts[k] for k in tri]; hit = []
                for x in range(3):
                    (x0, y0, g0), (x1, y1, g1) = P[x], P[(x + 1) % 3]
                    if (g0 - L) * (g1 - L) < 0: t = (L - g0) / (g1 - g0); hit.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t))
                if len(hit) == 2: out.setdefault(c_, []).append((hit[0], hit[1]))
        return out
    def near(segs, i, j, u, v, cap):
        best = cap
        for di in (-1, 0, 1):
            for dj in (-1, 0, 1):
                for (ax_, ay_), (bx_, by_) in segs.get((i + di, j + dj), ()):
                    dx, dy = bx_ - ax_, by_ - ay_; ll = dx * dx + dy * dy; t = 0.0 if ll < 1e-18 else max(0.0, min(1.0, ((u - ax_) * dx + (v - ay_) * dy) / ll)); best = min(best, math.hypot(u - ax_ - dx * t, v - ay_ - dy * t))
        return best
    segs = {L: {nm: lines_of(net, L) for nm, net in nets.items()} for L in DEPTHS}
    seen = {L: {'before': [], 'after': []} for L in DEPTHS}; back = {L: {'before': [], 'after': []} for L in DEPTHS}; far = []; walls = 0
    for i in range(nb - 1):
        for j in range(nd - 1):
            ks = {kind[i_ * nd + j_] for i_ in range(max(0, i - 1), min(nb, i + 3)) for j_ in range(max(0, j - 1), min(nd, j + 3))}
            if ks == {0} or ks == {2}: continue   # no wall within a square of this one
            walls += 1; u0, u1, v0, v1 = tb[i], tb[i + 1], td[j], td[j + 1]; cap = max(u1 - u0, v1 - v0); OFF = [(2 * k + 1) / 16 for k in range(8)]
            lines = [((u0 + (u1 - u0) * s_, v0), (u0 + (u1 - u0) * s_, v1)) for s_ in OFF] + [((u0, v0 + (v1 - v0) * s_), (u1, v0 + (v1 - v0) * s_)) for s_ in OFF]
            for (ax, ay), (bx, by) in lines:
                ga, gb = groove(at(ax, ay)), groove(at(bx, by))
                for L in DEPTHS:
                    if (ga - L) * (gb - L) >= 0: continue
                    t0, t1 = 0.0, 1.0
                    for _ in range(22):
                        tm = (t0 + t1) / 2; gm = groove(at(ax + (bx - ax) * tm, ay + (by - ay) * tm))
                        if (gm - L) * (ga - L) > 0: t0 = tm
                        else: t1 = tm
                    u, v = ax + (bx - ax) * (t0 + t1) / 2, ay + (by - ay) * (t0 + t1) / 2
                    for nm in nets:
                        e = near(segs[L][nm], i, j, u, v, cap); seen[L][nm].append(e)
                        if nm == 'after' and e * PXM[n] > 2: far.append((e, L, i, j, u, v, 'rule to net'))
            for L in DEPTHS:
                for nm in nets:
                    for (p0, p1) in segs[L][nm].get((i, j), ()):
                        mu, mv = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2; h = 0.0002; g0 = groove(at(mu, mv)); sl = math.hypot((groove(at(mu + h, mv)) - groove(at(mu - h, mv))) / (2 * h), (groove(at(mu, mv + h)) - groove(at(mu, mv - h))) / (2 * h))
                        e = min(cap, abs(g0 - L) / sl) if sl > 1e-6 else (0.0 if abs(g0 - L) < 1e-6 else cap); back[L][nm].append(e)
                        if nm == 'after' and e * PXM[n] > 2: far.append((e, L, i, j, mu, mv, 'net to rule'))
    print('\n%s: net of %d by %d points, square %.1f mm; %d squares read (a wall within a square of them); points laid into this face: %d; px a metre %.0f' % (NAME[n] if len(caught) == 3 else 'stone %d' % n, nb, nd, 1000 * sorted(tb[k + 1] - tb[k] for k in range(nb - 1))[nb // 2], walls, len(QS) - NQ, PXM[n]))
    for L in DEPTHS:
        for nm in ('before', 'after'):
            for way, bag in (('rule to net', seen), ('net to rule', back)):
                E = sorted(bag[L][nm])
                if not E: continue
                mid, p95, p99, top = E[len(E) // 2], E[int(len(E) * 0.95)], E[int(len(E) * 0.99)], E[-1]; over = sum(1 for e in E if e * PXM[n] > 2); WORST[nm] = max(WORST.get(nm, 0.0), top * PXM[n]); o = OVER.setdefault(nm, [0, 0]); o[0] += over; o[1] += len(E)
                print('  depth %.2f, %s, %s: %d places; middle %.2f px, 95 of 100 within %.2f px, 99 of 100 within %.2f px, most %.2f mm = %.2f px; over 2 px: %d' % (L, nm, way, len(E), mid * PXM[n], p95 * PXM[n], p99 * PXM[n], top * 1000, top * PXM[n], over))
    left = {}   # the places over 2 px, joined where their squares touch
    for rec in far: left.setdefault((rec[3], rec[4]), []).append(rec)
    todo = set(left)
    while todo:
        first = todo.pop(); group = [first]; stack = [first]
        while stack:
            ci, cj = stack.pop()
            for di in (-1, 0, 1):
                for dj in (-1, 0, 1):
                    if (ci + di, cj + dj) in todo: todo.discard((ci + di, cj + dj)); group.append((ci + di, cj + dj)); stack.append((ci + di, cj + dj))
        recs = [r for c_ in group for r in left[c_]]; e, L, i, j, u, v, way = max(recs); x, up, nms = names(n, fv, at(u, v))
        SPOTS.append({'stone': NAME[n] if len(caught) == 3 else 'stone %d' % n, 'rightMm': round(1000 * x, 1), 'upMm': round(1000 * up, 1), 'at': nms, 'places': len(recs), 'squares': len(group), 'mostMm': round(1000 * e, 2), 'mostPx': round(e * PXM[n], 2), 'atDepth': L, 'way': way, 'capped': e >= max(tb[i + 1] - tb[i], td[j + 1] - td[j]) - 1e-9})
print('\nMOST, all stones, all depths, both ways: before %.2f px, after %.2f px (the bound: 2 px)' % (WORST.get('before', 0), WORST.get('after', 0)))
for nm, (o, t) in OVER.items(): print('places over 2 px, %s: %d of %d (%.2f of 100)' % (nm, o, t, 100.0 * o / t))
print('spots still over 2 px after the mend: %d' % len(SPOTS))
for k, s in enumerate(sorted(SPOTS, key=lambda s_: (s_['stone'], -s_['mostPx'])), 1):
    print('  %2d. %s; %+.0f mm right, %+.0f mm up of the carving\'s middle; at %s; most %.2f mm = %.2f px%s (depth %.2f, %s); %d places in %d squares' % (k, s['stone'], s['rightMm'], s['upMm'], ' and '.join(s['at']), s['mostMm'], s['mostPx'], ' or more (one whole square: the measure stops there)' if s['capped'] else '', s['atDepth'], s['way'], s['places'], s['squares']))
json.dump({'points': NP, 'triangles': NT, 'bytesByCode': BYTES, 'over': OVER, 'worstPx': WORST, 'spots': SPOTS}, open(sys.argv[3], 'w'), indent=1) if len(sys.argv) > 3 else None
