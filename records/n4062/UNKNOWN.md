# n4062: the row's files, and the UNKNOWN clauses of hands.messages, each code or eye

Written Dec 11, 2026, from the clock (Mountain Time). Branch `agent/hands-messages-unknown`, on top of
`agent/hands-messages-proofs` `1361bf894`, which is not changed.

## 1. Does the row list the file clause 17 changed? No.

MEASURED, read by code from `src/hands/parts.json` and `parts/PARTS.json` at `1361bf894`: the row `hands.messages`
lists two files, `src/hands/draw.ts` and `src/hands/messages.ts`. `1361bf894` changed `src/hands/systems.ts` and
three test files. Neither listed file is changed there, and neither is changed on this branch. By the lead's
ruling of 2:36 AM the row stays a recorded stand-in. `src/hands/draw.test.ts` line 77 and the comment in
`src/hands/draw.ts` are untouched.

## 2. The UNKNOWN, each one

| Clause | Code or eye | What was done |
|---|---|---|
| 17, "or is let fall if it has none" | code, by a state built by hand | Case added, green at once: the play was there (`makeRoom`, `1361bf894`). |
| 21, the known places are `messages.unreachable` (the deep pool past its kerb) | code | Case added. The play was MISSING: built in `src/hands/systems.ts`. |
| 23, plain serif letters | eye | No case. For the end list. |
| 26, sharp at the film tier | eye (a film frame) | No case. For the end list. |
| 38, R8 Interface reads them | eye (a critic's look round) | No case. For the end list. |

### 17, let fall

The things with no place to ride are the stone disc and the idol. The disc is used up before the idol is taken,
so no walk has both in hand. The case builds that state by hand (the table's place of the disc set to `hand` at
the preset of the escape, after the idol is let go over no floor) and says so in its title. MEASURED: both hands
take the disc; at the tick the idol comes back the table's events are `disc lost`, then `idol came back`; the idol
is in the hand that held it and the other hand is empty. In the escape a thing let go is out of reach (clause 19),
so "let fall" reads `lost` there. STATED: over a floor outside the escape the same act reads `set down`; no case
holds that, since no state built by hand was made for it.

### 21, the deep pool of the flooded room past its kerb

Before the build, MEASURED by a probe (kept at `out/work/hands/msgrow/zz-probe-n4062.test.ts.txt`, not committed):

- `floorAt` of the walk's ground gives a floor at y -2.20, the ledge's height, under 386 of 1,681 points of the
  pool's main part and under 1,249 of 1,681 of its far part (world/layout.json, area 7, `pool.parts`).
- A machete let go by a hand at x -0.38, z -37.12, inside the far part, lay there: place `down`, y -2.19.

So the kit's first place out of reach was not held: the hands lose a thing only over no floor.

Built, the simplest thing that plays: `overDeepPool` in `src/hands/systems.ts` (15 lines in, 0 out). A thing let
go over a box of an area's `pool.parts` is reported `lose`, whatever floor lies under the hand. The boxes are taken
as the layout has them, so the kerb, which stands inside their edge, is out of reach with the pool.

The case (`src/hands/tools.test.ts`, "a thing let go over the deep pool"): 50 points, 25 in each part, none on an
edge; at each a walker at the preset of the flooded room lets the tool of his first hand go: `lost`, no place, not
drawn. Some of the points have a floor under them and some have none (both asserted). At one floored point: no
words while it is out, and back where it rides after `messages.returnSeconds`, to the tick. The broken copy: the
same hand opened over the ledge beside him, two body widths aside, outside every part: `down`.

What the case does not prove: that an arm reaches those points. The hand is given its place past the arm, as the
standing case of the no-floor let-go gives it.

### 23, plain serif letters: eye

The engine's font is `@fontsource/literata/files/literata-latin-500-normal.woff` (`src/core/words-font.ts` l.9).
MEASURED by code from that file's own tables: name "Literata Medium", weight 500, `sFamilyClass` 0.0, PANOSE ten
zeros. The file does not say what kind of letter it holds. Code can settle the font's name and weight, not that
its letters are plain or serif.

### 26 and 38: eye

26: the numbers are in a case of the engine's (`src/core/letters.test.ts:282`, body). A film frame of each
message needs a film render, which is stopped. 38: a critic's look round, which is stopped.

## 3. Found on the way, and not mine: the walker walks into the deep pool

MEASURED with the hands' test harness (`Walk.walkTo`, the walk's own step with the stick forward), preset of the
flooded room:

- Walked toward the middle of the pool's main part, he stops at x -0.32, z -33.34, y -2.20. The layout's
  `walk_keep_out` of that part ends at z -32.95: he stands 0.39 m inside it.
- Walked along the right ledge and then toward the middle of the far part, he stands at x 0.04, z -36.75,
  y -2.20: the middle of that keep-out (x -0.8 to 0.8), at the ledge's height where the layout has the pool's
  floor at y -3.20.

The layout's note says the walker "looks into it and does not walk into it". The ground is the walk's
(`src/walk/state.ts`). I changed nothing there. UNKNOWN: whether a test of the walk holds the keep-out.

## 4. The branch and its runs

`agent/hands-messages-unknown` at `bb3f422e4`, one commit on top of `1361bf894`. Additions only:

| File | Lines in | Lines out | Cases | Seconds, the file whole |
|---|---|---|---|---|
| `src/hands/systems.ts` | 15 | 0 | | |
| `src/hands/tools.test.ts` | 80 | 0 | 16 to 18 | 2.3 (quick list) |

MEASURED, node cases only, one file at a time (`--no-file-parallelism`), Dec 11, 2026, 2:43 AM to 2:50 AM MT:

- `src/hands` whole: 15 files, 88 cases, rc 0, 211 s.
- `tests/hands/route-hands.test.ts`: 13 of 13, rc 0, 44.7 s.
- `tests/scenes/hands-on*`: 4 files, 8 cases, rc 0, 53 s.
- `node tools/parts.mjs --check`, unedited: rc 0; 26 stand-in, 320 built, 2 ended.
- `tsc --noEmit` names neither changed file.

NOT RUN: `tests/core/page.test.mjs` and every browser file of the hands (the page loads `src/hands/systems.ts`;
this machine has 155 MB of disk free and runs no page file, by the deputy's word n4059). `tests/tools` whole was
asked only for a branch that turns the row; there is none.
