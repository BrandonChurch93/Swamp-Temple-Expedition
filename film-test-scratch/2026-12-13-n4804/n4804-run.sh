#!/bin/bash
# tools_builder, n4804: tests/tools/film.test.mjs alone in the worktree out/work/n4804/wt. Usage: n4804-run.sh <name>
# <words for the log>. The log names WHO, BRANCH, HEAD, the file's own sum, the state of out/work/tests before and
# after, COMMAND, the output whole, WALL SECONDS, RC. No build, no page, no draw of the world: the frames are made by
# code, 96 by 54 (the head of the test file).
M=/home/user/workspace/Swamp-Temple-Expedition; RAW=$M/out/work/play/n4804-raw; W=$M/out/work/n4804/wt; name=$1; shift
cd $W || exit 9
state() { if [ -d out/work/tests ]; then echo "STANDING, $(ls -A out/work/tests | wc -l) entries in it"; elif [ -e out/work ]; then echo "NOT THERE (out/work is there, out/work/tests is not)"; elif [ -e out ]; then echo "NOT THERE (out/ is there, out/work is not)"; else echo "NOT THERE (the worktree has no out/ at all)"; fi; }
log=$RAW/$name.txt; t0=$(date +%s)
{ echo "WHO: /root/tools_builder, note n4804, the worktree out/work/n4804/wt (sparse; a fresh checkout)"; echo "WHAT: $*"
  echo "BRANCH: $(git branch --show-current)"; echo "HEAD: $(git rev-parse HEAD)"; echo "CHANGED AGAINST HEAD: $(git status --porcelain | wc -l) files"
  echo "tests/tools/film.test.mjs, git's sum of the file as it lies: $(git hash-object tests/tools/film.test.mjs)"
  echo "out/work/tests BEFORE: $(state)"
  echo "FREE MB AT START: work $(( $(stat -f -c '%a*%S' $M) / 1048576 )), memory $(( $(stat -f -c '%a*%S' /dev/shm) / 1048576 ))"
  echo "TIME: $(TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d, %Y')"; echo "COMMAND: npx vitest run tests/tools/film.test.mjs"; echo "---- output"; } > $log
npx vitest run tests/tools/film.test.mjs 2>&1 | sed 's/\x1b\[[0-9;]*m//g' >> $log; rc=${PIPESTATUS[0]}
{ echo "---- end of output"; echo "WALL SECONDS: $(( $(date +%s) - t0 ))"; echo "out/work/tests AFTER: $(state)"; echo "CHANGED AGAINST HEAD AFTER: $(git status --porcelain | wc -l) files"
  echo "FREE MB AT END: work $(( $(stat -f -c '%a*%S' $M) / 1048576 ))"; echo "RC: $rc"; } >> $log
echo "$name RC $rc seconds $(( $(date +%s) - t0 ))" >> $RAW/status.txt
