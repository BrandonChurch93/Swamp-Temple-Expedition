#!/bin/bash
# The proof's long steps on the mended head, one at a time; raw log per step. No switch set: PAGE_PART and WORDS_DUMP unset.
cd /home/user/workspace/ste-pairs
unset PAGE_PART WORDS_DUMP
B=/home/user/workspace/ste/out/work/near/band
step() {
  local name=$1; shift
  { echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD)"; echo "COMMAND $*"; echo "SWITCHES PAGE_PART=${PAGE_PART-unset} WORDS_DUMP=${WORDS_DUMP-unset}"; echo "START $(TZ=America/Boise date)"; df -m /home/user/workspace | tail -1 | awk '{print "FREE-MB-BEFORE", $4}'; free -m | awk 'NR==2{print "MEMORY-AVAILABLE-MB", $7}'
    local t0=$(date +%s); "$@" 2>&1; local rc=$?
    echo "RC $rc"; echo "SECONDS $(( $(date +%s) - t0 ))"; df -m /home/user/workspace | tail -1 | awk '{print "FREE-MB-AFTER", $4}'; } > $B/proof-$name.log 2>&1
  echo "$name RC $(grep '^RC ' $B/proof-$name.log | tail -1 | cut -d' ' -f2) $(grep '^SECONDS' $B/proof-$name.log | tail -1)"
}
step 06-page-whole npm test -- tests/core/page.test.mjs
step 07-site npm test -- tests/core/site.test.mjs
step 08-keys npm test -- tests/core/desktop.test.ts tests/core/hint-tell-form.test.ts tests/core/look-keys.test.ts tests/core/turn-keys.test.ts tests/core/papers.test.ts
echo "ALL-DONE $(TZ=America/Boise date)"
