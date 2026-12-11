#!/bin/bash
# hunt3.sh <name> <height> <down> <latency> [hide] [kind]
cd /home/user/workspace/ste-pairs
O=/home/user/workspace/ste/out/work/near/band
{ echo "WHO scenes_near_builder"; echo "HEAD f4be589b9cfe6b5724f8ab36e16ead31f271034b (built: /home/user/workspace/ste-pairs/dist)"; echo "COMMAND node out/work/near/band/hunt3.mjs $O/hunt3-$1.json /home/user/workspace/ste-pairs/dist $2 $3 $4 '$5' $6"; echo "START $(TZ=America/Boise date)"
  node out/work/near/band/hunt3.mjs $O/hunt3-$1.json /home/user/workspace/ste-pairs/dist "$2" "$3" "$4" "$5" ${6:-shell} $7 2>&1 | cut -c1-3000; echo "RC ${PIPESTATUS[0]}"; echo "END $(TZ=America/Boise date)"; } > $O/hunt3-$1.log 2>&1
echo done > $O/hunt3-$1.done
