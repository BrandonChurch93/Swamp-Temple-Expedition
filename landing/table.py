# Means of a picture over a table of 6 columns by 4 rows (numbers only; nothing is drawn on any picture),
# the white share of the right third's upper half, and the same for the approved picture beside it.
import sys
from PIL import Image
import numpy as np
def table(path):
    im = np.asarray(Image.open(path).convert("RGB")).astype(float)
    h, w, _ = im.shape
    print(path.split("/")[-1], w, h)
    for r in range(4):
        print(" | ".join("%3.0f,%3.0f,%3.0f" % tuple(im[r*h//4:(r+1)*h//4, c*w//6:(c+1)*w//6].reshape(-1, 3).mean(0)) for c in range(6)))
    lum = im @ np.array([0.2126, 0.7152, 0.0722])
    up = lum[:h//2, 2*w//3:]
    print("right third, upper half: white share (235 or more) %.3f; mean %s; whole frame mean %s" % ((up >= 235).mean(), im[:h//2, 2*w//3:].reshape(-1, 3).mean(0).round(0), im.reshape(-1, 3).mean(0).round(0)))
for p in sys.argv[1:]: table(p)
