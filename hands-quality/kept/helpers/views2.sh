#!/bin/sh
# usage: views2.sh <out name>   every other judged view at the rough tier, main beside mine; main's stills are kept under main-wt/out/work/hq/mainviews and drawn once
A=/home/user/workspace/main-wt; B=/home/user/workspace/Swamp-Temple-Expedition; O=$B/out/work/hq/$1; M=$A/out/work/hq/mainviews
rm -rf $O; mkdir -p $O/mine $M
for v in landing boardwalk crossing causeway gate sideroom heart alligator escape flooded logrun roots spider; do
  v=$v.test
  if [ ! -f $M/$v.png ]; then (cd $A && npm run still -- --scene world --view $v --tier rough --width 1280 --height 720 --out out/work/hq/mainviews/$v.png >$M/$v.log 2>&1) & fi
  (cd $B && npm run still -- --scene world --view $v --tier rough --width 1280 --height 720 --out out/work/hq/$1/mine/$v.png >$O/mine/$v.log 2>&1) &
  wait
  echo "$v $(magick compare -metric AE $M/$v.png $O/mine/$v.png null: 2>&1) box $(magick $M/$v.png $O/mine/$v.png -compose difference -composite -threshold 0 -format '%@' info: 2>&1)" >> $O/counts.txt
done
echo done >> $O/counts.txt
