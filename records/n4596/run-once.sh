#!/bin/bash
# The ONE run of n4596: case 2 alone, on the scratch copy outside any tree, in a browser the file launches fresh. Raw, exit code, seconds, both disks every 2 s.
N=/home/user/workspace/Swamp-Temple-Expedition/out/work/sound_builder/n4596; S=/home/user/workspace/n4596-scratch
[ -e "$S/run.log" ] && { echo "run.log stands already: the run was made; nothing is run twice"; exit 99; }
cd "$S" || exit 98
free() { echo "$(date +%s) $(df -m --output=avail / | tail -1 | tr -d ' ') $(df -m --output=avail /dev/shm | tail -1 | tr -d ' ')"; }
W=$(df -m --output=avail / | tail -1 | tr -d ' '); M=$(df -m --output=avail /dev/shm | tail -1 | tr -d ' ')
[ "$W" -gt 500 ] && [ "$M" -gt 2000 ] || { echo "NOT STARTED: free $W / $M MB is not over 500 and 2,000"; exit 97; }
FIRST="n4596, the ONE run of case 2 alone, started $(TZ=America/Boise date '+%-I:%M:%S %p MT') Dec 12, 2026: free before the start, work disk $W MB, memory disk $M MB (the lead's condition: over 500 and 2,000); processes of the browser standing before: $(pgrep -c -f 'chrom|headless_shell'); load $(cut -d' ' -f1-3 /proc/loadavg); the worktree's head $(git -C /home/user/workspace/ste-live-page-mend rev-parse HEAD)"
echo "$FIRST" > "$S/raw-print.txt"; echo "$FIRST" > "$S/run.meta"
( while :; do free; sleep 2; done >> "$S/df-run.txt" ) &
P=$!
T0=$(date +%s)
env -u SOUND_CREDENTIAL node_modules/.bin/vitest run --config vitest.config.mjs live-page-case2.scratch.test.mjs -t "fells the spider" > "$S/run.log" 2>&1
RC=$?
T1=$(date +%s)
kill $P 2>/dev/null; wait $P 2>/dev/null
{ echo "end $(TZ=America/Boise date '+%-I:%M:%S %p MT'), free $(free | cut -d' ' -f2,3) MB, load $(cut -d' ' -f1-3 /proc/loadavg)"; echo "RC $RC"; echo "seconds $((T1-T0))"; echo "least free while it ran: work $(sort -n -k2 "$S/df-run.txt" | head -1 | cut -d' ' -f2) MB, memory $(sort -n -k3 "$S/df-run.txt" | head -1 | cut -d' ' -f3) MB"; } >> "$S/run.meta"
cat "$S/run.meta"
