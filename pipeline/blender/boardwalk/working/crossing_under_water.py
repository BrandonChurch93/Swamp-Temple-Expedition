# Reads only. The plank and the pale roots of the crossing against the water and the look's numbers for sight into it.
# Every number is read from world/layout.json, config/showcase.json, config/look.json and the two files of the bake.
import json, struct, math, sys
import numpy as np
R = sys.argv[1]
cfg = json.load(open(f'{R}/config/showcase.json')); look = json.load(open(f'{R}/{cfg["look"]["file"]}'))
lay = json.load(open(f'{R}/world/layout.json'))
W = look['water']
def glb(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]
    out = []
    for mesh in j['meshes']:
        for pr in mesh['primitives']:
            def acc(i):
                a = j['accessors'][i]; bv = j['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
                comp = {5126: 'f4', 5123: 'u2', 5125: 'u4', 5121: 'u1'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
                st = bv.get('byteStride', 0)
                if st: return np.array([np.frombuffer(bin_, comp, k, off + i2 * st) for i2 in range(a['count'])])
                return np.frombuffer(bin_, comp, a['count'] * k, off).reshape(-1, k)
            P = acc(pr['attributes']['POSITION']).astype(float); I = acc(pr['indices']).reshape(-1, 3)
            C = acc(pr['attributes']['COLOR_0']).astype(float) if 'COLOR_0' in pr['attributes'] else None
            out.append((j['materials'][pr['material']]['name'], P, I, C))
    return out
def find(o, key, path=''):
    r = []
    if isinstance(o, dict):
        for k, v in o.items():
            if k == key: r.append((path + '.' + k, v))
            r += find(v, key, path + '.' + k)
    elif isinstance(o, list):
        for i, v in enumerate(o): r += find(v, key, f'{path}[{i}]')
    return r
view = cfg['views']['crossing.test']; pic = cfg['keys'][view['beside']]['now']
cams = [(a['id'] if 'id' in a else '?', c) for a in lay['areas'] for c in a.get('cameras', []) if c.get('picture') == pic] if 'areas' in lay else []
print('camera rows', [(a, {k: v for k, v in c.items() if k != 'note'}) for a, c in cams][:2])
print('look water: seeIntoM', W['seeIntoM'], 'fresnelFloor01', W['fresnelFloor01'], 'fresnelPower', W['fresnelPower'], 'weedCover01', W['weedCover01'], 'weedShore01', W['weedShore01'], 'weedShoreRiseM', W['weedShoreRiseM'], 'deepColour', W['deepColour'])
eye = None
for a, c in cams:
    for k in ('p', 'eye', 'at', 'position'):
        if k in c: eye = np.array(c[k], float); break
    break
print('eye', eye)
area_ = [a for a in lay['areas'] if any(c.get('picture') == pic for c in a.get('cameras', []))][0]
wade = np.array(area_['path'][0]['p'], float) + np.array([0, cfg['walk']['eyeHeightM'], 0])
eyes = [('the camera of the judged view (the layout)', eye), ('the walker at the first point of the area\'s path, eyes walk.eyeHeightM over its footing: ' + str(np.round(wade, 3)), wade)]
water = lay['water_level_y']; print('water_level_y of the layout', water)
for f in ('crossing-sunken-plank-on-the-path.glb', 'crossing-pale-roots-under-the-surface-on-the-path.glb'):
    for name, P, I, C in glb(f'{R}/public/models/boardwalk/{f}'):
        a, b, c = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; area = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2; mid = (a + b + c) / 3
        nrm = np.cross(b - a, c - a); nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-12)
        print('\n', f, name, 'triangles', len(I), 'y', round(P[:, 1].min(), 4), 'to', round(P[:, 1].max(), 4), 'x', round(P[:, 0].min(), 2), round(P[:, 0].max(), 2), 'z', round(P[:, 2].min(), 2), round(P[:, 2].max(), 2), 'area m2', round(area.sum(), 3))
        if water is None: continue
        d = water - mid[:, 1]
        up = nrm[:, 1] > 0.2  # what an eye over the water can see at all: faces that turn upward
        A = area[up].sum()
        print('  of the area that faces upward (m2', round(A, 3), '): over the water', round(area[up & (d <= 0)].sum() / A, 3), '| 0 to 0.05 m under', round(area[up & (d > 0) & (d <= 0.05)].sum() / A, 3), '| 0.05 to 0.15 under', round(area[up & (d > 0.05) & (d <= 0.15)].sum() / A, 3), '| deeper', round(area[up & (d > 0.15)].sum() / A, 3))
        print('  highest over the water m', round(P[:, 1].max() - water, 4), 'lowest under m', round(water - P[:, 1].min(), 4))
        if C is not None:
            cc = C[:, :3] / (65535 if C.max() > 255 else 255 if C.max() > 1 else 1)
            print('  vertex colour means r g b', np.round(cc.mean(axis=0), 3), 'of the vertices over the water', np.round(cc[P[:, 1] > water].mean(axis=0), 3) if (P[:, 1] > water).any() else None)
        for label, eye in eyes:
            print('  --', label); v = eye - mid; dist = np.linalg.norm(v, axis=1); vy = v[:, 1] / dist
            fres = W['fresnelFloor01'] + (1 - W['fresnelFloor01']) * (1 - np.clip(vy, 0, 1)) ** W['fresnelPower']
            for see in (W['seeIntoM'], 0.6, 1.0, 1.3, 2.0):
                keep = np.where(d > 0, np.exp(-np.maximum(d, 0) / (np.maximum(vy, 0.001) * see)), 1.0)
                sel = up & (d > 0)
                print('  seeIntoM', see, ': under the water, mean share of light kept by depth', round((keep[sel] * area[sel]).sum() / area[sel].sum(), 3), '| mean share let through the surface (1 - fresnel, no duckweed)', round(((1 - fres[sel]) * area[sel]).sum() / area[sel].sum(), 3))
            sel = up & (d > 0); straight = np.exp(-np.maximum(d, 0) / W['seeIntoM'])
            print('  seeIntoM', W['seeIntoM'], 'with the depth counted straight down, not along the slanted way: mean share kept', round((straight[sel] * area[sel]).sum() / area[sel].sum(), 3))
            print('  eye to the part m: nearest', round(dist.min(), 2), 'farthest', round(dist.max(), 2), '| eye over the water m', round(eye[1] - water, 3), '| sine of the look down, least and most', round(vy.min(), 3), round(vy.max(), 3))
