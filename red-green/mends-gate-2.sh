#!/bin/bash
# n3964, second part: tests/core/page.test.mjs whole and alone on agent/core-mends, then tests/core by file names
# without the three files that build sites.
R=../red-green
bash $R/runlog-here.sh $R/M-3-page-whole.txt "n3964: tests/core/page.test.mjs whole and alone on agent/core-mends" npx vitest run tests/core/page.test.mjs > /dev/null 2>&1
FILES=$(ls tests/core/*.test.* | grep -vE "/(site|page|capture-lib)\.test\.mjs$" | tr '\n' ' ')
bash $R/runlog-here.sh $R/M-4-core-by-names.txt "n3964: tests/core by file names, without site, page and capture-lib, on agent/core-mends" npx vitest run $FILES > /dev/null 2>&1
echo done > $R/M-second-done.txt
