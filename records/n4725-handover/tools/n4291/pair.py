# notes n4299 point 3 and n4311 (the pair): one still beside the approved picture of the hall, side by side, unmarked, at phone
# size (each 640 wide). Nothing is drawn on either picture: each is made smaller and the two are laid beside each other.
#   python3 pair.py <ABS still png> <ABS approved png> <ABS out jpg>
import sys
from PIL import Image
a=Image.open(sys.argv[1]).convert('RGB'); b=Image.open(sys.argv[2]).convert('RGB'); W=640
a=a.resize((W,round(a.height*W/a.width)),Image.LANCZOS); b=b.resize((W,round(b.height*W/b.width)),Image.LANCZOS)
out=Image.new('RGB',(a.width+b.width,max(a.height,b.height)),(0,0,0)); out.paste(a,(0,0)); out.paste(b,(a.width,0)); out.save(sys.argv[3],quality=92)
print(sys.argv[3], out.size)
