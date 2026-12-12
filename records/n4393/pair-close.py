# n4393 point 2: one still of the close camera beside S12 cut to the same region; plain, nothing drawn on either; 1280 by 360.
#   python3 pair-close.py <ABS still png> <ABS out jpg>
# Left: the still (1280x720) made smaller to 640x360. Right: S12, the crop of n4393/s12-crop.json, shown at 640x360.
import sys, json
from PIL import Image
R = '/home/user/workspace/ste/out/work/'
c = json.load(open(R + 'n4393/s12-crop.json'))['cropPx']
a = Image.open(sys.argv[1]).convert('RGB'); assert a.size == (1280, 720); a = a.resize((640, 360), Image.LANCZOS)
b = Image.open(R + 'wt-far2/references/approved/Swamp Temple Expedition - SR3 12 Heart Fix - 2720x1530.png').convert('RGB'); assert b.size == (2720, 1530)
b = b.crop((c['left'], c['top'], c['right'], c['bottom'])).resize((640, 360), Image.LANCZOS)
out = Image.new('RGB', (1280, 360), (0, 0, 0)); out.paste(a, (0, 0)); out.paste(b, (640, 0)); out.save(sys.argv[2], quality=92)
print(sys.argv[2], out.size)
