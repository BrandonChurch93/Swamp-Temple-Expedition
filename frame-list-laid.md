# n3703: standInsOfDraw laid for a frame's record (engine, written 12:46 AM MT, Dec 10)

Branch agent/core-frame-list, head 3b799024d2ea20d9e79c3e70e3af2eeccce5de16: ONE commit over agent/tools-record-list-flag
04ab0220e145ff7836f284e94192afb7e016f9c7 (read by git ls-remote after the push). Not rebased; main not merged in (see 7).
Nothing was drawn: no page opened, no still, no frame of a real page, no site built. MEASURED means run in node here.

## 1. The files (git diff --stat 04ab0220e 3b799024d: 4 files, 454 added, 9 removed)

- src/capture/record-list.ts (+132 -1): the object and the page's keeping. listOfDraw (56 to 61) and LIST_OF (33) are not
  touched; the one removed line is the header's last comment line, written again longer.
- src/capture/interface.ts (+15 -8): import (21); one keeping for the page (216); showWorld tells it (299); a look of a
  part that starts the run again (584); frame() (874 to 879). Its own sha256Hex (6 lines) moved to record-list.ts word
  for word and is imported: one copy. The take's id (loadTake) is made by the same function as before.
- tests/core/frame-list.test.ts: NEW, 306 lines, 13 cases, node.
- tests/core/page.test.mjs (+2): 2304 (comment) and 2305 (expect), after the old 2303. TEXT, NOT RUN.

Existing lines of a test file changed or removed: NONE (git diff of the two test files holds no removed line). The old
lines of page.test.mjs from 2304 on lie two lower; no word of them changes. record-list.test.ts 94 stands, and runs green.

## 2. What a frame's record gains (record-list.ts 119 to 127, made at 133 to 150)

standInsOfDraw: { listOf: 'draw', parts, pieces, sha256, openingSha256, joined, left }, keys in that order.
- parts, pieces: the stand-in parts of the list the drawer held at this frame's draw, and their flagged things.
- sha256: the sum of that list; openingSha256: the sum of the page's one copy of its opening list. Both null where the
  page has no sum (sha256Hex, 68 to 72: no crypto.subtle). openingSha256 is NO gate: the page checks nothing with it.
- joined: every row {part, unit, pieces} of this draw not equal to the opening's row of that part (a new part, another
  count, another unit), sorted by part. left: the id of every part of the opening that does not stand in now, sorted.
- The cap, STAND_INS_OF_DRAW_CAP_BYTES = 2000 (78): where the JSON of the whole object (UTF-8, no spaces) weighs more,
  joined and left are null; the word, the counts and both sums stay (150).
- The sum's text, sumTextOf (88): JSON.stringify of the rows sorted by part, each {part, unit, pieces} in that key
  order, nothing else of a row, no spaces. "Sorted" is by code unit, as the plain sort of an array of strings in
  JavaScript orders them (81 to 82); every part's id today is ASCII, so any order by code point agrees.
- The fixed list for both sides' tests (frame-list.test.ts 20 to 33): FIXED, its text FIXED_TEXT, its sum
  90bca9b8ee7ec9a7bfa1f5bda83d23fa04859bd035fc16cfcc6c4292c49132a4; MOVED (fix.bank left, fix.idol joined), its sum
  d0c3c62ccb4279cd75a1e3a196b696cb42bf2ba92bfa8726d86df0c87ec208c9. Both sums are also made by node's own crypto there.

## 3. The page's keeping (class FrameLists, record-list.ts 157 to 184; interface.ts)

- shown(drawer) (166): at the FIRST call the drawer's stand-in parts are copied (sorted, three keys) and the copy's sum
  is begun; every later call does nothing. interface.ts 299 calls it in showWorld, after grey.show: every show of the
  world passes there. By reading, modelsSettled makes a show before the page says ready (interface.ts 1303).
- ofDraw(drawer) (179): reads the drawer BEFORE anything is awaited, then awaits the copy and the draw's sum. frame()
  calls it right after drawAt (874, 877) and lays the object into the record (878). No object where the page draws no
  world, and none before a first show.
- reopened() (171): ONE place, interface.ts 584. With part= and no preset= in the address the page shows its start
  once, to find the part's unit, and then starts its run again at that unit's preset, all before it is open. The copy
  is then of the show after that start. TWO LINES THAT READ AGAINST EACH OTHER: n3703 "from its first show" and this
  line. I laid it so because the list a tool copies "as the page opened" is of the run the page opened with; kept to
  the letter, a look of a part would tell every frame against the start's list. Yours to rule; one line to remove.

## 4. Proofs, MEASURED in node (raw logs in red-green/F-*.txt; each carries who, when, what, the command, the output, rc)

The logs were made on the working tree before the commit (their who line reads HEAD 04ab0220e); the three committed
files are equal, byte for byte, to the copies the runs used (cmp, read just before this paper).
- F-red-old-code.txt: the new test file on the old sources: rc 1, 13 of 13 failed.
- F-green.txt: on the new sources: rc 0, 13 of 13.
- F-green-five.txt: with the files that stood: rc 0, 60 of 60 (frame-list 13, record-list 3, standins 27,
  src/core/draw.test.ts 11, tools' tests/tools/record-list.test.mjs 6). No existing expect changes value.
- F-tsc.txt: npx tsc --noEmit -p tsconfig.json, rc 0. F-node-check.txt: node --check tests/core/page.test.mjs, rc 0.
- Broken copies, each red once (rc 1), each put back and compared equal (tools: F-break.py, F-break-i.py, runlog.sh):
  C1 a changed count or unit missed: 1 of 13 red (frame-list.test.ts 104). C2 the cap passed: 1 (126).
  C3 every show replaces the copy: 1 (220). C4 the drawer read after an await: 1 (249).
  C5 rows not sorted: 7. C6 openingSha256 tells the draw's sum: 4. C7 left always empty: 6.
  C8 the copy keeps the rows handed in: 1 (155). I1 showWorld does not tell the keeping: 1 (290).
  I2 frame() lays no object: 1 (299). I3 an await between the draw and the reading: 1 (303).
- Three logs of my own faults are kept beside them, unhidden: F-first-try-test-number-wrong.txt (my case asked under
  200 bytes for an object without names; it weighs 227), F-second-try-test-word-wrong.txt (my text case tripped on the
  word "awaited" in a comment), F-C8-not-red-before-its-case.txt (C8 was green until its case was written).
- F-readers.txt (rc 1): tests/core/papers.test.ts, which reads interface.ts by text, 7 of 7; tests/core/world-run.test.ts,
  which imports MODES from it, did NOT LOAD in my thin tree (the config's startup check lacks references' pictures); no
  case of it ran. It wants a whole tree.

## 5. What node does not prove

- I1 to I3 read interface.ts as TEXT: they say the lines are there and in order, not that a page runs them.
- tests/core/page.test.mjs 2305, NOT RUN, never counted green:
  expect(frame.standInsOfDraw).toMatchObject({ listOf: 'draw', sha256: expect.stringMatching(/^[0-9a-f]{64}$/), openingSha256: expect.stringMatching(/^[0-9a-f]{64}$/) });
  It claims the word and two sums and NOTHING of joined and left: the sameness of frame 0 and the opening is UNKNOWN.
  It reads red where the page test's address gives no sum (STATED safe: http://127.0.0.1, tools/lib/serve.mjs 51, 55).
- UNKNOWN: time and bytes in a real page. The laid code was not timed again; the figures of 11:32 PM (0.049 ms, 138
  bytes equal to the opening) were of the scratch form with one sum, so STATED and 83 bytes short of today's (the key and its sum).

## 6. Since the last report

- The re-read after the memory cut was short: n3703, n3701, n3695, n3693, n3688, n3686, n3684, n3674, n3666, n3662,
  n3661, n3648, n3642, n3635, n3620, n3594, n3559, n3544, n3526, n3523, n3479, n3362, n3349, n3311, the state's tail.
- SLIP 221: four steps ran before that re-read (three readings, one writing into the working tree; nothing committed).
- n3701 was answered by mail at 12:19 AM MT, Dec 10: the key openingSha256; a sum at https, file, and http at
  localhost, *.localhost, 127.0.0.0/8 and ::1; null at http on any other host (STATED, MDN, Secure contexts).

## 7. Standing

- main is b35377db9a916ba767117d5a6b543ff114c5271b (read by ls-remote). It is NOT in this chain and I did not merge it
  unasked: n3703 names the base and "one chain". n3661's "merge it in before an offer" reads against that; say if wanted.
- agent/core-record-list stays f1c4ee7193102b4aabf0fd3e45d075690ec84964. agent/core-built-water untouched.
- Disk: 1,194 MB free (floor 600). Nothing freed.
