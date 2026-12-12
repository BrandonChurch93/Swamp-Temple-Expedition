#!/bin/bash
# tools_builder, n4634: tsc; the spider's test files, each alone; src/perform/whole.test.ts alone; the take (perform, walk,
# take against tools/kept-take.json). One after the other; a red step is written down and the chain goes on (each is a
# measure); only the watcher's STOP ends it.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4634-raw; : > $R/status.txt
fig() { echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4634, BEFORE $1: counted $2. Free before: work $(($(stat -f -c '%a*%S' .)/1048576)) MB, memory $(($(stat -f -c '%a*%S' /dev/shm)/1048576)) MB (floors 700 and 2,200). Memory disk: nothing written." >> $P/n4492-raw/heavy-steps.txt; }
step() { local name=$1; shift; bash $P/n4634-run.sh run "$name" "$@"; [ -e $R/STOP ] && { echo "CHAIN ENDED AT $name" >> $R/status.txt; exit 2; }; }
fig "tsc, the 15 spider test files each alone, src/perform/whole.test.ts alone" "logs under 2 MB; no file builds a site or opens a browser (read by grep)"
step 1-tsc npx tsc --noEmit -p .
step 2-spider-rear-feet npx vitest run tests/creatures/spider-rear-feet.test.ts
for f in tests/creatures/spider*.test.ts; do b=$(basename $f .test.ts); [ $b = spider-rear-feet ] && continue; step 3-$b npx vitest run $f; done
step 4-whole npx vitest run src/perform/whole.test.ts
fig "perform --take whole" "40 MB written over the old list and take under out/work/takes"
step 5-perform npm run -s perform -- --take whole
fig "walk" "21 MB written over the old file under out/work/walk"
step 6-walk npm run -s walk -- --inputs out/work/takes/whole.inputs.json
fig "take" "nothing written"
step 7-take npm run -s take -- --file out/work/walk/whole.inputs.take.json
echo "CHAIN DONE" >> $R/status.txt
