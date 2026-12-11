# n4151, ASK 24: stopped at the ruling's point c. Eight existing cases hold a take message seen from farther off

Written 9:11 AM MT, Dec 11, 2026, from the clock. MEASURED, all of it, by code; nothing judged by eye, no picture.

## What stands

- Branch `agent/hands-start-words`, off main `c7636729f`: `15a33e246` = perform's case merged
  (`agent/perform-start-words` `3db9d000c`, `src/perform/start-words-far.test.ts`, never rebased), then
  `8e72a6f67` = the mend, one file, `src/hands/messages.ts` (7 lines in, 2 out). IT WAITS; it is not to land:
  it changes what eight existing cases prove.
- The red showing, before the mend (`raw/red.raw`, on `15a33e246`): RC 1, 1 failed (1); the fault line names
  `machete.take` 10.33 m off at 3.1 px and `lantern.take` 10.42 m off at 3.07 px, at `landing.boat`, tick 36.
- The mend: a take message shows while its thing waits AND the walker's eyes are no farther than
  `messages.readDistanceM` (the config's: 1.5 m) from where a hand takes the thing, measured flat, as
  `src/hands/sight.ts` `readPlace` measures the place where the words are read. Farther off it does not show.
- Why that distance: it is the one distance the config names for the messages that holds point b. By code, with
  `engine.wordsLetterHeightM` 0.035 m and a view 70 degrees wide on 1280 by 720: 21.33 px at 1.5 m; 12 px falls
  at 2.67 m; `messages.dropFarM` (4 m) gives 8.0 px. At the reading place of the machete the words' middle is
  1.545 m from the eyes and the capital is 20.70 px. A wider bound (up to 2.67 m) needs a new key in the config,
  which is not mine to write.
- With the mend: perform's case RC 0, 1 passed (1) (`raw/green-perform-first.raw`); `tsc` rc 0; `src/hands`
  RC 1: 3 files failed, 12 passed; 8 cases failed, 80 passed (`raw/hands-first.raw`).
- Not yet done, and not owed until the ruling: the second side of the case (within the distance the message
  shows, 12 px or more in a window 720 high), the quick list whole, the build, the page file whole.

## The eight existing cases, by their words, each with its first fault line

All eight make the hands' stand-in world (`src/hands/testing.ts`, `new Walk()`) and read the take messages where
the walker stands when the world is made: in the boat, at `landing.boat` or `landing.dock`, 3.30 m (machete) and
3.36 m (lantern) flat from the things, the words 3.33 m and 3.41 m from his eyes, capitals 9.62 px and 9.37 px on
1280 by 720. That is under the 12 px of point b: these cases hold a take message seen from farther off.

1. `src/hands/messages.test.ts`, "the words that tell the walker to take a thing > say what the config says,
   show from the start at their thing, and go when a hand takes it": line 96, `expected false to be true`.
2. `src/hands/messages.test.ts`, "... > grow no larger in the view past the reading place, stay beside their
   thing and follow no walker who passes it": line 346, `machete.take at tick 1: expected false to be true`.
3. `src/hands/messages.test.ts`, "... > are handed in at the engine's letter height, in letters its font holds":
   line 396, `expected [] to deeply equal [ 'lantern.take', 'machete.take' ]`.
4. `src/hands/messages.test.ts`, "the lines of two things in one view > stand a line's step apart where one
   would lie over the other: the line of the thing farther from his eyes is lifted straight up, and no line lies
   across a thing he must take": line 576, `spot 1: expected false to be true`.
5. `src/hands/messages.test.ts`, "the lines come and go softly > are whole at once where they stand when the
   world is made, count from 0 where they come later, and count no further than the engine takes to let a line
   come": line 1140, `expected false to be true`.
6. `src/hands/messages.test.ts`, "the lines come and go softly > show no longer at the tick their thing is taken,
   and go where they stood for the ticks the engine takes to let a line go: the words to take a thing and the
   words above one that lay": line 1187, `machete.take: expected null to be 35`.
7. `src/hands/draw.test.ts`, "the drawing of the hands > hands in one line of words for each message that shows,
   with its text and its place, and none for one that does not show": line 159, `expected +0 to be 2`.
8. `src/hands/tools.test.ts`, "where each thing of the hands is > hangs by its top on a hook that stays on the
   post, is drawn as a built file laid on the box of hands.build.postHookM and hides what lies behind it":
   line 197, `TypeError: Cannot read properties of undefined (reading 'text')` (it looks for a take line among
   what is drawn).

## Two lines that read against each other

- The ruling's point a and b (one named config distance; 12 px where a message first shows) against case 1's
  own title, "show from the start at their thing". By the ruling's point c I changed neither and stopped.
- Not touched and still as it was: the walk's table (`src/walk/step.ts`, `messagesShowing`) names
  `<thing>.take` as showing for every thing that waits, whatever the distance; with the mend the hands' own
  `showing` is the narrower of the two. None of the eight fault lines names the table; whether a case outside
  `src/hands` holds the two to be the same is UNKNOWN until the quick list is run whole.

## Ways on, for the lead to rule

- A (what I would do): the eight cases keep what they prove about the words; each first puts the walker within
  the distance of both things (their grips are 0.22 m apart, so one place serves both), and case 1's "from the
  start" becomes "from the reading distance". Eight existing cases changed: his word is needed.
- B: the mend is parked for the end and the eight stay as they are; perform's case stays red on its branch.
- C: a new, wider distance in the config (at most 2.67 m for 12 px): the eight still fail, since the stand-in
  world's start is 3.30 m off.
