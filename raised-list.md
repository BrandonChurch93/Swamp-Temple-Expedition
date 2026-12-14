# The engine's two lines: a folder's second list, raised (proof only)

Written by the engine builder, 7:13 PM MT, Dec 13, 2026. Owner: engine_builder. Branch of the proof: agent/core-raised-list, head
c266e9ad18b303fcc5ff1c8e9a33b97ce5b81c0f, off the clone's main 1b9ffa497. By the lead's DDD1 (c) this branch is a
proof only: it never lands and is never joined, and every test result below is for 1b9ffa497 plus the two lines, so it
is STATED for an older main (40 commits behind bd5306b05) and settles nothing for main's head.

## The two lines, word for word

src/core/draw.ts, in FolderDrawing, new line 402, directly after draw's line 401:

      raised?(part: Part, tick: number, world: World): DrawList; // A second list, left out by every folder but one that needs it: joined after draw's list under the same contract check (../capture/world.ts, drawEach). Pure, like draw.

src/capture/world.ts, line 193 of drawEach, changed, none added:

        const list = d.raised ? [...d.draw(slots[d.slot], tick, world), ...d.raised(slots[d.slot], tick, world)] : d.draw(slots[d.slot], tick, world);

## Ids (MEASURED, by git and by gh api)

| file | blob on c266e9ad1 and on cd73b67de | blob on main bd5306b05 and on a96e3ca40 |
| --- | --- | --- |
| src/core/draw.ts | a7be0a9da704f9ac934f22ca5460a4f4408791c1 | 5e7cc6654faf5db629fcb46e5a8c20ddb2efb7c1 |
| src/capture/world.ts | c75842f56e6084c5a3e90a137a1080a2b0b7a25d | 29b66fc9f15831ca467dedd17f0bad0e001f909f |
| tests/core/raised-list.test.ts | 906574dc09b3fb5b9c8ad509bced4daf6ee9858f | absent |

sha256: draw.ts 3ba9435d4b6128f60e2a0dac3a9ea9d23b520e76a752d0dc2d024b30a2f7d847; world.ts
721d71cd9ac8818ae3714b85a0a47a4d2a5b16fb8d1886f1edf2782a20106bae.

## The read of cd73b67de (DDD1 (d)): YES

Read by gh api, no fetch. cd73b67de96b921730167f6cb4cee1fe52b071c3 on agent/causeway-water-mend, one parent
a96e3ca40b74899479c66ab52c879503bce70d09, three files: world.ts +1 -1, draw.ts +1 -0, raised-list.test.ts +94 -0 (added).
Its two patches are the two lines above, letter for letter. Its three blobs equal c266e9ad1's by id. On its parent
a96e3ca40 both engine files are main bd5306b05's own blobs, so apart from the two lines both files equal main's. Its
message names the engine builder and c266e9ad18b3 as the source. The branch's head when read was f12b8d22d (ls-remote).

## Proof that with raised absent the draw and the capture are main's

By reading: line 193 is the only call of a folder's draw in src outside tests; with the member absent the ternary's
second arm is the line main has, and the list is the very object draw returned (not a copy). At 1b9ffa497 no drawing
has a member raised (the only two places in src outside tests where the member is named are the two lines).

By code, all MEASURED on c266e9ad1, each alone, logs in red-green/raised/:

| what | rc | counts | log |
| --- | --- | --- | --- |
| npx tsc --noEmit | 0 | no fault | tsc-c266e9ad1.txt |
| the quick list whole (tests/QUICK-SET.txt as main has it) | 0 | 332 files passed of 332; 3,275 passed, 1 expected fail, 2 skipped, of 3,278 | quick-c266e9ad1.txt |
| of these, main's core and capture files (src/core, src/capture, tests/core) | 0 | 60 files, each passed; 506 tests passed, 0 failed, 0 other; file by file in quick-core-capture-c266e9ad1.txt | made by quick-core-capture.mjs from vitest's json |
| src/walk/person-coarse.test.ts alone | 0 | 5 passed of 5; the sums equal the file's pins: ticks 41158, inputs b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42, calls f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f, stood 13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f | person-coarse-c266e9ad1.txt |
| tests/core/whole-take-draws.test.ts alone (the page's seam over every real folder's drawing) | 0 | 3 passed of 3 | whole-take-draws-c266e9ad1.txt |
| tests/core/ending.test.ts alone | 0 | 9 passed of 9 | ending-c266e9ad1.txt |
| tests/core/page.test.mjs whole and alone, one worker (npm test -- tests/core/page.test.mjs --maxWorkers=1), started 7:15:45 PM MT, ended 7:45:03 PM MT | 0 | 111 passed of 111; 1,759 s by the wrapper (the slow list says 1,181 s; the machine's load average was 3.30 at the end, with no other job of mine beside it); least free while it ran: work 1,007 MB, memory 2,523 MB | page-c266e9ad1.txt |
| tests/core/raised-list.test.ts (added, mine) | 0 | 5 passed of 5 | added-test-c266e9ad1.txt |
| the same added test with main's world.ts laid back, red on purpose | 1 | 3 failed, 2 passed | red-main-world.txt |

Main's tests are word for word: git diff --stat 1b9ffa497 c266e9ad1 names three files, world.ts (2), draw.ts (1) and
the added tests/core/raised-list.test.ts (94).

The slow file a change in src/capture names, tests/core/page.test.mjs, was NOT RUN when the mail of 7:14 PM went out and
is MEASURED since (row added 7:45 PM MT, Dec 13). NOT RUN by me on this head: tests/core/site.test.mjs,
tests/core/hint-session-emulator.test.mjs. The whole green run at the causeway line's head is the runner's (DDD1 (g)).

## One line on fb0f296f8 (its next commit), read by gh api

It uses the line as meant: src/scenes/causeway/draw.ts gives
raised: (_slot, _tick, world) => [...upperWaters(), ...weirs(world.sources)], a pure function of the world's sources,
and its draw hands back the rest. Its two added tests are added files and call drawEach and drawAll, the engine's own.

One thing to know, not a fault of the line: the join puts the raised list after the folder's whole draw list, so the two
raised sheets now stand after the heads where they stood third and fourth (its message says so). A thing's place in the
list feeds a frame's draw order (src/core/draw-order.ts, read at 1b9ffa497, lines 53 to 80): a built model's shapes take
their rank from their thing's place in the list; among solid shapes that rank stands in for the material's number, before
depth, and among shapes that are seen through it is the tie-break after depth; a shape without a rank (a stand-in, the
look's own) keeps the numbers the drawing library gave it when it was made. Solid shapes are drawn with the depth test (STATED from memory, not read again just now),
so as I read it the move can change a picture only where faces lie at one depth or where shapes seen through stand at one
depth. Whether any does is UNKNOWN to me: no picture was drawn. tools/parts.mjs calls no drawing (read at 1b9ffa497).

The mail of 7:14 PM said this in short ("as a tie-break"); the paragraph above is the fuller reading.
