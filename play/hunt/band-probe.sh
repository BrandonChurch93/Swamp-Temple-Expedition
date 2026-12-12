#!/bin/bash
# The band probe of n4213, to run the same on any built folder:
#   band-probe.sh <name> <built folder> <head> <kind: shell|full> <plan: fine|tilt|level>
# It writes <O>/band-<name>.json (numbers only; no picture is written), .log (the raw log: WHO, HEAD, COMMAND, RC) and
# .txt (the table of band.py: rows 694 to 746 beside the 53 rows above and the 53 under).
cd /home/user/workspace/ste-pairs
O=/home/user/workspace/ste/out/work/near/band
{ echo "WHO scenes_near_builder"; echo "HEAD $3 (built: $2)"; echo "COMMAND NEAR_WAIT_S=${NEAR_WAIT_S:-45} NEAR_MIDDLE=${NEAR_MIDDLE:-50} NEAR_MOST_S=${NEAR_MOST_S:-540} node out/work/near/band/hunt5.mjs $O/band-$1.json $2 835 3000000 40 $4 $5 ; python3 out/work/near/band/band.py $O/band-$1.json"; echo "START $(TZ=America/Boise date)"
  node out/work/near/band/hunt5.mjs $O/band-$1.json "$2" 835 3000000 40 "$4" "$5" 2>&1 | cut -c1-6500; echo "RC ${PIPESTATUS[0]}"; echo "END $(TZ=America/Boise date)"; } > $O/band-$1.log 2>&1
python3 out/work/near/band/band.py $O/band-$1.json > $O/band-$1.txt 2>&1
echo done > $O/band-$1.done
