#!/bin/bash
# try-stone.sh <name> <file.glb>... : bakes the bake worktree's shapes as they stand (through stone.py and its named setting) into the
# memory disk, says which files differ from what the clone holds, lays the named files into the clone (nothing committed), builds and
# draws heart.test to out/work/tries/<name>.png. One job at a time; the room is read first. A try: not kept, not handed in.
set -e; N=$1; shift; R=/home/user/workspace/Swamp-Temple-Expedition; cd $R/out/work/wt-bake
W=$(df -BM --output=avail / | tail -1 | tr -dc 0-9); M=$(df -BM --output=avail /dev/shm | tail -1 | tr -dc 0-9); echo "room $W MB work, $M MB memory disk"; [ $W -ge 700 ] && [ $M -ge 2200 ]
../../../.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/heart/stone.py -- --out /dev/shm/heart-shape/$N < /dev/null > /tmp/bake-$N.log 2>&1 || { tail -5 /tmp/bake-$N.log; exit 1; }
cd /dev/shm/heart-shape/$N; for f in $(find . -name '*.glb' | sort); do cmp -s $f $R/public/models/heart/stone/$f || echo "  differs from the clone's: $f"; done
cd $R; [ $# -gt 0 ] || exit 0
python3 out/work/wt-report/tools/lay-shape.py /dev/shm/heart-shape/$N "$@" | grep "triangles of"
npm run build > /tmp/build-try.log 2>&1
npm run still -- --scene world --view heart.test --tier preview --width 1280 --height 720 --seed 1936 --out out/work/tries/$N.png > /tmp/still-$N.log 2>&1; echo "still rc $?"
