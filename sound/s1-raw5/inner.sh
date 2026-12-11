#!/bin/bash
# One run of tests/sound as the case of tests/tools/sound-scratch.test.mjs starts it (vitest run tests/sound), alone
# on the machine, with no network and the credential unset; whole seconds and each file's time, from vitest's json.
# Usage: inner.sh <name>   (run in the tree whose time is asked)
N=/dev/shm/s1-scratch/time/$1; export TMPDIR=/dev/shm/s1-scratch/tmp
t0=$(date +%s.%N)
env -u SOUND_CREDENTIAL unshare -rn node node_modules/vitest/vitest.mjs run tests/sound --reporter=json --outputFile=$N.json > $N.out 2>&1; rc=$?
t1=$(date +%s.%N)
python3 - "$N.json" "$rc" "$t0" "$t1" "$(git rev-parse --short=9 HEAD)" <<'P'
import json,sys
d=json.load(open(sys.argv[1])); rc=sys.argv[2]; wall=float(sys.argv[4])-float(sys.argv[3])
rows=[]
for f in d['testResults']:
    rows.append((f['endTime']-f['startTime'],sum((a.get('duration') or 0) for a in f['assertionResults']),f['name'].split('/tests/sound/')[-1],len(f['assertionResults'])))
print('HEAD %s RC %s WALL %.1f s; files %d, cases %d, passed %d'%(sys.argv[5],rc,wall,len(rows),d['numTotalTests'],d['numPassedTests']))
for r in sorted(rows,reverse=True): print('  %6.1f s file, %6.1f s in its cases, %3d cases  %s'%(r[0]/1000,r[1]/1000,r[3],r[2]))
P
