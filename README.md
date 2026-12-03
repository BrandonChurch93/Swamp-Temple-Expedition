# Swamp Temple Expedition

A walk-through adventure in virtual reality, and the film made from it. The walker lands in a drowned swamp at last light, cuts a way into a temple the jungle has swallowed, takes the jade idol at its heart, and gets out as the swamp takes the temple back.

It is a web page built on three.js, in the build of it that Meta's Immersive Web SDK is pinned to; a headset is entered through WebXR itself, and the SDK is installed and is not in the page. A visitor walks it at a desktop with mouse and keys, or enters the same page from a headset through WebXR. This repo holds the showcase version: the world at the highest picture quality, and a film of at most 180 seconds recorded from that world. The version that runs smoothly on Quest headsets is a later stage with its own plan.

Stage: the build is running. It began on Dec 2, 2026. The world itself is not built yet: to a visitor the page draws the whole way in grey stand-ins, plain shapes that hold the places of its eleven areas, the hands and the two creatures. The heavy test scene of the first days, made of plain test pieces, is kept for measuring the tools and the timings. Nothing of a stand-in ships.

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

The commands that draw (`still`, `budget`, `determinism`, `caps`, `look`) start a Chromium that Playwright has installed on the machine. They download none.

## Modes

The page takes its mode from the address. A value that is not a mode is repaired, with a note in the console.

| Mode | What it does | Example |
| --- | --- | --- |
| `live` | What a visitor uses, and what the address opens with no parameter. The drawing fills the window. | `?mode=live` |
| `autopilot` | The performer plays the walk in real time, for a look. It is never used for recording. | `?mode=autopilot` |
| `capture` | Draws only when asked, at a fixed size. Every helper command and the final render use it. | `?mode=capture` |
| `probe` | Measures the time a frame takes on the machine that opens it, and ends in text that can be copied. | `?mode=probe` |

Until the walker and the performer are built, `live` shows the stand-in scene and takes no input, the headset session is not wired, and `autopilot` plays the stand-in scene's own slow move.

## The review menu

A set of address parameters, never shown on the page. They can be joined with `&`, with each other and with a mode.

| Parameter | What it sets | Example |
| --- | --- | --- |
| `tier` | The quality tier: `rough` (1 sample a pixel, the default), `preview` (4) or `film` (16). | `?tier=preview` |
| `seed` | The seed of everything random, a whole number from 0 to 4294967295. Without it the seed is the config's, 1936. | `?seed=7` |
| `preset` | Where the walk starts: `start`, the name of a unit (`boardwalk`, `gate`, `heart` and the others in `config/showcase.json`), `boardwalk.before`, `boardwalk.after` or `escape.start`. The names are taken now; the places behind them come with the world. | `?preset=boardwalk` |
| `view` | A diagnostic view in place of the clean picture. On the stand-in scene: `standins`, `ids`, `albedo`, `normals`, `depth`, `water`. | `?view=depth` |
| `stats` | A line of numbers at the foot of the page. | `?stats=1` |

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
| `npm run clock` | Ticks the build's clock and prints the quality hours used and left. |
| `npm run status` | Gathers the newest stills, the newest finished preview video and the status lines into `out/status/`. |
| `npm run review -- --list <file> --out <folder>` | Writes the working review page from a list of pictures. |

The film's own commands (the performer's take, the recording, the render on a machine with a graphics card) are added as they are built, with their steps.

## Where the sound files live

No generated sound file is in this repo, and none is published at an address by itself. The build keeps them in a private repo. This repo keeps text only: the sound list, the ledger, the records and the pack index. The world loads its sounds as packs, several sounds in one file, which are copied in when the site is built on the build's own machine (`kit/12-SOUND.md`, 10. Where the sound files live).

## What is in the repo

- `AGENTS.md`: the builder's rules of work.
- `kit/`: the kit files, the builder's log (`kit/PROGRESS.md`), the clock, the addenda, and `kit/shared/`, a copy of the studio's shared rules.
- `config/showcase.json`: every number and name the kit and the code use.
- `world/inventory.json` and `world/layout.json`: every thing in the world, where each stands and how big it is.
- `sound/cues.json`: the sound list.
- `references/approved/`: the pictures the build is measured against. `references/drafts/`: every picture round, kept as a record.
- `src/`: the page and the engine. `tools/`: the helper commands. `tests/`: their tests. `pipeline/`: records of what the asset tools made.
- `ASSETS.md`: every outside file and tool, with its source and its terms.
- `planning/`: the planning record. Where one of its papers and a kit file differ, the kit file is the plan.

## What is measured and what is not

Everything so far was drawn in software, on machines with no graphics card. How the world runs on a graphics card is measured before the final render. How it runs on a real headset is UNKNOWN in this stage and stays UNKNOWN until someone has worn one: a run in a headset emulator is called an emulator run and nothing else.
