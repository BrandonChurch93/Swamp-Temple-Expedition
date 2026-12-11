#!/bin/bash
# Near's file of the seven more of the light gate (n4206): tests/scenes/hands-on.test.ts once, on the tree and the build of n4204.
cd /home/user/workspace/ste-pairs
D=out/work/near/play/gate5
HEAD=$(git rev-parse HEAD); TREE=$(git rev-parse HEAD^{tree})
n=31; f=tests/scenes/hands-on.test.ts; listed=33
free=$(df -m /home/user | tail -1 | awk '{print $4}'); mem=$(free -m | awk 'NR==2 {print $7}')
if [ "$free" -lt 600 ]; then echo "STOPPED before $f: free disk $free MB is under the floor of 600 MB" > $D/STOPPED; echo "DONE $(TZ=America/Boise date)" > $D/DONE2; exit 1; fi
log=$D/$n-$(echo "$f" | tr '/' '_').log
{
  echo "WHO scenes_near_builder"
  echo "HEAD $HEAD (main, detached, clean); TREE $TREE"
  echo "BUILD the build of n4204, untouched: npm run build -- --mode working, once, RC 0 (00-build.log); the build's mode: working; its plain list read again before this file, sha256 $(sha256sum < $D/plain-list-sums-2.txt | cut -d' ' -f1), the same lines as then"
  echo "PROOF SWITCH (the address word catchup) off: no switch and no variable set by the runner; the file's own text holds the word catchup on $(grep -ci 'catchup' "$f") line(s)"
  echo "FILE $n of tests/SLOW-SET.txt: $f (listed $listed s); free disk $free MB; memory disk free $(df -m /dev/shm | tail -1 | awk '{print $4}') MB; memory available $mem MB"
  echo "STARTED $(TZ=America/Boise date)"
  echo "COMMAND npm test -- $f"
} > $log
echo $free > $D/least2.txt
s0=$(date +%s)
npm test -- "$f" >> $log 2>&1
rc=$?
secs=$(( $(date +%s) - s0 ))
{ echo "RC $rc"; echo "SECONDS $secs"; echo "FREE DISK AT THE END $(df -m /home/user | tail -1 | awk '{print $4}') MB; LEAST $(cat $D/least2.txt) MB; memory available $(free -m | awk 'NR==2 {print $7}') MB"; echo "ENDED $(TZ=America/Boise date)"; } >> $log
count=$(sed 's/\x1b\[[0-9;]*m//g' $log | grep -E "^\s+Tests\s" | tail -1 | sed 's/^\s*//')
printf '%s\t%s\t%s\t%s\t%s\n' "$n" "$f" "$rc" "$count" "$secs" >> $D/table.tsv
[ "$rc" != "0" ] && echo "$n $f RC $rc" >> $D/reds.txt
echo "DONE $(TZ=America/Boise date)" > $D/DONE2
