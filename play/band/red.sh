#!/bin/bash
# The window part of tests/core/page.test.mjs, on the head named; raw log.
cd /home/user/workspace/ste-pairs
echo "WHO scenes_near_builder"; echo "HEAD $(git rev-parse HEAD)"; echo "COMMAND PAGE_PART=window npm test -- tests/core/page.test.mjs"
echo "START $(TZ=America/Boise date)"; df -m /home/user/workspace | tail -1 | awk '{print "FREE-MB-BEFORE", $4}'
PAGE_PART=window npm test -- tests/core/page.test.mjs 2>&1
echo "RC $?"; echo "END $(TZ=America/Boise date)"; df -m /home/user/workspace | tail -1 | awk '{print "FREE-MB-AFTER", $4}'
