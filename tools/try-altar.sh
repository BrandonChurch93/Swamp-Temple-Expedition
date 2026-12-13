#!/bin/bash
# try3.sh <name> : bakes the worktree's shapes as they stand into the memory disk and reads the altar's front by rays
set -e; N=$1; R=/home/user/workspace/Swamp-Temple-Expedition; cd $R/out/work/wt-bake
W=$(df -BM --output=avail / | tail -1 | tr -dc 0-9); M=$(df -BM --output=avail /dev/shm | tail -1 | tr -dc 0-9); echo "room $W MB work, $M MB memory disk"; [ $W -ge 700 ] && [ $M -ge 2200 ]
../../../.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/heart/stone.py -- --out /dev/shm/heart-shape/$N --shapes /tmp/shapes-try.json < /dev/null > /tmp/bake-$N.log 2>&1 || { tail -5 /tmp/bake-$N.log; exit 1; }
cd $R; TOP=/dev/shm/heart-shape/crown-r2 .tools/blender-4.5.17-linux-x64/blender -b --python out/work/measure-shape/idbuf.py -- $PWD /dev/shm/heart-shape/$N out/work/measure-shape/id-$N.npz < /dev/null > /tmp/id-$N.log 2>&1 || { tail -5 /tmp/id-$N.log; exit 1; }
python3 - <<P
import numpy as np
Z=np.load('out/work/measure-shape/id-$N.npz'); ids=Z['ids']; names=list(Z['names'])
b=ids[485:573,498:797]
print('altar front box:', '; '.join('%s %.0f'%(names[i].replace('.glb','')[:40] if i>=0 else 'sky',100*(b==i).mean()) for i in sorted(set(b.ravel()), key=lambda i:-(b==i).sum()) if (b==i).mean()>=0.01))
P
