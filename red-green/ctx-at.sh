#!/bin/bash
# n3935 (3), the search for the landing that brought the red: the tree of wt-play is set to each head named, in
# turn, and the case of the context taken and given back between two frames is run alone on it, once.
# usage, from inside wt-play: bash ../scratch/ctx-at.sh <head>:<log name> [<head>:<log name> ...]
for pair; do  # every head:log pair given
  head="${pair%%:*}"; log="${pair##*:}"
  git checkout -q --detach "$head" || exit 9
  PAGE_PART=faults bash ../red-green/runlog-here.sh "../red-green/$log.txt" "n3935 (3): the case of a context taken and given back between two frames, alone, on $head" npx vitest run tests/core/page.test.mjs -t "counts a context that was taken and given back between two frames" > /dev/null 2>&1
done
echo done > "../red-green/ctx-at-done.txt"
