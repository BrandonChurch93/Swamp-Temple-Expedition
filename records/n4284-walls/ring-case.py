# The measure of the case "the wall's rings are half lost" (src/scenes/heart/stone.test.ts), in python, on the seven runs' files of any folder.
#   python3 ring-case.py <ABS folder of a full set> [...]      A reading of made files; no picture is drawn, none opened.
# For each run behind the tree (5 to 11): the points of its face toward the chamber's middle that lie in the relief's field (RINGS rings of PITCH_M about
# the face's middle, OVER_FLOOR_M over the floor) and no deeper than SKIN_M behind the solid's face. The field is cut into its cells: each ring in each of
# PARTS parts of the turn. In a cell the ring's cut is read by its own shape: the depth of the points is laid beside the ring's wave (a cosine of the
# distance from the middle, one turn to a ring), and the cut is twice the wave's share in it (least squares, with a height of its own for the cell: a stone
# that stands a little proud or back does not count). `lost01` is the share of cells where that cut is under FELT_M; `deepM` the deepest cell's cut;
# `meanM` the mean over all cells.
import json, struct, sys, math
import numpy as np
T = '/home/user/workspace/ste/out/work/wt-far2'; OVER_FLOOR_M, RINGS, PITCH_M, PARTS, SKIN_M, FELT_M, LEAST = 1.75, 7, 0.14, 16, 0.12, 0.01, 12
def pts(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bn = b[20 + n + 8:]; out = []
    for m in j['meshes']:
        for pr in m['primitives']:
            a = j['accessors'][pr['attributes']['POSITION']]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride', 12)
            out.append(np.frombuffer(bn, dtype='<f4', count=a['count'] * 3, offset=o).reshape(-1, 3) if st == 12 else np.array([struct.unpack_from('<3f', bn, o + i * st) for i in range(a['count'])]))
    return np.concatenate(out).astype(float)
L = json.load(open(T + '/world/layout.json')); A = [a for a in L['areas'] if a.get('unit') == 'heart'][0]
runs = {int(s['name'].split()[-1]): s for s in A['solids'] if s['name'].startswith('Chamber wall, run ')}
mid = np.mean([[s['centre'][0], s['centre'][2]] for s in runs.values()], axis=0)
for folder in sys.argv[1:]:
    allc, alld, allm, allcuts = [], [], [], []
    for k in range(5, 12):
        s = runs[k]; P = pts(f'{folder}/chamber-wall-run-{k}.glb'); t = math.radians(s['turn_y_deg']); c = np.array(s['centre'])
        best = None
        for sg in (1, -1):   # the layout's turn about +y, whichever way fits the solid's box
            ax = np.array([math.cos(t), 0, -sg * math.sin(t)]); az = np.array([sg * math.sin(t), 0, math.cos(t)]); Q = P - c
            fit = abs(np.ptp(Q @ ax) - s['size'][0]) + abs(np.ptp(Q @ az) - s['size'][2])
            if best is None or fit < best[0]: best = (fit, ax, az)
        _, ax, az = best; inn = np.array([mid[0] - c[0], 0, mid[1] - c[2]]); n = az if az @ inn > 0 else -az; Q = P - c
        u = Q @ ax; v = P[:, 1] - (A['floor_y'] + OVER_FLOOR_M); depth = s['size'][2] / 2 - Q @ n; rho = np.hypot(u, v)
        m = (rho < RINGS * PITCH_M) & (depth <= SKIN_M) & (depth >= -0.03); d = depth[m]; r = rho[m]; ang = np.arctan2(v[m], u[m])
        part = np.minimum(PARTS - 1, ((ang + math.pi) / (2 * math.pi) * PARTS).astype(int)); ring = np.minimum(RINGS - 1, (r / PITCH_M).astype(int)); w = np.cos(2 * math.pi * r / PITCH_M); cuts = []
        for a in range(PARTS):
            for g in range(RINGS):
                c2 = (part == a) & (ring == g)
                if c2.sum() < LEAST: continue
                ww = w[c2] - w[c2].mean(); dd = d[c2] - d[c2].mean(); cuts.append(-2 * float((ww * dd).sum() / max(1e-12, (ww * ww).sum())))
        cuts = np.array(cuts); allcuts.append(cuts); lost = float((cuts < FELT_M).mean()); allc.append(lost); alld.append(float(cuts.max())); allm.append(float(cuts.mean()))
        print(f'  run {k}: fit {best[0]:.3f} m, {int(m.sum())} points, {len(cuts)} cells, lost01 {lost:.3f}, deepM {cuts.max():.4f}, meanM {cuts.mean():.4f}')
    print(folder.rstrip('/').split('/')[-1], 'THE CASE: deepest', round(max(alld), 4), 'mean over deepest', round(float(np.concatenate(allcuts).mean() / max(alld)), 3), 'kept least', round(1 - max(allc), 3))
    print(folder.rstrip('/').split('/')[-1], 'lost01 mean', round(float(np.mean(allc)), 3), 'least', round(min(allc), 3), 'most', round(max(allc), 3), 'deepM most', round(max(alld), 4), 'meanM', round(float(np.mean(allm)), 4))
