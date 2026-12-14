#!/usr/bin/env bash
# Runner: named steps from a list file (name<TAB>command per line), in order, one at a time.
# It lives outside the project's clone and changes no file of the project. It stops at the first red step.
set -u
REPO=${REPO:-/home/user/workspace/runner/ste}
OUT=${1:?log folder}; LIST=${2:?absolute list file}; TITLE=${3:?title}
WORK_STOP_MB=2000   # the lead's fence
SHM_STOP_MB=2200    # the deputy's line, the stricter of the two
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

while IFS=$'\t' read -r sname scmd <&3; do
  [ -z "$sname" ] && continue
  # shellcheck disable=SC2086
  step "$sname" $scmd
done 3< "$LIST"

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
