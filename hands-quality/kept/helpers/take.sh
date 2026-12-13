#!/bin/sh
# usage: take.sh <name>  : bake, hand in (trial commit name), build, draw hands.test at preview
set -e
cd /home/user/workspace/Swamp-Temple-Expedition
sh pipeline/blender/hands/render-tools.sh "$PWD/.tools/blender-4.5.17-linux-x64/blender" out/work/hq/$1 --sheets out/work/hq/$1/model 2>&1 | grep -E "Error|Traceback|fault" | cut -c1-200 || true
/home/user/workspace/hq/handin.sh out/work/hq/$1/model ${2:-00000000} >/dev/null
npm run build >/dev/null 2>&1
npm run still -- --scene world --view hands.test --tier preview --width 1280 --height 720 --out out/work/hq/$1-hands.test.png 2>&1 | grep -E "to draw|rror" | cut -c1-120
magick out/work/hq/$1-hands.test.png -crop 240x460+220+250 +repage -filter Lanczos -resize 200% /tmp/$1-c.png
magick /tmp/a.png /tmp/$1-c.png +append /tmp/$1-ab.png
magick out/work/hq/$1/beside-lantern.png -crop 560x765+1760+0 +repage /tmp/$1-lant.png
