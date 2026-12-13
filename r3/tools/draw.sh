#!/bin/bash
# usage: draw.sh <outdir> <tier> <w> <h> view...
cd /home/user/workspace/Swamp-Temple-Expedition
out=$1; tier=$2; w=$3; h=$4; shift 4
mkdir -p $out
for v in "$@"; do
  s=$(date +%s)
  npm run still -- --scene world --view $v --tier $tier --width $w --height $h --out $out/$v.$tier.png > $out/$v.$tier.log 2>&1
  echo "$v $tier exit $? $(( $(date +%s) - s )) s" >> $out/draw.log
done
echo done >> $out/draw.log
