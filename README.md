# Swamp Temple Expedition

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

## Modes

The page takes its mode from the address. A value that is not a mode is repaired, with a note in the console.

| Mode | What it does | Example |
| --- | --- | --- |
| `live` | What a visitor uses, and what the address opens with no parameter. The drawing fills the window. | `?mode=live` |
| `autopilot` | The performer plays the walk in real time, for a look. It is never used for recording. | `?mode=autopilot` |
| `capture` | Draws only when asked, at a fixed size. Every helper command and the final render use it. | `?mode=capture` |
| `probe` | Measures the time a frame takes on the machine that opens it, and ends in text that can be copied. | `?mode=probe` |

Which scene stands behind a mode (`src/capture/world.ts`, `sceneByDefault`): `live` and `autopilot` draw the world; `capture` and `probe` draw the heavy test scene unless the address asks for the world with `scene=world`.

In `live` at a desktop the mouse and the keys move the walker (the list below). The page also carries a button, "Enter with a headset", and a switch for smooth turning; a session is entered from a press of that button, never by a word of the address. How the world runs in a real headset is UNKNOWN (`QUEST.md`).

`autopilot` plays a take that the address names with `take=`, a file of the site. `npm run perform` writes the performer's takes into a folder git ignores, so a site built from this repo alone holds none.

## Keys at a desktop

The page lists the same lines (`src/capture/desktop.ts`, `DESKTOP_KEYS`); H shows or hides the list.

| With | Does |
| --- | --- |
| Mouse | Looks: turns the walker and tilts the head. |
| W A S D, or the Up and Down arrows | Walk: forward, left, back, right, from where the walker faces (the arrows: forward and back). |
| Left and Right arrows, held | Turn the walker to the left and to the right, as the mouse does: all the way round, where the mouse cannot. |
| I and K, held | Tilt the head up and down, as the mouse does, between the same stops. |
| Shift, held | Run. |
| C, held | Lowers the head, so that it can go under the water. |
| Left mouse button | Closes the main hand on what it is at, and opens it at the next press: a press grabs, uses or lets go. |
| Right mouse button | The same for the other hand. |
| E, held, and the mouse | Aims the main hand: the mouse moves the hand and not the view. |
| Q, held, and the mouse | Aims the other hand. |
| Mouse wheel | Reaches the hand that was aimed last farther out or draws it nearer. |
| R | Brings both hands back to where they rest. |
| H | Shows or hides the list. |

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

Each prints what it measured, and each that draws writes a record beside its picture, under `out/work/`, which git ignores.

| Command | What it does |
| --- | --- |
| `npm run still -- --view testscene --tier rough` | Draws one view, or with `--frame 45` one frame of a take, to a PNG with its record. |
| `npm run look -- --part <id>` | Draws one low-tier look of one part, for the agent tuning it. A look is never a judged view. |
| `npm run budget` | Measures the seconds a frame takes at each tier and at three sizes, and estimates render times from them. |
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
| `npm run film -- --tier preview --takes <list> --plan` | The film command. With `--plan` it says what stands and what would be drawn, and draws and writes nothing. Without `--plan` it stops before anything is written, because the film of the page is not built. |
| `npm run sound` | The one command that buys sound. With no flag it is a dry run: it makes no call and prints every call it would make. |

With `dev`, `build` and `test` above, these are all the commands of `package.json`.

Not in `package.json` today: `render:local`, `mix`. The kit plans `render:local` for the final render on a machine with a graphics card, with steps for the MacBook Pro in this file (`kit/05-ARCHITECTURE.md`, line 259; `kit/01-BRIEF.md`, line 178), and `mix` for the soundtrack (`kit/05-ARCHITECTURE.md`, line 214). Neither is built, so this file gives no steps for them.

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

Everything so far was drawn in software, on machines with no graphics card. How the world runs on a graphics card is measured before the final render. How it runs on a real headset is UNKNOWN in this stage and stays UNKNOWN until someone has worn one: a run in a headset emulator is called an emulator run and nothing else.

The numbers measured so far, each with where it was measured, are in `QUEST.md`.

## Credits

`CREDITS.md` holds the credits. No outside file is in the repo (`ASSETS.md`, Outside files). The scripts of the built site hold code of these packages (read on a site built from `main` at `23256994`), and the build writes their notices into the site as `THIRD-PARTY-NOTICES.txt`: `three` (MIT), `opentype.js` (MIT), `rolldown` (MIT), `vite` (MIT) and the font `@fontsource/literata` (OFL-1.1).
