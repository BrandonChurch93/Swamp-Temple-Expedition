# E for a still: the record of a draw carries its list, and the word listOf

Written 11:07 PM MT, Dec 9, by the engine, on n3684, n3686 and n3688. Nothing here is marked complete or passed.
MEASURED = read or run by me in this step. STATED = taken from a note or another builder's paper. UNKNOWN = not measured.

## 1. The head

- Branch agent/core-record-list, head f1c4ee7193102b4aabf0fd3e45d075690ec84964, ONE commit over lead/batch20
  442f07f1ff9ff6c8258a07e0ef919f52a449c03b (MEASURED by git ls-remote after the push). origin main
  8b2bb151cc555c09a03beaac000cc0c3da27921d is an ancestor of it (MEASURED).
- The diff's files, five (MEASURED, git diff --stat):
  - src/capture/record-list.ts, new, 54 lines: the key's words and the one function, reached without a page.
  - src/capture/interface.ts, 6 lines added: the import at 21; four comment lines and the one spread at 469,
    after the line of modelsLeftOut in drawAt.
  - src/core/standins.ts, 10 added and 3 removed: countsOfList() at 995; partsOfList() at 987 is built on it.
  - tests/core/record-list.test.ts, new, 99 lines, three cases in node.
  - tests/core/page.test.mjs, 11 lines added as text at 2293 to 2303: NOT RUN (section 5).
- No file outside my label. Nothing under world/, sound/, references/, config/, kit/, parts/. No row changes.

## 2. What the record says, and where each word is written

The key is listOf. Its words are draw, opening and tick, as n3688 sets them; a record with no such key is read as
opening. They stand in one place of the engine, LIST_OF in src/capture/record-list.ts, with their meaning.

- The page's record of a STILL of the world (interface.ts 469, through listOfDraw): listOf 'draw', standIns
  (part, unit, pieces: the drawer's standInParts()) and partsOfList (part, unit, pieces, models, flaggedModels,
  sheets: the drawer's countsOfList(), no ball). The word and the two lists lie side by side in the record's own
  object, because the two lists are of one state: the list the drawer holds when the picture has just been drawn.
- The page's record of a FRAME of a take: listOf 'opening', and no list.
- The page writes 'tick' NOWHERE. A frame's record of the page holds no counts; the tool asks the page after the
  draw and builds its things from the answer, so the tool writes listOf 'tick' inside its things, and listOf
  'opening' beside its standIns. For a still the tool copies standIns from the page's record and counts its things
  from the record's partsOfList, and writes listOf 'draw' in each of its two places. That is the fit I propose to
  tools: the page says the word once beside what the page itself lays; the tool says it beside each thing it lays.
- A page that draws no world (the heavy test scene), a page that follows a clock, the probe: no key, no list.
- Is 'tick' true of what the page answers after a frame's draw? YES by the code (MEASURED by reading
  interface.ts 865 to 873 and 296 to 300): frame(index) moves the run to the frame's tick, drawAt shows the drawer
  the list of that state and draws, and nothing puts another list back after it; so what info() and
  testscene.parts() answer after a frame's draw is the list of the frame's tick. NOT RUN in a page.
- Against a still of a view: still() puts the page's own run back before it returns (interface.ts 995 to 999),
  so after it the page answers with the list as it opened. That is the fault E mends, and why the record is the
  one place that can carry the still's list.

What a still's record grows by (MEASURED in node on the world's own list, section 6): 335 rows of parts and 23
stand-in parts at the page's start, 39,154 bytes as JSON text.

## 3. What did not change

- partsOfList() tells what it told: the same rows, the same key order, the ball last (MEASURED: the 27 cases of
  tests/core/standins.test.ts and the 11 of src/core/draw.test.ts are green unchanged; no line of them moved).
- No existing test line changes a word. In tests/core/page.test.mjs the lines that were 2293 and after lie 11
  lower; none of them is changed.
- No check is loosened. Nothing of way (3), nothing of look's three lines; agent/core-built-water stands at
  d60704efb164295df9442d22ac61359baff7d0a2.

## 4. Tests in node: red before, green after, each in a raw log

Raw logs are on this branch under red-green/ (NO_COLOR=1 npx vitest run, the whole output).

- RED on the old code (the base's three sources, the new test file): red-green/R-red-old-code.txt, rc 1: the
  module src/capture/record-list.ts is not there, "no tests". This red is of the weak kind (a missing module);
  the broken copies below are the ones that show each expect bites.
- GREEN: red-green/R-green.txt, tests/core/record-list.test.ts 3 of 3; red-green/R-green-three.txt, with
  src/core/draw.test.ts and tests/core/standins.test.ts: 41 of 41 (11 + 27 + 3).
- Broken copies, each run once, the source put back and compared equal by cmp, 41 of 41 after (MEASURED):
  - B1, the record keeps the list first asked (the fault itself): red at record-list.test.ts 60 and 80
    (R-red-B1.txt).
  - B2, a frame says draw: red at 94 (R-red-B2.txt).
  - B3, the record keeps the ball: red at 64 and 80 (R-red-B3.txt).
  - B4, a page that draws no world gets a list: red at 96 (R-red-B4.txt).
  - B5, a still says no word: red at 56 (R-red-B5.txt).
  - T4 anew, countsOfList leaves the built sheet out: red at record-list.test.ts 66 and at
    tests/core/standins.test.ts 223 (R-red-T4.txt).
- tsc: rc 0, 0 errors (MEASURED, npx tsc --noEmit -p tsconfig.json), after the 15 small JSON files that my thin
  worktree lacked were written into it from the head's own git objects (836,674 bytes; they are tracked files of
  the head, equal to it, not changed and not committed anew).
- NOT RUN: the whole npm test, any page test, a site build, a picture, a film render, a look round.

## 5. The page test's lines: laid as text, NOT RUN

File tests/core/page.test.mjs, in the case of the models (the still "looked" is the still of the small built
model; "frame" is frame 0 of a take on a world page). Before: none of these lines stood; old 2292 is
"expect(frame.modelsLeftOut).toEqual(missing.record.modelsLeftOut);" and stays at 2292. After, each NOT RUN:

- 2297 NOT RUN: expect(looked.record.listOf).toBe('draw');
- 2298 NOT RUN: expect(looked.record.partsOfList.find((row) => row.part === SMALL_MODEL.part)).toMatchObject({ pieces: 0, models: 1, flaggedModels: 0, sheets: 0 });
- 2299 NOT RUN: expect(looked.record.partsOfList.every((row) => !('ball' in row))).toBe(true);
- 2300 NOT RUN: expect(looked.record.standIns.map((row) => row.part)).not.toContain(SMALL_MODEL.part);
- 2301 NOT RUN: expect(frame.listOf).toBe('opening');
- 2302 NOT RUN: expect(frame.standIns).toBeUndefined();
- 2303 NOT RUN: expect(frame.partsOfList).toBeUndefined();

Lines 2293 to 2296 are their comment. node --check of the file: rc 0 (MEASURED); that proves its grammar and no
more. None of the seven is counted green. The disk here does not hold the page test (section 7).

## 6. The cost of the list for each frame of a take (n3684 item 3)

By code in node, nothing drawn, no page, no take rendered. The tool lies on this branch under record-list/
(frame-cost.scratch.test.ts.txt, vitest.scratch.config.ts.txt, stub-world.ts.txt, its output frame-cost.json and
run.txt); on my machine it lies in the worktree at out/work/frame-cost/ and runs from the worktree's root by
"npx vitest run --config out/work/frame-cost/vitest.scratch.config.ts". It makes the world's list by the page's
own seam (walkSeam, WorldRun, seam.picture) on the head's sources, shows it to the drawer of stand-ins, and times
the very call the record would make, listOfDraw('still', drawer): 7 rounds of 2,000 calls, the median round.
The config is read raw there, without the startup check, because that check asks for the approved pictures under
references/, which the thin worktree does not hold; no picture is opened.

MEASURED (node v20.20.2, this sandbox):

| the list | things | parts | stand-in parts | the call, ms a frame (median; least; most) | JSON text, bytes a frame | JSON.stringify, ms |
| --- | --- | --- | --- | --- | --- | --- |
| the page's start, preset start, tick 0 | 342 | 335 | 23 | 0.037; 0.036; 0.043 | 39,154 | 0.110 |
| escape.test's state, preset escape, tick 900 | 337 | 334 | 25 | 0.037; 0.036; 0.045 | 39,191 | 0.122 |

- So the making of the list costs about 0.04 ms for each frame; with the turning to text about 0.15 ms.
- What weighs is the size, not the time: 39 KB of text for each frame. At the config's 30 frames a second that
  is 1,800 frames and about 70 MB of record text for each minute of a take, if every frame's record keeps its
  list whole (39,154 x 1,800 = 70,477,200 bytes), against 66 ms of making.
- Of the 39,154 bytes the stand-in parts are 1,734 and the parts' rows 37,376. A frame's record that kept the
  stand-in parts alone would grow by about 1.7 KB a frame (3.1 MB a minute); that is a choice for the lead and
  tools, not laid.
- For comparison: a frame that says opening costs 0.0001 ms and about 20 bytes.
- UNKNOWN: the passing of the record from the page to the tool for each frame (39 KB more through the
  browser's wire), and the same call's time inside a page; node cannot measure them. UNKNOWN: partsOfList() WITH
  the balls in a page; in node it reads 0.40 ms a call, but there no file is loaded and no model has a ball, so
  that figure says nothing of a page. The record does not ask the balls.

## 7. Disk

MEASURED before the work: 1,198 MB free; after it: 1,197 MB. The floor is 600 MB. The need of this step was
under 2 MB (the worktree was thin). The page test builds two sites, about 1,000 MB under out/work/test-page
(STATED from my earlier measure), and does not fit over the floor; nothing was freed (n3686).

## 8. Open, and what I do not know

- The seven page-test lines have never run.
- 'tick' is held true by reading the code, not by a page.
- Whether tools takes the fit of section 2 (the page says the word once beside its two lists; the tool writes
  the word in each of its two places) is tools' and the deputy's to say; the key allows either.
- Two lines that read against each other: n3684 says "tests/core/page.test.mjs runs on your machine, never here";
  n3686 says of the same test "I name no disk to free; nothing is removed for it. Its lines are laid as text and
  reported as not run". I held to the newer one.
