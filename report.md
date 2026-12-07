# report.md of scenes_near_builder (branch `agent/scenes-near-report`, never merged)

Written Dec 7, 2026, 7:28 AM MT (clock read 07:27:56), whole, ahead of the limit of 8:55 AM MT, by hand beside a running four (no script runs beside it). The whole report before it: 6:17 AM MT, Dec 7, added to at 6:34, 6:53, 6:55, 6:58, 7:20 and 7:23 AM MT; all of them are folded in here (the file's history on this branch holds them word for word). What happens between now and 8:55 AM MT is added under this paragraph's next one, newest first. The next whole report: 10:55 AM MT, Dec 7. Asked by the lead's notes n3045 and n3046.

The saved notes (the lead's of 10:07 and 10:12 PM MT, Dec 6; the deputy's of 4:58, 5:19, 5:29, 6:59 and 7:06 AM MT, Dec 7, the last with its correction of 7:09: `S07` reads `S06`) were read again after each cut of my memory. My mail goes to `/root/lead_deputy`. I mail no take, no limit and no head (ask B): each take stands here and on my branch with its frame beside its picture and with what still looks wrong said plainly.

## Added 8:29 AM MT, Dec 7 (clock read 08:28:51): n3059's trials 1b and 2 drawn in the scratch copy; what moved

The scratch copy: a detached checkout of `0265ea87` outside every branch (`ste-trial`); each trial was written into its `world/layout.json` by code, with the layout's check value in its `config/showcase.json` (one line; without it the build stops: "The sha256 of world/layout.json is ..., and `world.layout.sha256` is ..."); both files were put back after each trial (MEASURED: the copy shows no changed file). Nothing of it is committed or pushed. It ran 8:15:16 to 8:28:02 AM MT. MEASURED:

- Trial 1b (the camera 1.800 m back; 2 lines of the layout differ): build 0; `landing.test` drawn at film tier; `npm run determinism` 0, PASS, take hash `03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`: the take's hash does NOT move.
- Trial 2 (the boat 1.800 m toward the dock, with its `line_in`; 3 lines of the layout differ): build 0; `landing.test` drawn; determinism 0, PASS, the same take hash: it does NOT move either.
- Seen beside `S01`, unmarked (`landing-test-S01-and-TRIAL-E-1b-camera-back-film.jpg`, `landing-test-S01-and-TRIAL-E-2-boat-forward-film.jpg`; STATED, my eye):
- 1b: the bow, its thwart and the rope's coil stand in the foreground, as `S01` has them, but right of the middle (x 0.43 to 0.63; `S01` 0.34 to 0.64) and smaller. The cost shows: the dock and its posts stand smaller and further off than in `S01` (the fit's 120 px): the near post with the lantern is no longer the large post at the right of the bow.
- 2: the dock and posts stand as now, where `S01` has them. The boat's boards fill the foot of the frame from x 0.43 to 0.63, but the bow's end lies UNDER the platform's corner: the thwart shows as a dark edge below the deck, the rope's coil is not seen. It does not read as `S01`'s bow lying free before the dock.
- Neither is `S01`: the picture has the bow free, left of the near post, where the layout's platform stands square. A third trial, 2b (the boat 1.8 m forward and 0.8 m left, clear of the platform; numbers in the addition of 8:13 below), is drawn next, with a small run of tests on it and on 1b for "what else moved"; its verdict and the one pair for this branch come in the next addition.
- What else moved, so far: the take's hash: not moved (MEASURED, both). Other views: the config names this camera in one view, `landing.test` (READ). The walk and the set-backs: UNKNOWN until the small run has ended.

## Added 8:13 AM MT, Dec 7 (clock read 08:13:26): n3059's scratch trial of ask E, the numbers (the frames follow)

By code (`out/work/near/scratch/trial_e.py`; nothing drawn on a picture; no file under `world/` or `config/` of any branch touched). The fit is counted as the layout counted it: the ten landmarks the camera of `S01` was fitted over (pixels of the 2,720 by 1,530 picture against the layout's post tops and feet; read from the planning's fit script, a text file), my count for the camera as it stands gives mean 23.5 px, worst 57.6 px at "leaning post at the deck": the same as the layout's own `fit_numbers` (23.5, 57.6), so the count is right. MEASURED. "The bow" is the top front edge of the layout's box `areas[0].solids[4]` (`Flat boat`, centre 3.1, -1.125, 67.2; size 1.2, 0.45, 4.5; so z 64.95, y -0.9).

- NOW (`areas[0].cameras[0]`: `p` 2.575, 0.488, 67.611; `look_at` 2.951, -0.291, 62.686; `vfov_deg` 39.72; pitch -8.96 degrees): the bow stands 0.958 down the frame, x 0.42 to 0.75. `S01` has the bow's front edge about 0.70 down, x about 0.34 to 0.64 (by eye, STATED). So in our frame only the bow's last edge shows at the foot: that is why the bow and its rope are "not in the foreground" (n3053).

Trial 1, the camera, one value alone each, the bow brought to 0.700 down:

- 1a, pitch alone: `look_at` 2.935, -1.143, 62.898 (10.08 degrees further down). Fit: mean 383.9 px, worst 409.5 px. Does not pass.
- 1b, the camera's z alone: `p` 2.575, 0.488, 69.411 and `look_at` 2.951, -0.291, 64.487 (1.800 m back; the camera then stands 0.04 m before the boat's stern end, z 69.45). The bow x 0.43 to 0.63. Fit: mean 120.3 px, worst 360.4 px at "near post at the deck". Does not pass.
- 1c, the camera's height alone: `p` y -0.067 (0.555 m lower: 1.13 m over the water). Fit: mean 191.3 px, worst 372.3 px. Does not pass.
- 1e, z, pitch and lens free together: `p` z 69.508, pitch -9.04, `vfov_deg` 37.73. Fit: mean 121.4 px, worst 355.7 px: no better than 1b.
- 1d, all six free, the best fit any camera has with the bow at 0.70 (place within 3 m, 0.6 m, 4 m of now): `p` 1.076, 0.492, 71.611; `look_at` 1.937, -0.02, 66.712; `vfov_deg` 27.11. Fit: mean 59.5 px, worst 223.7 px. It stands 2.2 m behind the boat's stern over open water, at the edge of what I let it move: not a small change.
- So the smallest change of the camera is 1b (one number pair, z + 1.8 m), and it costs the fit: 23.5 px becomes 120.3 px. No camera holds both the posts and the bow: the picture draws the bow 1.8 m further from the eye than the layout's boat has it.

Trial 2, the boat, the camera left alone:

- 2: `areas[0].solids[4].centre` z 67.2 becomes 65.4 (1.800 m toward the dock); with it `areas[0].solids[4].line_in` (its glide's two points, z 75.2 and 67.2 become 73.4 and 65.4). The bow stands 0.700 down, x 0.43 to 0.63. The camera's fit is untouched (23.5 px, 57.6 px). What it meets: the boat's box then runs z 63.15 to 67.65; the platform (`Landing platform of the dock`, x 2.90 to 5.40, z 60.40 to 64.40, underside y -0.80) lies over the bow's right 0.80 m for 1.25 m (the boat's top is y -0.90: 0.10 m under the deck's underside, so the boxes do not cut each other, the bow slides under the platform's corner); the near mooring post's box (x 3.69 to 3.89) meets the boat's right side (x 3.70) by 0.01 m. The path's first point (`areas[0].path[0].p` 3.1, -1.1, 66.0: "In the boat") still lies inside the boat (z 63.15 to 67.65). The camera (z 67.611) then stands 0.04 m before the stern end.
- 2b (mine, beside it): the boat also 0.800 m to the left, clear of the platform (centre 2.3, -1.125, 65.4): the bow 0.706 down, x 0.29 to 0.50 (further left than `S01` has it); it meets no other box; the path's first point then lies 0.20 m outside the boat's right side and would have to move with it.

What else moves (the walk, the set-backs, the take's hash, other views): the frames and the determinism line of trials 1b and 2 run now in a scratch copy (a detached checkout of `0265ea87` outside every branch; removed afterwards). Until they have run: UNKNOWN. READ so far: one view of the config names this camera, `landing.test`.

## Added 8:08 AM MT, Dec 7 (clock read 08:08:19): `0265ea87` is green; `boardwalk.test` beside `S02` measured by code (n3057); a new note n3059

**The head.** `0265ea87de29d7b21200fa1bcfa2c021f3cd44d4` (`agent/scenes-near-logrun`; on the remote, MEASURED 8:08) is GREEN by its four, run alone, 7:21:03 to 8:06:52 AM MT, MEASURED from its logs: build 0, test 0, tsc 0, determinism 0; 248 of 248 test files passed; 2,654 tests passed, 1 expected fail, 2 skipped; 2,680.99 s; determinism PASS ("9 draws in 4 fresh browser processes, every frame the same bytes alone, in a run and out of order"), take hash `03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81` (the same as before: the floor's wood of take 17 does not move the take). The line `FOR THE BATCH:` below names it now.

**n3057: what stands in the frame of `boardwalk.test`, by code** (`out/work/near/scratch/s02_frame.py`: the eight corners of each layout solid's box and every point of my files, through the layout's camera of `S02`, as shares of the frame, x from the left, y from the top; nothing drawn on any picture). MEASURED unless said. Where `S02` has a thing is by my eye on the unmarked pair, STATED.

- The camera: at 0.508, 0.55, 42.6, pitched down 13.1 degrees, heading straight up the way (x per z -0.006), 0.5 m right of the way's middle line.
- The steps: `Flight step 1` to `Flight step 10` stand at x 0.40 to 0.55, y 0.25 to 0.39, 19 to 23 m off. `S02` has them at about x 0.31 to 0.71, y 0.48 to 0.62. So ours are 0.15 of the frame wide where `S02`'s are 0.40 (2.7 times; the layout's own words say 2.8) and stand higher. They ARE in the middle: their middle is x 0.478. LAYOUT's.
- The heads: all four stand in the frame. Near left x 0.337 to 0.406, near right x 0.555 to 0.620, both y 0.044 to 0.200, 22 to 24 m off. Far left x 0.378 to 0.420, far right x 0.551 to 0.592, both y 0.171 to 0.263, 35 to 37 m off. The far pair stands BEHIND the near pair and its plinths (near left plinth x 0.338 to 0.410, y 0.200 to 0.235): two thirds of each far head's width is covered, the rest is a sliver 35 m off in the fog. So "four heads" in `S02`, two in ours: LAYOUT's (the four stand in two rows up the way, 13 m apart; `S02` draws them side by side at about x 0.28, 0.37, 0.64, 0.74). "Far left of the middle": by the layout the pair's middle is x 0.478, 0.022 of the frame left of the middle, because the camera stands 0.5 m right of the line. In my frame of take 128 (film tier) the two heads stand at about x 0.37 and 0.58 (STATED), as measured. If the frame on `main` at preview tier shows them further left than that, I cannot say why from here: UNKNOWN.
- The temple: its front tiers stand at x 0.39 to 0.58, y 0.10 to 0.22, 41 to 44 m off; the round door x 0.464 to 0.509, y 0.132 to 0.215. Small: LAYOUT's. Dark: the BUILD's (the far builder's stone, the look's light and fog).
- The heads dark: the BUILD's (the hero second builder's heads, the look's light).
- The deck's end: the frame's foot meets the deck's top at z 40.78; the deck ends at z 40.00: 0.78 m of deck stand in the frame, and the deck's end edge lies at y 0.785 to 0.828, x 0.19 to 0.55. `S02` has its deck end from about y 0.76 down. So HOW MUCH deck stands in the frame agrees with `S02`: nothing of the layout's to change there.
- The root over the deck: the layout's `Fallen branch across the planks` (1.13 m, turned 33.4 degrees; its note: "laid where picture 02 has it") stands at x 0.10 to 0.45, y 0.74 to 0.98; my file for it at x -0.24 to 0.43, y 0.71 and down (1,800 of its 2,284 points in the frame). It IS there, where `S02` has its root. In my frame it reads as a thin mossy branch at the foot; `S02`'s is thicker, pale and peeled. The BUILD's, mine: its thickness is the layout's box (0.12 m), its skin is mine.
- The tall plank in the middle: the layout's `Loose plank standing on end at the break` (0.25 by 1.2 by 0.1 m, at 0.625, -0.5, 40.05) stands at x 0.494 to 0.564, y 0.427 to 0.974, 2.5 to 2.9 m off: a board 1.2 m high across the middle of the frame. `S02` has at that same x (about 0.51 to 0.565) a single plank LYING, past a gap, y 0.75 and down. LAYOUT's: it holds the plank on end where the picture has it lying.
- The tilted broken planks: my file `torn-planks-at-the-break.glb` (no solid of the layout; built beside `LOOK`, which has the last planks broken and tilted there) and my `snapped-posts-at-the-break.glb` (the layout's solid x 0.22 to 0.28, y 0.76 and down; "Outline asks for snapped posts; not pictured"). They stand ON the deck's last 0.8 m and cover the whole boards that `S02` shows. The BUILD's, mine. Here `S02` and `LOOK` read against each other (ask G below).
- The shelf fungi on the post: my `bracket-fungus.glb` has 19 of its 3,489 points in this frame (x beyond the frame's sides, 4 to 6 m off, on the trunks): none stands on a post at the deck's end, where `S02` has four or five. The BUILD's, mine; no solid of the layout names fungi there.
- The white bars on the water: the look's (the deputy has told it).

**Ask G (new).** `S02` (whole flat deck end, a root over it, one plank lying past a gap, fungi on the post) reads against `LOOK` and the layout (last planks broken and tilted, a plank standing on end, snapped posts), and both views stand at the same place 2 m apart. The deputy's n3053 calls the broken deck beside `LOOK` good ("the broken deck read"). My recommendation, which I go by: the torn planks stay as `LOOK` has them; what I mend toward `S02` is what does not cost `LOOK`: fungi on the snapped post at the deck's end and a paler, peeled skin on the branch. That comes after n3059's trial and the walls.

**n3059** (the deputy, 8:00 AM MT; saved word for word, read again): a scratch trial of my ask E, the camera of `S01` and, second, the boat, with numbers, the camera's fit and one unmarked pair named as a trial; nothing of it committed. It comes next, inside this limit; the walls' take 18 after it. Two lines that read against each other, named: n3059 "The trial is made in a scratch copy, off every branch" beside the brief's "Nobody in the build moves a point or a solid of `world/layout.json`". My reading: the file of every branch stays as it is; a scratch copy that is removed afterwards is not the build's layout.

## Added 7:55 AM MT, Dec 7 (clock read 07:55:17)

- The four of `0265ea87` still runs (started 7:21:03 AM; `build 0` stands in its status; its tests were alive at 7:55:17, MEASURED by the list of running jobs). Nothing is green by it yet; the line `FOR THE BATCH:` below stays as it is.
- The measure by code for n3057 (`boardwalk.test` beside `S02`) is written and not run: no script runs beside a four on this machine. It runs right after the four ends; its numbers come as the next addition.
- My memory was cut at about 7:41 AM (last clock read before it 07:38:17; with the notes 07:42:56). The saved brief was read first, in order (the memory file alone, the notes, the state files); no slip; the count stays 132.

## Added 7:38 AM MT, Dec 7 (clock read 07:37:33): `boardwalk.test` beside `S02`, first by reading (the measure by code follows the four)

- READ in `world/layout.json` (the boardwalk's camera of `S02`, its own words): the camera stands at 0.508, 0.55, 42.6 and looks at 0.537, -0.583, 37.73, lens 42.72 degrees high; its fit "Does not pass" (14 points: mean 362 px, worst 619 px of 2,720). "RULED (Dec 2, 2026): held on the deck at the broken end", and: "The picture draws them about 2.8 times larger than they stand from the deck, so no camera on the deck sits both the planks and the temple." The layout's list of differences says the same of picture 02: "look target only for how far the stone heads and the temple stand beyond the break, and for the length of the causeway ... the picture draws the temple front, the flight and the heads about 2.8 times larger than they stand from there, and the causeway about 23 m long where the layout has 16 m."
- So, by the layout's own measure: "Past the water `S02` has the steps in the middle and four heads lit; ours shows two dark heads ... and a small dark temple": their SIZE and PLACE in the frame are the layout's (the flight stands at z 20 to 23.5, the near heads at z 18.6, the temple's front at z 0: 19 to 43 m from the camera, READ). That they are dark is the build's: the causeway's heads (the hero second builder's), the temple (the far builder's), the light and fog (the look's). How many heads stand in the frame and where: by code, after the four.
- "the foreground is tilted broken planks; `S02`'s is a whole deck end": both. The layout's: the camera stands 1.25 m over the deck and 2.6 m behind its end (the deck ends at z 40, READ) and looks 13 degrees down, so, by hand from those numbers (STATED until the script has run), the frame's foot meets the deck's top about 0.8 m before its end: no more than that strip of whole deck can stand in the frame, where `S02` shows about a fifth of its height as deck. The build's, mine: the torn planks, the snapped posts and the plank on end at the break stand up into that strip; they were built beside `LOOK` (which has the last planks broken and standing), and the layout's own note on the branch says "LOOK has broken last planks there and no branch". Two pictures that read against each other at the same place: `S02` (a whole deck end, a root over it) and `LOOK` (broken standing planks); both views are judged. I name both and change nothing before the measure.
- "a root lying over it": laid, by the layout ("Fallen branch across the planks", 1.13 m of the inventory's 3 m, "laid where picture 02 has it"); it lies at the frame's foot. "a gap, shelf fungi on the post": by code, after the four (my part `boardwalk.bracket-fungus` and the snapped posts: where they stand in this frame).

## Added 7:34 AM MT, Dec 7 (clock read 07:34:09)

- A note of the deputy reached me at 7:34 AM MT (n3057: `boardwalk.test` beside `S02`; "Measure by code, from `world/layout.json` and the scene, what stands in this view's frame, and say in your report which differences are the layout's and which the build's. Change no camera."). Saved word for word, read again. It is my first work now; the measure itself is a script, so it runs when the four has ended (no script runs beside a four); until then I read the layout and the view's numbers.
- The four on `0265ea87` still runs: `npm run build` 0, `npm test` not yet ended (the status file, read 7:34 AM MT). Nothing ran beside it.
- Read beside it, why the moss on the bark (the trial taken back at 7:16 AM MT) showed nothing: the page draws moss where the model's red says so in the look's one moss colour (`config/look.json`, `surfaces.mossColour` 0.035, 0.055, 0.015: darker than the bark's own 0.2, 0.11, 0.06), by `src/world/surfaces.ts` (the field takes `mossMask01` 0.5 of the red, the row's `moss01` 0.6, and moss begins at `mossEdge` 0.35). So a full red on a flank in shade turns dark bark into dark green: it cannot read in `boardwalk.look`, however strong my mask. "A stronger try" is struck from my list; `LOOK`'s trunks carry no bright moss on their flanks either (seen again, unmarked). What `LOOK` has there and ours lacks is the warm light on the furrows (the look's).
- Seen again in the frame of `logrun.test` (7:12 AM MT), of mine: the climbing roots at the left edge read as a flat orange band with no bark on it (`S06`'s roots there are lit orange too, but round and ribbed); the rings are cut deep with a heavy shade (take 18 makes them 0.03 m).

## Heads

- `agent/scenes-near-logrun`: `0265ea87de29d7b21200fa1bcfa2c021f3cd44d4` (pushed 7:19 AM MT; read on the remote 7:27 AM MT) = the merge of `main` at `864510f6a763ed975eda89a5166da164dba06a7c` (the remote's `main` at 7:27 AM MT, read) on `6013727beb148a83b3518f6ded68f2e7445e5e68` (the log run's broken wood, take 17). NOT GREEN YET: its four runs since 7:21:03 AM MT (`npm run build` 0; `npm test` running; the status file, read 7:27 AM MT).
- Under it `a2769ad837bc23c7c75d5e54e7258e6fb2e0e301` (take 130 of the boardwalk's bark, take 15 of the log run's logs, on `main` at `6e33856e`): GREEN by its four, every line 0 (below). Under it `c3d9e96e` (take 129), `82bca17f` (128), `fc0f8947` (127), `964fe05f` (126), `30c5bb9a` (123 to 125), `9480a246`, `ff82008f`, `b34ff3a9`: each GREEN by its four, as the reports before give them.
- `agent/scenes-near-bake`: `8104828cbe03d29eb4f1cdf6840934c98c2683b2` (pushed 7:26 AM MT; read on the remote 7:27 AM MT): the log run's stone, take 18, written beside the four, NOT RUN (its message says so). Under it `d5378ba9` (the rings of take 18), `da472c11` (the logs' numbers are take 15's again), `b743624f` (takes 16 and 17 and the moss on the bark, as run). The one place for `bpy`; never merged.
- `agent/scenes-near`: `ececbd23` (nothing is laid on it).
- Nothing lies uncommitted in my tree. Two jobs at once at most (n3046): the tests of every four run with two workers.

## Green or red, and by which lines

- `0265ea87`: GREEN since 8:06:52 AM MT (the addition of 8:08 AM above holds the four's lines). Before its four, on the same tree (MEASURED 7:17 to 7:19 AM MT): `npm run parts` 0 with nothing changed; `npx tsc --noEmit -p .` 0; the small run (`src/scenes/gate src/scenes/boardwalk src/scenes/landing src/scenes/logrun tests/scenes tests/parts tests/tools/gate.test.mjs`) 32 files, 199 tests, all passed.
- `a2769ad8`: GREEN. The four alone on it, 6:09:11 to 6:54:38 AM MT, Dec 7 (MEASURED, the run's own status and logs): `npm run build` 0; `npm test` 0 (247 files of 247; 2,646 tests passed, 1 expected fail, 2 skipped; 2,660.88 s); `npx tsc --noEmit -p .` 0; `npm run determinism` 0 (PASS; take hash `03a3547813b028a04187a858448dbbb8411a393a64569301ac170141f238dd81`, the same as before). `tests/core/page.test.mjs` passed inside it (ask r).
- The heads under it: as the reports of 6:17, 4:27 and 2:01 AM MT, Dec 7, and 8:40 PM MT, Dec 6, give them, line by line.

FOR THE BATCH: 0265ea87de29d7b21200fa1bcfa2c021f3cd44d4

(Changed in place at 8:08 AM MT, Dec 7: the four on `0265ea87` ended green, every line 0; the addition of 8:08 AM above holds its lines. Before it the line named `a2769ad8`.)

## Done since the last whole report (6:17 AM MT, Dec 7)

- The four on `a2769ad8` ended green at 6:54:38 AM MT; booked and offered at 6:55 AM MT.
- The three takes written beside that four ran at 6:55:54 to 6:57:19 AM MT, each exit 0 at the first go, and were framed (`logrun.test`, `boardwalk.look`, film tier, 6:58 to 7:12 AM MT: build 0, both views 0). Each was seen beside its picture and beside the frame before, unmarked:
  - The broken wood's take 17 (twelve lengths, 0.08 to 0.18 m wide; 240 triangles, 29,976 bytes; before 202 and 25,492): the lengths at the lower left read as broken boards where they read as sticks; a little nearer `S06`. KEPT, committed (`6013727b`) with its line in `ASSETS.md` and the top section of `src/scenes/REPORT-near.md`.
  - The logs' take 16 (stakes dark by their masks, a larger coil at the log): NOT laid, taken back. The deputy's note of 7:06 AM MT on take 15's frame: "the logs, spikes and ropes are good and stay." By my own eye the dark stakes stood nearer `S06`'s; his word holds, take 15 stays.
  - The moss on the bark of the four near trunks (the mean red of the skin above 0.5 m from about 0.06 to 0.12): NOT laid, taken back: no change could be seen in the frame. The step stays on the bake branch.
- `main` at `864510f6` merged (94 files), checks green, pushed 7:19 AM MT, the four started 7:21:03 AM MT.
- The deputy's notes of 6:59 and 7:06 AM MT: saved word for word, read again; what is mine and what is another's is named under "The deputy's lines" below.
- Read beside the four (nothing run): whose the log run's walls' gloss, bump and even rows are (the look's; below). Written beside it, NOT RUN: the log run's stone, take 18 (below, Next).
- Room on the disk was 4,832 MB after the merge; my spare worktree `ste-stub` (the trial branch `agent/scenes-near-limbs`, its head `e4741f20` on the remote) was removed from the machine, nothing on git changed; 5,912 MB free at 7:20 AM MT, 4,939 MB at 7:27 AM MT while the four runs (both read).

## The deputy's lines: mine or another's (he asks for it; each by reading or measure)

- Log run, "the logs, spikes and ropes are good and stay": they stay as take 15.
- Log run, "The walls there are glossy embossed square blocks, every block with the same bump, laid in even rows": the owner of that is the look builder. READ in `config/look.json` and `src/world/look.ts`: the walls wear the look's row `surfaces.byName.log-run-wall-stone`, and the page draws over them, by the world's place, the look's own courses (`surfaces.coursesByName.log-run-wall-stone`: `courseM` 0.6, `blockM` 1.05, `jointM` 0.025, `wearM` 0.12, `wearDeepM` 0.06: even rows of blocks 0.6 m by 1.05 m, each with the same edge that falls away), its pits (`surfaces.pitsByName`: `pit01` 0.7, `pitM` 0.035) and its gloss (`wetGloss01` 0.4). Under them lie my shapes (the bake's numbers, READ): the wall is 3.2 m high (the layout), cut into about four courses of 0.7 to 0.95 m, blocks 0.8 to 1.5 m long, joints 0.008 to 0.022 m, each block a little back or forward of its neighbour, half the corners chipped. The small even squares in the frame are the two nets one over the other. Recommendation (ask D): the look takes `log-run-wall-stone` out of `coursesByName`, or sets its wear to nothing, and lowers `wetGloss01`; I change no key. Mine: the carved rings ("cut shallow into the face") and the blocks' sizes: take 18, written.
- Landing, "the boat's bow with its rope is not in the foreground": the layout's. READ in `world/layout.json`: the solid `Flat boat` (centre 3.1, -1.125, 67.2; 4.5 m long) rests with its "bow against the near corner of the platform". MEASURED before (ask s): the view's camera stands over the boat at 2.575, 0.488, 67.611 and the frame's foot meets the boat's rim 7 cm before the bow's end; `S01` has the bow's thwart at about 0.70 to 0.79 down the frame. I move no solid and no camera. My thwart and coil of rope lie on the bow and come into the frame with it (ask E).
- Landing, "the lantern on the post is tiny and unlit; the tool stuck in the post reads as a thin stick": the hands builder's (ask u). "a red and yellow patch lies on the water at the lower right": the look's weed (ask t). "the water is flat, with no ripples and no wake": the look's water. Of the landing's lines nothing is mine to mend; seen again beside `S01` at 7:26 AM MT: of mine there the trunks' bark is a strong orange where `S01`'s is grey-brown against the light (the sheet under the look's tint and light), and my deck is dark where `S01`'s boards are pale and mossed (ask a).
- Boardwalk, "Missing: the temple behind the two heads": the far builder's temple under the look's fog; "the heads are dark posts with no faces": the causeway's heads (the hero second builder's). "The alligator there is a pale ribbed strip at the right edge": the creatures' (ask m).

## Pictures (the approved picture left, our frame right, film tier, unmarked)

- `p1.jpg`: `LOOK` and `boardwalk.look` with take 130. Worst fault: no temple behind the two heads and the heads dark (the far's, the look's, the causeway's); of mine: the bark's plates read blotched with pale spots on the right trunk, and no moss or lichen runs up the flanks.
- `p2.jpg`: S03 and `crossing.test` with take 129. Worst fault: the two standing heads are black blocks and the temple a pale ghost (the causeway's, the far's, the look's); of mine: the moss is yellow-green where S03's is grey-green, and its five veils hang in a row of one length.
- `p3.jpg`: S06 and `logrun.test` with the logs' take 15, the floor before take 17. Worst fault: the walls are glossy even embossed squares (the look's drawn courses over my blocks) and the floor pale and flat (the look's rows); of mine: the rings are cut deep and dark, the floor's wood is little. UNKNOWN: a frame of the head as it is laid (take 15's logs with take 17's wood); the next frames job draws it with take 18.

## Worst place by name

1. The log run beside S06: the walls (the look's drawn rows and gloss, ask D; mine: rings and blocks, take 18), the floor (the look's rows, asks i and C; mine: the wood, take 17 laid).
2. The boardwalk beside `LOOK`: of mine the trunks' flanks without moss (a stronger try waits); the light, the water's reflection, the temple are others' (ask z).
3. The gate beside S05: cold; pale grey smooth roots (ask y); my moss threads high up (tufts: prepared).
4. The crossing beside S03: the moss's hue (my sheet: a tone of it is planned).

## Next

- When the four on `0265ea87` has ended (about 8:06 AM MT): its lines booked here; green, it is offered.
- Then the log run's stone, take 18 (bake `8104828c`): the carved rings cut 0.03 m deep (0.06 before); the walls' courses 0.7 to 1.15 m (0.7 to 0.95) and blocks 0.9 to 2.3 m long (0.8 to 1.5). Baked, laid, checked, framed (`logrun.test`) beside `S06`; kept only if plainly nearer; then `main` merged, pushed, its four.
- Then, worst first: a stronger moss on the boardwalk's bark (after reading how the page draws the red); the hanging moss's sheet toward grey (boardwalk, crossing, gate); the gate's moss as tufts; the log run's fungi.

## Asks, each with my recommendation (n3045, point 2: I go by them and say so here)

One line each; the long form of a to x stands in this file's history (the report of 4:27 AM MT). New since 6:17 AM: D, E, F.

- a. The deck's boards pale in `LOOK`'s frame, dark at the landing: the look sets the wood by its keys; my test's bound stays. I go by it.
- b. The root bark grey, no sheet: the look warms its key; I change no key. (See y.)
- d. `tests/core/page.test.mjs` red under the full suite's load on some heads, green alone: its owner may look; I change nothing.
- e, g, h, k: DONE on my branch as recommended; each can be taken back.
- f. Leaves on the deck: not laid until the look has darkened the boards.
- i. The log run's 1,280 leaves cannot be read: the look's row `leaf-litter` is dark on a dark floor; the look lifts it for the log run; I add no leaves.
- j. The fungi bright orange tan whatever their masks hold: the look's row `bracket-fungus` and light.
- l. A still once gave a black frame with exit 0: the tools let `tools/still.mjs` fail on an all-black frame.
- m. White ribbed stripes on the water right of the deck in `boardwalk.look`: the alligator (the deputy says so too, 7:06 AM); nothing of mine stands there.
- n. Addendum 012, rule 4 (the split plank is not laid) against n3045 with `LOOK`, which has it: take 112 stays out until ruled.
- o. A thing along the water's surface is drawn twice (itself and a band beside it): the look's water; STATED, not measured.
- p, q. With far crowns out (takes 116, 122, 7) parts of the crossing's, the landing's and the gate's frames are pale empty fog: kept; the fog's warmth is the look's.
- r. `tests/core/page.test.mjs` counted 0 pixels of one built part four times inside a four, green alone each time; passed inside the last twelve fours. Green by n3043 e where it recurs, the file named.
- s. The boat's thwart and rope lie under the foot of `landing.test`: the layout's camera; nothing built. (See E.)
- t. Red-orange speckles and yellow blotches on the landing's water: the look's weed.
- u. Machete and lantern at the mooring post small and unlit: the hands builder's.
- v. The lichen on the trunks reads as hard-edged grey-white paint in `landing.test`: the look softens it.
- w. The cut lengths and chips at the break (thin, few, pale): a trial on a branch of its own, not yet run.
- x. The gate's striped wall of far trunks: 32 of the look's 260 far trunks stand in `gate.test` (MEASURED 4:35 AM): the look thins them or fogs them; my 16 fog trunks stay.
- y. The gate's pale roots and trunk: the look has a row `gate-root-bark` and, by the far builder's report (STATED there), a table that dresses the models naming `pale-root-bark-of-the-temple-tree` in it. I rename nothing and wait for the look's head.
- z. "the water lacks the sky's reflection" (the deputy's line for my part): the water is the look's. Recommendation: the look builder takes it.
- A. Two lines that read against each other: the deputy's note of 5:29 AM, Dec 7 (thick wooden stakes, pale hemp rope) and the lead's note n2990, point 4c, with my takes 3 and 5 (spikes of dark iron, ropes dark). I took the newest; the deputy's note of 7:06 AM confirms take 15.
- B. Two lines that read against each other: the deputy's note of 4:58 AM, point 3 ("Mail me only at your limit, when blocked, or when a head is ready") and the lead's correction of 10:12 PM, Dec 6 ("no mail for a take or a limit; mail the lead only if you are blocked"). The deputy's note also says "Nothing else changes". I take the lead's: no mail at a limit or for a head; this file carries both.
- C. "The floor is flat and pale: `S06` has wet dark flags" (the deputy, 5:29 AM): the flags' masks hold wet 0.95 already (READ); their colour is the look's row. Recommendation: the look darkens the floor's row for the log run; mine is the broken wood (take 17, laid).
- D. (new) The log run's walls' even embossed glossy rows: the look's drawn courses, pits and gloss on `log-run-wall-stone` (above). Recommendation: the look takes that row out of `coursesByName` or sets its wear to nothing, and lowers its gloss, so that the walls' own blocks read; I change no key.
- E. (new) The boat's bow in `landing.test`: the layout's camera of `S01` set lower or further back by an addendum, so that the bow stands at about 0.7 down the frame; I move nothing.
- F. (new) Two lines that read against each other: the deputy's note of 7:06 AM ("the carved rings cut shallow into the face") and my own takes 3, 12 and 15 of the stone, which cut the rings deeper because they read faint (0.024, then 0.05, 0.08, 0.06 m). I take the newest: 0.03 m in take 18; it can be taken back by one commit.
- The crossing's line of the note of 5:29 AM (heads as black blocks, the temple a ghost, the water): nothing of it is mine.

## Slips, mine

- Slips on read-first: 132 in all; none since the whole report of 4:27 AM MT (the memory file and its copy say 132, 5,996 bytes each, identical: MEASURED 7:27 AM MT). Since the report of 6:17 AM my memory was cut at about 6:17 AM (last clock read before it 06:16:24; with the saved notes 06:17:33) and at about 7:25 AM (last clock read before it 07:24:50; with the saved notes 07:25:02); each time the saved files were read first, in order.
- Faults since 6:17 AM, each put right: (1) a note in the bake's numbers (the walls' take 18) was dated 7:30 AM when the clock read 07:26:30; put right to 7:26 before its commit. (2) The report of 6:17 AM named the moss on the bark as "written"; its frame showed nothing, so the step was a take without effect (said above).
