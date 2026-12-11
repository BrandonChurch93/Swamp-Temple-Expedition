#!/bin/bash
# One stand of the way read on the page: bash out/work/page/way-on-run.sh <stand> <site folder> <what the site is>
cd /home/user/workspace/Swamp-Temple-Expedition
L=out/work/prev/way-on-raw.log
{ echo "WHO: look_builder"; echo "WHEN: $(TZ=America/Boise date)"; echo "HEAD: $3"; echo "FREE MB: $(free -m | awk 'NR==2{print $7}')"
echo "COMMAND: PLAN=out/work/prev/way-on-plan.json node out/work/page/way-on.mjs $2 out/work/prev/way-on.json $1"
PLAN=out/work/prev/way-on-plan.json node out/work/page/way-on.mjs $2 out/work/prev/way-on.json $1 2>&1
echo "RC: $?"; echo; } >> $L
