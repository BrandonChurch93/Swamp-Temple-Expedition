#!/bin/bash
# Scratch: (b) on the batch's base, by code, no draw. Two vitest runs in the scratch tree hands-base-tree, one after the other.
cd /home/user/workspace/hands-base-tree
date > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/baseb.start
PLACES_OUT=/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/places-base.tsv npx vitest run src/hands/zz-places.test.ts > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/baseb-places.raw 2>&1; echo "places EXIT $?" >> /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/baseb.start
date >> /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/baseb.start
CONTROL_OUT=/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/control-base.tsv npx vitest run src/hands/zz-control.test.ts > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/baseb-control.raw 2>&1; echo "control EXIT $?" >> /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/baseb.start
date > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/baseb.done
