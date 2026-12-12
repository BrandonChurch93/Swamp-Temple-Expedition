# n4312: the fingers of a shut hand parted (ASK 51), the hand-in

Hands builder, Dec 11, 2026, Mountain Time from the clock. The lead's word of 10:17 PM MT, word for word: "Yes if the reworded case holds every bound the old one held, both wordings in the record, the new case shown red once, then a green trial."

NAMED FIRST, as a change in what a test proves:
- the reworded case of `src/hands/rig.test.ts` (ruled);
- ONE MORE LINE of the same file, in the case beside it ("are shut as far as the grip of the held thing asks, ..."): the hand the page draws is compared with `bonesOf` given the config's number, where it was compared with `bonesOf` without it. Its bound is the same (the model's bones are the rig's bones at the hand's curl); its comment says so. Not in the ask as I sent it: it waits on the branch for the word.
- the new key `hands.build.fingerPartDeg` of `config/showcase.json` (ruled).

## The branch

- `agent/hands-fingers`, head `a687f682b2822b026bc2525bbb091b71679ccfe9`, tree `746d976afb2c404c87026d2bc27cbf6f41be7f0d`, on main `03d3dd398` (merged by hand, never rebased).
- Commits: `334d3e54b` the key, its reading and the reworded case, with the rig as main has it (red by design); `1326b18fb` the rig; `01a9ad687` the merge of main 03d3dd398; `a687f682b` the register by `npm run parts`.
- Against main 03d3dd398: 5 files, 80 lines in, 10 out: `config/showcase.json` (2 in: the key and its note), `src/hands/numbers.ts` (3 in, 1 out), `src/hands/rig.ts` (24 in, 4 out), `src/hands/rig.test.ts` (49 in, 3 out), `parts/PARTS.json` (2 in, 2 out: the two sums of `src/hands/rig.ts`, written by the tool).
- After the merge: `npm run parts` rc 0 (`parts-tail.txt`); `npm run parts -- --check` rc 0, "The register on disk reads as the lists give it." (`parts-check-tail.txt`).

## What it does

`bonesOf(side, curl01, hooked, partDeg)` in `src/hands/rig.ts`: the first bones of the fore, ring and little fingers (`index_1`, `ring_1`, `little_1`) are turned sideways after their bend, about the bone's own third axis, away from the middle finger, by `partDeg` times the share the hand is shut; the little finger's twice. The side is read from the file: the sign of the bone's fan against the middle finger's in the open hand. An open hand is as its file has it. A bone the hook of the light's hand holds (its forefinger) is not parted. `bonesAt` passes `hands.build.fingerPartDeg` (5), read by `buildOf` (`src/hands/numbers.ts`), which now refuses a config without it.

## Both wordings of the case, word for word

OLD: `turn every bone from its open turn to its shut one by the share a hand is shut, by the shortest way, each a whole turn`

NEW: `turn every bone from its open turn to its shut one by the share a hand is shut, by the shortest way, each a whole turn, the first bones of the fore, ring and little fingers parted sideways from the middle one by hands.build.fingerPartDeg at the shut end`

## The bounds, old against new, one a line (each for both sides)

| # | the old case held | the new case |
|--|--|--|
| 1 | every bone at open, half and shut is a whole turn (9 places) | held, the same line |
| 2 | open: every bone is the open turn of `skin.json` (6 places) | held, the same line |
| 3 | shut: every bone is the closed turn of `skin.json` (6 places) | held, the same line, of `bonesOf(side, 1)`, which parts nothing; see the note under the table |
| 4 | half shut lies as far from open as from shut (6 places) | held, the same line |
| 5 | half shut is nearer to each end than the ends are to each other | held, the same line |
| 6 | at least 15 bones bend between open and shut | held, the same line |
| 7 | beyond the ends nothing bends farther: 2 gives shut, -1 gives open | held, the same lines |
| 8 | `between` a turn and its negative, at a half, is that turn (12 places) | held, the same lines |
| 9 | | NEW: the config's number is greater than 0 |
| 10 | | NEW: with the number 0 the shut hand is the file's, exactly |
| 11 | | NEW: with the config's number an open hand is the file's, every bone, exactly |
| 12 | | NEW: parted, every bone at open, half and shut is a whole turn (9 places) |
| 13 | | NEW: no bone but `index_1`, `ring_1`, `little_1` is turned otherwise, at half and at shut, exactly |
| 14 | | NEW: each of the three is turned from the file's bone by the config's degrees, the little finger's twice, by the share shut (6 places), at half and at shut |
| 15 | | NEW: it leans to its own side of the middle finger, read from where the hand's file has the bone |
| 16 | | NEW: sideways: its length leans across the hand by more than 0.9 of the sine of that turn |
| 17 | | NEW: three bones are parted, no more |
| 18 | | NEW: beyond the ends nothing is parted farther: 2 gives shut parted, -1 gives open |
| 19 | | NEW: the hand that carries the ring: the bones its hook holds are not parted, the others as in the fist |

Note on bound 3, said plainly: the line is the same and is green, but it is a bound on the hand as its file has it. The hand the page DRAWS is now the file's hand in every bone but three; of those three bounds 14 to 16 hold it to the config's number. That is the change the ask named.

## The one more line (the case beside)

OLD: `const { [forearm]: _rest, [upperArm]: _hangs, ...byCurl } = bonesOf(sideOfHand(hand), curlOf(w.world, w.hands, hand), hooksRing(w.world, w.hands, hand)) as Record<string, unknown>;`

NEW: `const { [forearm]: _rest, [upperArm]: _hangs, ...byCurl } = bonesOf(sideOfHand(hand), curlOf(w.world, w.hands, hand), hooksRing(w.world, w.hands, hand), buildOf(w.world).fingerPartDeg) as Record<string, unknown>;`

Its comment, OLD: "Every bone but the arm's two is set by how far the hand is shut alone; ..." NEW: "Every bone but the arm's two is set by how far the hand is shut and by how far its fingers are parted (hands.build.fingerPartDeg) alone; ...". Why: without it this case is red with the rig, since it holds the drawn hand to `bonesOf`.

## Red once, then green

- RED, MEASURED: head `334d3e54b56ebfbb76b59253079cf4cf466892e5` (the key and the new case, `src/hands/rig.ts` as main has it: the same file at 8cc32a9a7 and at 03d3dd398, no line of `src/hands` moved between them), clean tree, `npm test -- src/hands/rig.test.ts`: rc 1, 1 failed (the reworded case), 11 passed, 12 s. "AssertionError: right index_1 at 0.5: parted by the config's degrees: expected 0.0000017075472925031877 to be close to 2.5". Raw: `red.raw`, `red.txt`.
- GREEN, MEASURED: head `a687f682b`, clean tree, 34 files in one call (`files.txt`: the hands' 16 of `tests/QUICK-SET.txt`, every `src/hands/*.test.ts`, the quick files of other folders that read the hands' bones or `hands.build`, `tests/world/look.test.ts`): rc 0, 34 files passed, 263 cases passed, 113 s (`quick.txt`, `quick-tail.txt`). The same list on `1326b18fb` before the merge: 34 passed, 263 passed.
- NOT RUN by me: the slow set. Files outside both lists that read the hands' bones are named in my STATE; the trial is the deputy's.

## The pair

One pair of the film still of `hands.test`, before and after, beside T-A and T-B, unmarked (nothing drawn on any picture, the pictures laid edge to edge), at phone size: each picture 1,170 points across (0.43 of the still's 2,720; "phone size" is my reading, STATED).

- THE PAIR: `/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/n4312/hands.test.pair-phone.png`, 2,340 x 1,316, sha256 `918f74ea1b4325de0580e94bfe7631fe596bdd13e4210fbd2baadff3a4664b50`. Top: T-A, T-B. Bottom: before, after.
- The same two stills at full size, side by side: `.../n4312/hands.test.pair-full.png`, 5,440 x 1,530, sha256 `46018d74732165b3d6e251bccef6b52469780bbeaa83a4befa798da924c41000`.
- Before: main `03d3dd398`, `.../n4312/hands.test.before.png`, sha256 `ee702ee1589ac9c9b7eb5c6f5af1c39f9be808bf8cc705f3570b9fddf6500a99`; still rc 0, 989 s, 10:50:31 PM MT; least free 1,059 MB. MEASURED: the same bytes as the still of n4272 from the look's branch (`.../n4272/hands.test.after2.png`): the look's numbers landed as drawn.
- After: `agent/hands-fingers` `a687f682b`, `.../n4312/hands.test.after.png`, sha256 `28192183110bf3254fcd541d01954ee02b5d4c680aacc0dc7477538cccf735b3`; still rc 0, 1,055 s, 11:09:23 PM MT; least free 847 MB.
- MEASURED, the two stills against each other, point by point: 3,865 of 4,161,600 points differ by more than 8 of 255 (1,554 by more than 24); 3,425 of them lie on the right fist (the cut (1385,639)-(2285,1530)), 440 on the left hand and arm. The change is small: the config's 5 degrees is the parting of a hand shut whole, a hand shut less parts by its share, and a bone a hook holds does not part.
- By a look of mine at the pair (no score; the deputy looks and scores): at phone size the two stills read alike; in a cut of the fist at full size (`.../n4312/hands.test.fist-full.png`, 1,400 x 691, before left, after right, sha256 `cc481fd8fb8ec8ce4ff7fe28cf4f4811da2215fad98021946cd1f454831a2e67`) the tops of the knuckles stand a little further apart after; it is faint.
