#!/bin/bash
# The boardwalk's bake with the config of ste-set (the swings head; no look limbs), then what differs from the files laid in ste-set.
#   bash shapes.sh <N>      (never beside a four)
N=$1
W=/home/user/workspace/ste/out/work/near
OUT=$W/bake/bw-$N
B=/home/user/workspace/ste/.tools/blender-4.5.17-linux-x64/blender
cd /home/user/workspace/ste-bake || exit 1
TZ=America/Boise date +%H:%M:%S
$B -b --python pipeline/blender/boardwalk/build.py -- --out "$OUT" --maps 1 --sheets $W/sheets-4 --config /home/user/workspace/ste-set/config/showcase.json > $W/bake/bw$N.log 2>&1
echo "bake $?" > $W/bake/bw$N.status
cat $W/bake/bw$N.status
TZ=America/Boise date +%H:%M:%S
grep -E "LOOK LIMB|LIES|FOOT|FOOT|Traceback|Error|SystemExit|KeyError" $W/bake/bw$N.log | cut -c1-300 | tail -30
cd "$OUT" || exit 1
for f in *.glb *.json; do
  a=DIFF; cmp -s "$f" /home/user/workspace/ste-set/public/models/boardwalk/"$f" && a=SAME
  echo "laid:$a $f"
done
