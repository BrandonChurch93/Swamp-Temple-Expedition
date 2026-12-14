#!/bin/bash
# Phase 4's checks that need no picture, on main bd5306b05 (the deputy's note n4816). Each step alone, one after
# the other; both streams of each into its own file. Nothing is removed, mended or kept under out/keep.
cd /home/user/workspace/phase4-bd5306b05
W=out/work/phase4
free() { echo "work $(df -m / | awk 'END{print $4}') MB, memory disk $(df -m /dev/shm | awk 'END{print $4}') MB"; }
( while [ ! -f $W/run.done ]; do echo "$(TZ=America/Boise date '+%I:%M:%S %p') $(free)" >> $W/disk-samples.txt; sleep 5; done ) &
step() { # name, command...
  local name=$1; shift
  echo "$name START $(TZ=America/Boise date '+%-I:%M:%S %p') free $(free): $*" >> $W/times.txt
  date +%s > $W/$name.start
  { echo "HEAD $(git rev-parse HEAD), tree $(git rev-parse 'HEAD^{tree}'); git status --short: $(git status --short | wc -l) lines; $(TZ=America/Boise date '+%Y-%m-%d %I:%M:%S %p') MST"; echo "\$ $*"; s=$(date +%s); "$@" 2>&1 | sed 's/\x1b\[[0-9;]*m//g'; rc=${PIPESTATUS[0]}; echo "RC: $rc"; echo "SECONDS: $(( $(date +%s) - s ))"; echo "ENDED: $(TZ=America/Boise date '+%I:%M:%S %p') MST"; } > $W/$name.txt 2>&1
  echo "$name END $(tail -3 $W/$name.txt | tr '\n' ' ') free $(free)" >> $W/times.txt
}
step 1-escape    npm run walk -- --escape
step 3-set-backs npm run walk -- --set-backs
step 4-logs      npm run walk -- --logs
step 2a-perform  npm run -s perform -- --take whole
step 2b-walk     npm run -s walk -- --inputs out/work/takes/whole.inputs.json
step 2c-take     npm run -s take -- --file out/work/walk/whole.inputs.take.json
echo ALLDONE >> $W/times.txt
echo done > $W/run.done
