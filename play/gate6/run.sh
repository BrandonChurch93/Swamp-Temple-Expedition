#!/bin/bash
# Near's two files of the light gate on main 2f62d0b37 (n4220): the recipe once, then tests/scenes/hands-on.test.ts and tests/hands/route-emulator.test.mjs, each once.
cd /home/user/workspace/ste-pairs
D=out/work/near/play/gate6
HEAD=$(git rev-parse HEAD); TREE=$(git rev-parse HEAD^{tree})
free_mb() { df -m /home/user | tail -1 | awk '{print $4}'; }
echo $(free_mb) > $D/least.txt
( while [ ! -f $D/DONE ]; do f=$(free_mb); l=$(cat $D/least.txt); [ "$f" -lt "$l" ] && echo $f > $D/least.txt; sleep 2; done ) &
{
  echo "WHO scenes_near_builder"
  echo "HEAD $HEAD (main, detached, clean: $(git status --short | grep -v '^?? node_modules$' | wc -l) changed or stray file(s) beside the node_modules link); TREE $TREE"
  echo "FREE DISK BEFORE THE BUILD $(free_mb) MB; memory disk (/dev/shm) free $(df -m /dev/shm | tail -1 | awk '{print $4}') MB; memory available $(free -m | awk 'NR==2 {print $7}') MB"
  echo "STARTED $(TZ=America/Boise date)"
  echo "COMMAND npm run build -- --mode working"
} > $D/00-build.log
s0=$(date +%s)
npm run build -- --mode working >> $D/00-build.log 2>&1
brc=$?
( cd dist && find . -type f | sed 's|^\./||' | LC_ALL=C sort > ../$D/plain-list-names.txt && xargs -d '\n' sha256sum < ../$D/plain-list-names.txt > ../$D/plain-list-sums.txt )
{
  echo "RC $brc"; echo "SECONDS $(( $(date +%s) - s0 ))"
  echo "FILES IN THE BUILT FOLDER $(wc -l < $D/plain-list-names.txt)"
  echo "SHA256 OF THE PLAIN LIST (sha256sum of every file, by name in C order) $(sha256sum < $D/plain-list-sums.txt | cut -d' ' -f1)"
  echo "SHA256 OF THE NAMES ALONE $(sha256sum < $D/plain-list-names.txt | cut -d' ' -f1)"
  echo "AUDIO FILES IN IT (ogg, mp3, wav, m4a, opus, flac, aac, webm) $(grep -ciE '\.(ogg|mp3|wav|m4a|opus|flac|aac|webm)$' $D/plain-list-names.txt); names holding the word audio or sound: $(grep -ciE 'audio|sound' $D/plain-list-names.txt)"
  echo "FREE DISK AT THE END $(free_mb) MB; LEAST $(cat $D/least.txt) MB"
  echo "ENDED $(TZ=America/Boise date)"
} >> $D/00-build.log
: > $D/table.tsv; : > $D/reds.txt
if [ "$brc" != "0" ]; then echo "STOPPED: the build's RC $brc" > $D/STOPPED; echo "DONE $(TZ=America/Boise date)" > $D/DONE; exit 1; fi
while read -r n f listed; do
  free=$(free_mb); mem=$(free -m | awk 'NR==2 {print $7}')
  if [ "$free" -lt 600 ]; then echo "STOPPED before $f: free disk $free MB is under the floor of 600 MB" > $D/STOPPED; echo "DONE $(TZ=America/Boise date)" > $D/DONE; exit 1; fi
  log=$D/$n-$(echo "$f" | tr '/' '_').log
  {
    echo "WHO scenes_near_builder"
    echo "HEAD $HEAD (main, detached, clean); TREE $TREE"
    echo "BUILD npm run build -- --mode working, once, RC $brc (00-build.log); the build's mode: working"
    echo "PROOF SWITCH (the address word catchup) off: no switch and no variable set by the runner; the file's own text holds the word catchup on $(grep -ci 'catchup' "$f") line(s)"
    echo "FILE $n of tests/SLOW-SET.txt: $f (listed $listed s); free disk $free MB; memory disk free $(df -m /dev/shm | tail -1 | awk '{print $4}') MB; memory available $mem MB"
    echo "STARTED $(TZ=America/Boise date)"
    echo "COMMAND npm test -- $f"
  } > $log
  s0=$(date +%s)
  npm test -- "$f" >> $log 2>&1 < /dev/null
  rc=$?
  secs=$(( $(date +%s) - s0 ))
  { echo "RC $rc"; echo "SECONDS $secs"; echo "FREE DISK AT THE END $(free_mb) MB; LEAST SO FAR $(cat $D/least.txt) MB; memory available $(free -m | awk 'NR==2 {print $7}') MB"; echo "ENDED $(TZ=America/Boise date)"; } >> $log
  count=$(sed 's/\x1b\[[0-9;]*m//g' $log | grep -E "^\s+Tests\s" | tail -1 | sed 's/^\s*//')
  printf '%s\t%s\t%s\t%s\t%s\n' "$n" "$f" "$rc" "$count" "$secs" >> $D/table.tsv
  [ "$rc" != "0" ] && echo "$n $f RC $rc" >> $D/reds.txt
done <<'LIST'
27 tests/scenes/hands-on.test.ts 33
55 tests/hands/route-emulator.test.mjs 833
LIST
echo "DONE $(TZ=America/Boise date)" > $D/DONE
