#!/bin/bash
# tools_builder, n4714 point 1, second part: the merge of the first part stands (tree 1e25a939e, dist/ built from it at
# 5:16 PM). The take file on disk was a later one (41158, written 3:20 PM on another tree), so the take is made again on
# this tree: perform, walk, the take against the kept take; then step 5, determinism, alone. Then the merge is ended.
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
P=out/work/play; R=$P/n4714-raw; S=$R/status.txt
say() { echo "$*" >> $S; }
[ "$(git branch --show-current)" = agent/creatures-spider-rear-mend ] || { say "PART 2 NOT STARTED: not on the mend's branch"; exit 3; }
[ "$(cat .git/MERGE_HEAD 2>/dev/null)" = c82a2f2f2a27670fe9b0c5b6906153f4f1ac745a ] || { say "PART 2 NOT STARTED: the merge does not stand"; exit 3; }
[ "$(git diff --name-only | wc -l)" = 0 ] || { say "PART 2 NOT STARTED: files changed and not staged"; exit 3; }
[ "$(git write-tree)" = 1e25a939e18e95e535ac288b38330bcc65b0d716 ] || { say "PART 2 NOT STARTED: the tree is not 1e25a939e"; exit 3; }
say "PART 2: tree $(git write-tree) stands, dist/ is its build of 5:16 PM"
FW=$(($(stat -f -c '%a*%S' .)/1048576)); FM=$(($(stat -f -c '%a*%S' /dev/shm)/1048576))
echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4714, BEFORE perform and walk of the whole take (the joined tree): counted: the inputs file (20 MB) and the take file (46 MB) written again over the old ones, 70 MB at most while both stand (measured 0 at 3:10 PM). Free before: work $FW MB, memory $FM MB; floors 700 and 2,200." >> $P/n4492-raw/heavy-steps.txt
if [ $(( FW - 70 )) -lt 700 ] || [ $FM -lt 2200 ]; then say "PART 2 NOT STARTED: under a floor"; exit 4; fi
bash $P/n4714-run.sh run 2-perform npm run -s perform -- --take whole
[ "$(cat $R/2-perform.rc)" = 0 ] || { say "ENDED AT perform (the merge stands)"; exit 1; }
[ -e $R/STOP ] && exit 2
bash $P/n4714-run.sh run 3-walk npm run -s walk -- --inputs out/work/takes/whole.inputs.json
[ "$(cat $R/3-walk.rc)" = 0 ] || { say "ENDED AT walk (the merge stands)"; exit 1; }
[ -e $R/STOP ] && exit 2
bash $P/n4714-run.sh run 4b-take npm run -s take -- --file out/work/walk/whole.inputs.take.json
[ "$(cat $R/4b-take.rc)" = 0 ] || { say "ENDED AT the take (the merge stands): not that tree's kept take"; exit 1; }
[ -e $R/STOP ] && exit 2
echo "$(TZ=America/Boise date '+%-I:%M %p') MT Dec 12, n4714, BEFORE step 5 determinism, frames 0, 45, 90 in the world (the joined tree), alone: counted 12 PNG and a record under out/work/determinism/n4714, 60 MB at most (measured 5 MB at 1:39 PM). Free before: work $(($(stat -f -c '%a*%S' .)/1048576)) MB, memory $(($(stat -f -c '%a*%S' /dev/shm)/1048576)) MB; floors 700 and 2,200." >> $P/n4492-raw/heavy-steps.txt
bash $P/n4714-run.sh run 5-determinism npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90 --name n4714
say "DETERMINISM rc $(cat $R/5-determinism.rc)"
git merge --abort; say "MERGE ENDED rc $?; changed against head: $(git status --porcelain | wc -l) files; head $(git rev-parse --short=9 HEAD)"
say "ALL DONE"
