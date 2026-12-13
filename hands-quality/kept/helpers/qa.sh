#!/bin/sh
# queue A: a build of round 1's head, its thirteen other views at rough, landing and alligator at preview
R=/home/user/workspace/r1-wt; C=/home/user/workspace/Swamp-Temple-Expedition
cd $C && git worktree add --detach $R 460b8647a9919f73edd3e1a828d46bd97fc5f4f6 >/tmp/qa.log 2>&1
ln -s $C/node_modules $R/node_modules
(cd $R && npm run build >>/tmp/qa.log 2>&1) || { echo buildfail > /tmp/qa.done; exit 1; }
for v in landing alligator; do sh /home/user/workspace/hq/draw1.sh $R $v.test preview out/work/hq/preview/$v.test.png; done
echo previews > /tmp/qa.prev
for v in landing alligator boardwalk crossing causeway gate sideroom heart escape flooded logrun roots spider; do sh /home/user/workspace/hq/draw1.sh $R $v.test rough out/work/hq/rough/$v.test.png; done
echo done > /tmp/qa.done
