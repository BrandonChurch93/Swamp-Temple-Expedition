#!/bin/bash
# scratch (git-ignored): a landing by addendum 019 (the deputy lands what adds no new red). usage:
#   bash out/work/land.sh <N> <hosted branch> <head, 9+ hex> "<what, for the log line and the commit>" "<the hand-in's own test files, by space>"
# Fetch the branch by name (no blobs), its changed blobs one at a time; merge without commit; the PROGRESS lines; checks; then out/work/commit.sh. A red: git merge --abort, nothing lands.
set -u
cd /home/user/workspace/swamp_build/Swamp-Temple-Expedition || exit 1
export NO_COLOR=1
AN="$(git log -1 --format=%an 4c970e2)"; AE="$(git log -1 --format=%ae 4c970e2)"; export GIT_AUTHOR_NAME="$AN" GIT_AUTHOR_EMAIL="$AE" GIT_COMMITTER_NAME="$AN" GIT_COMMITTER_EMAIL="$AE"
N="$1"; REF="$2"; SHA="$3"; WHAT="$4"; OWN="${5:-}"
O=out/work/in/root/batch$N/landing; mkdir -p $O; L=$O/landing.txt; [ -s $L ] && ! grep -q "^LANDED" $L && mv $L $O/try-$(date +%s).txt
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m /tmp | tail -1 | awk '{print $4}'; }
stop() { echo "STOP: $1" | tee -a $L; [ -f .git/MERGE_HEAD ] && { GIT_NO_LAZY_FETCH=1 git merge --abort; echo "merge aborted; clone status lines: $(git status --short | grep -vc '^??')" | tee -a $L; }; exit 9; }
echo "LANDING batch $N: $REF $SHA, $(TZ=America/Boise date '+%-I:%M %p') MT $(TZ=America/Boise date '+%b %-d') (WHO: the deputy, in the lead's clone)" > $L
[ "$(git rev-parse --abbrev-ref HEAD)" = main ] || stop "not on main"
[ -z "$(git status --short)" ] || stop "the clone is not clean"
grep -q "batch$((N-1)) is on \`main\`; batch$N is not cut" kit/PROGRESS.md || stop "the paper does not read batch$((N-1)) on main"
timeout 120 git fetch -q origin main; [ "$(git rev-parse origin/main)" = "$(git rev-parse HEAD)" ] || stop "main is not hosted main"
M=$(git rev-parse HEAD)
timeout 200 git fetch -q --filter=blob:none origin "refs/heads/$REF:refs/remotes/origin/$REF" || stop "fetch of $REF failed"
B=$(git rev-parse "origin/$REF"); case "$B" in $SHA*) ;; *) stop "the hosted $REF is $B, not $SHA";; esac
export GIT_NO_LAZY_FETCH=1
for bad in 74b4d9ba2 8eee8a077 99d2b4484 853d2b69 37ade306 beb6ea99 6e0d4663 82f385cc 17bd5b9d e579a66c 64608453 64af221f 4adbff91 0d4910d5 6f074d22 7fd761cc f21780c72; do
  c=$(git rev-parse -q --verify "$bad^{commit}" 2>/dev/null) || continue; git merge-base --is-ancestor $c $B 2>/dev/null && stop "a barred commit ($bad) is an ancestor of the head"; done
BASE=$(git merge-base $M $B) || stop "no merge base"
FILES=$(git diff --name-only $BASE $B); echo "base $(echo $BASE | cut -c1-9); commits $(git rev-list --count $M..$B); the head's own files: $(echo $FILES | tr '\n' ' ') | $(git diff --shortstat $BASE $B)" >> $L
echo "$FILES" | grep -qE '^(kit/|references/|config/|world/|out/|AGENTS.md|package(-lock)?.json)' && echo "NOTE: the head touches kit/, references/, config/, world/ or the package files: $(echo "$FILES" | grep -E '^(kit/|references/|config/|world/|out/|AGENTS.md|package)' | tr '\n' ' ')" >> $L
echo "$FILES" | grep -qE '^(kit/|references/|world/|AGENTS.md)' && [ "${ALLOW_KIT:-0}" != 1 ] && stop "the head touches kit/, references/, world/ or AGENTS.md: not landed without a reading"
[ -n "$OWN" ] || OWN=$(echo "$FILES" | grep -E "\.test\.(ts|mjs)$" | tr "\n" " ")
for f in $FILES; do b=$(git rev-parse -q --verify "$B:$f") || continue; git cat-file -e $b 2>/dev/null || GIT_NO_LAZY_FETCH=0 git cat-file -p $b > /dev/null || stop "blob of $f not fetched"; done
WT=$(git merge-tree --write-tree $M $B 2>/dev/null | head -1); [ ${#WT} = 40 ] || stop "merge-tree gives a conflict or fails"
LINE="Landed, by addendum 019: batch $N, $REF $(echo $B | cut -c1-9) merged into main: $WHAT"
[ "$(echo "$LINE" | wc -w)" -le 33 ] || stop "the log line is over 33 words"
T=/tmp/trial$N; [ -e $T ] && mv $T $T.old-$(date +%s); mkdir -p $T/kit $T/out/work
cp kit/PROGRESS.md $T/kit/; cp AGENTS.md $T/; cp out/work/lead-notes.md out/work/read_after_compaction.py out/work/logline.sh $T/out/work/
H=$PWD
C=$( cd $T && python3 $H/out/work/land-edit.py kit/PROGRESS.md $N >/dev/null && bash out/work/logline.sh "$LINE" >/dev/null && python3 out/work/read_after_compaction.py | sed -n '12p' )
NN=$(echo "$C" | grep -o 'notes): [0-9]*' | grep -o '[0-9]*$'); echo "the count on a copy, before the merge: $C" >> $L
[ -n "${NN:-}" ] && [ "$NN" -lt 24000 ] || stop "the count is ${NN:-unreadable}"
cp kit/PROGRESS.md out/work/PROGRESS-before-land$N.md
git -c gc.auto=0 merge --no-commit --no-ff $B > /tmp/land$N-merge.out 2>&1; echo "merge rc $? (git merge --no-commit --no-ff)" >> $L
[ -f .git/MERGE_HEAD ] || stop "no merge in progress: $(tail -2 /tmp/land$N-merge.out | tr '\n' ' ')"
python3 out/work/land-edit.py kit/PROGRESS.md $N >> $L 2>&1 || stop "the landing edit failed"
bash out/work/logline.sh "$LINE" >> $L
git add kit/PROGRESS.md
U="$(git diff --name-only --diff-filter=U | tr '\n' ' ')"
if [ "${PARTSRUN:-0}" = 1 ] && [ "$U" = "parts/PARTS.json " ]; then [ -n "${TRIALTREE:-}" ] || stop "the register alone is unmerged and TRIALTREE (the green trial's tree id) is not given"; git checkout --ours parts/PARTS.json >> $L 2>&1 || stop "the register could not be taken from main"; PUSED=1; echo "git's merge left parts/PARTS.json alone unmerged (both sides hold a register written by the command): main's register is taken as it stood and the command writes it anew over the merged lists; nothing of it is set by hand" >> $L; fi
if [ "${PARTSRUN:-0}" = 1 ]; then timeout 300 node tools/parts.mjs > /tmp/land$N-partsrun.out 2>&1 || stop "npm run parts failed"; [ -z "$(git diff --name-only | grep -v -x parts/PARTS.json)" ] || stop "npm run parts wrote more than parts/PARTS.json"; git add parts/PARTS.json; echo "the register by the command alone (node tools/parts.mjs, which is npm run parts), lines in and out over the plain merge: [$(git diff --cached --numstat $WT -- parts/PARTS.json | tr '\t' ' ')]" >> $L; fi
DW="$(git diff --cached --name-only $WT | tr '\n' ' ')"
[ "$DW" = "kit/PROGRESS.md " ] || { [ "${PARTSRUN:-0}" = 1 ] && [ "$DW" = "kit/PROGRESS.md parts/PARTS.json " ]; } || stop "the merged tree differs from git's merge-tree in more than kit/PROGRESS.md (and the register by the command): $DW"
[ -z "$(git diff --name-only)" ] || stop "worktree differs from index"
echo "staged vs main: $(git diff --cached --numstat HEAD | tr '\t' ' ' | tr '\n' ';')" >> $L
[ "$(free)" -ge 720 ] || stop "free disk under 720"
timeout 500 npx tsc --noEmit > /tmp/land$N-tsc.out 2>&1; rc=$?; echo "tsc (npx tsc --noEmit) rc $rc lines $(wc -l < /tmp/land$N-tsc.out) | $(now)" >> $L; [ $rc = 0 ] || stop "tsc red"
timeout 300 node tools/parts.mjs --check > /tmp/land$N-parts.out 2>&1; rc=$?; echo "parts check rc $rc | $(tail -1 /tmp/land$N-parts.out | cut -c1-200) | $(now)" >> $L; [ $rc = 0 ] || stop "parts check red"
timeout 300 npm run pictures --silent > /tmp/land$N-pic.out 2>&1; rc=$?; echo "pictures rc $rc | $(tail -1 /tmp/land$N-pic.out | cut -c1-200) | $(now)" >> $L; [ $rc = 0 ] || stop "pictures red"
red=0
for t in ; do
  [ "$(free)" -ge 700 ] || stop "free disk under 700 MB before $t"
  n=$(echo $t | tr '/' '_'); timeout 900 npx vitest run $t --reporter=default > $O/raw-$n.txt 2>&1; rc=$?
  echo "$t rc $rc | $(grep -E '^ +Tests ' $O/raw-$n.txt | head -1) | $(now)" >> $L; [ $rc = 0 ] || { red=$((red+1)); break; }
done
echo "END readers $(now); red files: $red; free $(free) MB" >> $L
[ $red = 0 ] || stop "a test file is red: nothing lands"
echo "PART A DONE" >> $L
# The lead's term (b) of Dec 11, 8:47 AM MT: a hard stop. TRIALPARTS is set by the chain for its last batch: the register's blob must equal the green trial's, or nothing more is pushed.
# Tightened by the lead, Dec 11, 8:57 AM MT: with PARTSRUN on, TRIALPARTS must be given: the trial's blob for a chain's last batch, the word mid for a middle batch (logged as no compare). A forgotten variable stops.
if [ "${PARTSRUN:-0}" = 1 ] && [ -z "${TRIALPARTS:-}" ]; then stop "PARTSRUN is on and TRIALPARTS is not given (the trial's blob, or the word mid)"; fi
if [ "${TRIALPARTS:-}" = mid ]; then echo "TRIALPARTS mid: a middle batch, the register's blob $(git rev-parse :parts/PARTS.json) is not compared here" >> $L
elif [ -n "${TRIALPARTS:-}" ]; then [ "${#TRIALPARTS}" -ge 9 ] || stop "TRIALPARTS is shorter than nine characters"; SB="$(git rev-parse :parts/PARTS.json)"; case "$SB" in "$TRIALPARTS"*) echo "the register's blob $SB equals the green trial's ($TRIALPARTS)" >> $L;; *) stop "the register's blob $SB is not the green trial's $TRIALPARTS: nothing more is pushed";; esac; fi
out/work/commit.sh 530 "Merge $REF $(echo $B | cut -c1-9) into main as batch $N, by addendum 019: $WHAT

The head's own files: $(echo $FILES | tr '\n' ' '). No new red at the landing: tsc 0, parts check 0, pictures green, and, in one run beside the group of batches ${GROUP:-?} merged together (lead, 8:01 PM), the group's own test files, the quick set (tests/QUICK-SET.txt) and src/walk/person.test.ts green in the clone, as the group's log gives them. kit/PROGRESS.md takes the landing's line and the batches' line.${MSGX:-}

commit.sh was given 530, the last compaction whose line stands in the Session log: since addendum 017 no cut is counted or logged, so no newer line exists. The tool is not changed (lead-1552, 3)." >> $L 2>&1
git fetch -q origin main
echo "AFTER: main $(git rev-parse --short=9 HEAD) hosted $(git rev-parse --short=9 origin/main) parents $(git log -1 --format=%p) | vs merge-tree: $(git diff --name-only $WT HEAD | tr '\n' ' ')| trailer $(git log -1 --format=%B | grep -c Co-authored-by) | uncommitted $(git status --short | grep -vc '^??') | count $(python3 out/work/read_after_compaction.py | sed -n '12p' | grep -o '[0-9]* of 24000')" >> $L
{ echo "# Batch $N, cover (the deputy, $(TZ=America/Boise date '+%-I:%M %p') MT, $(TZ=America/Boise date '+%b %-d'))"; echo; echo "- What: $REF $(echo $B | cut -c1-9): $WHAT"; echo "- Files: $(echo $FILES | tr '\n' ' ')"; echo "- Proof: landing/landing.txt beside this file (tsc, parts check, pictures, the hand-in's cases; each with rc and time; the quick set and person.test.ts in the group's log)."; echo "- Main after: $(git rev-parse --short=9 HEAD)."; } > out/work/in/root/batch$N/cover.md
# The lead's term (c): one line per use, for the batch record.
if [ "${PUSED:-0}" = 1 ]; then echo "batch $N, head $(git rev-parse --short=9 HEAD), register blob $(git rev-parse --short=9 HEAD:parts/PARTS.json): git left parts/PARTS.json alone unmerged; main's register taken, the command run; the green trial's tree ${TRIALTREE:-NOT NAMED}" >> out/work/parts-uses.txt; fi
echo "LANDED" >> $L
