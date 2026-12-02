# Makes a look copy of a picture with a ruler in the margins OUTSIDE the picture edge.
# Nothing is drawn on the picture itself. Tick labels are full-size pixel coordinates.
import sys
from PIL import Image, ImageDraw, ImageFont
def ruler(src, dst, crop=None, out_w=1480, m=56):
    im = Image.open(src).convert('RGB')
    W,H = im.size
    x0,y0,w,h = crop if crop else (0,0,W,H)
    im = im.crop((x0,y0,x0+w,y0+h))
    s = out_w / w
    im = im.resize((out_w, round(h*s)), Image.LANCZOS)
    cv = Image.new('RGB', (out_w+2*m, im.size[1]+2*m), (255,255,255))
    cv.paste(im, (m,m))
    d = ImageDraw.Draw(cv)
    f = ImageFont.load_default()
    step = 100 if w > 1200 else (50 if w > 500 else 20)
    lab = step*2
    for X in range((x0//step)*step, x0+w+1, step):
        if X < x0: continue
        px = m + (X-x0)*s
        L = 14 if X % lab == 0 else 7
        d.line([(px, m-L), (px, m-1)], fill=(0,0,0)); d.line([(px, m+im.size[1]), (px, m+im.size[1]+L)], fill=(0,0,0))
        if X % lab == 0:
            d.text((px-10, m-30), str(X), fill=(0,0,0), font=f); d.text((px-10, m+im.size[1]+18), str(X), fill=(0,0,0), font=f)
    for Y in range((y0//step)*step, y0+h+1, step):
        if Y < y0: continue
        py = m + (Y-y0)*s
        L = 14 if Y % lab == 0 else 7
        d.line([(m-L, py), (m-1, py)], fill=(0,0,0)); d.line([(m+out_w, py), (m+out_w+L, py)], fill=(0,0,0))
        if Y % lab == 0:
            d.text((4, py-5), str(Y), fill=(0,0,0), font=f); d.text((m+out_w+18, py-5), str(Y), fill=(0,0,0), font=f)
    cv.save(dst, quality=90)
if __name__ == '__main__':
    crop = tuple(int(v) for v in sys.argv[3].split(',')) if len(sys.argv) > 3 else None
    ruler(sys.argv[1], sys.argv[2], crop)
