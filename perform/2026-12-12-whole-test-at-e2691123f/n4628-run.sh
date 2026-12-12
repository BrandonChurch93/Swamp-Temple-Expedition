#!/bin/bash
# tools_builder, n4628: src/perform/whole.test.ts alone at e2691123f (batch 193), by npx vitest run, once. Both disks are
# read each second from outside; under 700 MB (work) or 2,200 MB (memory) the run is ended. No file is changed.
WT=/home/user/workspace/Swamp-Temple-Expedition; RAW=$WT/out/work/play/n4628-raw; cd "$WT" || exit 9
free_mb() { echo $(( $(stat -f -c '%a*%S' .) / 1048576 )); }
mem_mb() { echo $(( $(stat -f -c '%a*%S' /dev/shm) / 1048576 )); }
log=$RAW/whole-test-at-e2691123f.txt; : > "$RAW/status.txt"
{ echo "WHO: /root/tools_builder (the main clone, a whole tree, detached), note n4628"; echo "HEAD: $(git rev-parse HEAD)"; echo "TREE: $(git rev-parse 'HEAD^{tree}')"; echo "CHANGED FILES: $(git status --porcelain | wc -l)"
  echo "FREE MB AT START: work $(free_mb), memory $(mem_mb)"; echo "TIME: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "COMMAND: npx vitest run src/perform/whole.test.ts"; echo "---- output"; } > "$log"
if [ "$(free_mb)" -lt 700 ] || [ "$(mem_mb)" -lt 2200 ]; then echo "NOT STARTED: under the floors" | tee -a "$log" >> "$RAW/status.txt"; echo DONE >> "$RAW/status.txt"; exit 4; fi
( while true; do w=$(free_mb); m=$(mem_mb); echo "$(date +%s) $w $m" >> "$RAW/free-all.txt"; if [ "$w" -lt 700 ] || [ "$m" -lt 2200 ]; then echo "WATCH: work $w MB, memory $m MB: the run is stopped" >> "$RAW/status.txt"; pkill -f vitest; fi; sleep 1; done ) &
SAMPLER=$!
t0=$(date +%s); npx vitest run src/perform/whole.test.ts >> "$log" 2>&1; rc=$?; t1=$(date +%s)
kill $SAMPLER
least=$(awk '{ if(w==""||$2<w)w=$2; if(m==""||$3<m)m=$3 } END{print "work " w " MB, memory " m " MB"}' "$RAW/free-all.txt")
{ echo "---- end of output"; echo "WALL SECONDS: $(( t1 - t0 ))"; echo "LEAST FREE WHILE IT RAN, each second from outside: $least"; echo "CHANGED FILES AFTER: $(git status --porcelain | wc -l)"; echo "RC: $rc"; } >> "$log"
echo "whole.test RC $rc seconds $(( t1 - t0 )) least $least; free now $(free_mb)/$(mem_mb)" >> "$RAW/status.txt"; echo DONE >> "$RAW/status.txt"
