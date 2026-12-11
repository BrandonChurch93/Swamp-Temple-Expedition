#!/bin/bash
cd /home/user/workspace/ste-pairs
for which in before after; do
  head=$([ $which = before ] && echo d67d8569092bb61f3da1780f36d3dcb621ba5464 || echo 98357acf572c69a5df896203b635d6f181d56e20)
  { echo "WHO scenes_near_builder"; echo "HEAD $head (built: /home/user/workspace/ste-pairs/out/work/near/band/dist-$which)"; echo "COMMAND node out/work/near/band/probe5.mjs /home/user/workspace/ste/out/work/near/band/probe5-$which.json $head /home/user/workspace/ste-pairs/out/work/near/band/dist-$which"; echo "START $(TZ=America/Boise date)"; df -m /home/user/workspace | tail -1 | awk '{print "FREE-MB-BEFORE", $4}'
    node out/work/near/band/probe5.mjs /home/user/workspace/ste/out/work/near/band/probe5-$which.json $head /home/user/workspace/ste-pairs/out/work/near/band/dist-$which 2>&1; echo "RC $?"; echo "END $(TZ=America/Boise date)"; } > /home/user/workspace/ste/out/work/near/band/probe5-$which.log 2>&1
done
echo "ALL-DONE $(TZ=America/Boise date)" > /home/user/workspace/ste/out/work/near/band/probe5.done
