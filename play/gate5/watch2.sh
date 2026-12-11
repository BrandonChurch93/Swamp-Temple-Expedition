#!/bin/bash
D=/home/user/workspace/ste-pairs/out/work/near/play/gate5
while [ ! -f $D/DONE2 ]; do
  f=$(df -m /home/user | tail -1 | awk '{print $4}')
  l=$(cat $D/least2.txt 2>/dev/null || echo 999999)
  [ "$f" -lt "$l" ] && echo $f > $D/least2.txt
  sleep 2
done
