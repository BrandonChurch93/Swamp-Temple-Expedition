# Scratch, not in the repo: are the differing px lighter or darker after? Numbers alone; no picture is written or marked.
import numpy as np
from PIL import Image
F='proof-t38/rough'; A=np.array([176,218,242]); out=[]
def grow(m,k):
    o=m.copy()
    for dy in range(-k,k+1):
        for dx in range(-k,k+1): o|=np.roll(np.roll(m,dy,0),dx,1)
    return o
for r in ('roots.walker','roots.test','logrun.test'):
    pb,pa=(np.asarray(Image.open(f'{F}/{s}/{r}.png').convert('RGB')).astype(int) for s in ('before','after'))
    ib,ia=(np.asarray(Image.open(f'{F}/{s}/{r}.ids.png').convert('RGB')).astype(int) for s in ('before','after'))
    d=(pb!=pa).any(axis=2); an=(np.abs(ib-A)<=2).all(axis=2)|(np.abs(ia-A)<=2).all(axis=2); g=grow(an,2)
    for label,m in (('on the animal or within 2 px',d&g),('off the animal',d&~g)):
        s=pa[m].sum(axis=1)-pb[m].sum(axis=1)
        out.append(f"{r}, differing px {label}: {int(m.sum())}; lighter after {int((s>0).sum())}, darker after {int((s<0).sum())}, same sum {int((s==0).sum())}; mean before {', '.join('%.1f'%v for v in pb[m].mean(axis=0))}; mean after {', '.join('%.1f'%v for v in pa[m].mean(axis=0))}; largest change of a channel {int(np.abs(pa[m]-pb[m]).max())}")
open('proof-t38/offsign-rough.txt','w').write('\n'.join(out)+'\n'); print('\n'.join(out))
