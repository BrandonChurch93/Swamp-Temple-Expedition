#!/bin/bash
# tools_builder, n4783: head A, then head B, one step at a time.
P=/home/user/workspace/Swamp-Temple-Expedition/out/work/play
bash $P/n4783-run.sh A A-d02ac1195
[ -e $P/n4783-raw/STOP ] && exit 2
bash $P/n4783-run.sh B B-f0cbf426a
echo "ALL DONE" >> $P/n4783-raw/status-B.txt
