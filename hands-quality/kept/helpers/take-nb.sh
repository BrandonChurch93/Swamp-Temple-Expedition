#!/bin/sh
# usage: take-nb.sh <name> : hand in the bake already at out/work/hq/<name>/model (trial commit name), build, draw hands.test at preview
set -e
cd /home/user/workspace/Swamp-Temple-Expedition
/home/user/workspace/hq/handin.sh out/work/hq/$1/model ${2:-00000000} >/dev/null
npm run build >/dev/null 2>&1
npm run still -- --scene world --view hands.test --tier preview --width 1280 --height 720 --out out/work/hq/$1-hands.test.png 2>&1 | grep -E "to draw|rror" | cut -c1-120
