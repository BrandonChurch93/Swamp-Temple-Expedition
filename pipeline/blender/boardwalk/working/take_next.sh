#!/bin/bash
# After a four has ended, never beside one: bake take <N>, lay the causeway's vines' file and its table in ste-set2,
# run the vines' test and tsc, draw the two stills and their pairs.
#   bash take_next.sh <N>
N=$1
W=/home/user/workspace/ste/out/work/near
cd /home/user/workspace/ste-bake || exit 1
python3 -c "import ast; ast.parse(open('pipeline/blender/boardwalk/build.py').read()); import json; json.load(open('pipeline/blender/boardwalk/shapes.json'))" || exit 1
bash $W/scratch/shapes.sh $N | grep -v "laid:SAME"
grep -E "^WAY VINES" $W/bake/bw$N.log
[ "$(cat $W/bake/bw$N.status)" = "bake 0" ] || exit 1
cd /home/user/workspace/ste-set2 || exit 1
cp $W/bake/bw-$N/causeway-thick-vines-that-close-the-way.glb $W/bake/bw-$N/causeway.models.json public/models/boardwalk/
sha256sum public/models/boardwalk/causeway-thick-vines-that-close-the-way.glb
grep -E '"triangles"|"bytes"' public/models/boardwalk/causeway.models.json
npx vitest run tests/scenes/causeway-vines.test.ts 2>&1 | grep -E "Test Files|Tests |FAIL|AssertionError|expected" | head -12
bash $W/scratch/working_stills.sh $N
