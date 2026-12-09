#!/bin/bash
# Scratch: one still of roots.walker in a scratch tree, timed by the clock, the free disk watched (note n3434).
T="$1"; L="$2"; shift 2
D=/home/user/workspace/Swamp-Temple-Expedition/out/work/t1
cd "$T" || exit 1
free() { df -m / | tail -n 1 | awk '{print $4}'; }
F0=$(free); echo "$F0" > "$D/$L.free.txt"
if [ "$F0" -lt 600 ]; then echo "NOT STARTED: $F0 MB free" > "$D/$L.status.txt"; exit 2; fi
CMD="npm run still -- --scene world --view roots.walker --tier film $*"
{ echo "tree $T, HEAD $(git rev-parse HEAD), git status --short lines $(git status --short | wc -l)"; echo "command: $CMD"; echo "start $(TZ=America/Boise date '+%H:%M:%S %Z %b %-d') ($(date +%s)); free $F0 MB (df -m /)"; } > "$D/$L.log"
S=$(date +%s)
npm run still -- --scene world --view roots.walker --tier film "$@" >> "$D/$L.log" 2>&1 &
P=$!
( while kill -0 $P 2>/dev/null; do f=$(free); echo "$f" >> "$D/$L.free.txt"; if [ "$f" -lt 300 ]; then echo "STOPPED under 300 MB: $f" >> "$D/$L.log"; pkill -P $P; kill $P; fi; sleep 15; done ) &
wait $P; X=$?
E=$(date +%s)
echo "end $(TZ=America/Boise date '+%H:%M:%S %Z %b %-d') ($E); seconds $((E-S)); exit $X; least free $(sort -n "$D/$L.free.txt" | head -n 1) MB (df -m /, read every 15 s)" >> "$D/$L.log"
echo "EXIT $X seconds $((E-S))" > "$D/$L.status.txt"
