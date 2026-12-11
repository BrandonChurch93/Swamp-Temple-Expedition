#!/bin/bash
# note n4058: the hands' sweep of headings at the round door's last gap (agent/hands-report bce8d564a, records/n3999,
# run c1's settings, the world "as it stands" alone), in the scratch tree as it stands. One run for a name.
set -u
R=/home/user/workspace/ste; O=$R/out/work/n4058; N=${1:?the name of the run}
[ -e $O/$N.head ] && { echo "the run $N has been made: not started"; exit 2; }
export CONE_OUT=$O/$N.tsv CONE_STEP_DEG=5 CONE_MOST_DEG=90 CONE_APART_M=0.2 CONE_LINES=1.2,0.75,0.55 CONE_SECONDS=20 CONE_VARIANTS="as it stands"
bash $R/out/work/gates/n4058-run.sh $N tests/hands/zz-gap-cone.test.mjs hands/zz-gap-cone.test.mjs
cp $O/hands/zz-gap-cone.test.mjs.$N.ran $O/hands/zz-gap-cone.test.mjs
echo "ENV of the run: CONE_OUT=$CONE_OUT CONE_STEP_DEG=5 CONE_MOST_DEG=90 CONE_APART_M=0.2 CONE_LINES=1.2,0.75,0.55 CONE_SECONDS=20 CONE_VARIANTS=\"as it stands\"; the scratch laid as tests/hands/zz-gap-cone.test.mjs and moved out after" >> $O/$N.end
tail -1 $O/$N.end
