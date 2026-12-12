#!/bin/bash
# run.sh from to: tools' five steps of the deputy's note n4500 in this tree, each alone, in order; each one's whole
# output (both streams) to a file of its own; rc and seconds to times.txt. Stops at the first step that is not rc 0.
cd /home/user/workspace/five-762b56eea; o=out/work/five
step() { n=$1; shift; f=$(df -m --output=avail . | tail -1); [ "$f" -ge 600 ] || { echo "step $n NOT STARTED: $f MB free" >> $o/times.txt; return 9; }
  s=$(date +%s); echo "step $n START $(TZ=America/Boise date '+%-I:%M:%S %p') free work $f MB, memory disk $(df -m --output=avail /dev/shm | tail -1) MB: $*" >> $o/times.txt
  "$@" > $o/step$n.txt 2>&1; rc=$?; e=$(date +%s)
  echo "step $n END rc $rc seconds $((e-s)) $(TZ=America/Boise date '+%-I:%M:%S %p') head $(git rev-parse HEAD) changed $(git status --porcelain --untracked-files=no | wc -l)" >> $o/times.txt; return $rc; }
for n in $(seq $1 $2); do
  case $n in
    1) step 1 npm run build ;;
    2) step 2 npm run -s perform -- --take whole ;;
    3) step 3 npm run -s walk -- --inputs out/work/takes/whole.inputs.json ;;
    4) step 4 npm run -s take -- --file out/work/walk/whole.inputs.take.json ;;
    5) step 5 npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90 --name ask77 ;;
  esac || { echo "STOPPED at step $n" >> $o/times.txt; break; }
done
echo ALLDONE >> $o/times.txt
