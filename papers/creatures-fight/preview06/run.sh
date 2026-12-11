#!/bin/bash
# Preview 06, range 7 (n4183): sweep 1 alone, by tools' runner as it stands but for its root. Nothing is removed.
S=/home/user/workspace/ste; W=$S/out/work/creatures
for r in 0000 0001 0002 0003; do
  d=/dev/shm/prev06/seq/r7-s1-r$r
  mkdir -p $d
  [ -e $S/out/work/seq/r7-s1-r$r ] || ln -s $d $S/out/work/seq/r7-s1-r$r   # each run's folder lies on the memory disk by a link
done
cd $W/prev06 || exit 9
PREV_ROOT=$W PREV_WT=$S PREV_MIN_FREE_MB=600 PREV_MOVED=/dev/shm/prev06-moved python3 $W/prev06/prev06-sweep.py 7 18056 20576 noextra
echo "RC $?" > $W/prev06/run.rc
