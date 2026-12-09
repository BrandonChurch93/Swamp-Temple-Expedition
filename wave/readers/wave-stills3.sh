# n3567 pt 4: the plain, ids and stand-ins stills of ONE frame where the wave shows, rough tier, in the scratch tree as it stands (its head, clean). RUN ONCE. (the second script: no perform; the take as wave-stills.sh wrote it) THIRD: the page take (the inner take), no build.
# No git reset, no checkout, nothing removed. bash wave-stills.sh <frame>
S=/home/user/workspace/ste; FR="$1"; cd $S/out/work/wt-far2 || exit 9
O=$S/out/work/wave/stills; mkdir -p $O out/work/wave-stills
free() { df -m --output=avail /home/user/workspace | tail -1 | tr -d ' '; }
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
RUN0=$(date +%s); echo "run start $(now); free before: $(free) MB (df -m)"
pgrep -fa 'blender -[b]|still[.]mjs|vites[t]|vite buil[d]' && { echo "something runs: stop"; echo stills-done; exit 8; }
[ "$(git status --porcelain --untracked-files=no | wc -l)" -eq 0 ] || { echo "tracked files changed: stop"; echo stills-done; exit 8; }
echo "head $(git rev-parse HEAD) tree $(git rev-parse 'HEAD^{tree}')"
echo "the take was written by wave-stills.sh (npm run perform -- --take whole, rc 0)"
TAKE=out/work/takes/whole.page.json; [ -s $TAKE ] || { echo "no take file"; echo stills-done; exit 7; }
echo "take $TAKE: $(wc -c < $TAKE) B, sha256 $(sha256sum $TAKE | cut -d' ' -f1), frames $(python3 -c "import json;print(json.load(open('$TAKE')).get('frames'))")"
for K in plain ids standins; do
  case $K in plain) X="" ;; *) X=" --diagnostic $K" ;; esac
  V=wave-take-frame$FR.$K
  F0=$(free); if [ "$F0" -lt 600 ]; then echo "STOP under 600 MB free before $V: $F0"; break; fi
  LOG=$O/$V.log
  CMD="npm run still -- --scene world --take $TAKE --frame $FR --tier rough$X --out out/work/wave-stills/$V.png"
  { echo "still $V, head $(git rev-parse HEAD)"; echo "build: npm run build (in the scratch tree, at that head)"; echo "command: $CMD"; echo "start: $(now)"; echo "free before: $F0 MB (df -m)"; } > $LOG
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
  if [ $RC -eq 0 ] && [ $CUT -eq 0 ] && [ -s out/work/wave-stills/$V.png ]; then
    cp out/work/wave-stills/$V.png $O/$V.png; cp out/work/wave-stills/$V.json $O/$V.json 2>/dev/null; KEPT="kept $(wc -c < $O/$V.png) B"
  else KEPT="NOT KEPT (a failed or cut run)"; fi
  echo "still $V: start $ST, end $EN, $((T1-T0)) s, rc $RC, cut $CUT, least free $LEAST MB; $KEPT"
  [ $CUT -eq 1 ] && { echo "CUT for the disk: stop and mail"; break; }
  [ $RC -eq 0 ] || { echo "a failed still: stop"; break; }
done
echo "tracked files changed after: $(git status --porcelain --untracked-files=no | wc -l)"
echo "run end $(now), $(( $(date +%s) - RUN0 )) s; free after: $(free) MB"; echo stills-done
