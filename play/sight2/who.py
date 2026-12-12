# n4260: by code, no draw, no picture. What stands where in the frame of two views, read from the page's whole list
# (the models' own files and poses) and the camera of each view: alligator.test (the walker's eyes at the state of
# boardwalk.test, tick 479, looking at views["alligator.test"].place.lookAt) and crossing.test (the camera of S03,
# preset crossing, tick 0). A coarse depth sort (one cell = 10 by 10 pixels of 2720 by 1530): each triangle is
# sampled by points, the nearest point of a cell wins it. Water sheets are not in it (they are let through); a
# card cut by its picture's alpha wins its whole triangle, so cards read larger here than they draw.
import json, math, struct, sys, os, collections
import numpy as np

ROOT = '.'
C = json.load(open('config/showcase.json')); L = json.load(open('world/layout.json'))
W, H = 2720, 1530; CELL = 10; GW, GH = W // CELL, H // CELL

def cam_of_layout(vid):
    key = C['views'][vid]['camera'].split('the camera of ')[1]; pic = C['keys'][key]
    for a in L['areas']:
        for c in a.get('cameras', []):
            if c['picture'] in (pic.get('now'), pic['file']):
                return dict(p=np.array(c['p'], float), at=np.array(c['look_at'], float), vfov=c['vfov_deg'], size=c['picture_size'])
def cam_alligator():
    hf = math.radians(C['formats']['captureFovDegrees']); vf = 2 * math.atan(math.tan(hf / 2) * H / W)
    return dict(p=np.array([0, -0.7 + C['walk']['eyeHeightM'], 40.6], float), at=np.array(C['views']['alligator.test']['place']['lookAt'], float), vfov=math.degrees(vf), size=[W, H])

def glb(path):
    with open(path, 'rb') as f: d = f.read()
    n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); o = 20 + n
    m = struct.unpack('<I', d[o:o + 4])[0]; b = d[o + 8:o + 8 + m]
    return j, b
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def acc(j, b, i):
    a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; t = np.dtype(CT[a['componentType']]); n = NC[a['type']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); stride = bv.get('byteStride') or t.itemsize * n
    if stride == t.itemsize * n: arr = np.frombuffer(b, t, a['count'] * n, off).reshape(a['count'], n)
    else: arr = np.stack([np.frombuffer(b, t, n, off + k * stride) for k in range(a['count'])])
    arr = arr.astype(np.float64) if a['componentType'] == 5126 else arr
    if a.get('normalized') and a['componentType'] != 5126: arr = arr.astype(np.float64) / np.iinfo(t).max
    return arr
def quat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def node_m(nd):
    if 'matrix' in nd: return np.array(nd['matrix'], float).reshape(4, 4).T
    M = np.eye(4); M[:3, :3] = quat(nd.get('rotation', [0, 0, 0, 1])) * np.array(nd.get('scale', [1, 1, 1]), float)[None, :]; M[:3, 3] = nd.get('translation', [0, 0, 0]); return M
def prims(path, pose):
    j, b = glb(path); P = np.eye(4); P[:3, :3] = quat(pose['q']); P[:3, 3] = pose['p']; out = []
    def walk(i, M):
        nd = j['nodes'][i]; M = M @ node_m(nd)
        if 'mesh' in nd:
            me = j['meshes'][nd['mesh']]
            for pr in me['primitives']:
                if pr.get('mode', 4) != 4 or 'POSITION' not in pr['attributes']: continue
                v = acc(j, b, pr['attributes']['POSITION']); v = v @ M[:3, :3].T + M[:3, 3]
                idx = acc(j, b, pr['indices']).reshape(-1, 3).astype(np.int64) if 'indices' in pr else np.arange(len(v)).reshape(-1, 3)
                mt = j['materials'][pr['material']] if 'material' in pr else {}
                out.append(dict(node=nd.get('name', ''), mesh=me.get('name', ''), mat=mt.get('name', ''), alpha=mt.get('alphaMode', 'OPAQUE'), two=mt.get('doubleSided', False), v=v, idx=idx))
        for c in nd.get('children', []): walk(c, M)
    for r in j['scenes'][j.get('scene', 0)]['nodes']: walk(r, P)
    return out

def run(name, cam, things, units, regions, fh):
    ahead = cam['at'] - cam['p']; ahead /= np.linalg.norm(ahead); right = np.cross(ahead, [0, 1, 0]); right /= np.linalg.norm(right); up = np.cross(right, ahead)
    th = math.tan(math.radians(cam['vfov']) / 2); tw = th * W / H
    rng = np.random.default_rng(1936)
    ids = []; info = []; zb = np.full(GW * GH, np.inf); who = np.full(GW * GH, -1, np.int64)
    for t in things:
        if t['is'] != 'model' or t.get('unit') not in units or not t.get('file'): continue
        for pr in prims(t['file'], t['pose']):
            v = pr['v']; tri = v[pr['idx']]                                    # (n, 3, 3)
            d = tri - cam['p']; z = d @ ahead
            keep = (z > 0.05).all(1)
            if not keep.any(): continue
            tri = tri[keep]; d = d[keep]; z = z[keep]
            sx = (d @ right) / z / tw; sy = (d @ up) / z / th               # -1..1
            inside = ((np.abs(sx) < 1.2) & (np.abs(sy) < 1.2)).any(1)
            if not inside.any(): continue
            tri = tri[inside]; sx = sx[inside]; sy = sy[inside]
            px = (sx + 1) / 2 * GW; py = (1 - sy) / 2 * GH
            area = 0.5 * np.abs((px[:, 1] - px[:, 0]) * (py[:, 2] - py[:, 0]) - (px[:, 2] - px[:, 0]) * (py[:, 1] - py[:, 0]))
            n = np.clip(np.ceil(area * 3), 1, 3000).astype(np.int64)
            rep = np.repeat(np.arange(len(tri)), n)
            r1 = np.sqrt(rng.random(len(rep))); r2 = rng.random(len(rep))
            w0 = 1 - r1; w1 = r1 * (1 - r2); w2 = r1 * r2
            pts = tri[rep, 0] * w0[:, None] + tri[rep, 1] * w1[:, None] + tri[rep, 2] * w2[:, None]
            pts = np.concatenate([pts, tri.reshape(-1, 3)])
            dd = pts - cam['p']; zz = dd @ ahead; ok = zz > 0.05
            gx = np.floor(((dd @ right) / zz / tw + 1) / 2 * GW).astype(np.int64); gy = np.floor((1 - (dd @ up) / zz / th) / 2 * GH).astype(np.int64)
            ok &= (gx >= 0) & (gx < GW) & (gy >= 0) & (gy < GH)
            if not ok.any(): continue
            cell = gy[ok] * GW + gx[ok]; dist = np.linalg.norm(dd[ok], axis=1)
            order = np.lexsort((dist, cell)); cell = cell[order]; dist = dist[order]
            first = np.concatenate([[True], cell[1:] != cell[:-1]]); cell = cell[first]; dist = dist[first]
            k = len(ids); ids.append(f"{t['part']} | {pr['node'] or pr['mesh']} | {pr['mat']}")
            lo = v.min(0); hi = v.max(0)
            info.append(dict(tris=len(pr['idx']), alpha=pr['alpha'], lo=lo.round(2).tolist(), hi=hi.round(2).tolist(), file=t['file']))
            win = dist < zb[cell]; zb[cell[win]] = dist[win]; who[cell[win]] = k
    who2 = who.reshape(GH, GW); zb2 = zb.reshape(GH, GW)
    print(f"== {name}: camera {cam['p'].round(2).tolist()} at {cam['at'].round(2).tolist()}, {cam['vfov']:.2f} deg high; cells {GW} by {GH}; covered {(who >= 0).mean():.3f}", file=fh)
    for rn, (x0, x1, y0, y1) in regions.items():
        sub = who2[int(y0 * GH):int(y1 * GH), int(x0 * GW):int(x1 * GW)]; sz = zb2[int(y0 * GH):int(y1 * GH), int(x0 * GW):int(x1 * GW)]
        cnt = collections.Counter(sub[sub >= 0].tolist()); tot = sub.size
        print(f"-- {rn} (x {x0:.2f} to {x1:.2f}, y {y0:.2f} to {y1:.2f} of the frame; share of its cells, nearest thing):", file=fh)
        for k, c in cnt.most_common(14):
            ys, xs = np.nonzero(sub == k); dz = sz[sub == k]
            i = info[k]
            print(f"   {c / tot:6.1%}  {ids[k]}  | {dz.min():.1f} to {dz.max():.1f} m off | pixels x {int((x0 * GW + xs.min()) * CELL)}-{int((x0 * GW + xs.max() + 1) * CELL)}, y {int((y0 * GH + ys.min()) * CELL)}-{int((y0 * GH + ys.max() + 1) * CELL)} | {i['tris']} triangles, {i['alpha']}, box {i['lo']} to {i['hi']}", file=fh)
    return ids, info, who2, zb2

if __name__ == '__main__':
    fh = open('out/work/near/sight/who.txt', 'w')
    near = {'landing', 'boardwalk', 'crossing', 'causeway', 'gate', 'hands', 'alligator'}
    a = json.load(open('out/work/near/sight/flagged.json'))['boardwalk.test']['all']
    third = dict([(f"{vn} {hn}", (hx, hx + 1 / 3, vy, vy + 1 / 3)) for vy, vn in ((0, 'upper'), (1 / 3, 'middle'), (2 / 3, 'lower')) for hx, hn in ((0, 'left'), (1 / 3, 'middle'), (2 / 3, 'right'))])
    r = run('alligator.test (state of boardwalk.test, tick 479)', cam_alligator(), a, near, third, fh)
    np.save('out/work/near/sight/who-alligator.npy', r[2]); json.dump(dict(ids=r[0], info=r[1]), open('out/work/near/sight/who-alligator.json', 'w'))
    b = json.load(open('out/work/near/sight/crossing.json'))['all']
    r = run('crossing.test (preset crossing, tick 0)', cam_of_layout('crossing.test'), b, near, third, fh)
    np.save('out/work/near/sight/who-crossing.npy', r[2]); json.dump(dict(ids=r[0], info=r[1]), open('out/work/near/sight/who-crossing.json', 'w'))
    fh.close()
