# n3431: the red and the green runs of the disc's test, shown once more on this hour's main: red = baf0b0e10's tests on main d59e13445's draw.ts; green = baf0b0e10 as it stands. Raw into out/work/proof-disc/; run ONCE.
S=/home/user/workspace/ste; O=$S/out/work/proof-disc; WANT=d59e13445d1216aa1b5800fc38fbd07d3ba035ed; M=baf0b0e1099f5e1c4ab9cebd297f42ab08b06500
cd $S/out/work/wt-far2 || exit 9
[ "$(git rev-parse HEAD)" = "$M" ] || { echo "the scratch tree does not stand on $M: stop"; echo rg-done; exit 8; }
[ "$(git rev-parse agent/scenes-far-disc-take38)" = "$M" ] || { echo "the branch has moved: stop"; echo rg-done; exit 8; }
[ "$(git status --short)" = "?? node_modules" ] || { echo "scratch tree not clean: stop"; echo rg-done; exit 8; }
[ -e $O/take38-red-main-d59e13445-draw.txt ] && { echo "raw exists already: run once only"; echo rg-done; exit 8; }
pgrep -fa 'blender -b|still.mjs|vitest|vite build' && { echo "something runs: stop"; echo rg-done; exit 8; }
free() { df -m --output=avail /home/user/workspace | tail -1 | tr -d ' '; }
now() { TZ=America/Boise date '+%-I:%M:%S %p MT, %b %-d'; }
R=$O/take38-runs-main-d59e13445.txt
{ echo "The disc's test, red and green, on this hour's main (n3431). Machine boot id $(cat /proc/sys/kernel/random/boot_id), $(nproc) cores. Tree: out/work/wt-far2 at $M (agent/scenes-far-disc-take38)."
  echo "command (both runs, from the tree's root): npx vitest run src/scenes/gate/gate.test.ts"; } > $R
echo "RED: src/scenes/gate/draw.ts replaced by main's (git show $WANT:src/scenes/gate/draw.ts; blob $(git rev-parse $WANT:src/scenes/gate/draw.ts)); every other file as $M has it. start $(now), free $(free) MB" >> $R
git show $WANT:src/scenes/gate/draw.ts > src/scenes/gate/draw.ts
npx vitest run src/scenes/gate/gate.test.ts > $O/take38-red-main-d59e13445-draw.txt 2>&1; RC=$?
echo "  rc $RC; end $(now), free $(free) MB; raw: take38-red-main-d59e13445-draw.txt" >> $R; echo "red: vitest $RC"
git restore --source=HEAD -- src/scenes/gate/draw.ts; [ "$(git status --short)" = "?? node_modules" ] || { echo "draw.ts not restored: stop"; echo rg-done; exit 8; }
echo "GREEN: the tree as $M has it (draw.ts blob $(git rev-parse HEAD:src/scenes/gate/draw.ts)). start $(now), free $(free) MB" >> $R
npx vitest run src/scenes/gate/gate.test.ts > $O/take38-green-baf0b0e10.txt 2>&1; RC=$?
echo "  rc $RC; end $(now), free $(free) MB; raw: take38-green-baf0b0e10.txt" >> $R; echo "green: vitest $RC"
git status --short | head -3; echo rg-done
