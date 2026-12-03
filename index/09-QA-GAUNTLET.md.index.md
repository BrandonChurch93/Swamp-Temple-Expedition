`kit/09-QA-GAUNTLET.md`, 27,341 bytes, 135 lines, sha256 `19b1c6882c6b41ff6f144cc8042dbce06633f7a01111238450718e9f8282638c`, read whole from disk at commit `5460c0d` (the file as at `e61a5ac`), Dec 2, 2026, 7:23 to 7:25 PM MT.

# Index of kit/09-QA-GAUNTLET.md

A pointer, not the plan. L is a line of the file. Bytes, sha256, line numbers and config values are MEASURED; the rest is STATED by the file.

## Headings and what each settles

- L1 `# 09 · QA gauntlet`. L5 "Run the acceptance list on the frozen build" (Phase 7); results go under "QA results" in `kit/PROGRESS.md`. L7 the number of full passes. L9 "a failed required check stays open and blocks a finished claim"; "If progress stops, surface the blocker rather than running the same checks again." L11 to 18 where the world is tested and what each proves: a desktop browser L15, the emulator L16 ("It is reported as the emulator, never as a headset"), `capture` L17, a real headset L18 ("Nobody is asked to run it"). L20 a check that needs ears is "never" a pass.
- L22 `## The product`: L26 "Each row is run at the live address unless it says otherwise. No row waits on wall time". The table: rows 1 to 22 are lines 30 to 51 (row n is line 29 + n). Row 1 the first open; 2 entering; 3 without each tool; 4 the whole route by hand; 5 by `npm run walk`; 6 mechanisms; 7 every way of being caught (read L36); 8 the creatures; 9 a dropped tool; 10 a tool out of reach (read L39); 11 things not needed; 12 the state before the walker acts; 13 the performer in `autopilot` and `capture`, `npm run determinism`; 14 the emulator; 15 the page permission, `hostcheck`; 16 a phone-width window, no WebGL2; 17 keyboard only; 18 the modes; 19 loading; 20 the view; 21 words and marks; 22 the length of the play (read L51).
- L53 `## The picture`: twelve checks, L57 to 68; read them. L57, L58 the look-target stills, the mark "never drawn on a still or on a picture". L59 "No stand-in". L63 SP1 to SP16 by name. L66 "No working picture was shown to him as approved." L68 "Before the full render": the check at the delivery size.
- L70 `## The film, sound and card`: the film L76 to 83; "Sound, checked without ears" L87 to 96 (read L92, L93); the card L100 to 105. L82 "No frame comes from `autopilot`, from a camera path or from a stand-in." L83 "No music was generated." L102 the review page, `npm run review`, "opened signed out in a fresh browser".
- L107 `## Hosting and the machine`: nine checks, L111 to 119. L111 `npm ci`, `npm run build`. L112 `npm run hostcheck`. L113 the deploy check. L115 the commands that must be green "on the frozen commit". L116 two machines. L117 `npm run render:local`. L118 "Nothing measured in the emulator is reported as a headset number." L119 only if a method was switched on by addendum.
- L121 `## The repo`: eleven checks, L125 to 135. L128 "Nothing under `references/` rewritten since the first commit of this build." L131 `world/` and `sound/` differ "only by addenda". L132 "No slot is left." L133 "No key, token or password in any tracked file or in the history of this build". L135 "The repo is public".

## Config keys named (line)

`work.gauntletPasses` 7; `work.sharePsnrDb` 116; `budgets.site.firstLoadMb` 30; `budgets.site` 112; `messages.look` 31, 50, 94; `messages.dropSeconds`, `messages.dropFarM` 38; `messages.neededLater`, `messages.unreachable`, `messages.returnSeconds` 39; `messages.readDistanceM` 43; `walk.walkSpeedMps`, `walk.wadeSpeedMps` 36; `walk.eyeHeightM` 43; `walk.minPlayMinutes`, `walk.measured` 51; `danger.flashSeconds` 36; `creatures` 37; `host.xrCheck` 44; `formats.preview` 57; `settled` 63; `keys`, `keysPending` 66; `keysPendingWords` 132; `film.finalResolution` 68, 76, 132; `film.finalResolutionWords` 76, 132; `film.cuts` 76; `export` 76; `film.maxSeconds`, `film.bodySeconds` 77; `film.fps` 78; `film.moments` 80; `film.promptText` 81; `film.loop.minSeconds`, `film.loop.maxSeconds`, `film.loop.crops` 100; `music.sourceDir`, `music` 83; `mix.programLufs`, `mix.truePeakMaxDb` 88; `elevenlabs.checks` 91; `elevenlabs.cap`, `elevenlabs.heldForNotes`, `elevenlabs.soundTest.approvedWords` 92, 132; `elevenlabs.capAfterSoundTest`, `elevenlabs.order`, `elevenlabs.soundModel`, `elevenlabs.soundModelWords`, `elevenlabs.paidRetries` 92; `elevenlabs.bracketTest` 95; `elevenlabs.capWords` 132; `repo.hostedFileMaxMb` 93, 112, 119, 134; `repo.maxFileMb` 134; `repo.branch` 135; `method.scenery`, `method.heroMeshes` 119; `hold.liftedWords`, `quality.hours`, `quality.pickedOn`, `review.words` 132. Views named at L57, as keys of `views`: `boardwalk.look`, `roots.walker`, `spider.walker`, `escape.walker`, `whole.film`. MEASURED by script: every one exists in `config/showcase.json`.

## Lists, stops, holds, Brandon's questions

- Done-when lists: none under that name; the file is the acceptance list.
- Review stop 3: L58. Review stop 2: L92.
- Stop conditions: L7 (after `work.gauntletPasses` full passes, "only what a fix touched is checked again"); L9.
- What is not a failure, or holds no gate: a short play (L51); no music file, "reported as waiting on him" (L83); a clean clone that builds a silent world (L111); no Vercel project connected (L113).
- `FOR THE MANAGER:` line: L51. Lines of `BUILD COMPLETE`: L68, L104, L135.
- Brandon's: his music file (L83); both sizes, "If he asked" (L76); the listening status of every sound (L96); his words in the config (L132).

## Who does what

- The lead, helpers and the two teams: not named in this file. It speaks of "the build" (L51, L102) and of "a fresh reviewer" (L100).
- The manager: L51, L66, L92.

## Reads as a contradiction

Named, not settled.

1. L15, 26, 30, 44, 93, 102, 104, 109, 113, 114, 125 against addendum 001, Part A (its lines 48, 58, 68, 81, 101 to 107); its line 124 lists these eleven.
2. L105 "The portfolio package went to the portfolio chat" against addendum 001 line 103 "It waits for the Vercel pass"; L105 is not in that list.
3. L93 "reached Brandon as attachments in the chat" against addendum 002 lines 97, 98 and 133; its line 116 lists L93.
4. L92 names what went to him at Review stop 2 without the one audio file of addendum 002 line 92; L92 is not in its list.
5. L76 "each cut exists at each size" against `kit/01-BRIEF.md` L181, where the 1080p film is one file, `export.files.portfolioVideo`.
6. L77 "the body is at most `film.bodySeconds`" against `kit/01-BRIEF.md` L115 "The body is `film.bodySeconds` seconds".
7. L9 "blocks a finished claim" against L51 "A short play holds no gate"; row 22 stands in the same list.

Compared: the file with itself; addenda 001 (to its line 176), 002, 003; `config/showcase.json` by script (keys, the views of L57, the words of L39 in `messages.unreachable`); `kit/01-BRIEF.md` whole; `kit/12-SOUND.md` lines 79, 199, 224 against L93, L94; `kit/03-METHOD.md` line 320 against L51. Not compared: `kit/02-SUBJECT.md`, `kit/07-QUALITY-BAR.md`, `kit/08-BUILD-ORDER.md`, `kit/10-KICKOFF.md`, the house rules.
