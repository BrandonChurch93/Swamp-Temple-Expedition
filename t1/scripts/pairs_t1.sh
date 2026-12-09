#!/bin/bash
# n3424 (the deputy, 6:41 AM MT, Dec 9): film pairs of judged rows for turn 1 (the creatures' take), a proof under rule C.
# $1 side (A = before, B = after), $2 the full head, $3 build|nobuild, $4.. the rows (views).
# ONE scratch worktree /home/user/workspace/ste-pairs, detached at the named head; no source, config or test is changed;
# nothing is committed. The still's command, the same for both stills of a row (the build's own, film tier, no size:
# the tool takes the judged row's own size):   npm run still -- --scene world --view <row> --tier film
# One draw at a time. Free disk: 600 MB before a draw, the draw is stopped under 300 MB; each draw's line carries its least figure.
W=/home/user/workspace/ste-pairs; R=/home/user/workspace/ste; O=$R/out/work/near/pairs/t1; side=$1; sha=$2; build=$3; shift 3
mkdir -p $O/$side; S=$O/$side.status; export TZ=America/Boise
free() { df -m /home/user/workspace | tail -1 | awk '{print $4}'; }
echo "start side $side head $sha at $(date '+%H:%M:%S') free $(free) MB" >> $S
if [ ! -d $W ]; then
  git -C $R worktree add -q --detach $W $sha >> $O/$side/setup.log 2>&1 || { echo "worktree rc 1" >> $S; echo done >> $S; exit 1; }
  ln -s ../ste/node_modules $W/node_modules
fi
cd $W || { echo "no worktree" >> $S; echo done >> $S; exit 1; }
if [ "$build" = build ]; then
  git checkout -q --detach $sha >> $O/$side/setup.log 2>&1; echo "checkout rc $?" >> $S
  b0=$(date +%s); npm run build > $O/$side/build.log 2>&1; echo "build rc $? seconds $(( $(date +%s) - b0 )) free $(free) MB" >> $S
fi
echo "head $(git rev-parse HEAD) status [$(git status --porcelain | tr '\n' ';')]" >> $S
[ "$(git rev-parse HEAD)" = "$sha" ] || { echo "head is not the named head" >> $S; echo done >> $S; exit 1; }
for v in "$@"; do
  f=$(free); if [ "$f" -lt 600 ]; then echo "$v NOT DRAWN: free $f MB under 600" >> $S; continue; fi
  rm -rf out/work/stills; echo $f > $O/$side/$v.least
  CMD="npm run still -- --scene world --view $v --tier film"
  { echo "command (from the worktree $W at $sha): $CMD"; echo "start $(date '+%H:%M:%S') free $f MB"; } > $O/$side/$v.log
  t0=$(date +%s); h0=$(date '+%H:%M:%S')
  $CMD >> $O/$side/$v.log 2>&1 & p=$!
  while kill -0 $p 2>/dev/null; do
    n=$(free); [ "$n" -lt "$(cat $O/$side/$v.least)" ] && echo $n > $O/$side/$v.least
    if [ "$n" -lt 300 ]; then pkill -P $p; kill $p; echo "$v STOPPED: free $n MB under 300" >> $S; fi
    sleep 5
  done
  wait $p; rc=$?; t1=$(date +%s); h1=$(date '+%H:%M:%S')
  echo "end $h1 rc $rc seconds $((t1-t0)) least free $(cat $O/$side/$v.least) MB" >> $O/$side/$v.log
  if [ $rc -eq 0 ]; then cp out/work/stills/* $O/$side/ 2>> $O/$side/$v.log; fi
  echo "$v rc $rc start $h0 end $h1 seconds $((t1-t0)) least free $(cat $O/$side/$v.least) MB files [$(ls out/work/stills 2>/dev/null | tr '\n' ' ')]" >> $S
done
echo done >> $S
