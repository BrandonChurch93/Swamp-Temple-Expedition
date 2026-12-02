# Builds one camera-match sheet per scene picture: the picture, the grey-box view from the solved camera, and a 50/50 blend.
# Nothing is drawn over the picture. Throwaway planning code.
import json, os, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
import matplotlib
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'planning', 'world-layout-sheets'); os.makedirs(OUT, exist_ok=True)
doc = json.load(open(os.path.join(HERE, '..', '..', 'planning', 'Swamp Temple Expedition - World Layout.json'))); PICS = json.load(open(os.path.join(HERE, 'pictures.json')))
NAMES = {'01': 'Landing', '02': 'Break', '03': 'Crossing', '04': 'Causeway Steps', '05': 'Gate', '06': 'Log Run', '07': 'Hall of Roots', '08': 'Spider', '09': 'Flooded Room', '10': 'Under the Water', '11': 'Explorer Camp', '12': 'Heart Fix', '12b': 'Idol Close', '13': 'Escape Inside', '14': 'Escape Outside', 'LOOK': 'Look Pick R2 A2'}
fd = os.path.join(os.path.dirname(matplotlib.__file__), 'mpl-data', 'fonts', 'ttf')
F = lambda s, b=False: ImageFont.truetype(os.path.join(fd, 'DejaVuSans-Bold.ttf' if b else 'DejaVuSans.ttf'), s)
PW, PH, M, TOP, BOT = 1240, 698, 20, 86, 150; W, H = 3*PW + 4*M, TOP + PH + BOT
made = []
for a in doc['areas']:
    for c in a['cameras']:
        k = c['scene'].split(' ')[0]
        if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
        pic = Image.open(PICS[k]).convert('RGB').resize((PW, PH), Image.LANCZOS); box = Image.open(os.path.join(HERE, 'renders', f'{k}.png')).convert('RGB').resize((PW, PH), Image.LANCZOS)
        sheet = Image.new('RGB', (W, H), (246, 245, 241)); d = ImageDraw.Draw(sheet)
        for i, (im, cap) in enumerate(((pic, 'The picture'), (box, 'Grey-box layout from the solved camera'), (Image.blend(pic, box, 0.5), 'Half and half'))):
            x = M + i*(PW + M); sheet.paste(im, (x, TOP)); d.text((x, TOP - 30), cap, font=F(22), fill=(60, 60, 60))
        n = c['fit_numbers']; ok = n['passes']
        d.text((M, 12), f"Swamp Temple Expedition - World Layout - Camera match {k} {NAMES[k]}   (area {a['id']}, {a['name']})", font=F(30, True), fill=(20, 20, 20))
        head = f"{'PASS' if ok else 'DOES NOT PASS'}: mean {n['mean_px']:.0f} px ({n['mean_pct']:.1f} percent of picture width), worst {n['worst_px']:.0f} px ({n['worst_pct']:.1f} percent). Pass mark: worst under 5 percent."
        d.text((M, TOP + PH + 12), head, font=F(24, True), fill=(20, 110, 40) if ok else (170, 40, 30))
        cam = f"Camera at ({c['p'][0]:.2f}, {c['p'][1]:.2f}, {c['p'][2]:.2f}) m, lens {c['vfov_deg']:.0f} degrees top to bottom. " + c['fit'] + (' ' + c['note'] if c.get('note') else '')
        y = TOP + PH + 46
        for line in textwrap.wrap(cam, 300)[:4]: d.text((M, y), line, font=F(19), fill=(50, 50, 50)); y += 25
        fn = os.path.join(OUT, f'Swamp Temple Expedition - World Layout Camera Match {k} {NAMES[k]} - {W}x{H}.jpg'); sheet.save(fn, quality=92); made.append(fn)
        sheet.resize((W//2, H//2), Image.LANCZOS).save(os.path.join(HERE, 'look', f'match-{k}.jpg'), quality=88)
print(len(made), 'sheets'); print(W, H)
