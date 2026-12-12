#!/bin/bash
# tools_builder, n4533 (second part, after the line of n4550): the page files of the slow list on the first publish head, main 1b9ffa497, the way of n4144:
# one working build, then the files named in FILES, each once, one after the other, by npm test -- <file>. No switch and
# no variable of the tests is set here. Both disks are read each second from outside; under 600 MB free on the work disk
# or 2,000 MB on the memory disk the run is stopped. Usage: FILES="a b c" bash n4533-run.sh
WT=/home/user/workspace/Swamp-Temple-Expedition
RAW=$WT/out/work/play/n4533-raw/second
mkdir -p "$RAW"; cd "$WT" || exit 9
free_mb() { echo $(( $(stat -f -c '%a*%S' .) / 1048576 )); }
mem_mb() { echo $(( $(stat -f -c '%a*%S' /dev/shm) / 1048576 )); }
HEAD=$(git rev-parse HEAD); TREE=$(git rev-parse 'HEAD^{tree}'); CHANGED=$(git status --porcelain | wc -l)
( while true; do w=$(free_mb); m=$(mem_mb); echo "$(date +%s) $w $m" >> "$RAW/free-all.txt"; if [ "$w" -lt 600 ] || [ "$m" -lt 2000 ]; then echo "WATCH: work $w MB, memory $m MB: the run is stopped" >> "$RAW/status.txt"; touch "$RAW/STOP"; pkill -f vitest; pkill -f 'vite build'; fi; sleep 1; done ) &
SAMPLER=$!
: > "$RAW/status.txt"
run() { # name, proof line, command...
  local name=$1 proof=$2; shift 2
  local log="$RAW/$name.txt" t0=$(date +%s)
  { echo "WHO: /root/tools_builder (the main clone, a whole tree, detached)"; echo "HEAD: $HEAD"; echo "TREE: $TREE"; echo "CHANGED FILES: $CHANGED"
    echo "BUILD MODE: $BUILDLINE"; echo "PROOF SWITCH: $proof"
    echo "FREE MB AT START: work $(free_mb), memory $(mem_mb)"
    echo "TIME: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "COMMAND: $*"; echo "---- output"; } > "$log"
  "$@" >> "$log" 2>&1; local rc=$?
  local t1=$(date +%s)
  local least=$(awk -v a=$t0 -v b=$t1 '$1>=a && $1<=b { if(w==""||$2<w)w=$2; if(m==""||$3<m)m=$3 } END{print "work " w " MB, memory " m " MB"}' "$RAW/free-all.txt")
  { echo "---- end of output"; echo "WALL SECONDS: $(( t1 - t0 ))"; echo "LEAST FREE WHILE IT RAN, each second from outside: $least"; echo "RC: $rc"; } >> "$log"
  echo "$name RC $rc seconds $(( t1 - t0 )) least $least; free now $(free_mb)/$(mem_mb)" >> "$RAW/status.txt"
  return $rc
}
echo "FREE BEFORE BUILD: work $(free_mb), memory $(mem_mb)" >> "$RAW/status.txt"
BUILDLINE="this log is the build: npm run build -- --mode working"
run 0-build-working "not on: no address is opened by a build; none set by me" npm run build -- --mode working; BRC=$?
BUILDLINE="working (npm run build -- --mode working, once, RC $BRC)"
echo "FREE AFTER BUILD: work $(free_mb), memory $(mem_mb); dist: $(find dist -type f | wc -l) files, $(du -sm dist | cut -f1) MB" >> "$RAW/status.txt"
if [ "$BRC" -ne 0 ] || [ -e "$RAW/STOP" ]; then echo "STOPPED: build RC $BRC" >> "$RAW/status.txt"; kill $SAMPLER; echo DONE >> "$RAW/status.txt"; exit 1; fi
n=0
for f in $FILES; do
  n=$((n+1))
  [ -f "$f" ] || { echo "$n NOT RUN: no file $f" >> "$RAW/status.txt"; continue; }
  asks=$(grep -c -i -E 'catchup|CATCH_UP' "$f")
  if [ "$asks" -eq 0 ]; then proof="not on: the file's own text does not ask the address word catchup (0 lines); none set by me"; else proof="the file's own text asks the address word catchup ($asks lines); none set by me"; fi
  [ -e "$RAW/STOP" ] && { echo "$n NOT RUN: the watch stopped the run: $f" >> "$RAW/status.txt"; continue; }
  run "$n-$(echo "$f" | sed -e "s/\.test\..*//" -e "s,/,-,g")" "$proof" npm test -- "$f"
done
kill $SAMPLER
echo "FREE AT END: work $(free_mb), memory $(mem_mb)" >> "$RAW/status.txt"; echo DONE >> "$RAW/status.txt"
