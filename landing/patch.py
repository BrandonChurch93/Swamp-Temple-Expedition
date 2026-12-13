# The mist in a few windows of a 1280x720 picture: the mean colour of the lighter half of each window's points
# (so a trunk or a strand in the window counts little). Numbers only; nothing is drawn on any picture.
import sys
from PIL import Image
import numpy as np
def run(path, boxes):
    im = np.asarray(Image.open(path).convert("RGB").resize((1280, 720))).astype(float)
    lum = im @ np.array([0.2126, 0.7152, 0.0722])
    out = []
    for name, (x0, y0, x1, y1) in boxes.items():
        w = im[y0:y1, x0:x1].reshape(-1, 3); l = lum[y0:y1, x0:x1].reshape(-1)
        out.append("%s %3.0f,%3.0f,%3.0f" % ((name,) + tuple(w[l >= np.median(l)].mean(0))))
    print(path.split("/")[-1][:28].ljust(28), " | ".join(out))
build = {"left": (20, 150, 70, 260), "mid-left": (560, 150, 600, 230), "mid": (600, 170, 650, 250), "left of sun": (850, 60, 900, 110), "under sun": (990, 150, 1040, 230), "far right": (1200, 100, 1270, 220)}
s01 = {"left": (120, 140, 190, 230), "mid-left": (560, 100, 590, 200), "mid": (610, 120, 650, 240), "left of sun": (820, 60, 850, 200), "under sun": (1060, 110, 1090, 230), "far right": (1215, 100, 1250, 220)}
for p in sys.argv[1:]:
    run(p, s01 if "S01" in p else build)
