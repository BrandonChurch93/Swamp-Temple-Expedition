# Credits

This file names what in Swamp Temple Expedition was made by someone else or by a tool, with its source and its licence. It holds only what `ASSETS.md` and the records in this repo prove, on `main` at `d59e1344`, Dec 9, 2026. Where a maker or a licence is not known, the line says UNKNOWN and does not guess. The kit asks for the file in `kit/06-ASSETS.md`, line 169, and `kit/07-QUALITY-BAR.md`, line 94.

Nothing here is legal advice. The terms of each tool, as they were read, are in `ASSETS.md`, Terms of the tools.

## Outside files

None. `ASSETS.md`, Outside files, reads "none yet": no model, picture, sound or other file taken from outside is in the repo.

## Code that ships in the built site

The build writes the name, the version, the licence field and the whole licence text of each package into the site as `THIRD-PARTY-NOTICES.txt` (`src/build/notices.ts`). Read from that file on a site built from `main` at `23256994`, Dec 9, 2026 (the sign of copyright is written here as "(c)"):

| Package | Version (as `package-lock.json` holds it) | Licence | Copyright line |
| --- | --- | --- | --- |
| `three` (published as `super-three`) | 0.185.0 | MIT | Copyright (c) 2010-2026 three.js authors |
| `opentype.js` | 2.0.0 | MIT | Copyright (c) 2020 Frederik De Bleser |
| `rolldown` | 1.3.4 | MIT | Copyright (c) 2024-present VoidZero Inc. & Contributors |
| `vite` | 8.4.1 | MIT | Copyright (c) 2019-present, VoidZero Inc. and Vite contributors |
| `@fontsource/literata` (the font Literata) | 5.3.0 | OFL-1.1 | Copyright 2017 The Literata Project Authors (https://github.com/googlefonts/literata) |

`ASSETS.md`, Terms of the tools, says that its own rows for the font and for its reader (`opentype.js`) are owed.

## Tools of the build that do not ship

As `ASSETS.md`, Terms of the tools, gives them:

- `@iwsdk/core` 1.1.0 (MIT): installed, and no code of it is in the built site.
- `typescript` 7.0.2 (Apache-2.0), `vitest` 4.1.12 (MIT), `playwright-core` 1.65.1 (Apache-2.0): build and test time only.
- `@types/node` 25.7.0 (MIT), the types of node that the type check reads: build and test time only.
- Chromium, in the build of Playwright's that `ASSETS.md` names (the BSD licence with three clauses): the browser the build draws with.
- Blender, in the version `ASSETS.md` pins (GPL): makes the models by script; the program never ships.
- `ffmpeg` and `ffprobe`, in the version `ASSETS.md` gives (GPL): encode and read video; the programs never ship.
- `iwer` 2.9.2, the headset emulator of the tests: test time only. `ASSETS.md` says the registry gives MIT (STATED there, not read by this file's writer) and that its row is owed.
- `meshoptimizer` 1.1.1 stands under `devDependencies` in `package.json`. Its licence: UNKNOWN here, `ASSETS.md` does not name it.

## Generated pictures

- The pictures the build is measured against lie under `references/approved/`, untouched. Who or what made each: as `ASSETS.md` and each picture's own content credentials say; this file adds nothing to that.
- Pictures the build generated for surfaces were made with the workspace's own picture generator. `ASSETS.md`, Generated pictures, holds a row for each kept file with its recipe, and names the model where the call named it.
- The terms of that generator, as they were read, are in `ASSETS.md`, The workspace's own picture generator. What they allow depends on the kind of plan, as set out there.

## Sounds

- No sound file is in this repo (`README.md`, Where the sound files live).
- `audio/LEDGER.csv` records the calls to ElevenLabs, a row for each: `time_mt` gives its time, `model` the model called, `charged_credits` what it cost, and `running_total` of the last row the credits charged in all. This file holds none of those numbers, since the ledger grows. `audio/records/` holds a text record for each cue row worked on, and `prompts.json`; they are words, not sound.
- `ASSETS.md`, Sounds, reads "none yet". Which sounds are kept for the world, and so owe a row there and a line here, is not settled in this file.

## Music

None yet (`ASSETS.md`, Music). The kit plans a file of Brandon's own (`kit/06-ASSETS.md`, line 130).
