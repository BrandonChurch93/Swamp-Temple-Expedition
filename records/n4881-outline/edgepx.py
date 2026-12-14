# note n4881 (CCC1 b), by code, no Blender, no bake, no site build: how far the wall of a cut stands from where the rule has it, in the stone's net as the bake
# lays it, before (the plain net of take 63) and after (the cuts' lines laid into the net), in millimetres and in pixels of the film frame at the view roots.murals.
# The bake's own lines run (dry.py); the rule is the bake's own `groove`; the net's faces are the bake's own `cut_in`.
#   python3 edgepx.py <build.py> <shapes with murals.film.outlineCut>
import sys, math, bisect, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import dry
g = dry.load(sys.argv[1], sys.argv[2]); SH = g['SH']; full = SH.get('fullTier', 'film'); g['TIER'].clear(); g['TIER'].update(SH.get('tiers', {}).get(full, {}))
caught = []; real = g['cut_in']
def catch(nb, nd, kind, cross):
    fv = dict(zip(cross.__code__.co_freevars, [c.cell_contents for c in cross.__closure__])); caught.append((nb, nd, list(kind), fv)); return real(nb, nd, kind, cross)
g['cut_in'] = catch; facts = g['build_murals'](); stone = [sh for mats in g['PARTS'].values() for m, sh in mats.items() if m != SH['murals']['paintOn']['surface']][0]
print('the stone as the bake would lay it with the cuts\' lines in its net: %d points, %d triangles (take 63: 39833, 75802)' % (len(stone.v), sum(len(f) - 2 for f in stone.f)))
PXM = {0: 1191.0, 1: 1156.0, 2: 1133.0}   # pixels a metre at each stone's middle, 2720 wide, view roots.murals (target.py, MEASURED): the order's stone, the ring relief, the disc over the crescent
DEPTHS = (0.25, 0.5, 0.75, 0.9); worst = {}; FAR = []; OVER = {}
for n, (nb, nd, kind, fv) in enumerate(caught):
    groove, QS, CI, a, b, d = fv['groove'], fv['QS'], fv['CI'], fv['a'], fv['b'], fv['d']; G = [groove(q) for q in QS]; tb = [QS[i * nd][b] for i in range(nb)]; td = [QS[j][d] for j in range(nd)]
    fixed = QS[0][a]; at = lambda u, v: [fixed if x == a else (u if x == b else v) for x in range(3)]
    pts = [(q[b], q[d], gg) for q, gg in zip(QS, G)]; met = {}
    def cross(p, q, line):   # the same halving as the bake's, here with the point's place on the face kept
        key = (min(p, q), max(p, q), line)
        if key not in met:
            o, i_ = (p, q) if kind[p] <= line else (q, p); t0, t1 = 0.0, 1.0
            for _ in range(CI['halvings']):
                tm = (t0 + t1) / 2; gg = groove([QS[o][x] + (QS[i_][x] - QS[o][x]) * tm for x in range(3)])
                if (gg > 1e-9 if line == 0 else gg >= 1 - 1e-9): t1 = tm
                else: t0 = tm
            t = max(CI['nearEnd01'], min(1 - CI['nearEnd01'], t0 if line == 0 else t1)); x = [QS[o][k] + (QS[i_][k] - QS[o][k]) * t for k in range(3)]; met[key] = len(pts); pts.append((x[b], x[d], groove(x)))
        return met[key]
    cut = real(nb, nd, kind, cross); plain = [[i * nd + j, (i + 1) * nd + j, (i + 1) * nd + j + 1, i * nd + j + 1] for i in range(nb - 1) for j in range(nd - 1)]
    def cells(faces):
        out = {}
        for f in faces:
            for t in range(1, len(f) - 1):
                tri = (f[0], f[t], f[t + 1]); cu = sum(pts[k][0] for k in tri) / 3; cv = sum(pts[k][1] for k in tri) / 3
                out.setdefault((bisect.bisect_right(tb, cu) - 1, bisect.bisect_right(td, cv) - 1), []).append(tri)
        return out
    nets = {'before': cells(plain), 'after': cells(cut)}
    def lines_of(net, L):
        """The net's own line of the depth L, as short straight pieces, by cell."""
        out = {}
        for c, tris in net.items():
            for tri in tris:
                P = [pts[k] for k in tri]; hit = []
                for x in range(3):
                    (x0, y0, g0), (x1, y1, g1) = P[x], P[(x + 1) % 3]
                    if (g0 - L) * (g1 - L) < 0: t = (L - g0) / (g1 - g0); hit.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t))
                if len(hit) == 2: out.setdefault(c, []).append((hit[0], hit[1]))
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
            ks = [kind[k] for k in (i * nd + j, (i + 1) * nd + j, (i + 1) * nd + j + 1, i * nd + j + 1)]
            if len(set(ks)) == 1 and ks[0] != 1: continue
            walls += 1; u0, u1, v0, v1 = tb[i], tb[i + 1], td[j], td[j + 1]; cap = max(u1 - u0, v1 - v0)
            lines = [((lu, v0), (lu, v1)) for lu in (u0 + (u1 - u0) * s_ for s_ in (0.125, 0.375, 0.625, 0.875))] + [((u0, lv), (u1, lv)) for lv in (v0 + (v1 - v0) * s_ for s_ in (0.125, 0.375, 0.625, 0.875))]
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
                        if nm == 'after' and e * PXM[n] > 2: far.append((e, L, i, j, u, v, ks))
            for L in DEPTHS:   # and the other way: each piece of the net's line, how far from the rule's (by the rule's own slope there)
                for nm in nets:
                    for (p0, p1) in segs[L][nm].get((i, j), ()):
                        mu, mv = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2; h = 0.0002; g0 = groove(at(mu, mv)); sl = math.hypot((groove(at(mu + h, mv)) - groove(at(mu - h, mv))) / (2 * h), (groove(at(mu, mv + h)) - groove(at(mu, mv - h))) / (2 * h))
                        back[L][nm].append(min(cap, abs(g0 - L) / sl) if sl > 1e-6 else (0.0 if abs(g0 - L) < 1e-6 else cap))
    FAR.append((n, far))
    name = ('the stone of the order', 'the ring relief', 'the disc over the crescent')[n] if len(caught) == 3 else 'stone %d' % n
    print('\n%s: net of %d by %d points, cell %.1f mm; %d squares on a cut\'s wall; points laid in: %d; px a metre %.0f' % (name, nb, nd, 1000 * sorted(tb[k + 1] - tb[k] for k in range(nb - 1))[nb // 2], walls, len(met), PXM[n]))
    for L in DEPTHS:
        for nm in ('before', 'after'):
            for way, bag in (('rule to net', seen), ('net to rule', back)):
                E = sorted(bag[L][nm])
                if not E: continue
                mid, p95, p99, top = E[len(E) // 2], E[int(len(E) * 0.95)], E[int(len(E) * 0.99)], E[-1]; over = sum(1 for e in E if e * PXM[n] > 2); worst[nm] = max(worst.get(nm, 0.0), top * PXM[n]); o = OVER.setdefault(nm, [0, 0]); o[0] += over; o[1] += len(E)
                print('  depth %.2f, %s, %s: %d places; middle %.2f px, 95 of 100 within %.2f px, 99 of 100 within %.2f px, most %.2f mm = %.2f px; over 2 px: %d' % (L, nm, way, len(E), mid * PXM[n], p95 * PXM[n], p99 * PXM[n], top * 1000, top * PXM[n], over))
print('\nMOST, all three stones, all depths: before %.2f px, after %.2f px (the target: 2 px or less)' % (worst.get('before', 0), worst.get('after', 0)))
for nm, (o, t) in OVER.items(): print('over 2 px, %s: %d of %d places (%.2f of 100)' % (nm, o, t, 100.0 * o / t))
for n, far in FAR:
    cl = {}
    for e, L, i, j, u, v, ks in far: cl.setdefault((i // 3, j // 3), []).append((e, L, i, j, u, v, ks))
    print('stone %d, after, rule to net over 2 px: %d places in %d spots' % (n, len(far), len(cl)))
    for k, lst in sorted(cl.items(), key=lambda kv: -max(x[0] for x in kv[1]))[:14]:
        e, L, i, j, u, v, ks = max(lst); print('   spot at %.3f, %.3f m (cell %d, %d; corners\' kinds %s): %d places, most %.2f mm at depth %.2f' % (u, v, i, j, ks, len(lst), e * 1000, L))
