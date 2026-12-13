# usage: differ.py <newdir> -> names of views whose rough still differs from main's
import os, sys, numpy as np
from PIL import Image
R='/home/user/workspace/Swamp-Temple-Expedition'
views='causeway.test crossing.test gate.test landing.test boardwalk.test boardwalk.look hands.test alligator.test logrun.test roots.test flooded.test heart.test escape.test sideroom.test spider.test'.split()
out=[]
for v in views:
    bp=R+f'/out/work/cw/base/{v}.rough.png'
    if not os.path.exists(bp): bp=f'/tmp/b2/{v}.rough.png'
    a=np.asarray(Image.open(bp).convert('RGBA')); b=np.asarray(Image.open(sys.argv[1]+f'/{v}.rough.png').convert('RGBA'))
    if (a!=b).any(): out.append(v)
print(' '.join(out))
