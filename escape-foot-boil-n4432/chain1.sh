#!/bin/bash
# Scratch: main's still, then the trial's, one after the other; the least free of the memory disk sampled.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 1
W=/home/user/workspace/hero-work; R=out/work/escape-torrents/run.sh; O=out/work/escape-boil
( while [ ! -f $O/chain1.stop ]; do df -m /dev/shm | awk 'NR>1{print $4}'; sleep 2; done | sort -n | head -1 > $O/chain1.shm-least ) &
if [ "$1" != "skipmain" ]; then
$R ../escape-boil/build-main-0b1baf1ec "npm run build"
$R ../escape-boil/still-main-0b1baf1ec "npm run still -- --scene world --view escape.test --tier preview --width 1280 --height 720 --out $O/main-0b1baf1ec.escape.test.preview.png"
fi
for f in src/scenes/escape/torrents.ts src/scenes/escape/draw.ts config/showcase.json; do cp $W/$f $f; done
$R ../escape-boil/build-$2 "npm run build"
$R ../escape-boil/still-$2 "npm run still -- --scene world --view escape.test --tier preview --width 1280 --height 720 --out $O/$2.escape.test.preview.png"
touch $O/chain1.stop; wait
echo chain-done
