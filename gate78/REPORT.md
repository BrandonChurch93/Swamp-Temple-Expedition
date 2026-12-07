# The gate on batch 78: REPORT

Written 12:24 AM MT, Dec 7, 2026, from the clock, by tools_builder. Asked by the lead's notes of Dec 6, 2026, 10:46 PM MT (point 2) and 10:56 PM MT. Every line here is MEASURED on this machine from the raw logs in this folder, unless it says STATED.

## The result

GREEN: every command below ended with exit 0, each run alone, one heavy run at a time. No test was skipped or changed, and none was run again after a red: there was no red. (`tests/hands/page.test.mjs` ran in command 3 among the other files and once more alone in command 4, as asked; green both times.) The tree stood unchanged after the runs (`status: 0 changed`).

## The tree

- Branch `agent/tools-gate78`, commit `d4b7368bcddf2433611250db2892755f0594960a`, tree `a4fa9a91219b5c0a1cd5b20488e048383b67967b`. It is never offered for a merge.
- It is batch 78 (`agent/tools-batch78`, commit `373fe48a7f8642c9029e64175792ce8497edc99e`, tree `9ce05e189bcbe0d96e6ab2e4c3d606ec19c0266f`) and over it one commit of `config/showcase.json` alone (3 lines in, 3 out): the three changes of addendum 016, Part B, word for word from `kit/addenda/016-the-stone-disc-in-the-layout.md` on `main`, made in place by text, no other byte moved.
- `config/showcase.json` on this tree: git blob `7be64eda42688059ec17d7c448d63eb2ed8f2d2b`, sha256 `20d98b4d76bbe7bb9b83ff9407f8be231b812d5cdefcf2f965c659b7529642bc`, 372907 bytes. It equals the blob the lead named for its local `62b88874` (`7be64eda42688059ec17d7c448d63eb2ed8f2d2b`, sha256 `20d98b4d76bbe7bb9b83ff9407f8be231b812d5cdefcf2f965c659b7529642bc`, 372907 bytes; STATED by the lead's note of 10:56 PM MT): it is the trial's config.
- `main`: the tree holds `origin/main` `7b0db09442acb1c6bd2abf5a678a50003f734e33` (yes, by `git merge-base --is-ancestor`), as it stood when the gate began. The lead's note names `a3b7fdf0`; `main` moved after it to `c6e97491` and `7b0db094` in `kit/CLOCK.json` and `kit/PROGRESS.md` alone, and the tree holds all three. When this was written `origin/main` stood at `4d81e8ca`: it moved after the tree was made, in `kit/CLOCK.json`, `kit/PROGRESS.md` alone (`git diff --name-only`); the gate did not run on that.
- Batch 78 holds batch 77's green head `ec9c2642d44c69d8db4404a81ff7e90f291304b7` (its five lines green on `b41d283a`, 10:02:11 PM to 11:07:47 PM MT, Dec 6; `parts/reports/batch-77.md`) and over it three heads, each merged unedited, no clash: far's `ff76a86528a228821cace4e6bad4eebed68cabde` (merge `784bb2dc`); the engine's `6e416730d57d4f0af5e711c83ed1ba20730e32b1` (merge `e7c3d60e`), which holds `6c128a1f` (yes); the hands' `f3ef94f33ab583555f27a09652b87064446a5ff7` (merge `9bcfd1d0`), which holds `8b6e526b` (yes) and `ac99320e` (yes); then the register made again by `npm run parts` (`373fe48a`).
- Against `origin/main` `7b0db094`, under `world/`, `config/`, `kit/` and `package.json` (`git diff --numstat`):

```
2326	108	config/look.json
171	30	config/showcase.json
2	1	package.json
5	5	world/layout.json
```
- `world/layout.json` differs from main's in the stone disc's entry alone, as addendum 016 says it will until the merge ("Until then `main` carries the entry as it was"); the batches have held these bytes since batch 55. `config/look.json`, `config/showcase.json` and `package.json` differ by the batches' work, named batch by batch in `parts/reports/`.
- `world/layout.json` on this tree: sha256 `1f699fd336d97f272fd7e03721def2e6fea1c7ebc5d73abc02c2c95f105f3961`; `config/showcase.json`, `world.layout.sha256`, reads the same.
- The machine: 4 processors, 7,957 MB, no swap; node v20.20.2; TypeScript 7.0.2. No other build or test ran beside the runs.

## Every command, in the order run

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

## The raw logs in this folder

| File | Bytes | sha256 |
|---|---|---|
| `1-build.txt` | 1659 | `450433f7bac5d64c929ff7d4a77d5322463e898de02c8b2a22d2481f6169a357` |
| `10-world.txt` | 2013 | `94acf2649e362a1343b308b6e660309661b4ac8ccb3c02e5c0cc66230f4c1373` |
| `2-tsc.txt` | 0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` |
| `3-test.txt` | 179641 | `b9a0198640abee7af8bc3e7b0866aafb36098f1e826fdb215af075ccfee9e30c` |
| `4-hands-page.txt` | 1270 | `70a3760933a7f2196158fb8a7e323737abc1f41538e571c1fb5eb0afd5ac724d` |
| `5-core-page.txt` | 21581 | `57ab6ab36824db3bd438727ed437abc884242114709560d6b9ef7c9d273a55b2` |
| `6-determinism.txt` | 1416 | `7768bd32ebbc60c64a8f3cfc1815ccf8d63339ba00214292bd6290ecf61c31f0` |
| `7-perform.txt` | 5571 | `c16892031bf9d6f0abfe20a41c6cb294f5a0223c6b8fb69885a8565449229ea9` |
| `8-walk.txt` | 832 | `acd7b48649db14a7a98b4a3a9c4abfaaaf0f7b6e58974ee064959cb0c3bf3a69` |
| `9-take.txt` | 263 | `49c133b1e17e845f8a97a134b074de73d01d1e1ed1a51712fbd1f6d0f0142b93` |
| `commands.log` | 1877 | `91203f31030ddf549316009548aa963a1aded16e1f04b1f25d790e88a66ded08` |
| `disk.log` | 3614 | `7142542972b35f1f314734f4c735c0633944b0f7bb5ee2939cf59f223f18a6a6` |
| `mem.log` | 12718 | `b72e540eaca8dcf6dd39470b603ec6df81d34ef5c63cd727eaab32d808d19675` |

The logs are as the commands wrote them, colour codes and all; nothing is cut. `commands.log` holds each command's exit code, start and end as the runner wrote them; `gate78.sh` is the runner; `cfg016.py` made the config's commit.
