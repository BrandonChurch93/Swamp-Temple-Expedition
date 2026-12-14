#!/usr/bin/env bash
# Runner: test files, each ALONE, in the form the project's reports give for one file: npm test -- --maxWorkers=1 <file>.
# It lives outside the project's clone and changes no file of the project. It stops at the first red file.
set -u
REPO=${REPO:-/home/user/workspace/runner/ste}
OUT=${1:?log folder}; LIST=${2:?list of files}; TITLE=${3:-files alone}
WORK_STOP_MB=2000; SHM_STOP_MB=2200
mkdir -p "$OUT"; cp "$LIST" "$OUT/list.txt"
cd "$REPO" || exit 9
unset SOUND_CREDENTIAL
now() { TZ=America/Boise date '+%Y-%m-%d %-I:%M:%S %p MT'; }
freew() { df -BM --output=avail / | tail -1 | tr -dc '0-9'; }
frees() { df -BM --output=avail /dev/shm | tail -1 | tr -dc '0-9'; }
memav() { awk '/MemAvailable/{printf "%d", $2/1024}' /proc/meminfo; }
S="$OUT/summary.txt"; T="$OUT/table.tsv"
{
  echo "$TITLE"
  echo "head: $(git rev-parse HEAD)"; echo "tree: $(git rev-parse 'HEAD^{tree}')"
  echo "tree changed files at start: $(git status --porcelain | wc -l)"
  echo "SOUND_CREDENTIAL set: $(env | cut -d= -f1 | grep -c '^SOUND_CREDENTIAL$')"
  echo "stop lines: work disk under ${WORK_STOP_MB} MB, memory disk under ${SHM_STOP_MB} MB"
  echo "start: $(now); free: work $(freew) MB, memory disk $(frees) MB"
} > "$S"
echo -e "n\tfile\trc\tseconds\tvitest_tests_line\twork_free_before\tshm_free_before\tstart\tend\tout_work_tests_stood_before\tnote" > "$T"
echo -e "clock\tfile\twork_free_mb\tshm_free_mb\tmem_available_mb\tchrome_processes" > "$OUT/monitor.tsv"
echo none > "$OUT/.step"
(
  while [ ! -f "$OUT/.done" ]; do
    w=$(freew); s=$(frees)
    echo -e "$(now)\t$(cat "$OUT/.step")\t$w\t$s\t$(memav)\t$(pgrep -c -f 'chrome' || true)" >> "$OUT/monitor.tsv"
    if [ "$w" -lt "$WORK_STOP_MB" ] || [ "$s" -lt "$SHM_STOP_MB" ]; then
      echo "STOP LINE CROSSED at $(now): work $w MB, memory disk $s MB, in $(cat "$OUT/.step")" > "$OUT/STOPPED"
      [ -f "$OUT/.pgid" ] && kill -TERM -- "-$(cat "$OUT/.pgid")" 2>/dev/null
    fi
    sleep 10
  done
) &
MON=$!
n=0; RED=0; FOLDER_RED=0; ANYRED=0
while read -r f; do
  [ -z "$f" ] && continue
  n=$((n+1))
  if [ "$RED" -ne 0 ]; then echo -e "$n\t$f\tNOT RUN\t\t\t\t\t\t" >> "$T"; continue; fi
  w=$(freew); s=$(frees)
  if [ "$w" -lt "$WORK_STOP_MB" ] || [ "$s" -lt "$SHM_STOP_MB" ]; then echo -e "$n\t$f\tNOT RUN: under a stop line (work $w, memory disk $s)\t\t\t\t\t\t" >> "$T"; RED=1; continue; fi
  if [ ! -f "$f" ]; then echo -e "$n\t$f\tNOT RUN: no such file on this tree\t\t\t\t\t\t" >> "$T"; RED=1; continue; fi
  echo "$f" > "$OUT/.step"
  log="$OUT/$(printf '%02d' $n)-$(echo "$f" | tr '/' '_').log"
  st=$(now); t0=$(date +%s); stood=$([ -d out/work/tests ] && echo yes || echo no)
  { echo "# file $n: $f"; echo "# head $(git rev-parse HEAD) tree $(git rev-parse 'HEAD^{tree}')"; echo "# command: npm test -- --maxWorkers=1 $f"; echo "# start: $st; free: work $w MB, memory disk $s MB; out/work/tests stood before: $stood"; } > "$log"
  setsid npm test -- --maxWorkers=1 "$f" >> "$log" 2>&1 &
  pid=$!; echo "$pid" > "$OUT/.pgid"; wait "$pid"; rc=$?; rm -f "$OUT/.pgid"
  en=$(now); echo "# rc: $rc; end: $en" >> "$log"
  line=$(sed 's/\x1b\[[0-9;]*m//g' "$log" | grep -E '^\s+Tests ' | tail -1 | sed 's/^\s*//')
  note=""
  if [ "$rc" -ne 0 ]; then
    plain=$(sed 's/\x1b\[[0-9;]*m//g' "$log")
    # Red only because out/work/tests is missing (the deputy's note n4768, point 2): reported and gone past. Any other red stops.
    if [ "$stood" = no ] && echo "$plain" | grep -q "ENOENT: no such file or directory" && echo "$plain" | grep -q "out/work/tests" && ! echo "$plain" | grep -Eq '^\s+Tests .*failed'; then
      note="RED, the folder out/work/tests missing: gone past"; FOLDER_RED=$((FOLDER_RED+1))
    else
      if [ "${EACH:-0}" = 1 ]; then note="RED; the next file still runs (EACH=1)"; ANYRED=1; else note="RED: stopped here"; RED=1; fi
    fi
  fi
  echo -e "$n\t$f\t$rc\t$(( $(date +%s) - t0 ))\t$line\t$w\t$s\t$st\t$en\t$stood\t$note" >> "$T"
  [ -f "$OUT/STOPPED" ] && RED=1
done < "$OUT/list.txt"
[ "$ANYRED" = 1 ] && RED=1
touch "$OUT/.done"; wait "$MON" 2>/dev/null
{
  echo "end: $(now)"
  echo "least free in the run (the monitor, every 10 s): work $(awk -F'\t' 'NR>1{print $3}' "$OUT/monitor.tsv" | sort -n | head -1) MB, memory disk $(awk -F'\t' 'NR>1{print $4}' "$OUT/monitor.tsv" | sort -n | head -1) MB, memory available $(awk -F'\t' 'NR>1{print $5}' "$OUT/monitor.tsv" | sort -n | head -1) MB"
  echo "tree changed files at end: $(git status --porcelain | wc -l)"
  [ -f "$OUT/STOPPED" ] && cat "$OUT/STOPPED"
  echo "red or stopped: $RED; red by the missing folder alone and gone past: $FOLDER_RED"
} >> "$S"
rm -f "$OUT/.done" "$OUT/.step"; echo finished > "$OUT/FINISHED"
