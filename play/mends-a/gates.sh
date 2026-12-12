#!/bin/bash
# The gates of a hand-in of the mends branch: tsc, parts --check, one working build, the quick list whole (tests/tools ride in it), and, with PAGE=whole, the page file whole.
# A watch reads the free room every 2 s and stops what runs under 520 MB.   bash gates.sh <tag>
cd /home/user/workspace/ste-pairs; G=out/work/near/mends/gates-$1; mkdir -p $G
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
head_of() { echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD) (branch $(git rev-parse --abbrev-ref HEAD))"; echo "TREE $(git status --short | grep -v node_modules | wc -l) changed files"; echo "DATE $(TZ=America/Boise date)"; echo "FREE DISK BEFORE $(free_mb) MB"; }
run() { q=$G/raw-$1.log; shift; { head_of; echo "COMMAND $*"; } > $q; s=$(date +%s); "$@" >> $q 2>&1; echo "RC $?" >> $q; echo "SECONDS $(( $(date +%s) - s ))" >> $q; echo "FREE DISK AFTER $(free_mb) MB" >> $q; echo "ENDED $(TZ=America/Boise date)" >> $q; }
( least=$(free_mb); while [ ! -e $G/GATES-END ]; do f=$(free_mb); [ "$f" -lt "$least" ] && least=$f; echo $least > $G/gates-least.txt; if [ "$f" -lt 520 ]; then echo "STOPPED at $(TZ=America/Boise date): free $f MB" >> $G/STOPPED.txt; pkill -f "vitest"; pkill -f "vite build"; fi; sleep 2; done ) &
run tsc npx tsc --noEmit -p .
run parts node tools/parts.mjs --check
run quick-build npm run build -- --mode working
grep -v '^#' tests/QUICK-SET.txt | grep . > $G/quick-files.txt
run quick npm test -- $(cat $G/quick-files.txt)
[ "$PAGE" = whole ] && run page-whole npx vitest run tests/core/page.test.mjs
touch $G/GATES-END; touch $G/gates.done
