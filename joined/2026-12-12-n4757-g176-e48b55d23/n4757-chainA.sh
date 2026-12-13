#!/bin/bash
# tools_builder, n4757, first part: steps 1 to 4 (build, perform, walk, take) on commit e48b55d23, tree c7692da88, alone.
# Step 5 (determinism, over ten minutes) is started by n4757-chainB.sh after these logs are pushed.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4757-raw; PEAK=510; S=$R/status.txt
say() { echo "$*" >> $S; }
[ "$(git rev-parse HEAD)" = e48b55d23125f8e82d9b82ed82c1bb92b9f07e8f ] || { say "NOT STARTED: head is not e48b55d23"; exit 3; }
[ "$(git rev-parse 'HEAD^{tree}')" = c7692da883b8f27d3c79cedc776e4ba9fb7ba037 ] || { say "NOT STARTED: the tree is not c7692da88"; exit 3; }
[ "$(git status --porcelain | wc -l)" = 0 ] || { say "NOT STARTED: the tree is not clean"; exit 3; }
say "ON commit $(git rev-parse HEAD), tree $(git rev-parse 'HEAD^{tree}'), detached, clean"
FW=$(($(stat -f -c '%a*%S' .)/1048576)); FM=$(($(stat -f -c '%a*%S' /dev/shm)/1048576)); OLD=$(du -sm dist 2>/dev/null | cut -f1); OLD=${OLD:-0}
START="BUILD START LINE (commit e48b55d23, tree c7692da88): work disk: free $FW MB; the build empties dist/ ($OLD MB) and then writes up to $PEAK MB, so its peak below the free figure is $(( PEAK - OLD )) MB (measured 164 to 168 seven times today) and the difference is $(( FW + OLD - PEAK )) MB, by the largest measured dip $(( FW - 168 )) MB; memory disk: free $FM MB, the build's peak 0 MB, difference $FM MB; built sites on the machine: dist/ on the work disk $OLD MB (which this build empties first); out/work/pairs/wt/dist on the work disk $(du -sm out/work/pairs/wt/dist 2>/dev/null | cut -f1) MB (old, untouched); out/work/test-* on the work disk: $(ls -d out/work/test-* 2>/dev/null | wc -l) folders; /dev/shm/tools-moved/dist-working-1b9ffa497 on the memory disk $(du -sm /dev/shm/tools-moved/dist-working-1b9ffa497 2>/dev/null | cut -f1) MB"
say "$START"; echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4757, BEFORE npm run build: $START" >> $P/n4492-raw/heavy-steps.txt
if [ $(( FW - 168 )) -lt 700 ] || [ $FM -lt 2200 ]; then say "NOT STARTED: the build would fall under 700"; exit 4; fi
bash $P/n4757-run.sh run 1-build npm run build
[ "$(cat $R/1-build.rc)" = 0 ] || { say "ENDED AT the build"; exit 1; }
[ -e $R/STOP ] && exit 2
{ echo "---- added on the note's word, after the build"; echo "COMMAND: du -sb dist"; du -sb dist; echo "RC: $?"; } >> $R/1-build.txt
FW=$(($(stat -f -c '%a*%S' .)/1048576)); FM=$(($(stat -f -c '%a*%S' /dev/shm)/1048576))
echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4757, BEFORE perform and walk of the whole take (commit e48b55d23): counted: the inputs file (20 MB) and the take file (46 MB) written again over the old ones, 70 MB at most while both stand (measured 0 at 3:10 PM and 1 at 5:19 PM). Free before: work $FW MB, memory $FM MB; floors 700 and 2,200." >> $P/n4492-raw/heavy-steps.txt
if [ $(( FW - 70 )) -lt 700 ] || [ $FM -lt 2200 ]; then say "ENDED BEFORE perform: under a floor"; exit 4; fi
bash $P/n4757-run.sh run 2-perform npm run -s perform -- --take whole
[ "$(cat $R/2-perform.rc)" = 0 ] || { say "ENDED AT perform"; exit 1; }
[ -e $R/STOP ] && exit 2
bash $P/n4757-run.sh run 3-walk npm run -s walk -- --inputs out/work/takes/whole.inputs.json
[ "$(cat $R/3-walk.rc)" = 0 ] || { say "ENDED AT walk"; exit 1; }
[ -e $R/STOP ] && exit 2
bash $P/n4757-run.sh run 4-take npm run -s take -- --file out/work/walk/whole.inputs.take.json
say "TAKE rc $(cat $R/4-take.rc)"
say "PART A DONE"
