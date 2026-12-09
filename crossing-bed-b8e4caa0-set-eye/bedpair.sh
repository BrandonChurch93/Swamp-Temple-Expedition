#!/bin/bash
# Scratch (n3364): one stand-ins and ids pair from a scratch take, one still after the other. $1 = take file (in ste-set), $2 = frame, $3 = name
cd /home/user/workspace/ste-set || exit 1
S=/home/user/workspace/ste/out/work/near/proof/$3.status
mkdir -p out/work/proof
echo "start $(TZ=America/Boise date '+%H:%M:%S') free $(df -m . | tail -1 | awk '{print $4}') MB" > $S
for v in standins ids; do
  timeout 900 npm run still -- --scene world --take $1 --frame $2 --diagnostic $v --tier preview --width 1280 --height 720 --out out/work/proof/$3-$v.png > /home/user/workspace/ste/out/work/near/proof/$3-$v.log 2>&1
  echo "$v $? $(TZ=America/Boise date '+%H:%M:%S')" >> $S
done
echo "free $(df -m . | tail -1 | awk '{print $4}') MB; status $(git status --short | rg -v node_modules | wc -l) changed" >> $S
echo done >> $S
