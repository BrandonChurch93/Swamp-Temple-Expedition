# A copy of a picture at phone size: fitted to 844 px across (a phone of 390 by 844 held across). Nothing is drawn on it.
import sys
from PIL import Image
for p in sys.argv[1:]:
    im = Image.open(p); w, h = im.size; q = p[:-4] + '-phone-844.png'
    im.resize((844, round(h * 844 / w)), Image.LANCZOS).save(q); print(q, 844, round(h * 844 / w))
