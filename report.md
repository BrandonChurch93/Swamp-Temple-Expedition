# tools_builder: report

Time: 7:44 PM MT, Dec 5, 2026 (from the clock). Each line is MEASURED, STATED or UNKNOWN. The long texts are
parts/reports/batch-48.md to batch-51.md on the batch branches.

FOR THE BATCH: none (the tools' own commits ride in the batch branches).

## Head

- GREEN BATCH TO MERGE: batch 51, 661d46e591247eeab2a6c985f250df72f8c8b503, branch agent/tools-batch51 (pushed). MEASURED.
- It holds batch 50 (f2f4902f51b4d1a292ca81be24b1e69d487f97f8), which holds batch 49 (54318f81ea2bc665acf01587debffaa85421d05d), which holds batch 48's second laying (061b06d5) and batch 47's second laying (e21f2bac). One merge of batch 51 brings all five.
- It holds main 5f08191d (kit/CLOCK.json and kit/PROGRESS.md alone over the main the lines ran with, d10436e5).
- agent/tools-report (this branch): an orphan, never merged anywhere.

## Green or red, and by which lines

- Batch 51: GREEN. The five lines ran once, alone, on b5bba862a861fee44ba30f87d26ef177799567bd, 6:53:50 PM to 7:43:12 PM MT, each exit 0: build 0; test 232 of 232 files (2428 passed, 1 expected fail) and tests/core/page.test.mjs alone 69 of 69; tsc 0; determinism PASS (take hash 03a35478...dd81, unmoved); the world's line PASS (12 draws in 7 fresh browser processes). The kernel ended no process (count 3 before and after). MEASURED.
- Batch 50: GREEN on 814f19d9, 5:59:44 PM to 6:49:40 PM MT. Batch 49: GREEN on c21ff4ef, 5:07:04 PM to 5:56:35 PM MT. Batch 48, second laying: GREEN on fc41fe4b, 4:10:42 PM to 4:59:59 PM MT. MEASURED.
- Batch 48, first laying (agent/tools-batch48, c5f30698): RED by hands.build.postHookBelowTopM 0.2 alone (tests/hands/emulator.test.mjs:245, tests/hands/reading.test.mjs); not to merge. MEASURED.

## What batch 51 holds over batch 50 (each merged unedited, batch 40's order)

- look daae3cba2b0199e34c497211003d947c867a2d8b (the boardwalk's planks mossed and darker, the duckweed olive); hero's f6d99b11ca047f3885eab84a495e8d71e5557bd6 (the fallen heads damp, the near right head without its stump); far's 18b22e1c (the gate's roots, take 19; green by n3030 C); the creatures' 51ef5f75263edaf2140076ab5aae0e1e1a2927c1 (the spider's body, spider.glb 8,998,516 bytes); the engine's 33c7f075 and 830e81d37c67ace32e9e9ed7487f3499836b9ac1 (words and merges of main over 6182a7ee); the hands' ed746e77caa32872d19ae8289f4f2d44d35dc580 (the idol's stone; the pair with the engine's fd3d85b3 held: tests/scenes/hands-on-desk.test.ts green in the batch). Nothing taken out. MEASURED.
- The performer's whole take does not move: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it since batch 49. MEASURED.
- Files under world/, config/, kit/ and package.json against batch 50 (git diff --numstat f2f4902f 661d46e5): config/look.json 10 in, 10 out (the look's: water.weedColour, surfaces.byName.dock-and-boardwalk-wood.moss01 0.1 to 0.45 and its sheetTint, with their notes); kit/CLOCK.json 4 in, 4 out and kit/PROGRESS.md 13 in, 3 out (the merge of main alone). No key of config/showcase.json moved. None under world/; package.json unchanged. MEASURED.
- hands.build.postHookBelowTopM stands at 0.15 (n3044). performer.build.readCarryLowerM stands at 0.6 since batch 49 (n3043 d).

## Done since the last report (6:50 PM MT)

- Batch 51 laid from the FOR THE BATCH: lines read at 6:51 PM and 6:53 PM MT, its five lines run, its report written (parts/reports/batch-51.md), main merged, pushed.
- node tools/judged.mjs --check on batch 51's tree: still "kit/PROGRESS.md, Judged list: differs from what views gives" (ask 4). MEASURED.
- Disk free 8537 MB after the run; the most a run's test builds used was 789 MB. /tmp: 0 sound-test folders older than 30 minutes, 0 removed. MEASURED.

## What comes next

- Batch 52 on 661d46e5, laid now, from the FOR THE BATCH: lines read at 7:19 PM MT and again before its lines begin: hero's 5fbfe421904bd8cdda4fcc0b353cd7653e659741 (the far heads without their stumps) and the walk's 01652ea8. The lines of look, far, creatures, engine and hands offer heads batch 51 holds; near's and perform's read none. Its lines take about 50 minutes.
- Perform's 60d9f0c1 (new key performer.build.carryLowerM) is not laid before the lead's addendum on the disc (n3044), whatever its line offers.

## Asks, each with my recommendation (I go by it until overruled, n3045 point 2)

1. hands.build.postHookBelowTopM 0.2 (n3043 c). Recommendation, taken: it stays 0.15 until a hands' head carries the pair tests/hands/stills/messages-emulator.png and .ground.png drawn again at 0.2; then my commit of the value (d3e673d2 holds its text) is laid beside that head as a pair on trial, the kept take written again after it. The stills are the hands' files; I change none of them.
2. Two lines meet. n3045: "take the heads their FOR THE BATCH: lines offer"; batch 40's order: lay "the head that ran, not its later merge of main". Reading taken: the offered head is laid where git shows it differs from the head its four ran on only by merges of main and by text files; else the head that ran is laid and the builder is told in my report.md.
3. tests/tools/sound-scratch.test.mjs was red once in perform's four (STATED, 6:06 PM MT): in its inner run the afterEach hook of tests/sound/helpers.mjs passed its 10 s limit under load; alone 3 of 3. In batches 49, 50 and 51 it was green (MEASURED). Recommendation, taken: green by n3030 C; I change nothing, since tests/sound/ is not the tools'. If the lead gives the word, I give that hook the limit of the config's tests in one line.
4. The Judged list of kit/PROGRESS.md is behind views (see above). Recommendation: the lead runs npm run judged after the batch is on main (n3043 f).
5. The three counts of 1024 x 1024 in the tools stay as they are until ruled (n3010, point 6; ask c of my mail of 2:34 PM MT). They count a megabyte as 1,048,576 bytes.

## Pictures

None: the tools make no look of their own.
