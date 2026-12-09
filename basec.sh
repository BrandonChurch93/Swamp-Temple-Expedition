#!/bin/bash
# Scratch: (c) on the batch's base: two draws at the rough tier, one after the other, never two at once. First the base, he looks where the
# head's line stood in the morning's record; then the base with the hands' head merged in (the scratch tree), at its own line.
date > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/basec.start
cd /home/user/workspace/hands-base-tree || exit 1
cp /tmp/next/zz-pair.test.mjs tests/hands/zz-pair.test.mjs
PAIR_PRESET=crossing PAIR_AIM=/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/proof/dropped-over-water.head.json PAIR_OUT=/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/proof/dropped-over-water.base.png npx vitest run tests/hands/zz-pair.test.mjs > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/pair-base.log 2>&1; echo "base EXIT $?" >> /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/basec.start
date >> /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/basec.start
cd /home/user/workspace/hands-merged-tree || exit 1
cp /tmp/next/zz-pair.test.mjs tests/hands/zz-pair.test.mjs
PAIR_PRESET=crossing PAIR_OUT=/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/proof/dropped-over-water.merged.png npx vitest run tests/hands/zz-pair.test.mjs > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/pair-merged.log 2>&1; echo "merged EXIT $?" >> /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/basec.start
date > /home/user/workspace/Swamp-Temple-Expedition/out/work/hands/basec.done
