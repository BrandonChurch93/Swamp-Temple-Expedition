#!/bin/bash
# One reading of the heart's stand at one number: bash out/work/page/heart-way-run.sh <number> <site folder>
# Appends to out/work/prev/heart-way-raw.log with WHO, HEAD, COMMAND, RC. One page; frames read to numbers and dropped.
cd /home/user/workspace/Swamp-Temple-Expedition
N="$1"; SITE="$2"; L=out/work/prev/heart-way-raw.log
{
echo "WHO: look_builder"
echo "WHEN: $(TZ=America/Boise date)"
echo "HEAD: $(git rev-parse HEAD) ($(git rev-parse --abbrev-ref HEAD)); config/look.json inside.bounceTimesByArea[\"8\"].times in the tree and in the site: $(python3 -c "import json;print(json.load(open('config/look.json'))['inside']['bounceTimesByArea']['8']['times'])"); tree: $(git status --short | tr '\n' ' ')"
echo "FREE MB: $(free -m | awk 'NR==2{print $7}')"
echo "COMMAND: NUMBER=$N PICK=out/work/prev/heart-way-pixels.json PLAN=out/work/prev/heart-stand-plan.json node out/work/page/heart-way.mjs $SITE out/work/prev/heart-way-$N.json heart.stand"
NUMBER=$N PICK=out/work/prev/heart-way-pixels.json PLAN=out/work/prev/heart-stand-plan.json node out/work/page/heart-way.mjs $SITE out/work/prev/heart-way-$N.json heart.stand 2>&1 | cut -c1-900
echo "RC: ${PIPESTATUS[0]}"
echo
} >> $L 2>&1
