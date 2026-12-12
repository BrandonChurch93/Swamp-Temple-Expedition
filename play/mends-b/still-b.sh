#!/bin/bash
# One working build of the tree as it stands, then one film still of alligator.test (2720x1530), with a watch on the free room (stop under 600 MB).  bash still-b.sh <name>
cd /home/user/workspace/ste-pairs; M=out/work/near/mends; N=$1
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
( least=$(free_mb); while [ ! -e $M/$N.done ]; do f=$(free_mb); [ "$f" -lt "$least" ] && least=$f; echo $least > $M/$N.least; if [ "$f" -lt 600 ]; then echo "STOPPED free $f" >> $M/$N.stopped; pkill -f tools/still.mjs; pkill -f "vite build"; fi; sleep 2; done ) &
{ echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD) (branch $(git rev-parse --abbrev-ref HEAD)); changed files: $(git status --short | grep -v node_modules | cut -c4- | tr '\n' ' ')"; echo "DATE $(TZ=America/Boise date)"; echo "FREE DISK BEFORE $(free_mb) MB"
echo "COMMAND npm run build -- --mode working"; s=$(date +%s); npm run build -- --mode working 2>&1 | tail -4; echo "RC ${PIPESTATUS[0]}"; echo "SECONDS $(( $(date +%s) - s ))"
echo "COMMAND npm run still -- --scene world --view alligator.test --tier film --width 2720 --height 1530 --out $M/$N.png"; s=$(date +%s); npm run still -- --scene world --view alligator.test --tier film --width 2720 --height 1530 --out $M/$N.png 2>&1; echo "RC $?"; echo "SECONDS $(( $(date +%s) - s ))"; echo "FREE DISK AFTER $(free_mb) MB"; echo "ENDED $(TZ=America/Boise date)"; } > $M/$N.log 2>&1
touch $M/$N.done
