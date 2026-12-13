#!/bin/bash
M=/home/user/workspace/Swamp-Temple-Expedition
W=/home/user/prep/main-wt
N=/home/user/prep/main2-wt
d=$M/out/work/cw/r3
still() { ( cd $1 && shift && o=$1 && shift && s=$(date +%s) && npm run still -- --scene world "$@" --out $o > ${o%.png}.log 2>&1; echo "$o exit $? $(( $(date +%s) - s )) s" >> /tmp/r3chain.log ) }
while pgrep -f "tools/still.mjs" > /dev/null; do sleep 3; done
[ -f $d/crossing.test.preview.json ] || still $M out/work/cw/r3/crossing.test.preview.png --view crossing.test --tier preview --width 1280 --height 720
still $M out/work/cw/r3/gate.test.preview.png --view gate.test --tier preview --width 1280 --height 720
echo fin > $d/preview.done
mkdir -p $N/out/work/base
( for v in boardwalk.test boardwalk.look hands.test alligator.test landing.test; do still $M out/work/cw/r3/$v.preview.png --view $v --tier preview --width 1280 --height 720; done; echo fin > $d/preview2.done ) &
( for v in crossing.test boardwalk.test boardwalk.look hands.test alligator.test; do still $W out/work/wall/$v.preview.png --view $v --tier preview --width 1280 --height 720; done; echo fin > $W/out/work/wall/preview.done ) &
( for v in boardwalk.test boardwalk.look hands.test alligator.test landing.test; do still $N out/work/base/$v.preview.png --view $v --tier preview --width 1280 --height 720; done; echo fin > $N/out/work/base/preview.done ) &
wait
echo fin > /tmp/r3chain.done
