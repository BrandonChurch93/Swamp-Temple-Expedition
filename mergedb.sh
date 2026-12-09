#!/bin/bash
# Scratch: (b) on the batch's base with the hands' head merged in (a scratch tree, no branch, no commit), by code, no draw.
date > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/mergedb.start
python3 /tmp/next/mergedtree.py > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/mergedb-tree.txt 2>&1; echo "tree EXIT $?" >> /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/mergedb.start
cd /home/user/workspace/hands-merged-tree || exit 1
cp /tmp/next/zz-places.test.ts /tmp/next/zz-control.test.ts src/hands/
PLACES_OUT=/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/places-merged.tsv npx vitest run src/hands/zz-places.test.ts > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/mergedb-places.raw 2>&1; echo "places EXIT $?" >> /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/mergedb.start
CONTROL_OUT=/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/control-merged.tsv npx vitest run src/hands/zz-control.test.ts > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/mergedb-control.raw 2>&1; echo "control EXIT $?" >> /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/mergedb.start
date > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/mergedb.done
