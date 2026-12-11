#!/bin/bash
# mut.sh <file> <python-replace-old> <new> <test file>: one change, one run, the file put back.
f="$1"; old="$2"; new="$3"; t="$4"
cp "$f" /dev/shm/s1-scratch/mut/keep
python3 - "$f" "$old" "$new" <<'P'
import sys
f,old,new=sys.argv[1:4]; s=open(f).read(); assert s.count(old)==1,(old,s.count(old)); open(f,'w').write(s.replace(old,new))
P
[ $? -eq 0 ] || { cp /dev/shm/s1-scratch/mut/keep "$f"; echo "MUTATION NOT APPLIED"; exit 9; }
TMPDIR=/dev/shm/s1-scratch/tmp timeout 300 env -u SOUND_CREDENTIAL unshare -rn npx vitest run "$t" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "Tests |Test Files " | tr '\n' ' '
cp /dev/shm/s1-scratch/mut/keep "$f"; echo
