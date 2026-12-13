#!/bin/bash
# one test file after another, never beside a draw; raw ends kept
cd /home/user/workspace/Swamp-Temple-Expedition
log=/tmp/tests.$1.log; shift
: > $log
if pgrep -f "tools/still.mjs" > /dev/null; then echo "REFUSED: a still runs" >> $log; exit 1; fi
echo "tsc: $(npx tsc --noEmit -p . > /tmp/tsc.out 2>&1; echo exit $?) $(wc -l < /tmp/tsc.out) lines" >> $log
for f in "$@"; do
  r=$(npx vitest run $f 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | rg "^\s+(Test Files|Tests) " | tr -s ' ' | tr '\n' ';')
  echo "$f :$r" >> $log
done
echo done >> $log
