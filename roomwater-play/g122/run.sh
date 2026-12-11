#!/bin/bash
cd /home/user/workspace/escape-record
D=out/work/g122
free() { df -m / | tail -1 | awk '{print $4}'; }
( while true; do echo "$(date +%s) $(free)"; sleep 5; done > $D/disk-samples.txt ) &
SAMPLER=$!
echo "HEAD $(git rev-parse HEAD); MERGE_HEAD $(tr '\n' ' ' < "$(git rev-parse --git-dir)/MERGE_HEAD"); index tree $(git write-tree); unstaged files $(git diff --name-only | wc -l); free disk $(free) MB; started $(TZ=America/Boise date '+%I:%M:%S %p') MT"
S=$(date +%s); echo "=== npm run build -- --mode working"
npm run build -- --mode working > $D/build.txt 2>&1; echo "RC $? ; $(( $(date +%s) - S )) s : npm run build -- --mode working ; free $(free) MB"
tail -4 $D/build.txt | cut -c1-300
S=$(date +%s); echo "=== npm test -- tests/core/page.test.mjs"
npm test -- tests/core/page.test.mjs > $D/page.txt 2>&1; echo "RC $? ; $(( $(date +%s) - S )) s : npm test -- tests/core/page.test.mjs ; free $(free) MB"
S=$(date +%s); echo "=== npm test -- tests/core/site.test.mjs"
npm test -- tests/core/site.test.mjs > $D/site.txt 2>&1; echo "RC $? ; $(( $(date +%s) - S )) s : npm test -- tests/core/site.test.mjs ; free $(free) MB"
kill $SAMPLER
echo "least free disk $(awk '{print $2}' $D/disk-samples.txt | sort -n | head -1) MB"
echo "ALL DONE $(TZ=America/Boise date '+%I:%M:%S %p') MT"
