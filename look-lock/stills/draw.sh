#!/bin/bash
# n4827 step 2: stills of named views from the tree's head at the film tier, each with its record. Removes nothing.
# Use: bash out/work/looklock/draw.sh <name>=<view> [<name>=<view> ...]   (the build is done before, by out/work/flooded/build.sh)
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
S=out/work/looklock/stills/summary.txt
say() { echo "$(TZ=America/Boise date '+%H:%M:%S') $*" >> $S; }
both() { echo "work-MB $(df -m / | awk 'NR==2{print $4}') shm-MB $(df -m /dev/shm | awk 'NR==2{print $4}')"; }
for PAIR in "$@"; do
  NAME=${PAIR%%=*}; VIEW=${PAIR#*=}
  say "BEFORE STILL $NAME of $VIEW at film (counted: under 12 MB) $(both); head $(git rev-parse HEAD) with $(git status --porcelain | wc -l) lines of git status"
  [ "$(df -m / | awk 'NR==2{print $4}')" -lt 560 ] && { say "no still under 560"; exit 6; }
  [ "$(df -m /dev/shm | awk 'NR==2{print $4}')" -lt 2100 ] && { say "no still, memory disk under 2100"; exit 6; }
  O=out/work/looklock/stills/$NAME.png; L=out/work/looklock/stills/$NAME.log
  { echo "WHO: /root/look_builder"; echo "WHEN: $(TZ=America/Boise date)"; echo "HEAD: $(git rev-parse HEAD) ($(git status --porcelain | wc -l) lines of git status)"; echo "COMMAND: npm run still -- --scene world --view $VIEW --tier film --out $O"; } > $L
  T0=$(date +%s); LEASTW=99999; LEASTM=99999
  npm run still -- --scene world --view $VIEW --tier film --out $O >> $L 2>&1 & SP=$!
  while kill -0 $SP 2>/dev/null; do w=$(df -m / | awk 'NR==2{print $4}'); m=$(df -m /dev/shm | awk 'NR==2{print $4}'); [ "$w" -lt "$LEASTW" ] && LEASTW=$w; [ "$m" -lt "$LEASTM" ] && LEASTM=$m; if [ "$w" -lt 520 ] || [ "$m" -lt 2050 ]; then echo "GUARD: free work $w MB, memory $m MB; the still is stopped" >> $L; pkill -TERM -P $SP; kill -TERM $SP; fi; sleep 2; done
  wait $SP; RC=$?
  { echo "SECONDS: $(( $(date +%s) - T0 ))"; echo "FREE-MB-LEAST: work $LEASTW memory $LEASTM"; echo "RC: $RC"; } >> $L
  say "still $NAME of $VIEW SECONDS $(( $(date +%s) - T0 )) RC $RC sha256 $(sha256sum $O 2>/dev/null | cut -c1-64) least work $LEASTW memory $LEASTM; $(both)"
  [ $RC -ne 0 ] && exit 4
done
say "END $(both)"
