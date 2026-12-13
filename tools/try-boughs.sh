#!/bin/bash
# usage: try-boughs.sh <name> <python dict of boughs keys to set>
set -e
R=/home/user/workspace/Swamp-Temple-Expedition; cd $R/out/work/wt-bake
python3 - "$2" <<'P'
import json,sys,re
F='pipeline/blender/heart/shapes.json'; raw=open(F,encoding='utf8').read(); S=json.loads(raw); S['boughs'].update(eval(sys.argv[1]))
open('/tmp/shapes-try.json','w',encoding='utf8').write(json.dumps(S))
P
cp pipeline/blender/heart/shapes.json /tmp/shapes-keep.json; cp /tmp/shapes-try.json pipeline/blender/heart/shapes.json
df -BM --output=avail / /dev/shm | tail -2 | tr '\n' ' '
rm -rf /dev/shm/heart-shape/crown-$1; ../../../.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/heart/build.py -- --out /dev/shm/heart-shape/crown-$1 < /dev/null > /tmp/bake-crown-$1.log 2>&1 || echo BAKE FAILED
cp /tmp/shapes-keep.json pipeline/blender/heart/shapes.json
rg "^MADE" /tmp/bake-crown-$1.log | cut -c1-140
cmp -s /dev/shm/heart-shape/crown-$1/giant-tree-of-the-heart-crown.glb $R/public/models/heart/giant-tree-of-the-heart-crown.glb && echo "crown: same bytes as main"
cd $R; TOP=/dev/shm/heart-shape/crown-$1 .tools/blender-4.5.17-linux-x64/blender -b --python out/work/measure-shape/idbuf.py -- $R $R/public/models/heart/stone $R/out/work/measure-shape/id-b-$1.npz > /tmp/idbuf-b.log 2>&1 || echo RAYS FAILED
python3 - $1 <<'P'
import numpy as np, sys
Z=np.load('/home/user/workspace/Swamp-Temple-Expedition/out/work/measure-shape/id-b-%s.npz'%sys.argv[1]); ids=Z['ids']; names=list(Z['names']); b=[i for i,n in enumerate(names) if n.startswith('low-boughs')][0]
m=ids==b; ys,xs=np.nonzero(m)
print('boughs %.2f%% of frame; rows %s-%s; top 150 rows: boughs %.0f%%, sky %.0f%%; top 40 rows boughs %.0f%%; whole sky %.2f%%'%(100*m.mean(), ys.min() if m.any() else '-', ys.max() if m.any() else '-', 100*m[:150].mean(), 100*(ids[:150]<0).mean(), 100*m[:40].mean(), 100*(ids<0).mean()))
if m.any(): print('  by 160-px column bands, share of top 60 rows:', ' '.join('%d'%round(100*m[:60,x:x+160].mean()) for x in range(0,1280,160)))
P
