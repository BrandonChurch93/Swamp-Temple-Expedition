# n3658 (c), (e): stills of ONE judged view of the escape, rough tier, in the scratch tree out/work/wt-far2 at a named head; no source, config or test is changed; nothing removed.
#   bash torrents-stills.sh <A|B> <ref> <view> <kind> [<kind> …]      kinds: plain ids standins      A = before (detached at <ref>), B = after (the branch <ref>)
# The command of a still: npm run still -- --scene world --view <view> --tier rough [--diagnostic <kind>] --out <png>; the same for both sides. One still at a time; stopped under 300 MB free; none begun under 600 MB.
S=/home/user/workspace/ste; L="$1"; REF="$2"; V="$3"; shift 3
cd $S/out/work/wt-far2 || exit 9
O=$S/out/work/torrents/stills/$L; mkdir -p $O out/work/torrents-stills/$L
free() { df -m --output=avail /home/user/workspace | tail -1 | tr -d ' '; }
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
RUN0=$(date +%s); echo "run start $(now); free before: $(free) MB (df -m)"
[ "$(free)" -lt 600 ] && { echo "UNDER 600 MB: nothing drawn"; echo stills-done; exit 6; }
pgrep -fa 'blender -[b]|still[.]mjs|vites[t]|vite buil[d]' && { echo "something runs: stop"; echo stills-done; exit 8; }
[ "$(git status --porcelain --untracked-files=no | wc -l)" -eq 0 ] || { echo "tracked files changed: stop"; echo stills-done; exit 8; }
WANT=$(git rev-parse "$REF^{commit}") || exit 9
if [ "$(git rev-parse HEAD)" != "$WANT" ]; then
  if [ "$L" = B ]; then git checkout -q "$REF" || exit 9; else git checkout -q --detach "$WANT" || exit 9; fi
fi
[ "$(git rev-parse HEAD)" = "$WANT" ] || { echo "head is not the one asked"; echo stills-done; exit 9; }
if [ "$(cat ../torrents-built.txt 2>/dev/null)" != "$WANT" ]; then
  B0=$(date +%s); npm run build > $O/build.log 2>&1; RC=$?; echo "build (npm run build) rc $RC at $(git rev-parse HEAD), $(( $(date +%s) - B0 )) s"; [ $RC -eq 0 ] || { echo stills-done; exit 7; }
  echo "$WANT" > ../torrents-built.txt
else echo "the build of this head stands (not built again)"; fi
echo "head $(git rev-parse HEAD) tree $(git rev-parse 'HEAD^{tree}') on $(git rev-parse --abbrev-ref HEAD); tracked files changed: $(git status --porcelain --untracked-files=no | wc -l)"
for K in "$@"; do
  case $K in plain) X="" ;; *) X=" --diagnostic $K" ;; esac
  N=$V.$K
  F0=$(free); if [ "$F0" -lt 600 ]; then echo "STOP under 600 MB free before $N: $F0"; break; fi
  LOG=$O/$N.log
  CMD="npm run still -- --scene world --view $V --tier rough$X --out out/work/torrents-stills/$L/$N.png"
  { echo "still $N, side $L, head $(git rev-parse HEAD)"; echo "build: npm run build (in the scratch tree, at that head)"; echo "command: $CMD"; echo "start: $(now)"; echo "free before: $F0 MB (df -m)"; } > $LOG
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
  if [ $RC -eq 0 ] && [ $CUT -eq 0 ] && [ -s out/work/torrents-stills/$L/$N.png ] && [ -s out/work/torrents-stills/$L/$N.json ]; then
    cp out/work/torrents-stills/$L/$N.png $O/$N.png; cp out/work/torrents-stills/$L/$N.json $O/$N.json; KEPT="kept $(wc -c < $O/$N.png) B, sha256 $(sha256sum $O/$N.png | cut -c1-16)"
  else KEPT="NOT KEPT (a failed or cut run)"; fi
  echo "still $N: start $ST, end $EN, $((T1-T0)) s, rc $RC, cut $CUT, least free $LEAST MB; $KEPT"
  [ $CUT -eq 1 ] && { echo "CUT for the disk: stop and mail"; break; }
  [ $RC -eq 0 ] || { echo "a failed still: stop"; break; }
done
echo "tracked files changed after: $(git status --porcelain --untracked-files=no | wc -l)"
echo "run end $(now), $(( $(date +%s) - RUN0 )) s; free after: $(free) MB"; echo stills-done
