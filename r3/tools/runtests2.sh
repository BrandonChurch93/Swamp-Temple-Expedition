#!/bin/bash
cd /home/user/prep/q2-wt
: > /tmp/tests.log
for f in "$@"; do
  r=$(npx vitest run $f 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | rg "^\s+Tests " | tr -s ' ')
  echo "$f :$r" >> /tmp/tests.log
done
echo done >> /tmp/tests.log
