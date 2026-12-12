#!/bin/bash
# Scratch (note n4506, point 3): one still of escape.test at preview from one checked-out tree in P.
# use: chain4.sh <main|take> <commit>   (flag of its end: chain4-<kind>.stop; the least free of the memory disk sampled)
cd /home/user/workspace/Swamp-Temple-Expedition || exit 1
R=out/work/escape-torrents/run.sh; O=out/work/escape-froth; K=$1; H9=${2:0:9}; mkdir -p $O
( while [ ! -f $O/chain4-$K-$H9.stop ]; do df -m /dev/shm | awk 'NR>1{print $4}'; sleep 2; done | sort -n | head -1 > $O/chain4-$K-$H9.shm-least ) &
[ -z "$(git status --short | grep -v '^??')" ] || { echo "tree not clean"; touch $O/chain4-$K-$H9.stop; wait; exit 1; }
git checkout -q --detach $2 || exit 1
$R ../escape-froth/build-$K-$H9 "npm run build"
$R ../escape-froth/still-$K-$H9 "npm run still -- --scene world --view escape.test --tier preview --width 1280 --height 720 --out $O/$K-$H9.escape.test.preview.png"
touch $O/chain4-$K-$H9.stop; wait
echo chain-done
