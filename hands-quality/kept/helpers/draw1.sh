#!/bin/sh
# usage: draw1.sh <worktree> <view> <tier> <out png relative to worktree>   one still, redrawn once if it comes black
W=$1; V=$2; T=$3; O=$4
mkdir -p "$W/$(dirname $O)"
for n in 1 2; do
  (cd $W && npm run still -- --scene world --view $V --tier $T --width 1280 --height 720 --out $O > "$W/${O%.png}.log" 2>&1)
  m=$(magick "$W/$O" -format "%[fx:mean]" info: 2>/dev/null)
  [ -n "$m" ] && [ "$m" != "0" ] && break
  echo "black or missing, try $n: $V $T" >> /tmp/draw1.black
done
