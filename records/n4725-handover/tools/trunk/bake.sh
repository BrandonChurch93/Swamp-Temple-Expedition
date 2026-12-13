#!/bin/bash
# note trunk, point 1 (the heart, the idol): one headless bake of the heart's made files by the bake branch's script as it
# stands in out/work/wt-bake. One run for a name. Writes under <out folder>/<name>/ only (about 36 MB: the whole unit, both sets).
#   bake.sh <name> [<ABSOLUTE out folder>, out/work/trunk where none is given]
set -u
R=/home/user/workspace/ste; O=$R/out/work/trunk; N=${1:?the name of the run}; D=${2:-$O}
BL=/home/user/tools-far/blender-4.5.17-linux-x64/blender
now() { TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y'; }
[ -e $O/$N.head ] && { echo "the run $N has been made: not started"; exit 2; }
P=$(pgrep -fc 'blender -[b]|still[.]mjs|seq[.]mjs|vites[t]|vite buil[d]|node .*vit[e]|chrom[e]|chromiu[m]|headless_shel[l]')
[ "$P" = "0" ] || { echo "a process of an earlier start is alive: $P"; exit 3; }
F=$(df -m $D | tail -1 | awk '{print $4}'); FW=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
case $D in /dev/shm/*) [ "$F" -ge 2040 ] || { echo "free on the memory disk $F MB"; exit 4; };; *) [ "$F" -ge 540 ] || { echo "free disk $F MB"; exit 4; };; esac
CMD="$BL -b --python pipeline/blender/heart/stone.py -- --out $D/$N"
{ echo "WHO: far (the agent scenes_far_builder), on host $(hostname), $(nproc) cores"
  echo "HEAD: $(git -C $R/out/work/wt-bake rev-parse HEAD) on $(git -C $R/out/work/wt-bake branch --show-current); git status --short: $(git -C $R/out/work/wt-bake status --short | tr '\n' ';')"
  echo "COMMAND: $CMD (in out/work/wt-bake)"; echo "shapes sha256: $(sha256sum $R/out/work/wt-bake/pipeline/blender/heart/stone-shapes.json | cut -d' ' -f1)"
  echo "processes of earlier starts alive (pgrep count): $P"; echo "free before: $F MB where it writes; work disk $FW MB"; echo "START: $(now)"; } > $O/$N.head
( cd $R/out/work/wt-bake && $CMD < /dev/null > $O/$N.raw.log 2>&1 ); RC=$?
{ echo "RC: $RC"; echo "END: $(now)"
  echo "free after: $(df -m $D | tail -1 | awk '{print $4}') MB where it wrote; work disk $(df -m /home/user/workspace | tail -1 | awk '{print $4}') MB"
  echo "written: $(find $D/$N -type f 2>/dev/null | wc -l) files, $(du -sm $D/$N 2>/dev/null | cut -f1) MB"
  for f in giant-tree-of-the-heart-trunk.glb rough/giant-tree-of-the-heart-trunk.glb; do echo "$(stat -c %s $D/$N/$f) $(sha256sum $D/$N/$f | cut -d' ' -f1) $f"; done
  echo "git status --short of the bake tree after: $(git -C $R/out/work/wt-bake status --short | tr '\n' ';')"; } > $O/$N.end
cat $O/$N.head $O/$N.end; grep -E 'Error|Traceback|SystemExit' $O/$N.raw.log | cut -c1-240 | head -10
