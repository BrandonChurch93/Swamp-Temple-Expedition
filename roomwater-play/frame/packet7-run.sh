#!/bin/bash
# The four dock cases of the new candidate 609b3e776 (the deputy's notes n4172 and n4173), one page at a time, each raw with its head and RC.
ROOT=/home/user/workspace/escape-record
F=/home/user/workspace/Swamp-Temple-Expedition/out/work/roomwater-play/frame
cd "$ROOT" || exit 1
run() { # name, then the arguments of frame6.mjs
  local name=$1; shift
  local out="$F/packet7-609b3e776-$name.txt"
  { echo "WHO: room waters' builder (/root/room_waters_builder)"; echo "WHEN: $(TZ=America/Boise date '+%Y-%m-%d %I:%M:%S %p') MT"; echo "HEAD: $(git rev-parse HEAD) (branch $(git branch --show-current)); git status --short: $(git status --short | wc -l) lines"; echo "BUILD: my own, npm run build -- --mode working (mode: working), once, of this head, RC 0; dist/ 703 files; the plain list sha256 107c2d69263da62ffd4a5782326461506bebd1775a0414555ca404c28b874efb (the deputy's, n4173)"; echo "SWITCH: the proof switch (the address word catchup) is OFF: the runner is given no such word and the address has no query; the page's own answer is the SWITCH line below"; echo "COMMAND: SHOWCASE_ROOT=$ROOT node $F/frame6.mjs $(printf "'%s' " "$1")${*:2}"; echo "----"; } > "$out"
  SHOWCASE_ROOT=$ROOT node "$F/frame6.mjs" "$@" >> "$out" 2>&1
  local rc=$?
  { echo "----"; echo "RC: $rc"; echo "ENDED: $(TZ=America/Boise date '+%Y-%m-%d %I:%M:%S %p') MT"; } >> "$out"
  echo "$name RC $rc $(TZ=America/Boise date '+%I:%M:%S %p')"
}
run w-tick20 'allow-scripts' list 480 140 w=tick:20 yaw=untouched steer=0 take=0 circle=0
run w-tick20-mirror 'allow-scripts' list 480 140 w=tick:20 yaw=5.03 steer=0 take=0 circle=0
run w-rest 'allow-scripts' list 480 140 w=rest yaw=untouched steer=0 take=0 circle=0
run plain 'allow-scripts' list 480 140 w=first yaw=untouched steer=0 take=plain circle=1
echo "ALL DONE $(TZ=America/Boise date '+%I:%M:%S %p')"
