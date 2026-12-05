#!/bin/bash
# The four, alone on the machine, in the worktree named as the first word (ste-set when none), on its head.
# Logs and status under out/work/near/four-<head>/ of the main worktree.
W=${1:-ste-set}
cd /home/user/workspace/$W || exit 1
H=$(git rev-parse --short=8 HEAD); D=/home/user/workspace/ste/out/work/near/four-$H; mkdir -p $D
find /tmp -maxdepth 1 -name 'sound-test-*' -mmin +30 -exec rm -rf {} + 2>/dev/null
TZ=America/Boise date +%H:%M:%S > $D/four.status
npm run build > $D/build.log 2>&1; echo "build $?" >> $D/four.status
npm test > $D/test.log 2>&1; echo "test $?" >> $D/four.status
npx tsc --noEmit -p . > $D/tsc.log 2>&1; echo "tsc $?" >> $D/four.status
npm run determinism > $D/det.log 2>&1; echo "det $?" >> $D/four.status
TZ=America/Boise date +%H:%M:%S >> $D/four.status
echo done >> $D/four.status
