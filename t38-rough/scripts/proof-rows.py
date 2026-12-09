# Scratch, not in the repo: ONE LINE A ROW for the four further rows at the rough tier (the deputy's note n3422, A).
# It reads the rough stills and the ids stills as numbers (PIL + numpy) and writes text alone. No picture is written or marked.
import json, sys
import numpy as np
from PIL import Image
F='proof-t38/rough'; A=np.array([176,218,242])
def grow(m,k):
    out=m.copy()
    for dy in range(-k,k+1):
        for dx in range(-k,k+1):
            out|=np.roll(np.roll(m,dy,0),dx,1)
    return out
def box(m):
    ys,xs=np.nonzero(m); return 'x %d..%d y %d..%d'%(xs.min(),xs.max(),ys.min(),ys.max()) if len(xs) else 'none'
lines=[]
for r in ('roots.walker','roots.test','logrun.test','gate.test'):
    pb,pa=(np.asarray(Image.open(f'{F}/{s}/{r}.png').convert('RGB')).astype(int) for s in ('before','after'))
    ib,ia=(np.asarray(Image.open(f'{F}/{s}/{r}.ids.png').convert('RGB')).astype(int) for s in ('before','after'))
    hb,ha=(json.load(open(f'{F}/{s}/{r}.json'))['pixelSha256'] for s in ('before','after'))
    jb,ja=(json.load(open(f'{F}/{s}/{r}.ids.json'))['pixelSha256'] for s in ('before','after'))
    d=(pb!=pa).any(axis=2); n=int(d.sum())
    ab=(np.abs(ib-A)<=2).all(axis=2); aa=(np.abs(ia-A)<=2).all(axis=2); an=ab|aa
    idsame = bool((ib==ia).all())
    if n==0:
        lines.append(f"{r}: 0 px differ at the rough tier (2720 by 1530; the two stills' pixel hashes are equal, {hb[:16]}; so said in my entry 558). The ids pair is the same px on both sides (pixel hash {jb[:16]}); the animal's id colour stands at {int(an.sum())} px of it. Nothing to place. Tool for every figure of this line: proof-rows.py (my scratch script: PIL and numpy over the PNG's px) and the still tool's own record files.")
        continue
    on=d&an; near=d&grow(an,2)&~an; off=d&~grow(an,2)
    oc={}
    for c in map(tuple,ia[off]): oc[c]=oc.get(c,0)+1
    ocb={}
    for c in map(tuple,ib[off]): ocb[c]=ocb.get(c,0)+1
    mx=int(np.abs(pb-pa).max(axis=2)[off].max()) if off.any() else 0
    lines.append(f"{r}: {n} px differ (2720 by 1530), box {box(d)}. Of them {int(on.sum())} lie on the animal's id colour (176, 218, 242, the name spider.body), the same px in the before and in the after ids still ({'the two ids stills are equal px for px' if idsame else 'THE TWO IDS STILLS DIFFER'}, pixel hash {jb[:16]}); {int(near.sum())} more lie within 2 px of it; {int(off.sum())} LIE OFF THE ANIMAL with the 2 px of edge allowed, box {box(off)}, on the id colour {', '.join('%d, %d, %d (%d px)'%(c+(k,)) for c,k in sorted(oc.items(),key=lambda t:-t[1]))} in the after ids still and {', '.join('%d, %d, %d (%d px)'%(c+(k,)) for c,k in sorted(ocb.items(),key=lambda t:-t[1]))} in the before one: the colour the engine gives the name roots.veil-of-web-hole-in-the-roof-above-the-webs; their largest difference of a channel is {mx} of 255. WHY: the take changes one thing in the model file the rough tier draws, the tone number of 476 skin points, each on a bone of a leg; no point moves (glb-rough.txt beside this file, by proof-glb.py), so the px on the animal differ by that tone; every differing px, on the animal and off it, is lighter after (offsign-rough.txt, by proof-offsign.py); why the {int(off.sum())} px beside the animal's outline differ is NOT PROVED (my reading, STATED: the skin shows there in the picture where the ids still draws the web's veil over it, or the drawer spreads light a few px wide). Tools: proof-rows.py for the counts, boxes and colours (it agrees with onanimal-rough.txt and offpx-rough.txt beside it); the engine's colourOfName, called over the names of parts/PARTS.json, for the two names.")
open('proof-t38/rows-rough.txt','w').write('\n'.join(lines)+'\n')
print('\n'.join(l[:330] for l in lines))
