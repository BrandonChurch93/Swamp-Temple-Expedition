# Report of scenes_near_builder

Written Dec 4, 2026, 10:51 AM MT (clock). The lead reads here what its step rests on (the lead's note n2441, point 3). Newest landing first.

## agent/scenes-near-cuts: the heights of the cuts (n2440 point 3, n2441 points 1 and 2)

Bake take 62, script at `6485eca3` on `agent/scenes-near-bake` (its head after the merge of main: `bb976a68`).

MEASURED
- Of the 35 strands in the way, 16 are cut inside the band the carried tool's tip crosses at the swing that takes them: 1.228 to 1.546 m over the planks, no two alike (first swing 4 strands, second 3, third 9). From the bake's log.
- 19 strands stay cut over the walker's eyes, 1.772 to 2.039 m: cut inside the band, their stub would hang wood lower than his eyes nearer to the middle line of his path than half his body. They hang between 0.70 m left and 0.64 m right of the middle of the way; the 16 hang further out, but for one.
- Take 61 (all 35 inside the band) turned both tests of the lead's note of Dec 3, 12:56 PM MT, point 3(a) red: 0.063 m at rest and 0.0001 m in the swing for the first stub named. It is kept in `out/work/near/keep61`, not laid. On take 62 both tests are green, unchanged.
- The performer's take keeps its bytes: sha256 of `out/work/takes/whole.take.json` after `npm run perform -- --take whole` on take 62 is `904644ce6a6de4f93f2d4b2d00035a41be9875573bb46ce872ec32865d2837e4`, as before.
- Files: the cut curtain 108,240 triangles, 8,750,768 bytes, sha256 `aa4c94ad…6cef`; the whole curtain 94,138 triangles, 6,902,068 bytes, sha256 `d2cdd9bb…876e` (whole sums in `ASSETS.md`). Every other file of the boardwalk keeps its bytes.
- `npx vitest run src/scenes/boardwalk tests/scenes`: 11 files, 58 passed.
- New test in `src/scenes/boardwalk/models.test.ts`: the stubs that end lower than his eyes end at unlike heights (20 ends, 1.143 to 1.587 m over the planks; no more than 0.3 of them within 0.01 m of one height; spread over more than half his body's width). Red on three broken copies inside the test: all at one height, every second at one height, the ends squeezed together.

STATED
- The new test holds "no row"; it does not hold "inside the band of the swing that takes it". The band and the map of strand to swing are working numbers of the bake (`curtain.cutByTake` in its `shapes.json`), measured from the performer's take; no test of the unit reads them.
- My call in take 61, kept in 62: the second swing's tip stays within 0.07 m (1.515 to 1.587 m), which would make a row, so its band is widened down to the hand (1.349 m).
- The two thick stubs of the look keep their own heights; strands beside the way keep theirs (1.1 to 1.6 m).

UNKNOWN
- Whether a watcher reads a middle strand as parting higher than the tool passes. By number it does: the tool's tip passes at 1.215 to 1.587 m, and the 19 middle strands end at 1.772 m or higher, 0.19 to 0.82 m over it.

PICTURES (copies in `out/work/near/mail/`, unmarked, film tier, the walker's own view of the plain take; left the frame of take 59, right take 62)
1. `boardwalk-curtain-swing-tick-3256-take62-film-before-and-trial.jpg`, the second swing.
   - Seen: the tool held up before the curtain, the middle strands still hanging whole, at the right a thick stem with a pale torn ring at the height of the tool's upper half.
   - Differs from the frame before: that torn ring at the right is new; the rest stands as before.
   - Mend next: nothing here without the lead's word.
2. `boardwalk-curtain-swing-tick-3302-take62-film-before-and-trial.jpg`, the third swing.
   - Seen: the way open over the planks, chips and lengths on them, the tool in the middle; at the upper right stubs with pale ends at unlike heights, one low at the frame's right edge.
   - Differs from the frame before: more stubs end inside the frame at the right, lower than before; no stub of a middle strand is in the frame, they end over its top edge as before.
   - Mend next: the lead's rule, if the middle reads as parted too high (n2441 point 2); nothing built toward it.
3. `boardwalk-curtain-cut-heights-tick-3380-take62-film-before-and-trial.jpg`, after the last swing, looking down at the planks.
   - Seen: the open way, the tool low at the right, chips and lengths on the planks, two thick stubs at the top.
   - Differs from the frame before: a leafy stub hangs into the upper right corner; the lengths on the planks lie a little otherwise.
   - Mend next: nothing.
4. `boardwalk-look-cut-heights-take62-film-target-and-trial.jpg`, the view `boardwalk.look` beside its target.
   - Seen: the two thick stubs at the top, lianas, the open middle, the broken end of the planks with posts, lengths and chips, the far heads in fog.
   - Differs from the target: the target's lying vines are olive and many, its water darker with green patches; ours has orange leaves on the water and fewer, browner lengths; the far heads are plain blocks. The cut heights change little in this view: one stub at the right edge.
   - Mend next: held with the lead (calls of 8:19 on colour and lengths).

OPEN, carried
- Point 4 of n2440 (the crossing's trunk: limbs, lianas, half the triangles) is next, on `agent/scenes-near-crossing`. look_builder (10:49 AM MT) takes the limbs' red as its own row and asks for medians of a limb's sunlit and shaded parts.
- Point 5 of n2440 waits: `origin/main` (ec6f0f44 at 10:37 AM MT) holds no `src/walk/steps.ts`.
- Slip 30 on read-first (10:31 AM MT): two commands before the memory file.
