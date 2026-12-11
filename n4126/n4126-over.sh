#!/bin/bash
# note n4126, term 3: one run of named node cases in the scratch tree out/work/wt-far2 over a scratch copy that never lands.
#   n4126-over.sh <name> "<cases>" <overlay folder under out/work/n4126, or none>
# The overlay's files are copied over the tree's for the run; the tree's own are kept beside and copied back after it, and compared.
# Writes the log with WHO, HEAD, COMMAND, RC and the times from the clock. One run for a name; no retry on a red.
set -u
R=/home/user/workspace/ste; T=$R/out/work/wt-far2; O=$R/out/work/n4126; N=${1:?the name of the run}; CASES=${2:?the cases}; OV=${3:?the overlay or none}
now() { TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y'; }
[ -e $O/$N.head ] && { echo "the run $N has been made: not started"; exit 2; }
P=$(pgrep -fc 'blender -[b]|still[.]mjs|vites[t]|vite buil[d]|node .*vit[e]|chrom[e]|chromiu[m]|headless_shel[l]')
[ "$P" = "0" ] || { echo "a process of an earlier start is alive: $P"; exit 3; }
F=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
[ "$F" -ge 600 ] || { echo "free disk $F MB"; exit 4; }
BEFORE="$(git -C $T status --short | tr '\n' ';')"; SUM0=$(cd $T && git diff | sha256sum | cut -c1-16)
FILES=""; [ "$OV" = none ] || FILES=$(cd $O/$OV && find . -type f | sed 's#^\./##' | sort)
for f in $FILES; do mkdir -p $O/$N.kept/$(dirname $f); cp $T/$f $O/$N.kept/$f; cp $O/$OV/$f $T/$f; done
{ echo "WHO: far (the agent scenes_far_builder), on host $(hostname), $(nproc) cores"
  echo "HEAD: $(git -C $T rev-parse HEAD) on $(git -C $T branch --show-current) (origin/main: $(git -C $R rev-parse origin/main))"
  echo "COMMAND: npx vitest run $CASES --maxWorkers=1 < /dev/null > $O/$N.raw.log 2>&1"
  echo "scratch copy laid over the tree for the run ($OV): $(echo $FILES | tr '\n' ' ')"
  echo "processes of earlier starts alive (pgrep count): $P"
  echo "free before: $F MB"
  echo "git status --short before the scratch copy: $BEFORE (sha256 of git diff, 16: $SUM0)"
  echo "git status --short with it: $(git -C $T status --short | tr '\n' ';')"
  echo "START: $(now)"; } > $O/$N.head
( cd $T && npx vitest run $CASES --maxWorkers=1 < /dev/null > $O/$N.raw.log 2>&1 ); RC=$?
for f in $FILES; do cp $O/$N.kept/$f $T/$f; done
{ echo "RC: $RC"; echo "END: $(now)"
  echo "free after: $(df -m /home/user/workspace | tail -1 | awk '{print $4}') MB"
  echo "git status --short after, the tree's own files copied back: $(git -C $T status --short | tr '\n' ';') (sha256 of git diff, 16: $(cd $T && git diff | sha256sum | cut -c1-16))"; } > $O/$N.end
cat $O/$N.head $O/$N.end; sed 's/\x1b\[[0-9;]*m//g' $O/$N.raw.log | grep -E 'Test Files|Tests |Duration|FAIL|AssertionError|✓|×|❯ src' | cut -c1-230 | head -50
