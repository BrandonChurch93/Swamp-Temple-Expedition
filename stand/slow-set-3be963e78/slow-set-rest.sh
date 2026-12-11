#!/bin/bash
# The slow set whole, once, on a named head (the deputy's note n4029, the lead's word of 1:47 AM MT, Dec 11): every file
# that tests/SLOW-SET.txt names, in the list's order, FILE BY FILE, each by `npm test -- <file>`: no switch, no variable,
# no once-more of a red file. In the one scratch worktree, the head detached: no merge, no commit, no tracked file edited.
# Before the files: npm ci, npm run build -- --mode working, tsc (the note's words). A file is ended by this script only
# after 3600 s (a guard against a file that never ends; said in its row). Nothing is removed by this script.
#   bash slow-set-rest.sh <commit> <name of the run> <first row to run>
# THE REST of the same run after the script itself ended at a row (slip 63: the list gave "UNKNOWN s" for a file and
# the script could not reckon with it). No checkout, no build: the tree and the build stand as the run left them.
# Rows and memory samples are added to the same files. No file that has run is run again.
set -u
H=$1; N=$2; FROM=$3
P=/home/user/workspace/ste/out/work/perform; W=$P/wt; G=$P/gates/$N; mkdir -p "$G/files"
C=/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup | head -1)
now() { TZ=America/Boise date +%H:%M:%S; }
free() { df -m $P | tail -1 | awk '{print $4}'; }
browsers() { ps -eo args | grep -c 'chrom[e]\|headles[s]'; }
sample() {
  local ps; ps=$(ps -eo rss,comm | awk '/chrome|headless/{n++; s+=$1; if ($1>m) m=$1} END{printf "%d procs %d MB rss, largest %d MB", n, s/1024, m/1024}')
  echo "$(now) avail $(awk '/MemAvailable/{printf "%d", $2/1024}' /proc/meminfo) MB, group $(( $(cat $C/memory.current) / 1048576 )) MB, $(grep '^oom_kill ' $C/memory.events), disk $(free) MB, browser: $ps"
}
cd "$W" || exit 1
F=$(free); T0=$(date +%s)
echo "SLOW-SET $N THE REST from row $FROM START $(now) free disk $F MB; WHO perform_builder"
[ "$(git status --porcelain | wc -l)" = 0 ] || { echo "TREE NOT CLEAN: stop"; exit 3; }
[ "$(git rev-parse HEAD)" = "$(git rev-parse "$H^{commit}")" ] || { echo "HEAD IS NOT $H: stop"; exit 5; }
echo "HEAD $(git rev-parse HEAD) tree $(git rev-parse HEAD^{tree}) status lines $(git status --porcelain | wc -l)"
touch "$G/running"
( while [ -e "$G/running" ]; do L=$(sample); echo "$L" >> "$G/memory-5s.txt"; D=$(echo "$L" | sed 's/.*disk \([0-9]*\) MB.*/\1/'); [ "$D" -lt 300 ] && touch "$G/UNDER300"; sleep 5; done ) &
RED=none
if [ "$RED" = none ]; then
  K=0
  while read -r f listed unit; do
    K=$((K+1)); KK=$(printf %02d $K); [ "$K" -ge "$FROM" ] || continue; D=$(free)
    [ "$D" -ge 600 ] || { echo "FREE DISK $D MB UNDER 600 BEFORE FILE $KK $f: THE RUN STOPS HERE; nothing removed"; break; }
    s=$(now); t=$(date +%s)
    timeout -k 20 3600 npm test -- "$f" < /dev/null > "$G/files/$KK.log" 2>&1; x=$?
    secs=$(( $(date +%s) - t ))
    words=$(sed 's/\x1b\[[0-9;]*m//g' "$G/files/$KK.log" | grep -E '^\s+Tests\s' | tail -1 | sed 's/^\s*//; s/\s\s*/ /g')
    note=""; [ $x = 124 ] || [ $x = 137 ] && note=" ENDED BY THE 3600 s GUARD"
    case "$listed" in *[!0-9]*|"") : ;; *) [ "$secs" -gt $((2 * listed)) ] && note="$note MORE THAN TWICE LISTED" ;; esac
    b=$(browsers); [ "$b" -gt 0 ] && { pkill -f 'chrom[e]' ; note="$note; $b browser processes left alive by it were ended"; }
    row="$KK RC $x  $secs s (listed $listed s)  $f  [${words:-no count line}]  $s to $(now)  disk $(free) MB$note"
    echo "$row" >> "$G/ROWS.txt"; echo "$row" | cut -c1-230
  done < "$G/LIST.txt"
fi
rm -f "$G/running"; wait
echo "SLOW-SET $N THE REST END $(now); wall time of the rest $(( $(date +%s) - T0 )) s"
echo "rows $(wc -l < "$G/ROWS.txt"); RC 0 rows $(grep -c ' RC 0 ' "$G/ROWS.txt"); other rows $(grep -c -v ' RC 0 ' "$G/ROWS.txt")"
echo "least disk: $(sed 's/.*disk \([0-9]*\) MB.*/\1/' "$G/memory-5s.txt" | sort -n | head -1) MB; least avail: $(awk -F'[ ,]+' '{print $3}' "$G/memory-5s.txt" | sort -n | head -1) MB; $(head -1 "$G/memory-5s.txt" | grep -o 'oom_kill [0-9]*') first, $(tail -1 "$G/memory-5s.txt" | grep -o 'oom_kill [0-9]*') last; under 300: $([ -e "$G/UNDER300" ] && echo YES || echo no)"
echo "status lines at the end: $(git status --porcelain | wc -l); head $(git rev-parse HEAD)"
