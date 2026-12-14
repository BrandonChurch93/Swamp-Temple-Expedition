#!/bin/bash
# rays.sh <bake name>: the id buffer of the judged view through a bake folder's full set (nothing drawn), and who stands in the side columns
R=/home/user/workspace/Swamp-Temple-Expedition; cd $R
.tools/blender-4.5.17-linux-x64/blender -b --python out/work/measure-shape/idbuf.py -- $R /dev/shm/heart-shape/$1 $R/out/work/measure-shape/id-$1.npz > /tmp/idbuf-$1.log 2>&1 || echo RAYS FAILED
python3 - $1 <<'P'
import numpy as np, sys
Z=np.load('/home/user/workspace/Swamp-Temple-Expedition/out/work/measure-shape/id-%s.npz'%sys.argv[1]); ids=Z['ids']; names=list(Z['names']); dist=Z['dist']
for i,n in enumerate(names):
    m=ids==i
    if m.mean()>0.003 and (m[:,:260].any() or m[:,1050:].any()):
        ys,xs=np.nonzero(m); print('  %-50s %5.2f%%  x %4d-%4d  y %3d-%3d  %.1f-%.1f m'%(n[:50],100*m.mean(),xs.min(),xs.max(),ys.min(),ys.max(),dist[m].min(),dist[m].max()))
print('  sky %.2f%%'%(100*(ids<0).mean()))
P
