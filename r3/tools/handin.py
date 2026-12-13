import os, json, random, numpy as np
from PIL import Image
R='/home/user/workspace/Swamp-Temple-Expedition'
F=R+'/out/work/cw/f'; B=R+'/out/work/cw/base'; N='/home/user/prep/main2-wt/out/work/base'
out='/home/user/prep/report-wt'
os.makedirs(out+'/read',exist_ok=True)
views='causeway.test crossing.test gate.test landing.test boardwalk.test boardwalk.look hands.test alligator.test logrun.test roots.test flooded.test heart.test escape.test sideroom.test spider.test'.split()
def mainp(v,t):
    p=B+f'/{v}.{t}.png'
    if not os.path.exists(p): p=N+f'/{v}.{t}.png'
    if not os.path.exists(p): p=f'/tmp/b2/{v}.{t}.png'
    return p
# counts at rough against main
lines=[]
for v in views:
    a=np.asarray(Image.open(mainp(v,'rough')).convert('RGBA')); b=np.asarray(Image.open(F+f'/{v}.rough.png').convert('RGBA'))
    assert a.shape==b.shape,(v,a.shape,b.shape)
    d=(a!=b).any(axis=2); n=int(d.sum()); ys,xs=np.nonzero(d)
    big=int((np.abs(a.astype(int)-b.astype(int)).max(axis=2)>8).sum())
    lines.append(f'{v}: {n} of {d.size} differ'+(f'; columns {int(xs.min())} to {int(xs.max())}, rows {int(ys.min())} to {int(ys.max())}; {big} by more than 8 levels of 255' if n else ''))
head=json.load(open(F+'/causeway.test.rough.json'))['code']['commit']
open(out+'/r3/counts-final.txt','w').write(f'COUNTS at the rough tier, 640x360 (230,400 pixels a view), tick 0, seed 1936: the quality branch at {head[:8]} against main 8f77a8ff; a pixel differs where any of its four numbers does.\n'+'\n'.join(lines)+'\n')
print('\n'.join(lines))
# cost
cost=[]
for v in ('causeway.test','crossing.test','gate.test'):
    for t in ('rough','preview'):
        try:
            m=json.load(open(mainp(v,t)[:-4]+'.json')); h=json.load(open(F+f'/{v}.{t}.json'))
            cost.append(f"{v} {t}: draw calls {m['drawn']['drawCalls']:,} main, {h['drawn']['drawCalls']:,} head; triangles {m['drawn']['triangles']:,} main, {h['drawn']['triangles']:,} head; seconds {m['seconds']:.1f} main, {h['seconds']:.1f} head")
        except Exception as e: cost.append(f'{v} {t}: not read ({e})')
open(out+'/r3/cost-final.txt','w').write('\n'.join(cost)+'\n'); print('\n'.join(cost))
# single stills, neutral names, the key printed and not written into the branch
items=[]
for v in views[:8]:
    items.append((v+' head',F+f'/{v}.preview.png')); items.append((v+' main',mainp(v,'preview')))
for s in ('forecourt-right','deck-back-right','crossing-right-corner','crossing-right-front'):
    items.append(('standing place '+s+' head',F+f'/stand/{s}.preview.png'))
random.Random(4734).shuffle(items)
key=[]
for i,(what,p) in enumerate(items,1):
    im=Image.open(p).convert('RGB'); assert im.size==(1280,720),(p,im.size)
    im.save(out+f'/read/{i:02d}.jpg',quality=92); key.append(f'{i:02d} {what}')
open('/tmp/key.txt','w').write('\n'.join(key)+'\n'); print('\n'.join(key))
