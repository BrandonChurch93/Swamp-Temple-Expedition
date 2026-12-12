#!/bin/bash
# One part of tests/core/page.test.mjs alone, with a raw log. Args: <name of the log> <part>
cd /home/user/workspace/ste-pairs; G=out/work/near/play/cases; q=$G/raw-$1.log
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
{ echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD) (branch $(git rev-parse --abbrev-ref HEAD))"; echo "DATE $(TZ=America/Boise date)"; echo "FREE DISK BEFORE $(free_mb) MB"; echo "COMMAND PAGE_PART=$2 npx vitest run tests/core/page.test.mjs"; } > $q
s=$(date +%s); PAGE_PART=$2 npx vitest run tests/core/page.test.mjs >> $q 2>&1; echo "RC $?" >> $q; echo "SECONDS $(( $(date +%s) - s ))" >> $q; echo "FREE DISK AFTER $(free_mb) MB" >> $q; echo "ENDED $(TZ=America/Boise date)" >> $q
touch $G/$1.done
