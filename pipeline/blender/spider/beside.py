# Lays the render of the shape beside its sheet at one size, unmarked: the sheet at the left, the render at the
# right, nothing drawn on either and nothing between them (the rule on marked pictures). It imports no bpy.
#   python3 pipeline/blender/spider/beside.py <the render from --view sheet-side> <the picture to write>
# The sheet is the picture the config names under the key of proportions.json (`sheetKey`), made as small as the render.
import json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
CFG = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))
PR = json.load(open(os.path.join(HERE, 'proportions.json'), encoding='utf8'))
render = Image.open(sys.argv[1]).convert('RGB')
sheet = Image.open(os.path.join(ROOT, CFG['keys'][PR['sheetKey']]['file'])).convert('RGB').resize(render.size, Image.LANCZOS)
out = Image.new('RGB', (render.width * 2, render.height))
out.paste(sheet, (0, 0))
out.paste(render, (render.width, 0))
out.save(sys.argv[2])
print(f'beside: {sys.argv[2]}, {out.width} x {out.height}: the sheet and the render, each {render.width} x {render.height}')
