#!/bin/bash
# ONE queue: one still after another, never two. Refuses to start while any still runs.
cd /home/user/workspace/Swamp-Temple-Expedition
d=out/work/cw/f; mkdir -p $d/stand
if pgrep -f "tools/still.mjs" > /dev/null; then echo "REFUSED: a still runs" >> $d/draw.log; exit 1; fi
one() { o=$1; shift; s=$(date +%s); npm run still -- --scene world "$@" --out $o > ${o%.png}.log 2>&1; echo "$o exit $? $(( $(date +%s) - s )) s" >> $d/draw.log; }
for v in causeway.test crossing.test gate.test landing.test boardwalk.test boardwalk.look hands.test alligator.test; do
  one $d/$v.preview.png --view $v --tier preview --width 1280 --height 720
done
echo previews-done >> $d/draw.log
for v in causeway.test crossing.test gate.test landing.test boardwalk.test boardwalk.look hands.test alligator.test logrun.test roots.test flooded.test heart.test escape.test sideroom.test spider.test; do
  one $d/$v.rough.png --view $v --tier rough --width 640 --height 360
done
echo rough-done >> $d/draw.log
while read name frame; do
  one $d/stand/$name.preview.png --take out/work/takes/$name.json --frame $frame --tier preview --width 1280 --height 720
done <<'L'
forecourt-right 135
deck-back-right 85
crossing-right-corner 527
crossing-right-front 425
L
echo done >> $d/draw.log
