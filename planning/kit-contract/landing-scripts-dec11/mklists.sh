#!/bin/bash
# scratch: writes tests/QUICK-SET.txt and tests/SLOW-SET.txt from the index's test files (lead-2015, 5; lead-2036, 6). No commit here.
cd /home/user/workspace/swamp_build/Swamp-Temple-Expedition || exit 1
R=out/work/in/root
ALL=$(git ls-files | grep -E "^(src/.*\.test\.ts|tests/.*\.test\.(ts|mjs))$" | sort)
{ cat $R/slow-38.txt $R/slow-add.txt; [ -f $R/slow-more.txt ] && cat $R/slow-more.txt; } | awk '!s[$1]++' > /tmp/slow-all.txt
{ echo "# The slow set: test files that take 20 s or more, each with its measured seconds. One file a line: path, seconds, s."
  echo "# A file stands here only with measured seconds; it runs beside a landing when its builder names it for the changed code, and with the whole suite on each packet's head."
  echo "# Seconds: perform's whole run on c7cea4436 (Dec 10, 2026), and for files newer than that run the deputy's single runs in the lead's clone."
  echo "# Every test file stands in this list or in tests/QUICK-SET.txt; a file in neither fails the gate beside a landing. No file leaves either list without the lead's word."
  while read p rest; do echo "$ALL" | grep -q -x "$p" && echo "$p $rest"; done < /tmp/slow-all.txt; } > tests/SLOW-SET.txt
{ echo "# The quick set: the gate beside each group of landings, run whole. One test file a line."
  echo "# Every test file not in tests/SLOW-SET.txt stands here. It only grows; no file leaves it without the lead's word."
  echo "$ALL" | grep -v -x -f <(grep -v '^#' tests/SLOW-SET.txt | awk '{print $1}'); } > tests/QUICK-SET.txt
echo "lists: all $(echo "$ALL" | wc -l), quick $(grep -vc '^#' tests/QUICK-SET.txt), slow $(grep -vc '^#' tests/SLOW-SET.txt)"
