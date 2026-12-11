#!/bin/bash
# Runs the two gate test files in the scratch copy /dev/shm/near-gate-scratch under one variant, with a raw log (WHO, HEAD, COMMAND, RC) and the scratch copy's difference from the branch's tree.
B=/home/user/workspace/ste-pairs; X=/dev/shm/near-gate-scratch; G=$B/out/work/near/play/g
FILES="src/scenes/gate/parts.json src/scenes/gate/stone.ts src/scenes/gate/stone.test.ts src/scenes/gate/gate.test.ts"
for v in "$@"; do
  log=$G/raw-$v.log
  for f in $FILES; do cp $B/$f $X/$f; done
  if [ "$v" = old-none-waits ]; then for f in src/scenes/gate/stone.test.ts src/scenes/gate/gate.test.ts; do git -C $B show origin/main:$f > $X/$f; done; fi
  python3 $G/variant.py $X $v || { echo "VARIANT FAILED $v"; continue; }
  { echo "WHO scenes_near_builder"; echo "HEAD $(git -C $B rev-parse HEAD) (branch $(git -C $B rev-parse --abbrev-ref HEAD)); the two test files as in the working tree of the branch$([ "$v" = old-none-waits ] && echo ', but for this variant as on main ad22a5e4e (the cases before the change)')"
    echo "WHERE the scratch copy $X (git archive of that head without references, out, planning; references linked for the config's startup check), never landed"
    echo "VARIANT $v"; echo "DATE $(TZ=America/Boise date)"
    echo "THE SCRATCH COPY'S DIFFERENCE FROM THE BRANCH'S TREE (diff -u branch scratch):"
    for f in $FILES; do diff -u $B/$f $X/$f; done
    echo "COMMAND npm test -- src/scenes/gate/stone.test.ts src/scenes/gate/gate.test.ts"; } > $log
  (cd $X && npm test -- src/scenes/gate/stone.test.ts src/scenes/gate/gate.test.ts >> $log 2>&1; echo "RC $?" >> $log)
  echo "$v: $(tail -1 $log); $(sed 's/\x1b\[[0-9;]*m//g' $log | grep -E '^ +Tests ' | tail -1)"
done
for f in $FILES; do cp $B/$f $X/$f; done
