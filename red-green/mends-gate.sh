#!/bin/bash
# n3964: the gate of agent/core-mends (the list mend, then the loading mend, on 84ce1ac3f), from inside wt-play,
# one job after another. First part: the tree set to the head, tsc, the case by name five times.
R=../red-green
git checkout -q agent/core-mends || exit 9
bash $R/runlog-here.sh $R/M-1-tsc.txt "n3964: tsc on agent/core-mends" npx tsc --noEmit > /dev/null 2>&1
for n in 1 2 3 4 5; do
  PAGE_PART=faults bash $R/runlog-here.sh "$R/M-2-case-$n.txt" "n3964: the case of a context taken and given back between two frames, by name, alone, run $n of 5 on agent/core-mends" npx vitest run tests/core/page.test.mjs -t "counts a context that was taken and given back between two frames" > /dev/null 2>&1
done
echo done > $R/M-first-done.txt
