#!/bin/bash
T=/dev/shm/s1-scratch/time
for i in 1 2 3; do $T/inner.sh final-inner-$i > $T/final-inner-$i.txt; done
for i in 1 2 3; do $T/scratch.sh final-scratch-$i > $T/final-scratch-$i.txt; done
$T/nineteen.sh final-n19-1 > $T/final-n19-1.txt
$T/nineteen.sh final-n19-2core "taskset -c 0,1" "--maxWorkers=2" > $T/final-n19-2core.txt
echo done > $T/final.done
