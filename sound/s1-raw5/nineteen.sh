#!/bin/bash
# The 19 quick files with sound in the name, with no network and the credential unset, as `npm test -- <files>` runs
# them, with vitest's json beside; the time of tests/tools/sound-scratch.test.mjs and of its case is printed.
# Usage: nineteen.sh <name> [words in front, e.g. "taskset -c 0,1"] [words behind, e.g. "--maxWorkers=2"]
N=/dev/shm/s1-scratch/time/$1; export TMPDIR=/dev/shm/s1-scratch/tmp
t0=$(date +%s.%N)
$2 env -u SOUND_CREDENTIAL unshare -rn npm test -- $(cat /dev/shm/s1-scratch/time/nineteen.txt) --reporter=json --outputFile=$N.json $3 > $N.out 2>&1; rc=$?
t1=$(date +%s.%N)
python3 - "$N.json" "$rc" "$t0" "$t1" "$(git rev-parse --short=9 HEAD)" "$2 | $3" <<'P'
import json,sys
d=json.load(open(sys.argv[1])); wall=float(sys.argv[4])-float(sys.argv[3])
f=[x for x in d['testResults'] if x['name'].endswith('sound-scratch.test.mjs')][0]
c=[a for a in f['assertionResults'] if a['title'].startswith('are gone after a run')][0]
print('HEAD %s [%s] RC %s WALL %.1f s; files %d (%d failed); cases %d of %d; sound-scratch file %.1f s, its case %.1f s (%s), room %.1f s'%(sys.argv[5],sys.argv[6],sys.argv[2],wall,d['numTotalTestSuites'] and len(d['testResults']),d['numFailedTestSuites'],d['numPassedTests'],d['numTotalTests'],(f['endTime']-f['startTime'])/1000,(c.get('duration') or 0)/1000,c['status'],120-(c.get('duration') or 0)/1000))
P
