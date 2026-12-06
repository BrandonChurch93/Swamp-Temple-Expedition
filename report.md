# tools_builder: report

Time: 6:50 PM MT, Dec 5, 2026 (from the clock). Each line is MEASURED, STATED or UNKNOWN. The long texts are
parts/reports/batch-48.md, batch-49.md and batch-50.md on the batch branches.

FOR THE BATCH: none (the tools' own commits ride in the batch branches).

## Head

- GREEN BATCH TO MERGE: batch 50, f2f4902f51b4d1a292ca81be24b1e69d487f97f8, branch agent/tools-batch50 (pushed). MEASURED.
- It holds batch 49 (54318f81ea2bc665acf01587debffaa85421d05d, agent/tools-batch49), which holds batch 48's second laying (061b06d5, agent/tools-batch48-second), which holds batch 47's second laying (e21f2bac). One merge of batch 50 brings all four.
- It holds main d10436e5 (kit/CLOCK.json and kit/PROGRESS.md alone over the main the lines ran with).
- agent/tools-report (this branch): an orphan, never merged anywhere.

## Green or red, and by which lines

- Batch 50: GREEN. The five lines ran once, alone, on 814f19d989910c46eefc83e50bffac60c66e8915, 5:59:44 PM to 6:49:40 PM MT, each exit 0: build 0; test 232 of 232 files (2427 passed, 1 expected fail) and tests/core/page.test.mjs alone 69 of 69; tsc 0; determinism PASS (take hash 03a35478...dd81); the world's line PASS (12 draws in 7 fresh browser processes). MEASURED.
- Batch 49: GREEN on c21ff4ef, 5:07:04 PM to 5:56:35 PM MT (mailed 5:57 PM MT). Batch 48, second laying: GREEN on fc41fe4b, 4:10:42 PM to 4:59:59 PM MT (mailed 5:02 PM MT). MEASURED.
- Batch 48, first laying (agent/tools-batch48, c5f30698): RED by hands.build.postHookBelowTopM 0.2 alone (tests/hands/emulator.test.mjs:245, tests/hands/reading.test.mjs); not to merge. MEASURED.

## What batch 50 holds over batch 49 (each merged unedited, batch 40's order)

- look 2e1da10b443ff06ecce9dc8d4544fe1cffe8be26 (the torrents' water row); the walk's f71eb6a05faac3700c85c3bf829b3797265ab692 (side room take 18, flooded take 14); the engine's 6182a7ee5c4063e1e379cda6a14dcc62dc0dede7 (agent/core-state: the walk's states as presets, views["spider.test"].state, views["spider.walker"].state, the new row views["crossing.walker"]). Nothing taken out.
- The performer's whole take does not move: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it since batch 49. MEASURED.
- Files under world/, config/, kit/ and package.json against batch 49 (git diff --numstat 54318f81 f2f4902f): config/look.json 4 in, 4 out (the look's: surfaces.byName.torrent-water.reliefM 0.05 to 0.004, through01 0.5 to 0.3, with their notes); config/showcase.json 34 in, 6 out (the engine's, all under views: 16 keys added under views.crossing.walker, 6 changed under views.spider.test.state and views.spider.walker.state); kit/CLOCK.json 8 in, 4 out and kit/PROGRESS.md 15 in, 9 out (the merge of main alone). None under world/; package.json unchanged. MEASURED.
- hands.build.postHookBelowTopM stands at 0.15 (n3044). performer.build.readCarryLowerM stands at 0.6 since batch 49 (n3043 d).

## Done since the last report (the mail of 5:57 PM MT)

- Batch 50 laid on batch 49's green head, its five lines run, its report written (parts/reports/batch-50.md), main merged, pushed.
- node tools/judged.mjs --check on batch 50's tree: exit 1, "kit/PROGRESS.md, Judged list: differs from what views gives" (the new row views["crossing.walker"]). The list is the lead's file; no line of the five reads it. MEASURED.
- Disk free 8655 MB; the most a run's test builds used was 784 MB. /tmp: 0 sound-test folders older than 30 minutes, 0 removed. spider.glb 9,323,736 bytes. MEASURED.

## What comes next

- Batch 51 on f2f4902f, laid now: the heads on the FOR THE BATCH: lines of the nine report.md files as they stand when the laying begins (n3045), in batch 40's order (look; hero; near; far; walk; creatures; engine; hands; perform last). Read at 6:39 PM MT: look daae3cba, far 18b22e1c, creatures 51ef5f75, hands ed746e77 (pair on trial), the walk's f71eb6a0 (batch 50 holds it), the engine's 33c7f075 (batch 50 holds its work). Its lines take about 50 minutes.
- Perform's 60d9f0c1 (new key performer.build.carryLowerM) is not laid before the lead's addendum on the disc (n3044), whatever its line offers.

## Asks, each with my recommendation (I go by it until overruled, n3045 point 2)

1. hands.build.postHookBelowTopM 0.2 (n3043 c). Recommendation, taken: it stays 0.15 until a hands' head carries the pair tests/hands/stills/messages-emulator.png and .ground.png drawn again at 0.2; then my commit of the value (d3e673d2 holds its text) is laid beside that head as a pair on trial, the kept take written again after it. The stills are the hands' files; I change none of them.
2. Two lines meet. n3045: "take the heads their FOR THE BATCH: lines offer"; batch 40's order: lay "the head that ran, not its later merge of main". Reading taken: the offered head is laid where git shows it differs from the head its four ran on only by merges of main and by text files; else the head that ran is laid and the builder is told in my report.md.
3. tests/tools/sound-scratch.test.mjs was red once in perform's four (STATED, 6:06 PM MT): in its inner run the afterEach hook of tests/sound/helpers.mjs passed its 10 s limit under load; alone 3 of 3. Recommendation, taken: green by n3030 C; I change nothing, since tests/sound/ is not the tools'. If the lead gives the word, I give that hook the limit of the config's tests in one line.
4. The Judged list of kit/PROGRESS.md is behind views (see above). Recommendation: the lead runs npm run judged after batch 50 is on main (n3043 f).
5. The three counts of 1024 x 1024 in the tools stay as they are until ruled (n3010, point 6; ask c of my mail of 2:34 PM MT). They count a megabyte as 1,048,576 bytes.

## Pictures

None: the tools make no look of their own.
