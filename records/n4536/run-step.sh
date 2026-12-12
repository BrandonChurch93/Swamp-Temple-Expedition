#!/bin/bash
# One step of n4536, run once: logs it, catches its exit code, counts its seconds, reads the free space of both disks every 2 seconds beside it.
# Use: bash run-step.sh <name> <command...>   (from the root of the public clone)
N="$PWD/out/work/sound_builder/n4536"; name="$1"; shift
[ -e "$N/$name.log" ] && { echo "$name.log stands already: this step was run; nothing is run twice"; exit 99; }
free() { echo "$(date +%s) $(df -m --output=avail / | tail -1 | tr -d ' ') $(df -m --output=avail /dev/shm | tail -1 | tr -d ' ')"; }
( while :; do free; sleep 2; done >> "$N/df-$name.txt" ) &
S=$!
{ echo "step $name: $*"; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p MT'), free $(free | cut -d' ' -f2,3) MB (work, memory)"; } > "$N/$name.meta"
T0=$(date +%s)
"$@" > "$N/$name.log" 2>&1
RC=$?
T1=$(date +%s)
kill $S 2>/dev/null; wait $S 2>/dev/null
{ echo "end $(TZ=America/Boise date '+%-I:%M:%S %p MT'), free $(free | cut -d' ' -f2,3) MB"; echo "RC $RC"; echo "seconds $((T1-T0))"; echo "least free while it ran: work $(sort -n -k2 "$N/df-$name.txt" | head -1 | cut -d' ' -f2) MB, memory $(sort -n -k3 "$N/df-$name.txt" | head -1 | cut -d' ' -f3) MB"; } >> "$N/$name.meta"
cat "$N/$name.meta"
