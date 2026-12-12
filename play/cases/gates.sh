#!/bin/bash
# The gates of a hand-in, one after the other, each with a raw log: tsc, parts --check, the quick list whole (after one working build), then the page file whole.
cd /home/user/workspace/ste-pairs; G=out/work/near/play/cases
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
head_of() { echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD) (branch $(git rev-parse --abbrev-ref HEAD))"; echo "DATE $(TZ=America/Boise date)"; echo "FREE DISK BEFORE $(free_mb) MB"; }
run() { q=$G/raw-$1.log; shift; { head_of; echo "COMMAND $*"; } > $q; s=$(date +%s); "$@" >> $q 2>&1; echo "RC $?" >> $q; echo "SECONDS $(( $(date +%s) - s ))" >> $q; echo "FREE DISK AFTER $(free_mb) MB" >> $q; echo "ENDED $(TZ=America/Boise date)" >> $q; }
( least=$(free_mb); while [ ! -e $G/GATES-END ]; do f=$(free_mb); [ "$f" -lt "$least" ] && least=$f; echo $least > $G/gates-least.txt; sleep 2; done ) &
run tsc npx tsc --noEmit -p .
run parts node tools/parts.mjs --check
run quick-build npm run build -- --mode working
grep -v '^#' tests/QUICK-SET.txt | grep . > $G/quick-files.txt
run quick npm test -- $(cat $G/quick-files.txt)
run page-whole npx vitest run tests/core/page.test.mjs
touch $G/GATES-END; touch $G/gates.done
