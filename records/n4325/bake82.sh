#!/bin/bash
# Hand take 82: the recipe's four commands (src/hands/model.json, commands), from the root of the bake's tree, the machine at rest.
B=/dev/shm/blender-4.5.17/blender; T=/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/bake82; L=$T/bake.log
mkdir -p $T/model; cd /dev/shm/hands-bake-wt || exit 9
free() { echo "work MB $(df -m --output=avail /home/user/workspace | tail -1 | tr -d ' ') memory MB $(df -m --output=avail /dev/shm | tail -1 | tr -d ' ')"; }
echo "head $(git rev-parse HEAD) status lines $(git status --porcelain | wc -l) others running: vitest $(pgrep -fc vitest) still $(pgrep -fc 'tools/still.mjs') $(free) at $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L
step() { local name=$1; shift; local s=$SECONDS; "$@" > $T/$name.out 2>&1; local rc=$?; echo "$name rc $rc seconds $((SECONDS-s)) $(free) at $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; return $rc; }
step build-full $B -b --python pipeline/blender/hands/build.py -- --out $T/model &&
step mirror-full python3 pipeline/blender/hands/mirror.py $T/model &&
step build-rough $B -b --python pipeline/blender/hands/build.py -- --out $T/model/rough --tier rough &&
step mirror-rough python3 pipeline/blender/hands/mirror.py $T/model/rough
echo "all rc $? take MB $(du -sm $T | cut -f1)" >> $L; touch $T/bake.done
