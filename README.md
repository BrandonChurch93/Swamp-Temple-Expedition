# Swamp Temple Expedition

What this project is (Brandon's word, Dec 13, 2026). Swamp Temple Expedition is an all-ages VR adventure walk through a swamp temple, like a theme-park ride. It is not a mature game. There is no blood, no gore and no harm to people. There is no health bar, no score and no game over: a mistake sets the walker back a few seconds to the start of that one obstacle, nothing more. The walker carries a lantern and a brush-clearing tool, used on vines and webs. The animals are story creatures: the alligator is seen and never touches the walker; the giant spider takes three or four hits and then falls. The last explorer's skeleton and journal are a still prop in one room. Words such as hit, cut, swing, strike and fight in these files describe that adventure story and the timing of its animation, and nothing else.

Added on Brandon's word of Dec 15, 2026. Near the end of the walk the temple floods. That is the ride's thrilling finish, like the splash at the end of a water ride: the walker makes his way out to the boat. The water is scenery and timing. It cannot harm the walker, and the walk cannot end badly. It is not a race against a clock: a walker who keeps moving toward the way out is not caught, however slowly he goes, and at worst a walker who stops or turns back is set back a few seconds to the start of that room, as at any other obstacle. Words such as flood, rising water, wave, torrent, falling block and escape in these files describe that scenery and the timing of its animation, and nothing else.

A walk-through adventure in virtual reality, and the film made from it. The walker lands in a drowned swamp at last light, cuts a way into a temple the jungle has swallowed, takes the jade idol at its heart, and gets out as the swamp takes the temple back.

It is a web page built on three.js, in the build of it that Meta's Immersive Web SDK is pinned to; a headset is entered through WebXR itself, and the SDK is installed and is not in the page. A visitor walks it at a desktop with mouse and keys, or enters the same page from a headset through WebXR. This repo holds the showcase version: the world at the highest picture quality, and a film of at most 180 seconds recorded from that world. The version that runs smoothly on Quest headsets is a later stage with its own plan.

Stage: the build is running. It began on Dec 2, 2026. Some parts of the world are built and some are still stand-ins. How many of each is in the register, `parts/PARTS.json`, under `counts`, with a row for every part; this file holds no count of them, since the register moves with the build. A stand-in is a plain shape that holds the place of a thing not built yet; the record of every drawn frame names the stand-ins in it. "Built" is the register's own word for a row that is no longer a stand-in, and it says nothing of how the part looks. An ended row is a part that an addendum ended. The heavy test scene of the first days, made of plain test pieces, is kept for measuring the tools and the timings. Nothing of a stand-in ships.

The build's log is `kit/PROGRESS.md`. The plan is the kit: `AGENTS.md`, `kit/`, `config/showcase.json`, `world/` and `sound/`.

## Where it runs

- The world will be on Vercel, at an address of Brandon's own. It is not there yet: nothing of this build goes up before his word.
- While the build runs there is a working copy, published from the build's own workspace. It is private and opens only for him.
- The review page of the finished film will be a page of the same site on Vercel. A working review page exists beside the working copy, and it is private as well.

The two addresses are written here at delivery.

## Run it

Node 20 or newer.

```
npm ci
npm run dev        # the page, served on this machine
npm run build      # the whole static site, into dist/
npm test           # the tests
```

`npm run build` checks the whole of `config/showcase.json` first, and a config that fails the check builds no site. A build made from this repo alone makes a silent world, because no generated sound is in this repo. That is not a failure.

The commands that draw (`still`, `seq`, `budget`, `determinism`, `caps`, `look`) start a Chromium that Playwright has installed on the machine. They download none.

## Start the walk

Open the experience at its plain address, without `?mode=live` or other review settings. While the swamp loads, you can open **How to move** or **Credits**. Press Esc to close the panel. The boat waits for you. When the loading line clears and **Begin the expedition** is ready:

- On a computer, choose **Walk on this screen instead** if it appears. Otherwise press **Begin the expedition**. Use the mouse and keys once the boat ride starts.
- In a headset browser, look for **Walk on this screen instead** on the start page. An offer can arrive late, even after loading. If both choices are visible, leave **Smooth turning** off for snap turns or switch it on, then press **Begin the expedition** to request VR. Answer the browser’s prompt. A flat picture in the browser is not a headset session.

If the browser offers no headset session, Begin starts a flat walk on a computer. A touch-only screen may show a message instead of loading the world. If the experience is inside another page, try **Open this address in a tab of its own** when offered. If entry fails after you press Begin, the start page stays up. Read the reason, then try again or choose the flat walk. See [A first try on a real Quest](QUEST.md#a-first-try-on-a-real-quest). Whether the private working copy permits entry is unknown.

## Modes

The page takes its mode from the address. A value that is not a mode is repaired, with a note in the console.

| Mode | What it does | Example |
| --- | --- | --- |
| `live` | What a visitor uses, and what the address opens with no parameter. The drawing fills the window. | `?mode=live` |
| `autopilot` | The performer plays the walk in real time, for a look. It is never used for recording. | `?mode=autopilot` |
| `capture` | Draws only when asked, at a fixed size. Every helper command and the final render use it. | `?mode=capture` |
| `probe` | Measures the time a frame takes on the machine that opens it, and ends in text that can be copied. | `?mode=probe` |

Which scene stands behind a mode (`src/capture/world.ts`, `sceneByDefault`): `live` and `autopilot` draw the world; `capture` and `probe` draw the heavy test scene unless the address asks for the world with `scene=world`.

The plain address and `?mode=live` both select `live`, but only the plain one waits at the start page. Any parameter name the page reads, even `?stats=1` or `?mode=`, skips that page. An unrelated parameter alone does not. At a live review address the walk starts by itself when ready. The older **Enter with a headset** button may be available on the flat page once the world is ready. Pressing it requests a session; no address setting enters one for you.

`autopilot` plays a take that the address names with `take=`, a file of the site. `npm run perform` writes the performer's takes into a folder git ignores, so a site built from this repo alone holds none.

## Keys at a desktop

Once the walk starts, press H for the controls. If the list is long, use Page Up and Page Down to scroll, Home and End to jump to the top and bottom, and H to hide it. Keep focus on the walk or the list, not on a button. To take a break, press P; press P again to resume.

| With | Does |
| --- | --- |
| Mouse | Turn and tilt the view. If the page asks to hold the mouse, click the picture first; that click does not grab. Esc frees the mouse. On a page with a free mouse, move it over the picture. |
| W A S D, or the Up and Down arrows | Walk: forward, left, back, right, from where the walker faces (the arrows: forward and back). |
| Left and Right arrows, held | Turn the walker to the left and to the right, as the mouse does: all the way round, where the mouse cannot. |
| I and K, held | Tilt the head up and down, as the mouse does, between the same stops. |
| Shift, held | Run. |
| C, held | Crouch to go underwater. Look down a bit for dropped tools. |
| Left mouse button | Or F: close the main hand to grab or use. Tap again to open. Stand, tap R, look fully down (K). F: stow/take machete. |
| Right mouse button | Or G: close or open the left hand. |
| E, held, and the mouse | Move the main hand instead of the view, for example to swing the machete through vines. |
| Q, held, and the mouse | Move the other hand, for example to raise the lantern. |
| Mouse wheel | Adjusts reach. Tap E for the main hand or Q for the other. Tap M to reach farther or N to pull the hand nearer. |
| R | Resets hands. Stand, look fully down. G: stow/take lantern. |
| H | Shows or hides the list. |
| P | Pause or resume. |
| Enter | Only after the expedition is over: start again. |

The mouse wheel adjusts the reach of the last hand you aimed. For keyboard control, tap E or Q and release it. Tap M or N once per step. Holding either key does not repeat the movement.

### At your belt or on the ground?

**Belt:** Release C, E and Q so you stand up and stop aiming. Tap R to reset both hand positions, then hold K until you are looking all the way down. R does not open your hands or swap what they hold.

If you already hold a tool, keep that hand closed until it reaches its place on the belt. Open it there to stow the tool. To retrieve it, close the empty hand there. Use G or right-click for the left hand at the lantern hook, F or left-click for the right hand at the machete sheath. Opening your hand away from the belt can drop the tool.

**Dropped tool:** Move close and open the hand you need. Hold C to crouch, look down a little and close the hand on the tool (F for the right hand, G for the left). If you miss, open the hand before moving closer and trying again.

**Dropped stone disc:** Stow any tools first. Open both hands, hold C and look down a little. Step until the disc is between your hands, then press F and G. If you miss, stay low and open both hands before trying again. At the gate, line up the centre of the disc with the centre of the socket, then release both hands. Once the disc is seated, grip it again with both hands. Keep both grips closed and try changing the angle of the line between your hands. Hold E and move the mouse to move the right hand, then release E and hold Q while moving the mouse to move the left. Try small adjustments, one hand at a time.

## In a headset

Use two controllers. Move with the left stick and push the right stick sideways to turn. For another 45-degree snap, let the stick return to centre before pushing again. Press the upper right face button to switch between snap and smooth turning. Hold the lower right face button to duck; release it to rise. The upper left face button pauses and resumes the walk.

Reach and squeeze the controller grip to close that hand; release to open it. For a dropped tool, open, reach down and squeeze. For the disc, use both hands. If the device supplies tracked hands and pinch input, a pinch can close a hand. Bare hands do not supply the sticks, face buttons or restart triggers.

Only when the expedition is over, hold both controller **triggers**, not the grips, together for two seconds to walk again. Letting either go early starts the count over.

## The review menu

A set of address parameters, never shown on the page. They can be joined with `&`, with each other and with a mode.

| Parameter | What it sets | Example |
| --- | --- | --- |
| `tier` | The quality tier: `rough` (1 sample a pixel, the default), `preview` (4) or `film` (16). | `?tier=preview` |
| `seed` | The seed of everything random, a whole number from 0 to 4294967295. Without it the seed is the config's, 1936. | `?seed=7` |
| `preset` | Where the walk starts: `start`, the name of a unit (`boardwalk`, `gate`, `heart` and the others in `config/showcase.json`), `boardwalk.before`, `boardwalk.after` or `escape.start`. The record of a drawn take says whether the place behind its preset is built (`presetBuilt`). | `?preset=boardwalk` |
| `view` | A diagnostic view in place of the clean picture. The page knows these names (`DIAGNOSTICS` in `src/capture/interface.ts`): `standins`, `ids`, `albedo`, `normals`, `depth`, `texels`, `light`, `fires`, `water`, `colliders`, `path`, `messages`. Which of them the scene in front has built, the page's `info()` says. | `?view=depth` |
| `stats` | A line of numbers at the foot of the page. | `?stats=1` |

Other words the address takes (`src/capture/interface.ts`): `scene` (`world` or `testscene`), `device` (`desktop` or `headset`), `turn` (`snap` or `smooth`, how the stick of a headset's controller turns the walker), `take` (above), `part` with `look=1` (the look of one part, for `npm run look`), `words=off` (in `capture` only: the picture without the floating words), and `catchup` (for proofs only, on a `live` page at a desktop: `?catchup=150` lets one drawn frame run up to 150 ticks where it runs 4, the config's `clock.maxCatchUpTicks`, for that load; at most 600, and more is taken as 600; `info().catchUp` tells what was taken; capture, a take, the film and a headset ignore it).

## The helper commands

**New renders are on hold.** The default launcher requests SwiftShader, a software renderer, even when the worker has a GPU. Do not run a command that draws a new frame, including `still`, `pagestill`, `seq`, `budget`, `determinism`, `stress`, `render:reference` or the drawing modes of `render:local`. The descriptions here are not a release to run them. This does not prevent playing the game.

Each prints what it measured, and each that draws writes a record beside its picture, under `out/work/`, which git ignores.

| Command | What it does |
| --- | --- |
| `npm run still -- --view testscene --tier rough` | Draws one view, or with `--frame 45` one frame of a take, to a PNG with its record. |
| `npm run pagestill` | Makes the still of the first view: one frame of the world, drawn by the still tool from the landing's view at the film tier, 1920 by 1080, and put at the path the config names (`page.still`) under `public/`. A working still, made again when the landing has passed its quality bar. |
| `npm run look -- --part <id>` | Draws one low-tier look of one part, for the agent tuning it. A look is never a judged view. |
| `npm run budget` | Measures the heavy test scene at each tier and at three sizes. Its estimates are not timings for the frozen world. |
| `npm run determinism` | Makes the same take twice, draws the same frames in fresh browser processes and compares them byte for byte. |
| `npm run caps` | Reads the graphics limits of the machine and its browser. |
| `npm run world` | Checks `world/inventory.json` and `world/layout.json` against the config, and draws the plan of the route from the layout. |
| `npm run pictures` | Checks every approved picture against its recorded sha256. |
| `npm run gate -- --phase 0` | Runs the checks the kit sets for a phase, one line a check: pass, FAIL or not there. |
| `npm run gate -- --phase 0 --no-machine` | Prints the same lines and starts none of the machine checks (the build, the tests, the walk). The reads by `git` and `ffprobe` still start: a line reads the tree and a film file through them, and the record of the print names its commit. The lines are kept under a name of their own, `out/work/gates/phase-0-not-run.txt` and `.json`, beside those of the gate. A print under this flag is a look and no gate: it never reads met and never ends 0. |
| `npm run clock` | Ticks the build's clock and prints the quality hours used and left. |
| `npm run status` | Gathers the newest stills, the newest finished preview video and the status lines into `out/status/`. |
| `npm run review -- --list <file> --out <folder>` | Writes the working review page from a list of pictures. |
| `npm run walk -- --inputs <file>` | Plays a list of inputs through the world with no drawing, and reports the state it ended in and how long the take ran. |
| `npm run perform -- --take <name>` | The performer plays a take through the world with no drawing and writes it, into a folder git ignores. |
| `npm run take -- --file <take file>` | Holds the performer's whole take against the kept one. |
| `npm run seq -- --take <file> --from 300 --seconds 4` | Draws a run of frames of a take to PNGs in `out/work/seq/`, with its record. |
| `npm run parts` | Gathers each folder's list of parts and writes the register, `parts/PARTS.json`. |
| `npm run judged` | Writes the judged list from `views` of the config. |
| `npm run measure -- --list` | Takes the measures of `kit/07-QUALITY-BAR.md`, by code, from unmarked files. |
| `npm run compare -- --view boardwalk.test --still <png>` | Puts a frame beside its picture, both unmarked. |
| `npm run crops -- --still <png>` | Cuts full-size crops from a still. |
| `npm run sheet -- --dir <folder>` | Makes a contact sheet of stills, side by side on a plain ground, each whole and unmarked. |
| `npm run pack -- --unit boardwalk --round 1 --files <list>` | Builds a reviewer's pack for a unit and a round. |
| `npm run keep -- --file <file> --to <folder>` | Copies a chosen output to a tracked folder, with its record beside it. |
| `npm run hostcheck` | Builds the site clean, measures it against `budgets.site`, and checks the headset feature at the live address. |
| `npm run lockcheck -- --folder <path>` | Refuses a folder that is to be published where any file of it names the browser's hold on the mouse, or where its page's script names no commit, a dirty tree, or (with `--commit <sha>`) another commit; says the folder's files and bytes against `budgets.site`. It builds nothing and writes nothing. |
| `npm run secrets` | Searches every tracked file for a key, a token or a password and prints one line a find: the file, the row and the kind of thing found, never the thing itself. With `--built <folder>` it reads a built folder too. |
| `npm run secrets-history` | The same search over every file of every commit the store of this machine holds, and over every commit message. |
| `npm run probe` | Serves the page in probe mode and gives its address. |
| `npm run audiomap` | Maps the music file: tempo, bars, hits and sections. With no file, the marked grid of the config. |
| `npm run cut` | Checks the cut list against the music map and `film`. |
| `npm run animatic -- --number 02` | Makes the rough cut from the pictures on the cut list, with no 3D. |
| `npm run film -- --tier preview --takes <list> --plan` | The film command. With `--plan` it says what stands and what would be drawn, and draws and writes nothing. Without `--plan` it stops before anything is written, because the film of the page is not built. A run at the preview's size (the tiers `rough` and `preview`, both drawn at the size `formats.preview`) reads its quality at a key of its own, `tools.film.previewQuality` (14, a starting number; the note beside the key holds the measure), and stops at once, in words that name the key, where it holds no number; the tier `film` reads `tools.film.quality`; `film.roughCut.quality` (29) is the animatic's and seq's alone and is not read by the film command. Its proof holds every frame of every chunk against its frame as drawn (`tools.film.proof.everyFrames` reads 1). A chunk that stands is used again only where the proof in its record names every frame that the step of today asks of it (the record holds the step its proof was made by); where it does not, the chunk is drawn again and encoded again, and the plan says why. Not built yet: on the day a drawer is named in `tools/film.mjs`, the key of the joined file must hold the sha256 of the cut list it was joined by. |
| `npm run loop -- --tier rough --source view --seconds 8 --plan` | The portfolio loop and the portfolio screenshot: `--plan`, `--go` or `--deliver`, one at a time. With `--plan` it says what it would draw and writes nothing. `--go` stops before anything is drawn, because no drawer is named in the tool yet. At the tier `film` every step stops while the drawer, `tools.film.quality` or `film.loop.seconds` is not there. What it writes lies under `out/work/loop/`; a loop below the tier `film` is a working loop and is never delivered. Built and tested with stand-ins only; no loop has been drawn. |
| `npm run stress -- --walk <take file> --spans <name:unit:first:count> --quality <number>` | For each span of frames named, measures the seconds a frame takes to draw, encodes the span, picture only, at the film's encoder settings, and says in numbers what the encoding did to it. Until the film of the page is built, a span is frames of the walk's take in a unit, not a shot of the cut list. It judges nothing: the kit names no bound for it. At a format or tier other than the film's (`--format`, `--tier`) its record is marked as a proof of the wiring and not a measure at the delivery settings. Not yet run on the film. |
| `npm run render:local -- --test --reference <png>` | On a cloud GPU worker only, test the final render in that worker’s Chrome. `--test`, `--go`, `--clean`, `--deliver` or `--clean-films`, one at a time. See “Rendering on a cloud GPU” below. The full path has not been verified on hardware. |
| `npm run render:reference` | The matching GPU reference still and its record: commit, format, tier, frame, PNG length and sha256, and the page’s reported renderer. Use the same drawing path as the test. Do not accept software rendering. Hardware verification is still due. |
| `npm run sound` | The one command that buys sound. With no flag it is a dry run: it makes no call and prints every call it would make. |

With `dev`, `build` and `test` above, these are all the commands of `package.json`.

Not in `package.json` today: `mix`. The kit plans it for the soundtrack (`kit/05-ARCHITECTURE.md`, line 214). It is not built, so this file gives no steps for it.

Also not in `package.json`: `node tools/film-trial.mjs --cut <a made-up cut list> --takes <list> --tier rough --lanes 1`. It is a trial of the film's drawer and makes no film. It hands the film command a drawer that draws a chunk's frames from a take of the walk, through the walker's own eyes (`tools/lib/film-draw.mjs`), over a made-up cut list; it refuses `cut/CUTLIST.json`, by its path and, under any other name, by its bytes (a cut list whose sha256 is that of `cut/CUTLIST.json`), and it refuses the tier `film`. What it writes lies under `out/work/film/trial/` and is no preview: nothing of it is shown, copied out or delivered. It encodes at a quality of its own, `tools.film.trial.quality` in `config/showcase.json` (14: the one of four measured numbers at which every frame of a first real chunk of 30 held `tools.film.proof.maxMeanDifference`; the note beside the key holds the measure), laid for its run alone where the film command reads the quality of a preview-size run (`tools.film.previewQuality`); that number in the config, the rough cut's 29 and the film's unset quality are not the trial's and are not changed by it. The trial proves every frame: it hands the command a step of 1 for its proof, so every frame of every chunk is held against its frame as drawn by the limits as they stand (`tools.film.proof.maxMeanDifference` over the whole frame, `tools.film.proof.maxPartDifference` over each part), and a chunk with one frame beyond a limit does not enter the join, in words that name the frame, the channel and the number. It opens no page that does not fit in memory (`tools/lib/page-memory.mjs`; one page of the world is reckoned at `tools.film.trial.pageMemoryGb`): its lanes are the least of `--lanes`, of `work.renderProcessesPerMachine` and of the pages that fit, a lane waits where a second page does not fit beside the open ones, and the trial refuses in words where not even one fits. The refusal and the wait say which number was read and from where: the row MemAvailable of `/proc/meminfo`, or, on a machine without that row, what the system calls free, which is commonly far less than the machine can give. The drawing of one frame has a bound in the trial, `tools.film.trial.frameSeconds` (600 s, a starting number; the note beside the key holds what it rests on): a frame that is not drawn within it fails its chunk in words, the page is closed and its place at the gate is given back, the frames drawn before it stay with their list, and the next start draws the rest alone; so no page stays open without end, and no lane waits for memory without end. A lane that still waits says so again each time that many seconds have gone by, with who waits, how long by now and for how many open pages; that row refuses nothing. `npm run film` and `npm run render:local` read neither key. The opening of a page has a bound of its own in the trial, `tools.film.trial.openSeconds` (600 s, a starting number with no measure of an opening behind it), from the gate's grant until the page stands open with the take loaded: an opening that passes it fails its chunk in words that name the chunk and the key, what is open of the page by then is closed under the bound of a close, its place at the gate is given back whatever became of that close, and a page that comes open late is closed as well; `npm run film` and `npm run render:local` do not read that key either. The drawer does not draw a shot seen from any other view, the opening with the prompt, or words over the picture, and every run says so in words; a chunk that asks for another view is refused, never faked. `npm run film` takes `--cut` (another cut list) and `--lanes` (how many chunks are drawn at once, at most `work.renderProcessesPerMachine`) as well, and still draws nothing.

## Rendering on a cloud GPU

Before any of these steps, correct the launcher and verify the corrected path with a separately authorized, time-limited hardware check. The existing reference command can accept software output. A valid PNG and a match to it cannot prove GPU use. See [what counts as proof](kit/addenda/025-cloud-gpu.md#capture-commands-on-hold).

These are draft steps for the build chat, not instructions to run a render on a personal computer. Every render, including a test, preview or 4K final, runs on a managed cloud GPU. The name `render:local` means local to that worker. Start with a timed proof frame or short test; verify hardware acceleration and the returned output before scaling up. Report what was sent. See [the cloud GPU rule](kit/addenda/025-cloud-gpu.md). No full render is authorized by this document.

UNKNOWN until measured on the selected cloud GPU worker:

- whether the worker’s installed Chrome opens and the world reports hardware WebGL2 for the reference, test and full runs;
- actual timing, storage and stability for `npm run render:local` and `npm run stress` on that hardware. Earlier software timings do not answer this;
- whether that Chrome obeys the two switches that ease or turn off its watch over the graphics process, `--gpu-watchdog-timeout-seconds` and `--disable-gpu-watchdog`: no command of this repo passes either switch.

On the frozen build, check the reference and one film-tier still first, then test a short range before the full film. Measure and report frame time and peak storage and inspect detail at 3840x2160. Keep all review, soundtrack, time-limit and delivery checks. Use Chrome installed on the cloud worker; the command downloads no browser. `--chrome <path>` names another installation. Confirm the actual renderer for every draw and stop on a software fallback. A hardware allocation alone is not proof.

The approved worker needs a clean copy at the chosen revision, the pinned Node and package versions, and ffmpeg with ffprobe on the path. The full film still waits for the retimed preview, music, sound and approvals in the kit.

Make the matching reference first, on a cloud GPU, in a clean copy at the exact render revision. Choose a representative frame of the walk. Use the same take file and frame number for both commands:

```
npm run render:reference -- --take <walk take file> --frame <n>
```

Keep the two outputs together in private working storage. Neither is committed (`out/work/` is not tracked):

- `out/work/render-local/reference/reference.png`, the still, and
- `out/work/render-local/reference/reference.json`, its record: the commit, format, tier, frame, PNG length and sha256, and the page’s reported renderer. Require a hardware result before using the pair.

On the cloud GPU worker the test step expects the two at the same two paths, inside the clone, which stands at the same commit. Copy both there, side by side, under the same names. `--out <file.png>` writes them elsewhere under `out/work/` or outside the tree, never under `deliver/`; the record always lies beside the still, under the same name ending `.json`. A reference that lies there is written over only with `--over`.

Both this step and the test step ask the page, behind the reading of the hands after each frame and before anything is written, whether its drawing context was lost: the canvas's own answer, and a count of the times it was lost and given back since the tool's first question. A context that fell ends the step in words with a code that is not 0, and neither a still nor a record is written. A still whose pixels are all of one value is refused the same way. `npm run stress` and `npm run budget` ask the same question behind every frame, and so do `npm run seq`, `npm run still` and `npm run determinism`: before the first frame and behind every frame, and a context that fell ends the command before anything of that frame is written. On Dec 14, 2026, before these checks, the cloud wrote a reference that was black in every pixel; no such still is a reference.

Step 1, the test. It draws one still at the film’s size and tier, compares it with the matching GPU reference, prints the PSNR, seconds per frame and machine, then stops. Check the actual frame and renderer before proceeding.

```
npm run render:local -- --test --take <walk take file> --frame <n> --reference out/work/render-local/reference/reference.png
```

- With no `--reference` it refuses at once, before anything is drawn. The reference is a still of drawn pixels, a PNG at the film's size, never a frame of an encoded file.
- It reads the record beside the reference first, before anything is opened, and refuses in words that name both sides: a reference with no record; one whose sha256 is not the record's; one whose record names another commit than the clone's; one whose record names another format, tier, frame or take than the step is about to draw. Then it reads the page's own words on its renderer, and only then draws.
- Without those selections the reference and test default to frame 45 of the heavy test scene. Neither it nor `npm run budget` measures the walk.
- It prints `work.sharePsnrDb` of the config beside the PSNR, to be read with it. That number is not a bound of this test: the test judges nothing.
- It writes `out/work/render-local/test.json` and the still it drew, `out/work/render-local/test/still.png`.

Step 2, a short range only. After the still passes inspection and the film inputs are ready, restrict the `render:local` run to representative shots with `--from <first shot id> --to <last shot id>` in addition to the required run options. Confirm both bounds before starting. Verify the returned range without sound. Report the actual GPU and renderer, load time, film-tier frame times, frame count, concurrency, peak space and free space. Estimate the whole job from this range.

Step 3, only after the proof, short range and approvals: the full cloud GPU render. It draws the whole film shot by shot, encodes each shot as a chunk and joins the chunks with the sound, in two cuts. Every frame is drawn once and encoded once. The prompt opening is a chunk of its own. The Without Prompt cut is joined from the chunks of the body; the With Prompt cut from the opening's chunk and the same chunks of the body. Neither join draws or encodes a frame.

```
git clone <the private sound repo> audio/private
npm run render:local -- --go --space <GB> --takes <list> --sound audio/private/<the mixed soundtrack>
```

- Today this step stops in words before anything is opened, drawn or written, and names what is not there yet: the film of the page is not built, and `tools.film.quality`, `tools.film.sound.encoder` and `tools.film.sound.bitrate` of the config are not named.
- The sound is added at the join, to each cut. The body's sound is the same in both and starts on frame 0 of the body; the opening is silent. The mixed soundtrack lies in the private sound repo, which is cloned at `audio/private/` on that machine before this step. A change to the sound, or to a sound setting, draws no frame and encodes no chunk again: only the joins are made again. Where the chunks are already deleted, the new sound is laid on the kept films, the picture copied, where the proof in a kept film's record covers what the step of today asks (`tools.film.proof.everyFrames`; the record holds the step its proof was made by, and a record that holds no step covers only where its proof named every frame of the film). Where the proof of the Without Prompt cut's record does not cover it, the whole film is drawn again; where the With Prompt cut's alone does not, that cut is not made by this run, and the run says why.
- Where the cut list names a prompt opening that cannot be drawn yet (no count of frames, `film.promptText` not in, or no drawer), the body is made, the step says what the With Prompt cut waits for, and it ends with a code other than 0. Today that is so.
- `--space <GB>` must be given: the space on that machine this render may fill. The code holds no number of its own for it. The step reckons what it will write, reads the machine's free disk, and refuses where the reckoned sum passes the space given, or passes the free disk less `work.freeDiskGb`. The frames of a shot are deleted as soon as its chunk is encoded.
- It can be stopped and run again: a chunk that stands is kept, and only what is missing is drawn.
- `--from <shot id> --to <shot id>` runs a short range of shots first, without sound, in `out/work/render-local/range/`, and reckons the space of the whole film from the bytes it measured.
- The Without Prompt cut is written to `out/work/render-local/film.mp4` with its record, `film.json`; the With Prompt cut to `with-prompt.mp4` with `with-prompt.json`; the measures of the run to `render-local.json`.

Afterwards, only under the existing removal rules, clean the job’s own scratch on the worker:

```
npm run render:local -- --clean
```

It removes only the paths the run itself wrote into its own list, `out/work/render-local/written.list`, as it made them, all inside `out/work/render-local/`, and prints each: the drawn frames and the scratch. It leaves the two joined films and the records, so that a later change of sound asks for no new drawing, and it touches nothing outside that folder.

Step 3, the copy into `deliver/`, a step of its own after the join:

```
npm run render:local -- --deliver
```

It copies both cuts into `deliver/` under the delivery names of the config (`export.files.withPrompt` and `export.files.withoutPrompt`, with `<Res>` written as the film's size) and proves each copy by length and sha256 against its source. Both cuts must stand first. Where a name cannot be read from the config it refuses in words and copies nothing. It never removes and never writes over anything under `deliver/`: where a file of that name lies there and is not the film, it stops and names it.

Step 4, the last: after verifying both delivered copies by their sums, remove only the redundant working copies of the joined films under the existing removal rules (`kit/09-QA-GAUNTLET.md`). This flag is separate:

```
npm run render:local -- --clean-films
```

It removes `film.mp4` and `with-prompt.mp4` from `out/work/render-local/` only where their copies under `deliver/` stand proven by length and sha256, read anew; where one is not proven, it removes none. The records stay. After it, a change of sound asks for a new drawing.

## Where the sound files live

No generated sound file is in this repo, and none is published at an address by itself. The build keeps them in a private repo. This repo keeps text only: the sound list, the ledger, the records and the pack index. The world loads its sounds as packs, several sounds in one file, which are copied in when the site is built on the build's own machine (`kit/12-SOUND.md`, 10. Where the sound files live).

## What is in the repo

- `AGENTS.md`: the builder's rules of work.
- `kit/`: the kit files, the builder's log (`kit/PROGRESS.md`), the clock, the addenda, and `kit/shared/`, a copy of the studio's shared rules.
- `config/showcase.json`: every number and name the kit and the code use.
- `world/inventory.json` and `world/layout.json`: every thing in the world, where each stands and how big it is.
- `sound/cues.json`: the sound list. `audio/`: the ledger of the sound calls and the record of each cue, as text.
- `parts/PARTS.json`: the register of every part, written by `npm run parts`.
- `tools/parts-join.mjs`: the join step for the register where two lines are joined and clash in it. It is no command of `package.json`: it is run as `node tools/parts-join.mjs`, and its four ways (`names`, `gone`, `lay`, `carried`) stand at the top of the file. Its limits stand there too, one row each: `gone` reads registers and not the lists of the folders; the second list of `names` says that rows differ and not how; the tool does not find BASE, it refuses a wrong one; `gone` ends 1 both where an id is gone and where it refuses.
- `cut/`: the cut list of the film.
- `references/approved/`: the pictures the build is measured against. `references/drafts/`: every picture round, kept as a record.
- `src/`: the page and the engine. `tools/`: the helper commands. `tests/`: their tests. `pipeline/`: records of what the asset tools made. `public/models/`: the built models and their sheets.
- `ASSETS.md`: every outside file and tool, with its source and its terms. `CREDITS.md`: the credits. `QUEST.md`: the hand-over notes for the Quest stage.
- `planning/`: the planning record. Where one of its papers and a kit file differ, the kit file is the plan.

## What is measured and what is not

Earlier software timings describe those runs only. Measure and report the world on the actual cloud GPU before the final render. Performance and comfort on a real headset are UNKNOWN until measured on one. A headset emulator is not a headset.

The numbers measured so far, each with where it was measured, are in `QUEST.md`.

## Credits

`CREDITS.md` holds the credits. No outside file is in the repo (`ASSETS.md`, Outside files). The scripts of the built site hold code of these packages (read on a site built from `main` at `23256994`), and the build writes their notices into the site as `THIRD-PARTY-NOTICES.txt`: `three` (MIT), `opentype.js` (MIT), `rolldown` (MIT), `vite` (MIT) and the font `@fontsource/literata` (OFL-1.1).
