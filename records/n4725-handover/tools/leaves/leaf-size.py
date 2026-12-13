# The width of the single orange pieces on the floor of a picture of the heart's frame, by code (note n4539: the count of the leaves).
# Nothing is drawn, no picture is changed or written.   python3 leaf-size.py <ABS out json> name=<ABS picture>...
# A piece: pixels of the 'leaf' band of orange-measure.py (hue 10 to 33, fullness >= 0.5, light >= 0.15) that touch, below the eye's line
# in the picture, of 12 pixels or more at 1280 wide (scaled by area for other sizes). Its place: where the ray of its lowest middle pixel
# meets the top of the chamber's paving, from the layout's camera of S12. Its width in metres: its spread across the picture in pixels times
# the size of one pixel at that place's distance along the eye's line. A leaf seen end on reads shorter than it is, a pair that touch reads as one.
import sys, json, math
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
R = '/home/user/workspace/ste/out/work/'
L = json.load(open(R + 'wt-far2/world/layout.json'))
AR = [a for a in L['areas'] if any(c.get('scene') == '12 The heart' for c in a.get('cameras', []))][0]
cam = [c for c in AR['cameras'] if c.get('scene') == '12 The heart'][0]
P, A, fov = np.array(cam['p']), np.array(cam['look_at']), cam['vfov_deg']
f = (A - P) / np.linalg.norm(A - P); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); th = math.tan(math.radians(fov / 2))
pav = [s for s in AR['solids'] if s['name'] == 'Chamber paving'][0]; topY = pav['centre'][1] + pav['size'][1] / 2
out = {}
for arg in sys.argv[2:]:
    name, path = arg.split('=', 1); im = np.asarray(Image.open(path).convert('RGB')).astype(float) / 255; H, W = im.shape[:2]
    mx, mn = im.max(2), im.min(2); d = mx - mn; sat = np.where(mx > 0, d / np.maximum(mx, 1e-9), 0)
    rr, gg, bb = im[..., 0], im[..., 1], im[..., 2]
    hue = np.where(d == 0, 0, np.where(mx == rr, (60 * ((gg - bb) / np.maximum(d, 1e-9))) % 360, np.where(mx == gg, 60 * ((bb - rr) / np.maximum(d, 1e-9)) + 120, 60 * ((rr - gg) / np.maximum(d, 1e-9)) + 240)))
    leaf = (hue >= 10) & (hue <= 33) & (sat >= 0.5) & (mx >= 0.15)
    lab, n = ndi.label(leaf, structure=np.ones((3, 3))); least = 12 * (W / 1280) ** 2; rows = []
    for k, sl in enumerate(ndi.find_objects(lab), 1):
        m = lab[sl] == k; px = int(m.sum())
        if px < least: continue
        y1 = sl[0].stop - 1; xm = (sl[1].start + sl[1].stop - 1) / 2
        sx = (2 * (xm + 0.5) / W - 1) * th * W / H; sy = (1 - 2 * (y1 + 0.5) / H) * th; ray = f + r * sx + u * sy
        if ray[1] >= -1e-6: continue
        t = (topY - P[1]) / ray[1]; hit = P + ray * t; depth = float(np.dot(hit - P, f))
        if depth > 12: continue
        wide = (sl[1].stop - sl[1].start) * depth * 2 * th / H; tall = (sl[0].stop - sl[0].start)
        rows.append({'atXZ': [round(float(hit[0]), 2), round(float(hit[2]), 2)], 'fromTheEyeM': round(depth, 2), 'pixels': px, 'wideM': round(wide, 3), 'tallPx1280': round(tall * 1280 / W, 1)})
    w = sorted(q['wideM'] for q in rows); tot = sum(q['pixels'] for q in rows)
    big = sorted(rows, key=lambda q: -q['pixels'])
    half = 0; nhalf = 0
    for q in big:
        half += q['pixels']; nhalf += 1
        if half >= tot / 2: break
    out[name] = {'file': path.replace(R, 'out/work/'), 'sizePx': [W, H], 'pieces': len(rows), 'pixelsInPieces': tot, 'wideM': {'quarter': w[len(w) // 4], 'median': w[len(w) // 2], 'threeQuarters': w[3 * len(w) // 4], 'most': w[-1]} if w else None,
                 'piecesThatHoldHalfOfThePixels': nhalf, 'theirMedianWideM': sorted(q['wideM'] for q in big[:nhalf])[nhalf // 2] if nhalf else None, 'nearerThan4_5M': sum(1 for q in rows if q['fromTheEyeM'] < 4.5), 'pixelsNearerThan4_5M': sum(q['pixels'] for q in rows if q['fromTheEyeM'] < 4.5), 'tenLargest': big[:10]}
    print(name, {k: v for k, v in out[name].items() if k not in ('tenLargest', 'file')})
json.dump({'camera': cam['scene'], 'floorTopY': topY, 'pictures': out}, open(sys.argv[1], 'w'), indent=1)
