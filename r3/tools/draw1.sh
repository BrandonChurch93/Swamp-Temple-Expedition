#!/bin/bash
# usage: draw1.sh <tree> <outdir> <tier> <w> <h> view...   one still after another, never two
cd $1; out=$2; tier=$3; w=$4; h=$5; shift 5
mkdir -p $out
if pgrep -f "tools/still.mjs" > /dev/null; then echo "REFUSED: a still runs" >> $out/draw.log; exit 1; fi
for v in "$@"; do
  s=$(date +%s)
  npm run still -- --scene world --view $v --tier $tier --width $w --height $h --out $out/$v.$tier.png > $out/$v.$tier.log 2>&1
  echo "$v $tier exit $? $(( $(date +%s) - s )) s" >> $out/draw.log
done
echo done >> $out/draw.log
