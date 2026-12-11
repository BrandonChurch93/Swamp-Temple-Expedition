#!/bin/bash
# hunt5.sh <name> <height> <down> <latency> <kind> <plan> [swap file]   (env: NEAR_MOST_S, NEAR_MIDDLE, NEAR_WIDTH)
cd /home/user/workspace/ste-pairs
O=/home/user/workspace/ste/out/work/near/band
{ echo "WHO scenes_near_builder"; echo "HEAD f4be589b9cfe6b5724f8ab36e16ead31f271034b (built: /home/user/workspace/ste-pairs/dist)"; echo "COMMAND NEAR_MOST_S=${NEAR_MOST_S:-540} NEAR_MIDDLE=${NEAR_MIDDLE:-50} node out/work/near/band/hunt5.mjs $O/hunt5-$1.json /home/user/workspace/ste-pairs/dist $2 $3 $4 $5 $6 $7"; echo "START $(TZ=America/Boise date)"
  node out/work/near/band/hunt5.mjs $O/hunt5-$1.json /home/user/workspace/ste-pairs/dist "$2" "$3" "$4" "$5" "$6" $7 2>&1 | cut -c1-6500; echo "RC ${PIPESTATUS[0]}"; echo "END $(TZ=America/Boise date)"; } > $O/hunt5-$1.log 2>&1
echo done > $O/hunt5-$1.done
