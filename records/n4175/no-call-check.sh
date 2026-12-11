#!/bin/bash
# no-call-check.sh: run before every working step on sound (note n4175). It makes no request to
# any host: it reads the shell's environment, looks the service's name up, and reads two things on
# disk. It prints no handle, no key and no word of an account: counts and yes or no only.
# Exit 1 where the variable is set, or where the name of the service does not look up as 0.0.0.0.
ROOT="${1:-$(git rev-parse --show-toplevel 2>/dev/null || pwd)}"
rc=0
echo "no-call-check, $(TZ=America/Boise date '+%b %-d, %Y, %-I:%M:%S %p MT'), in $ROOT"
if [ -z "${SOUND_CREDENTIAL+x}" ]; then echo "SOUND_CREDENTIAL unset: yes"; else echo "SOUND_CREDENTIAL unset: no"; rc=1; fi
line="$(getent hosts api.elevenlabs.io)"
echo "getent hosts api.elevenlabs.io: ${line:-no answer}"
case "$line" in "0.0.0.0 "*) echo "the name looks up as 0.0.0.0: yes";; *) echo "the name looks up as 0.0.0.0: no"; rc=1;; esac
calls="$ROOT/out/work/sound/calls"
if [ -d "$calls" ]; then
  n="$(find "$calls" -type f | wc -l)"
  newest="$(find "$calls" -type f -printf '%TY-%Tm-%Td %TH:%TM:%TS UTC\n' | sort | tail -1)"
  echo "calls folder: $n files; newest file time: ${newest:-none (no file)}; the folder's own time: $(TZ=UTC stat -c '%y' "$calls" | cut -c1-19) UTC"
else
  echo "calls folder: none at out/work/sound/calls in this checkout (no request was ever started from it)"
fi
ledger="$ROOT/audio/LEDGER.csv"
rows="$(python3 -c "import csv,sys;print(len(list(csv.DictReader(open(sys.argv[1])))))" "$ledger")"
echo "ledger: $rows rows; sha256 $(sha256sum "$ledger" | cut -d' ' -f1)"
echo "exit $rc"
exit $rc
