#!/bin/bash
# n4275: near's 24 slow files on main 1b125ef1c, one at a time, a raw log each (WHO, HEAD, COMMAND, RC). Stops under 500 MB free.
cd /home/user/workspace/ste-pairs; G=out/work/near/slow
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
( least=$(free_mb); while [ ! -e $G/END ]; do f=$(free_mb); [ "$f" -lt "$least" ] && least=$f; echo $least > $G/least.txt; sleep 2; done ) &
n=0
for f in $(cat $G/files.txt); do
  n=$((n + 1)); q=$G/raw-$(printf %02d $n)-$(echo $f | tr '/' '_').log
  if [ "$(free_mb)" -lt 500 ]; then echo "STOPPED before $f: free $(free_mb) MB" >> $G/summary.txt; break; fi
  { echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD) (detached at main)"; echo "TREE $(git status --short | grep -v '^?? node_modules$' | wc -l) changed files"; echo "DATE $(TZ=America/Boise date)"; echo "FREE DISK BEFORE $(free_mb) MB"; echo "COMMAND npm test -- $f"; } > $q
  s=$(date +%s); npm test -- $f >> $q 2>&1; rc=$?; e=$(( $(date +%s) - s ))
  { echo "RC $rc"; echo "SECONDS $e"; echo "FREE DISK AFTER $(free_mb) MB"; echo "ENDED $(TZ=America/Boise date)"; } >> $q
  echo "$n $f RC $rc SECONDS $e FREE $(free_mb)" >> $G/summary.txt
done
touch $G/END; touch $G/done
