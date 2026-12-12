#!/bin/bash
# n4316: the stop proved once. One run of the preview of one unit under --disk-floor-mb with the floor above the free
# space: it must stop before it writes a frame. A watch stands beside it: were the run's folder to appear, the run is
# killed at once and that is said first. Run from the root of the tree (out/work/water-wt), on main's head.
NAME=n4316-stop-proof; SEQ=out/work/seq; LINES=$SEQ/lower-floor-lines.jsonl; STAMP=/dev/shm/s1-scratch/n4316/stamp
free_by_code() { node -e 'const s = require("node:fs").statfsSync(process.argv[1]); console.log(Math.floor((Number(s.bavail) * Number(s.bsize)) / 1048576));' "$SEQ"; }
BEFORE=$(free_by_code); FLOOR=930; [ "$BEFORE" -ge 930 ] && FLOOR=$((BEFORE + 100))
echo "== free MB before, by code (statfs at $SEQ, bavail x bsize / 1048576, rounded down): $BEFORE"
echo "== the floor asked: $FLOOR MB (the least the flag takes is 930)"
echo "== before: lines of the name $NAME in $LINES: $(grep -c "\"name\":\"$NAME\"" $LINES); lines in all: $(wc -l < $LINES); the run's folder: $(ls -d $SEQ/$NAME 2>/dev/null || echo none)"
touch "$STAMP"; sleep 1
CMD="npm run seq -- --tier preview --scene world --from 300 --seconds 8 --unit alligator --name $NAME --disk-floor-mb $FLOOR"
echo "== the command: $CMD"; echo "== what it printed:"
setsid $CMD > /dev/shm/s1-scratch/n4316/out.txt 2>&1 &
PID=$!; KILLED=no
while kill -0 $PID 2>/dev/null; do
  if [ -e "$SEQ/$NAME" ]; then kill -KILL -- -$PID 2>/dev/null; KILLED=yes; break; fi
  sleep 0.05
done
wait $PID; RC=$?
[ "$KILLED" = yes ] && echo "!! IT DID NOT STOP: the run's folder appeared and the run was KILLED by the watch"
cat /dev/shm/s1-scratch/n4316/out.txt
echo "== its exit code: $RC; killed by the watch: $KILLED"
echo "== free MB after, by code: $(free_by_code)"
echo "== after: lines of the name $NAME in $LINES: $(grep -c "\"name\":\"$NAME\"" $LINES); lines in all: $(wc -l < $LINES)"
echo "== the line(s) of the name:"; grep "\"name\":\"$NAME\"" $LINES
echo "== find $SEQ/$NAME (the run's folder):"; find $SEQ/$NAME 2>&1
echo "== find $SEQ/$NAME -type f | wc -l: $(find $SEQ/$NAME -type f 2>/dev/null | wc -l)"
echo "== find $SEQ -newer the stamp laid before the run (every file or folder written under the folder of the runs since):"; find $SEQ -newer "$STAMP"
echo "== find out -newer the stamp -name 'frame-*' | wc -l: $(find out -newer "$STAMP" -name 'frame-*' 2>/dev/null | wc -l)"
echo "== a page or a browser left running: $(pgrep -f 'chrom|vite preview' | wc -l)"
[ "$KILLED" = no ] && [ "$RC" -ne 0 ]
