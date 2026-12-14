#!/usr/bin/env bash
# Runner's job 1: the whole round of the deputy's note n4733, seven steps, in order, one at a time.
# It lives outside the project's clone and changes no file of the project. It stops at the first red step.
set -u
REPO=${REPO:-/home/user/workspace/runner/ste}
TITLE=${2:-the whole round (n4733)}
BUILD_FIRST=${BUILD_FIRST:-0}
OUT=${1:?log folder}
WORK_STOP_MB=2000   # the lead's fence
SHM_STOP_MB=2400    # the deputy's line (n4832, n4922), the stricter of the two
mkdir -p "$OUT"
cd "$REPO" || exit 9
unset SOUND_CREDENTIAL

now() { TZ=America/Boise date '+%Y-%m-%d %-I:%M:%S %p MT'; }
freew() { df -BM --output=avail / | tail -1 | tr -dc '0-9'; }
frees() { df -BM --output=avail /dev/shm | tail -1 | tr -dc '0-9'; }
memav() { awk '/MemAvailable/{printf "%d", $2/1024}' /proc/meminfo; }
S="$OUT/summary.txt"

{
  echo "$TITLE"
  echo "head: $(git rev-parse HEAD)"
  echo "tree: $(git rev-parse 'HEAD^{tree}')"
  echo "tree changed files at start: $(git status --porcelain | wc -l)"
  echo "node $(node -v), npm $(npm -v), $(nproc) processors"
  echo "SOUND_CREDENTIAL set: $(env | cut -d= -f1 | grep -c '^SOUND_CREDENTIAL$')"
  echo "stop lines: work disk under ${WORK_STOP_MB} MB, memory disk under ${SHM_STOP_MB} MB"
  echo "out/work/tests stands at start: $([ -d out/work/tests ] && echo yes || echo no); dist/ stands at start: $([ -d dist ] && echo yes || echo no)"
  echo "start: $(now)"
} > "$S"

# The monitor: every 10 s, free MB of both disks and the memory available. Under a stop line it ends the step.
: > "$OUT/monitor.tsv"
echo -e "clock\tstep\twork_free_mb\tshm_free_mb\tmem_available_mb" >> "$OUT/monitor.tsv"
echo none > "$OUT/.step"
(
  while [ ! -f "$OUT/.done" ]; do
    w=$(freew); s=$(frees); m=$(memav)
    echo -e "$(now)\t$(cat "$OUT/.step")\t$w\t$s\t$m" >> "$OUT/monitor.tsv"
    if [ "$w" -lt "$WORK_STOP_MB" ] || [ "$s" -lt "$SHM_STOP_MB" ]; then
      echo "STOP LINE CROSSED at $(now): work $w MB, memory disk $s MB, in step $(cat "$OUT/.step")" > "$OUT/STOPPED"
      [ -f "$OUT/.pgid" ] && kill -TERM -- "-$(cat "$OUT/.pgid")" 2>/dev/null
    fi
    sleep 10
  done
) &
MON=$!

RED=0
step() { # step <name> <command...>
  local name=$1; shift
  [ "$RED" -ne 0 ] && { echo "step $name: NOT RUN (an earlier step was red or stopped)" >> "$S"; return; }
  local w=$(freew) s=$(frees)
  if [ "$w" -lt "$WORK_STOP_MB" ] || [ "$s" -lt "$SHM_STOP_MB" ]; then
    echo "step $name: NOT RUN, under a stop line before it: work $w MB, memory disk $s MB" >> "$S"; RED=1; return
  fi
  echo "$name" > "$OUT/.step"
  local t0=$(date +%s)
  {
    echo "step $name"
    echo "  command: $*"
    echo "  start: $(now); free before: work $w MB, memory disk $s MB, memory available $(memav) MB"
  } >> "$S"
  { echo "# step $name"; echo "# head $(git rev-parse HEAD) tree $(git rev-parse 'HEAD^{tree}')"; echo "# command: $*"; echo "# start: $(now)"; } > "$OUT/step-$name.log"
  setsid "$@" >> "$OUT/step-$name.log" 2>&1 &
  local pid=$!
  echo "$pid" > "$OUT/.pgid"
  wait "$pid"; local rc=$?
  rm -f "$OUT/.pgid"
  echo "# rc: $rc; end: $(now)" >> "$OUT/step-$name.log"
  {
    echo "  rc: $rc"
    echo "  end: $(now); seconds: $(( $(date +%s) - t0 )); free after: work $(freew) MB, memory disk $(frees) MB"
  } >> "$S"
  if [ "$rc" -ne 0 ] || [ -f "$OUT/STOPPED" ]; then RED=1; fi
}

# The lists.
SLOW_ALONE="src/perform/whole.test.ts tests/creatures/whole-take.test.ts tests/core/whole-take-draws.test.ts src/perform/person.test.ts tests/creatures/alligator-gives-way.test.ts src/hands/arm.test.ts src/hands/messages.test.ts src/hands/far-words.test.ts src/hands/order.test.ts tests/scenes/hands-on.test.ts tests/creatures/spider.test.ts tests/creatures/spider-late.test.ts tests/creatures/spider-mercy-person.test.ts tests/creatures/world.test.ts src/scenes/heart/held.test.ts"
printf '%s\n' $SLOW_ALONE > "$OUT/list-step4-slow-alone.txt"
grep -v '^#' tests/QUICK-SET.txt | awk 'NF{print $1}' > "$OUT/list-quick-named.txt"
: > "$OUT/list-quick-missing.txt"; : > "$OUT/list-quick-exists.txt"
while read -r f; do if [ -f "$f" ]; then echo "$f" >> "$OUT/list-quick-exists.txt"; else echo "$f" >> "$OUT/list-quick-missing.txt"; fi; done < "$OUT/list-quick-named.txt"
grep -vxFf "$OUT/list-step4-slow-alone.txt" "$OUT/list-quick-exists.txt" > "$OUT/.quick-less-4.txt"
grep -vi 'sound' "$OUT/.quick-less-4.txt" > "$OUT/list-step5-quick.txt"
grep -i 'sound' "$OUT/.quick-less-4.txt" > "$OUT/list-step6-sound.txt"
rm -f "$OUT/.quick-less-4.txt"
{
  echo "lists: QUICK-SET.txt names $(wc -l < "$OUT/list-quick-named.txt") files; $(wc -l < "$OUT/list-quick-exists.txt") exist, $(wc -l < "$OUT/list-quick-missing.txt") do not;"
  echo "       step 4: $(wc -l < "$OUT/list-step4-slow-alone.txt") files; step 5: $(wc -l < "$OUT/list-step5-quick.txt") files; step 6: $(wc -l < "$OUT/list-step6-sound.txt") files"
} >> "$S"

if [ "$BUILD_FIRST" = 1 ]; then
  step 0-build npm run build
  if [ "$RED" -eq 0 ]; then
    du -sb dist > "$OUT/step-0-du-sb-dist.txt" 2>&1
    echo "  du -sb dist: $(cat "$OUT/step-0-du-sb-dist.txt")" >> "$S"
    echo "  the largest files of dist, bytes:" >> "$S"; find dist -type f -printf '%s %p\n' | sort -rn | head -5 | sed 's/^/    /' >> "$S"
    echo "  files in dist: $(find dist -type f | wc -l)" >> "$S"
  fi
fi
step 1-tsc npx tsc --noEmit
step 2-parts node tools/parts.mjs --check
step 3-pictures npm run pictures --silent
step 4-slow-alone npx vitest run $(cat "$OUT/list-step4-slow-alone.txt") --maxWorkers=2 --reporter=default
step 5-quick npx vitest run $(cat "$OUT/list-step5-quick.txt") --maxWorkers=2 --reporter=default
RED5=0
# n4879: where GO_ON_AFTER_5=1 and step 5 itself ran and was red (no stop line crossed), steps 6 and 7 still run; the run stays red.
if [ "${GO_ON_AFTER_5:-0}" = 1 ] && [ "$RED" -ne 0 ] && [ ! -f "$OUT/STOPPED" ] && grep -q '^# rc: ' "$OUT/step-5-quick.log" 2>/dev/null; then
  RED5=1; RED=0; echo "step 5-quick was red; by the order (GO_ON_AFTER_5=1) steps 6 and 7 still run" >> "$S"
fi
step 6-sound env -u SOUND_CREDENTIAL unshare -rn npx vitest run $(cat "$OUT/list-step6-sound.txt") --maxWorkers=2 --reporter=default
step 7a-person npx vitest run src/walk/person.test.ts --reporter=verbose
step 7b-person-coarse npx vitest run src/walk/person-coarse.test.ts --reporter=verbose

[ "$RED5" = 1 ] && RED=1
touch "$OUT/.done"; wait "$MON" 2>/dev/null
{
  echo "end: $(now)"
  echo "least free in the run (the monitor, every 10 s): work $(awk -F'\t' 'NR>1{print $3}' "$OUT/monitor.tsv" | sort -n | head -1) MB, memory disk $(awk -F'\t' 'NR>1{print $4}' "$OUT/monitor.tsv" | sort -n | head -1) MB, memory available $(awk -F'\t' 'NR>1{print $5}' "$OUT/monitor.tsv" | sort -n | head -1) MB"
  echo "tree changed files at end: $(git status --porcelain | wc -l)"
  [ -f "$OUT/STOPPED" ] && cat "$OUT/STOPPED"
  echo "red or stopped: $RED"
} >> "$S"
rm -f "$OUT/.done" "$OUT/.step"
echo finished > "$OUT/FINISHED"
