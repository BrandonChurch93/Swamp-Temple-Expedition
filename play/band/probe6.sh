#!/bin/bash
cd /home/user/workspace/ste-pairs
until [ -f /home/user/workspace/ste/out/work/near/band/probe5.done ]; do sleep 5; done
{ echo "WHO scenes_near_builder"; echo "HEAD d67d8569092bb61f3da1780f36d3dcb621ba5464 (built: /home/user/workspace/ste-pairs/out/work/near/band/dist-before)"; echo "COMMAND node out/work/near/band/probe6.mjs /home/user/workspace/ste/out/work/near/band/probe6-before.json d67d8569092bb61f3da1780f36d3dcb621ba5464 /home/user/workspace/ste-pairs/out/work/near/band/dist-before"; echo "START $(TZ=America/Boise date)"
  node out/work/near/band/probe6.mjs /home/user/workspace/ste/out/work/near/band/probe6-before.json d67d8569092bb61f3da1780f36d3dcb621ba5464 /home/user/workspace/ste-pairs/out/work/near/band/dist-before 2>&1; echo "RC $?"; echo "END $(TZ=America/Boise date)"; } > /home/user/workspace/ste/out/work/near/band/probe6-before.log 2>&1
echo "ALL-DONE $(TZ=America/Boise date)" > /home/user/workspace/ste/out/work/near/band/probe6.done
