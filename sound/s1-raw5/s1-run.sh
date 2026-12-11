#!/bin/bash
# The hand-in of batch S1 (n4180, n4182, n4184, n4189, n4191) on the branch's head. One run at a time, nothing
# beside it. Every test and every line of the rehearsal runs with no network at all: `env -u SOUND_CREDENTIAL
# unshare -rn` in front of the command (n4191). One variable is set: TMPDIR on the memory disk, so that the tests'
# scratch folders take no disk. A watch stops a run of mine that takes free disk under the floor of 600 MB.
WT=/home/user/workspace/Swamp-Temple-Expedition/out/work/water-wt
PLAY=/home/user/workspace/Swamp-Temple-Expedition/out/work/play
RAW=$PLAY/${RAWDIR:-s1-raw3}; S=/dev/shm/s1-scratch; R=$S/rehearsal-handin3
mkdir -p "$RAW" $S/tmp; cd "$WT" || exit 9
export TMPDIR=$S/tmp
free_mb() { df -m "$WT" | tail -1 | awk '{print $4}'; }
PG=$(ps -o pgid= $$ | tr -d ' '); HEAD=$(git rev-parse HEAD); TREE=$(git rev-parse 'HEAD^{tree}')
echo "$(free_mb)" > "$RAW/free-least.txt"; : > "$RAW/status.txt"
( while true; do f=$(free_mb); l=$(cat "$RAW/free-least.txt"); [ "$f" -lt "$l" ] && echo "$f" > "$RAW/free-least.txt"
    [ "$f" -lt 600 ] && { echo "WATCH: free $f MB, the run is stopped" >> "$RAW/status.txt"; pkill -g "$PG" -f vitest; }; sleep 0.5; done ) &
SAMPLER=$!
run() { local name=$1; shift
  local log="$RAW/$name.txt" t0=$(date +%s)
  { echo "WHO: /root/tools_builder (tree out/work/water-wt, sparse; branch $(git branch --show-current))"; echo "HEAD: $HEAD"; echo "TREE: $TREE"
    echo "FREE MB AT START: $(free_mb)"; echo "SET: TMPDIR=$TMPDIR"; echo "SOUND_CREDENTIAL IN THIS SHELL: ${SOUND_CREDENTIAL+SET}${SOUND_CREDENTIAL-unset}"
    echo "TIME: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "COMMAND: $*"; echo "---- output"; } > "$log"
  "$@" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' >> "$log"; local rc=${PIPESTATUS[0]}
  { echo "---- end of output"; echo "WALL SECONDS: $(( $(date +%s) - t0 ))"; echo "RC: $rc"; } >> "$log"
  echo "$name RC $rc seconds $(( $(date +%s) - t0 )) free $(free_mb)" >> "$RAW/status.txt"
}
NN="env -u SOUND_CREDENTIAL unshare -rn"
if [ "$1" = quick ]; then
  run 9-quick-list-whole $NN npm test -- $(grep -v '^#' tests/QUICK-SET.txt)
  run 9b-the-two-loopback-files env -u SOUND_CREDENTIAL npm test -- tests/core/capture-lib.test.mjs tests/tools/page-door.test.mjs
  run 9c-sound-tests-once-more $NN npm test -- $(grep -v '^#' tests/QUICK-SET.txt | grep sound)
elif [ "$1" = n4208 ]; then
  # The mend of the time of S1's own tests (n4208): the tree check against main, the 19 sound files, tsc, then the
  # quick list whole and its two loopback files the ordinary way. No build: no file a build reads is touched.
  run 1-tree-check $NN env GIT_NO_LAZY_FETCH=1 python3 $PLAY/s1-tree-check.py $BASE
  run 3-tests-sound $NN npm test -- $(grep -v '^#' tests/QUICK-SET.txt | grep sound)
  run 4-tsc $NN npx tsc --noEmit -p .
  run 9-quick-list-whole $NN npm test -- $(grep -v '^#' tests/QUICK-SET.txt)
  run 9b-the-two-loopback-files env -u SOUND_CREDENTIAL npm test -- tests/core/capture-lib.test.mjs tests/tools/page-door.test.mjs
elif [ "$1" = merged ]; then
  # The merged head (main merged into the branch, n4205): the tree check against main, the sound tests, tsc, then
  # the recipe of the gate once, the ordinary way, for the line a build says of sound with no pack.
  run 1-tree-check $NN env GIT_NO_LAZY_FETCH=1 python3 $PLAY/s1-tree-check.py $BASE
  run 3-tests-sound $NN npm test -- $(grep -v '^#' tests/QUICK-SET.txt | grep sound)
  run 4-tsc $NN npx tsc --noEmit -p .
  kill $SAMPLER  # the build's own floor is 350 (n4204); its watch keeps the least as well
  ( while true; do f=$(free_mb); l=$(cat "$RAW/free-least.txt"); [ "$f" -lt "$l" ] && echo "$f" > "$RAW/free-least.txt"; [ "$f" -lt 350 ] && { echo "WATCH: free under 350 in the build: the build is stopped" >> "$RAW/status.txt"; pkill -g "$PG" -f vite; }; sleep 0.2; done ) &
  BW=$!
  run 8-build-working npm run build -- --mode working
  kill $BW
  run 8b-the-build-of-sound sh -c "grep -a -n -i 'sound' $RAW/8-build-working.txt | grep -v COMMAND; echo \"files in dist: \$(find dist -type f | wc -l)\"; echo \"dist/audio: \$(ls -d dist/audio 2>/dev/null || echo none)\"; echo \"public/audio: \$(ls -d public/audio 2>/dev/null || echo none)\"; echo \"with an ending of sound in dist: \$(find dist -type f | grep -i -c -E '\\.(wav|wave|flac|mp3|mp2|ogg|oga|opus|m4a|m4b|aac|aif|aiff|aifc|wma|caf|au|snd|mid|midi|weba|mka|amr|ac3|wv|ape|dsf|pcm)\$')\"; echo \"named pack-NN or packs.json in dist: \$(find dist -type f | grep -c -E '(^|/)(pack-[0-9]+\\.[a-z0-9]+|packs\\.json)\$')\"; echo \"git status lines: \$(git status --porcelain | wc -l)\""
else
  run 0-no-network-state $NN sh -c 'echo "SOUND_CREDENTIAL: ${SOUND_CREDENTIAL+SET}${SOUND_CREDENTIAL-unset}"; echo "interfaces (/proc/net/dev):"; tail -n +3 /proc/net/dev | cut -c1-8; echo "interfaces that are up: $(grep -l up /sys/class/net/*/operstate 2>/dev/null | wc -l)"; getent hosts github.com; echo "getent hosts github.com: rc $?"; getent hosts api.elevenlabs.io; echo "getent hosts api.elevenlabs.io: rc $?"; git ls-remote origin refs/heads/main 2>&1 | head -2; echo "git ls-remote origin: rc $?"'
  run 1-tree-check $NN env GIT_NO_LAZY_FETCH=1 python3 $PLAY/s1-tree-check.py d67d8569092bb61f3da1780f36d3dcb621ba5464
  run 2-new-and-changed $NN npm test -- tests/sound/allow-list.test.mjs tests/sound/place.test.mjs tests/sound/no-network.test.mjs tests/sound/onmain.test.mjs tests/sound/pack.test.mjs tests/sound/code.test.mjs src/build/sound-packs.test.ts tests/sound/ruled.test.mjs tests/sound/weigh.test.mjs tests/sound/tracked.test.mjs
  run 3-tests-sound $NN npm test -- $(ls tests/sound/*.test.mjs)
  run 4-tsc $NN npx tsc --noEmit -p .
  # The rehearsal: a fresh local copy of the read-only clone, on the memory disk; the index into scratch.
  mkdir -p $R/out/audio
  run 5a-rehearsal-copy $NN git clone -q --no-hardlinks /dev/shm/sound-private $R/private
  run 5b-rehearsal-head $NN git -C $R/private rev-parse HEAD
  run 5b2-weigh-before-the-placing $NN node $PLAY/s1-rehearse.mjs pack $R/private $R/out/audio/packs.json --weigh
  run 5b3-nothing-kept sh -c "cd $R && ls private/packs 2>&1 | head -3; ls out/audio; git -C private status --porcelain | wc -l"
  run 5c-place-dry $NN node $PLAY/s1-rehearse.mjs place $R/private $R/out/audio/packs.json
  run 5d-place-write $NN node $PLAY/s1-rehearse.mjs place $R/private $R/out/audio/packs.json --write
  run 5e-place-again $NN node $PLAY/s1-rehearse.mjs place $R/private $R/out/audio/packs.json --write
  run 5f-pack-dry $NN node $PLAY/s1-rehearse.mjs pack $R/private $R/out/audio/packs.json
  run 5f2-weigh-after-the-placing $NN node $PLAY/s1-rehearse.mjs pack $R/private $R/out/audio/packs.json --weigh
  run 5f3-weigh-with-write-stops $NN node $PLAY/s1-rehearse.mjs pack $R/private $R/out/audio/packs.json --weigh --write
  run 5f4-nothing-kept sh -c "cd $R && ls private/packs 2>&1 | head -3; ls out/audio"
  run 5g-pack-write $NN node $PLAY/s1-rehearse.mjs pack $R/private $R/out/audio/packs.json --write
  run 5h-what-stands sh -c "cd $R && sha256sum private/packs/* out/audio/packs.json private/sfx/ship/PLACED.json && wc -c private/packs/* out/audio/packs.json && wc -l out/audio/packs.json && awk '{ if (length(\$0) > m) m = length(\$0) } END { print \"longest line of the index: \" m }' out/audio/packs.json && git -C private status --porcelain | cut -c1-3 | sort | uniq -c && ls private/sfx/source | wc -l && ls private/sfx/ship | wc -l"
  run 5i-clone-untouched sh -c "git -C /dev/shm/sound-private rev-parse HEAD && git -C /dev/shm/sound-private status --porcelain | wc -l && git -C /dev/shm/sound-private remote get-url --push origin"
  run 6-work-tree-clean sh -c "git status --porcelain | wc -l; ls audio; ls public/audio 2>&1 | head -3; ls audio/private 2>&1 | head -3"
  run 7-tracked-sound-check $NN npm test -- tests/sound/tracked.test.mjs
  run 9-quick-list-whole $NN npm test -- $(grep -v '^#' tests/QUICK-SET.txt)
  # Two files of the quick list are no sound tests and need the machine's own loopback, which unshare -rn leaves down.
  run 9b-the-two-loopback-files env -u SOUND_CREDENTIAL npm test -- tests/core/capture-lib.test.mjs tests/tools/page-door.test.mjs
  run 9c-sound-tests-once-more $NN npm test -- $(ls tests/sound/*.test.mjs) src/build/sound-packs.test.ts
fi
kill $SAMPLER
echo "FREE LEAST: $(cat "$RAW/free-least.txt")" >> "$RAW/status.txt"; echo "FREE AT END: $(free_mb)" >> "$RAW/status.txt"; echo DONE >> "$RAW/status.txt"
