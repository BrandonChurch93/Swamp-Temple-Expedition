# The rest's two keys: the mend, and a second red on main (walk_builder, 7:42 PM MT, Dec 10)

## The mend (n3847)

- Branch agent/walk-rest-keys: the mend 133aeade5756380863f5feef3e993f37fc3525e6 (main 08b79011c + one commit, src/walk/person.ts alone),
  then main 579b3f4cb merged in (never rebased): head c00c4f2924bb89e7227a918864d8ea08eeff8eea.
- What changed: desktopNumbersOf reads where a hand lies that nothing holds by the engine's own list of paths
  (HAND_RESTING_PATHS of src/capture/hand-rest.ts, its second and third: engine's word, saved as note 303), and the
  one comment that named the two keys names the list instead. The numbers the device gets are the same.
  tests/core/hand-rest.test.ts is unchanged; no other file is touched.
- MEASURED on c00c4f292 (rest-keys-checks-c00c4f292.txt): tsc RC 0; node tools/parts.mjs --check RC 0;
  npx vitest run tests/core/hand-rest.test.ts 14 of 14, RC 0 (before the mend on 08b79011c: 13 of 14, RC 1).

## A second red on main, not of this mend: src/walk/person.test.ts

- MEASURED on main 08b79011c with main's own person.ts, nothing of mine (person-case-main-08b79011.txt):
  npx vitest run src/walk/person.test.ts, 5 of 8, RC 1.
- MEASURED on the mend 133aeade5 (person-case-rest-keys-133aeade5.txt): the same 5 of 8, RC 1, the same figures.
  So the mend neither makes nor mends it.
- The three red lines, word for word from the run:
  - "the follower at the desktop's keys and mouse came to 58 of the 59 after the landing by his own inputs, and not to 1."
  - "TAKE ONLY roots.fallen (the take's tick 23546): 600 ticks after the take came to it he still stood in roots.rears;
    then his feet 0.068 m from the take's, his hands from the take's: main 0.011 m, other 0.019 m."
  - "he was set beside the take 3 times; set back with the take 0 times, where the take was not 2 times"
  - "his feet stood 4.312 m from the take's at the farthest (tick 23820)" (the case asks under walk.walkSpeedMps, 1.3).
- It was 8 of 8 on agent/walk-play 290bf5031 (batch 41). Between batch 41 and 08b79011c, src changed by
  batch 43 (near's log-run mercy), batch 44 (creatures' spider mends) and batch 45 (engine's focus mend).
  Which of the three: NOT YET MEASURED (a run of the case on each is 130 s; in hand).
- What it means for the keys work: the person by keys failed at the same place (the last hit on the spider),
  and I had laid it to the keys. Part or all of it is main's.
- Left red, as the rule has it. Nothing of the case is changed.
