#!/bin/bash
# warm-trial.sh <name>: a trial of the light of the spider's hall, for the builder's own eye and for an ask (not stills for judging):
# the site built from the tree as it lies, then two rough stills, 1360 by 765: spider.test (beside S08) and roots.test (beside S07).
# To out/work/creatures/sp1/trial/<name>-spider.png and <name>-roots.png. Unmarked.
S=/home/user/workspace/ste; W=$S/out/work/creatures; R=$W/flood/runlog.sh; N=$1; cd $S
echo running > /dev/shm/sp1/trial/$N.rc
bash $R $W/sp1/log/trial-$N.log npm run build
for V in spider roots; do
  bash $R $W/sp1/log/trial-$N-$V.log npm run still -- --scene world --view $V.test --tier rough --width 1360 --height 765 --out out/work/creatures/sp1/trial/$N-$V.png
done
if [ -s out/work/creatures/sp1/trial/$N-spider.png ] && [ -s out/work/creatures/sp1/trial/$N-roots.png ]; then echo done > /dev/shm/sp1/trial/$N.rc; else echo failed > /dev/shm/sp1/trial/$N.rc; fi
