#!/bin/bash
# notes n4291 and n4299 (the murals): one headless bake of the hall of roots by the bake branch's script as it stands in
# out/work/wt-bake. One run for a name. Writes under out/work/n4291/<name>/ only (both sets, about 38 MB). Nothing is removed.
#   bash bake.sh <name>
set -u
R=/home/user/workspace/ste; O=$R/out/work/n4291; N=${1:?the name of the run}
BL=/home/user/tools-far/blender-4.5.17-linux-x64/blender; G=murals-on-the-right-wall
now() { TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y'; }
[ -e $O/$N.head ] && { echo "the run $N has been made: not started"; exit 2; }
P=$(pgrep -fc 'blender -[b]|still[.]mjs|seq[.]mjs|vites[t]|vite buil[d]|node .*vit[e]|chrom[e]|chromiu[m]|headless_shel[l]')
[ "$P" = "0" ] || { echo "a process of an earlier start is alive: $P"; exit 3; }
F=$(df -m /home/user/workspace | tail -1 | awk '{print $4}')
[ "$F" -ge 540 ] || { echo "free disk $F MB"; exit 4; }
CMD="$BL -b --python pipeline/blender/roots/build.py -- --out $O/$N --order $R/out/work/roots/ring-order.json"
{ echo "WHO: far (the agent scenes_far_builder), on host $(hostname), $(nproc) cores"
  echo "HEAD: $(git -C $R/out/work/wt-bake rev-parse HEAD) on $(git -C $R/out/work/wt-bake branch --show-current); git status --short: $(git -C $R/out/work/wt-bake status --short | tr '\n' ';')"
  echo "COMMAND: $CMD (in out/work/wt-bake)"; echo "order: $(cat $R/out/work/roots/ring-order.json | cut -c1-300)"
  echo "processes of earlier starts alive (pgrep count): $P"; echo "free before: $F MB"; echo "START: $(now)"; } > $O/$N.head
( cd $R/out/work/wt-bake && $CMD < /dev/null > $O/$N.raw.log 2>&1 ); RC=$?
{ echo "RC: $RC"; echo "END: $(now)"
  echo "free after: $(df -m /home/user/workspace | tail -1 | awk '{print $4}') MB"
  echo "written: $(find $O/$N -type f 2>/dev/null | wc -l) files, $(du -sm $O/$N 2>/dev/null | cut -f1) MB"
  for f in $O/$N/$G.glb $O/$N/rough/$G.glb; do echo "$(stat -c %s $f) $(sha256sum $f | cut -d' ' -f1) ${f#$O/}"; done
  grep -E '^MURALS' $O/$N.raw.log | cut -c1-900; } > $O/$N.end
cat $O/$N.head $O/$N.end; grep -E 'Error|Traceback|SystemExit' $O/$N.raw.log | cut -c1-240 | head -10
