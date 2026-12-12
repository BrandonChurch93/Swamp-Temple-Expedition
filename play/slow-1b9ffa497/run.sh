#!/bin/bash
# n4533: near's four page files of the slow list on main 1b9ffa497 (ste-pairs detached there, clean): one working build, then the files one after the other,
# each by npm test -- <file>, its exit code caught, a raw log each (WHO, HEAD, COMMAND, RC). A watch reads the free room every 2 s and keeps the least of each step.
# A file starts only with 985 MB or more free (n4303: each builds a site of its own). Under 500 MB in a step is written down; under 400 MB the step is stopped.
cd /home/user/workspace/ste-pairs; G=out/work/near/slow-1b9ffa497
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
( while [ ! -e $G/END ]; do f=$(free_mb); l=$(cat $G/least-now.txt 2>/dev/null || echo 99999); [ "$f" -lt "$l" ] && echo $f > $G/least-now.txt
  if [ "$f" -lt 500 ] && [ ! -e $G/UNDER-500.txt ]; then echo "UNDER 500 at $(TZ=America/Boise date): free $f MB" > $G/UNDER-500.txt; fi
  if [ "$f" -lt 400 ]; then echo "STOPPED at $(TZ=America/Boise date): free $f MB" >> $G/STOPPED.txt; pkill -f "vitest"; pkill -f "vite/bin/vite.js"; fi; sleep 2; done ) &
head_of() { echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD) (detached at main), tree $(git rev-parse 'HEAD^{tree}')"; echo "TREE $(git status --short | grep -v '^?? node_modules$' | wc -l) changed files"; echo "DATE $(TZ=America/Boise date)"; echo "FREE DISK BEFORE $(free_mb) MB"; }
q=$G/raw-00-build.log; free_mb > $G/least-now.txt; { head_of; echo "COMMAND npm run build -- --mode working"; } > $q
s=$(date +%s); npm run build -- --mode working >> $q 2>&1; rc=$?; e=$(( $(date +%s) - s ))
{ echo "RC $rc"; echo "SECONDS $e"; echo "LEAST FREE $(cat $G/least-now.txt) MB"; echo "FREE DISK AFTER $(free_mb) MB"; echo "ENDED $(TZ=America/Boise date)"; } >> $q
echo "0 build RC $rc SECONDS $e LEAST $(cat $G/least-now.txt) FREE $(free_mb)" >> $G/summary.txt
n=0
[ "$rc" = 0 ] && for f in $(cat $G/files.txt); do
  n=$((n + 1)); q=$G/raw-$(printf %02d $n)-$(echo $f | tr '/' '_').log
  if [ "$(free_mb)" -lt 985 ]; then echo "NOT STARTED $f: free $(free_mb) MB, under 985" >> $G/summary.txt; break; fi
  free_mb > $G/least-now.txt; { head_of; echo "COMMAND npm test -- $f"; } > $q
  s=$(date +%s); npm test -- $f >> $q 2>&1; rc=$?; e=$(( $(date +%s) - s ))
  { echo "RC $rc"; echo "SECONDS $e"; echo "LEAST FREE $(cat $G/least-now.txt) MB"; echo "FREE DISK AFTER $(free_mb) MB"; echo "ENDED $(TZ=America/Boise date)"; } >> $q
  echo "$n $f RC $rc SECONDS $e LEAST $(cat $G/least-now.txt) FREE $(free_mb)" >> $G/summary.txt
done
touch $G/END; touch $G/done; wait
