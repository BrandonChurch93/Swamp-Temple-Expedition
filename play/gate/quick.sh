#!/bin/bash
# The quick list whole on the gate's test batch: one build of the page (working mode) so that no case reads a stale dist/, then every file of tests/QUICK-SET.txt in one `npm test`.
cd /home/user/workspace/ste-pairs; G=out/work/near/play/g
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
( least=$(free_mb); while [ ! -e $G/QUICK-END ]; do f=$(free_mb); [ "$f" -lt "$least" ] && least=$f; echo $least > $G/quick-least.txt; sleep 2; done ) &
b=$G/raw-quick-build.log
{ echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD) (branch $(git rev-parse --abbrev-ref HEAD))"; echo "DATE $(TZ=America/Boise date)"; echo "FREE DISK BEFORE $(free_mb) MB"; echo "COMMAND npm run build -- --mode working"; } > $b
npm run build -- --mode working >> $b 2>&1; echo "RC $?" >> $b; echo "FREE DISK AFTER $(free_mb) MB" >> $b
q=$G/raw-quick.log
grep -v '^#' tests/QUICK-SET.txt | grep . > $G/quick-files.txt
{ echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD) (branch $(git rev-parse --abbrev-ref HEAD))"; echo "DATE $(TZ=America/Boise date)"; echo "FREE DISK BEFORE $(free_mb) MB"; echo "COMMAND npm test -- <the $(wc -l < $G/quick-files.txt) files of tests/QUICK-SET.txt, in its order>"; } > $q
s=$(date +%s); npm test -- $(cat $G/quick-files.txt) >> $q 2>&1; echo "RC $?" >> $q; echo "SECONDS $(( $(date +%s) - s ))" >> $q; echo "FREE DISK AFTER $(free_mb) MB; LEAST $(cat $G/quick-least.txt) MB" >> $q; echo "ENDED $(TZ=America/Boise date)" >> $q
touch $G/QUICK-END; touch $G/QUICK-DONE
