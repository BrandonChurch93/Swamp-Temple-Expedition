#!/bin/bash
# n4004: the eye mend (a7de5f846) merged with main ca04403f6, a local commit: tsc, then tests/core/page.test.mjs
# whole and alone, the address's switch (catchup) absent as the file runs it. From inside wt-play.
R=../red-green
bash $R/runlog-here.sh $R/E-main-1-tsc.txt "n4004: tsc on the eye mend merged with main ca04403f6" npx tsc --noEmit > /dev/null 2>&1
bash $R/runlog-here.sh $R/E-main-2-page-whole.txt "n4004: tests/core/page.test.mjs whole and alone on the eye mend merged with main ca04403f6" npx vitest run tests/core/page.test.mjs > /dev/null 2>&1
echo done > $R/E-main-done.txt
