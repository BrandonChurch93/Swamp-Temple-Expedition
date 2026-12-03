#!/bin/sh
# Working renders of the machete with its sheath and of the lantern, each beside its picture (no mark drawn).
#   sh pipeline/blender/hands/render-tools.sh <blender> <folder> [more flags for tools.py, e.g. --sheets <folder>/model]
set -e
BLENDER="$1"; OUT="$2"; shift 2
HERE="$(dirname "$0")"; ROOT="$HERE/../../.."
mkdir -p "$OUT"
"$BLENDER" -b --python "$HERE/tools.py" -- --render "$OUT" --out "$OUT/model" "$@" 2>&1 | grep -E "^(TOOLS|Error|Traceback|  File|[A-Za-z]*Error)" || true
for thing in machete lantern; do
  KEY="$(python3 -c "import json,sys; c=json.load(open(sys.argv[1])); t=json.load(open(sys.argv[2])); v=c
for k in t['config'][sys.argv[3]+'Picture'].split('.'): v=v[k]
print(c[t['config']['keys']][v]['file'])" "$ROOT/config/showcase.json" "$HERE/tools.json" "$thing")"
  H="$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['render']['height'])" "$HERE/tools.json")"
  ffmpeg -v error -y -i "$ROOT/$KEY" -i "$OUT/$thing.png" -filter_complex "[0]scale=-2:$H[a];[a][1]hstack=inputs=2" "$OUT/beside-$thing.png"
done
# with sheets: the check of the sheets against the files that wear them (no Blender); a fault ends the script
case " $* " in *" --sheets "*) python3 "$HERE/check-sheets.py" "$OUT/model";; esac
