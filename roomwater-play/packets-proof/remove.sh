#!/bin/bash
# The step of n4870: packet2 and packet3 taken off by git worktree remove, no --force, each only when the
# conditions (1), (2), (3) read true in the same minute. A condition that fails, or git refusing: stop, nothing more.
cd /home/user/workspace; export GIT_OPTIONAL_LOCKS=0
C=/home/user/workspace/Swamp-Temple-Expedition
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { echo "work $(df -m / | awk 'END{print $4}') MB, memory disk $(df -m /dev/shm | awk 'END{print $4}') MB"; }
echo "START $(now) MST; free: $(free)"
echo "branches of the clone before: $(git -C $C for-each-ref refs/heads | wc -l); worktrees: $(git -C $C worktree list | wc -l)"
git -C $C for-each-ref refs/heads | sha256sum | cut -c1-64 > /tmp/refs-before.txt
for p in packet2 packet3; do
  T=/home/user/workspace/$p
  echo "== $T, $(now) MST"
  [ -f $T/.git ] || { echo "STOP: $T/.git is no file: not a worktree"; exit 1; }
  head=$(git -C $T rev-parse HEAD); bytes=$(du -sb $T | cut -f1)
  echo "head $head; bytes $bytes; free before: $(free)"
  lines=$(git -C $T status --porcelain | wc -l); ch=$(git -C $T status --porcelain | grep -vc '^??'); un=$(git -C $T status --porcelain | grep -c '^??')
  echo "(1) status --porcelain: $lines lines; changed $ch; untracked $un"
  [ "$lines" = 0 ] || { echo "STOP: (1) fails"; exit 1; }
  others=$(git -C $T ls-files --others | grep -v '^dist/' | grep -vc '^node_modules/'); ign=$(git -C $T status --porcelain --ignored | tr '\n' ' ')
  newer=$(find $T -newer $C/out/work/packets-proof/twins-$p.txt | wc -l)
  echo "(2) not held by git: $ign; files outside dist/ and node_modules/: $others; out/work: $([ -e $T/out/work ] && echo there || echo none); files changed since the sha256 reading of 6:28 PM: $newer"
  [ "$others" = 0 ] && [ "$ign" = "!! dist/ !! node_modules/ " ] && [ ! -e $T/out/work ] && [ "$newer" = 0 ] || { echo "STOP: (2) fails"; exit 1; }
  procs=0; for d in /proc/[0-9]*; do pid=$(basename $d); [ "$pid" = "$$" ] && continue; if { readlink $d/cwd; tr '\0' ' ' < $d/cmdline; ls -l $d/fd 2>/dev/null; } 2>/dev/null | grep -q "workspace/$p"; then procs=$((procs+1)); echo "   process $pid: $(tr '\0' ' ' < $d/cmdline | cut -c1-120)"; fi; done
  lo=$(lsof +D $T 2>/dev/null | wc -l)
  echo "(3) processes with a folder, command or open file in it: $procs; lsof +D: $lo lines"
  [ "$procs" = 0 ] && [ "$lo" = 0 ] || { echo "STOP: (3) fails"; exit 1; }
  echo "\$ git -C $C worktree remove $T    ($(now) MST)"
  git -C $C worktree remove $T; rc=$?
  echo "RC: $rc; $(now) MST; the path is $([ -e $T ] && echo STILL THERE || echo gone); free after: $(free)"
  [ $rc = 0 ] && [ ! -e $T ] || { echo "STOP: (5) git refused or the tree stands"; exit 1; }
done
echo "branches of the clone after: $(git -C $C for-each-ref refs/heads | wc -l); the same list of branches and heads: $([ "$(git -C $C for-each-ref refs/heads | sha256sum | cut -c1-64)" = "$(cat /tmp/refs-before.txt)" ] && echo yes || echo NO); worktrees: $(git -C $C worktree list | wc -l)"
git -C $C worktree list
echo "END $(now) MST; free: $(free)"
