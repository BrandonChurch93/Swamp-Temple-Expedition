#!/bin/bash
# scratch (git-ignored): the two lists on main (lead-2036, 6): tests/QUICK-SET.txt, tests/SLOW-SET.txt and the log line; after the group whose trial carried them.
set -u
cd /home/user/workspace/swamp_build/Swamp-Temple-Expedition || exit 1
export GIT_NO_LAZY_FETCH=1 NO_COLOR=1
G="$1"
O=out/work/in/root/lists-$G/landing; mkdir -p $O; L=$O/landing.txt
LINE="${LINE:-Recorded: tests/QUICK-SET.txt and tests/SLOW-SET.txt grown by the new test files of the group; a new file stands in the quick set until its seconds are measured.}"
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
stop() { echo "STOP: $1" | tee -a $L; exit 9; }
echo "LISTS, $(now) MT $(TZ=America/Boise date '+%b %-d') (WHO: the deputy, in the lead's clone)" > $L
[ "$(git rev-parse --abbrev-ref HEAD)" = main ] || stop "not on main"
[ -z "$(git status --short)" ] || stop "the clone is not clean"
GIT_NO_LAZY_FETCH=0 timeout 120 git fetch -q origin main; echo "fetch rc $?" >> $L
[ "$(git rev-parse origin/main)" = "$(git rev-parse HEAD)" ] || stop "main is not hosted main"
bash out/work/mklists.sh >> $L 2>&1 || stop "lists not written"
git add tests/QUICK-SET.txt tests/SLOW-SET.txt || stop "lists not added"
T=$(cat out/work/in/root/group-$G/trial-tree.txt); D=$(git diff --cached --name-only $T | tr '\n' ' '); echo "index vs the trial's tree, before the log line: [$D]" >> $L
[ -z "$(echo $D | sed "s#kit/PROGRESS.md##; ${ALLOW:-s#NONE##}" | tr -d ' ')" ] || stop "the index is not the trial's tree but for the log and what ALLOW names"
cp kit/PROGRESS.md out/work/PROGRESS-before-lists.md
bash out/work/logline.sh "$LINE" >> $L
C2=$(python3 out/work/read_after_compaction.py | sed -n '12p'); echo "the count after the edit: $C2" >> $L; N2=$(echo "$C2" | grep -o 'notes): [0-9]*' | grep -o '[0-9]*$')
[ -n "${N2:-}" ] && [ "$N2" -lt 24000 ] || { git checkout -- kit/PROGRESS.md; stop "the count is ${N2:-unreadable}"; }
git add kit/PROGRESS.md
echo "staged vs HEAD: $(git diff --cached --numstat HEAD | tr '\t' ' ' | tr '\n' ';')" >> $L
n=$(git diff --cached --name-only HEAD | wc -l); [ "$n" = 3 ] || [ "$n" = 2 ] || stop "not two or three files staged"
timeout 300 node tools/parts.mjs --check > /tmp/lists-parts.out 2>&1; rc=$?; echo "parts check rc $rc | $(now)" >> $L; [ $rc = 0 ] || stop "parts check red; the three files stay staged"
out/work/commit.sh 530 "tests: the two lists grown by the new test files of the group

On the lead's word of 8:15 PM and 8:36 PM MT, Dec 10: tests/QUICK-SET.txt names every test file that is not in tests/SLOW-SET.txt; the slow set names each file of 20 s or more with its measured seconds. A test file in neither list fails the gate. Both lists only grow; no file leaves one without the lead's word. The group's one run (out/work/in/root/group-$G) ran the quick set whole on a tree that carried both lists. Nothing is deleted.${MSGX:-}

commit.sh was given 530, the last compaction whose line stands in the Session log: since addendum 017 no cut is counted or logged, so no newer line exists. The tool is not changed (lead-1552, 3)." >> $L 2>&1
GIT_NO_LAZY_FETCH=0 git fetch -q origin main
echo "AFTER: main $(git rev-parse --short=9 HEAD) hosted $(git rev-parse --short=9 origin/main) | trailer $(git log -1 --format=%B | grep -c Co-authored-by) | uncommitted $(git status --short | grep -vc '^??') | final tree vs the trial's: [$(git diff --name-only $T HEAD | tr '\n' ' ')]" >> $L
[ "$(git rev-parse origin/main)" = "$(git rev-parse HEAD)" ] && echo "LANDED" >> $L
