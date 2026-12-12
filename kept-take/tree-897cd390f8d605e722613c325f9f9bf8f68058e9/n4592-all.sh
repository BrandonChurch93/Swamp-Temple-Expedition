#!/bin/bash
# tools_builder, n4592: the world's line on trial g173's tree: the start line, step 1 (the build), then steps 2 to 5.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4592-raw; PEAK=510
FW=$(($(stat -f -c '%a*%S' .)/1048576)); FM=$(($(stat -f -c '%a*%S' /dev/shm)/1048576))
OLD=$(du -sm dist 2>/dev/null | cut -f1); OLD=${OLD:-0}
SITES="built sites on the machine: dist/ on the work disk $OLD MB (the build of tree c9a464a50, which this build empties first); out/work/test-* on the work disk: $(ls -d out/work/test-* 2>/dev/null | wc -l) folders; /dev/shm/tools-moved/dist-working-1b9ffa497 on the memory disk $(du -sm /dev/shm/tools-moved/dist-working-1b9ffa497 2>/dev/null | cut -f1) MB"
START="BUILD START LINE: work disk: free $FW MB; the build empties dist/ ($OLD MB) and then writes up to $PEAK MB (counted: the size of public/), so its peak below the free figure is $(( PEAK - OLD )) MB (measured 165 at 8:33 AM on such a build) and the difference is $(( FW + OLD - PEAK )) MB; taken without the emptying, free less $PEAK is $(( FW - PEAK )) MB; memory disk: free $FM MB, the build's peak 0 MB (it writes nothing there), difference $FM MB (its stop is 2,000); $SITES"
echo "$START" > $R/status.txt; echo "$START" > $R/start-line.txt
echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4592, BEFORE step 1 npm run build: $START" >> $P/n4492-raw/heavy-steps.txt
if [ $(( FW + OLD - PEAK )) -lt 500 ] || [ $FW -lt 600 ] || [ $FM -lt 2500 ]; then echo "NOT STARTED: the difference is under 500" >> $R/status.txt; echo "CHAIN ENDED AT the start line" >> $R/status.txt; exit 4; fi
bash $P/n4592-run.sh run 1-build npm run build
[ "$(cat $R/1-build.rc)" = 0 ] || { echo "CHAIN ENDED AT 1-build" >> $R/status.txt; exit 1; }
[ -e $R/STOP ] && exit 2
bash $P/n4592-chain.sh
