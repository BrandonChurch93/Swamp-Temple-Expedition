#!/bin/bash
# n3964 (3): the gate of the eye mend with its page case, on the head in hand (the eye mend with agent/core-mends
# merged under it), from inside wt-play, one job after another.
R=../red-green
bash $R/runlog-here.sh $R/E-none-3-tsc.txt "n3964 (3): tsc on the eye mend over agent/core-mends" npx tsc --noEmit > /dev/null 2>&1
bash $R/runlog-here.sh $R/E-none-4-page-whole.txt "n3964 (3): tests/core/page.test.mjs whole and alone on the eye mend over agent/core-mends" npx vitest run tests/core/page.test.mjs > /dev/null 2>&1
FILES=$(ls tests/core/*.test.* | grep -vE "/(site|page|capture-lib)\.test\.mjs$" | tr '\n' ' ')
bash $R/runlog-here.sh $R/E-none-5-core-by-names.txt "n3964 (3): tests/core by file names, without site, page and capture-lib, on the eye mend over agent/core-mends" npx vitest run $FILES > /dev/null 2>&1
echo done > $R/E-none-done.txt
