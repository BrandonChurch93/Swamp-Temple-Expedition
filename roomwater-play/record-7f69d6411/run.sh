#!/bin/bash
# The escape record on main 7f69d6411 (the deputy's note n4169). Nothing is removed by this script.
cd /home/user/workspace/escape-record
W=out/work/record5
( while [ ! -f $W/run.done ]; do echo "$(TZ=America/Boise date '+%I:%M:%S %p') disk $(df -m . | awk 'END{print $4}') MB, memory disk $(df -m /dev/shm | awk 'END{print $4}') MB" >> $W/disk-samples.txt; sleep 5; done ) &
date +%s > $W/run.start
{ echo "HEAD $(git rev-parse HEAD) (branch $(git branch --show-current)), tree $(git rev-parse HEAD^{tree}); git status --short: $(git status --short | wc -l) lines; $(TZ=America/Boise date '+%Y-%m-%d %I:%M:%S %p') MT"; echo '$ npm run walk -- --escape'; s=$(date +%s); npm run walk -- --escape 2>&1 | sed 's/\x1b\[[0-9;]*m//g'; echo "RC: ${PIPESTATUS[0]}"; echo "SECONDS: $(( $(date +%s) - s ))"; echo "ENDED: $(TZ=America/Boise date '+%I:%M:%S %p') MT"; } > $W/escape-run.txt 2>&1
# Keep: only the reports of the escape lists that this run wrote (escape-*.report.json, newer than the run's start).
s=$(date +%s); fail=0; n=0
for f in $(find out/work/walk -maxdepth 1 -name 'escape-*.report.json' -newer $W/run.start | LC_ALL=C sort); do
  n=$((n+1)); echo "\$ npm run keep -- --file $f --to out/keep/phase-4 --replace" >> $W/keep.txt
  npm run keep -- --file $f --to out/keep/phase-4 --replace >> $W/keep.txt 2>&1; rc=$?; echo "RC: $rc" >> $W/keep.txt; [ $rc -ne 0 ] && fail=$((fail+1))
done
echo "keeps made: $n; failed: $fail; seconds $(( $(date +%s) - s ))" >> $W/keep.txt
echo done > $W/run.done
