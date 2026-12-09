# Scratch draws for the door's disc (n3347 point 2), in out/work/wt-far2 at a given ref; all of it is thrown away after:
#   bash scratch-disc.sh <ref to check out> <label: main|far>
# Three stills, one at a time, preview tier, 1280x720, PNG, unmarked: stand-ins and ids at the last frame of the scratch take
# (the disc fitted, the door shut), and the gate's judged view plain (for the same-pixels proof by sha256).
S=/home/user/workspace/ste
cd $S/out/work/wt-far2 || exit 9
echo "disk before: $(df -m --output=avail /home/user/workspace | tail -1) MB"
git reset -q --hard HEAD; git checkout -q --detach "$1" || exit 9; echo "head $(git rev-parse HEAD) ($2)"
mkdir -p out/work/stills-scratch $S/out/work/stills/disc
npm run build > ../scratch-build.log 2>&1; echo "build $?"
FR=$(python3 -c "import json;print(json.load(open('$S/out/work/disc/take-gate-disc.page.json'))['frames']-1)")
echo "frame $FR"
for D in standins ids; do
  npm run still -- --scene world --take $S/out/work/disc/take-gate-disc.page.json --frame $FR --tier preview --width 1280 --height 720 --diagnostic $D --out out/work/stills-scratch/$D-gate-disc-$2.png < /dev/null > ../scratch-still-$D-$2.log 2>&1; echo "still $D $?"
  cp out/work/stills-scratch/$D-gate-disc-$2.png $S/out/work/stills/disc/ 2>/dev/null
done
npm run still -- --scene world --view gate.test --tier preview --width 1280 --height 720 --out out/work/stills-scratch/judged-gate-test-$2.png < /dev/null > ../scratch-still-judged-$2.log 2>&1; echo "still judged $?"
cp out/work/stills-scratch/judged-gate-test-$2.png $S/out/work/stills/disc/ 2>/dev/null
ls out/work/stills-scratch | head -20
git reset -q --hard HEAD; rm -rf out/work/stills-scratch dist
git checkout -q --detach 59821ed91; echo "back at $(git rev-parse --short=8 HEAD)"
git status --short | head -3
grep -h 's to draw' ../scratch-still-*-$2.log | cut -c1-120
echo "disk at the end: $(df -m --output=avail /home/user/workspace | tail -1) MB"
echo scratch-done
