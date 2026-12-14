#!/bin/bash
# rays-at.sh <name> <bake folder> <still.png>: the id buffer of the judged view through a bake folder's full set (nothing drawn), then front.py on the still.
R=/home/user/workspace/Swamp-Temple-Expedition; cd $R
.tools/blender-4.5.17-linux-x64/blender -b --python out/work/measure-shape/idbuf.py -- $R $2 $R/out/work/measure-shape/id-$1.npz > /tmp/idbuf-$1.log 2>&1 || echo RAYS FAILED
python3 out/work/wt-report/tools/front.py out/work/measure-shape/id-$1.npz $3
python3 - $1 $3 <<'P'
import numpy as np, sys
from PIL import Image
Z=np.load('out/work/measure-shape/id-%s.npz'%sys.argv[1]); ids=Z['ids']; names=list(Z['names']); im=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float); lum=im@[0.2126,0.7152,0.0722]
m=ids==names.index('stepping-slabs-in-front-of-the-altar.glb'); ys,xs=np.nonzero(m)
print('slabs %.2f%% of frame, x %d-%d, y %d-%d, mean colour %s, darker than 25: %.1f%%, green over red in %.1f%%'%(100*m.mean(),xs.min(),xs.max(),ys.min(),ys.max(),np.round(im[m].mean(0)).astype(int).tolist(),100*(lum[m]<25).mean(),100*(im[m][:,1]>im[m][:,0]).mean()))
P
