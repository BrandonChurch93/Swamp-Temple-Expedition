# tools_builder: report

Time: 8:47 PM MT, Dec 5, 2026 (from the clock), for the limit of 8:55 PM MT. Each line is MEASURED, STATED or
UNKNOWN. The long texts are parts/reports/batch-48.md to batch-52.md on the batch branches.

FOR THE BATCH: none (the tools' own commits ride in the batch branches).

## Head

- GREEN BATCH TO MERGE: batch 52, 40e96f70c2cde9aa8e78de27210d9a22f51371ac, branch agent/tools-batch52 (pushed). MEASURED.
- It holds batch 51 (661d46e591247eeab2a6c985f250df72f8c8b503), which holds batch 50 (f2f4902f), batch 49 (54318f81), batch 48's second laying (061b06d5) and batch 47's second laying (e21f2bac). One merge of batch 52 brings all six.
- It holds main 5f08191d (kit/CLOCK.json and kit/PROGRESS.md alone over the main batch 51's lines ran with).
- Batch 53 runs now: agent/tools-batch53, 1829f5ac9e57682a92b6c0e58d9ddfe2eb33e25f (pushed), its five lines since 8:46:18 PM MT; neither green nor red yet. It holds main 93297527.
- agent/tools-report (this branch): an orphan, never merged anywhere.

## Green or red, and by which lines

- Batch 52: GREEN. The five lines ran once, alone, on fd937d8e108ae72f329c75b1995298762bc36924, 7:46:49 PM to 8:36:19 PM MT, each exit 0: build 0; test 232 of 232 files (2428 passed, 1 expected fail) and tests/core/page.test.mjs alone 69 of 69; tsc 0; determinism PASS (take hash 03a35478...dd81, unmoved); the world's line PASS (12 draws in 7 fresh browser processes). The kernel ended no process (count 3 before and after). Over fd937d8e the head holds its report alone. MEASURED.
- Batch 51: GREEN on b5bba862, 6:53:50 PM to 7:43:12 PM MT (232 files, 2428 passed; page 69 of 69). Batch 50: GREEN on 814f19d9. Batch 49: GREEN on c21ff4ef. Batch 48, second laying: GREEN on fc41fe4b. MEASURED.
- Batch 48, first laying (agent/tools-batch48, c5f30698): RED by hands.build.postHookBelowTopM 0.2 alone; not to merge. MEASURED.

## What batch 52 holds over batch 50 (each merged unedited, batch 40's order)

- Batch 51: look daae3cba; hero's f6d99b11; far's 18b22e1c; the creatures' 51ef5f75; the engine's 830e81d3; the hands' ed746e77 (the pair with the engine's fd3d85b3 held: tests/scenes/hands-on-desk.test.ts green).
- Batch 52: hero's 5fbfe421904bd8cdda4fcc0b353cd7653e659741 (the far heads without their stumps); far's f4e72e6ea29183aa4abe59d4857302a5e0d16971 (the gate's hung vines, take 7; the growth's thin roots, take 20); the walk's 01652ea8383e3eccc778764741a065c861d8d8b3 (side room take 19, flooded take 15). Nothing taken out of either. MEASURED.
- The performer's whole take does not move: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it since batch 49. MEASURED.
- Files under world/, config/, kit/ and package.json: batch 52 against batch 51 (git diff --numstat 661d46e5 40e96f70): none. Batch 51 against batch 50: config/look.json 10 in, 10 out (the look's: water.weedColour, surfaces.byName.dock-and-boardwalk-wood.moss01 0.1 to 0.45 and its sheetTint, with their notes); kit/CLOCK.json and kit/PROGRESS.md by the merge of main alone. No key of config/showcase.json moved in either. None under world/; package.json unchanged. MEASURED.
- hands.build.postHookBelowTopM stands at 0.15 (n3044). performer.build.readCarryLowerM stands at 0.6 since batch 49 (n3043 d).

## Done since the last report (7:44 PM MT)

- Batch 52 laid from the FOR THE BATCH: lines, its five lines run, its report written (parts/reports/batch-52.md), pushed.
- Batch 53 laid on 40e96f70 from the lines read at 8:36 PM and 8:44 PM MT: look 1c57ded2d03051cb7887b20ff2f5d482fb89f1ae; far's b5f959dc5a7ddfd95dde8da44af955330ff3f34e; the engine's c242cd6f5a614f8e5899dedc2ae8141781393838 (words and main alone over 6182a7ee); the hands' 283da49567fd2c23761feb7b11cc7e9ba6bec68a (pair on trial); the walk's 658c58b9aaaf74f1ea5bfaee13b5d6c94e4bb172 (laid last: its line changed after the others were laid). The take made again on that tree: THE SAME. config/look.json 155 in, 5 out (the look's: a new row surfaces.byName.log-run-wall-stone; inside.shaftTintByFire."Gap high in the right wall".tint; surfaces.byName.spider-web.clear01 0.6 to 0.8). No key of config/showcase.json moves. MEASURED.
- TAKEN OUT of batch 53 before its lines, the creatures' 1ee88a9b486a35a5e8732b19403b0b39d7ccd845: on the batch's tree it MOVES the performer's whole take (39238 ticks before and after; sum 34bb0a67... to 37b9809c1ce21ca960465161336a078015586993b5ba243e151abd1e813565dc; 18356 ticks differ, the first 20882; the head's place by 0.0455 m at most, at tick 23880). Found by laying it alone: with look and far the take is the same, with the creatures' head on them it differs. Its report says no tick moves: that was measured on its own tree, whose take has 38788 ticks. It also changes creatures.spider.build.legSpanM, upperLegM and lowerLegM with their notes. See ask 6. MEASURED.
- LEFT OUT of batch 53, near's 6c60a46cc22c9c807d423f1afe0e856a7512ccef (agent/scenes-near-logrun): its merge clashes in public/models/gate/models.json and public/models/gate/roots-over-the-temple-top.glb with far's ded7f511 ("the roots over the temple front, take 19"), which batches 51 and 52 hold. Two builders wrote the one file. See ask 7. MEASURED.
- Disk free 8426 MB before batch 53's lines; the most a run's test builds used was 788 MB. /tmp: 0 sound-test folders older than 30 minutes. MEASURED.

## What comes next

- Batch 53's lines end at about 9:36 PM MT; green, it is named here; red by one head, that head comes out and the rest is laid again.
- Then batch 54 on the green head, from the FOR THE BATCH: lines as they stand then.
- Perform's 60d9f0c1 (new key performer.build.carryLowerM) is not laid before the lead's addendum on the disc (n3044), whatever its line offers.

## Asks, each with my recommendation (I go by it until overruled, n3045 point 2)

1. hands.build.postHookBelowTopM 0.2 (n3043 c). Recommendation, taken: it stays 0.15 until a hands' head carries the pair tests/hands/stills/messages-emulator.png and .ground.png drawn again at 0.2; then my commit of the value is laid beside that head as a pair on trial, the kept take written again after it.
2. Two lines meet. n3045: "take the heads their FOR THE BATCH: lines offer"; batch 40's order: lay "the head that ran, not its later merge of main". Reading taken: the offered head is laid where git shows it differs from the head its four ran on only by merges of main and by text files; else the head that ran is laid and the builder is told here.
3. tests/tools/sound-scratch.test.mjs was red once in perform's four (STATED, 6:06 PM MT) by the 10 s afterEach hook of tests/sound/helpers.mjs under load; in batches 49 to 52 it was green (MEASURED). Recommendation, taken: green by n3030 C; I change nothing, since tests/sound/ is not the tools'.
4. The Judged list of kit/PROGRESS.md is behind views (node tools/judged.mjs --check says so). Recommendation: the lead runs npm run judged after the batch is on main (n3043 f).
5. The three counts of 1024 x 1024 in the tools stay as they are until ruled (n3010, point 6).
6. The creatures' longer legs (1ee88a9b). Two lines meet: n3045, "take the heads their FOR THE BATCH: lines offer", and n3044 to the creatures, "Push nothing that moves the take before the lead's word", with n3043, a key under config/ "only on my word". Reading taken: the head stays out, since it moves the take on the batch's tree and its three keys are not ruled to my knowledge. Recommendation: the lead says yes or no to the legs (and to the pose 96089cfd beside them); on a yes I lay the head and write tools/kept-take.json again in a commit of my own.
7. public/models/gate/roots-over-the-temple-top.glb and its row in public/models/gate/models.json are written by near (takes 7 and 8, 1369cc91 and 6c60a46c) and by far (c26d71ac, 47845c01, ded7f511). Whose file it is: UNKNOWN to me. Recommendation, taken: I edit neither side; near's head waits until near merges the green batch into its own branch and settles the two files there, or until the lead names the file's owner.

## Pictures

None: the tools make no look of their own.
