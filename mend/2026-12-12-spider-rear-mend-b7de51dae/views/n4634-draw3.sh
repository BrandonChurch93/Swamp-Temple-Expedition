#!/bin/bash
# tools_builder, n4634 and n4642: draws. Usage: n4634-draw.sh <side main|mend|b193> <view or frame:N> [...]
# A view is drawn at rough in its own size (small:<view>: at rough, 1280x720); frame:N is frame N of the take from the walker's eyes, preview, 1280x720.
# Checks out the side, writes the build's start line (both disks, every built site counted), builds only where the
# difference is 500 or more and nothing falls under 700 / 2,200, then draws each view named, one at a time.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4634-draw; PEAK=510; side=$1; shift
[ -e $R/STOP ] && exit 2
[ "$(git status --porcelain | wc -l)" = 0 ] || { echo "NOT STARTED: the tree is not clean" >> $R/status.txt; exit 3; }
if [ $side = main ]; then git checkout -q --detach 8f77a8ff6e78805de4325f560918f555af3e98d4; elif [ $side = b193 ]; then git checkout -q --detach e2691123fc01d785e133fb59a5d6c33198b864aa; else git checkout -q agent/creatures-spider-rear-mend; fi || exit 5
FW=$(($(stat -f -c '%a*%S' .)/1048576)); FM=$(($(stat -f -c '%a*%S' /dev/shm)/1048576)); OLD=$(du -sm dist 2>/dev/null | cut -f1); OLD=${OLD:-0}
SITES="built sites on the machine: dist/ on the work disk $OLD MB (which this build empties first); out/work/test-* on the work disk: $(ls -d out/work/test-* 2>/dev/null | wc -l) folders; /dev/shm/tools-moved/dist-working-1b9ffa497 on the memory disk $(du -sm /dev/shm/tools-moved/dist-working-1b9ffa497 2>/dev/null | cut -f1) MB"
START="BUILD START LINE ($side, head $(git rev-parse --short=9 HEAD)): work disk: free $FW MB; the build empties dist/ ($OLD MB) and then writes up to $PEAK MB, so its peak below the free figure is $(( PEAK - OLD )) MB (measured 166 at 1:37 PM on such a build) and the difference is $(( FW + OLD - PEAK )) MB; taken without the emptying, free less $PEAK is $(( FW - PEAK )) MB; memory disk: free $FM MB, the build's peak 0 MB, difference $FM MB; $SITES"
echo "$START" >> $R/status.txt; echo "$START" >> $R/start-lines.txt
echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4634, BEFORE npm run build ($side): $START" >> $P/n4492-raw/heavy-steps.txt
if [ "$NOBUILD" != 1 ] && [ $(( FW + OLD - PEAK )) -lt 700 ] || [ $FW -lt 700 ] || [ $FM -lt 2200 ]; then echo "NOT STARTED: the build would fall under 700" >> $R/status.txt; touch $R/STOP; exit 4; fi
n=$(ls $R/*-build-$side.txt 2>/dev/null | wc -l)
if [ "$NOBUILD" = 1 ]; then echo "NO BUILD: dist/ is the build of this head ($side), made by the step before" >> $R/status.txt; else
bash $P/n4634-draw-run.sh run $((n+1))-build-$side npm run build
[ "$(cat $R/$((n+1))-build-$side.rc)" = 0 ] || { echo "ENDED AT the build of $side" >> $R/status.txt; touch $R/STOP; exit 1; }
fi
mkdir -p out/work/n4634-stills/$side
for v in "$@"; do
  [ -e $R/STOP ] && exit 2
  echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4634, BEFORE the still of $v at rough ($side): counted one PNG and its record under out/work/n4634-stills, 8 MB at most (MEASURED: 6.9 MB at 2720x1530, 1.3 MB at 1280x720) (so far there: $(du -sm out/work/n4634-stills | cut -f1) MB). Free before: work $(($(stat -f -c '%a*%S' .)/1048576)) MB, memory $(($(stat -f -c '%a*%S' /dev/shm)/1048576)) MB (floors 700 and 2,200). Memory disk: nothing written." >> $P/n4492-raw/heavy-steps.txt
  case $v in
    frame:*) f=${v#frame:}; mkdir -p out/work/n4634-stills/panels-of-the-take; bash $P/n4634-draw-run.sh run panel-of-the-take-$side-frame$f node tools/still.mjs --scene world --take out/work/n4634-stills/take-41158-plain.json --frame $f --out out/work/n4634-stills/panels-of-the-take/$side-frame$f-preview-1280x720.png;;
    small:*) w=${v#small:}; bash $P/n4634-draw-run.sh run still-$side-$w-1280x720 node tools/still.mjs --scene world --view $w --tier rough --width 1280 --height 720 --out out/work/n4634-stills/$side/$w-rough-1280x720.png;;
    *) bash $P/n4634-draw-run.sh run still-$side-$v node tools/still.mjs --scene world --view $v --tier rough --out out/work/n4634-stills/$side/$v-rough.png;;
  esac
done
echo "DONE $side: $*" >> $R/status.txt
