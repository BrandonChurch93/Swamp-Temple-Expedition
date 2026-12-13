#!/bin/sh
# usage: views.sh <out name>   draws the other views at the rough tier, main beside mine
A=/home/user/workspace/main-wt; B=/home/user/workspace/Swamp-Temple-Expedition; O=$B/out/work/hq/$1
rm -rf $O; mkdir -p $O/main $O/mine $A/out/work/hq/$1
for v in boardwalk.test crossing.test causeway.test gate.test sideroom.test heart.test landing.test; do
  (cd $A && npm run still -- --scene world --view $v --tier rough --width 1280 --height 720 --out out/work/hq/$1/$v.png >$O/main/$v.log 2>&1; cp out/work/hq/$1/$v.png $O/main/$v.png) &
  (cd $B && npm run still -- --scene world --view $v --tier rough --width 1280 --height 720 --out out/work/hq/$1/mine/$v.png >$O/mine/$v.log 2>&1) &
  wait
  echo "$v $(magick compare -metric AE $O/main/$v.png $O/mine/$v.png null: 2>&1)" >> $O/counts.txt
done
echo done >> $O/counts.txt
