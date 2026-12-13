#!/bin/bash
# tools_builder, n4714 point 1: the joined tree 1e25a939e (the mend b7de51dae with agent/walk-heart-cut c82a2f2f2 merged
# without commit, the register by the command): the build (dist/ is the mend's), the take against the kept take of that
# tree, then step 5 of the world's line: determinism, alone. Then the merge is ended. Floors 700 and 2,200, each second.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4714-raw; PEAK=510; S=$R/status.txt
say() { echo "$*" >> $S; }
[ "$(git branch --show-current)" = agent/creatures-spider-rear-mend ] || { say "NOT STARTED: not on the mend's branch"; exit 3; }
[ "$(git status --porcelain | wc -l)" = 0 ] || { say "NOT STARTED: the tree is not clean"; exit 3; }
{ git merge --no-commit --no-ff c82a2f2f2a27670fe9b0c5b6906153f4f1ac745a 2>&1; echo "merge rc $?"; node tools/parts.mjs 2>&1; echo "parts rc $?"; git add parts/PARTS.json
  echo "unmerged: $(git diff --name-only --diff-filter=U | wc -l)"; echo "TREE ID: $(git write-tree)"; } > $R/0-merge.txt 2>&1
[ "$(git write-tree)" = 1e25a939e18e95e535ac288b38330bcc65b0d716 ] || { say "ENDED: the joined tree is not 1e25a939e"; git merge --abort; exit 1; }
say "JOINED: tree $(git write-tree), merged without commit on $(git rev-parse --short=9 HEAD)"
FW=$(($(stat -f -c '%a*%S' .)/1048576)); FM=$(($(stat -f -c '%a*%S' /dev/shm)/1048576)); OLD=$(du -sm dist 2>/dev/null | cut -f1); OLD=${OLD:-0}
START="BUILD START LINE (the joined tree 1e25a939e): work disk: free $FW MB; the build empties dist/ ($OLD MB) and then writes up to $PEAK MB, so its peak below the free figure is $(( PEAK - OLD )) MB (measured 164 to 168 six times today) and the difference is $(( FW + OLD - PEAK )) MB, by the largest measured dip $(( FW - 168 )) MB; memory disk: free $FM MB, the build's peak 0 MB, difference $FM MB; built sites on the machine: dist/ on the work disk $OLD MB (which this build empties first); out/work/pairs/wt/dist on the work disk $(du -sm out/work/pairs/wt/dist 2>/dev/null | cut -f1) MB (old, untouched); out/work/test-* on the work disk: $(ls -d out/work/test-* 2>/dev/null | wc -l) folders; /dev/shm/tools-moved/dist-working-1b9ffa497 on the memory disk $(du -sm /dev/shm/tools-moved/dist-working-1b9ffa497 2>/dev/null | cut -f1) MB"
say "$START"; echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4714, BEFORE npm run build (the joined tree): $START" >> $P/n4492-raw/heavy-steps.txt
if [ $(( FW - 168 )) -lt 700 ] || [ $FM -lt 2200 ]; then say "NOT STARTED: the build would fall under 700"; git merge --abort; exit 4; fi
bash $P/n4714-run.sh run 1-build npm run build
[ "$(cat $R/1-build.rc)" = 0 ] || { say "ENDED AT the build (the merge stands)"; exit 1; }
[ -e $R/STOP ] && exit 2
bash $P/n4714-run.sh run 4-take npm run -s take -- --file out/work/walk/whole.inputs.take.json
[ "$(cat $R/4-take.rc)" = 0 ] || { say "ENDED AT the take (the merge stands): the take file is not that tree's kept take"; exit 1; }
[ -e $R/STOP ] && exit 2
echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4714, BEFORE step 5 determinism, frames 0, 45, 90 in the world (the joined tree), alone: counted 12 PNG and a record under out/work/determinism/n4714, 60 MB at most (measured 5 MB at 1:39 PM). Free before: work $(($(stat -f -c '%a*%S' .)/1048576)) MB, memory $(($(stat -f -c '%a*%S' /dev/shm)/1048576)) MB (floors 700 and 2,200). Memory disk: nothing written." >> $P/n4492-raw/heavy-steps.txt
bash $P/n4714-run.sh run 5-determinism npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90 --name n4714
say "DETERMINISM rc $(cat $R/5-determinism.rc)"
git merge --abort; say "MERGE ENDED rc $?; changed against head: $(git status --porcelain | wc -l) files; head $(git rev-parse --short=9 HEAD)"
say "ALL DONE"
