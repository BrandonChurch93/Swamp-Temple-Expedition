#!/bin/bash
# The other places the heart's number lights, read at one number: bash out/work/page/heart-way-places.sh <number> <site folder>
# Three pages one after another (never two at once); frames read to numbers and dropped. Appends to out/work/prev/heart-way-places-raw.log.
cd /home/user/workspace/Swamp-Temple-Expedition
N="$1"; SITE="$2"; L=out/work/prev/heart-way-places-raw.log
for RUN in "lamp-murals-plan.json heart.carried" "lamp-rooms-plan.json flooded.carried" "lamp-rooms-plan.json sideroom.carried"; do
set -- $RUN
{
echo "WHO: look_builder"
echo "WHEN: $(TZ=America/Boise date)"
echo "HEAD: $(git rev-parse HEAD) ($(git rev-parse --abbrev-ref HEAD)); config/look.json inside.bounceTimesByArea[\"8\"].times in the tree and in the site: $(python3 -c "import json;print(json.load(open('config/look.json'))['inside']['bounceTimesByArea']['8']['times'])"); tree: $(git status --short | tr '\n' ' ')"
echo "FREE MB: $(free -m | awk 'NR==2{print $7}')"
echo "COMMAND: PLAN=/home/user/workspace/look-report/$1 node out/work/page/murals.mjs $SITE out/work/prev/heart-way-places-$N-$2.json $2"
PLAN=/home/user/workspace/look-report/$1 node out/work/page/murals.mjs $SITE out/work/prev/heart-way-places-$N-$2.json $2 2>&1 | cut -c1-1200
echo "RC: ${PIPESTATUS[0]}"
echo
} >> $L 2>&1
done
