#!/bin/bash
# The wall's rings, one trial whole, one step after the other: the bake <name> (38 MB on the memory disk), its fourteen files laid into the scratch
# tree, the measure of the case, the site built (dist anew in its place), one preview still (about 2 MB).   bash trial.sh <name>
set -u; O=/home/user/workspace/ste/out/work; N=${1:?name}; B=/dev/shm/far-n4284
echo "RULE 10, $(TZ=America/Boise date '+%-I:%M:%S %p MT'), Dec 12: the trial $N: a bake (38 MB under $B/$N), a lay (0 more: the files keep their sizes), a build (dist anew, 0 more), a preview still (about 2 MB). Free before: work $(df -m $O | tail -1 | awk '{print $4}') MB, memory $(df -m /dev/shm | tail -1 | awk '{print $4}') MB." | tee -a $O/walls/figures.log
[ "$(df -m /dev/shm | tail -1 | awk '{print $4}')" -ge 2040 ] && [ "$(df -m $O | tail -1 | awk '{print $4}')" -ge 510 ] || { echo "under the floor: not started"; exit 4; }
if [ ! -e $O/trunk/$N.head ]; then bash $O/trunk/bake.sh $N $B 2>&1 | grep -E "^RC|^END|written" | cut -c1-120; fi
grep -q "^RC: 0" $O/trunk/$N.end || exit 5
( cd $O/wt-far2 && python3 $O/walls/lay.py $B/$N | grep sums ) || exit 6
python3 $O/walls/ring-case.py $B/$N | tail -1
bash $O/trunk/build.sh build-$N 2>&1 | grep -E "^RC|free after" | cut -c1-120; grep -q "^RC: 0" $O/trunk/build-$N.end || exit 7
bash $O/trunk/draw.sh look-$N --scene world --view heart.test --tier preview --width 1280 --height 720 2>&1 | grep -E "to draw,|sha256|stand-in|STAND" | cut -c1-200
echo "free after: work $(df -m $O | tail -1 | awk '{print $4}') MB, memory $(df -m /dev/shm | tail -1 | awk '{print $4}') MB" | tee -a $O/walls/figures.log
