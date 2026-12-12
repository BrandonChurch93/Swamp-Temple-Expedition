# n4320: the first true run under the flag, for room waters' machine

Written Dec 11, 2026, 10:35 PM MT by the tools builder. NOT RUN by me: no build, no take, no clip on my machine.
Read from git at main 03d3dd3984f18080666de7a357da98402ec693e2 (tools/ is the same there as at 8cc32a9a7).
Room waters runs nothing of this before the deputy's note says so.

## The commands, in order, from the root of a clean tree at main 03d3dd398

    git status --porcelain                      # must print nothing
    git rev-parse HEAD                          # must print 03d3dd3984f18080666de7a357da98402ec693e2
    ls out/work/seq/lower-floor-run.json out/work/seq/escape-first-true-run-r1   # both: no such file
    npm run build
    npm run perform -- --take whole
    npm run take -- --file out/work/takes/whole.take.json
    T=out/work/takes/whole.take.json
    F=$(node -p "Math.ceil(require('./$T').areas.find(a=>a.unit=='escape').tick/2)")
    node -p "const t=require('./$T');[t.areas.find(a=>a.unit=='escape').tick,$F,t.take.frames].join(' ')"
    mkdir -p out/work/seq
    fr(){ echo $(($(stat -f -c '%a*%S' out/work/seq)/1048576)); }
    fr
    (while :; do fr; sleep 1; done >out/work/n4320-free.txt)& W=$!
    npm run seq -- --tier preview --scene world --take $T --from $F --seconds 8 --unit escape \
      --name escape-first-true-run-r1 --disk-floor-mb 930; echo RC=$?
    kill $W; fr
    sort -n out/work/n4320-free.txt | head -1
    grep -n escape-first-true-run-r1 out/work/seq/lower-floor-lines.jsonl
    du -sm out/work/seq/escape-first-true-run-r1/frames; ls out/work/seq/escape-first-true-run-r1/frames | wc -l
    (cd out/work/seq/escape-first-true-run-r1/frames && sha256sum frame-*.png | sha256sum)

Where one of the first three lines prints otherwise: stop there and say what it printed. Nothing is moved.

## What is built first and what that writes

- `npm run build` is `vite build`: it writes `dist/`. MEASURED on my machine for four earlier builds: 342 MB each.
  The tool draws only where `dist/` was built from the tree's head (tools/lib/site-head.mjs): so the build is
  made after the checkout and the tree stays clean. A `dist/` that stands there already is written again.
- `npm run perform -- --take whole` plays the performer's whole take with no drawing and writes, in
  `out/work/takes/` (git ignores it): `whole.inputs.json`, `whole.take.json`, `whole.take.record.json`.
  MEASURED on my machine for the take of Dec 9: 19.9 MB, 20.4 MB and 1 KB, about 40 MB together. It writes over
  files of those names. Where they stand there already: run the `npm run take` line first; exit 0 says the take
  is main's and `npm run perform` is left out; exit 1: stop and say so, nothing is written over.
- `npm run take -- --file …` reads only: exit 0 where the take is the kept one (tools/kept-take.json: 41152
  ticks, sum 620e0983…). Exit 1: stop, no run.
- The run itself writes `out/work/seq/escape-first-true-run-r1/` (`frames/frame-NNNNNN.png`, 240 of them, and
  `record.json`, or `departure.json` where it ends without its record), the lines in
  `out/work/seq/lower-floor-lines.jsonl`, and `out/work/seq/lower-floor-run.json` while it runs.
- FORECAST of the disk on room waters' machine (3,167 MB free at 10:00 PM MT, STATED by the deputy): the build
  342 MB, the take 40 MB, the clip counted at 430 MB: about 2,355 MB free after it. The time it takes: UNKNOWN.

## The one run

- Tier `preview` (tools.judged.clipTiers.working), scene `world`, one unit `escape`, 8 seconds
  (quality.clipSeconds 8; 30 frames a second: 240 frames), floor `--disk-floor-mb 930` (nothing under 930 until
  the measurement), name `escape-first-true-run-r1`.
- `--from` is a frame of the take, not a tick: 60 ticks and 30 frames a second, so frame = tick / 2, rounded up
  (tools/lib/seq-core.mjs does the same for an area: `Math.ceil(entry.tick / settings.ticksPerFrame)`).

## The tick, and how it was chosen by code

- THE TICK: the escape's own first tick in the take: `areas` of the take file, the entry whose `unit` is
  `escape`. The line of `node -p` above prints three numbers: that tick, its frame, the frames the take holds.
  The frame plus 240 must not be more than the frames of the take.
- Why that tick. tools/seq.mjs: an area's tick is "the first tick whose state of the walk's table is one of the
  area's". The escape's first state is `altar` (src/walk/areas/09-escape.ts: "at the altar, the idol in the
  hand, the water bursting in"), reached by the act `take`. src/scenes/escape/draw.ts hands the torrents (the
  made file and the four sources of src/scenes/escape/torrents.ts) from the first tick `begun()` is true, and
  `begun()` (src/scenes/escape/system.ts) is true where the table stands in a state of the escape.
- There is no later burst in the code. torrents.ts, word for word: "every source began at tick 0 and its seed is
  the bake's table's, and the torrents are in full flow in the first picture of the escape, as the made file is."
- MEASURED on my old take only (Dec 9, commit e13d5b1, 41080 ticks, not main's): tick 34204, frame 17102, the
  take holds 20541 frames. Main's take has 41152 ticks: its tick is the one room waters' line prints.
- UNKNOWN, and said plainly: at that tick the walker stands at the altar in the heart, and the torrents come
  through the side walls of the hall of roots. Whether the hall is in the picture in those eight seconds is not
  known to me: nothing was drawn. The walker's first tick in the hall on the way out (the escape's state
  `roots`) is written by no tool: the take file holds one tick for each area, the report none for a state.
  A clip from that tick would need a new reading of the take: an ask, not done.

## What room waters must report

1. `git rev-parse HEAD`, and the exit code of each command; `du -sm dist`.
2. The three numbers of the `node -p` line: the tick, the frame, the frames of the take.
3. Free space at the start: the first `fr` (before the run) and `freeMbAtStart` of the start line.
4. The lowest while it ran, read two ways, both reported; the lower of the two is the lowest:
   - `freeMb.lowest` of the end line: the least of the reading at the start, one reading before each frame (240)
     and the reading at the end. Each is statfs of the disk the frames go to, bavail × bsize / 1048576, rounded
     down. What happens between two frames it does not see.
   - the least of `out/work/n4320-free.txt` (`sort -n … | head -1`): the same figure read from outside the tool
     once a second for as long as the run lasts.
5. Free space at the end: `freeMb.atEnd` of the end line and the last `fr`.
6. The megabytes the clip's frames took: `clipBytes` of the end line (bytes; / 1048576), `du -sm` of `frames`,
   the count of files (240), and `diskDeparture.clip` of `record.json` (frames, bytes, mb, sha256).
7. The start line and the end line word for word: what the `grep` prints (two lines of the file), and the two
   lines the run prints that begin "seq: START LINE" and "seq: END LINE".
8. The exit code of the run: the `RC=` line.
9. The sum of the clip: what `sha256sum frame-*.png | sha256sum` prints; it must be `clipSum` of the record.

One clip. Where the run is refused or stops: its words and its lines are the report; no second try, no other
name, no other floor. The frames stay where they are until the deputy has checked the clip and its sum is
recorded; then they go under the removal rules, by an ask. Nothing is removed and nothing is moved.

## After the run (mine, it waits on the run)

The commit that puts the measured figure in the place of 430 (`LOWER_FLOOR.largestClipMb`,
tools/lib/seq-core.mjs), with its test red on the old figure and green after. It changes what a standing test
holds (tests/tools/seq-floor.test.mjs holds 430 and 930 = 500 + 430): that is the lead's, and the hand-in
names it in its first line. The kill of a true run: not now.
