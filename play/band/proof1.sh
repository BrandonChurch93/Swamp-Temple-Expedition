#!/bin/bash
# The proof's quick steps on the mended head, one at a time; raw log per step.
cd /home/user/workspace/ste-pairs
B=/home/user/workspace/ste/out/work/near/band
step() { # name, command...
  local name=$1; shift
  { echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD)"; echo "COMMAND $*"; echo "START $(TZ=America/Boise date)"; df -m /home/user/workspace | tail -1 | awk '{print "FREE-MB-BEFORE", $4}'
    local t0=$(date +%s); "$@" 2>&1; local rc=$?
    echo "RC $rc"; echo "SECONDS $(( $(date +%s) - t0 ))"; df -m /home/user/workspace | tail -1 | awk '{print "FREE-MB-AFTER", $4}'; } > $B/proof-$name.log 2>&1
  echo "$name RC $(grep '^RC ' $B/proof-$name.log | tail -1 | cut -d' ' -f2) $(grep '^SECONDS' $B/proof-$name.log | tail -1)"
}
step 01-build npm run build -- --mode working
step 02-tsc npx tsc --noEmit
step 03-parts node tools/parts.mjs --check
step 04-near npm test -- tests/core/lines-readable.test.ts tests/core/pause.test.ts tests/core/papers.test.ts tests/core/loading.test.ts
step 05-window env PAGE_PART=window npm test -- tests/core/page.test.mjs
echo "ALL-DONE $(TZ=America/Boise date)"
