#!/bin/bash
# tests/hands/route-emulator.test.mjs once on main 24469526b (the deputy's note n4101): by npm test -- <file>, its exit
# code caught, no switch and no variable set by me. Free disk is read every 2 s while it runs; the least is kept.
ROOT=/home/user/workspace/escape-record
F=/home/user/workspace/Swamp-Temple-Expedition/out/work/roomwater-play/frame
FILE=tests/hands/route-emulator.test.mjs
out="$F/packet4-24469526b-route-emulator.txt"
cd "$ROOT" || exit 1
free() { df -m "$ROOT" | tail -1 | awk '{print $4}'; }
{
  echo "WHO: room waters' builder (/root/room_waters_builder)"
  echo "WHEN: $(TZ=America/Boise date '+%Y-%m-%d %I:%M:%S %p') MT"
  echo "HEAD: $(git rev-parse HEAD) (branch $(git branch --show-current)); git status --short: $(git status --short | wc -l) lines"
  echo "THE BUILD'S MODE: the file builds a site of its own into out/work/test-hands-route/dist by its own line $(grep -n "'build', '--outDir'" $FILE | cut -d: -f1): vite build --outDir <that folder> --emptyOutDir -l error --bypass-lock, with no --mode, so vite's own mode for a build (production; STATED by vite, not measured). It does not open my working build in dist/ (npm run build -- --mode working, 697 files, list sha256 0991bfb3...), which lies beside it untouched."
  echo "THE PROOF SWITCH (the address word catchup): lines of the file's own text that hold the word in any case of letters: $(grep -ci catchup $FILE). The address the file opens, its own line $(grep -n 'page.goto' $FILE | head -1 | cut -d: -f1): $(grep 'page.goto' $FILE | head -1 | sed 's/^ *//')"
  echo "SET BY ME: nothing. No switch, no variable: the command below is run as it stands, in the shell's own environment."
  echo "FREE DISK before: $(free) MB"
  echo "COMMAND: npm test -- $FILE"
  echo "----"
} > "$out"
least=$(free)
( while :; do f=$(free); echo "$f"; sleep 2; done ) > /tmp/route-free.txt &
sampler=$!
T=$(date +%s)
npm test -- $FILE >> "$out" 2>&1
rc=$?
S=$(( $(date +%s) - T ))
kill $sampler 2>/dev/null
least=$(sort -n /tmp/route-free.txt | head -1)
{ echo "----"; echo "RC: $rc"; echo "SECONDS: $S"; echo "LEAST FREE DISK while it ran (read every 2 s): $least MB; after: $(free) MB"; echo "ENDED: $(TZ=America/Boise date '+%Y-%m-%d %I:%M:%S %p') MT"; } >> "$out"
echo "ROUTE DONE RC $rc $S s least $least MB $(TZ=America/Boise date '+%I:%M:%S %p')"
