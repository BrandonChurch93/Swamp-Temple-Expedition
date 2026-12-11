#!/bin/bash
# Near's slice of the slow set on the candidate 2ef19f1c0 (n4110, n4113): files 16 to 49, then 55, of tests/SLOW-SET.txt, each once, in the list's order.
cd /home/user/workspace/ste-pairs
D=out/work/near/play/slow2
HEAD=$(git rev-parse HEAD); TREE=$(git rev-parse HEAD^{tree})
: > $D/table.tsv; : > $D/reds.txt
while IFS=$'\t' read -r n f listed; do
  free=$(df -m /home/user | tail -1 | awk '{print $4}')
  mem=$(free -m | awk 'NR==2 {print $7}')
  if [ "$free" -lt 600 ]; then echo "STOPPED before file $n $f: free disk $free MB is under the floor of 600 MB" > $D/STOPPED; break; fi
  if [ "$n" = "55" ] && { [ "$free" -lt 1400 ] || [ "$mem" -lt 2500 ]; }; then echo "STOPPED before file 55: free disk $free MB (wanted 1400), memory available $mem MB (wanted 2500)" > $D/STOPPED; break; fi
  log=$D/$n-$(echo "$f" | tr '/' '_').log
  {
    echo "WHO scenes_near_builder"
    echo "HEAD $HEAD (main, detached, clean); TREE $TREE"
    echo "BUILD npm run build -- --mode working, once, RC 0 (00-build.log); the build's mode: working"
    echo "PROOF SWITCH (the address word catchup) off: no switch and no variable set by the runner; the file's own text holds the word catchup on $(grep -ci 'catchup' "$f") line(s)"
    echo "FILE $n of tests/SLOW-SET.txt: $f (listed $listed s); free disk $free MB; memory available $mem MB"
    echo "STARTED $(TZ=America/Boise date)"
    echo "COMMAND npm test -- $f"
  } > $log
  s0=$(date +%s)
  npm test -- "$f" >> $log 2>&1
  rc=$?
  secs=$(( $(date +%s) - s0 ))
  { echo "RC $rc"; echo "SECONDS $secs"; echo "FREE DISK AT THE END $(df -m /home/user | tail -1 | awk '{print $4}') MB; LEAST SO FAR $(cat $D/least.txt) MB; memory available $(free -m | awk 'NR==2 {print $7}') MB"; echo "ENDED $(TZ=America/Boise date)"; } >> $log
  count=$(sed 's/\x1b\[[0-9;]*m//g' $log | grep -E "^\s+Tests\s" | tail -1 | sed 's/^\s*//')
  printf '%s\t%s\t%s\t%s\t%s\n' "$n" "$f" "$rc" "$count" "$secs" >> $D/table.tsv
  [ "$rc" != "0" ] && echo "$n $f RC $rc" >> $D/reds.txt
done < $D/slice.tsv
echo "DONE $(TZ=America/Boise date)" > $D/DONE
