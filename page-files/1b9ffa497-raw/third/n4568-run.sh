#!/bin/bash
# tools_builder, n4568: tests/core/hint-session-emulator.test.mjs once, alone, on the clean tree at main 1b9ffa497, after
# dist/ was moved to the memory disk. The file builds its own site; the start line gives megabytes free and the build's
# peak, and the file is started only if the difference is 500 or more. Both disks are read each second from outside;
# under 600 MB (work) or 2,000 MB (memory) the test and its build are ended. No switch and no variable of the test is set.
WT=/home/user/workspace/Swamp-Temple-Expedition; RAW=$WT/out/work/play/n4568-raw; F=tests/core/hint-session-emulator.test.mjs
PEAK=510; OWN=out/work/test-core-hint-session
cd "$WT" || exit 9
free_mb() { echo $(( $(stat -f -c '%a*%S' .) / 1048576 )); }
mem_mb() { echo $(( $(stat -f -c '%a*%S' /dev/shm) / 1048576 )); }
log=$RAW/4-tests-core-hint-session-emulator.txt; : > "$RAW/status.txt"
FREE=$(free_mb); OLD=$(du -sm $OWN 2>/dev/null | cut -f1); OLD=${OLD:-0}
START="BUILD START LINE: free $FREE MB on the work disk; the build's peak $PEAK MB (counted: the size of public/; measured near 494 at 8:55 AM); difference $(( FREE - PEAK )) MB; the file empties its own old folder of $OLD MB first, so the lowest is forecast about $(( FREE + OLD - PEAK )) MB"
{ echo "WHO: /root/tools_builder (the main clone, a whole tree, detached)"; echo "HEAD: $(git rev-parse HEAD)"; echo "TREE: $(git rev-parse 'HEAD^{tree}')"; echo "CHANGED FILES: $(git status --porcelain | wc -l)"
  echo "BUILD MODE: the file builds its own site (vite build --outDir $OWN/dist --emptyOutDir); the working build of dist/ (rc 0, 8:55 AM) lies moved under /dev/shm/tools-moved/dist-working-1b9ffa497 (n4568) and is not read by this file"
  echo "PROOF SWITCH: not on: the file's own text does not ask the address word catchup ($(grep -c -i -E 'catchup|CATCH_UP' $F) lines); none set by me"
  echo "$START"; echo "FREE MB AT START: work $FREE, memory $(mem_mb)"
  echo "TIME: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "COMMAND: npm test -- $F"; echo "---- output"; } > "$log"
echo "$START" >> "$RAW/status.txt"
if [ $(( FREE - PEAK )) -lt 500 ]; then echo "NOT STARTED: the difference is under 500" | tee -a "$log" >> "$RAW/status.txt"; echo DONE >> "$RAW/status.txt"; exit 4; fi
( while true; do w=$(free_mb); m=$(mem_mb); echo "$(date +%s) $w $m" >> "$RAW/free-all.txt"; if [ "$w" -lt 600 ] || [ "$m" -lt 2000 ]; then echo "WATCH: work $w MB, memory $m MB: the run is stopped" >> "$RAW/status.txt"; touch "$RAW/STOP"; pkill -f vitest; pkill -f 'vite.js build'; fi; sleep 1; done ) &
SAMPLER=$!
t0=$(date +%s); npm test -- $F >> "$log" 2>&1; rc=$?; t1=$(date +%s)
sleep 2; kill $SAMPLER
least=$(awk '{ if(w==""||$2<w)w=$2; if(m==""||$3<m)m=$3 } END{print "work " w " MB, memory " m " MB"}' "$RAW/free-all.txt")
{ echo "---- end of output"; echo "WALL SECONDS: $(( t1 - t0 ))"; echo "LEAST FREE WHILE IT RAN, each second from outside: $least"; echo "RC: $rc"; } >> "$log"
echo "4-tests-core-hint-session-emulator RC $rc seconds $(( t1 - t0 )) least $least; free now $(free_mb)/$(mem_mb); own folder now: $(du -sm $OWN 2>/dev/null | cut -f1) MB" >> "$RAW/status.txt"; echo DONE >> "$RAW/status.txt"
