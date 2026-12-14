#!/bin/bash
# try-stone-disk.sh <name> [<file.glb>... | ALL]: as try-stone.sh, but the bake goes to the work disk (out/work/bakes/<name>), which has more room
# than the memory disk; ALL lays every file that differs from the clone's. Nothing committed. One job at a time; the room is read first.
set -e; N=$1; shift; R=/home/user/workspace/Swamp-Temple-Expedition; B=$R/out/work/bakes/$N; mkdir -p $R/out/work/bakes; cd $R/out/work/wt-bake
W=$(df -BM --output=avail / | tail -1 | tr -dc 0-9); M=$(df -BM --output=avail /dev/shm | tail -1 | tr -dc 0-9); echo "room $W MB work, $M MB memory disk"; [ $W -ge 700 ] && [ $M -ge 2200 ]
../../../.tools/blender-4.5.17-linux-x64/blender -b --python pipeline/blender/heart/stone.py -- --out $B < /dev/null > /tmp/bake-$N.log 2>&1 || { tail -5 /tmp/bake-$N.log; exit 1; }
cd $B; D=""; for f in $(find . -maxdepth 1 -name '*.glb' | sort); do cmp -s $f $R/public/models/heart/stone/$f || { echo "  differs from the clone's: $f"; D="$D ${f#./}"; }; done
for f in $(find ./rough -name '*.glb' | sort); do cmp -s $f $R/public/models/heart/stone/$f || echo "  differs from the clone's: $f"; done
cd $R; [ $# -gt 0 ] || exit 0; [ "$1" = ALL ] && set -- $D
python3 out/work/wt-report/tools/lay-shape.py $B "$@" | grep "triangles of"
npm run build > /tmp/build-try.log 2>&1
npm run still -- --scene world --view heart.test --tier preview --width 1280 --height 720 --seed 1936 --out out/work/tries/$N.png > /tmp/still-$N.log 2>&1; echo "still rc $?"
