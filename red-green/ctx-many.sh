#!/bin/bash
# n3940: the case of the context taken and given back between two frames, alone, several times on each head named.
# usage, from inside wt-play: bash ../scratch/ctx-many.sh <done name> <times> <head>:<log name> [...]
done_name="$1"; times="$2"; shift 2
for pair; do  # every head:log pair given
  head="${pair%%:*}"; log="${pair##*:}"
  git checkout -q --detach "$head" || exit 9
  for n in $(seq 1 "$times"); do
    PAGE_PART=faults bash ../red-green/runlog-here.sh "../red-green/$log-$n.txt" "n3940: the case of a context taken and given back between two frames, alone, run $n of $times on $head" npx vitest run tests/core/page.test.mjs -t "counts a context that was taken and given back between two frames" > /dev/null 2>&1
  done
done
echo done > "../red-green/$done_name.txt"
