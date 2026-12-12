# n4263: a skinned model in the pose its file holds (the joints' own rest places), set in the world by its pose.
import numpy as np, sys
sys.path.insert(0, 'out/work/near/sight'); import who
def skinned(path, pose):
    j, b = who.glb(path); P = np.eye(4); P[:3, :3] = who.quat(pose['q']); P[:3, 3] = pose['p']; W = {}
    def walk(i, M):
        M = M @ who.node_m(j['nodes'][i]); W[i] = M
        for c in j['nodes'][i].get('children', []): walk(c, M)
    for r in j['scenes'][j.get('scene', 0)]['nodes']: walk(r, P)
    out = []
    for i, nd in enumerate(j['nodes']):
        if 'mesh' not in nd: continue
        sk = j['skins'][nd['skin']] if 'skin' in nd else None
        if sk: ibm = who.acc(j, b, sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); JM = np.stack([W[q] @ ibm[k] for k, q in enumerate(sk['joints'])])
        for pr in j['meshes'][nd['mesh']]['primitives']:
            v = who.acc(j, b, pr['attributes']['POSITION']); v4 = np.concatenate([v, np.ones((len(v), 1))], 1)
            if sk:
                jo = who.acc(j, b, pr['attributes']['JOINTS_0']).astype(np.int64); we = who.acc(j, b, pr['attributes']['WEIGHTS_0']).astype(float); we /= we.sum(1, keepdims=True)
                M = (JM[jo] * we[:, :, None, None]).sum(1); vw = np.einsum('nij,nj->ni', M, v4)[:, :3]
            else: vw = (v4 @ W[i].T)[:, :3]
            idx = who.acc(j, b, pr['indices']).reshape(-1, 3).astype(np.int64)
            mt = j['materials'][pr['material']] if 'material' in pr else {}
            out.append(dict(node=nd.get('name', ''), mat=mt.get('name', ''), v=vw, idx=idx))
    return out
if __name__ == '__main__':
    import json, math
    b = json.load(open('out/work/near/sight/flagged.json'))['boardwalk.test']['all']; ga = [t for t in b if t['part'] == 'alligator.big'][0]
    cam = who.cam_alligator(); ahead = cam['at'] - cam['p']; ahead /= np.linalg.norm(ahead); right = np.cross(ahead, [0, 1, 0]); right /= np.linalg.norm(right); up = np.cross(right, ahead)
    th = math.tan(math.radians(cam['vfov']) / 2); tw = th * who.W / who.H
    for pr in skinned(ga['file'], ga['pose']):
        d = pr['v'] - cam['p']; z = d @ ahead; u = ((d @ right) / z / tw + 1) / 2 * who.W; v = (1 - (d @ up) / z / th) / 2 * who.H
        print(f"{pr['mat']}: {len(pr['v'])} points, world x {pr['v'][:,0].min():.2f}..{pr['v'][:,0].max():.2f}, y {pr['v'][:,1].min():.2f}..{pr['v'][:,1].max():.2f}, z {pr['v'][:,2].min():.2f}..{pr['v'][:,2].max():.2f}; frame x {u.min():.0f}..{u.max():.0f}, y {v.min():.0f}..{v.max():.0f}; over the water (y > -1.2): {(pr['v'][:,1] > -1.2).mean():.1%}")
