#!/bin/sh
# queue B: the trial tree. First its dist as it stands (round 2, no turn): hands.test and the eleven views not yet drawn at preview; then built with the turn, all fourteen at preview
T=/home/user/workspace/trial
sh /home/user/workspace/hq/draw1.sh $T hands.test preview out/work/hq/preview/hands.test.png
echo hands > /tmp/qb.hands
for v in boardwalk crossing causeway gate sideroom heart escape flooded logrun roots spider; do sh /home/user/workspace/hq/draw1.sh $T $v.test preview out/work/hq/preview/$v.test.png; done
echo without > /tmp/qb.without
(cd $T && npm run build >/tmp/qb.log 2>&1) || { echo buildfail > /tmp/qb.done; exit 1; }
for v in hands landing alligator boardwalk crossing causeway gate sideroom heart escape flooded logrun roots spider; do sh /home/user/workspace/hq/draw1.sh $T $v.test preview out/work/hq/preview-turn/$v.test.png; done
echo done > /tmp/qb.done
