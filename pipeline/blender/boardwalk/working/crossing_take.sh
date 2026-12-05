#!/bin/bash
# After the crossing's plank and pale roots of a take are laid in ste-set2: the crossing's tests, the build, the walker's view at the preset and the judged view, and their pairs beside S03, unmarked.
#   bash crossing_take.sh <N>      (never beside a four)
N=$1
S=/home/user/workspace/ste/out/work/near
cd /home/user/workspace/ste-set2 || exit 1
npx vitest run src/scenes/crossing src/scenes/boardwalk/models.test.ts 2>&1 | grep -E "Test Files|Tests |FAIL|AssertionError|expected" | head -12
npm run build > /tmp/ct-build.log 2>&1; echo "build $?"
npm run still -- --scene world --preset crossing --tier film --width 1360 --height 765 --out out/work/near/crossing-preset-$N.png > /tmp/ct-a.log 2>&1; echo "still preset $?"
T=$(python3 -c "import json; c=json.load(open('config/showcase.json')); print(c['keys'][c['views']['crossing.test']['beside']]['file'])")
python3 $S/scratch/pair.py "$T" out/work/near/crossing-preset-$N.png $S/mail/crossing-walkers-view-S03-and-take-$N-film.jpg - - 560
python3 $S/scratch/pair.py out/work/near/crossing-preset-79.png out/work/near/crossing-preset-$N.png $S/mail/crossing-walkers-view-take-79-and-take-$N-film-lower-half.jpg 0,1,0.5,1 0,1,0.5,1 560
git status --short
TZ=America/Boise date +%H:%M:%S
