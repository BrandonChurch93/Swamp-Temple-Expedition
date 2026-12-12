# tools_builder, n4634: two stills side by side, the first left, the second right, nothing drawn on them.
import sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
a = Image.open(sys.argv[1]).convert('RGB'); b = Image.open(sys.argv[2]).convert('RGB')
assert a.size == b.size
out = Image.new('RGB', (a.width + b.width, a.height)); out.paste(a, (0, 0)); out.paste(b, (a.width, 0))
out.save(sys.argv[3], quality=92)
print(sys.argv[3], out.size)
