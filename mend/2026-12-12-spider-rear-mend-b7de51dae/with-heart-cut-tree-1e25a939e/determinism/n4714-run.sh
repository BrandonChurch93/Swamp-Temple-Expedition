#!/bin/bash
# tools_builder, n4714 point 1: step 5 of the world's line (determinism) on the joined tree 1e25a939e (the mend b7de51dae
# with agent/walk-heart-cut c82a2f2f2 merged without commit), in the main clone (a whole tree).
# run <name> <command...> writes WHO, HEAD, MERGE_HEAD, TREE ID, FREE, TIME, COMMAND, the output whole, WALL SECONDS, RC to
# n4714-raw/. Both disks are read each second from outside the step; under 700 MB (work) or 2,200 MB (memory) the step
# is ended. Sound's tests: none. One step at a time.
W=/home/user/workspace/Swamp-Temple-Expedition; RAW=$W/out/work/play/n4714-raw
cd $W || exit 9
free_mb() { echo $(( $(stat -f -c '%a*%S' .) / 1048576 )); }
mem_mb() { echo $(( $(stat -f -c '%a*%S' /dev/shm) / 1048576 )); }
run() { local name=$1; shift; local log="$RAW/$name.txt" t0=$(date +%s)
  { echo "WHO: /root/tools_builder (the main clone, a whole tree; branch $(git branch --show-current)), note n4714"; echo "HEAD: $(git rev-parse HEAD)"
    echo "JOINED: the mend agent/creatures-spider-rear-mend b7de51daef72358b6b54e184644e9bf720306aaf (HEAD), with one head merged on it without commit:"
    echo "  agent/walk-heart-cut c82a2f2f2a27670fe9b0c5b6906153f4f1ac745a"; echo "MERGE_HEAD: $(tr "\n" " " < .git/MERGE_HEAD)"
    echo "TREE ID (git write-tree, after node tools/parts.mjs and git add parts/PARTS.json): $(git write-tree)"
    echo "CHANGED AGAINST HEAD: $(git status --porcelain | wc -l) files, not staged: $(git diff --name-only | wc -l)"; echo "FREE MB AT START: work $(free_mb), memory $(mem_mb)"
    echo "TIME: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "COMMAND: $*"; echo "---- output"; } > "$log"
  if [ "$(free_mb)" -lt 700 ] || [ "$(mem_mb)" -lt 2200 ]; then echo "NOT STARTED: under the floors" | tee -a "$log" >> "$RAW/status.txt"; echo 99 > "$RAW/$name.rc"; touch "$RAW/STOP"; return; fi
  ( "$@" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' >> "$log"; echo ${PIPESTATUS[0]} > "$RAW/$name.rc" ) & local job=$!
  while kill -0 $job 2>/dev/null; do
    local w=$(free_mb) m=$(mem_mb); echo "$(TZ=America/Boise date '+%H:%M:%S') $w $m" >> "$RAW/$name.free.txt"
    if [ $w -lt 700 ] || [ $m -lt 2200 ]; then echo "STOPPED BY THE WATCHER: work $w MB, memory $m MB" >> "$RAW/status.txt"; pkill -TERM -P $job; pkill -f determinism.mjs; pkill -f 'vite.js build'; touch "$RAW/STOP"; fi
    sleep 1
  done
  local rc=$(cat "$RAW/$name.rc")
  local least=$(awk '{ if(a==""||$2<a)a=$2; if(b==""||$3<b)b=$3 } END{print "least work " a " MB, least memory " b " MB"}' "$RAW/$name.free.txt")
  { echo "---- end of output"; echo "WALL SECONDS: $(( $(date +%s) - t0 ))"; echo "FREE WHILE IT RAN, each second from outside: $least"; echo "CHANGED AGAINST HEAD AFTER: $(git status --porcelain | wc -l) files"; echo "RC: $rc"; } >> "$log"
  echo "$name RC $rc seconds $(( $(date +%s) - t0 )) free now $(free_mb)/$(mem_mb); $least" >> "$RAW/status.txt"; }
"$@"
