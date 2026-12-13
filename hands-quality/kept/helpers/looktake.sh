#!/bin/sh
# usage: looktake.sh <name> : build and draw hands.test at preview with the tree as it stands (no bake)
set -e
cd /home/user/workspace/Swamp-Temple-Expedition
npm run build >/dev/null 2>&1
npm run still -- --scene world --view hands.test --tier preview --width 1280 --height 720 --out out/work/hq/$1-hands.test.png 2>&1 | grep -E "to draw|rror" | cut -c1-120
magick out/work/hq/$1-hands.test.png -crop 200x260+255+340 +repage -filter Lanczos -resize 350% /tmp/$1-globe.png
