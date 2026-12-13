import os, sys, numpy as np
from PIL import Image
R='/home/user/workspace/Swamp-Temple-Expedition'
out='/home/user/prep/report-wt/r3'
B=R+'/out/work/cw/r3'; W='/home/user/prep/main-wt/out/work/wall'; N='/home/user/prep/main2-wt/out/work/base'
for d in ('pair','for-ruling','stand','wall'): os.makedirs(out+'/'+d,exist_ok=True)
S04=R+'/references/approved/Swamp Temple Expedition - SR1 04 Causeway Steps - 2720x1530.png'
def op(p): return Image.open(p).convert('RGB')
def fit(i,w=1280): return i if i.width<=w else i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
def side(ims):
    ims=[fit(i) for i in ims]
    h=min(i.height for i in ims); ims=[i if i.height==h else i.resize((round(i.width*h/i.height),h),Image.LANCZOS) for i in ims]
    w=Image.new('RGB',(sum(i.width for i in ims),h),(0,0,0)); x=0
    for i in ims: w.paste(i,(x,0)); x+=i.width
    return w
def jpg(im,p): im.save(p,quality=92)
mainp=R+'/out/work/cw/base'
def mainprev(v):
    p=mainp+f'/{v}.preview.png'
    return p if os.path.exists(p) else N+f'/{v}.preview.png'
views='causeway.test crossing.test gate.test landing.test boardwalk.test boardwalk.look hands.test alligator.test logrun.test roots.test flooded.test heart.test escape.test sideroom.test spider.test'.split()
def count(newdir,label,pairdir,name):
    lines=[]
    for v in views:
        bp=mainp+f'/{v}.rough.png'
        if not os.path.exists(bp): bp=f'/tmp/b2/{v}.rough.png'
        a=np.asarray(Image.open(bp).convert('RGBA')); b=np.asarray(Image.open(newdir+f'/{v}.rough.png').convert('RGBA'))
        assert a.shape==b.shape,(v,a.shape,b.shape)
        d=(a!=b).any(axis=2); n=int(d.sum()); ys,xs=np.nonzero(d)
        big=int((np.abs(a.astype(int)-b.astype(int)).max(axis=2)>8).sum())
        lines.append(f'{v}: {n} of {d.size} differ'+(f'; columns {int(xs.min())} to {int(xs.max())}, rows {int(ys.min())} to {int(ys.max())}; {big} by more than 8 levels of 255' if n else ''))
        if n:
            try: jpg(side([op(newdir+f'/{v}.preview.png'),op(mainprev(v))]),out+f'/{pairdir}/{v}.preview.{name}-left-main-right.jpg')
            except Exception as e: lines.append(f'  no pair for {v}: a preview is missing')
    open(out+f'/{label}','w').write('COUNTS at the rough tier, 640x360 (230,400 pixels a view), tick 0, seed 1936, against main 8f77a8ff; a pixel differs where any of its four numbers does. The PAIRS beside this file are at the preview tier, 1280x720, the view\'s own tick and seed, both sides.\n'+'\n'.join(lines)+'\n'); print('\n'.join(lines))
if 'build' in sys.argv:
    jpg(op(mainp+'/causeway.test.preview.png'),out+'/pair/p1.jpg'); jpg(op(B+'/causeway.test.preview.png'),out+'/pair/p2.jpg')
    jpg(side([op(mainp+'/causeway.test.preview.png'),op(B+'/causeway.test.preview.png'),op(S04)]),out+'/causeway.test-before-build-S04.jpg')
    jpg(side([op(B+'/causeway.test.preview.png'),op(S04)]),out+'/causeway.test-build-beside-S04.jpg')
    count(B,'counts.txt','for-ruling','build')
if 'wall' in sys.argv: count(W,'wall/counts.txt','wall','wall')
if 'stand' in sys.argv:
    for f in sorted(os.listdir(B+'/stand')):
        if f.endswith('.png'): jpg(op(B+'/stand/'+f),out+'/stand/'+f.replace('.rough.png','.jpg'))
# every picture as it stands, single, unmarked
for src,name in ((B,'build'),(W,'wall'),(N,'main')):
    os.makedirs(out+'/single/'+name,exist_ok=True)
    for f in sorted(os.listdir(src)):
        if f.endswith('.png'):
            try: jpg(fit(op(src+'/'+f)),out+'/single/'+name+'/'+f[:-4]+'.jpg')
            except Exception as e: print('skip',src,f,e)
