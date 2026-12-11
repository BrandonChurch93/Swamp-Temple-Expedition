#!/bin/bash
# Scratch: one run of each creature on the live clock of a page of the built site, ten wall minutes each.
cd /home/user/workspace/ste
F=out/work/creatures/live2
rm -f $F/runs-done.txt
echo "gator start $(TZ=America/Boise date '+%-I:%M:%S %p') load $(cut -d' ' -f1-3 /proc/loadavg)" >> $F/runs-done.txt
LIVE=1 WALL=600 GOES=atonce SECONDS=240 WIDTH=64 HEIGHT=36 CATCHUP=12 REACHED=0.3 TOL=0.12 timeout 780 node $F/page-gator-c.mjs > $F/page-live-gator.txt 2>&1
echo "gator exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $F/runs-done.txt
echo "spider start $(TZ=America/Boise date '+%-I:%M:%S %p') load $(cut -d' ' -f1-3 /proc/loadavg)" >> $F/runs-done.txt
LIVE=1 WALL=600 PRESET=setback.roots.webs FIGHT_Z=-16 GAP=2.5 GOES=far PXS=300 SECONDS=3000 WIDTH=240 HEIGHT=135 CATCHUP=12 timeout 780 node $F/page-fight2-c.mjs > $F/page-live-spider.txt 2>&1
echo "spider exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $F/runs-done.txt
echo "all done" >> $F/runs-done.txt
