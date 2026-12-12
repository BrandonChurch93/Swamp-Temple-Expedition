#!/bin/bash
# tools_builder, n4592: steps 2 to 5 of the world's line, each alone, one after the other; a step with rc not 0 ends the chain.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4592-raw
fig() { echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4592, BEFORE $1: counted $2. Free before: work $(($(stat -f -c '%a*%S' .)/1048576)) MB, memory $(($(stat -f -c '%a*%S' /dev/shm)/1048576)) MB. Memory disk: nothing written." >> $P/n4492-raw/heavy-steps.txt; }
step() { local name=$1; shift; bash $P/n4592-run.sh run "$name" "$@"; [ "$(cat $R/$name.rc)" = 0 ] || { echo "CHAIN ENDED AT $name" >> $R/status.txt; exit 1; }; [ -e $R/STOP ] && exit 2; }
fig "step 2 perform --take whole" "40 MB written over the old list and take under out/work/takes"
step 2-perform npm run -s perform -- --take whole
fig "step 3 walk" "21 MB written over the old file under out/work/walk"
step 3-walk npm run -s walk -- --inputs out/work/takes/whole.inputs.json
fig "step 4 take" "nothing written"
step 4-take npm run -s take -- --file out/work/walk/whole.inputs.take.json
fig "step 5 determinism, frames 0, 45, 90 in the world" "12 PNG and a record under out/work/determinism/g173, 60 MB at most"
step 5-determinism npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90 --name g173
echo "CHAIN DONE" >> $R/status.txt
