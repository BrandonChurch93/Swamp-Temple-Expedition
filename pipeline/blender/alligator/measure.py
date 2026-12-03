# Measures the alligator's outline on its sheet by code and writes sheet.json beside this file
# (kit/03-METHOD.md, The creatures; the lead's note of Dec 3, 2026, 8:19 AM MT: proportions measured on the sheet
# by code, never by a drawn mark). It imports no bpy and draws nothing: it reads the picture's numbers only.
#   python3 pipeline/blender/alligator/measure.py
# The picture is the one the config names under the key of proportions.json (`sheetKey`), checked against its hash.
# What is measured: the top edge of the animal against the fog behind it, column by column, from the tip of the
# snout to the tip of the tail, as heights over the line of the ground at the picture's two edges.
import hashlib, json, os
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
PR = json.load(open(os.path.join(HERE, 'proportions.json'), encoding='utf8'))
M = PR['measure']
KEY = CFG['keys'][PR['sheetKey']]
path = os.path.join(ROOT, KEY['file'])
if hashlib.sha256(open(path, 'rb').read()).hexdigest() != KEY['sha256']:
    raise SystemExit(f'The sheet {KEY["file"]} is not the file the config names: its hash differs.')
lum = np.asarray(Image.open(path).convert('RGB')).astype(float).mean(axis=2)
H, W = lum.shape

# The top edge of what stands before the fog, in each column: the first row, below the band of clear fog, from
# which the picture stays darker than that column's fog.
fog = np.median(lum[int(M['fogBandFrom01'] * H):int(M['fogBandTo01'] * H)], axis=0)
below = lum < (fog - M['darkerThanFogBy'])[None, :]
top = np.full(W, H - 1)
for x in range(W):
    col = below[:, x]
    for y in range(int(M['searchFrom01'] * H), H - M['runPx']):
        if col[y:y + M['runPx']].all():
            top[x] = y
            break

# The ground: a straight line between the edge of the ground at the picture's left and right edges.
e = M['edgeColumns']
left, right = float(np.median(top[:e])), float(np.median(top[W - e:]))
ground = left + (right - left) * np.arange(W) / (W - 1)
height = ground - top
peak = float(height.max())
shows = np.where(height > M['minHeight01'] * peak)[0]
# The animal is the longest unbroken run of columns that stand over the ground.
runs, start = [], shows[0]
for a, b in zip(shows, shows[1:]):
    if b != a + 1:
        runs.append((start, a)); start = b
runs.append((start, shows[-1]))
x0, x1 = max(runs, key=lambda r: r[1] - r[0])
span = float(x1 - x0)
half = M['windowPx'] // 2
top01 = []
for i in range(M['stations']):
    x = int(round(x0 + span * i / (M['stations'] - 1)))
    top01.append(round(float(np.median(height[max(x0, x - half):min(x1, x + half) + 1])) / peak, 4))
at = lambda s: top01[min(len(top01) - 1, int(round(s * (len(top01) - 1))))]
skull = float(np.median([at(s / 100) for s in range(int(M['skullFrom01'] * 100), int(M['skullTo01'] * 100) + 1)]))
eye = next(i for i, h in enumerate(top01) if h >= M['eyeReach01'] * skull) / (len(top01) - 1)
# The end of the head: behind the eyes, where the top edge first stands over the skull's top. The hips, where the tail begins: the lowest place of the top edge behind the back's peak.
eye_i = int(round(eye * (len(top01) - 1)))
head_to = next(i for i in range(eye_i, len(top01)) if top01[i] > M['headOverSkull01'] * skull) / (len(top01) - 1)
peak_i = int(np.argmax(top01))
last_i = int(M['trunkSearchTo01'] * (len(top01) - 1))
trunk_to = (peak_i + int(np.argmin(top01[peak_i:last_i + 1]))) / (len(top01) - 1)
out = {
    'note': 'MEASURED by measure.py on the sheet, by code: nothing here is typed by hand. top01 is the height of the top edge over the ground at even steps from the tip of the snout (first) to the tip of the tail (last), as a share of the highest. The sheet shows the animal from one side with its tail turned away from the eye, so the tail is shorter here than on the animal: STATED.',
    'key': PR['sheetKey'],
    'sha256': KEY['sha256'],
    'picturePx': [W, H],
    'groundPx': [round(left, 1), round(right, 1)],
    'animalFromPx': int(x0),
    'animalToPx': int(x1),
    'peakPx': round(peak, 1),
    'peakOverLength01': round(peak / span, 4),
    'peakAt01': round(float(np.argmax(height) - x0) / span, 4),
    'skullTop01': round(skull, 4),
    'eyeAt01': round(eye, 4),
    'headTo01': round(head_to, 4),
    'trunkTo01': round(trunk_to, 4),
    'top01': top01,
}
json.dump(out, open(os.path.join(HERE, 'sheet.json'), 'w', encoding='utf8'), indent=2)
print(f'sheet.json: the animal spans {int(x0)} to {int(x1)} px of {W}; its back stands {peak:.0f} px over the ground at {out["peakAt01"]} of its length, {out["peakOverLength01"]} of its length; the eyes at {out["eyeAt01"]}; the skull {out["skullTop01"]} of the peak')
print(f'sheet.json: the head ends at {out["headTo01"]} of the length, the trunk at {out["trunkTo01"]}: head {out["headTo01"]:.3f}, trunk {out["trunkTo01"] - out["headTo01"]:.3f}, tail {1 - out["trunkTo01"]:.3f} of the length as the sheet shows it (the tail is turned away: shorter there than on the animal)')
