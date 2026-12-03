`kit/12-SOUND.md`, 56,713 bytes, 230 lines, sha256 `752ef59d02c52528b7baabe2b8d3fa689f7e78bb412244b276d1dacefd5e425a`, read whole from disk at commit `45be56a2508d9bac58a475e6f140eecc408995e7` (the file as at `e61a5ac`), Dec 2, 2026, 7:16 to 7:18 PM MT.

# Index of kit/12-SOUND.md

A pointer, not the plan. L is a line of the file. Bytes, sha256, line numbers and config values are MEASURED; the rest is STATED by the file.

## Headings and what each settles

- L1 `# 12 · The sound`.
- L7 `## 1. What Brandon said`: his messages with their times, L9 to 13. L14: whose number each cap is.
- L16 `## 2. The direction`: the manager's; "It stands over every sound." Read lines 20 to 26.
- L28 `## 3. The list`: `sound/cues.json`, its fields (L31), the counts (L34 to 52, a record). L55 "`sound/cues.json` is not edited by the build. It changes only by an addendum from the manager." L58 a failed file; leaving it out "is the manager's to decide, never the builder's". L59 a sound not on the list. L61 "the build does not reach into the other repo".
- L63 `## 4. Making a sound`: read lines 65 to 79. L65 "Load the `film-sound` skill before any paid call and before any mix. Where the skill and this file differ, this file holds." L66 the key "is never printed, never written to a file, and never put in a command whose text is logged". L67 "One buyer at a time."; `npm run sound`. L70 a refused model: "no sound call is made". L77 the one remake.
- L81 `## 5. Spending`: read lines 83 to 121. Where things stand in it: the two caps L83; credits kept for his notes L84; the model L85, L107; six keys that "change only by the manager's addendum", and a number or an approval typed in the build chat, L86; no number, no call, L87; L88 "The first cap is never passed."; when buying starts L89; the order L90, its table L92 to 100; the sound test L102 to 105; Review stop 2 L106, L120; the price test L108, L109; the ledger L111, L119; "One rule for every paid call" L112; the limit L113; L114 "Quality is never trimmed to fit the cap"; a failed paid call L117; pushes before the next cue L118.
- L123 `## 6. Checks that need no ears`: L125 "A status never says a sound is good; it says what was measured." The checks: read lines 127 to 135. L136 "Sound never blocks a gate that is about the picture."
- L138 `## 7. Music`: L140 "No ElevenLabs music call is made, not even a test." L142 "No licence question is raised."; his file "is never committed to this repo". L143 the marked grid, `beat-sync`; "The final render waits for his file." L145 "The live world plays no music".
- L147 `## 8. In the world`: read lines 149 to 204. Beds L153 to 173, footsteps L178 to 192. L199 U01 and U02 "are not bought while `messages.look` is floating words". L200 the cue of each set-back. L202 "Sound never changes a pixel and never times the world." L203 `npm run mix`; "In `capture` nothing plays live."
- L206 `## 9. What Brandon hears`: four kinds of video, L208 to 211. L212 they "are never committed to the public repo or published at an address". Review stop 2: read L213. L214 the whole-film preview "is the first mix he hears; the samplers are single sounds, not a mix".
- L218 `## 10. Where the sound files live`: the manager's call (L220). The rule, word for word, L222. The private sound repo and its folders L223, L224. L225 "No paid call is made until the private sound repo exists and a test push to it has succeeded." Packs L227: "No pack holds one sound alone". L228 a silent world from the public repo alone. L229 what is "never committed to the public repo and never published at an address". L230 "The public repo keeps text only".

## Config keys named (line)

`elevenlabs.cap` 14, 83, 86, 87, 113; `elevenlabs.capAfterSoundTest` 14, 83, 86, 108; `elevenlabs.capWords` 14, 83, 86; `elevenlabs.capNote` 114; `elevenlabs.heldForNotes` 84, 86, 87, 113; `elevenlabs.heldForNotesNote` 84, 108; `elevenlabs.soundModel` 69, 70, 85, 86, 94, 107, 108; `elevenlabs.soundModelWords` 85, 86, 107; `elevenlabs.soundTest` 94, 102; `elevenlabs.soundTest.approvedWords` 86, 94; `elevenlabs.soundTest.cues` 94, 103; `elevenlabs.soundTest.credits` 102; `elevenlabs.soundTest.credits.limit` 84; `elevenlabs.modelTest` 94, 104; `elevenlabs.bracketTest` 94, 105, and under it `textMaxCharacters`, `plannedCredits`, `creditsPerCharacter`, `stopIfFirstCallOverCredits` 105; `elevenlabs.priceTest.plannedCredits` 108; `elevenlabs.statedPrices.soundCreditsPerSecond` 102, 108, 109; `elevenlabs.order` 90, 108, 120, 213; `elevenlabs.voice` 60, 105; `elevenlabs.promptInfluence`, `elevenlabs.soundFormats` 68; `elevenlabs.promptMaxCharacters`, `elevenlabs.promptEnding` 71; `elevenlabs.paidRetries` 77; `elevenlabs.callRetries` 77, 117; `elevenlabs.checks` 127, and nine keys under it, 127 to 132; `elevenlabs.musicGenerated` 140; `elevenlabs.sourceRepo` 223; `elevenlabs.sourceRepo.packIndex` 230; `music.generated` 140; `music.file` 141; `music.sourceDir` 142, 224; `music.grid` 143; `mix` 201; `mix.truePeakMaxDb` 130, 204; `mix.rooms`, `mix.muffle` 150; `mix.lifeGapSeconds` 175; `mix.variation` 196; `mix.bedsBelowEventsDb` 201; `mix.programLufs`, `mix.soundUnderMusicDb` 204; `settled` 57; `budgets.site` 78; `work.retries` 117; `walk.stepLengthM` 176; `messages.look` 199; `danger.causes`, `danger.returnCue` 200; `export.files.soundModelTest` 208, `.soundBracketTest` 209, `.soundTestSampler` 210, `.soundSampler` 211; `review.stops` 213; `repo.hostedFileMaxMb` 227; `host.note` 228. MEASURED by script: every one exists in `config/showcase.json`.

## Lists, stops, holds, Brandon's questions

- Done-when lists: none in this file.
- Review stop 2: L85, 89, 90, 94, 105, 106, 107, 120, 125, 208, 213. Review stop 3: L125, 201, 214. Stop 1 is named at L120 and L213: "stop 2 is likely to reach him before stop 1".
- Where no paid call is made, or buying stops: L70, 87, 89, 105, 108, 113, 114, 118, 225.
- What waits at Review stop 2: L106, 120, 213, each with "the final render and `BUILD COMPLETE` wait for them". Row 6 is not a stop (L99, L120).
- `FOR THE MANAGER:` lines: L59, 86, 105, 107, 114, 135, 225. Other lines to the manager: L58, 66, 70, 72, 77, 108, 115.
- Brandon's: the first cap in the opener (L14); breath and effort (L26); the model, by ear (L69, L85, L107); the bracket way (L105); "approve the sound test, or send notes" (L106, L213); numbers the manager puts to him once (L107, L108); his music file (L141); music in the live world (L145); how loud the beds sit, by his ear at Review stop 3 (L201); where generated sound may live (L220, L228).

## Who does what

- The lead: creates the private sound repo in Phase 0 and checks `.gitignore` before the clone (L223); writes the line of L225; is the buyer where a helper cannot use the credential or cannot clone or push that repo (L67, L225); L142; L227.
- The build team: the buyer is "the owner of `pipeline/sound/` on the build team, who also owns `audio/` and `public/audio/`" (L67).
- Helpers: named only as the buyer (L67, L225).

## Reads as a contradiction

Named, not settled.

1. L14 and L83 "it is not his number" (the first cap) against addendum 002 line 66 "is Brandon's own number"; its line 82 lists both.
2. L102 "the first sound he hears, as videos" and L229 "They reach Brandon as attachments in the chat" against addendum 002 lines 92, 97, 98 (one audio file as well, in the private sound repo, brought by the manager) and line 133; its line 118 lists L208 to 210, 212, 213, 224, 229, 230.
3. L118 and L226 "before the next cue is started" against addendum 001 line 138 "the next cue may be started"; its line 145 lists both.
4. L227 "The live address is deployed from the lead's workspace, so it carries them" against addendum 001 lines 48, 72, 74 ("no deploy to Vercel is made from a workspace"); its line 126 lists L218, 227, 228. `host.note` has the kit's wording.
5. The conditions for a paid call differ: L86 (cap, credits kept, the private sound repo exists), L89 (those and no opener hold), L225 ("and a test push to it has succeeded"); addendum 001 lines 134 to 136 add the newest push.
6. L67 and L225 "the lead is the buyer" against `kit/shared/quality-bar.md` rule 49 (its line 177) "The lead builds nothing."

Compared: the file with itself (the tables L34 to 52 add up, MEASURED); addenda 001 (to its line 176), 002, 003; `config/showcase.json` by script (the numbers of L83, L84, L102, the 60 cues of L103, the cues of L200, stop 2 of `review.stops`, `messages.look` and the three `music` keys of L140 to 142 match); `kit/shared/HOUSE-RULES.md` rules 16, 17; `kit/shared/quality-bar.md` rules 43, 49; `kit/03-METHOD.md` L326 to 330. Not compared: `sound/cues.json`, the other kit files as wholes.
