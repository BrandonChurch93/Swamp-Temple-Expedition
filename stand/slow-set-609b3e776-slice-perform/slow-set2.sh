#!/bin/bash
# The slow set whole, once, on a named head (the deputy's note n4092): every file that tests/SLOW-SET.txt names as it
# stands on that head, in its order, FILE BY FILE, each by `npm test -- <file>`: no switch, no variable, no file twice.
# In the one scratch worktree, the head detached: no merge, no commit, no tracked file edited. Nothing removed by it.
# Before the files: npm ci, npm run build -- --mode working (once), tsc. Each file's log begins with the head, the
# build's mode and the proof switch. A listed word for seconds is passed over; every file's exit code is caught first.
# A file is ended by this script only after 3600 s. A file named $G/STOP ends the run before the next file.
#   bash slow-set2.sh <commit> <name of the run>
H=$1; N=$2
P=/home/user/workspace/ste/out/work/perform; W=$P/wt; G=$P/gates/$N; mkdir -p "$G/files"
C=/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup | head -1)
now() { TZ=America/Boise date +%H:%M:%S; }
free() { df -m $P | tail -1 | awk '{print $4}'; }
shm() { df -m /dev/shm | tail -1 | awk '{print $4}'; }
browsers() { ps -eo args | grep -c 'chrom[e]\|headles[s]'; }
sample() {
  local ps; ps=$(ps -eo rss,comm | awk '/chrome|headless/{n++; s+=$1; if ($1>m) m=$1} END{printf "%d procs %d MB rss, largest %d MB", n, s/1024, m/1024}')
  echo "$(now) avail $(awk '/MemAvailable/{printf "%d", $2/1024}' /proc/meminfo) MB, group $(( $(cat $C/memory.current) / 1048576 )) MB, $(grep '^oom_kill ' $C/memory.events), disk $(free) MB, shm $(shm) MB, browser: $ps"
}
cd "$W" || exit 1
F=$(free); T0=$(date +%s)
echo "SLOW-SET $N START $(now) free disk $F MB, memory disk free $(shm) MB; WHO perform_builder"
[ "$F" -ge 1400 ] || { echo "UNDER 1,400 MB FREE: $F: not started"; exit 2; }
[ "$(git status --porcelain | wc -l)" = 0 ] || { echo "TREE NOT CLEAN: stop"; exit 3; }
git -c gc.auto=0 checkout -q --detach "$H" || exit 4
[ "$(git rev-parse HEAD)" = "$(git rev-parse "$H^{commit}")" ] || { echo "HEAD IS NOT $H: stop"; exit 5; }
HEADLINE="HEAD $(git rev-parse HEAD) tree $(git rev-parse HEAD^{tree})"
echo "$HEADLINE status lines $(git status --porcelain | wc -l)"
grep -v -E '^\s*(#|$)' tests/SLOW-SET.txt > "$G/LIST.txt"; echo "the list: $(wc -l < "$G/LIST.txt") files, listed sum $(awk '$2 ~ /^[0-9]+$/ {s+=$2} END{print s}' "$G/LIST.txt") s over the lines that give a number"
touch "$G/running"; : > "$G/memory-5s.txt"; : > "$G/ROWS.txt"
( while [ -e "$G/running" ]; do L=$(sample); echo "$L" >> "$G/memory-5s.txt"; D=$(echo "$L" | sed 's/.*disk \([0-9]*\) MB.*/\1/'); [ "$D" -lt 300 ] && touch "$G/UNDER300"; sleep 5; done ) &
step() {
  local n=$1; shift; local s=$(now) t=$(date +%s)
  echo "COMMAND $n: $*"
  "$@" > "$G/$n.log" 2>&1; local x=$?
  echo "$n RC $x  began $s ended $(now) ($(( $(date +%s) - t )) s)  disk $(free) MB  status lines $(git status --porcelain | wc -l)"
  return $x
}
RED=none
for line in "npm-ci|npm ci --no-audit --no-fund" "build|npm run build -- --mode working" "tsc|npx tsc --noEmit -p ."; do
  n=${line%%|*}; c=${line#*|}
  step $n $c || { RED=$n; echo "RED AT $n: stopped here; nothing mended"; break; }
done
echo "PREP ENDED $(now): first red $RED"
if [ "$RED" = none ]; then
  K=0
  while read -r f listed rest <&3; do
    K=$((K+1)); KK=$(printf %02d $K); D=$(free)
    [ -e "$G/STOP" ] && { echo "STOP FOUND BEFORE FILE $KK $f: THE RUN STOPS HERE"; break; }
    [ "$D" -ge 600 ] || { echo "FREE DISK $D MB UNDER 600 BEFORE FILE $KK $f: THE RUN STOPS HERE; nothing removed"; break; }
    s=$(now); t=$(date +%s); L="$G/files/$KK.log"
    { echo "WHO perform_builder; file $KK of the slow set, $f; began $s MT Dec 11; $HEADLINE"
      echo "THE BUILD'S MODE: working (npm run build -- --mode working, built once before file 01; dist/ as that build left it)."
      echo "THE PROOF SWITCH (catchup in the address): OFF as far as I set anything: no address, no switch and no variable is given by me (command: npm test -- $f). The word catchup stands $(grep -c -i 'catchup' "$f" 2>/dev/null) times in this file's own text."
      echo "----"; } > "$L"
    timeout -k 20 3600 npm test -- "$f" < /dev/null >> "$L" 2>&1
    x=$?
    secs=$(( $(date +%s) - t ))
    words=$(sed 's/\x1b\[[0-9;]*m//g' "$L" | grep -E '^\s+Tests\s' | tail -1 | sed 's/^\s*//; s/\s\s*/ /g')
    note=""
    if [ "$x" = 124 ] || [ "$x" = 137 ]; then note=" ENDED BY THE 3600 s GUARD"; fi
    case "$listed" in *[!0-9]*|"") note="$note (the list gives no number)" ;; *) if [ "$secs" -gt $((2 * listed)) ]; then note="$note MORE THAN TWICE LISTED"; fi ;; esac
    b=$(browsers); if [ "$b" -gt 0 ]; then pkill -f 'chrom[e]'; note="$note; $b browser processes left alive by it were ended"; fi
    if [ "$x" = 0 ]; then colour=green; else colour=RED; fi
    row="$KK RC $x $colour  $secs s (listed $listed s)  $f  [${words:-no count line}]  $s to $(now)  disk $(free) MB$note"
    echo "$row" >> "$G/ROWS.txt"; echo "$row" | cut -c1-230
    echo "---- exit code $x; $secs s; ended $(now)" >> "$L"
  done 3< "$G/LIST.txt"
fi
[ -e "$G/running" ] && mv "$G/running" "$P/moved/running.$N.$(date +%s)"; wait
echo "SLOW-SET $N END $(now); whole wall time $(( $(date +%s) - T0 )) s"
echo "rows $(wc -l < "$G/ROWS.txt") of $(wc -l < "$G/LIST.txt"); green rows $(grep -c ' green ' "$G/ROWS.txt"); RED rows $(grep -c ' RED ' "$G/ROWS.txt")"
echo "least disk: $(sed 's/.*disk \([0-9]*\) MB.*/\1/' "$G/memory-5s.txt" | sort -n | head -1) MB; least memory disk free: $(sed 's/.*shm \([0-9]*\) MB.*/\1/' "$G/memory-5s.txt" | sort -n | head -1) MB; least avail: $(awk -F'[ ,]+' '{print $3}' "$G/memory-5s.txt" | sort -n | head -1) MB; $(head -1 "$G/memory-5s.txt" | grep -o 'oom_kill [0-9]*') first, $(tail -1 "$G/memory-5s.txt" | grep -o 'oom_kill [0-9]*') last; under 300: $([ -e "$G/UNDER300" ] && echo YES || echo no)"
echo "free disk now $(free) MB; memory disk free now $(shm) MB; status lines at the end: $(git status --porcelain | wc -l); head $(git rev-parse HEAD)"
