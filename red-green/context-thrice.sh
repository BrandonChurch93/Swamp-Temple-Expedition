#!/bin/bash
# n3935 (3): the case of the context taken and given back between two frames, alone, three times on one head.
# usage, from inside wt-play: bash ../scratch/context-thrice.sh <log name's start>
for n in 1 2 3; do
  PAGE_PART=faults bash ../red-green/runlog-here.sh "../red-green/$1-$n.txt" "n3935 (3), run $n of 3: the case of a context taken and given back between two frames, alone" npx vitest run tests/core/page.test.mjs -t "counts a context that was taken and given back between two frames" > /dev/null 2>&1
done
echo done > "../red-green/$1-done.txt"
