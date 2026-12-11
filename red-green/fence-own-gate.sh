#!/bin/bash
# n3951: the gate of the mend of fault 3 on the head in hand, one job after another, from inside wt-play.
R=../red-green
bash $R/runlog-here.sh $R/Z-fence-1-node.txt "n3951: the node cases of the loading line on the mend's head" npx vitest run tests/core/loading-first-frame.test.ts tests/core/loading.test.ts > /dev/null 2>&1
for n in 1 2 3 4 5 6; do
  PAGE_PART=faults bash $R/runlog-here.sh "$R/Z-fence-2-case-$n.txt" "n3951: the case of a context taken and given back between two frames, alone, run $n of 6 on the mend's head" npx vitest run tests/core/page.test.mjs -t "counts a context that was taken and given back between two frames" > /dev/null 2>&1
done
bash $R/runlog-here.sh $R/Z-fence-3-build.txt "n3951: the light site of the tests built of the mend's head into /dev/shm/light-dist" node node_modules/vite/bin/vite.js build --config tests/core/light-page/vite.config.ts --outDir /dev/shm/light-dist --emptyOutDir --logLevel error --bypass-lock > /dev/null 2>&1
bash $R/runlog-here.sh $R/Z-fence-4-measure.txt "n3951: the case's steps by scratch/page-ctx-given-back.mjs on the light site of the mend's head, 4 pages" node ../scratch/page-ctx-given-back.mjs /dev/shm/light-dist 4 > /dev/null 2>&1
bash $R/runlog-here.sh $R/Z-fence-5-page-whole.txt "n3951: tests/core/page.test.mjs whole and alone on the mend's head" npx vitest run tests/core/page.test.mjs > /dev/null 2>&1
echo done > $R/Z-fence-done.txt
