#!/bin/bash
# tools_builder, n4757, second part: step 5, determinism, alone, on commit e48b55d23, tree c7692da88, after steps 1 to 4.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4757-raw; S=$R/status.txt
say() { echo "$*" >> $S; }
[ "$(git rev-parse HEAD)" = e48b55d23125f8e82d9b82ed82c1bb92b9f07e8f ] || { say "PART B NOT STARTED: head is not e48b55d23"; exit 3; }
[ "$(git rev-parse 'HEAD^{tree}')" = c7692da883b8f27d3c79cedc776e4ba9fb7ba037 ] || { say "PART B NOT STARTED: the tree is not c7692da88"; exit 3; }
[ "$(git status --porcelain | wc -l)" = 0 ] || { say "PART B NOT STARTED: the tree is not clean"; exit 3; }
[ "$(cat $R/4-take.rc)" = 0 ] || { say "PART B NOT STARTED: the take's check is not rc 0"; exit 3; }
FW=$(($(stat -f -c '%a*%S' .)/1048576)); FM=$(($(stat -f -c '%a*%S' /dev/shm)/1048576))
echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4757, BEFORE step 5 determinism, frames 0, 45, 90 in the world (commit e48b55d23), alone: counted 12 PNG and a record under out/work/determinism/n4757, 60 MB at most (measured 5 MB at 5:21 PM). Free before: work $FW MB, memory $FM MB; floors 700 and 2,200. Memory disk: not used." >> $P/n4492-raw/heavy-steps.txt
if [ $(( FW - 60 )) -lt 700 ] || [ $FM -lt 2200 ]; then say "PART B NOT STARTED: under a floor"; exit 4; fi
bash $P/n4757-run.sh run 5-determinism npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90 --name n4757
say "DETERMINISM rc $(cat $R/5-determinism.rc)"
say "ALL DONE"
