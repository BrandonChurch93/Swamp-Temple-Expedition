#!/bin/bash
# tools_builder, n4478: the reading each second. run <name> <command...> writes WHO, HEAD, COMMAND, RC to n4478-raw/.
W=/home/user/workspace/Swamp-Temple-Expedition/out/work/water-wt; RAW=/home/user/workspace/Swamp-Temple-Expedition/out/work/play/n4478-raw
cd $W || exit 9; export TMPDIR=/dev/shm/s1-scratch/tmp
free_mb() { echo $(( $(stat -f -c '%a*%S' .) / 1048576 )); }
run() { local name=$1; shift; local log="$RAW/$name.txt" t0=$(date +%s)
  { echo "WHO: /root/tools_builder (tree out/work/water-wt, sparse; branch $(git branch --show-current))"; echo "HEAD: $(git rev-parse HEAD)"
    echo "TREE: $(git status --porcelain | wc -l) changed files"; echo "FREE MB AT START: $(free_mb)"
    echo "TIME: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "COMMAND: $*"; echo "---- output"; } > "$log"
  "$@" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' >> "$log"; local rc=${PIPESTATUS[0]}
  { echo "---- end of output"; echo "WALL SECONDS: $(( $(date +%s) - t0 ))"; echo "RC: $rc"; } >> "$log"
  echo "$name RC $rc seconds $(( $(date +%s) - t0 )) free $(free_mb)" >> "$RAW/status.txt"; }
"$@"
