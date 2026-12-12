#!/bin/bash
# tools_builder, n4550: the world's line on trial g171's tree: step 1 (the build), then the chain of steps 2 to 5.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4550-raw
echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4550, BEFORE step 1 npm run build: counted up to 510 MB on the way, 345 MB at the end over the old dist of 345 MB (lowest forecast about 930 MB). Free before: work $(($(stat -f -c '%a*%S' .)/1048576)) MB, memory $(($(stat -f -c '%a*%S' /dev/shm)/1048576)) MB. Memory disk: nothing written." >> $P/n4492-raw/heavy-steps.txt
bash $P/n4550-run.sh run 1-build npm run build
[ "$(cat $R/1-build.rc)" = 0 ] || { echo "CHAIN ENDED AT 1-build" >> $R/status.txt; exit 1; }
[ -e $R/STOP ] && exit 2
bash $P/n4550-chain.sh
