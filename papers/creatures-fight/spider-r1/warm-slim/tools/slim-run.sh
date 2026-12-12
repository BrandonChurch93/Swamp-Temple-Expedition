#!/bin/bash
# slim-run.sh: on the pushed head of the slimmer take, with a clean tree: the site built, the still of the spider from S08's camera
# (view spider.test, rough tier, 1360 by 765, unmarked), then tsc, the parts check, the quick list whole and the spider's three slow files.
S=/home/user/workspace/ste; W=$S/out/work/creatures; R=$W/flood/runlog.sh; D=out/work/creatures/sp1/draw; T=agent/creatures-spider-slim; cd $S
step() { echo "$1" > /dev/shm/sp1/slim-run.step; }
fail() { echo "failed at $(cat /dev/shm/sp1/slim-run.step)" > /dev/shm/sp1/slim-run.rc; exit 1; }
echo running > /dev/shm/sp1/slim-run.rc; step clean
[ -z "$(git status --porcelain)" ] || fail; [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/$T)" ] || fail
H=$(git rev-parse --short=8 HEAD)
step build; bash $R $W/sp1/log/slim-build.log npm run build; grep -q "^RC 0" $W/sp1/log/slim-build.log || fail
step still; bash $R $W/sp1/log/slim-still.log npm run still -- --scene world --view spider.test --tier rough --width 1360 --height 765 --out $D/spider-test-rough-slim-$H.png
[ -s $D/spider-test-rough-slim-$H.png ] || fail; echo still > /dev/shm/sp1/slim-run.still
step tsc; bash $R $W/sp1/log/slim-tsc.log npx tsc --noEmit
step parts; bash $R $W/sp1/log/slim-parts.log node tools/parts.mjs --check
step quick; T0=$SECONDS; bash $R $W/sp1/log/slim-quick.log npx vitest run $(grep -v '^#' tests/QUICK-SET.txt | grep .); echo "quick $((SECONDS-T0)) s" > /dev/shm/sp1/slim-run.secs
step slow; T0=$SECONDS; bash $R $W/sp1/log/slim-slow.log npx vitest run tests/creatures/spider.test.ts tests/creatures/spider-late.test.ts tests/creatures/spider-mercy-person.test.ts; echo "slow $((SECONDS-T0)) s" >> /dev/shm/sp1/slim-run.secs
step end; echo done > /dev/shm/sp1/slim-run.rc
