#!/bin/bash
# tools_builder, n4683: the spider's two judged views at preview, 1280x720, the view's own tick and seed, on main
# 8f77a8ff6 and on the mend b7de51dae, each from its own build (main first, so the clone ends on the mend with the
# mend's build). Two stills at a time on one build, and beside them tests/creatures/spider-rear.test.ts alone (it
# reads from the scene by code whether the spider's action is 'rear' at the view's tick). Floors 700 and 2,200.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4683-raw; PEAK=510; S=$R/status.txt
say() { echo "$*" >> $S; }
for side in main mend; do
  [ -e $R/STOP ] && exit 2
  [ "$(git status --porcelain | wc -l)" = 0 ] || { say "NOT STARTED: the tree is not clean"; exit 3; }
  if [ $side = main ]; then git checkout -q --detach 8f77a8ff6e78805de4325f560918f555af3e98d4; else git checkout -q agent/creatures-spider-rear-mend; fi || exit 5
  FW=$(($(stat -f -c '%a*%S' .)/1048576)); FM=$(($(stat -f -c '%a*%S' /dev/shm)/1048576)); OLD=$(du -sm dist 2>/dev/null | cut -f1); OLD=${OLD:-0}
  START="BUILD START LINE ($side, head $(git rev-parse --short=9 HEAD)): work disk: free $FW MB; the build empties dist/ ($OLD MB) and then writes up to $PEAK MB, so its peak below the free figure is $(( PEAK - OLD )) MB (measured 164 to 168 four times today) and the difference is $(( FW + OLD - PEAK )) MB, by the largest measured dip $(( FW - 168 )) MB; memory disk: free $FM MB, the build's peak 0 MB, difference $FM MB; built sites on the machine: dist/ on the work disk $OLD MB (which this build empties first); out/work/test-* on the work disk: $(ls -d out/work/test-* 2>/dev/null | wc -l) folders; /dev/shm/tools-moved/dist-working-1b9ffa497 on the memory disk $(du -sm /dev/shm/tools-moved/dist-working-1b9ffa497 2>/dev/null | cut -f1) MB"
  say "$START"; echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4683, BEFORE npm run build ($side): $START" >> $P/n4492-raw/heavy-steps.txt
  if [ $(( FW - 168 )) -lt 700 ] || [ $FM -lt 2200 ]; then say "NOT STARTED: the build of $side would fall under 700"; touch $R/STOP; exit 4; fi
  bash $P/n4683-run.sh run 1-build-$side npm run build
  [ "$(cat $R/1-build-$side.rc)" = 0 ] || { say "ENDED AT the build of $side"; exit 1; }
  [ -e $R/STOP ] && exit 2
  echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4683, BEFORE the two stills at preview 1280x720 ($side) and spider-rear.test beside them: counted two PNG and their records, 4 MB at most; the test writes its log only. Free before: work $(($(stat -f -c '%a*%S' .)/1048576)) MB, memory $(($(stat -f -c '%a*%S' /dev/shm)/1048576)) MB (floors 700 and 2,200). Memory disk: nothing written." >> $P/n4492-raw/heavy-steps.txt
  for v in spider.test spider.walker; do
    bash $P/n4683-run.sh run 2-still-$side-$v-preview node tools/still.mjs --scene world --view $v --tier preview --width 1280 --height 720 --out out/work/n4683-stills/$side/$v-preview-1280x720.png &
  done
  bash $P/n4683-run.sh run 3-spider-rear-$side npx vitest run tests/creatures/spider-rear.test.ts &
  wait
  for v in spider.test spider.walker; do [ "$(cat $R/2-still-$side-$v-preview.rc)" = 0 ] || { say "ENDED AT the still of $v ($side)"; exit 1; }; done
  say "DONE $side"
done
python3 $P/n4683-pixels.py > $R/pixels-preview.txt 2>&1; say "COUNT rc $?"
say "ALL DONE"
