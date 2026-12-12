#!/bin/bash
# scratch (git-ignored): one run beside a group of landings (lead-2001, 2). usage: bash out/work/group2.sh <name> "<own tests>" <ref1> <sha1> <ref2> <sha2> ...
# Trial: the heads merged together without commit; checks; git merge --abort. Nothing lands here.
set -u
cd /home/user/workspace/swamp_build/Swamp-Temple-Expedition || exit 1
export NO_COLOR=1
G="$1"; OWN="$2"; shift 2
O=out/work/in/root/group-$G; mkdir -p $O; L=$O/group.txt
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m /tmp | tail -1 | awk '{print $4}'; }
stop() { echo "STOP: $1" | tee -a $L; [ -f .git/MERGE_HEAD ] && { git update-index -q --refresh; GIT_NO_LAZY_FETCH=1 git merge --abort; for f in tests/QUICK-SET.txt tests/SLOW-SET.txt; do git ls-files --error-unmatch $f > /dev/null 2>&1 || { [ -f $f ] && mv $f /tmp/stop-$(basename $f); }; done; echo "merge aborted; clone status lines: $(git status --short | grep -vc '^??')" | tee -a $L; }; exit 1; }
echo "GROUP $G: $*, $(now) MT $(TZ=America/Boise date '+%b %-d') (WHO: the deputy, in the lead's clone)" > $L
[ "$(git rev-parse --abbrev-ref HEAD)" = main ] || stop "not on main"
[ -z "$(git status --short)" ] || stop "the clone is not clean"
timeout 120 git fetch -q origin main; [ "$(git rev-parse origin/main)" = "$(git rev-parse HEAD)" ] || stop "main is not hosted main"
M=$(git rev-parse HEAD); HEADS=""
while [ $# -ge 2 ]; do REF="$1"; SHA="$2"; shift 2
  timeout 200 git fetch -q --filter=blob:none origin "refs/heads/$REF:refs/remotes/origin/$REF" || stop "fetch of $REF failed"
  B=$(git rev-parse "origin/$REF"); case "$B" in $SHA*) ;; *) stop "the hosted $REF is $B, not $SHA";; esac
  for bad in 74b4d9ba2 8eee8a077 99d2b4484 853d2b69 37ade306 beb6ea99 6e0d4663 82f385cc 17bd5b9d e579a66c 64608453 64af221f 4adbff91 0d4910d5 6f074d22 7fd761cc f21780c72; do
    c=$(GIT_NO_LAZY_FETCH=1 git rev-parse -q --verify "$bad^{commit}" 2>/dev/null) || continue; GIT_NO_LAZY_FETCH=1 git merge-base --is-ancestor $c $B 2>/dev/null && stop "a barred commit ($bad) is an ancestor of $REF"; done
  BASE=$(git merge-base $M $B) || stop "no merge base"
  FILES=$(git diff --name-only $BASE $B); echo "$REF $(echo $B | cut -c1-9): $(echo $FILES | tr '\n' ' ')" >> $L
  for f in $FILES; do b=$(git rev-parse -q --verify "$B:$f") || continue; git cat-file -e $b 2>/dev/null || git cat-file -p $b > /dev/null || stop "blob of $f not fetched"; done
  HEADS="$HEADS $B"
done
export GIT_NO_LAZY_FETCH=1
git -c gc.auto=0 merge --no-commit --no-ff $HEADS > /tmp/group-$G-merge.out 2>&1; echo "merge of all rc $? (git merge --no-commit --no-ff, the heads together)" >> $L
[ -f .git/MERGE_HEAD ] || stop "no merge in progress: $(tail -2 /tmp/group-$G-merge.out | tr '\n' ' ')"
[ -z "$(git diff --name-only)" ] || stop "worktree differs from index"
if [ -n "${LISTS:-}" ]; then bash out/work/mklists.sh >> $L 2>&1; git add tests/QUICK-SET.txt tests/SLOW-SET.txt || stop "lists not added"; fi
[ -f tests/QUICK-SET.txt ] && [ -f tests/SLOW-SET.txt ] || stop "the two lists are not in the tree"
NEITHER=$(git ls-files | grep -E "^(src/.*\.test\.ts|tests/.*\.test\.(ts|mjs))$" | grep -v -x -f <(grep -hv '^#' tests/QUICK-SET.txt tests/SLOW-SET.txt | awk '{print $1}'))
[ -z "$NEITHER" ] || stop "test files in neither list: $(echo $NEITHER | cut -c1-300)"
echo "lists: quick $(grep -vc '^#' tests/QUICK-SET.txt), slow $(grep -vc '^#' tests/SLOW-SET.txt), in neither 0" >> $L
if [ "${PARTSRUN:-0}" = 1 ]; then PB=$(git rev-parse :parts/PARTS.json); timeout 300 node tools/parts.mjs > /tmp/group-$G-partsrun.out 2>&1 || stop "npm run parts failed"; [ -z "$(git diff --name-only | grep -v -x parts/PARTS.json)" ] || stop "npm run parts wrote more than parts/PARTS.json"; git add parts/PARTS.json; echo "the register by the command alone (node tools/parts.mjs), over the plain merge: [$(git diff --cached --numstat $PB :parts/PARTS.json 2>/dev/null | tr '\t' ' ')] blob $(git rev-parse :parts/PARTS.json)" >> $L; git diff $PB $(git rev-parse :parts/PARTS.json) > $O/register-diff.txt 2>&1; fi
TRIAL=$(git write-tree); echo "trial tree $TRIAL; staged vs main: $(git diff --cached --numstat HEAD | tr '\t' ' ' | tr '\n' ';')" >> $L; echo $TRIAL > $O/trial-tree.txt
[ "$(free)" -ge 720 ] || stop "free disk under 720"
for t in $OWN ${SLOWX:-}; do [ -f "$t" ] || stop "named test file not in the merged tree: $t (path rule, lead 6:51 AM Dec 11)"; done
timeout 500 npx tsc --noEmit > /tmp/group-$G-tsc.out 2>&1; rc=$?; echo "tsc rc $rc lines $(wc -l < /tmp/group-$G-tsc.out) | $(now)" >> $L; [ $rc = 0 ] || stop "tsc red"
timeout 300 node tools/parts.mjs --check > /tmp/group-$G-parts.out 2>&1; rc=$?; echo "parts check rc $rc | $(tail -1 /tmp/group-$G-parts.out | cut -c1-120) | $(now)" >> $L; [ $rc = 0 ] || stop "parts check red"
timeout 300 npm run pictures --silent > /tmp/group-$G-pic.out 2>&1; rc=$?; echo "pictures rc $rc | $(tail -1 /tmp/group-$G-pic.out | cut -c1-120) | $(now)" >> $L; [ $rc = 0 ] || stop "pictures red"
red=0; REDS=""
for t in $(echo $OWN | tr ' ' '\n' | awk '!s[$0]++'); do
  [ "$(free)" -ge 700 ] || stop "free disk under 700 MB before $t"
  n=$(echo $t | tr '/' '_'); timeout 900 npx vitest run $t --reporter=default > $O/raw-$n.txt 2>&1; rc=$?
  echo "$t rc $rc | $(grep -E '^ +Tests ' $O/raw-$n.txt | head -1) | $(now)" >> $L; [ $rc = 0 ] || { red=$((red+1)); REDS="$REDS $t"; }
done
echo "END own files $(now); red files: $red$REDS; free $(free) MB" >> $L
if [ -n "${SLOWX:-}" ]; then
  echo "slow files named for the changed code: $(echo $SLOWX | wc -w) in one call, 2 workers | $(now)" >> $L
  timeout 3000 npx vitest run $SLOWX --maxWorkers=2 --reporter=default > $O/raw-slowx.txt 2>&1; src=$?
  sed 's/\x1b\[[0-9;]*m//g' $O/raw-slowx.txt | grep -aE "^ +(Test Files|Tests|Duration) " | tr -s ' ' | tr '\n' ';' >> $L; echo " | slow rc $src | $(now); free $(free) MB" >> $L
  sed 's/\x1b\[[0-9;]*m//g' $O/raw-slowx.txt | grep -aE "^ (✓|❯|×) .*\.test\.(ts|mjs) \(" | sed -E 's/^ +//' | cut -c1-160 >> $L
  [ $src = 0 ] || { red=$((red+1)); REDS="$REDS slow-named"; }
fi
# the quick set (lead-2015, 5): every file of out/work/in/root/quick-set.txt that is in the tree, and every test file the group changes or adds, in one call
QS=$(grep -v '^#' tests/QUICK-SET.txt | while read f; do [ -f "$f" ] && echo "$f"; done | grep -v -x -f <(echo $OWN | tr ' ' '\n') )
echo "quick set: $(echo "$QS" | wc -l) files in one call, 2 workers | $(now)" >> $L
timeout 2400 npx vitest run $QS --maxWorkers=2 --reporter=default > $O/raw-quick.txt 2>&1; qrc=$?
sed 's/\x1b\[[0-9;]*m//g' $O/raw-quick.txt | grep -aE "^ +(Test Files|Tests|Duration) " | tr -s ' ' | tr '\n' ';' >> $L; echo " | quick rc $qrc | $(now); free $(free) MB" >> $L
sed 's/\x1b\[[0-9;]*m//g' $O/raw-quick.txt | grep -aE "^ FAIL " | sort -u > $O/quick-failing.txt; cut -c1-300 $O/quick-failing.txt >> $L
[ $qrc = 0 ] || { red=$((red+1)); REDS="$REDS quick-set"; }
# lead-1324, ASK 32 answer 5: after the quick set whole, the sound tests once more with no network and the sound credential unset. NONETPAT names them by a pattern over the quick list.
if [ -n "${NONETPAT:-}" ]; then
  NS=$(grep -v '^#' tests/QUICK-SET.txt | awk '{print $1}' | grep -iE "$NONETPAT" | while read f; do [ -f "$f" ] && echo "$f"; done)
  [ -n "$NS" ] || stop "no quick file matches $NONETPAT"
  echo "no network, credential unset (env -u SOUND_CREDENTIAL unshare -rn): $(echo $NS | wc -w) quick files matching '$NONETPAT' | $(now)" >> $L
  echo $NS | tr ' ' '\n' > $O/nonet-files.txt
  timeout 1800 env -u SOUND_CREDENTIAL unshare -rn npx vitest run $NS --maxWorkers=2 --reporter=default > $O/raw-nonet.txt 2>&1; nrc=$?
  sed 's/\x1b\[[0-9;]*m//g' $O/raw-nonet.txt | grep -aE "^ +(Test Files|Tests|Duration) " | tr -s ' ' | tr '\n' ';' >> $L; echo " | no-network rc $nrc | $(now)" >> $L
  sed 's/\x1b\[[0-9;]*m//g' $O/raw-nonet.txt | grep -aE "^ FAIL " | sort -u | cut -c1-300 >> $L
  [ $nrc = 0 ] || { red=$((red+1)); REDS="$REDS no-network-sound"; }
fi
timeout 900 npx vitest run src/walk/person.test.ts --reporter=verbose > $O/raw-person.txt 2>&1; prc=$?
sed 's/\x1b\[[0-9;]*m//g' $O/raw-person.txt | grep -aE "^ +(✓|×|↓) " | grep -av "src/walk/person.test.ts (" | sed -E 's/ +[0-9]+ms$//; s/^ +//' > $O/person-cases.txt
grep -a "^ *× " $O/raw-person.txt | sed -E 's/^ *× //; s/ +[0-9]+ms$//' | sort > $O/person-failing.txt
echo "src/walk/person.test.ts rc $prc | $(grep -aE '^ +Tests ' $O/raw-person.txt | head -1) | failing cases $(wc -l < $O/person-failing.txt) | $(now)" >> $L
[ $prc = 0 ] || stop "person.test.ts is red: $(tr '\n' ';' < $O/person-failing.txt | cut -c1-400)"; echo "person.test.ts is green" >> $L
[ $red = 0 ] || stop "red files:$REDS: split"
git update-index -q --refresh; GIT_NO_LAZY_FETCH=1 git merge --abort; for f in tests/QUICK-SET.txt tests/SLOW-SET.txt; do git ls-files --error-unmatch $f > /dev/null 2>&1 || { [ -f $f ] && mv $f $O/trial-$(basename $f); }; done; echo "trial merge aborted; clone status lines: $(git status --short | grep -vc '^??'); head $(git rev-parse --short=9 HEAD)" >> $L
echo "GROUP GREEN $(now)" >> $L
