#!/bin/bash
# The kept take of the head, by perform's three lines (n4183). Nothing is removed.
cd /home/user/workspace/ste || exit 9
L=/home/user/workspace/ste/out/work/creatures/prev06/log
now() { TZ=America/Boise date '+%-I:%M:%S %p %b %-d'; }
for step in "perform -- --take whole" "walk -- --inputs out/work/takes/whole.inputs.json" "take -- --file out/work/takes/whole.take.json"; do
  n=$(echo "$step" | cut -d' ' -f1)
  { echo "WHEN $(now)"; echo "HEAD $(git rev-parse HEAD)"; echo "COMMAND npm run $step"; npm run $step; rc=$?; echo "RC $rc"; echo "END $(now)"; } > $L/take-$n.log 2>&1
  if [ "$rc" != 0 ]; then echo "$n RC $rc" > $L/take.rc; exit 1; fi
done
echo "all RC 0" > $L/take.rc
