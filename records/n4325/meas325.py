# Two stills of one view against each other, read by code: nothing is drawn. usage: meas325.py <before.png> <after.png>
import sys, numpy as np
from PIL import Image, ImageChops, ImageFilter
a = Image.open(sys.argv[1]).convert('RGB'); b = Image.open(sys.argv[2]).convert('RGB')
d = np.asarray(ImageChops.difference(a, b)).max(axis=2)
print('whole still: points that differ by more than 8 of 255: %d, by more than 24: %d, of %d' % ((d > 8).sum(), (d > 24).sum(), d.size))
def fine(picture, box, sigma):
    cut = picture.crop(box); grey = cut.convert('L'); soft = grey.filter(ImageFilter.GaussianBlur(sigma))
    rgb = np.asarray(cut).astype(float); skin = (rgb[..., 0] > rgb[..., 1] + 12) & (rgb[..., 1] > rgb[..., 2] + 6) & (rgb[..., 0] > 70)
    return np.asarray(grey).astype(float) - np.asarray(soft).astype(float), skin
for name, box in (('the back of the left hand, the cut (250,0)-(1050,620)', (250, 0, 1050, 620)), ('the right fist, the cut (1385,639)-(2285,1530)', (1385, 639, 2285, 1530))):
    c = d[box[1]:box[3], box[0]:box[2]]
    print(name + ': differ by more than 8: %d, by more than 24: %d, greatest %d' % ((c > 8).sum(), (c > 24).sum(), c.max()))
    for sigma in (3, 8):
        fa, sa = fine(a, box, sigma); fb, sb = fine(b, box, sigma); skin = sa & sb
        print('   fine light and dark on the skin (%d points), finer than about %d points: before rms %.2f, after rms %.2f of 255; points darker than their surround by more than 6: before %d, after %d'
              % (skin.sum(), sigma * 2, np.sqrt((fa[skin] ** 2).mean()), np.sqrt((fb[skin] ** 2).mean()), (fa[skin] < -6).sum(), (fb[skin] < -6).sum()))
