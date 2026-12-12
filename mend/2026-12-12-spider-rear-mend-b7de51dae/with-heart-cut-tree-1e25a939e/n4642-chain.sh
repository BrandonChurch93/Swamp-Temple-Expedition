#!/bin/bash
# tools_builder, n4642 (2): on the mend b7de51dae with agent/walk-heart-cut c82a2f2f2 merged without commit: the take
# (perform, walk, take against the tools/kept-take.json the cut brings), the digest of its ticks, then
# src/walk/person-coarse.test.ts alone (the cut's pin of 41,394 ticks and three sums). One step at a time.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4642-raw; : > $R/status.txt
fig() { echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4642, mend with the cut merged, BEFORE $1: counted $2. Free before: work $(($(stat -f -c '%a*%S' .)/1048576)) MB, memory $(($(stat -f -c '%a*%S' /dev/shm)/1048576)) MB (floors 700 and 2,200). Memory disk: nothing written." >> $P/n4492-raw/heavy-steps.txt; }
step() { local name=$1; shift; bash $P/n4642-run.sh run "$name" "$@"; [ -e $R/STOP ] && { echo "CHAIN ENDED AT $name" >> $R/status.txt; exit 2; }; }
fig "perform --take whole" "40 MB written over the old list and take under out/work/takes"
step 1-perform npm run -s perform -- --take whole
fig "walk" "21 MB written over the old file under out/work/walk"
step 2-walk npm run -s walk -- --inputs out/work/takes/whole.inputs.json
fig "take" "nothing written"
step 3-take npm run -s take -- --file out/work/walk/whole.inputs.take.json
python3 $P/n4634-digest.py out/work/walk/whole.inputs.take.json $R/take-mend-with-cut.digest.txt > $R/digest.out 2>&1
cp out/work/takes/whole.take.record.json $R/mend-with-cut-whole.take.record.json; cp out/work/walk/whole.inputs.report.json $R/mend-with-cut-whole.inputs.report.json
echo "TAKE DONE" >> $R/status.txt
fig "src/walk/person-coarse.test.ts alone" "a log under 1 MB"
step 4-person-coarse npx vitest run src/walk/person-coarse.test.ts
echo "CHAIN DONE" >> $R/status.txt
