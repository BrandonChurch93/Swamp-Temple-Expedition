#!/bin/bash
# notes n4299, n4319 (the murals head with main merged in; the floor: 500 MB): the quick list whole (every file of tests/QUICK-SET.txt, as the tree's list names them) in the scratch tree out/work/wt-far2.
# Writes the log with WHO, HEAD, COMMAND, RC and the times from the clock. One run for a name; no retry on a red.
set -u
R=/home/user/workspace/ste; T=$R/out/work/wt-far2; O=$R/out/work/n4291; N=${1:?the name of the run}
now() { TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y'; }
[ -e $O/$N.head ] && { echo "the run $N has been made: not started"; exit 2; }
P=$(pgrep -fc 'blender -[b]|still[.]mjs|vites[t]|vite buil[d]|node .*vit[e]|chrom[e]|chromiu[m]|headless_shel[l]')
[ "$P" = "0" ] || { echo "a process of an earlier start is alive: $P"; exit 3; }
F=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
[ "$F" -ge 500 ] || { echo "free disk $F MB"; exit 4; }
FILES=$(grep -v '^#' $T/tests/QUICK-SET.txt | awk 'NF {print $1}')
{ echo "WHO: far (the agent scenes_far_builder), on host $(hostname), $(nproc) cores"
  echo "HEAD: $(git -C $T rev-parse HEAD) on $(git -C $T branch --show-current) (origin/main: $(git -C $R rev-parse origin/main))"
  echo "COMMAND: npx vitest run \$(grep -v '^#' tests/QUICK-SET.txt | awk 'NF {print \$1}') < /dev/null > $O/$N.raw.log 2>&1   ($(echo "$FILES" | wc -l) files of the list; sha256 of the list $(sha256sum $T/tests/QUICK-SET.txt | cut -c1-16))"
  echo "processes of earlier starts alive (pgrep count): $P"
  echo "free before: $F MB"
  echo "git status --short before: $(git -C $T status --short | tr '\n' ';')"
  echo "START: $(now)"; } > $O/$N.head
( cd $T && npx vitest run $FILES < /dev/null > $O/$N.raw.log 2>&1 ); RC=$?
{ echo "RC: $RC"; echo "END: $(now)"
  echo "free after: $(df -m /home/user/workspace | tail -1 | awk '{print $4}') MB"
  echo "git status --short after: $(git -C $T status --short | tr '\n' ';')"; } > $O/$N.end
cat $O/$N.head $O/$N.end; grep -E 'Test Files|Tests |Duration|FAIL|AssertionError' $O/$N.raw.log | cut -c1-260 | head -40
