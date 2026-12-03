`kit/03-METHOD.md`, 79,562 bytes, 382 lines, sha256 `6a93f308d96e2ebba04797c4a42589c716592a4cbaa9fca1b4509d5d25124e0b`, read whole from disk at commit `e61a5ac5b117ff388347dd9b6ddb4f33e669e78c`, Dec 2, 2026, 7:09 to 7:14 PM MT.

# Index of kit/03-METHOD.md

A pointer, not the plan. L is a line of the file. Bytes, sha256, line numbers and config values are MEASURED; the rest is STATED by the file.

## Headings and what each settles

- L1 `# 03 · How each part is made`. L5: "If you find a better technique that meets the same bar, use it and log it in `kit/PROGRESS.md`." L9: "none of its files or code is copied here"; "If the lead cannot read that repo, the numbers below stand." L11: two additions are OFF; "The build never signs up for a service and never spends on one."
- L13 `## What has been measured before`. L15: "None of this was measured by this build"; "The build measures again before it relies on a number."
- L17 `### Metal Cabin`: STATED numbers, read lines 19 to 31.
- L33 `### The Carcass`: read lines 35 to 36.
- L38 `### Planning tests, Dec 1, 2026`: eight tests, read lines 40 to 50.
- L52 `## What has to be true of any technique`: twelve rules, read lines 54 to 65. L55 "Never slide a flat image in place of a 3D object except at the last resort of the fallback chain." L60 "Nothing ships that a script cannot rebuild from the repo. The one exception is a splat file". L64 "The emulator is never reported as a headset."
- L67 `## The parts register and fallback chain`. L69: `parts/PARTS.json`; Phase 0 starts it, Phase 2 fills it. L71: "A placeholder anywhere in a scene holds its score at 4 or less". L73: what is a part. L75 to 93: the table of parts and units.
- L95 `### The fallback chain`: read lines 97 to 103. L101 "For motion, light or code parts, step 1 is the last step and must always be buildable." L103 "A fallback never removes something the walker can do; if it would, it goes to the manager first."
- L105 `## Part-by-part methods`: read L107.
- L109 `### The places`: Blender scripts under `pipeline/` (L111). L112 "Never a shape or a pattern written in code, and never one map laid evenly over everything." What the quality team builds of other units for Review stop 1: read L117. A no at Review stop 1: L119.
- L123 `### Scenery from the pictures`: OFF (L125). Read lines 127 to 134. How it is switched on: read L135, with "never asks him for a key". The pick: L136. If on: read lines 139 to 147; L146 "A room made on free, trial or promotional credit never ships".
- L151 `### Hero things`: by script from the sheets (L155). Paid meshes OFF: read lines 160 to 168; L168 "Never for the walker's hands."
- L172 `### Light and the carried light`: the groups, read L174; "There is no fill group"; the lantern "is never baked into a place".
- L183 `### Fog and sun shafts`: Brandon's words L185. L187: UNKNOWN, the manager's call. L190 "the shafts are not baked". Canopy L191, inside L192: read both.
- L198 `### Water`: Brandon's words L200. Read lines 202 to 206; L203 the deep pool "is looked into and not walked into".
- L212 `### The creatures`: L214 the alligator "is never fought". Rig under `src/creatures/<id>/`; the surface "is the quality team's" (L216). L217 "Port its method, not its score." Read lines 219 to 237. L239 "It still does everything in `creatures`."
- L243 `### Rooms that break`: read lines 247 to 256 (set-backs L250 to 252). L247 "Nothing breaks by chance at draw time." L253 "Nothing that falls in the escape lands on the walker". L255 the round door "never opens again and never shuts the walker in." L257 "A quarter is the test's number: it has no config key". With splats: L260 to 262.
- L266 `### The hands and the tools`: L268 hands "built by script, never by a picture-to-model service". L272: what Phase 3 builds, "by the build team with their surfaces by the quality team". L276 "at every tick and never by sampling".
- L281 `### The performer`: Brandon's words L283. L285 "It is not a camera path." L288 `npm run perform`. The length of the play: read L292. L293: "The full film is not recorded before that. Only his words release it; the manager may not".
- L299 `### Words in the world`: Brandon's words L301. L305 "It is never fixed to the screen." Read lines 306 to 308. L309 "A message makes no sound." L312 "Never a card."
- L316 `### Determinism and simulation caching`: L318 takes "live under `out/work/` and are never committed". L320 `npm run walk`; "A log never waits for the walker"; "A short play holds no gate." L322 `npm run loop`.
- L324 `## Sound and music`: read lines 326 to 330. L326 "there is no call to ElevenLabs of any kind, not even a test" until the cap and `elevenlabs.heldForNotes` "are each a number". L327 "No music is generated."; `npm run audiomap`, `npm run keep`; "The final render waits for his file." L328 `npm run mix`. L329 "Plan every paid call and its cost in `audio/LEDGER.csv` before it is made".
- L332 `## The prompt opening`: L334 "Only the With Prompt cut has it." L337 the text "is never written for him". L338 "never wall timers".
- L341 `## The live picture`: L344 budgets "are recorded, not gated"; `npm run probe`, "nobody is asked to run it". L345 "Never stall a frame while something loads." L346 `npm run build`, the deploy check.
- L348 `## The interface`: L353 "Never draw the page's pixels in a film frame."
- L356 `## On the headset later`: Brandon's words L358. L360 "A real headset is not in this plan." L362: what this build does for that stage; `QUEST.md`.
- L369 `## Where image generation and other tools help`: read lines 371 to 382. L372 "no picture the build generates is committed to the public repo before Phase 0 has read them and written their row". L373 the rule on grids. L377 the one rule changed from the VR Poker kit.

## Config keys named (line)

`method.scenery` 11, 125, 259, 260, 377; `method.heroMeshes` 11, 160, 377; `method.sceneryNote` 135; `method.heroMeshesNote` 168; `method.unknowns` 107, 187, 292; `method.creatureChecks` 238; `tiers` 59; `tiers.film.samples` 22, 144; `tiers.rough.what` 343; `budgets` 344; `budgets.site` 26, 121; `budgets.rough` 121, 344, 362; `clock` 29; `clock.tickHz` 318; `repo.hostedFileMaxMb` 30, 61, 142; `keys` 54; `keysPendingWords` 54; `danger` 63; `units` 69; `work.tries` 97, 339, 380; `work.takesPerAsset` 371, 372; `work.studySources` 374; `work.tuningLooksPerPartPerRound` 381; `quality.measures.patchesPerView` 117; `quality.measures.texelsPerPixelMin` 117; `quality.clipSeconds` 207, 257; `look.lightGroups` 174; `look.file` 177, 205; `walk.wadeSpeedMps` 203, 257; `walk.eyeHeightM` 238; `walk.bodyWidthM` 255, 257; `walk.walkSpeedMps` 257; `walk.runSpeedMps` 257; `walk.minPlayMinutes` 292, 320; `walk.measured` 292; `walk.measuredNote` 292; `creatures` 214, 238, 239; `creatures.alligator.howMany` 230; `creatures.small` 233, 234; `hands` 89, 92, 269, 272, 276; `hands.items` 306; `hands.items.disc.ridesAt` 271; `performer` 286; `performer.motionTest` 293; `film.moments` 288; `film.promptText` 337; `film.loop.minSeconds`, `film.loop.maxSeconds` 322; `messages` 303, 311; `messages.readDistanceM` 305, 311, 314; `messages.items` 306, 307; `messages.dropSeconds` 306; `messages.dropFarM` 306; `messages.returnSeconds` 307; `messages.neededLater` 307; `messages.unreachable` 307; `messages.look` 308; `elevenlabs.cap`, `elevenlabs.capAfterSoundTest`, `elevenlabs.capWords`, `elevenlabs.heldForNotes`, `elevenlabs.bracketTest` 326; `music.sourceDir` 327; `mix` 328. MEASURED by script: every one exists in `config/showcase.json`.

## Lists, stops, holds, Brandon's questions

- Done-when lists: none in this file. Tests (phase): L117 (3), L136 (3, only if switched on), L157 (3), L178 (3), L193 (0, 3, 4), L207 (3), L238 (2, 3), L257 (4), L276 (2), L293 (2, 3), L311 (2).
- Named fallbacks: L119, 137, 158, 179, 194, 208, 239, 258, 277, 295, 312, 339, 354.
- Review stop 1: L69, 117, 119, 157, 268, 293. Review stop 2: L326. Review stop 3: L330.
- Stop conditions: the file names none. What waits: the full film on his words (L293); any ElevenLabs call (L326); the final render on his music file (L327); the With Prompt cut "and so `BUILD COMPLETE`" on the prompt text (L337); committing a generated picture (L372). What holds no gate: a short play (L292, L320).
- `FOR THE MANAGER:` lines: L292, L320, L372.
- Brandon's: his word at Review stop 1 (L117, L119); the spend and sign-up for scenery (L134, L135) and hero meshes (L160); the hands, "with no question of their own" (L268); "A new room or a changed route is Brandon's, asked once by the manager" (L292); whether the motion feels human (L293, L294); the look of the messages (L308); his music file (L327); the prompt text, "asked at the rough cut in Phase 1" (L337).

## Who does what

- The lead alone: no step is given to the lead by name; the one line on the lead is L9.
- The two teams: L65 (which team owns what; "Cross-boundary changes go through `kit/REQUESTS.md`"), L117 (the quality team, Phase 3), L216, L272.
- The builder sets and logs: L191, 192, 232, 233, 234, 238, 252, 253, 337.
- The manager: L103, L119, L135, L136, L160. The build takes one fallback itself: the length of the play (L103, L292).
- Helpers: not named in this file.

## Reads as a contradiction

Named, not settled.

1. L382 "Attach generated working pictures as files in delivered status messages" against addendum 002 line 133 "No file is attached to a message from where it lies"; its line 143 lists L382.
2. L373 "Never draw a grid, cells, rulers or lines on a picture or a render" against `AGENTS.md` line 77, which adds "numbered squares" and "Compare pictures side by side, unmarked."
3. L60 "The one exception is a splat file" against L327 (his music file) and L329 (kept sound files, in the private sound repo "and not in this one").
4. L9 "If the lead cannot read that repo, the numbers below stand" against L15 "The build measures again before it relies on a number."
5. L117 "The way of working that passes there is the way every other unit is made" against L119 "Phase 4 goes on meanwhile" after a no at Review stop 1.
6. L97 "A fallback is taken only when" against L103 "the manager's to decide when asked; the build does not wait for the answer".
7. L330 "The first mix he hears is the whole-film preview at Review stop 3" against L326 (the sound test, Review stop 2) and addendum 002 line 92 (the sound test as one audio file). `kit/12-SOUND.md` line 214 has "the samplers are single sounds, not a mix".
8. L84 puts vines under `causeway`, `gate`, `logrun`, `roots`, `flooded`; `units.boardwalk.what` holds "the first vine curtain".
9. L346 points at the deploy check of `kit/shared/HOUSE-RULES.md`; addendum 001 (lines 14 and 89) holds against that house rule, and its lists name no line of this file.

Compared: the file with itself; addenda 002 and 003 whole, addendum 001 in its opening, Part D and by search for this file's name, `kit/addenda/README.md`; `config/showcase.json` by script (the values of `method.scenery`, `method.heroMeshes`, `look.lightGroups`, `messages.look`, `music.sourceDir`, rows 11 and 12 of `method.unknowns` and the 14 names of `units` match); the lines of `kit/shared/quality-bar.md` rules 8, 16, 35, 46, 49, `kit/shared/HOUSE-RULES.md` rule 3 and `kit/08-BUILD-ORDER.md` Phase 0 steps 14, 15. Not compared: the other kit files as wholes, `world/layout.json`.
