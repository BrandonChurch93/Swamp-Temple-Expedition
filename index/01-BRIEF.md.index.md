`kit/01-BRIEF.md`, 35,398 bytes, 223 lines, sha256 `157f2cde1d91c58b9dcc11a4c51afe817dbd51c68f5bcfad20d4e76e99aa3cf1`, read whole from disk at commit `2600dd4` (the file as at `e61a5ac`), Dec 2, 2026, 7:20 to 7:22 PM MT.

# Index of kit/01-BRIEF.md

A pointer, not the plan. L is a line of the file. Bytes, sha256, line numbers and config values are MEASURED; the rest is STATED by the file.

## Headings and what each settles

- L1 `# 01 · The brief: what is built and what Brandon receives`. L6 what the file states.
- L8 `## What it is`: the adventure L10, L12; L14 "the showcase version only". Brandon's words L18 to 23. How the build came to start L30. Config keys that hold his words L34 to 38. L40 "silence is not his yes".
- L42 `## The idea`: his words L48 to 52. L54 what comes first when hours are short.
- L56 `## The walker and the viewer`: the viewer L58, the walker L59, Brandon at the three review stops L60.
- L62 `## The film`: two cuts L64; his words L68, L69. The length of the walk: read lines 74 to 77. L77 "A short play holds no gate"; "Nothing in the world is shortened to fit the film." L79 Review stop 1: read it. L80 the rough cut, Phase 1.
- L82 `### Rules for the opening`: L86 the prompt text "is Brandon's"; "It holds the With Prompt cut, and so `BUILD COMPLETE`; no other work waits for it." L88 "The body is the same in both cuts, frame for frame and sound for sound."
- L90 `### The nine moments`: the table L94 to 104 (moment, units, pictures). The ending L106. L108 "No other words appear in the body." L110 two areas have no moment. L111 a settled point wins on detail.
- L113 `### Timing`: L116 "If this table and the config differ, the config wins." The table L118 to 132. The marked grid L134. L135 the music file, `beat-sync`; "Nothing is time-stretched." L136 the cut files. L137 "The final render waits for his file". L140 "Hard cuts only unless listed here: None." L141 the fitting priorities.
- L143 `## The camera`: L145 the world moves the view "in two cases only". L147 "No free camera and no drone shots." L148 a placed camera "is not added without the manager's answer, and the build does not wait for it". L150 "Only `capture` records". L151 the builder writes `cut/SHOTS.md`.
- L153 `## The soundtrack`: read lines 155 to 163. L157 "No music is generated." L159 "Nothing is added for the film alone". The caps and the sound test: read L160. L161 where generated sound lives. L162 the mix. Review stop 2 and what he hears: read L163.
- L165 `## What Brandon receives`: L167 file names from `export`. L168 "The final resolution is not asked again"; "One question is put to him before the final render: the render host". Along the way L170. At the end: the list L174 to 179. L181 "No separate 1080p film is made".
- L183 `## The card`: what it carries L189 to 192. The loop and the screenshot: read lines 196 to 202.
- L204 `## Not in this project`: read lines 206 to 216. L214 "The build never signs up for a service and never spends on one."
- L218 `## What the Builder may tune`: open L220, not open L221. L222 what "goes to the manager first"; "The build does not wait for the answer". L223 "Log every tuning decision in `kit/PROGRESS.md`."

## Config keys named (line)

`plan` 14; `settled` 25, 54, 106, 109, 210; `hold.note`, `hold.liftedWords` 30; `hold.exchange` 30, 40; `quality.hours`, `quality.pickedOn` 34; `film.finalResolution` 35, 167, 168, 181; `film.finalResolutionWords` 35, 167, 168; `review.words` 36; `review.stops` 79, 163; `keys` 37; `keysPendingWords` 37, 92; `elevenlabs.capWords` 36, 38, 160; `elevenlabs.cap`, `elevenlabs.capAfterSoundTest`, `elevenlabs.heldForNotes`, `elevenlabs.soundModel`, `elevenlabs.soundModelWords`, `elevenlabs.order`, `elevenlabs.soundTest`, `elevenlabs.bracketTest`, `elevenlabs.soundTest.cues` 160; `elevenlabs.soundTest.approvedWords` 160, 214; `elevenlabs.sourceRepo` 161, 179; `tiers` 59; `film.hookSeconds` 58, 85; `film.cuts` 64; `film.maxSeconds` 64, 87, 115, 132, 141, 174, 221; `film.fps` 64, 115, 174, 196; `film.bodySeconds` 87, 115, 116, 131; `film.promptText` 86; `film.moments` 92; `film.timing` 116, 220; `film.minShotSeconds` 139; `film.cutToleranceFrames` 140; `film.loop.minSeconds`, `film.loop.maxSeconds` 196; `film.loop.crops` 199; `walk` 145; `walk.routeMinutesEstimate` 75; `walk.measured`, `walk.measured.wayInM`, `walk.measured.escapeM`, `walk.measured.wholeSeconds`, `walk.measuredNote`, `walk.walkSpeedMps`, `walk.wadeSpeedMps` 76; `walk.minPlayMinutes` 76, 77; `messages.look`, `messages.lookNote` 108; `music.grid.bpm`, `music.grid.beatsPerBar` 134; `music.file` 135, 157; `music.sourceDir` 157; `danger` 145; `mix`, `mix.programLufs`, `mix.truePeakMaxDb` 162; `export` 167; `export.files.portfolioVideo` 181; `formats.preview`, `repo.hostedFileMaxMb` 201; `performer` 212, 220; `method.scenery`, `method.heroMeshes` 214. MEASURED by script: every one exists in `config/showcase.json`.

## Lists, stops, holds, Brandon's questions

- Done-when lists: none in this file. What he receives at the end: L174 to 179.
- Review stop 1 L79; stop 2 L160, L163; stop 3 L163; the three stops L36, 60, 170, 221.
- What waits: the full film (L79); the With Prompt cut "and so `BUILD COMPLETE`" (L86); the final render on his music file (L137); rows 2 to 5, the full cap, "the final render and `BUILD COMPLETE`" (L163); any ElevenLabs call while a number is missing (L160, L214). What holds no gate: a short play (L77).
- `FOR THE MANAGER:` lines: L77, L148, L163.
- Brandon's: the prompt text, "asked at the rough cut in Phase 1" (L86); whether the motion feels human (L79); repeating or dropping whole bars (L135); the render host (L168); "approve the sound test, or send notes" (L163); a model, if he names one (L160); both sizes (L181); the card's line (L190); a vertical cut (L216).

## Who does what

- The lead, by name: only the line on a placed camera (L148).
- The builder: `cut/SHOTS.md` (L151); what costs nothing while a number is missing (L160); the tuning log (L223).
- The two teams and helpers: not named in this file. The manager: L77, 148, 160, 163, 214, 222.

## Reads as a contradiction

Named, not settled.

1. L38 and L160 "it is not his number" (the first cap) against addendum 002 line 66 "is Brandon's own number"; its line 78 lists both.
2. L163 "It comes as videos, attached in the chat" against addendum 002 lines 92, 97, 98 (one audio file as well, brought by the manager) and line 133 "No file is attached to a message from where it lies"; addendum 002 lists no line of this file for those parts.
3. L175 "opened signed out before it is reported", L177 "The world at its live address" and L191 the two buttons against addendum 001 lines 48, 58, 68, 81; its line 119 lists L175, 177, 191.
4. L59 and L170 name the live address before delivery, and L202 has the portfolio package "go out" at delivery, against addendum 001 line 48 (before delivery it "means the working address") and line 103 ("It waits for the Vercel pass"); addendum 001 lists none of the three.
5. L75 gives the outline's estimate two ways, 22 and "about 21"; the file says so itself.
6. L168 points at the house rule "ask Brandon before final render" and says "The final resolution is not asked again".
7. L97 gives the first vine curtain to `boardwalk`, `hands`; `kit/03-METHOD.md` line 84 puts vines under five units without `boardwalk` (item 8 of its index).
8. L170 writes the preview name with `NN`; `export.files.preview` in the config writes `<NN>`.

Compared: the file with itself (the table L121 to 132 adds up to 165 and 180, MEASURED); addenda 001 (to its line 176), 002, 003; `config/showcase.json` by script (`film.timing`, `film.moments`, the numbers of L76, L131, L132, L160, the file names of L174 to 181: all match). `kit/03-METHOD.md` lines 84, 292, 320 against L76, 77, 97. Not compared: the other kit files, the house rules.
