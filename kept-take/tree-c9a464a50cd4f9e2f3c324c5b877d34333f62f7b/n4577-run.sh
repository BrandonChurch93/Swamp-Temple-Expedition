#!/bin/bash
# tools_builder, n4577: the world's line on trial g172's tree, in the main clone (a whole tree), merged without commit.
# run <name> <command...> writes WHO, HEAD, TREE, FREE, TIME, COMMAND, the output whole, WALL SECONDS, RC to n4577-raw/.
# Both disks are read each second from outside the step; under 600 MB (work) or 2,000 MB (memory) the step gets SIGTERM.
W=/home/user/workspace/Swamp-Temple-Expedition; RAW=$W/out/work/play/n4577-raw
cd $W || exit 9
free_mb() { echo $(( $(stat -f -c '%a*%S' .) / 1048576 )); }
mem_mb() { echo $(( $(stat -f -c '%a*%S' /dev/shm) / 1048576 )); }
run() { local name=$1; shift; local log="$RAW/$name.txt" t0=$(date +%s)
  { echo "WHO: /root/tools_builder (the main clone, a whole tree; branch $(git branch --show-current))"; echo "HEAD: $(git rev-parse HEAD)"
    echo "MAIN: e2691123fc01d785e133fb59a5d6c33198b864aa (HEAD, detached), with three heads merged on it without commit, in this order:"; echo "  agent/creatures-spider-rear-place aa13461db09a540450996f7c86b240c11c5fc6a2"; echo "  agent/hands-lidform 79203ac476fa92a9c09f93115b5720aeb6c98454"; echo "  agent/roomwater-thin-water 2b21255fb3f6b47d972aa267ac998dc9828c35b6"; echo "MERGE_HEAD: $(tr "\n" " " < .git/MERGE_HEAD)"; echo "TREE ID (git write-tree, after node tools/parts.mjs and git add parts/PARTS.json): $(git write-tree)"; echo "CHANGED AGAINST HEAD: $(git status --porcelain | wc -l) files, not staged: $(git status --porcelain | grep -vc "^[MADR]  ")"; echo "FREE MB AT START: work $(free_mb), memory $(mem_mb)"
    echo "TIME: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "COMMAND: $*"; echo "---- output"; } > "$log"
  ( "$@" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' >> "$log"; echo ${PIPESTATUS[0]} > "$RAW/$name.rc" ) & local job=$!
  while kill -0 $job 2>/dev/null; do
    local w=$(free_mb) m=$(mem_mb); echo "$(TZ=America/Boise date '+%H:%M:%S') $w $m" >> "$RAW/$name.free.txt"
    if [ $w -lt 600 ] || [ $m -lt 2000 ]; then echo "STOPPED BY THE WATCHER: work $w MB, memory $m MB" >> "$RAW/status.txt"; pkill -TERM -P $job; touch "$RAW/STOP"; fi
    sleep 1
  done
  local rc=$(cat "$RAW/$name.rc")
  local least=$(awk '{ if(a==""||$2<a)a=$2; if(b==""||$3<b)b=$3 } END{print "least work " a " MB, least memory " b " MB"}' "$RAW/$name.free.txt")
  { echo "---- end of output"; echo "WALL SECONDS: $(( $(date +%s) - t0 ))"; echo "FREE WHILE IT RAN, each second from outside: $least"; echo "RC: $rc"; } >> "$log"
  echo "$name RC $rc seconds $(( $(date +%s) - t0 )) free now $(free_mb)/$(mem_mb); $least" >> "$RAW/status.txt"; }
"$@"
