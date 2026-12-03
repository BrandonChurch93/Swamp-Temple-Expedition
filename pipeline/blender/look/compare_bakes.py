# Holds baked images against each other by code, inside Blender with no window:
#   blender -b --factory-startup --python compare_bakes.py -- <pairs.json> <out.json>
# pairs.json is a list of { "name", "a", "b", "scaleA", "scaleB" }: two image files of one size and
# what each is multiplied by (1 for OpenEXR; the recorded largest value for a file that holds 0 to 1).
# For each pair: how many values differ, the largest difference, and the root mean square of the
# difference over the mean of the lit values of `a`. No image is opened as a picture.
import bpy
import json
import sys

import numpy as np

args = sys.argv[sys.argv.index('--') + 1:]
with open(args[0], 'r', encoding='utf8') as f:
    pairs = json.load(f)
bpy.ops.wm.read_factory_settings(use_empty=True)
held = {}


def read(path):
    if path not in held:
        image = bpy.data.images.load(path)
        image.colorspace_settings.name = 'Non-Color'
        w, h = image.size
        px = np.empty(w * h * image.channels, dtype=np.float32)
        image.pixels.foreach_get(px)
        held[path] = px.reshape(h, w, image.channels)[:, :, :3].astype(np.float64)
        bpy.data.images.remove(image)
    return held[path]


out = []
for pair in pairs:
    a = read(pair['a']) * float(pair.get('scaleA', 1))
    b = read(pair['b']) * float(pair.get('scaleB', 1))
    if a.shape != b.shape:
        out.append({'name': pair['name'], 'compared': False, 'why': f'sizes differ: {a.shape} and {b.shape}'})
        continue
    d = np.abs(a - b)
    lit = a.max(axis=2) > 0
    mean = float(a[lit].mean()) if lit.any() else 0.0
    dark = lit & (a.max(axis=2) < 0.01)
    out.append({
        'name': pair['name'], 'compared': True,
        'values': int(a.size), 'valuesThatDiffer': int((d > 0).sum()),
        'largestDifference': float(d.max()),
        'rmsOverMeanOfLit': float(np.sqrt((d[lit] ** 2).mean()) / mean) if mean > 0 else 0.0,
        'meanOfLit': mean,
        # In the dark (lit, under 0.01): the root mean square of the difference over the mean there.
        'rmsOverMeanInTheDark': float(np.sqrt((d[dark] ** 2).mean()) / a[dark].mean()) if dark.any() else 0.0,
        'distinctValuesInTheDarkA': int(np.unique(a[dark]).size) if dark.any() else 0,
        'distinctValuesInTheDarkB': int(np.unique(b[dark]).size) if dark.any() else 0,
    })
with open(args[1], 'w', encoding='utf8') as f:
    json.dump(out, f, indent=1)
print('COMPARE_DONE', len(out))
