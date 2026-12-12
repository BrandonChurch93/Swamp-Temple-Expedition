#!/bin/bash
# Scratch (note n4524, the altar): one still of a view at preview from one checked-out tree in P.
# use: chain5.sh <main|take> <commit> <view> <folder under out/work>   (flag of its end: chain5-<kind>.stop; the least free of the memory disk sampled)
cd /home/user/workspace/Swamp-Temple-Expedition || exit 1
R=out/work/escape-torrents/run.sh; V=$3; O=out/work/$4; K=$1; H9=${2:0:9}; mkdir -p $O
( while [ ! -f $O/chain5-$K-$H9.stop ]; do df -m /dev/shm | awk 'NR>1{print $4}'; sleep 2; done | sort -n | head -1 > $O/chain5-$K-$H9.shm-least ) &
[ -z "$(git status --short | grep -v '^??')" ] || { echo "tree not clean"; touch $O/chain5-$K-$H9.stop; wait; exit 1; }
git checkout -q --detach $2 || exit 1
$R ../$4/build-$K-$H9 "npm run build"
$R ../$4/still-$K-$H9 "npm run still -- --scene world --view $V --tier preview --width 1280 --height 720 --out $O/$K-$H9.$V.preview.png"
touch $O/chain5-$K-$H9.stop; wait
echo chain-done
