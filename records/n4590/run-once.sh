#!/bin/bash
# The ONE run of n4590: the file alone on the mend's head, from its worktree. Logs raw, catches the exit code, counts seconds, reads both disks every 2 s.
N=/home/user/workspace/Swamp-Temple-Expedition/out/work/sound_builder/n4590; name=live-page-run
[ -e "$N/$name.log" ] && { echo "$name.log stands already: the run was made; nothing is run twice"; exit 99; }
cd /home/user/workspace/ste-live-page-mend || exit 98
free() { echo "$(date +%s) $(df -m --output=avail / | tail -1 | tr -d ' ') $(df -m --output=avail /dev/shm | tail -1 | tr -d ' ')"; }
( while :; do free; sleep 2; done >> "$N/df-$name.txt" ) &
S=$!
{ echo "the run: npm test -- tests/creatures/live-page.test.mjs, in $PWD at $(git rev-parse HEAD), branch $(git rev-parse --abbrev-ref HEAD), tree clean: $([ -z "$(git status --porcelain)" ] && echo YES || echo NO)"; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p MT'), free $(free | cut -d' ' -f2,3) MB (work, memory), load $(cut -d' ' -f1-3 /proc/loadavg)"; } > "$N/$name.meta"
T0=$(date +%s)
env -u SOUND_CREDENTIAL npm test -- tests/creatures/live-page.test.mjs > "$N/$name.log" 2>&1
RC=$?
T1=$(date +%s)
kill $S 2>/dev/null; wait $S 2>/dev/null
{ echo "end $(TZ=America/Boise date '+%-I:%M:%S %p MT'), free $(free | cut -d' ' -f2,3) MB, load $(cut -d' ' -f1-3 /proc/loadavg)"; echo "RC $RC"; echo "seconds $((T1-T0))"; echo "least free while it ran: work $(sort -n -k2 "$N/df-$name.txt" | head -1 | cut -d' ' -f2) MB, memory $(sort -n -k3 "$N/df-$name.txt" | head -1 | cut -d' ' -f3) MB"; } >> "$N/$name.meta"
cat "$N/$name.meta"
