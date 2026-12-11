#!/bin/bash
# n4132: on a merge left uncommitted in the scratch worktree: one build (npm run build -- --mode working), then each
# named file once by npm test -- <file>, its exit code caught first, no switch and no variable set by me.
# No checkout, no merge, no commit, nothing removed here. The build's time in each log comes from this run's own build.
#   bash page-merged.sh <name of the run> <tree id of the index> <file> [<file> ...]
N=$1; TREE=$2; shift 2
P=/home/user/workspace/ste/out/work/perform; W=$P/wt; G=$P/gates/$N; mkdir -p "$G/files"
C=/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup | head -1)
now() { TZ=America/Boise date +%H:%M:%S; }
free() { df -m $P | tail -1 | awk '{print $4}'; }
shm() { df -m /dev/shm | tail -1 | awk '{print $4}'; }
browsers() { ps -eo args | grep -c 'chrom[e]'; }
sample() {
  local ps; ps=$(ps -eo rss,comm | awk '/chrome|headless/{n++; s+=$1; if ($1>m) m=$1} END{printf "%d procs %d MB rss, largest %d MB", n, s/1024, m/1024}')
  echo "$(now) avail $(awk '/MemAvailable/{printf "%d", $2/1024}' /proc/meminfo) MB, group $(( $(cat $C/memory.current) / 1048576 )) MB, $(grep '^oom_kill ' $C/memory.events), disk $(free) MB, shm $(shm) MB, browser: $ps"
}
cd "$W" || exit 1
T0=$(date +%s); F=$(free)
echo "PAGE-MERGED $N START $(now) free disk $F MB, memory disk free $(shm) MB; WHO perform_builder"
[ "$F" -ge 1400 ] || { echo "FREE DISK $F MB UNDER 1400: stop, nothing run"; exit 4; }
[ "$(git write-tree)" = "$TREE" ] || { echo "THE INDEX IS NOT TREE $TREE: stop"; exit 5; }
[ "$(git diff --name-only | wc -l)" = 0 ] || { echo "THE WORKING TREE DIFFERS FROM THE INDEX: stop"; exit 6; }
HEADLINE="HEAD $(git rev-parse HEAD) with the merge left uncommitted (MERGE_HEAD: $(tr '\n' ' ' < "$(git rev-parse --git-dir)/MERGE_HEAD")); tree of the index $TREE"
echo "$HEADLINE"
touch "$G/running"
( while [ -e "$G/running" ]; do L=$(sample); echo "$L" >> "$G/memory-5s.txt"; sleep 5; done ) &
s=$(now); t=$(date +%s)
echo "COMMAND build: npm run build -- --mode working"
npm run build -- --mode working < /dev/null > "$G/build.log" 2>&1
bx=$?
BUILD="build RC $bx  began $s ended $(now) ($(( $(date +%s) - t )) s)"
echo "$BUILD  disk $(free) MB"
: > "$G/ROWS.txt"
if [ "$bx" = 0 ]; then
  K=0
  for f in "$@"; do
    K=$((K+1)); KK=$(printf %02d $K); D=$(free)
    [ "$D" -ge 600 ] || { echo "FREE DISK $D MB UNDER 600 BEFORE FILE $KK $f: THE RUN STOPS HERE; nothing removed"; break; }
    s=$(now); t=$(date +%s); L="$G/files/$KK.log"
    { echo "WHO perform_builder; file $KK of this run, $f; began $s MT Dec 11; $HEADLINE"
      echo "THE BUILD'S MODE: working (npm run build -- --mode working, built once before file 01: $BUILD; dist/ as that build left it)."
      echo "THE PROOF SWITCH (catchup in the address): OFF as far as I set anything: no address, no switch and no variable is given by me (command: npm test -- $f). The word catchup stands $(grep -c -i 'catchup' "$f" 2>/dev/null) times in this file's own text."
      echo "----"; } > "$L"
    timeout -k 20 3600 npm test -- "$f" < /dev/null >> "$L" 2>&1
    x=$?
    secs=$(( $(date +%s) - t ))
    words=$(sed 's/\x1b\[[0-9;]*m//g' "$L" | grep -E '^\s+Tests\s' | tail -1 | sed 's/^\s*//; s/\s\s*/ /g')
    note=""
    if [ "$x" = 124 ] || [ "$x" = 137 ]; then note=" ENDED BY THE 3600 s GUARD"; fi
    b=$(browsers); if [ "$b" -gt 0 ]; then pkill -f 'chrom[e]'; note="$note; $b browser processes left alive by it were ended"; fi
    if [ "$x" = 0 ]; then colour=green; else colour=RED; fi
    row="$KK RC $x $colour  $secs s  $f  [${words:-no count line}]  $s to $(now)  disk $(free) MB$note"
    echo "$row" >> "$G/ROWS.txt"; echo "$row" | cut -c1-230
    echo "---- exit code $x; $secs s; ended $(now)" >> "$L"
  done
else
  echo "THE BUILD IS RED: no file run"
fi
rm -f "$G/running"; wait
echo "PAGE-MERGED $N END $(now); wall time $(( $(date +%s) - T0 )) s"
echo "rows $(wc -l < "$G/ROWS.txt") of $#; green rows $(grep -c ' green ' "$G/ROWS.txt"); RED rows $(grep -c ' RED ' "$G/ROWS.txt")"
echo "least disk: $(sed 's/.*disk \([0-9]*\) MB.*/\1/' "$G/memory-5s.txt" | sort -n | head -1) MB; least memory disk free: $(sed 's/.*shm \([0-9]*\) MB.*/\1/' "$G/memory-5s.txt" | sort -n | head -1) MB; least avail: $(awk -F'[ ,]+' '{print $3}' "$G/memory-5s.txt" | sort -n | head -1) MB; $(head -1 "$G/memory-5s.txt" | grep -o 'oom_kill [0-9]*') first, $(tail -1 "$G/memory-5s.txt" | grep -o 'oom_kill [0-9]*') last"
echo "free disk now $(free) MB; memory disk free now $(shm) MB; tree of the index now $(git write-tree); unstaged files now: $(git diff --name-only | wc -l); head $(git rev-parse HEAD)"
