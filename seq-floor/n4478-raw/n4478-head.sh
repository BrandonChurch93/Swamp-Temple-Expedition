#!/bin/bash
# tools_builder, n4478: the runs on the branch's head, with both disks read each second from outside.
P=/home/user/workspace/Swamp-Temple-Expedition/out/work/play; W=/home/user/workspace/Swamp-Temple-Expedition/out/work/water-wt
cd $W || exit 9; NN="env -u SOUND_CREDENTIAL unshare -rn"
( while :; do echo "$(( $(stat -f -c '%a*%S' .) / 1048576 )) $(( $(stat -f -c '%a*%S' /dev/shm) / 1048576 ))"; sleep 1; done > $P/n4478-raw/free-each-second.txt ) & WATCH=$!
$P/n4478-run.sh run 3-new-file-at-head $NN npm test -- tests/tools/seq-floor-second.test.mjs
$P/n4478-run.sh run 4-standing-two-at-head $NN npm test -- tests/tools/seq-floor.test.mjs tests/tools/seq-floor-lines.test.mjs
$P/n4478-run.sh run 5-tsc npx tsc --noEmit -p .
$P/n4478-run.sh run 9-quick-list-whole $NN npm test -- $(grep -v '^#' tests/QUICK-SET.txt)
$P/n4478-run.sh run 9b-the-two-loopback-files env -u SOUND_CREDENTIAL npm test -- tests/core/capture-lib.test.mjs tests/tools/page-door.test.mjs
kill $WATCH; echo DONE >> $P/n4478-raw/status.txt
