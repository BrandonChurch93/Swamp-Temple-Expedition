#!/bin/bash
# The packer's hand-in (n4120) on the branch's head: the new file alone, the files of tests/sound, then the quick list whole.
# No switch and no variable is set here. A watch stops a run that takes free disk under 400 MB.
WT=/home/user/workspace/Swamp-Temple-Expedition/out/work/water-wt
RAW=/home/user/workspace/Swamp-Temple-Expedition/out/work/play/packer-raw
mkdir -p "$RAW"; cd "$WT" || exit 9
free_mb() { df -m "$WT" | tail -1 | awk '{print $4}'; }
HEAD=$(git rev-parse HEAD); TREE=$(git rev-parse 'HEAD^{tree}')
echo "$(free_mb)" > "$RAW/free-least.txt"; : > "$RAW/status.txt"
( while true; do f=$(free_mb); l=$(cat "$RAW/free-least.txt"); [ "$f" -lt "$l" ] && echo "$f" > "$RAW/free-least.txt"
    [ "$f" -lt 400 ] && { echo "WATCH: free $f MB, the run is stopped" >> "$RAW/status.txt"; pkill -f vitest; }; sleep 0.5; done ) &
SAMPLER=$!
run() { local name=$1; shift
  local log="$RAW/$name.txt" t0=$(date +%s)
  { echo "WHO: /root/tools_builder (tree out/work/water-wt, sparse; branch $(git branch --show-current))"; echo "HEAD: $HEAD"; echo "TREE: $TREE"
    echo "FREE MB AT START: $(free_mb)"
    echo "TIME: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "COMMAND: $*"; echo "---- output"; } > "$log"
  "$@" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' >> "$log"; local rc=${PIPESTATUS[0]}
  { echo "---- end of output"; echo "WALL SECONDS: $(( $(date +%s) - t0 ))"; echo "RC: $rc"; } >> "$log"
  echo "$name RC $rc seconds $(( $(date +%s) - t0 )) free $(free_mb)" >> "$RAW/status.txt"
}
run 1-pack-alone npm test -- tests/sound/pack.test.mjs
run 2-tests-sound npm test -- $(ls tests/sound/*.test.mjs)
run 3-quick-list-whole npm test -- $(grep -v '^#' tests/QUICK-SET.txt)
kill $SAMPLER
echo "FREE LEAST: $(cat "$RAW/free-least.txt")" >> "$RAW/status.txt"; echo "FREE AT END: $(free_mb)" >> "$RAW/status.txt"; echo DONE >> "$RAW/status.txt"
