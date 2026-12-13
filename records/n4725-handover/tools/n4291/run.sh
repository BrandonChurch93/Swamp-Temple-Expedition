#!/bin/bash
# notes n4291, n4299 (the murals; the floor: 500 MB): one run of named node cases in the scratch tree out/work/wt-far2, one worker. A scratch case is
# copied in from out/work/n4284 first and moved out after (third word on: scratch file names under tests/).
# Writes the log with WHO, HEAD, COMMAND, RC and the times from the clock. One run for a name; no retry on a red.
set -u
R=/home/user/workspace/ste; T=$R/out/work/wt-far2; O=$R/out/work/n4291; N=${1:?the name of the run}; CASES=${2:?the cases}; shift 2
now() { TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y'; }
[ -e $O/$N.head ] && { echo "the run $N has been made: not started"; exit 2; }
P=$(pgrep -fc 'blender -[b]|still[.]mjs|vites[t]|vite buil[d]|node .*vit[e]|chrom[e]|chromiu[m]|headless_shel[l]')
[ "$P" = "0" ] || { echo "a process of an earlier start is alive: $P"; exit 3; }
F=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
[ "$F" -ge 500 ] || { echo "free disk $F MB"; exit 4; }
for S in "$@"; do cp $O/$S $T/tests/$S; done
CMD="N3938_OUT=$O N3848_OUT=$O npx vitest run $CASES --maxWorkers=1 < /dev/null > $O/$N.raw.log 2>&1"
{ echo "WHO: far (the agent scenes_far_builder), on host $(hostname), $(nproc) cores"
  echo "HEAD: $(git -C $T rev-parse HEAD) on $(git -C $T branch --show-current) (origin/main: $(git -C $R rev-parse origin/main))"
  echo "COMMAND: $CMD"
  echo "scratch cases copied in for the run: ${*:-none}"
  echo "processes of earlier starts alive (pgrep count): $P"
  echo "free before: $F MB"
  echo "git status --short before: $(git -C $T status --short | tr '\n' ';')"
  echo "START: $(now)"; } > $O/$N.head
( cd $T && N3938_OUT=$O N3848_OUT=$O npx vitest run $CASES --maxWorkers=1 < /dev/null > $O/$N.raw.log 2>&1 ); RC=$?
for S in "$@"; do mv $T/tests/$S $O/$S.$N.ran; done
{ echo "RC: $RC"; echo "END: $(now)"
  echo "free after: $(df -m /home/user/workspace | tail -1 | awk '{print $4}') MB"
  echo "git status --short after: $(git -C $T status --short | tr '\n' ';')"; } > $O/$N.end
cat $O/$N.head $O/$N.end; grep -E 'Test Files|Tests |Duration|FAIL|AssertionError|✓|×' $O/$N.raw.log | cut -c1-260 | head -40
