#!/bin/bash
# no-call-check-2026-12-11.sh: the mended form of no-call-check.sh (note n4215, Dec 11, 2026), which stands
# untouched beside it and is not run. This one reaches for no host and looks no name up: lines 10 to 12 of the
# old one, which asked for the address of the sound service's name, are gone and nothing stands in their place.
# It starts only date, find, sort, tail, wc, stat, cut, python3 and sha256sum, each on this machine's own disk,
# and takes the checkout's folder as its one argument (with none, the folder it is started in).
# It reads the shell's environment and two things on disk. It prints no credential and no word of the service's
# books: counts and yes or no only. Exit 1 where the variable is set; else exit 0, on a clean machine too.
ROOT="${1:-$(pwd)}"
rc=0
echo "no-call-check-2026-12-11, $(TZ=America/Boise date '+%b %-d, %Y, %-I:%M:%S %p MT'), in $ROOT"
if [ -z "${SOUND_CREDENTIAL+x}" ]; then echo "SOUND_CREDENTIAL unset: yes"; else echo "SOUND_CREDENTIAL unset: no"; rc=1; fi
calls="$ROOT/out/work/sound/calls"
if [ -d "$calls" ]; then
  n="$(find "$calls" -type f | wc -l)"
  newest="$(find "$calls" -type f -printf '%TY-%Tm-%Td %TH:%TM:%TS UTC\n' | sort | tail -1)"
  echo "calls folder: $n files; newest file time: ${newest:-none (no file)}; the folder's own time: $(TZ=UTC stat -c '%y' "$calls" | cut -c1-19) UTC"
else
  echo "calls folder: none at out/work/sound/calls in this checkout (no request was ever started from it)"
fi
ledger="$ROOT/audio/LEDGER.csv"
if [ -f "$ledger" ]; then
  rows="$(python3 -c "import csv,sys;print(len(list(csv.DictReader(open(sys.argv[1])))))" "$ledger")"
  echo "ledger: $rows rows; sha256 $(sha256sum "$ledger" | cut -d' ' -f1)"
else
  echo "ledger: none at audio/LEDGER.csv in this checkout"
fi
echo "exit $rc"
exit $rc
