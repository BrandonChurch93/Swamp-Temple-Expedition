# n4393 point 2: the region of S12 that the close camera sees, as a plain 16:9 crop, by code. Nothing is drawn; no picture is opened.
# The close camera (n3234): p, lookAt, lens 40 degrees. Its frame at its look-at point is hM high and hM*16/9 wide.
# In S12 (the layout's camera of '12 The heart', picture 2720x1530) the crop is centred on the look-at point and is as high as hM at that point's depth.
import json, math
R = '/home/user/workspace/ste/out/work/'
L = json.load(open(R + 'wt-far2/world/layout.json'))
cam = [c for ar in L['areas'] for c in ar.get('cameras', []) if c.get('scene') == '12 The heart']; assert len(cam) == 1; cam = cam[0]
sc = json.loads(open(R + 'n4393/scratch-cam.txt').read()); P2, A2, fov2 = sc['p'], sc['lookAt'], 40.0
sub = lambda a, b: [a[i] - b[i] for i in range(3)]; dot = lambda a, b: sum(a[i] * b[i] for i in range(3)); cross = lambda a, b: [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def unit(a): n = math.sqrt(dot(a, a)); return [v / n for v in a]
d2 = math.sqrt(dot(sub(A2, P2), sub(A2, P2))); hM = 2 * d2 * math.tan(math.radians(fov2 / 2))
P, A, fov = cam['p'], cam['look_at'], cam['vfov_deg']; W, H = cam['picture_size']
f = unit(sub(A, P)); r = unit(cross(f, [0, 1, 0])); u = cross(r, f); th = math.tan(math.radians(fov / 2))
d = sub(A2, P); z = dot(d, f); cx = (dot(d, r) / (z * th * W / H) + 1) / 2 * W; cy = (1 - dot(d, u) / (z * th)) / 2 * H
pxPerM = H / (2 * z * th); ch = hM * pxPerM; cw = ch * 16 / 9
ch = round(ch); cw = round(ch * 16 / 9)  # whole pixels, 16:9 as near as whole pixels give
box = [round(cx - cw / 2), round(cy - ch / 2), round(cx - cw / 2) + cw, round(cy - ch / 2) + ch]
byLayout = list(box)
# The layout's camera of S12 is a fit (its own words: mean 55 px, worst 100 px): by the layout alone the crop cuts the figure of the picture at the knees
# (seen in the first trial of the pair, unmarked). The crop is moved, whole, by SHIFT so that the figure stands whole in it; the shift was placed by eye on
# the unmarked picture, not by code, and is said so in the record. The size of the crop does not change.
SHIFT = [-52, 68]; box = [box[0] + SHIFT[0], box[1] + SHIFT[1], box[2] + SHIFT[0], box[3] + SHIFT[1]]
out = {'cropPxByLayoutAlone': {'left': byLayout[0], 'top': byLayout[1], 'right': byLayout[2], 'bottom': byLayout[3]}, 'shiftPxPlacedByEye': SHIFT, 'closeCamera': {'p': P2, 'lookAt': A2, 'vfovDeg': fov2, 'distanceM': round(d2, 4), 'frameHeightM': round(hM, 4), 'frameWidthM': round(hM * 16 / 9, 4)},
       's12': {'picture': cam['picture'], 'size': [W, H], 'p': P, 'lookAt': A, 'vfovDeg': fov, 'depthOfLookAtM': round(z, 3), 'pxPerM': round(pxPerM, 2), 'centrePx': [round(cx, 1), round(cy, 1)]},
       'cropPx': {'left': box[0], 'top': box[1], 'right': box[2], 'bottom': box[3], 'width': box[2] - box[0], 'height': box[3] - box[1]}, 'shownAs': [640, 360], 'enlargedBy': round(640 / (box[2] - box[0]), 3)}
json.dump(out, open(R + 'n4393/s12-crop.json', 'w'), indent=1); print(json.dumps(out))
