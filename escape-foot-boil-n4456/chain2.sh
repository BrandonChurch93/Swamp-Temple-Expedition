#!/bin/bash
# Scratch: the second take's trial still (note n4456): the working copies of hero-work laid over P, built, drawn; the least free of the memory disk sampled.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 1
W=/home/user/workspace/hero-work; R=out/work/escape-torrents/run.sh; O=out/work/escape-boil
( while [ ! -f $O/$1.stop ]; do df -m /dev/shm | awk 'NR>1{print $4}'; sleep 2; done | sort -n | head -1 > $O/$1.shm-least ) &
for f in src/core/standins.ts src/world/flying.ts config/showcase.json; do cp $W/$f $f; done
$R ../escape-boil/build-$1 "npm run build"
$R ../escape-boil/still-$1 "npm run still -- --scene world --view escape.test --tier preview --width 1280 --height 720 --out $O/$1.escape.test.preview.png"
touch $O/$1.stop; wait
echo chain-done
