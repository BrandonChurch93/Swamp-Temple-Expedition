# n4332: ending a run under the flag in the middle of its drawing; the commands for perform; seconds a frame

Written Dec 11, 2026, 11:02 PM MT by the tools builder. By reading the code; NOT RUN: nothing was run on my machine.
Read at main 27ce076aac256070383bd6f2df939072be15b339 and in node_modules/playwright-core 1.65.1.

## 1. The cleanest way to end it

One signal, SIGTERM, to one process: the node process of the run. Its pid is `pid` in
`out/work/seq/lower-floor-run.json` and `pid` of the run's start line. Not npm, not the shell, not the browser.

    P=$(node -p "require('./out/work/seq/lower-floor-run.json').pid"); ps -o pid,args -p $P; kill -TERM $P

Never `kill -9`. Where the process is not gone in two minutes: mail, and nothing more is signalled.

Why, by code (DEDUCED):
- tools/seq.mjs line 261: under the flag SIGINT and SIGTERM are caught; the handler sets the fault "the run was
  stopped by SIGTERM" and calls `process.exit(1)`. It is put on before the browser is opened, so it is the first
  to hear the signal. The drawing waits on the page, so the signal is heard at once.
- tools/seq.mjs lines 250 to 260, the exit hook, then writes in this order: `lower-floor-run.json` again with
  `ended` a time; the end line in `out/work/seq/lower-floor-lines.jsonl` (ok false, exitCode 1, the fault, the
  free disk at the start, the lowest seen and at the end, framesWritten, clipBytes) and prints "seq: END LINE";
  `departure.json` in the run's folder (diskDeparture: the floor, the count, free before and after, the clip's
  frames, bytes and sum) and prints "seq: DEPARTURE RECORDED".
- The frames stay, each one whole: a frame is written in one call that no signal breaks into. The frame that
  was in drawing is not written.
- The browser: Playwright starts it in a process group of its own and puts its own hook on the exit of node,
  which kills that group (coreBundle.js: exitHandler, killProcessAndCleanup, SIGKILL to the group). So it ends
  at the same exit. The server is inside the node process (tools/lib/serve.mjs) and ends with it.
- npm returns 1: the line of mail 211 prints RC=1, then ends the watcher (`kill $W`) and reads the free disk.
  Where line 6 was not typed as one line, the watcher loop is still the shell's: `kill $W`.
- Ctrl-C in the run's terminal ends it the same way (SIGINT is caught alike), but it goes to npm and the shell
  as well. SIGTERM to the one pid is the cleaner.

## What the next run under the flag does on that machine

- With the same `--name`: refused before anything is opened, in words: "removes nothing: … already holds N
  files … Give another --name." It writes one refusal line. So `escape-first-true-run-r1` is spent there.
- With another name: it runs. `lower-floor-run.json` has `ended`, so "one clip at a time" does not refuse; the
  start line has its end line, so no note of a killed run is printed. The run writes the note file again with
  its own pid: that file is the tool's own and holds one run at a time.
- No left file makes a later run refuse, but for the folder of that name.
- Only after `kill -9`: no end line and no departure.json; the browser may live on (it is in its own group and
  node's hook did not run); `lower-floor-run.json` keeps `ended: null`, and a later run is refused "one clip at
  a time" where that pid number is alive again as some other process. The file that would refuse is
  `out/work/seq/lower-floor-run.json`. The next run prints the note of a killed run in any case.

## What room waters reports

The time, the pid and the `ps` line; what the run printed after the signal ("seq: END LINE …", "seq: DEPARTURE
RECORDED …", "RC="); `grep -n escape-first-true-run-r1 out/work/seq/lower-floor-lines.jsonl` word for word;
`cat out/work/seq/lower-floor-run.json`; `cat out/work/seq/escape-first-true-run-r1/departure.json`;
`ls …/frames | wc -l` and `du -sm …/frames`; the least and the count of lines of `out/work/n4320-free.txt`;
`pgrep -fa 'seq.mjs|chrome'`; the free disk after. Nothing is removed and nothing is moved.
What I can use of it: megabytes a frame and seconds a frame of a true run. It is no clip: 430 stays.

## 2. For perform, on main 27ce076aa

- The six commands of mail 211 hold. MEASURED by `git diff --name-only 03d3dd398 27ce076aa`: nothing differs
  under tools/, package.json, src/perform, src/walk, src/scenes/escape, config/showcase.json, tools/kept-take.json.
  What changes: the clean tree is at 27ce076aa, and `dist/` is built there.
- A machine with takes of its own: line 3 goes before line 2. `ls out/work/takes/whole.*`; where
  `whole.take.json` stands, `npm run take -- --file $T`: exit 0 says it is main's kept take (41152 ticks) and
  line 2 is left out. Exit 1: stop and mail: line 2 would write over `whole.inputs.json`, `whole.take.json` and
  `whole.take.record.json`, and `npm run perform` has no flag for another folder or another name.
- My word on the name: `escape-first-true-run-r2`, so that the ended run of room waters and the whole clip of
  perform do not share a name in the records. The deputy's call.

## 3. Seconds a frame

- Is 78 s a frame at the preview tier what I expect: of that kind, yes; of that size, no, it is more. The
  drawing is done in software, with no graphics card (tools/lib/browser.mjs, DRAW_FLAGS: swiftshader).
- MEASURED by the engine, src/core/REPORT.md ("Where one film-tier frame at 3840 x 2160 goes"; 4 cores, 7,957 MB,
  no graphics card; the view boardwalk.test): 614.3 s a frame at 16 samples, 301.8 s at 8: "the frame's time is
  the samples' own". Reckoned from it: 38.4 s a sample at 3840 x 2160, so 4.3 s a sample at 1280 x 720 (a ninth
  of the pixels) and about 17 s a frame at the preview tier's 4 samples, for that view as it then was.
- 78 s is 4.6 times that. Why: UNKNOWN, not measured. The escape draws more than that view did (the rising
  water, the swamp's sheets and their mirror, the torrents' particles), and the scene has grown since.
- The film tier, FORECAST by reckoning from 78 s (the tier changes the samples, 4 to 16; `npm run seq` keeps
  1280 x 720, tools.seq.format): about 312 s a frame, 20.8 hours for a clip of 240 frames. At the film's own size,
  3840 x 2160, nine times the pixels: about 2,800 s, 47 minutes a frame. The flag refuses the film tier.
- A preview clip of 240 frames at 78 s a frame is 5.2 hours. Whether perform's machine is faster: UNKNOWN.
- DEDUCED from room waters' figure (STATED by the deputy): 1.79 MB a frame is 430 MB for 240 frames (429.6).
