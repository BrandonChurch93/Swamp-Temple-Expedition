#!/bin/bash
# Scratch (never in the repo's code): the sixteen FILM ids stills (n3438) after the six rough ids stills with the see-through models away (the deputy's note
# n3436, the lead's ruling of 7:33 AM MT, Dec 9, point 4). One draw at a time. The patch is laid on each tree and
# taken off after; heads and status are written before and after. Every command and its whole output: raw.txt.
W=/home/user/workspace/ste/out/work/creatures; M=$W/proof-t38/mask; S=/home/user/workspace/ste
P=$M/ids-clear-away.patch; FD=$M/film; mkdir -p $FD; RAW=$FD/raw.txt; ST=$FD/status.txt
AFTER=84ccf40d59186aaaf8ff218db1478d13c3b7ee64; BEFORE=1ae62470a4108e88a644ba32346c424128668f49
mb() { df -m /home/user/workspace | awk 'END{print $4}'; }
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
run() { echo "\$ $*" >> $RAW; "$@" >> $RAW 2>&1; local e=$?; echo "[exit $e, $(now) MT, $(mb) MB free]" >> $RAW; return $e; }
cd $S || exit 1
echo "raw output of next/maskrun.sh, begun $(now) MT, Dec 9, 2026; work tree $S; patch sha256 $(sha256sum $P | cut -c1-64)" > $RAW
echo "begun $(now) disk $(mb) MB" > $ST
run git rev-parse HEAD; run git status --short
[ "$(git rev-parse HEAD)" = "$AFTER" ] && [ -z "$(git status --porcelain)" ] || { echo "NOT AT AFTER OR NOT CLEAN" >> $ST; echo DONE >> $ST; exit 1; }
for SIDE in after before; do
  if [ $SIDE = after ]; then C=$AFTER; else C=$BEFORE; fi
  echo "== side $SIDE, commit $C" >> $RAW
  run git checkout -q --detach $C
  run git rev-parse HEAD; run git rev-parse 'HEAD^{tree}'; run git status --short
  [ "$(git rev-parse HEAD)" = "$C" ] && [ -z "$(git status --porcelain)" ] || { echo "$SIDE: NOT AT $C OR NOT CLEAN" >> $ST; break; }
  run git apply --unidiff-zero $P || { echo "$SIDE: PATCH NOT LAID" >> $ST; break; }
  run git status --short; run git diff --stat
  run npm run build; echo "$SIDE build=$? $(now) disk $(mb) MB" >> $ST
  mkdir -p $FD/$SIDE
  for v in gate.test escape.test roots.test roots.walker logrun.test escape.walker spider.test spider.walker; do
    F=$(mb); if [ "$F" -lt 600 ]; then echo "$SIDE $v NOT BEGUN: $F MB free, under 600" >> $ST; echo "NOT BEGUN $v: $F MB free" >> $RAW; continue; fi
    LEAST=$F; t0=$(date +%s.%N); b=$(now)
    echo "\$ npm run still -- --scene world --view $v --tier film --diagnostic ids --out out/work/creatures/proof-t38/mask/film/$SIDE/$v.ids.png" >> $RAW
    npm run still -- --scene world --view $v --tier film --diagnostic ids --out out/work/creatures/proof-t38/mask/film/$SIDE/$v.ids.png > $FD/$SIDE/$v.ids.txt 2>&1 &
    PID=$!; STOPPED=no
    while kill -0 $PID 2>/dev/null; do n=$(mb); [ "$n" -lt "$LEAST" ] && LEAST=$n; if [ "$n" -lt 300 ]; then pkill -P $PID; kill $PID; STOPPED=yes; fi; sleep 0.5; done
    wait $PID; e=$?; t1=$(date +%s.%N)
    cat $FD/$SIDE/$v.ids.txt >> $RAW; echo "[exit $e, $(now) MT, $(mb) MB free]" >> $RAW
    echo "IDS $SIDE $v exit=$e start $b end $(now) secs=$(echo "$t1 - $t0" | bc) least free $LEAST MB stopped=$STOPPED" >> $ST
    if [ $e != 0 ]; then echo "A DRAW FAILED: nothing more is drawn" >> $ST; FAILED=yes; break; fi
  done
  run git apply -R --unidiff-zero $P
  run git rev-parse HEAD; run git status --short
  echo "$SIDE head $(git rev-parse HEAD) changed files $(git status --porcelain | wc -l)" >> $ST
  [ "$FAILED" = yes ] && break
done
echo "== back to the take's head" >> $RAW
if [ -z "$(git status --porcelain)" ]; then run git checkout -q --detach $AFTER; fi
run git rev-parse HEAD; run git status --short
run npm run build; echo "back build=$? head $(git rev-parse HEAD) changed files $(git status --porcelain | wc -l) $(now) disk $(mb) MB" >> $ST
echo "end $(now)" >> $ST; echo DONE >> $ST
