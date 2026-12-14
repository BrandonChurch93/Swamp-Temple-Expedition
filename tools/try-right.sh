#!/bin/bash
# try-right.sh <name>: a try of the right-hand frame on the clone as it stands: bakes the bake worktree as it stands to out/work/bakes/<name>, says which
# files differ from the clone's, copies the new clasp file and the bake's two tables into the clone (nothing committed), builds, draws heart.test to
# out/work/tries/<name>.png. One job at a time; both free figures read first (800 MB work, 2,400 MB memory).
set -e; N=$1; R=/home/user/workspace/Swamp-Temple-Expedition; B=$R/out/work/bakes/$N; F=roots-that-clasp-the-end-of-the-passage-wall-at-the-right.glb; cd $R/out/work/wt-bake
W=$(df -BM --output=avail / | tail -1 | tr -dc 0-9); M=$(df -BM --output=avail /dev/shm | tail -1 | tr -dc 0-9); echo "room $W MB work, $M MB memory disk"; [ $W -ge 800 ] && [ $M -ge 2400 ]
../../../.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/heart/stone.py -- --out $B < /dev/null > /tmp/bake-$N.log 2>&1 || { tail -5 /tmp/bake-$N.log; exit 1; }
grep "CLASP ROOTS" /tmp/bake-$N.log | tail -1 | cut -c1-300
cd $B; for f in $(find . -name '*.glb' | sort); do cmp -s $f $R/public/models/heart/stone/$f || echo "  differs from the clone's: $f"; done
cd $R; for s in '' rough/; do cp $B/$s$F public/models/heart/stone/$s$F; cp $B/${s}models.json public/models/heart/stone/${s}models.json; done
npm run build > /tmp/build-try.log 2>&1
npm run still -- --scene world --view heart.test --tier preview --width 1280 --height 720 --seed 1936 --out out/work/tries/$N.png > /tmp/still-$N.log 2>&1; echo "still rc $?"
