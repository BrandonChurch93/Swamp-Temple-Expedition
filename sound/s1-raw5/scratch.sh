#!/bin/bash
# One run of tests/tools/sound-scratch.test.mjs alone, with no network and the credential unset: the file's whole
# time and the time of the case that starts tests/sound inside itself; the room is 120 s less that case's time.
# Usage: scratch.sh <name>   (run in the tree whose time is asked)
N=/dev/shm/s1-scratch/time/$1; export TMPDIR=/dev/shm/s1-scratch/tmp
env -u SOUND_CREDENTIAL unshare -rn node node_modules/vitest/vitest.mjs run tests/tools/sound-scratch.test.mjs --reporter=json --outputFile=$N.json > $N.out 2>&1; rc=$?
python3 - "$N.json" "$rc" "$(git rev-parse --short=9 HEAD)" <<'P'
import json,sys
d=json.load(open(sys.argv[1])); f=d['testResults'][0]
c=[a for a in f['assertionResults'] if a['title'].startswith('are gone after a run')][0]
print('HEAD %s RC %s; cases %d of %d; file %.1f s; the case that runs tests/sound %.1f s; room under 120 s: %.1f s'%(sys.argv[3],sys.argv[2],d['numPassedTests'],d['numTotalTests'],(f['endTime']-f['startTime'])/1000,c['duration']/1000,120-c['duration']/1000))
P
