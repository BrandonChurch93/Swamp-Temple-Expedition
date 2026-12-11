# The five NOT MET clauses of the pick-up messages, and the disc lifted by a visitor's hands (n4049)

Written 2:31 AM MT, Dec 11, 2026, from the clock. Branch `agent/hands-messages-proofs` at `1361bf894`, off `origin/main` `3be963e78`. The row `hands.messages` is not turned on it. `src/hands/draw.test.ts` and the comment in `src/hands/draw.ts` are not touched.

## Named first

One piece of play was added: `src/hands/systems.ts`, `makeRoom`, 24 lines in, 0 out. It bends no kit sentence and changes no standing case; it makes clause 17 play both ways round. The page loads that file: `tests/core/page.test.mjs` is named (the deputy's note n3955) and was NOT RUN here (1,181 s on the slow list; this machine has 156 MB of disk free; not tried).

## Each clause: was the play there

| Clause | The play before tonight | What was added |
|---|---|---|
| 13, the disc back on the ground in front of him, within reach | There (the table, and `src/hands/slot.ts` l.117 to l.124). MEASURED: the case is green with no code changed. | The case. |
| 16, the other hand if the first is full | There (`src/hands/slot.ts` l.68 to l.75). MEASURED the same way. | The case. |
| 17, both full: what the first hand holds goes to its own `returnsTo`, and the thing takes that hand | There one way round, missing the other. MEASURED: with the machete in the hand that held the idol the case was green; with the lantern in that hand it was red: the table put the machete away out of the other hand, and the idol came into the other hand (`expected [ 'other' ] to deeply equal [ 'main' ]`). The table makes room by its own order of things and knows no hand (`src/walk/step.ts` l.179 to l.190, untouched). | `makeRoom` in `src/hands/systems.ts`: at the tick whose time brings the thing back, with both hands full, the hands first report that the hand that held it lets go of what it holds (put away where that rides, or set down). Then the case, both ways round: green. |
| 19, in the escape a thing is out of reach whatever the depth | There (`src/walk/step.ts` l.238). MEASURED the same way. | The case. |
| 28, English only | There (the config's lines). | The case. |

Left, and named: "or is let fall if it has none" (clause 17). `makeRoom` reports a setting down for such a thing, but no arrangement of the world reaches it: the things with no riding place are the disc and the idol, and the disc is used up before the idol is taken (STATED, by reading the table's rows at the preset of the escape). No case holds it. UNKNOWN.

The four UNKNOWN of the file of (a) stay UNKNOWN: 21 (the deep pool past the kerb among the known places), 23 (plain serif), 26 (sharp at the film tier), 38 (R8 Interface).

## Every test file touched

| File | Lines in | Lines out | Cases before, after | Seconds, whole file, MEASURED | List |
|---|---|---|---|---|---|
| `src/hands/tools.test.ts` | 168 | 0 | 12, 16 | 2.5 | quick |
| `src/hands/messages.test.ts` | 17 | 0 | 23, 24 | 19.3 (the slow list has 20 s) | slow |
| `tests/hands/route-hands.test.ts` | 83 | 0 | 12, 13 | 45.4 (the slow list has 46 s, and says 12 cases) | slow |

Not a test file: `src/hands/systems.ts`, 24 in, 0 out.

## The cases added, by title

`src/hands/tools.test.ts`, a new block at the foot, "a thing that comes back by itself (kit/03-METHOD.md, Words in the world)":

1. "is back on the ground in front of the walker, within reach, where its returnsTo says so: the stone disc let go over no floor has no place and no words, lies before his feet after messages.returnSeconds, and both hands take it there" (clause 13).
2. "comes back into the other hand where the hand that held it is full by then, and stays there with no grip asked" (clause 16; its broken copy: the first hand empty, it comes into that hand).
3. "comes back into the hand that held it where both hands are full by then: what that hand holds goes to its own returnsTo, and the other hand keeps what it holds" (clause 17, both ways round; red on the tree without `makeRoom`).
4. "is out of reach in the escape wherever it is let go, a floor under it or none and whatever the water's depth: it has no place and no words, and is back in the hand after messages.returnSeconds" (clause 19; its broken copy: the same hand opened over the floor at the dock lets the thing lie there). It lets the idol go over the floor at the preset of the escape, where no water stands yet; no case lets it go under water that has risen.

`src/hands/messages.test.ts`, a new block at the foot, "the language of the words":

5. "is English only, as far as code can tell: messages.language says so, and every line the config has and every line the hands make is of the twenty-six letters, spaces and plain marks" (clause 28; broken copies: a letter with a mark over it, another alphabet, a line of no letters). Code cannot tell English from another language written in the same letters; the title says so.

`tests/hands/route-hands.test.ts`, a new block at the foot, "the hands given as controllers give them, at the stone disc in the crossing's shallows":

6. "lifts the disc out of the shallows: the tools put away, he wades to it and bends, one hand closed on it takes nothing, both closed on it within the arm take it, and the table has it in his hands as the take has it there". MEASURED, from the case's own line: it starts at the take's first tick in `crossing.shallows` (7434); the machete and the lantern are put away; a shoulder stood 3.005 m from the disc and the stick walked him 448 ticks; his eyes came from 1.655 m down to 1.265 m over the floor in 39 ticks; the farthest a hand stood from its shoulder was 0.530 m of the arm's 0.579 m; 676 ticks in all. Whether the hands reach it with no bend was not measured: UNKNOWN.

## What was run, MEASURED

| Run | Result |
|---|---|
| `npx vitest run src/hands` (every node file of the folder) | rc 0, 97 s; 15 files, 86 cases, and my scratch file beside them (2 more cases; it is moved out of the tree and is not committed) |
| `tests/hands/route-hands.test.ts`, whole | rc 0, 13 of 13, 45.4 s (2:29 AM) |
| `tests/scenes/hands-on.test.ts`, `hands-on-back`, `hands-on-desk`, `hands-on-strays` | rc 0, 4 files, 8 cases, 34 s |
| `node tools/parts.mjs --check`, unedited | rc 0: 26 stand-in, 320 built, 2 ended |
| `tsc --noEmit` | names none of the four files |

NOT RUN: `tests/core/page.test.mjs`, and the browser files of the hands that load `src/hands/systems.ts` (`tests/hands/page`, `desk-run`, `reading`, `reading-places`, `emulator`, `dropped-emulator`, `lost-emulator`, `arrive-emulator`, `disc-emulator`, `route-emulator`). `makeRoom` acts only where both hands are full while a thing that returns to a hand is out of reach; whether any of those files comes there was not measured.
