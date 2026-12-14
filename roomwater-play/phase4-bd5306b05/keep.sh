#!/bin/bash
# The keep of the lead's ruling U1 (the deputy's note n4826): the escape reports and the log lists' reports this run
# made at bd5306b05 (out/work/walk, 5:14 to 5:17 PM MST), kept under out/keep/phase-4 by the kit's own command.
# --replace for the 37 escape reports only: main keeps 37 of the same names there, made on 7f69d6411, and the gate's
# line reads not there while one report of another head lies under out/keep. Nothing is removed; nothing is committed here.
cd /home/user/workspace/phase4-bd5306b05
W=out/work/phase4
s=$(date +%s); n=0; fail=0
{ echo "HEAD $(git rev-parse HEAD) (branch $(git branch --show-current)); $(TZ=America/Boise date '+%Y-%m-%d %I:%M:%S %p') MST"
for f in $(ls out/work/walk/escape-*.report.json | LC_ALL=C sort); do
  n=$((n+1)); echo "\$ npm run -s keep -- --file $f --to out/keep/phase-4 --replace"
  npm run -s keep -- --file $f --to out/keep/phase-4 --replace 2>&1; rc=$?; echo "RC: $rc"; [ $rc -ne 0 ] && fail=$((fail+1))
done
for f in $(ls out/work/walk/logs-start-*.report.json | LC_ALL=C sort); do
  n=$((n+1)); echo "\$ npm run -s keep -- --file $f --to out/keep/phase-4"
  npm run -s keep -- --file $f --to out/keep/phase-4 2>&1; rc=$?; echo "RC: $rc"; [ $rc -ne 0 ] && fail=$((fail+1))
done
echo "keeps made: $n; failed: $fail; seconds $(( $(date +%s) - s )); ended $(TZ=America/Boise date '+%I:%M:%S %p') MST"; echo ALLDONE; } > $W/keep.txt 2>&1
