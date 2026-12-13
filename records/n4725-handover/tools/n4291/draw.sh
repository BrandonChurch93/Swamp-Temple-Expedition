#!/bin/bash
# notes n4299, n4311 (the murals: the trial still of roots.murals): one still in the scratch tree out/work/wt-far2, by npm run still, one making, 5,400 s at the most.
#   bash draw.sh <name> <flags of npm run still, without --out>
# Writes out/work/n4291/<name>.head/.end/.raw.log and the picture wt-far2/out/work/n4291/<name>.png (with the tool's record beside).
# One run for a name. Refuses a live process of an earlier start and less than 500 MB free. Nothing is removed.
set -u
R=/home/user/workspace/ste; T=$R/out/work/wt-far2; O=$R/out/work/n4291; N=${1:?the name of the draw}; shift
now() { TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y'; }
[ -e $O/$N.head ] && { echo "the draw $N has been made: not started"; exit 2; }
P=$(pgrep -fc 'blender -[b]|still[.]mjs|vites[t]|vite buil[d]|node .*vit[e]|chrom[e]|chromiu[m]|headless_shel[l]')
[ "$P" = "0" ] || { echo "a process of an earlier start is alive: $P"; exit 3; }
F=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
[ "$F" -ge 500 ] || { echo "free disk $F MB"; exit 4; }
mkdir -p $T/out/work/n4291
{ echo "WHO: far (the agent scenes_far_builder), on host $(hostname), $(nproc) cores"
  echo "HEAD: $(git -C $T rev-parse HEAD) on $(git -C $T branch --show-current) (origin/main: $(git -C $R rev-parse origin/main))"
  echo "COMMAND: timeout 5400 npm run still -- $* --out out/work/n4291/$N.png"
  echo "processes of earlier starts alive (pgrep count): $P"
  echo "free before: $F MB"
  echo "git status --short before: $(git -C $T status --short | tr '\n' ';')"
  echo "START: $(now)"; } > $O/$N.head
( cd $T && timeout 5400 npm run still -- "$@" --out out/work/n4291/$N.png < /dev/null > $O/$N.raw.log 2>&1 ); RC=$?
{ echo "RC: $RC"; echo "END: $(now)"
  echo "free after: $(df -m /home/user/workspace | tail -1 | awk '{print $4}') MB"
  echo "written: $(ls -l $T/out/work/n4291/$N.* 2>/dev/null | awk '{print $5, $9}' | tr '\n' ';')"; } > $O/$N.end
cat $O/$N.head $O/$N.end; tail -6 $O/$N.raw.log | cut -c1-400
