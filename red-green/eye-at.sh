#!/bin/bash
# One step of the search for the landing that brought the black pixel (n3913): the tree of wt-play is set to a
# head of main's own line, the light site of the tests is built from it into /dev/shm, and the case's steps are
# run on it once (page-eye-no-size.mjs). usage, from inside wt-play: bash ../scratch/eye-at.sh <head> <log name>
set -u
git checkout -q --detach "$1" || exit 9
node node_modules/vite/bin/vite.js build --config tests/core/light-page/vite.config.ts --outDir /dev/shm/light-dist --emptyOutDir --logLevel error --bypass-lock > "../red-green/$2-build.txt" 2>&1
echo "build rc $?" >> "../red-green/$2-build.txt"
bash ../red-green/runlog-here.sh "../red-green/$2.txt" "the case's steps on the light site built from $1: the eye's pixels of 0,0,0" node ../scratch/page-eye-no-size.mjs /dev/shm/light-dist 1 > /dev/null 2>&1
echo done > "../red-green/$2-done.txt"
