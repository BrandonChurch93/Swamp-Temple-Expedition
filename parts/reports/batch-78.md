# Batch 78 (the lead's note of Dec 6, 10:46 PM MT: the engine's `6c128a1f`, and the gate)

Written 12:26 AM MT, Dec 7, 2026, from the clock. Branch `agent/tools-batch78`. It stands on `ec9c2642`, the green head of batch
77 (its text is `parts/reports/batch-77.md`), which holds batches 76, 75, 74, 73, 72, 71, 70, 69, 68, 67, 66,
65, 64, 63, 62, 61, 60, 59, 58, 57, 56, 55, 54, 53, 52, 51, 50, 49 and 48 whole, and `main` `7b0db094` with
the lead's addendum 016 on the stone disc.

Laid by the lead's notes of Dec 6, 10:46 PM MT ("Take `6c128a1f` into your next batch") and 10:56 PM MT
("Batch 78 as you describe it"), as described to the lead at 10:49 PM MT.

## The heads that went in, in the order batch 40 was laid

Each was checked by git first: the commit named, on its builder's branch, not in `origin/main`, not in batch
77, no file in its diff imports `bpy`, none over 50 MB (the largest file the batch changes:
`public/models/hands/hand-left.glb`, 4,227,932 bytes). Each merged unedited, with no clash. What a head holds
and how its own four went are STATED by its builder.

1. far's `ff76a86528a228821cace4e6bad4eebed68cabde` (`agent/scenes-far`, merge `784bb2dc`), over `15946f27`:
   the gate stone, takes 47 and 48 (the tiers show their courses).
2. the engine's `6e416730d57d4f0af5e711c83ed1ba20730e32b1` (`agent/core-state`, merge `e7c3d60e`), over
   `b429e841`: one commit of `tests/core/page.test.mjs` alone, `6c128a1f` ("The look tests of the shipped
   site keep one page open at a time": each page is closed after its still, in the parts `world.look` and
   `world.ships`), and words in `src/core/REPORT.md`. Its line says the five ran alone on `b429e841`, 9:35 to
   10:15 PM MT, green but for the hands' own two reds, and that with `6c128a1f` the file run alone is 76 of
   76 in 453.10 s on its machine.
3. the hands' `f3ef94f33ab583555f27a09652b87064446a5ff7` (`agent/hands`, merge `9bcfd1d0`), over `1a256890`:
   hand takes 64 to 68. It holds `8b6e526b`, which the lead's note names, and `ac99320e`. Its line says its
   last four ran on `88d0ee95` and that the hands' tests, the take's run, tsc and the build were green after
   each commit since.

Then the register made again by `npm run parts` (`373fe48a`): 90 stand-in, 255 built, 0 fallback, 2 ended.
The performer's take made again on the batch's tree before the runs is THE SAME (39,238 ticks, sum
`34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1`); `tools/kept-take.json` is not written.
Keys of `config/showcase.json` over `ec9c2642`, read by code: none added, gone or changed. Files under
`world/`, `config/`, `kit/` and `package.json` against batch 77's green head (`git diff --numstat ec9c2642
373fe48a`): none.

Two lines met, named here and in `report.md`. n3043: "A newer green head named to you before a laying's
lines begin goes in". The lead's note of 10:56 PM MT: "Batch 78 as you describe it". At 11:10 PM MT, before
the gate began, three lines offered newer heads: hero's `fd37c965`, near's `9480a246` and far's `541b0697`.
The reading taken: the newest note; the batch holds what the lead was told of and nothing more. The three
go into batch 79.

Not laid: at the laying (11:10 PM MT, Dec 6) the walk's line offered `96b4d7dd` on the lead's yes alone
(`report.md`, ask 8), and the creatures' and perform's lines read `none`. Perform's line names a head since
11:42 PM MT; it goes into batch 79. `hands.build.postHookBelowTopM` stands at 0.15 (n3044).

## The lines, and the tree they ran on

Said plainly: the batch's lines did not run on `373fe48a` itself. They ran as the lead's gate on the branch
`agent/tools-gate78`, `d4b7368bcddf2433611250db2892755f0594960a`, which is this batch and over it one commit
of `config/showcase.json` alone: the three changes of addendum 016, Part B (in `settled`, id `layout`, the
`point` and the `from`; `world.stillOpenNote`), 3 lines in and 3 out. That branch is never offered for a
merge; the lead makes that change on `main` itself. The gate's REPORT and its raw logs lie on the branch
`agent/tools-report`, folder `gate78/`, commit `a7c50938`.

| # | Command | Exit | Start | End | Raw log |
|---|---|---|---|---|---|
| 1 | `npm run build` | 0 | 11:12:54 PM MT, Dec 6 | 11:12:58 PM MT, Dec 6 | `1-build.txt` |
| 2 | `npx tsc --noEmit` | 0 | 11:12:58 PM MT, Dec 6 | 11:13:00 PM MT, Dec 6 | `2-tsc.txt` |
| 3 | `npm test -- --maxWorkers=2 --exclude tests/core/page.test.mjs` | 0 | 11:13:00 PM MT, Dec 6 | 11:45:35 PM MT, Dec 6 | `3-test.txt` |
| 4 | `npm test -- --maxWorkers=1 tests/hands/page.test.mjs` | 0 | 11:45:35 PM MT, Dec 6 | 11:47:51 PM MT, Dec 6 | `4-hands-page.txt` |
| 5 | `npm test -- --maxWorkers=1 tests/core/page.test.mjs` | 0 | 11:47:51 PM MT, Dec 6 | 12:05:12 AM MT, Dec 7 | `5-core-page.txt` |
| 6 | `npm run -s determinism` | 0 | 12:05:12 AM MT, Dec 7 | 12:06:11 AM MT, Dec 7 | `6-determinism.txt` |
| 7 | `npm run -s perform -- --take whole` | 0 | 12:06:11 AM MT, Dec 7 | 12:07:05 AM MT, Dec 7 | `7-perform.txt` |
| 8 | `npm run -s walk -- --inputs out/work/takes/whole.inputs.json` | 0 | 12:07:05 AM MT, Dec 7 | 12:07:33 AM MT, Dec 7 | `8-walk.txt` |
| 9 | `npm run -s take -- --file out/work/walk/whole.inputs.take.json` | 0 | 12:07:33 AM MT, Dec 7 | 12:07:34 AM MT, Dec 7 | `9-take.txt` |
| 10 | `npm run -s determinism -- --scene world --take out/work/walk/whole.inputs.take.json --frames 0,45,90 --name gate78` | 0 | 12:07:34 AM MT, Dec 7 | 12:23:49 AM MT, Dec 7 | `10-world.txt` |

Commands 1 to 5 are the five the lead asked, in its order. Command 3 is the batches' form of `npm test` (two workers, `tests/core/page.test.mjs` apart), as the lead's note of 10:56 PM MT lets stand; it holds `tests/hands/page.test.mjs` among its files, and command 4 runs that file once more, whole and alone. Command 5 runs `tests/core/page.test.mjs` whole (no `PAGE_PART`), alone, one worker. The commands after them are the batches' other lines (the determinism line; the performer's take made, walked and held against the kept one; the world's line), so this tree has all five lines of a batch. `npm test` is `vitest run --reporter=default --reporter=./tools/lib/test-builds.mjs` (`package.json`).

## What each printed

- `1-build.txt`: exit 0; `built in 3.77s`
- `2-tsc.txt`: exit 0; `0 bytes of output`
- `3-test.txt`: exit 0; Test Files 244 passed (244); Tests 2537 passed | 1 expected fail (2538); Duration 1953.83s (transform 8.15s, setup 0ms, import 181.30s, tests 3679.45s, environment 23ms)
- `4-hands-page.txt`: exit 0; Test Files 1 passed (1); Tests 3 passed (3); Duration 135.72s (transform 358ms, setup 0ms, import 1.23s, tests 134.22s, environment 0ms)
- `5-core-page.txt`: exit 0; Test Files 1 passed (1); Tests 76 passed (76); Duration 1039.87s (transform 3.62s, setup 0ms, import 2.06s, tests 1037.42s, environment 0ms)
- `6-determinism.txt`: exit 0; `determinism: frames 0, 45, 90 at 1280x720, tier preview; take hash 03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`
- `7-perform.txt`: exit 0
- `8-walk.txt`: exit 0
- `9-take.txt`: exit 0; `kept take: THE SAME: 39238 ticks, sum 34bb0a67f5069e56a3c68b34637af0c6a527af79170c9e8f4d80445934e8cca1, as tools/kept-take.json keeps it`
- `10-world.txt`: exit 0; `determinism: frames 0, 45, 90 at 1280x720, tier preview, in the world, the take of out/work/walk/whole.inputs.take.json, each frame alone in 2 fresh processes; take hash 5110ea433141b08dd6f50b980a5ab2f919d52252375f6d8ae8ac50b7ee7155ad`

`tests/core/page.test.mjs`, the tests the reporter prints with their times (the slow ones), from `5-core-page.txt`:

```
 ✓ tests/core/page.test.mjs (76 tests) ... 1037423ms
     ✓ answers with every call of the frame interface, and says what stands in  ... 1086ms
     ✓ draws a frame as the same pixels alone, in a run and out of order, and a take made twice is the same take  ... 9341ms
     ✓ is stepped by the test: the same tick one at a time or in groups, and a reload starts at the start  ... 1159ms
     ✓ flags the still of a view that is not built, and refuses a view of the world that cannot be drawn yet  ... 2419ms
     ✓ fills a window of 1356x848 in live mode, at the size it is shown, and again after a resize  ... 6133ms
     ✓ fills a window of 800x600 in live mode, at the size it is shown, and again after a resize  ... 3214ms
     ✓ fills the window when the page is opened with no parameters  ... 979ms
     ✓ a page whose seam is given no drawing, opened with no word on the scene, fills its window with the test scene, and again after a resize  ... 3026ms
     ✓ a page whose seam is given one drawing, opened with no word on the scene, fills its window with the world, and again after a resize  ... 3001ms
     ✓ the site as it ships, opened with no parameters, fills its window with the scene its own list of drawings names, and again after a resize  ... 66203ms
     ✓ keeps a capture at its fixed size: centred and fitted inside the window, never larger than its own pixels  ... 865ms
     ✓ a page that draws by itself gathers its frames in the flat view: each frame is laid into the frames before it, over the samples of the film tier; the  ...  1814ms
     ✓ a turn of the head leaves no trail in what a page gathers: the picture gathered through a turn there and back stands nearer to the picture gathered at ...  2266ms
     ✓ what moves by itself leaves no second outline in what a page gathers: where the post of the tests' scene stood a frame before and its ground stands no ...  3507ms
     ✓ state() after a refused drawing: from the tick at which the contract refuses a folder's list, state() gives the walk's state as at any other tick and  ...  1078ms
     ✓ state(), step(ticks), inputs(list) and events() answer from the one state, made and stepped by src/walk/  ... 344ms
     ✓ the set-back points are presets by the names the walk gives them: listed, taken from the address and named by a take, and not built where no floor lie ...  1065ms
     ✓ the words of the list are drawn as letters in the world: turned to the walker, and gone when their line leaves the list  ... 635ms
     ✓ a capture asked for the picture without the floating words draws the same tick without them: the list still counts its line, nothing of it is drawn, a ...  1567ms
     ✓ a capture turns the floating words off and on at a call: with the call off the picture is the bytes of the page opened without them, and on again the  ...  2013ms
     ✓ the reading test on the grey world: a line at messages.readDistanceM in the desktop view stands where the world puts it, warm white on its shadow, and ...  1270ms
     ✓ under a look whose last pass lays air by the depth it reads, a line of words takes the air of its own place: the same before nothing and before the fl ...  5464ms
     ✓ before a bright ground a line of words gets the stronger shadow, by the light that lies behind it: its letters stand at 4.5 to 1 or more against what  ...  2838ms
     ✓ a line of words comes and goes softly: it shows by how long it has stood and by how soon it is gone, over engine.wordsFadeInSeconds and engine.wordsFa ...  3401ms
     ✓ a line of words is not cut by a thing beside it: it is drawn over what stands within engine.desktopHandFarM before it, and a wall further off before i ...  3248ms
     ✓ a frame of a run of a list of inputs is drawn from the state at its tick: in any order, and frame B after frame A equals B on a fresh load  ... 1035ms
     ✓ the views of the blockout are drawn from the same data, each its own picture, and a view of a surface says it is not built  ... 771ms
     ✓ a rig that moves by itself reads against floor and wall from the walker's eyes at 2.5 m, by the pixels; drawn as a thing like any other, its top is th ...  1282ms
     ✓ live draws the world when a folder hands over a thing to draw, steps it in real time, and autopilot says the performer is not built  ... 1375ms
     ✓ the site as it ships makes the one state from its own cut of the config and the world files, and names what its folders hand in to draw  ... 1377ms
     ✓ a world that no folder draws says so and is empty; a world that one folder draws names it, and a visitor is shown it  ... 615ms
     ✓ autopilot plays a take that is handed in as a file of the site named in the address: it ends in the state and at the tick that `npm run walk` gives fo ...  86819ms
     ✓ autopilot with a take that is not there, or a word that is no file of the site: the page says that it is not played, and the walker stands at the star ...  158831ms
     ✓ autopilot plays a take that is packed with gzip: told by its bytes, under its own name and under a plain one, unpacked by the browser, and the same ta ...  62542ms
     ✓ autopilot with a file of the site that cannot be played, a packed file cut short or a file that holds no take: the page says the fault and plays nothi ...  12466ms
     ✓ a look is given its part in the address, as `npm run look -- --part` gives it: the page draws the world for it and the still says what the picture hol ...  65898ms
     ✓ a look of a part is of that part: with the part and the mark of a look in the address the still's camera is turned to the part's middle and stands whe ...  2607ms
     ✓ a built model is drawn: its .glb is loaded with its colour and normal maps and stands under the light groups, the same picture on every load  ... 10853ms
     ✓ a built model with a skin is drawn with it: at rest the picture of the same shape with no skeleton, bent where a bone is set by its name, the same fra ...  6974ms
     ✓ a still of a judged view is drawn from the view's own camera, as the layout carries it; a view with none stays at the walker's eyes  ... 4010ms
     ✓ a still that sits beside a picture is drawn without what the hands' folder hands in, and its record names it; every other still and a frame of a take  ...  2584ms
     ✓ a still beside no picture whose view names a place is the eyes of a walker who stands there, with the hands' things and the light as they are on him;  ...  2715ms
     ✓ a still beside no picture whose view names a folder's own unit shows that folder's things held up, where its drawing knows how, and its record says so ...  1717ms
     ✓ the light the walker carries: a seam whose folders hand none in gives a picture without the field and asks its look as before; where a folder hands on ...  3521ms
     ✓ a still of a view that names a state is drawn of the world in that state: made anew from the state's preset, at its tick; the page's own run stands as ...  2330ms
     ✓ a still takes a tick in capture mode: the world of the view's state at the tick asked for in place of the state's, said in the record as a working sti ...  1773ms
     ✓ on the site as it ships, every view of the config that names a state is drawn in it, from its camera or, beside no picture, from a walker's eyes; the  ...  9817ms
     ✓ on the site as it ships, the still of the landing keeps what waits on the hands' post and names it: the machete, the lantern on its hook and the hook  ...  56745ms
     ✓ on the site as it ships, a look is of the part it is given: with the two words `npm run look -- --part <id>` puts in the address, the still of the uni ...  148363ms
     ✓ the look reaches the drawer through one hook: it is handed the picture, the frame and the drawer's group, draws the sample and its own views, dresses  ...  9255ms
     ✓ the last pass turns its contrast about the middle and cuts no channel that held light to nothing: a dark colour with red over green and blue keeps all ...  2917ms
     ✓ a built model that names a file for a tier is drawn from the file of the page's tier, and from the new tier's once the tier is changed; at a tier it d ...  3003ms
     ✓ built models are drawn in the order of the list, whichever file was read first: two sheets that lie in one plane give the same frame with the first fi ...  3162ms
     ✓ the look is told the tier by its name before every frame: the page's tier with its count of samples, and the same name with one sample where a diagnos ...  695ms
     ✓ a desktop walks the world: the keys and the mouse become the inputs of a tick, and state() shows what they did  ... 415ms
     ✓ an emulator run: a session is entered, and the head, a hand, a squeeze and the sticks become the inputs of a tick  ... 656ms
     ✓ an emulator run with smooth turning switched on by the page's address: the main hand's stick turns the walker a tick's share of walk.turn.smoothDegree ...  1639ms
     ✓ an emulator run on the site as it ships: the same page a visitor gets enters a session, and the head and a squeeze reach state()  ... 42603ms
     ✓ an emulator run: the world is drawn into the session, both eyes; each eye holds drawn pixels, the two differ, the picture follows the rig of the state ...  1045ms
     ✓ an emulator run: the words that float are drawn into the session too, each eye: a line against the dark adds drawn pixels, and the pictures are not th ...  1546ms
     ✓ an emulator run: the call that turns the floating words off and on holds in the session too: each eye with the call off is the eye of the page opened  ...  1853ms
     ✓ an emulator run: the greys of the stand-ins in a session are the flat view's, within one step of 255: the drawer applies the flat view's curve and the ...  158847ms
     ✓ an emulator run: where a look draws the sample of the flat view it draws each eye of a session too, through its own passes and the last pass with its  ...  2252ms
     ✓ an emulator run: an eye the device gives no size is not drawn: where one eye is laid over the whole layer and the other has no width, a look draws the ...  565ms
     ✓ an emulator run: a session the device ends by itself is over for the page too; the flat view draws as before, the ticks go on, and the page enters aga ...  839ms
     ✓ an emulator run: the same inputs give the same state with a session and without one  ... 797ms
     ✓ an emulator run: the start panel shows one button where the browser can give a session, a session is asked only from its press, and the control beside ...  2884ms
     ✓ in a browser with no WebXR the page has no session to enter, and says s  ... 326ms
     ✓ is thrown by the frame in capture, as before  ... 3201ms
     ✓ stops the drawing in a window and says so on the page, after a resize too  ... 802ms
     ✓ holds the world and says so, and the drawing goes on when it is given back: while it is lost no tick runs, no frame is counted and the page tells the  ...  9381ms
     ✓ counts a context that was taken and given back between two frames, where no frame met it lost: a tab laid aside draws no frame, so the page learns of  ...  1884ms
     ✓ after a context was given back, a thing made before the loss may be dropped in any frame, the first one too: the graphics side refuses that delete, wh ...  2684ms
     ✓ says so loudly in a browser with no WebGL2, and its ready fails instead of hanging  ... 337ms
```

`tests/hands/page.test.mjs`, alone, from `4-hands-page.txt`:

```
 ✓ tests/hands/page.test.mjs (3 tests) ... 134220ms
     ✓ take the machete and the lantern at the dock and put them where they ride, in the state the page gives  ... 53420ms
     ✓ are taken and put away by the mouse and the keys of a desktop alone: W walks to the dock, the mouse turns to the post, E and Q aim a hand, the wheel r ...  4000ms
     ✓ are taken and put away in the headset emulator: the stick walks to the dock, each controller is held at its tool, a squeeze takes it, and let go where ...  71845ms
```

## Memory and disk

Read every 10 s (`mem.log`: time, chrome processes, their memory together in kB, the largest in kB, MB free). "Together" is the sum of each chrome process's resident size, so memory the processes share is counted once for each of them: it can stand above what the machine had in use (at 23:56:56, 42 processes, 5,928,284 kB together, while 5,163 MB stood free of 7,957 MB). The least free under each command:

- `1-build.txt`: least free 7,185 MB at 23:12:54 (0 chrome processes, 0 kB together, the largest 0 kB); the most the browsers held together 0 kB at 23:12:54 (0 processes).
- `3-test.txt`: least free 2,163 MB at 23:17:56 (20 chrome processes, 6,440,284 kB together, the largest 1,312,052 kB); the most the browsers held together 6,440,284 kB at 23:17:56 (20 processes).
- `4-hands-page.txt`: least free 5,044 MB at 23:46:13 (9 chrome processes, 2,721,220 kB together, the largest 1,242,288 kB); the most the browsers held together 2,776,772 kB at 23:47:34 (9 processes).
- `5-core-page.txt`: least free 4,704 MB at 23:58:16 (9 chrome processes, 2,924,360 kB together, the largest 1,421,104 kB); the most the browsers held together 5,928,284 kB at 23:56:56 (42 processes).
- `6-determinism.txt`: least free 6,618 MB at 00:05:28 (9 chrome processes, 1,220,332 kB together, the largest 349,216 kB); the most the browsers held together 1,220,332 kB at 00:05:28 (9 processes).
- `7-perform.txt`: least free 6,706 MB at 00:06:59 (0 chrome processes, 0 kB together, the largest 0 kB); the most the browsers held together 0 kB at 00:06:19 (0 processes).
- `8-walk.txt`: least free 6,668 MB at 00:07:29 (0 chrome processes, 0 kB together, the largest 0 kB); the most the browsers held together 0 kB at 00:07:09 (0 processes).
- `10-world.txt`: least free 3,297 MB at 00:16:44 (9 chrome processes, 3,613,028 kB together, the largest 2,678,772 kB); the most the browsers held together 4,328,984 kB at 00:19:55 (9 processes).
- The kernel's count of processes ended for want of memory: 3 before the first command, 3 after the last: no process was ended in the gate.
- Disk (`disk.log`, every 20 s: time, MB of test builds under `out/work/test-*`, MB free): the most the test builds used 605 MB at 23:48:19; the least free 5,574 MB at 23:50:19.
- The engine's line "ended under" (a browser ended under the page test and the test run again inside the file) stands 0 times in the three test logs.

## Where it stands

GREEN on the gate tree: every command above ended with exit 0, each alone, and the tree stood unchanged after them.
Batch 79 is laid on this head with the heads the lines offer, and its five lines run on its own head.

After the gate `main` moved from `7b0db094` to `4d81e8ca` in `kit/CLOCK.json` and `kit/PROGRESS.md` alone (`git diff --stat`). It is merged (`e34a0c05`, 12:26 AM MT, Dec 7), and the thirteen test files that read those two files ran again on the merge: 13 of 13 files, 256 of 256 tests, exit 0. The four have not run on the merge. MEASURED.
