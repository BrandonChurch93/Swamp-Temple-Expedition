#!/bin/bash
# The two stills of the causeway's vines in ste-set2, for the eye only: the judged view causeway.test and the working
# view causeway.vines.up (units.boardwalk.build.workingViews of the config), then both pairs beside S04, unmarked.
#   bash working_stills.sh <N>        (never beside a four)
# For the stills only: the working view is copied into `views` of the config, and, where the unit's drawing does not
# draw the vines' file yet, hero_builder's lines are laid; both files are put back as they were.
N=$1
S=/home/user/workspace/ste/out/work/near
cd /home/user/workspace/ste-set2 || exit 1
cp config/showcase.json /tmp/showcase.keep.json; cp src/scenes/causeway/draw.ts /tmp/draw.keep.ts
grep -q vinesModels src/scenes/causeway/draw.ts || git apply $S/mail/causeway-draw-lines-for-hero_builder.diff.txt
python3 - <<'EOF'
import json
p = 'config/showcase.json'; c = json.load(open(p, encoding='utf8'))
v = dict(c['units']['boardwalk']['build']['workingViews']['causeway.vines.up']); v['camera'] = 'working'; v['lookTargets'] = ['S04']; v['note'] = 'working'
c['views']['causeway.vines.up'] = v; json.dump(c, open(p, 'w', encoding='utf8'), indent=2)
EOF
npm run build > /tmp/ws-build.log 2>&1; echo "build $?"
npm run still -- --scene world --view causeway.test --tier film --width 1360 --height 765 --out out/work/near/causeway-test-$N.png > /tmp/ws-a.log 2>&1; echo "still test $?"
npm run still -- --scene world --view causeway.vines.up --tier film --width 1360 --height 765 --out out/work/near/causeway-vinesup-$N.png > /tmp/ws-b.log 2>&1; echo "still up $?"
cp /tmp/showcase.keep.json config/showcase.json; cp /tmp/draw.keep.ts src/scenes/causeway/draw.ts
T="references/approved/Swamp Temple Expedition - SR1 04 Causeway Steps - 2720x1530.png"
python3 $S/scratch/pair.py "$T" out/work/near/causeway-test-$N.png $S/mail/causeway-test-S04-and-vines-take-$N-film.jpg - - 560
python3 $S/scratch/pair.py "$T" out/work/near/causeway-vinesup-$N.png $S/mail/causeway-walkers-eyes-under-the-vines-S04-and-take-$N-film.jpg - - 560
git status --short
TZ=America/Boise date +%H:%M:%S
