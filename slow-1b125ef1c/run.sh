#!/bin/bash
# The slow set, look's share of twelve files (named by note n4276), on the head now checked out, in the note's
# order, each by npm test -- <file>, its exit code caught, nothing set, nothing run twice. Builds the site once first
# (npm run build -- --mode working). Stops what runs when the work disk has under 500 MB free. Removes nothing.
# Use: bash out/work/prev/slow-run-12.sh <the note that names the head, for the logs>
NOTE=${1:?name the note}
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
HEAD=$(git rev-parse HEAD); TREE=$(git rev-parse 'HEAD^{tree}')
D=out/work/prev/slow-$(git rev-parse --short=9 HEAD)
[ -e "$D/summary.txt" ] && { echo "already run here: $D"; exit 8; }
[ -n "$(git status --porcelain)" ] && { echo "tree not clean"; exit 7; }
free() { df -m / | awk 'NR==2{print $4}'; }
[ "$(free)" -lt 500 ] && { echo "under the floor"; exit 6; }
mkdir -p "$D"; cp out/work/prev/slow-run-12.sh "$D/run.sh"
S=$D/summary.txt
echo "START $(TZ=America/Boise date) head $HEAD tree $TREE free-MB $(free) memory-disk-free-MB $(df -m /dev/shm | awk 'NR==2{print $4}') dist-MB-before $(du -sm dist 2>/dev/null | cut -f1)" >> $S
# guarded: runs a command in its own group, samples the free disk, and stops the group under 500 MB free
guarded() { # <log> <free list> <command...>
  local L=$1 F=$2; shift 2
  setsid "$@" >> "$L" 2>&1 & local P=$!
  while kill -0 $P 2>/dev/null; do f=$(free); echo "$f" >> "$F"; df -m /dev/shm | awk 'NR==2{print $4}' >> "${F%.txt}-shm.txt"
    if [ "$f" -lt 500 ]; then echo "GUARD: free $f MB; what runs is stopped" >> "$L"; kill -TERM -- -$P 2>/dev/null; echo "GUARD under 500 MB free ($f) at $(TZ=America/Boise date)" >> $S; wait $P; return 99; fi
    sleep 3; done
  wait $P
}
B=$D/build.log
{ echo "WHO: /root/look_builder"; echo "WHEN: $(TZ=America/Boise date)"; echo "HEAD: $HEAD (main, the head of $NOTE; detached, clean; tree $TREE)"; echo "FREE-MB-BEFORE: $(free)"; echo "COMMAND: npm run build -- --mode working"; } > $B
T0=$(date +%s); guarded $B $D/build-free-mb.txt npm run build -- --mode working; RC=$?
{ echo "RC: $RC"; echo "SECONDS: $(( $(date +%s) - T0 ))"; echo "FREE-MB-LEAST: $(sort -n $D/build-free-mb.txt | head -1)"; echo "FREE-MB-AFTER: $(free)"; echo "DIST-MB: $(du -sm dist | cut -f1)"; } >> $B
echo "BUILD RC $RC SECONDS $(( $(date +%s) - T0 )) least-free-MB $(sort -n $D/build-free-mb.txt | head -1) dist-MB $(du -sm dist | cut -f1)" >> $S
[ "$RC" -ne 0 ] && { echo "END (the build failed) $(TZ=America/Boise date)" >> $S; exit 5; }
n=0
for f in tests/creatures/whole-take.test.ts src/perform/person.test.ts src/walk/person.test.ts src/hands/far-words.test.ts src/scenes/escape/slow.test.ts src/scenes/landing/boat-way.test.ts tests/core/ending.test.ts src/hands/order.test.ts tests/creatures/spider-late.test.ts src/walk/person-route-keys.test.ts src/scenes/escape/gap.test.ts tests/creatures/spider-mercy-person.test.ts; do
  n=$((n+1))
  [ "$(free)" -lt 500 ] && { echo "STOP before file $n $f: free $(free) MB" >> $S; break; }
  L=$D/$(printf '%02d' "$n")-$(echo "$f" | tr '/' '_').log
  {
    echo "WHO: /root/look_builder"
    echo "WHEN: $(TZ=America/Boise date)"
    echo "HEAD: $HEAD (main, the head of $NOTE; detached, clean; tree $TREE)"
    echo "BUILD: dist made once on this machine at this head by npm run build -- --mode working (RC 0); mode: working"
    echo "FILE: $n of look's twelve in $NOTE: $f"
    echo "FREE-MB-BEFORE: $(free)"
    echo "COMMAND: npm test -- $f"
  } > "$L"
  T0=$(date +%s)
  guarded "$L" $D/free-mb.txt npm test -- "$f"
  RC=$?
  T1=$(date +%s)
  { echo "RC: $RC"; echo "SECONDS: $((T1-T0))"; echo "FREE-MB-AFTER: $(free)"; } >> "$L"
  echo "FILE $n $f RC $RC SECONDS $((T1-T0)) free-after-MB $(free) | $(sed 's/\x1b\[[0-9;]*m//g' "$L" | grep -a -E '^ *Tests ' | tail -1 | sed 's/^ *//')" >> $S
  [ "$RC" -eq 99 ] && break
done
echo "END $(TZ=America/Boise date) least-free-MB $(sort -n $D/free-mb.txt | head -1) least-memory-disk-free-MB $(sort -n $D/free-mb-shm.txt | head -1) git-status-lines $(git status --porcelain | wc -l)" >> $S
