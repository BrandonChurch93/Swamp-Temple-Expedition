#!/bin/bash
# The least free disk, sampled every 2 s, kept in least.txt (MB).
D=/home/user/workspace/ste-pairs/out/work/near/play/slow4
while [ ! -f $D/WATCH-END ]; do
  f=$(df -m /home/user | tail -1 | awk '{print $4}')
  l=$(cat $D/least.txt 2>/dev/null || echo 999999)
  [ "$f" -lt "$l" ] && echo $f > $D/least.txt
  sleep 2
done
