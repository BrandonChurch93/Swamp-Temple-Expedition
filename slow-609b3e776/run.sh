#!/bin/bash
# The slow set's slice of look (files 7 and 39 to 49 of tests/SLOW-SET.txt) on the head now checked out,
# in the list's order, each by npm test -- <file>, its exit code caught, nothing set, nothing run twice.
# Use: bash out/work/prev/slow-run.sh <the note that names the head, for the logs>. Removes nothing.
NOTE=${1:?name the note}
cd /home/user/workspace/Swamp-Temple-Expedition || exit 9
HEAD=$(git rev-parse HEAD); TREE=$(git rev-parse 'HEAD^{tree}')
D=out/work/prev/slow-$(git rev-parse --short=9 HEAD)
[ -e "$D/summary.txt" ] && { echo "already run here: $D"; exit 8; }
[ -n "$(git status --porcelain)" ] && { echo "tree not clean"; exit 7; }
[ "$(df -m / | awk 'NR==2{print $4}')" -lt 600 ] && { echo "under the floor"; exit 6; }
mkdir -p "$D"; cp out/work/prev/slow-run.sh "$D/run.sh"
S=$D/summary.txt
echo "START $(TZ=America/Boise date) head $HEAD tree $TREE free-MB $(df -m / | awk 'NR==2{print $4}') memory-disk-free-MB $(df -m /dev/shm | awk 'NR==2{print $4}')" >> $S
( while true; do df -m / | awk 'NR==2{print $4}' >> $D/free-mb.txt; df -m /dev/shm | awk 'NR==2{print $4}' >> $D/free-shm-mb.txt; sleep 5; done ) &
SAMPLER=$!
grep -v '^#' tests/SLOW-SET.txt | grep -v '^$' | awk '{print NR" "$1}' | awk '$1==7 || ($1>=39 && $1<=49)' | while read -r n f; do
  L=$D/$(printf '%02d' "$n")-$(echo "$f" | tr '/' '_').log
  {
    echo "WHO: /root/look_builder"
    echo "WHEN: $(TZ=America/Boise date)"
    echo "HEAD: $HEAD (main, the candidate of $NOTE; detached, clean; tree $TREE)"
    echo "BUILD: none made on this machine for this run (no npm run build; the file reads no built page); mode: none"
    echo "PROOF SWITCH (the address word catchup): off (no page is opened by this file)"
    echo "FILE: $n of tests/SLOW-SET.txt: $f"
    echo "FREE-MB-BEFORE: $(df -m / | awk 'NR==2{print $4}')"
    echo "COMMAND: npm test -- $f"
  } > "$L"
  T0=$(date +%s)
  npm test -- "$f" >> "$L" 2>&1
  RC=$?
  T1=$(date +%s)
  { echo "RC: $RC"; echo "SECONDS: $((T1-T0))"; echo "FREE-MB-AFTER: $(df -m / | awk 'NR==2{print $4}')"; } >> "$L"
  echo "FILE $n $f RC $RC SECONDS $((T1-T0)) | $(grep -E '^ +Tests ' "$L" | tail -1 | sed 's/^ *//')" >> $S
done
kill $SAMPLER 2>/dev/null
echo "END $(TZ=America/Boise date) least-free-MB $(sort -n $D/free-mb.txt | head -1) least-memory-disk-free-MB $(sort -n $D/free-shm-mb.txt | head -1)" >> $S
