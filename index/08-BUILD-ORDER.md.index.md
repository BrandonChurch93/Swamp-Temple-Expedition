`kit/08-BUILD-ORDER.md`: 90,916 bytes, 302 lines, sha256 7542701e66742768bf541f605c17fac8586b328b6a598688e61d07d4cf12302d (MEASURED). Read whole from disk at commit e61a5ac (file last changed at 0cb3f65), Dec 2, 2026, 7:10 to 7:12 PM MT. A pointer, not the plan. Numbers are lines.

## Headings

- 1 Build order (3-23). 5 how a phase ends, `npm run gate -- --phase N`; "A status or a question is never a pause". 9 what runs together; "Nothing in this file is a reason to wait." 11 the only clock is `quality.hours`. 13-19 how a gate line is met: read them. 21 statuses. 23 "No step in this file draws a grid, cells, numbers, rulers or lines".
- 25 Before Phase 0, in every task (27-32). 27 the start check: a draft kit "is never started"; if it fails "build nothing". 29-32 steps 1 to 4; 31 the unit's sheet "Before any work on a unit"; 32 "Never redo a `done` phase."
- 34 Phase 0 · Ground truth (36-64). Who: the lead. Steps 1 to 10 are lines 42 to 51, steps 11 to 16 lines 55 to 60: read them. 42 opener check, "Opener hold"; 43 shared files; 44 "If the push fails twice, stop"; 46 opening status; 48 helper tests, sound repo, "No paid call is made in this phase."; 49 scaffold, commands; 55 picture hashes; 56 `npm run world`, "A mismatch is not fixed by hand"; 57 PSNR; 58 timing.
- 66 Phase 1 · The adventure on paper and the rough cut (68-85). Who: the lead and the build team. 74 state table; 75 its proof; 76 cut list; 77 `npm run animatic`; 78 the prompt text; 80 his music file, `npm run audiomap`, `npm run cut`.
- 87 Phase 2 · Engine and blockout (89-107). Who: the build team; 89 "the lead builds nothing". Steps 1 to 9 are lines 95 to 103. 97 `npm run walk`, the log lists; 98 messages; 100 `npm run perform`, "A short play holds no gate"; 103 `npm run sound`, row 1. Read lines 97, 98, 103.
- 109 Phase 3 · The look sample (quality team) (111-148). 115 unit `boardwalk`; 117 its sheet, "The sheet adds nothing"; 119-123 what else is built, `standins` view, `sample/` (read lines 121 to 123); 125-134 eight method tests; 136 two test views; 138 two stills at one tick; 142 "Look lock", `config/look.json`; 144 stop 1 "never while a stand-in is left".
- 150 Phase 4 · The remaining units (152-179). 152 who owns what. 158-163 the order of units; 159 the escape test: read it. 167-175 rules for every unit: read them; 169 "the picture wins, except on the points in `settled`"; 174 "No more than half of the quality hours are used before the freeze"; 175 "No unit is marked finished while quality hours remain".
- 181 Phase 5 · Sound (build team) (183-204). 189 row 1; 190 rows 2 to 5 "only once" his approval is in the config, `audio/LEDGER.csv`; 192 samplers; 194 "no call is made, not even a test"; 198 six keys change "only" by addendum, a typed number "edits no config, buys nothing on it": read it; 200 "Nobody in the build can hear."
- 206 Phase 6 · The whole piece and the film preview (208-222). 214 the world; 215 the film "only after Brandon has released Review stop 1 in his own words", `npm run film`; 216 "The manager may not release this hold."; 217 the freeze; 218 stop 3, "the builder never renames the chat".
- 224 The three review stops (226-249). 228 "None of them pauses the build."; 230, 231, 232 stops 1, 2, 3: shows, holds. How they run: read lines 236 to 249; 239 "Never ask twice for the same answer."; 241 "The manager may release none of the three."; 249 the wait for his answer.
- 251 A review round (253): notes "as severe faults".
- 255 After the review (257): "no buying starts on his quoted words alone"; `Accepted by Brandon`; "A review item never causes a second stop".
- 259 Phase 7 · Quality finish and delivery (261-277). Who: the quality team and the lead. Steps 1 to 9 are lines 265 to 273. 266 the render host; 267 final render "starts only when all of these are true", `film-finish` skill: read it; 268 `npm run review`; 273 `complete`, "Only on Brandon's approval of Review stop 3, and with steps 3 to 8 done".
- 279 REVIEW (281). 283 BUILD COMPLETE (285-292). 294 BUDGET REPORT (296): "None is sent in this project." 298 Extensions (300-302): "The Quest stage is not an extension of this plan."

## Config keys

`elevenlabs.cap` 9,27,42,47,48,103,187,190,194,198,203; `.heldForNotes` 9,27,48,103,187,190,194,198; `.order` 9,18,103,105,107,189,190,192,198,202,203,231,245,247,249,257,267,281; `.soundTest` 103,189; `.soundTest.cues` 103,189; `.soundTest.approvedWords` 190,198,243,257; `.bracketTest` 103,189; `.bracketTest.stopIfFirstCallOverCredits` 103; `.modelTest` 189; `.soundModel` 103,190,198,257; `.soundModelWords` 190,198,257; `.capAfterSoundTest` 190,198,231; `.capWords` 190,198,226; `.paidRetries`, `.callRetries` 190; `.sourceRepo` 42,48,275. `quality.hours` 11,27,40,42; `.pickedOn` 27,40; `.clipSeconds` 146. `hold.liftedWords` 27,40,42; `hold.note` 27. `film.finalResolution` 27,40,42,58,266; `.finalResolutionWords` 27,40,266; `.maxSeconds` 58,76,221,267; `.fps` 58,221,267; `.bodySeconds` 76,84; `.moments` 76; `.promptText` 78,215,266,267; `.cuts`, `.loop.minSeconds`, `.loop.maxSeconds`, `.loop.crops` 267. `review.words` 27,40,226; `review.stops` 42,220,226,281. `keysPendingWords` 27,40,42; `keys` 42,46,55,178; `keysPending` 55,63,117,178. `work.fixAttempts` 16; `.sharePsnrDb` 57; `.renderProcessesPerMachine` 266; `.gauntletPasses` 271. `walk.walkSpeedMps` 97,159; `.wadeSpeedMps` 159; `.minPlayMinutes` 100,106,214,220,221; `.eyeHeightM` 136,171,172. `messages.items` 75; `.returnSeconds` 75,98; `.look` 77,98,190; `.dropSeconds`, `.dropFarM`, `.readDistanceM` 98. `method.unknowns` 100,230; `.scenery` 128,159; `.heroMeshes` 129. `formats.preview` 77; `.captureFovDegrees` 136,172; `.sceneStill` 136,172,173. `world.inventory.sha256`, `world.layout.sha256` 56,63. `music` 23,76; `music.file` 77; `music.sourceDir` 80. `repo.sharedRulesUrl` 43; `repo.hostedFileMaxMb` 214; `budgets.site` 214. `units` 56,59,285; `views` 56,102,136,146,171,177,178,220; `settled` 70,74,144,159,169; `tiers` 58; `danger`, `messages` 74; `creatures` 74,99,163; `export` 82,146,267; `look.note` 142; `mix` 191.

## Done when, stops, Brandon's, who

- "Done when": 63, 84, 106, 147, 178, 203, 221, 276. "Brandon receives": 62, 82, 105, 146, 177, 202, 220, 275.
- "Review stop:" lines: 64 no, 85 no, 107 stop 2, 148 stop 1, 179 no, 204 no, 222 stop 3, 277 no.
- Stops and holds: 27 start check; 42 a missing field ("stop and ask for it") and the opener hold; 44 push; 48 paid calls; 55 a picture of `keys`; 216 the film; 249 the wait.
- Brandon's: 78 the prompt text; 266 the render host; 230-232 his answers; 80 his music file; 190 a model; 198 a cap; 218, 273 the chat's title; 242 "Stop 1 is his alone"; 265 the quality check.
- The lead alone: 36 Phase 0; 27 the start check; 48 makes the private sound repo, "is the buyer" if a helper cannot clone or push it. With a team: 68, 261.
- Helpers: 48 clone, video, push, ElevenLabs credits; 49, 57 the take hash and PSNR on a helper's machine. Build team: 68, 89, 111, 121, 152, 161, 183, 208. Quality team: 89, 111, 115, 123, 142, 152, 208, 261, 265.

## Reads as a contradiction

Named, not settled.

1. 175 "No unit is marked finished while quality hours remain" against 257 "approving stop 3 ends the quality work, and the hours left go unused" (257 adds "That is meant"; `review.stops`, `accepts`, reads as 257).
2. 9 "Nothing in this file is a reason to wait", 5 "never a pause", 228 "None of them pauses the build" against 216 and 249: "pause the wake-up and end the turn".
3. 89 "the lead builds nothing" against 48 "the lead is the buyer" and 261.
4. 111 "Who: the quality team" against 121 "by the build team".
5. 29 against addendum 003, rules 1 to 4 (003 line 60).
6. 42, five things and "keep building from the config", against addendum 001, Part C, rules 1 to 5.
7. 43 and 63, six files, against addendum 001, Part E, rule 2.
8. 15 "after Phase 0 neither holds the build" against addendum 001, Part B, rules 1 and 3.
9. 46, 55, and "attached" at 83, 192, 231, against addendum 002, Part D, rule 1.
10. 51, 96, 105, 106, 214, 220, 221, 232, 268 to 270, 272, 273, 275, 276, 281, 288 against addendum 001, Part A (001 line 123). Sharpest: 221, 268, 276 "signed out" against rules 5 and 7; 273 "with steps 3 to 8 done" against rule 32. Not on that list, saying the same: 5 "deploy", 21 and 177 "the live address".
11. 178 "a comparison image for every picture in `keys`": the config has 26 ids in `keys` and a `beside` in `views` for 13. Where the others get theirs is not in this file (172 names `S14`). `kit/07-QUALITY-BAR.md` not checked.

Against `config/showcase.json`: none found. Read in the config and equal to what this file says: `film.finalResolution`, `film.promptText`, `music.file`, `method.scenery`, `method.heroMeshes`, `elevenlabs.cap` (a number), nine `film.moments`, seven rows of `elevenlabs.order`, rows 1 and 11 of `method.unknowns`, the phases of `review.stops`, `beside: "none"` on `alligator.test` and `hands.test`. The six keys of 198 are those of `kit/addenda/README.md` line 10. Compared: this file; addenda 001, 002, 003 and their README, read whole; those keys. Not compared: the other kit files, `AGENTS.md`, `kit/shared/`.
