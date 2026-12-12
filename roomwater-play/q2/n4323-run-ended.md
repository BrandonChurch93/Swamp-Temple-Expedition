# The measured run of n4323, ended by n4333 (tools' mails 211 and 212)

Dec 11, 2026, Mountain Time. Builder of the room waters. Everything stands where it was written: the frames,
`dist`, the take. Nothing removed, nothing moved. No frame was opened.

## What was run

Tools' six commands of mail 211, in their order, from `/home/user/workspace/escape-record`, tree clean and
detached at main `03d3dd3984f18080666de7a357da98402ec693e2`. The marks `&gt;` and `&amp;` of the mail were read
as `>` and `&`, as tools' own file has them (agent/tools-report f73f5eecb). Round each command the script kept
its output in a file and printed its exit code and the clock; nothing else was added to a command.

Before command 1 the three files of `out/work/takes/` that stood there were copied (not moved) to
`out/work/takes-before-n4323/`, since command 2 writes over them: 40 MB, counted. After command 2
`whole.take.json` has the same sha256 as before (8c73f1fa9c81d108f01e2d785d8cc792dff45402f3cd54c5bac508f222313322).

## The script's own log, whole (out/work/n4323/run.log)

```
PRE porcelain lines: 0
PRE HEAD: 03d3dd3984f18080666de7a357da98402ec693e2
ls: cannot access 'out/work/seq/lower-floor-run.json': No such file or directory
ls: cannot access 'out/work/seq/escape-first-true-run-r1': No such file or directory
PRE df -m avail:  3092 MB at 10:46:59 PM, epoch 1797054419
== 1 10:46:59 PM
RC1=0 10:47:04 PM
du -sm dist: 342
== 2 10:47:04 PM
RC2=0 10:47:57 PM
== 3 10:47:57 PM
RC3=0 10:47:58 PM
== 4 10:47:58 PM
RC4=0 F=17136
34272 17136 20577
== 5 10:47:59 PM, epoch 1797054479
3097
== 6 10:47:59 PM
RC=1
3079
== after 6 11:02:06 PM, epoch 1797055326
least of n4320-free.txt: 3069 of 822 readings
1:{"line":"start","run":"2026-12-12T05:48:00.682Z-11013","at":"2026-12-12T05:48:00.682Z","pid":11013,"flag":"--disk-floor-mb","floorMb":930,"countMb":430,"stopMb":500,"freeMbAtStart":3097,"memory":false,"unit":"escape","frames":240,"folder":"out/work/seq/escape-first-true-run-r1","argv":["--tier","preview","--scene","world","--take","out/work/takes/whole.take.json","--from","17136","--seconds","8","--unit","escape","--name","escape-first-true-run-r1","--disk-floor-mb","930"]}
7:seq: START LINE -> out/work/seq/lower-floor-lines.jsonl
9:seq: END LINE: free disk at the start 3097 MB, lowest seen 3074 MB, at the end 3074 MB; 10 frames, 18771303 bytes -> out/work/seq/lower-floor-lines.jsonl
18	out/work/seq/escape-first-true-run-r1/frames
10
91af210b571ac87ff21205dca814c36d419ca7396ede70c6702dd3f82210b1f5  -
END df -m avail:  3080 MB at 11:02:06 PM
RUNDONE
```

`dist` was there already (352 MB, a working build) and was written again: 342 MB by `du -sm`.

## The end (n4333, tools' mail 212)

```
11:02:05 PM
  PID COMMAND
11013 node tools/seq.mjs --tier preview --scene world --take out/work/takes/whole.take.json --from 17136 --seconds 8 --unit escape --name escape-first-true-run-r1 --disk-floor-mb 930
kill -TERM 11013   (exit 0)
11:02:05 PM
```

One signal, SIGTERM, to the node process alone; not npm, not the shell, not the browser; no kill -9. The process
was gone within the second: the script's next line is stamped 11:02:06 PM. The script itself then ran `kill $W`
(the watcher of line 5) and its reading lines, and ended.

## What the run printed (out/work/n4323/6-seq.txt, whole)

```

> swamp-temple-expedition@0.0.0 seq
> node tools/seq.mjs --tier preview --scene world --take out/work/takes/whole.take.json --from 17136 --seconds 8 --unit escape --name escape-first-true-run-r1 --disk-floor-mb 930

seq: read out/work/takes/whole.take.json (walk-take/1), the take under `take`: preset start, seed 1936, 41152 inputs, 20577 frames.
seq: DEPARTURE: this one run is held to 930 MB of free disk (--disk-floor-mb) in the place of 10 GB (work.freeDiskGb, which is not edited): a clip of one unit, escape, 240 frames at the preview tier. The machine's own free disk is 3097 MB. The clip is counted at 430 MB: 2667 MB stay free after it. Under 500 MB the run stops. Nothing is removed. (the lead, Dec 11, 2026, 8:22 PM MT; the lead, Dec 11, 2026, 8:37 PM MT.)
seq: START LINE -> out/work/seq/lower-floor-lines.jsonl
seq: the page at ?mode=capture&tier=preview&scene=world took the take: 41152 of 41152 inputs handled, 20577 frames, scene "world", preset start, built; the world hands in 15 drawings.
seq: END LINE: free disk at the start 3097 MB, lowest seen 3074 MB, at the end 3074 MB; 10 frames, 18771303 bytes -> out/work/seq/lower-floor-lines.jsonl
seq: DEPARTURE RECORDED, the run ended without its record: -> out/work/seq/escape-first-true-run-r1/departure.json
```

## out/work/seq/lower-floor-lines.jsonl, whole (two lines)

```
{"line":"start","run":"2026-12-12T05:48:00.682Z-11013","at":"2026-12-12T05:48:00.682Z","pid":11013,"flag":"--disk-floor-mb","floorMb":930,"countMb":430,"stopMb":500,"freeMbAtStart":3097,"memory":false,"unit":"escape","frames":240,"folder":"out/work/seq/escape-first-true-run-r1","argv":["--tier","preview","--scene","world","--take","out/work/takes/whole.take.json","--from","17136","--seconds","8","--unit","escape","--name","escape-first-true-run-r1","--disk-floor-mb","930"]}
{"line":"end","run":"2026-12-12T05:48:00.682Z-11013","at":"2026-12-12T06:02:05.842Z","pid":11013,"ok":false,"exitCode":1,"record":"departure.json","fault":"the run was stopped by SIGTERM","stopped":null,"freeMb":{"atStart":3097,"lowest":3074,"atEnd":3074},"readingsWhileDrawing":11,"framesWritten":10,"clipBytes":18771303}
```

## out/work/seq/lower-floor-run.json

```
{
 "pid": 11013,
 "unit": "escape",
 "folder": "out/work/seq/escape-first-true-run-r1",
 "started": "2026-12-12T05:48:00.681Z",
 "ended": "2026-12-12T06:02:05.839Z"
}

```

## out/work/seq/escape-first-true-run-r1/departure.json

```
{
 "is": "the record of a run under the lower floor that ended without its record.json: it is no clip",
 "ok": false,
 "diskDeparture": {
  "floorMb": 930,
  "countMb": 430,
  "freeMbBefore": 3097,
  "freeMbAfter": 3074,
  "clipSum": "91af210b571ac87ff21205dca814c36d419ca7396ede70c6702dd3f82210b1f5",
  "clip": {
   "frames": 10,
   "bytes": 18771303,
   "mb": 18,
   "sha256": "91af210b571ac87ff21205dca814c36d419ca7396ede70c6702dd3f82210b1f5",
   "of": "the frames as they stand in the folder, in order of name: the sha256 of the lines `sha256sum` prints of them. This run encodes no file."
  },
  "counted": "240 of the 240 frames of the largest clip, 430 MB, rounded up: counted before a frame was drawn, never measured",
  "wroteOverTheCount": false,
  "disk": "the disk the frames go to; no memory disk",
  "fault": "the run was stopped by SIGTERM",
  "is": "a departure from the disk rule (kit/05-ARCHITECTURE.md, Commands: every render checks free disk, work.freeDiskGb), for this one run",
  "by": "the lead, Dec 11, 2026, 8:22 PM MT",
  "flag": "--disk-floor-mb",
  "figureMb": 930,
  "inThePlaceOf": {
   "setting": "work.freeDiskGb",
   "gb": 10,
   "edited": false
  },
  "freeMbAtStart": 3097,
  "freeFigure": "the machine's own, read at the start and again before every frame; never handed in",
  "neverUnderMb": 930,
  "stopUnderMb": 500,
  "again": "the lead, Dec 11, 2026, 8:37 PM MT",
  "leastFreeMbSeen": 3074,
  "readingsWhileDrawing": 11,
  "stopped": null,
  "unit": "escape",
  "frames": 240,
  "mostFrames": 240,
  "framesDrawn": 10,
  "framesKept": "this run removed nothing: its frames are kept in out/work/seq/escape-first-true-run-r1/frames and go under the removal rules once the clip is checked and its sum recorded"
 }
}

```

## The frames and the disk

```
ls frames | wc -l: 10
du -sm frames: 18
05:49:56 UTC 1878052 frame-000000.png
05:51:14 UTC 1877207 frame-000001.png
05:52:31 UTC 1877043 frame-000002.png
05:53:49 UTC 1877127 frame-000003.png
05:55:06 UTC 1876504 frame-000004.png
05:56:24 UTC 1877283 frame-000005.png
05:57:41 UTC 1876688 frame-000006.png
05:58:59 UTC 1877481 frame-000007.png
06:00:16 UTC 1877250 frame-000008.png
06:01:35 UTC 1876668 frame-000009.png
least of n4320-free.txt: 3069; readings: 822
fr after: 3079 (11:02:26 PM)
pgrep -fa 'seq.mjs|chrome': nothing, exit 1
run.sh, the watcher, sleep: none left
```

- Ten frames, 78 seconds apart (the first at 10:49:56 PM, the tenth at 11:01:36 PM), 1.79 MB each.
- Free space, MB: df -m 3,092 before command 1; `fr` 3,097 before command 6; lowest 3,074 by the tool (11
  readings), 3,069 by the watcher (822 readings, one a second); 3,079 by `fr` and 3,080 by df -m after.
  During the run I wrote small text files on the same disk (notes, mails, a scratch measure of some KB, and at
  10:58 PM a commit on the report branch): the watcher's lowest may hold them.
- Time: command 1 began 10:46:59 PM; command 6 began 10:47:59 PM and ended 11:02:06 PM: 14 minutes 7 seconds for
  10 frames of 240. RECKONED for the whole clip at that rate: 5 hours 12 minutes.

## After

`git checkout agent/roomwater-flood-water` (3d04a713f): `git status --porcelain` prints nothing.
