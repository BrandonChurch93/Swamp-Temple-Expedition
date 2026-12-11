#!/bin/bash
# The hand-in of batch S1 (n4180, n4182, n4184, n4189) on the branch's head. One run at a time, nothing beside it.
# One variable is set: TMPDIR on the memory disk, so that the tests' scratch folders take no disk. A watch stops a
# run that takes free disk under the floor of 600 MB.
WT=/home/user/workspace/Swamp-Temple-Expedition/out/work/water-wt
PLAY=/home/user/workspace/Swamp-Temple-Expedition/out/work/play
RAW=$PLAY/s1-raw; S=/dev/shm/s1-scratch; R=$S/rehearsal-handin
mkdir -p "$RAW" $S/tmp; cd "$WT" || exit 9
export TMPDIR=$S/tmp
free_mb() { df -m "$WT" | tail -1 | awk '{print $4}'; }
HEAD=$(git rev-parse HEAD); TREE=$(git rev-parse 'HEAD^{tree}')
echo "$(free_mb)" > "$RAW/free-least.txt"; : > "$RAW/status.txt"; [ -n "$1" ] && cp "$RAW/status-first-run.txt" "$RAW/status.txt"
( while true; do f=$(free_mb); l=$(cat "$RAW/free-least.txt"); [ "$f" -lt "$l" ] && echo "$f" > "$RAW/free-least.txt"
    [ "$f" -lt 600 ] && { echo "WATCH: free $f MB, the run is stopped" >> "$RAW/status.txt"; pkill -f vitest; }; sleep 0.5; done ) &
SAMPLER=$!
run() { local name=$1; shift
  local log="$RAW/$name.txt" t0=$(date +%s)
  { echo "WHO: /root/tools_builder (tree out/work/water-wt, sparse; branch $(git branch --show-current))"; echo "HEAD: $HEAD"; echo "TREE: $TREE"
    echo "FREE MB AT START: $(free_mb)"; echo "SET: TMPDIR=$TMPDIR"
    echo "TIME: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "COMMAND: $*"; echo "---- output"; } > "$log"
  "$@" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' >> "$log"; local rc=${PIPESTATUS[0]}
  { echo "---- end of output"; echo "WALL SECONDS: $(( $(date +%s) - t0 ))"; echo "RC: $rc"; } >> "$log"
  echo "$name RC $rc seconds $(( $(date +%s) - t0 )) free $(free_mb)" >> "$RAW/status.txt"
}
if [ "$1" = quick ]; then
  run 9-quick-list-whole npm test -- $(grep -v '^#' tests/QUICK-SET.txt)
elif [ "$1" = two ]; then
  # The two files of the quick list that were red for a file my sparse tree left out (a height map of the causeway's
  # bed, in HEAD, outside my patterns): the file written from git's blob, unopened, and the two run again.
  run 10-the-two-with-the-map-laid npm test -- src/scenes/causeway/causeway.test.ts src/scenes/causeway/sample/bed.test.ts
elif [ "$1" = again ]; then
  # The two of the first run that did not end: the files of tests/sound (stopped from outside at 4 seconds, rc 143,
  # kept as 3a) and the look at what stands (my wrong path to the packs, rc 1, kept beside it).
  run 3b-tests-sound npm test -- $(ls tests/sound/*.test.mjs)
  run 5h-what-stands sh -c "cd $R && sha256sum private/packs/* out/audio/packs.json && wc -c private/packs/* out/audio/packs.json && wc -l out/audio/packs.json && awk '{ if (length(\$0) > m) m = length(\$0) } END { print \"longest line of the index: \" m }' out/audio/packs.json && git -C private status --porcelain | cut -c1-3 | sort | uniq -c && ls private/sfx/source | wc -l && ls private/sfx/ship | wc -l"
  run 9-quick-list-whole npm test -- $(grep -v '^#' tests/QUICK-SET.txt)
else
  run 1-tree-check env GIT_NO_LAZY_FETCH=1 python3 $PLAY/s1-tree-check.py d67d8569092bb61f3da1780f36d3dcb621ba5464
  run 2-new-and-changed npm test -- tests/sound/allow-list.test.mjs tests/sound/place.test.mjs tests/sound/no-network.test.mjs tests/sound/onmain.test.mjs tests/sound/pack.test.mjs tests/sound/code.test.mjs src/build/sound-packs.test.ts
  run 3-tests-sound npm test -- $(ls tests/sound/*.test.mjs)
  run 4-tsc npx tsc --noEmit -p .
  # The rehearsal: a fresh local copy of the read-only clone, on the memory disk; the index into scratch.
  mkdir -p $R/out/audio
  run 5a-rehearsal-copy git clone -q --no-hardlinks /dev/shm/sound-private $R/private
  run 5b-rehearsal-head git -C $R/private rev-parse HEAD
  run 5c-place-dry node $PLAY/s1-rehearse.mjs place $R/private $R/out/audio/packs.json
  run 5d-place-write node $PLAY/s1-rehearse.mjs place $R/private $R/out/audio/packs.json --write
  run 5e-place-again node $PLAY/s1-rehearse.mjs place $R/private $R/out/audio/packs.json --write
  run 5f-pack-dry node $PLAY/s1-rehearse.mjs pack $R/private $R/out/audio/packs.json
  run 5g-pack-write node $PLAY/s1-rehearse.mjs pack $R/private $R/out/audio/packs.json --write
  run 5h-what-stands sh -c "cd $R && sha256sum private/sfx/packs/* out/audio/packs.json && wc -c private/sfx/packs/* out/audio/packs.json && wc -l out/audio/packs.json && awk '{ if (length(\$0) > m) m = length(\$0) } END { print \"longest line of the index: \" m }' out/audio/packs.json && git -C private status --porcelain | cut -c1-3 | sort | uniq -c && ls private/sfx/source | wc -l && ls private/sfx/ship | wc -l"
  run 5i-clone-untouched sh -c "git -C /dev/shm/sound-private rev-parse HEAD && git -C /dev/shm/sound-private status --porcelain | wc -l && git -C /dev/shm/sound-private remote get-url --push origin"
  run 6-work-tree-clean sh -c "git status --porcelain | wc -l; ls audio; ls public/audio 2>&1 | head -3; ls audio/private 2>&1 | head -3"
fi
kill $SAMPLER
echo "FREE LEAST: $(cat "$RAW/free-least.txt")" >> "$RAW/status.txt"; echo "FREE AT END: $(free_mb)" >> "$RAW/status.txt"; echo DONE >> "$RAW/status.txt"
