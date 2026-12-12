#!/bin/bash
# n4565 point 1: the red file once more, alone, on main 1b9ffa497 (ste-pairs detached there, clean): npm test -- tests/creatures/live-page.test.mjs, test and limits unchanged.
# A watch reads the free room every 2 s (as in the first run: under 500 MB written down, under 400 MB the run stopped) and the load every 30 s.
cd /home/user/workspace/ste-pairs; G=out/work/near/slow-1b9ffa497/rerun
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
free_mb > $G/least-now.txt
( n=0; while [ ! -e $G/END ]; do f=$(free_mb); l=$(cat $G/least-now.txt); [ "$f" -lt "$l" ] && echo $f > $G/least-now.txt
  if [ "$f" -lt 500 ] && [ ! -e $G/UNDER-500.txt ]; then echo "UNDER 500 at $(TZ=America/Boise date): free $f MB" > $G/UNDER-500.txt; fi
  if [ "$f" -lt 400 ]; then echo "STOPPED at $(TZ=America/Boise date): free $f MB" >> $G/STOPPED.txt; pkill -f "vitest"; pkill -f "vite/bin/vite.js"; fi
  [ $((n % 15)) = 0 ] && echo "$(TZ=America/Boise date +%H:%M:%S) load $(cut -d' ' -f1-3 /proc/loadavg) free $f" >> $G/load.txt; n=$((n + 1)); sleep 2; done ) &
q=$G/raw-rerun-tests_creatures_live-page.test.mjs.log
{ echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD) (detached at main), tree $(git rev-parse 'HEAD^{tree}')"; echo "TREE $(git status --short | grep -v '^?? node_modules$' | wc -l) changed files"; echo "DATE $(TZ=America/Boise date)"; echo "FREE DISK BEFORE $(free_mb) MB"; echo "LOAD AT START $(cat /proc/loadavg)"; echo "COMMAND npm test -- tests/creatures/live-page.test.mjs"; } > $q
s=$(date +%s); npm test -- tests/creatures/live-page.test.mjs >> $q 2>&1; rc=$?; e=$(( $(date +%s) - s ))
{ echo "RC $rc"; echo "SECONDS $e"; echo "LOAD AT END $(cat /proc/loadavg)"; echo "LEAST FREE $(cat $G/least-now.txt) MB"; echo "FREE DISK AFTER $(free_mb) MB"; echo "ENDED $(TZ=America/Boise date)"; } >> $q
touch $G/END; touch $G/done; wait
