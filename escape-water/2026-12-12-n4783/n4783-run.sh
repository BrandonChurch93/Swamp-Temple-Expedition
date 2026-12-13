#!/bin/bash
# tools_builder, n4783: on one head in its own worktree: the type check, then every test file whose path holds
# "escape", "torrent" or "risen", one file at a time. Usage: n4783-run.sh <A|B> <folder> . Each step's log names WHO,
# HEAD, TREE, COMMAND, the output whole, WALL SECONDS, RC. Both disks are read each second from outside the step;
# under 700 MB (work) or 2,200 MB (memory) the step is ended and nothing more starts. No build, no draw, no sound test.
M=/home/user/workspace/Swamp-Temple-Expedition; RAW=$M/out/work/play/n4783-raw; L=$1; W=$M/out/work/n4783/$2
cd $W || exit 9
free_mb() { echo $(( $(stat -f -c '%a*%S' $M) / 1048576 )); }
mem_mb() { echo $(( $(stat -f -c '%a*%S' /dev/shm) / 1048576 )); }
N=0
run() { N=$((N+1)); local name=$(printf '%s-%02d' $L $N); local log="$RAW/$name.txt" t0=$(date +%s)
  { echo "WHO: /root/tools_builder, note n4783, head $L in its own worktree out/work/n4783/$(basename $W) (sparse, detached; public/ laid from the head)"
    echo "HEAD: $(git rev-parse HEAD)"; echo "TREE: $(git rev-parse 'HEAD^{tree}')"; echo "CHANGED AGAINST HEAD: $(git status --porcelain | wc -l) files"
    echo "FREE MB AT START: work $(free_mb), memory $(mem_mb)"; echo "TIME: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "COMMAND: $*"; echo "---- output"; } > "$log"
  if [ "$(free_mb)" -lt 700 ] || [ "$(mem_mb)" -lt 2200 ]; then echo "$name NOT STARTED: under the floors" | tee -a "$log" >> "$RAW/status-$L.txt"; touch "$RAW/STOP"; return; fi
  ( "$@" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' >> "$log"; echo ${PIPESTATUS[0]} > "$RAW/$name.rc" ) & local job=$!
  local lw=$(free_mb) lm=$(mem_mb)
  while kill -0 $job 2>/dev/null; do
    local w=$(free_mb) m=$(mem_mb); [ $w -lt $lw ] && lw=$w; [ $m -lt $lm ] && lm=$m
    if [ $w -lt 700 ] || [ $m -lt 2200 ]; then echo "$name STOPPED BY THE WATCHER: work $w MB, memory $m MB" >> "$RAW/status-$L.txt"; pkill -TERM -P $job; pkill -f 'vitest'; touch "$RAW/STOP"; fi
    sleep 1
  done
  local rc=$(cat "$RAW/$name.rc")
  { echo "---- end of output"; echo "WALL SECONDS: $(( $(date +%s) - t0 ))"; echo "FREE WHILE IT RAN, each second from outside: least work $lw MB, least memory $lm MB"; echo "CHANGED AGAINST HEAD AFTER: $(git status --porcelain | wc -l) files"; echo "RC: $rc"; } >> "$log"
  echo "$name RC $rc seconds $(( $(date +%s) - t0 )) least $lw/$lm :: $*" >> "$RAW/status-$L.txt"; }
[ "$(git status --porcelain | wc -l)" = 0 ] || { echo "NOT STARTED: the worktree is not clean" >> $RAW/status-$L.txt; exit 3; }
echo "HEAD $L $(git rev-parse HEAD) tree $(git rev-parse 'HEAD^{tree}') began $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $RAW/status-$L.txt
run npx tsc --noEmit -p .
for f in $(cat $RAW/files-$(git rev-parse --short=9 HEAD).txt); do [ -e $RAW/STOP ] && break; run npx vitest run $f; done
echo "DONE $L $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $RAW/status-$L.txt
