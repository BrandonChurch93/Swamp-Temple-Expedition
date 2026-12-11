#!/bin/bash
# Reads free disk and memory disk every 5 s until the run's log ends with ALL DONE. Nothing is removed.
L=/home/user/workspace/Swamp-Temple-Expedition/out/work/packet7-run.log
while ! grep -q '^ALL DONE' "$L" 2>/dev/null; do echo "$(TZ=America/Boise date '+%I:%M:%S %p') $(df -m --output=avail /home/user/workspace/escape-record | tail -1) $(df -m --output=avail /dev/shm | tail -1)"; sleep 5; done
