#!/bin/bash
cd /home/user/workspace/escape-record
W=out/work/record4
{ echo "HEAD $(git rev-parse HEAD) (branch $(git branch --show-current)), tree $(git rev-parse HEAD^{tree}); git status --short: $(git status --short | wc -l) lines; $(TZ=America/Boise date '+%Y-%m-%d %I:%M:%S %p') MT"; echo '$ npm run walk -- --escape'; s=$(date +%s); npm run walk -- --escape 2>&1 | sed 's/\x1b\[[0-9;]*m//g'; echo "RC: ${PIPESTATUS[0]}"; echo "SECONDS: $(( $(date +%s) - s ))"; echo "ENDED: $(TZ=America/Boise date '+%I:%M:%S %p') MT"; } > $W/escape-run.txt 2>&1
echo done > $W/run.done
