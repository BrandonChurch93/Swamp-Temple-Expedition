#!/bin/bash
# One reading of a far room's water on the page, by code: bash out/work/page/roofed-run.sh <driver: way-on|sheets> <run name> <site folder> <what the site is> <out json>
cd /home/user/workspace/Swamp-Temple-Expedition
L=out/work/prev/roofed-waters-page-raw.log
if [ "$1" = way-on ]; then PLAN=out/work/prev/way-on-plan.json; else PLAN=out/work/prev/sheets-page-plan.json; fi
{ echo "WHO: look_builder"; echo "WHEN: $(TZ=America/Boise date)"; echo "HEAD: $4"; echo "FREE MB: $(free -m | awk 'NR==2{print $7}')"
echo "COMMAND: PLAN=$PLAN node out/work/page/$1.mjs $3 $5 $2"
PLAN=$PLAN node out/work/page/$1.mjs $3 $5 $2 2>&1
echo "RC: $?"; echo; } >> $L
