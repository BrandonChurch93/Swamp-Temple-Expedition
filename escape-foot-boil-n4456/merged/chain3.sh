#!/bin/bash
# Scratch (note n4463, point 3): after main was taken into the branch, main's still and the merged head's, one after
# the other, each from its own checked-out tree in P (no copy laid over); the least free of the memory disk sampled.
# use: chain3.sh <main's commit> <the merged head>
cd /home/user/workspace/Swamp-Temple-Expedition || exit 1
R=out/work/escape-torrents/run.sh; O=out/work/escape-boil; M9=${1:0:9}; H9=${2:0:9}
( while [ ! -f $O/chain3.stop ]; do df -m /dev/shm | awk 'NR>1{print $4}'; sleep 2; done | sort -n | head -1 > $O/chain3.shm-least ) &
[ -z "$(git status --short | grep -v '^??')" ] || { echo "tree not clean"; touch $O/chain3.stop; wait; exit 1; }
git checkout -q --detach $1 || exit 1
$R ../escape-boil/build-main-$M9 "npm run build"
$R ../escape-boil/still-main-$M9 "npm run still -- --scene world --view escape.test --tier preview --width 1280 --height 720 --out $O/main-$M9.escape.test.preview.png"
git checkout -q --detach $2 || exit 1
$R ../escape-boil/build-take-$H9 "npm run build"
$R ../escape-boil/still-take-$H9 "npm run still -- --scene world --view escape.test --tier preview --width 1280 --height 720 --out $O/take-$H9.escape.test.preview.png"
touch $O/chain3.stop; wait
echo chain-done
