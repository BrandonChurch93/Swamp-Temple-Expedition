#!/bin/bash
# tools_builder, n4665: the 20 other views first, two draws at a time (n4634-lane.sh), main and then the mend; the
# counts of pixels; then the mend's panel (frame 11335, tick 22670 of the plain take).
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4634-draw
echo "THE CHAIN FROM HERE: n4634-draw-E.sh, two lanes (n4665, point 4)" >> $R/status.txt
bash $P/n4634-lane.sh main a & bash $P/n4634-lane.sh main b & wait
while pgrep -f 'tools/still.mjs' > /dev/null; do sleep 2; done
[ -e $R/STOP ] && exit 2
[ "$(ls out/work/n4634-stills/main/*-rough-1280x720.png | wc -l)" = 20 ] || { echo "ENDED: main has not 20 small views" >> $R/status.txt; exit 1; }
echo "MAIN'S 20 DONE" >> $R/status.txt
bash $P/n4634-draw3.sh mend || exit 1
bash $P/n4634-lane.sh mend a & bash $P/n4634-lane.sh mend b & wait
while pgrep -f 'tools/still.mjs' > /dev/null; do sleep 2; done
[ -e $R/STOP ] && exit 2
[ "$(ls out/work/n4634-stills/mend/*-rough-1280x720.png | wc -l)" = 20 ] || { echo "ENDED: the mend has not 20 small views" >> $R/status.txt; exit 1; }
python3 $P/n4634-pixels.py > $R/pixels-all.txt 2>&1
echo "VIEWS DONE" >> $R/status.txt
NOBUILD=1 bash $P/n4634-draw3.sh mend frame:11335 || exit 1
echo "ALL DONE" >> $R/status.txt
