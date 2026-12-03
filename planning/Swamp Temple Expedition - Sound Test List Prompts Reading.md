# Swamp Temple Expedition: reading of the prompts of the sound test list

- Written: 12:35 AM MT, Dec 3, 2026, by the reader the manager set to it (read-only; nothing bought, no call to any paid service).
- Read: `origin/agent/sound` at commit ba89cf0, with `git show` only: `audio/records/prompts.json`, `config/showcase.json`, `sound/cues.json`, `kit/12-SOUND.md` (sections 2, 4, 6), `kit/addenda/005-calls-of-the-night-sound-test-parts.md` (rules 24 to 40), `pipeline/sound/lib/prompts.mjs`, `pipeline/sound/lib/plan.mjs`.
- Labels: MEASURED is what the reader's script counted or matched; STATED is what the kit or the build says; everything under "Finding" is the reader's judgement unless it carries another label. Nobody has heard a take: how any of these will sound is UNKNOWN.

## Counts

- Prompts in the test list: 60 (MEASURED: 60 ids in `elevenlabs.soundTest.cues`, none twice, each with a record in `ways.kit.cues`).
- OK: 39. LOOK: 21. FAULT: 0.
- MEASURED on all 60 as they would be sent (body, a comma, the ending): none over 450 characters (shortest 247, longest 379); all end with the exact `promptEnding`; all one line; no bracket; no model name; plain English characters only; no capital letter past the first character. No rule is broken by measure.
- MEASURED on the 21 reworded prompts below: the same checks pass, each keeps the same ending.

## The four records that are not in the test list

- A01, C14, M07: MEASURED, they are the three sounds of the model test (`model_test` in `sound/cues.json`); the model test buys them, not the list.
- M19: STATED by its record: its prompt follows the manager's new words for the cue (the slab sinks), the row in `sound/cues.json` still has the old words, and it is in neither test and is not bought before the addendum that mends the row.

## How a prompt is built

- MEASURED in `pipeline/sound/lib/prompts.mjs`: the code builds nothing from the cue's fields. It takes the hand-written `body` (or `files.<n>`) of the cue's record in `audio/records/prompts.json`, trims it, and puts on a comma, a space and `elevenlabs.promptEnding`. STATED by the record's note: the writer wrote each body from the row's `name` and `description`.
- MEASURED in `pipeline/sound/lib/plan.mjs`: from the cue itself the call takes `seconds` (the length), `type` (the loop switch), `credits_each` (planned cost) and `name` (label); `elevenlabs.promptInfluence` goes with every call.
- So check 2 cannot be made by script. Reader's judgement over all 60: every prompt adds sizes, materials and a manner that the row does not hold, which the kit's prompt rule asks for; where a prompt adds or loses an event, the finding says so.

## Notes that hold for many prompts (reader's judgement)

- Many bodies end with a string of things not wanted ("no bell, no chime", "no sparkle", "no shimmer"). Whether naming a thing keeps it out or brings it in on this service is UNKNOWN. The ending itself works the same way, so it is the kit's way and is left as it is.
- Every length named in a body ("over three seconds", "eight seconds") agrees with the row's `seconds` (read by the reader, not by script).
- The ending says "close and dry, recorded in a quiet room". For the sounds heard under water or inside the head (F15, F16, U03, U04, U05) that pulls against the body. The ending is fixed (addendum 005, rule 35), so nothing is proposed.

## Soft textures of the kind that came back too quiet at the Desert

- A04 Water on wood: slow lapping with gaps.
- A07 Lantern flame: faint lantern hiss.
- L10 Single drips: one drop, 0.5 s.
- C01 Alligator glides past: smooth push of water, soft wake.
- C12 Spider footfalls: light dry ticks.
- F06 Wading, waist-deep: slow stride in water, soft slosh.
- F15 Head goes under: bubbles into an underwater hush.
- F16 Head comes up: a hush that breaks into drips.
- H04 Machete through air: soft cut of air, 0.5 s.
- H05 Cuts a hanging vine: snick and faint rustle.
- H07 Cut vines drop: leaves rustling, soft plops.
- H09 Cuts web: silk tearing.
- H20 Lantern lifted off its hook: wire squeak and glass rattle, asked for as quiet.
- H21 Lantern clipped to the belt: clip, rattle, leather creak, asked for as quiet.
- P07 Journal pages turn: paper rustle, asked for as quiet.
- P14 Idol lifted free: short gritty scrape and falling grit.
- B01 Bow nudges the dock: soft knock and creak.
- B02 Hull knocks against the dock: two soft bumps.
- U03 Set-back, struck: a hush that fades to nothing.
- U05 Return: a hush opening into quiet air.

## Every cue, in the test list's order

### A04 · Water on wood

- Seconds: 15. Loop: yes. Characters: 341 (MEASURED).
- Prompt as it would be sent: `Slow, deep swamp water lapping gently against old wet wooden posts and planks, small soft slaps and gurgles with long calm gaps, heard from half a metre away, no waves, no splashes, no frogs, no insects, no wind, a seamless loop with no start and no end, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: Loop asks for single slaps with 'long calm gaps': gaps can come back as silence and the two ends may differ in level; 'roots' of the description is lost; a soft texture.
- Reworded (367 characters, MEASURED): `Slow, deep swamp water lapping steadily against old wet wooden posts, planks and roots, an even unbroken run of small soft slaps and gurgles at one level, heard from half a metre away, no waves, no splashes, no frogs, no insects, no wind, a seamless loop with no start and no end, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### A07 · Lantern flame

- Seconds: 8. Loop: yes. Characters: 348 (MEASURED).
- Prompt as it would be sent: `The soft steady hiss of a small oil lantern flame burning behind glass, heard from a hand's width away, a faint even hiss of burning oil with a tiny flutter now and then, no crackle, no pops, no wind, no handling noise, a seamless loop with no start and no end, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: An airy sound with no line that rules out body sounds (kit/12-SOUND.md, 4); 'a tiny flutter now and then' is a single event inside a loop; a soft texture.
- Reworded (368 characters, MEASURED): `The soft steady hiss of a small oil lantern flame burning behind glass, heard from a hand's width away, one faint even hiss of burning oil at one level, no crackle, no pops, no wind, no handling noise, no breath, no human or animal sounds, a seamless loop with no start and no end, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### L01 · Bullfrog

- Seconds: 2.0. Loop: no. Characters: 293 (MEASURED).
- Prompt as it would be sent: `One large bullfrog gives a single deep, slow croak from the edge of still water, low and resonant in its throat, then silence, a real animal recorded close, no chorus, no other frogs, no insects, no splash, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Event first, one croak, fits 2.0 s.

### L02 · Tree frogs

- Seconds: 1.5. Loop: no. Characters: 247 (MEASURED).
- Prompt as it would be sent: `One small tree frog gives two short, high, clear calls, quick and bright, a real animal recorded close, then silence, no chorus, no insects, no birds, no water, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Two short calls fit 1.5 s; 'Far' and place are left to the engine, as the kit says.

### L05 · Owl

- Seconds: 3.0. Loop: no. Characters: 256 (MEASURED).
- Prompt as it would be sent: `One large owl gives a slow call of three low, soft hoots, round and hollow, a real bird recorded close, then silence, no other birds, no insects, no wind, no wing noise, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Three hoots fit 3.0 s; 'Far' of the description is left out by the kit's rule (close and dry).

### L10 · Single drips

- Seconds: 0.5. Loop: no. Characters: 272 (MEASURED).
- Prompt as it would be sent: `A single drop of water falls from a height into a small still pool: one clean, round plink with a tiny ripple, nothing before it and nothing after, no second drop, no stream, no splash, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: File 1 is the drop into a pool; the version onto stone is for later files (the record's own note). Very short and soft.

### L11 · Bats burst out

- Seconds: 3.0. Loop: no. Characters: 323 (MEASURED).
- Prompt as it would be sent: `A colony of dozens of small bats bursts out and rushes past very close: a sudden dense flutter of many leathery wings with thin high squeaks, loudest at the start and thinning over three seconds, real animals, no birds, no gust of wind, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Event first; wings and squeaks as the description has them.

### C01 · Alligator glides past

- Seconds: 4.0. Loop: no. Characters: 313 (MEASURED).
- Prompt as it would be sent: `A large alligator, four metres long, glides slowly past at the surface of deep still water: a low smooth push of water along a heavy body and a soft wake lapping after it, unhurried, no splash, no thrashing, no growl, no hiss, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Event clear; a soft, slow sound that may come back very low.

### C05 · Alligators thrash away

- Seconds: 2.0. Loop: no. Characters: 313 (MEASURED).
- Prompt as it would be sent: `Two large alligators thrash away through shallow water in alarm: heavy tail slaps on the surface and big bursts of splashing as the heavy bodies turn and surge off, fast and violent for two seconds, no growl, no roar, no hiss, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Tail slaps and splashes as described; 'in alarm' is a story word that does no harm.

### C11 · Spider lands

- Seconds: 1.5. Loop: no. Characters: 330 (MEASURED).
- Prompt as it would be sent: `A very large spider, as heavy as a big dog, drops from above and lands on a stone floor: one dull heavy thump of its body with the hard clatter of eight stiff leg tips striking stone almost at once, then stillness, no hiss, no squeal, no roar, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: 'as heavy as a big dog' names another animal, which may bring a dog's sound; the weight can be given as a number.
- Reworded (334 characters, MEASURED): `A very large spider, forty kilograms in weight, drops from above and lands on a stone floor: one dull heavy thump of its body with the hard clatter of eight stiff leg tips striking stone almost at once, then stillness, no hiss, no squeal, no roar, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### C12 · Spider footfalls

- Seconds: 1.0. Loop: no. Characters: 286 (MEASURED).
- Prompt as it would be sent: `The hard pointed leg tips of a very large spider tapping on a stone floor in one quick run of eight to ten light dry ticks, like claws of chitin on rock, fast and uneven, no hiss, no thump of a body, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One run of ticks fits 1.0 s; light and dry, may be low.

### C16 · Spider strikes

- Seconds: 1.0. Loop: no. Characters: 328 (MEASURED).
- Prompt as it would be sent: `A very large spider lunges forward and strikes: a fast scrape of hard leg tips, then several stiff legs slamming down on a stone floor together in one hard heavy clack with weight behind it, over within a second, no hiss, no squeal, no roar, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Scrape then slam fits 1.0 s.

### C17 · Spider hurt

- Seconds: 1.0. Loop: no. Characters: 325 (MEASURED).
- Prompt as it would be sent: `A very large spider is hit and recoils sharply: hard leg tips scrabbling fast on a stone floor and one harsh dry rasp of air through its mouthparts, cut short, all within a second, an animal body sound only, no scream, no squeal, no roar, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: Opens with 'is hit', so the take may begin with a blow, which is another cue (H15); the rasp of air is an airy sound with no human breath ruled out; three things in 1.0 s.
- Reworded (335 characters, MEASURED): `A very large spider flinches back sharply: hard leg tips scrabbling fast on a stone floor and one harsh dry rasp of air through its hard mouthparts, cut short, all within a second, no blow, no impact, no scream, no squeal, no roar, no human breath, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### C19 · Spider falls

- Seconds: 3.0. Loop: no. Characters: 330 (MEASURED).
- Prompt as it would be sent: `A very large spider collapses: its stiff legs fold and scrape inward on a stone floor, the heavy body slumps down with a dull thud, and one last weak dry rasp of air trails off, slow and final over three seconds, no scream, no squeal, no roar, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: The 'rasp of air' is an airy sound and no human breath is ruled out (kit/12-SOUND.md, 4; the note on C14 does rule it out).
- Reworded (375 characters, MEASURED): `A very large spider collapses: its stiff legs fold and scrape inward on a stone floor, the heavy body slumps down with a dull thud, and one last weak dry rasp of air through its hard mouthparts trails off, slow and final over three seconds, no scream, no squeal, no roar, no human breath, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### F02 · Old planks

- Seconds: 0.5. Loop: no. Characters: 294 (MEASURED).
- Prompt as it would be sent: `One footstep of a heavy leather boot on an old wet wooden plank of a dock: a short solid, slightly hollow thud with a touch of damp, a single step and nothing else, no creak, no second step, no water splash, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One step, material and size named.

### F03 · Plank creaks

- Seconds: 1.0. Loop: no. Characters: 290 (MEASURED).
- Prompt as it would be sent: `An old wet wooden board creaks once as a person's full weight comes onto it: one slow, low groan of swollen timber against rusted nails, about a second long, no footstep thud, no crack, no snap, no door, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: 'groan' with a person named in the same line may be read as a voiced sound; no body sound is ruled out here, as it is in E01 and M09.
- Reworded (327 characters, MEASURED): `An old wet wooden board creaks once as a person's full weight comes onto it: one slow, low creak of swollen timber straining against rusted nails, about a second long, no footstep thud, no crack, no snap, no door, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### F04 · Mud and shallows

- Seconds: 0.7. Loop: no. Characters: 282 (MEASURED).
- Prompt as it would be sent: `One footstep of a boot into soft mud under ankle-deep water: a short wet squelch and a small slosh as the foot sinks and pulls free, a single step and nothing else, no big splash, no second step, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One step; squelch and slosh fit 0.7 s.

### F05 · Climbing down into the water

- Seconds: 2.0. Loop: no. Characters: 302 (MEASURED).
- Prompt as it would be sent: `A person climbs down from a wooden dock into waist-deep still water: a boot scrapes wet wood, then the legs and body slide in with a slow heavy slosh and water closing round them, careful, not a jump, no big splash, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Scrape, then a slow slosh; 'not a jump, no big splash' guards against a splash.

### F06 · Wading, waist-deep

- Seconds: 1.5. Loop: no. Characters: 324 (MEASURED).
- Prompt as it would be sent: `One slow stride of a person wading waist-deep through still, heavy water: a deep push and swirl of water round the legs and hips, then a soft slosh settling behind, a single stride and nothing else, no splash, no drips, no second stride, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One stride; 'no splash' guards against a splash for a wade; soft.

### F08 · Climbing out

- Seconds: 2.5. Loop: no. Characters: 323 (MEASURED).
- Prompt as it would be sent: `A person climbs out of deep water onto a stone ledge: a surge as the body rises, then water pouring and streaming off soaked clothes onto wet stone, heavy at first and thinning to drips over two seconds, with one wet boot step on stone, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: Adds 'one wet boot step on stone', which the cue does not hold (steps are F09); surge, pour, drips and a step are much for 2.5 s.
- Reworded (333 characters, MEASURED): `A person climbs out of deep water onto a stone ledge: a surge of water as the body rises, then water pouring and streaming off soaked clothes onto wet stone, heavy at first and thinning to drips over two seconds, no footsteps, no splash, no gasp, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### F09 · Wet stone

- Seconds: 0.5. Loop: no. Characters: 283 (MEASURED).
- Prompt as it would be sent: `One footstep of a heavy leather boot on a wet flat stone floor: a short firm slap of the sole with a slight wet grit under it, a single step and nothing else, no squeak, no splash, no second step, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One step, clear.

### F10 · Stone under a skin of water

- Seconds: 0.6. Loop: no. Characters: 313 (MEASURED).
- Prompt as it would be sent: `One footstep of a heavy boot on a stone floor covered by a finger's depth of water: a short flat slap of the sole on stone with a thin bright splash spreading from it, a single step and nothing else, no second step, no wading, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One step with a thin splash, clear.

### F15 · Head goes under

- Seconds: 1.5. Loop: no. Characters: 327 (MEASURED).
- Prompt as it would be sent: `Heard from inside it: a person's head sinks under still water, the surface closes over both ears with a soft gulp and a rush of small bubbles, and the sound of the air above is swallowed into a dull, low underwater hush, no splash, no gasp, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: Opens with 'Heard from inside it', a point of view and not an event, and 'it' names nothing yet; 'gulp' and 'swallowed' may bring a person swallowing; ends in a hush, a soft texture.
- Reworded (334 characters, MEASURED): `The surface of still water closes over a listener's ears as the head sinks under: one soft low glug of water and a rush of small bubbles, then the open air drops away into a dull, low underwater hush, no splash, no gasp, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### F16 · Head comes up

- Seconds: 2.0. Loop: no. Characters: 324 (MEASURED).
- Prompt as it would be sent: `Heard from inside it: a person's head rises out of still water, the dull underwater hush breaks at the surface, water streams off the hair and face in quick runs and drips, and the open air comes back clear, no gasp, no cough, no splash, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: Opens with 'Heard from inside it' before any event; begins on a hush, so the first part may be near silence.
- Reworded (347 characters, MEASURED): `A head rises out of still water, heard by its own ears: the dull low underwater hush breaks at the surface, water streams off the hair and face in quick runs and drips, and the open air comes back clear, no gasp, no cough, no splash, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### H02 · Machete out of the sheath

- Seconds: 1.0. Loop: no. Characters: 313 (MEASURED).
- Prompt as it would be sent: `A long steel machete is drawn out of a stiff leather sheath in one smooth pull: a short dry slide of steel against leather ending in a light, low ring of the blade coming free, real and plain, no bright sword ring, no sparkle, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Clear; guards against a sword ring.

### H04 · Machete through air

- Seconds: 0.5. Loop: no. Characters: 276 (MEASURED).
- Prompt as it would be sent: `One fast swing of a long, heavy steel machete through empty air: a short, low, real cut of air from a broad blade passing close, soft and quick, nothing hit, no ring, no impact, no whistle, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: An airy sound with no line that rules out body sounds (kit/12-SOUND.md, 4); 'soft and quick' in 0.5 s is the kind of take that came back too quiet at the Desert; a swing is easily given as a whoosh, which the direction rules out.
- Reworded (315 characters, MEASURED): `One fast swing of a long, heavy steel machete through empty air: a short, low, firm cut of air from a broad blade passing close, quick and plain, nothing hit, no ring, no impact, no whistle, no breath, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### H05 · Cuts a hanging vine

- Seconds: 0.7. Loop: no. Characters: 321 (MEASURED).
- Prompt as it would be sent: `A steel machete cuts through one hanging green vine as thick as a thumb in a single stroke: a quick wet fibrous snick as the blade passes clean through the stem, with a faint rustle of its leaves, no thud, no wood chop, no metal ring, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One stroke, clear; short and light.

### H06 · Chops thick vine

- Seconds: 0.8. Loop: no. Characters: 310 (MEASURED).
- Prompt as it would be sent: `A steel machete chops into a thick woody vine as wide as a wrist: one hard, dull chop with a wet fibrous crunch as the blade bites deep and stops in the stem, heavy and close, no falling tree, no metal ring, no second chop, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One chop, clear.

### H07 · Cut vines drop

- Seconds: 1.5. Loop: no. Characters: 321 (MEASURED).
- Prompt as it would be sent: `A bundle of cut vines falls: leafy stems slither and rustle down through other leaves and land in a loose heap, with two or three of them dropping into still water with small soft plops, over a second and a half, no chopping, no wind, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: Rustle, a heap landing and two or three plops are much for 1.5 s; 'slither' may be read as a snake; a soft texture.
- Reworded (290 characters, MEASURED): `A bundle of cut vines falls: leafy stems rustle down through other leaves and land in a loose heap, and two of them drop into still water with small plops, over a second and a half, no chopping, no wind, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### H09 · Cuts web

- Seconds: 0.8. Loop: no. Characters: 307 (MEASURED).
- Prompt as it would be sent: `A steel blade drags through a thick sheet of heavy spider silk as dense as cloth: a dry, sticky, stretching tear of many tough strands parting, like strong gauze ripped slowly, no metal ring, no paper, no creature sound, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: 'drags' and 'ripped slowly' ask for a slow motion in a cue of 0.8 s whose name is a cut; a soft texture.
- Reworded (322 characters, MEASURED): `A steel blade cuts through a thick sheet of heavy spider silk as dense as cloth: one dry, sticky tear of many tough strands parting in a single pull, like strong gauze ripped, firm and close, no metal ring, no paper, no creature sound, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### H12 · Blade on stone

- Seconds: 0.6. Loop: no. Characters: 295 (MEASURED).
- Prompt as it would be sent: `The edge of a heavy steel machete strikes a stone wall by mistake: one short, hard clank with a brief dull ring of the blade and a tick of stone chips, flat and real, no long ring, no sword clash, no sparkle, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One strike, clear; 'by mistake' is a story word that does no harm.

### H15 · Blade into the spider

- Seconds: 0.7. Loop: no. Characters: 325 (MEASURED).
- Prompt as it would be sent: `A heavy steel machete chops into the hard shell of a very large spider: a sharp crack of thick chitin breaking, like a big crab shell split by a cleaver, with a short wet crunch beneath it, one blow, no squeal, no splatter, no metal ring, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Clear, with a real likeness (crab shell).

### H17 · Machete dropped on stone

- Seconds: 0.8. Loop: no. Characters: 307 (MEASURED).
- Prompt as it would be sent: `A heavy steel machete with a wooden handle is dropped flat onto a stone floor: one hard clang of the blade, a quick clatter as it bounces once and the handle knocks down, then it lies still, real and plain, no long ring, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Clang, one bounce, handle; tight for 0.8 s but one event.

### H18 · Machete dropped into water

- Seconds: 1.0. Loop: no. Characters: 303 (MEASURED).
- Prompt as it would be sent: `A heavy steel machete is dropped into deep still water: one compact, heavy plunge as the blade knifes in, a short gulp of water closing over it and a few small bubbles, no big splash, no metal ring, no second object, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One plunge; 'gulp of water' is said of the water.

### H20 · Lantern lifted off its hook

- Seconds: 1.0. Loop: no. Characters: 332 (MEASURED).
- Prompt as it would be sent: `A small metal oil lantern is lifted off an iron hook by its wire handle: the thin wire handle squeaks once on the hook and the loose glass chimney rattles lightly in its metal frame as the lantern swings free, quiet and close, no bell, no chime, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: The word 'quiet' asks for a low level in a take that is soft already (the Desert's lifted mask was of this kind).
- Reworded (332 characters, MEASURED): `A small metal oil lantern is lifted off an iron hook by its wire handle: the thin wire handle squeaks once on the hook and the loose glass chimney rattles lightly in its metal frame as the lantern swings free, plain and close, no bell, no chime, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### H21 · Lantern clipped to the belt

- Seconds: 0.7. Loop: no. Characters: 326 (MEASURED).
- Prompt as it would be sent: `A small metal oil lantern is clipped onto a leather belt: one firm metal snap of a spring clip closing on a steel ring, with a light rattle of the lantern's glass and a short creak of leather, quiet and close, no bell, no chime, no switch, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: The word 'quiet' asks for a low level; a snap, a rattle and a creak in 0.7 s.
- Reworded (326 characters, MEASURED): `A small metal oil lantern is clipped onto a leather belt: one firm metal snap of a spring clip closing on a steel ring, with a light rattle of the lantern's glass and a short creak of leather, plain and close, no bell, no chime, no switch, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### P02 · Stone lands in water

- Seconds: 1.0. Loop: no. Characters: 291 (MEASURED).
- Prompt as it would be sent: `A fist-sized stone is thrown into deep still water: one round, heavy plunk as it goes in, a short column of splash falling back and a few bubbles, a single stone, no skipping, no second splash, no stream, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One plunge, clear.

### P03 · Stone hits stone and skitters

- Seconds: 0.8. Loop: no. Characters: 279 (MEASURED).
- Prompt as it would be sent: `A fist-sized stone is thrown onto a stone floor: one hard, dry crack as it lands, then it skitters and rattles away in three or four quick knocks and stops, a single stone, no glass, no metal, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Crack then a short skitter; tight for 0.8 s.

### P07 · Journal pages turn

- Seconds: 0.8. Loop: no. Characters: 312 (MEASURED).
- Prompt as it would be sent: `Two thick pages of an old leather-bound journal are turned by hand, one after the other: the dry, slightly stiff rustle and flick of heavy old paper, with a faint creak of the spine, quiet and close, no book slam, no tearing, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: Two page turns 'one after the other' and a creak of the spine in 0.8 s; the word 'quiet' asks for a low level in a soft texture.
- Reworded (311 characters, MEASURED): `Two thick pages of an old leather-bound journal are turned by hand in quick succession: the dry, slightly stiff rustle and flick of heavy old paper, with a faint creak of the spine, plain and close, no book slam, no tearing, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### P11 · Stone disc lifted out of the shallows

- Seconds: 2.0. Loop: no. Characters: 322 (MEASURED).
- Prompt as it would be sent: `A heavy carved stone disc, as wide as a dinner plate and as thick as a fist, is pulled up out of mud under shallow water: a slow wet suck as the mud lets go, then water running off the stone in streams and thinning to drips, no splash, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: 'a slow wet suck' may be read as a mouth sound; a heavy sound with no line that rules out body sounds.
- Reworded (352 characters, MEASURED): `A heavy carved stone disc, as wide as a dinner plate and as thick as a fist, is pulled up out of mud under shallow water: a slow wet squelch as the mud lets go, then water running off the stone in streams and thinning to drips, no splash, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### P13 · Roots let go of the idol

- Seconds: 2.0. Loop: no. Characters: 336 (MEASURED).
- Prompt as it would be sent: `Tough old tree roots as thick as fingers are pulled away from a small stone figure they have grown around: fibres creak under strain, then part one after another in dry woody cracks and tearing snaps over two seconds, no big branch break, no leaves, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Creak then parting fibres fits 2.0 s; the idol is named as a stone figure, not by its story word.

### P14 · Idol lifted free

- Seconds: 1.5. Loop: no. Characters: 336 (MEASURED).
- Prompt as it would be sent: `A small, heavy stone figure the size of a loaf of bread is lifted off the rough stone ledge it has sat on for centuries: a short gritty scrape of stone on stone, a few grains of grit and dry root fibre falling away, then quiet, no chime, no shimmer, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Scrape and falling grit; a soft, gritty take of the kind that came back too quiet at the Desert.

### M01 · Disc set into the socket

- Seconds: 1.2. Loop: no. Characters: 329 (MEASURED).
- Prompt as it would be sent: `A heavy carved stone disc is set into a round socket cut in a stone wall: a short gritty slide of stone into stone, then one deep, solid clunk as it seats fully home, weighty and dry, no metal, no lock, no air rush, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Slide then clunk, body sounds ruled out.

### M02 · Disc turning

- Seconds: 4. Loop: yes. Characters: 354 (MEASURED).
- Prompt as it would be sent: `A heavy stone disc turning slowly by hand in a stone socket: a steady, low, gritty grind of stone on stone with fine sand crushing in the joint, even and continuous at one slow speed, no start, no stop, no squeak, no metal, a seamless loop, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: A steady bed: one speed, no start, no stop, body sounds ruled out.

### M05 · Round door breaks its seal

- Seconds: 2.0. Loop: no. Characters: 343 (MEASURED).
- Prompt as it would be sent: `A massive round stone door, sealed shut for centuries, breaks free of its frame: one deep, heavy crack and a short low grind as the stone shifts a hand's width, then grit and small stones trickling down for a second, no air rush, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Crack, short grind, grit; fits 2.0 s.

### M06 · Round door rolling

- Seconds: 6. Loop: yes. Characters: 367 (MEASURED).
- Prompt as it would be sent: `A massive stone wheel two metres across rolling slowly along a stone track: a deep, steady, grinding rumble of enormous weight with grit crushing beneath it, even and continuous at one slow speed, no start, no stop, no squeak, no metal, a seamless loop, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: A steady bed: one speed, no start, no stop, body sounds ruled out.

### M09 · Log swings past

- Seconds: 2.0. Loop: no. Characters: 340 (MEASURED).
- Prompt as it would be sent: `A heavy tree trunk hung on thick ropes swings past very close like a slow pendulum: the low rush of a big mass of timber pushing through air, and the thick dry rope groaning and creaking under the load as it passes, no impact, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: 'the low rush of ... through air' is close to the words the kit names as having come back as a person belching (kit/12-SOUND.md, 4, STATED there); the rope, the one hard sound, comes second; a swing past is easily given as a whoosh.
- Reworded (363 characters, MEASURED): `A heavy tree trunk hung on thick ropes swings past very close like a slow pendulum: the thick dry rope groans and creaks under the load, and a deep, heavy movement of air follows the big mass of timber as it passes, no impact, no whistle, no breath, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### M10 · Rope snaps

- Seconds: 1.0. Loop: no. Characters: 282 (MEASURED).
- Prompt as it would be sent: `A thick old hemp rope under a very heavy load snaps: a quick tearing of fibres and then one sharp, dry crack as it parts and the ends fly free, over within a second, no metal, no impact after it, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One snap, clear.

### M11 · Log crashes down

- Seconds: 3.0. Loop: no. Characters: 344 (MEASURED).
- Prompt as it would be sent: `A heavy tree trunk falls onto a stone floor: one huge, deep slam of timber on stone, a second lower thud as it bounces, then the trunk rolls a little way with a heavy wooden rumble and comes to rest, three seconds, no splintering, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Slam, bounce, roll as described; the fall is named first, so a slide is not likely.

### M14 · Ring pulled

- Seconds: 2.0. Loop: no. Characters: 333 (MEASURED).
- Prompt as it would be sent: `A heavy iron ring set in a stone wall is pulled out an arm's length by hand: a thick old iron chain drags link by link through a hole in the stone with a slow, heavy, gritty rattle, then stops taut with a dull clank, no squeak, no bell, no gears, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Chain through stone as described; the 'dull clank' at the end is added by the writer (the cue does not hold it).

### E01 · The tree groans

- Seconds: 6.0. Loop: no. Characters: 379 (MEASURED).
- Prompt as it would be sent: `An enormous living tree, its trunk as wide as a house, strains under a great load: a long, very deep groan of green wood bending, with slow heavy creaks and a few muffled cracks deep inside the trunk, rising and easing over six seconds, no fall, no leaves, no wind, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: 'groan' is said of wood and body sounds are ruled out.

### E06 · Block falls and breaks on the floor

- Seconds: 2.5. Loop: no. Characters: 353 (MEASURED).
- Prompt as it would be sent: `A stone block the size of a large chest falls from a ceiling onto a stone floor and breaks: one huge, deep impact, the sharp crack of the block splitting, then heavy chunks tumbling and gravel scattering to rest, no explosion, no air rush, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Fall, impact, break; the fall is named first with 'from a ceiling', so a slide is not likely.

### E08 · Roof breaks open

- Seconds: 5.0. Loop: no. Characters: 368 (MEASURED).
- Prompt as it would be sent: `The stone roof of a large old hall breaks open: a deep tearing crack running through thick stone, big slabs giving way and crashing onto a stone floor one after another, thick roots snapping, then gravel and dust raining down, five seconds, no explosion, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: Four layers in 5 s (crack, slabs, roots snapping, gravel and dust); roots and small debris have cues of their own (E10, E09), and the direction wants each layer as its own file.
- Reworded (348 characters, MEASURED): `The stone roof of a large old hall breaks open: a deep tearing crack running through thick stone, then big slabs giving way and crashing onto a stone floor one after another, with gravel falling after them, five seconds, no explosion, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### E11 · Shudder

- Seconds: 3.0. Loop: no. Characters: 364 (MEASURED).
- Prompt as it would be sent: `A huge stone building takes one deep jolt from below: a sudden very low thud felt through the floor, a short heavy rumble of stone shifting in the walls, and a little grit trickling down after it, three seconds, no explosion, no thunder, no air rush, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: One jolt, rumble, grit; fits 3.0 s.

### E12 · The temple sinks

- Seconds: 8.0. Loop: no. Characters: 367 (MEASURED).
- Prompt as it would be sent: `A huge stone building sinks into deep water: a long, very deep grinding rumble of an enormous mass going down, with water rushing and pouring in over its walls in heavy surges and big bursts of air boiling up at the surface, eight seconds, no explosion, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Rumble with water rushing in, as described; fits 8.0 s.

### B01 · Bow nudges the dock

- Seconds: 2.0. Loop: no. Characters: 340 (MEASURED).
- Prompt as it would be sent: `The bow of a small flat wooden boat drifts in and nudges a wooden dock post: one soft, hollow knock of wet wood on wood, then a slow creak as the hull presses and eases off, with a little water lapping under it, gentle, no engine, no rope, no footsteps, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Knock, creak, lapping; gentle and soft, may be low.

### B02 · Hull knocks against the dock

- Seconds: 1.5. Loop: no. Characters: 329 (MEASURED).
- Prompt as it would be sent: `The side of a small flat wooden boat knocks against a wooden dock on a slow swell: two soft, hollow bumps of wet wood on wood a moment apart, with a small slap of water between hull and post, gentle, no engine, no creak of rope, no footsteps, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: OK.
- Finding: Two soft bumps; gentle and soft, may be low.

### U03 · Set-back, struck

- Seconds: 1.5. Loop: no. Characters: 317 (MEASURED).
- Prompt as it would be sent: `Heard from inside the head: one dull, heavy blow to the body, like a padded sack hit by a swinging timber, and at once every sound of the room sinks away into a thick, low, muffled hush that fades to nothing, no ringing, no grunt, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: Opens with a point of view; 'blow to the body' may bring a punch or a grunt; 'every sound of the room sinks away' is an effect on other sounds, not a sound, and may come back as a synthetic sweep or as near silence.
- Reworded (346 characters, MEASURED): `One dull, heavy blow of a swinging timber into a padded sack, low and dead with no crack, and at once a thick, low, muffled hush closes in, as when ears are covered, and fades out over a second, no ringing, no grunt, no rising tone, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### U04 · Set-back, water

- Seconds: 2.0. Loop: no. Characters: 334 (MEASURED).
- Prompt as it would be sent: `Heard from inside it: a person falls into deep water and goes under, a heavy plunge, the surface closing over the ears with a rush of bubbles, then the dull low hush of being underwater sinking away to nothing over two seconds, no gasp, no scream, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: Opens with 'Heard from inside it' before any event; plunge, bubbles and a hush 'sinking away to nothing over two seconds' do not all fit in 2.0 s.
- Reworded (349 characters, MEASURED): `A person falls into deep water and goes under, heard by their own ears: one heavy plunge, the surface closing over the ears with a rush of bubbles, then a dull low underwater hush fading out, all within two seconds, no gasp, no scream, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`

### U05 · Return

- Seconds: 1.5. Loop: no. Characters: 310 (MEASURED).
- Prompt as it would be sent: `Heard from inside the head: a thick, muffled hush like being underwater opens up over a second into clear open air, as if blocked ears had cleared, soft and natural, ending on quiet air, no gasp, no chime, no rising effect, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
- Verdict: LOOK.
- Finding: No thing and no material makes this sound: a hush that 'opens up' is an effect, and may come back as a riser, a whoosh or near silence; an airy sound with no body sounds ruled out beyond a gasp.
- Reworded (336 characters, MEASURED): `A thick, low, muffled underwater hush clears over one second into soft, open, still air, as when water drains out of blocked ears, natural and plain, ending on quiet air, no gasp, no chime, no rising tone, no rush of wind, no human or animal sounds, close and dry, recorded in a quiet room, real materials, no music, no melody, no voice`
