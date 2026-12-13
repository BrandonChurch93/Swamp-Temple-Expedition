#!/bin/bash
# notes n4299, n4311 (the murals): the site of the scratch tree out/work/wt-far2 built from its head (npm run build), one making. dist/ is made anew in its place.
#   bash build.sh <name>
set -u
R=/home/user/workspace/ste; T=$R/out/work/wt-far2; O=$R/out/work/n4291; N=${1:?the name of the build}
now() { TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y'; }
[ -e $O/$N.head ] && { echo "the build $N has been made: not started"; exit 2; }
P=$(pgrep -fc 'blender -[b]|still[.]mjs|vites[t]|vite buil[d]|node .*vit[e]|chrom[e]|chromiu[m]|headless_shel[l]')
[ "$P" = "0" ] || { echo "a process of an earlier start is alive: $P"; exit 3; }
F=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
[ "$F" -ge 500 ] || { echo "free disk $F MB"; exit 4; }
{ echo "WHO: far (the agent scenes_far_builder), on host $(hostname), $(nproc) cores"
  echo "HEAD: $(git -C $T rev-parse HEAD) on $(git -C $T branch --show-current) (origin/main: $(git -C $R rev-parse origin/main))"
  echo "COMMAND: timeout 1500 npm run build"
  echo "processes of earlier starts alive (pgrep count): $P"
  echo "free before: $F MB; dist before: $(du -sm $T/dist 2>/dev/null | cut -f1) MB"
  echo "git status --short before: $(git -C $T status --short | tr '\n' ';')"
  echo "START: $(now)"; } > $O/$N.head
( cd $T && timeout 1500 npm run build < /dev/null > $O/$N.raw.log 2>&1 ); RC=$?
{ echo "RC: $RC"; echo "END: $(now)"
  echo "free after: $(df -m /home/user/workspace | tail -1 | awk '{print $4}') MB; dist after: $(du -sm $T/dist 2>/dev/null | cut -f1) MB"
  echo "git status --short after: $(git -C $T status --short | tr '\n' ';')"; } > $O/$N.end
cat $O/$N.head $O/$N.end; tail -4 $O/$N.raw.log | cut -c1-300
