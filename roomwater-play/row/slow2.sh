#!/bin/bash
cd /home/user/workspace/escape-record
W=out/work/row
for f in src/scenes/escape/made.test.ts src/scenes/escape/escape.test.ts; do
  n=$(basename $f .test.ts)
  { echo "HEAD $(git rev-parse HEAD) + the turn uncommitted (git status --short: $(git status --short | tr '\n' ';')); $(TZ=America/Boise date '+%I:%M:%S %p') MT"; echo "\$ npm test -- $f"; s=$(date +%s); npm test -- $f 2>&1 | sed 's/\x1b\[[0-9;]*m//g'; echo "RC: ${PIPESTATUS[0]}"; echo "SECONDS: $(( $(date +%s) - s ))"; } > $W/slow-$n.txt 2>&1
done
echo "ALL DONE $(TZ=America/Boise date '+%I:%M:%S %p')" > $W/slow2.done
