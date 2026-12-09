# bash disc-pair.sh <label> <commit>: the disc in its place at the gate (n3521 pt 2, n3525 pt 1), in the scratch tree out/work/wt-far2 at a named head; no source, config or test is changed.
# Two stills, one at a time, rough tier: plain, then the build's own ids draw, at the last frame of the scratch take of the proof (the disc fitted, the door shut):
#   npm run still -- --scene world --take <take file> --frame <last> --tier rough [--diagnostic ids] --out <png>
# after `npm run build` at that head (not built again when that head's build stands: marker out/work/pairs-built.txt). 600 MB free before each; a draw is stopped under 300 MB.
# The PNG the page wrote, its record .json and its log go to out/work/rows/<label>/disc-frame/. A still that lies there is not drawn again. Ends with pair-done.
S=/home/user/workspace/ste; LABEL="$1"; REF="$2"; TAKE=$S/out/work/disc/take-gate-disc.page.json
cd $S/out/work/wt-far2 || exit 9
O=$S/out/work/rows/$LABEL/disc-frame; mkdir -p $O
free() { df -m --output=avail /home/user/workspace | tail -1 | tr -d ' '; }
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
RUN0=$(date +%s); echo "run start $(now); free before: $(free) MB (df -m)"
pgrep -fa 'blender -b|still.mjs|vitest|vite build' && { echo "something runs: stop"; echo pair-done; exit 8; }
cmp -s $TAKE $S/out/work/proof-disc/take-gate-disc.page.json || { echo "the take file is not the proof branch's copy: stop"; echo pair-done; exit 8; }
FR=$(python3 -c "import json;print(json.load(open('$TAKE'))['frames']-1)"); echo "take $TAKE (sha256 $(sha256sum $TAKE | cut -d' ' -f1)); frame $FR"
WANT=$(git rev-parse "$REF") || exit 9
if [ "$(git rev-parse HEAD)" != "$WANT" ] || [ "$(cat ../pairs-built.txt 2>/dev/null)" != "$WANT" ]; then
  [ "$(free)" -lt 600 ] && { echo "UNDER 600 MB: nothing built"; echo pair-done; exit 6; }
  git reset -q --hard HEAD; git checkout -q --detach "$WANT" || exit 9
  rm -rf dist; B0=$(date +%s); npm run build > ../rows-build.log 2>&1; RC=$?; echo "build (npm run build) rc $RC at $(git rev-parse HEAD), $(( $(date +%s) - B0 )) s"; [ $RC -eq 0 ] || { echo pair-done; exit 7; }
  echo "$WANT" > ../pairs-built.txt
fi
echo "head $(git rev-parse HEAD) tree $(git rev-parse 'HEAD^{tree}') ($LABEL); tracked files changed: $(git status --porcelain --untracked-files=no | wc -l)"
echo "$(git rev-parse HEAD) $(git rev-parse 'HEAD^{tree}')" > $O/TREE.txt
mkdir -p out/work/rows-scratch
for K in plain ids; do
  case $K in plain) V=disc-frame$FR; X="" ;; ids) V=disc-frame$FR.ids; X=" --diagnostic ids" ;; esac
  if [ -s $O/$V.png ] && [ -s $O/$V.json ]; then echo "have $V"; continue; fi
  F0=$(free); if [ "$F0" -lt 600 ]; then echo "STOP under 600 MB free before $V: $F0"; break; fi
  LOG=$O/$V.log; rm -f out/work/rows-scratch/$V.png out/work/rows-scratch/$V.json
  CMD="npm run still -- --scene world --take $TAKE --frame $FR --tier rough$X --out out/work/rows-scratch/$V.png"
  { echo "still $V, $LABEL, head $(git rev-parse HEAD)"; echo "build: npm run build (in the scratch tree, at that head)"; echo "command: $CMD"; echo "start: $(now)"; echo "free before: $F0 MB (df -m)"; } > $LOG
  T0=$(date +%s); ST="$(now)"
  $CMD < /dev/null >> $LOG 2>&1 &
  P=$!; LEAST=$F0; CUT=0
  while kill -0 $P 2>/dev/null; do
    F=$(free); [ "$F" -lt "$LEAST" ] && LEAST=$F
    if [ "$F" -lt 300 ]; then CUT=1; pkill -P $P; kill $P; pkill -f still.mjs; break; fi
    sleep 2
  done
  wait $P; RC=$?; T1=$(date +%s); EN="$(now)"
  { echo "end: $EN"; echo "seconds by the clock (date +%s): $((T1-T0))"; echo "exit code: $RC"; echo "cut for the disk: $CUT"; echo "least free while drawing: $LEAST MB (df -m, read every 2 s)"; } >> $LOG
  if [ $RC -eq 0 ] && [ $CUT -eq 0 ] && [ -s out/work/rows-scratch/$V.png ] && [ -s out/work/rows-scratch/$V.json ]; then
    cp out/work/rows-scratch/$V.png $O/$V.png; cp out/work/rows-scratch/$V.json $O/$V.json; KEPT="kept $(wc -c < $O/$V.png) B"
  else KEPT="NOT KEPT (a failed or cut run)"; mv $LOG $O/$V.failed-$T1.log; fi
  rm -f out/work/rows-scratch/$V.png out/work/rows-scratch/$V.json
  echo "still $V: start $ST, end $EN, $((T1-T0)) s, rc $RC, cut $CUT, least free $LEAST MB; $KEPT"
  [ $CUT -eq 1 ] && { echo "CUT for the disk: stop and mail"; break; }
  [ $RC -eq 0 ] || { echo "a failed still: stop"; break; }
done
echo "tracked files changed after: $(git status --porcelain --untracked-files=no | wc -l)"
echo "run end $(now), $(( $(date +%s) - RUN0 )) s; free after: $(free) MB"; echo pair-done
