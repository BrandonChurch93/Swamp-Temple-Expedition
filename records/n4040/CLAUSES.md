# The row hands.messages read against its section, clause by clause (n4040, part a)

Written 2:15 AM MT, Dec 11, 2026, from the clock. Nothing was built and nothing was run for this file.

- The section: `kit/03-METHOD.md`, "Words in the world" (l.299 to l.314). The clauses are its sentences in its order; the numbers 1 to 39 are this file's own.
- The cases: read from `origin/main` at `3be963e78`, by `git grep` of every case title under `src/` and `tests/` (3,390 titles), and by reading the body lines named below. MEASURED by reading. No case was run tonight for this file; whether each is green tonight is as the gate has it, not measured here.
- MET (title): a case on main says the clause in its title. MET (body): a case on main holds it in lines of its body, and no title says it. NOT MET: no case found. UNKNOWN: said why.
- The disc's taking, the second question of n4040, is at the foot.

## The count

| | clauses |
|---|---|
| MET | 30 (27 by a title, 3 in a body only: 14, 15, 29) |
| NOT MET | 5 (13, 16, 17, 19, 28) |
| UNKNOWN | 4 (21, 23, 26, 38) |
| all | 39 |

## The clauses

| # | The clause (the section's words, shortened) | Verdict | The proving file, line and case on main |
|---|---|---|---|
| 1 | a message floats in the world near its thing | MET (title) | `src/hands/messages.test.ts:88` "say what the config says, show from the start at their thing, and go when a hand takes it"; `:304` "... stay beside their thing and follow no walker who passes it"; `tests/core/page.test.mjs:1155` "the words of the list are drawn as letters in the world: turned to the walker, and gone when their line leaves the list" |
| 2 | turned to the walker | MET (title) | `src/core/letters.test.ts:190` "turns a line to the eyes about its own place, upright, and never with the head"; `tests/core/page.test.mjs:1155` |
| 3 | sized to read at `messages.readDistanceM` | MET (title) | `src/hands/messages.test.ts:391` "are handed in at the engine's letter height, in letters its font holds"; `tests/hands/reading.test.mjs:117` "... the start messages at messages.readDistanceM ... as high as the engine's key gives, and at 4.5 to 1 or more against the shadow round them" |
| 4 | never fixed to the screen | MET (title) | `tests/core/page.test.mjs:1301` "... stands where the world puts it, warm white on its shadow, and turns out of the view with the world" (its l.1344 reads `fixedToScreen: false`); `src/hands/messages.test.ts:487` "... stand still in the world ..."; `tests/hands/reading.test.mjs` l.143 |
| 5 | at the start, one beside each thing he must carry, the words of `messages.items` | MET (title) | `src/hands/messages.test.ts:88`; `tests/hands/emulator.test.mjs:86` "stand in the picture of a session, each start message in rows of its own ..." |
| 6 | at the shut way forward if he comes without one: `leftBehind` if never picked up, `dropped` if let go | MET (title) | `src/hands/messages.test.ts:664` "are placed when he comes within messages.readDistanceM of the solid that shuts it ..."; `:744` "name each thing the walker lacks: left behind for one never taken, the dropped words at once for one let go, none for one out of reach or with the walker"; `tests/hands/arrive-emulator.test.mjs:108` |
| 7 | a thing in a hand or where it rides is with the walker | MET (title) | `src/hands/tools.test.ts:413` "keeps the way forward shut until every tool is with the walker, in a hand or where it rides"; `src/hands/messages.test.ts:744` |
| 8 | above a dropped thing after `messages.dropSeconds` | MET (title) | `src/hands/messages.test.ts:406` "show above it once it has lain for messages.dropSeconds, stay while it lies, and go when a hand picks it up"; `tests/hands/dropped-emulator.test.mjs:117` |
| 9 | or once at reading distance if he is further off than `messages.dropFarM` | MET (title) | `src/hands/messages.test.ts:487` "show once more at reading distance for a walker who went past messages.dropFarM, stand still in the world, go, and do not come again"; `tests/hands/dropped-emulator.test.mjs:117` |
| 10 | a set-down disc's dropped words wait while he cuts within reach; the count starts when the cutting ends | MET (title) | `tests/hands/desk-run.test.mjs:282` "the stone disc set down within reach gets no words while he cuts beside it, and its words messages.dropSeconds after the cut ..."; `tests/hands/disc-emulator.test.mjs:131` |
| 11 | a thing that cannot be reached comes back at its `returnsTo` after `messages.returnSeconds`, with no message, and gets no dropped words while out of reach | MET (title) | `src/walk/walk.test.ts:243` "a tool that cannot be reached comes back (messages.returnSeconds)"; `src/hands/tools.test.ts:229`; `tests/hands/desk-run.test.mjs:172`; `tests/hands/lost-emulator.test.mjs:113`; `src/hands/messages.test.ts:744` |
| 12 | the machete in its sheath, the lantern on its belt hook | MET (title) | `src/hands/tools.test.ts:229` "... and is back where it rides after messages.returnSeconds" (the first carried tool); every tool at the table: `src/walk/walk.test.ts:243`, body, the place read from the words of each `returnsTo` |
| 13 | the stone disc on the ground in front of the walker, within reach | NOT MET | The table's place only (`src/walk/walk.test.ts:243`, body). No case puts the disc out of reach and reads where it lies when it is back. The code is `src/hands/slot.ts` l.117 to l.124. |
| 14 | the idol in the walker's hand | MET (body) | `src/hands/tools.test.ts:276`, l.290 to l.301 |
| 15 | a thing that comes back to a hand takes the hand that held it | MET (body) | `src/hands/tools.test.ts:276`, l.301 (`handsWith(...)` is the hand that held it) |
| 16 | or the other if that one is full | NOT MET | No case found by title, nor by the words "full", "other hand", "let fall", "own returnsTo" in the tests of `src/hands`, `src/walk`, `tests/hands`, `tests/scenes`. The code is `src/hands/slot.ts` l.68 to l.75. |
| 17 | if both are full, what the first hand holds goes to its own `returnsTo`, or is let fall, and the thing takes that hand | NOT MET | No case found, as 16. The code is `src/walk/step.ts` l.183. |
| 18 | it stays in the hand, no grip asked, until that hand next closes and opens | MET (title) | `src/hands/tools.test.ts:276` "stays in a hand it came into with no grip asked, until that hand next closes and opens" |
| 19 | in the escape a thing gone under the rising water is out of reach whatever the depth | NOT MET | The states carry it (`src/walk/areas/09-escape.ts` l.7, l.27; `src/walk/step.ts` l.238). No case lets a thing go over a floor of the escape and reads it out of reach: `tools.test.ts:276` lets it go over no floor. |
| 20 | words already showing for a thing that cannot be reached go at once | MET (title) | `src/hands/messages.test.ts:744` "... none for one out of reach ..."; `:1200` "go at once where their thing came back to its place ..."; `tests/hands/desk-run.test.mjs:172` "... gets no words ..." |
| 21 | the known places are in `messages.unreachable` | UNKNOWN | Of its four places: over no floor beside the path (`tools.test.ts:229`), behind a shut door (`src/walk/walk.test.ts:289` "... takes a thing no row leads back to as out of reach"), the escape (clause 19). The deep pool past the kerb: no case found by the words "kerb" or "deep pool"; whether the no-floor case covers it was not measured. |
| 22 | the look: letters in warm white with a soft dark shadow | MET (title) | `src/core/letters.test.ts:69` "fills a line into two channels: the letters whole, and their shadow lower and soft"; `tests/core/page.test.mjs:1301` "... warm white on its shadow ..."; `src/core/letters.test.ts:282`, l.364 |
| 23 | plain serif letters | UNKNOWN | The font is the config's; no case says what kind it is. STATED (PROGRESS l.576): Literata 500. The engine's. |
| 24 | and nothing else: no panel, box, tag, card, underline, arrow, glow or icon | MET (title) | `src/hands/draw.test.ts:130` "hands in one line of words for each message that shows, with its text and its place, and none for one that does not show"; `src/core/letters.test.ts:69` (two channels); `:575` "N6: never a card: beyond the reach from any stroke the widened shadow is nothing, in every message" |
| 25 | a line never lies across another thing he must take: it moves to the free side of its own thing | MET (title) | `src/hands/messages.test.ts:275` "lie across no thing the walker must take: not their own, not another"; `:247`; `:541`; `src/hands/far-words.test.ts:99` |
| 26 | sharp at the film tier | UNKNOWN | By numbers, in a body: `src/core/letters.test.ts:282`, l.351 to l.357. By a film frame of each message: never made (`src/hands/REPORT.md` l.936), and a film render is stopped. |
| 27 | readable at the rough tier | MET (title) | `tests/hands/reading.test.mjs:117` (the page at `tier: 'rough'`, l.129; 4.5 to 1 or more); `tests/hands/reading-places.test.mjs:108` |
| 28 | English only | NOT MET | `messages.language` is read by no case. `src/core/letters.test.ts:222` "holds every letter of every message of the config" proves the font, not the language. |
| 29 | a message makes no sound | MET (body) | `src/walk/cues.test.ts:413` "the cues the list has as not bought stand on the list of cues with no event, each with that reason, and no other does", with l.80 and l.81 of the same file (a row that names such a cue is a fault); the two cues are put there by `src/walk/everywhere.ts` l.125. No title names the message. The walk's. |
| 30 | the scripted run at a desktop: pick up, drop near, drop far, drop out of reach, arrive without a tool, set the disc down and cut beside it | MET (title) | pick up `tests/hands/page.test.mjs:216`; drop near `tests/hands/reading.test.mjs:117`; out of reach `tests/hands/desk-run.test.mjs:172`; the disc `:282`. Drop far and arrive without a tool: in the body of `reading.test.mjs:117` (its header l.14), not in its title. |
| 31 | the same in the emulator with the Quest 3 profile | MET (title) | `tests/hands/page.test.mjs:389`; `dropped-emulator.test.mjs:117` (near and far; `IWER.metaQuest3`, l.145); `lost-emulator.test.mjs:113`; `arrive-emulator.test.mjs:108`; `disc-emulator.test.mjs:131` |
| 32 | every message appears where and when `messages` says | MET (title) | the cases of 5, 6, 8, 9, 10, 11 |
| 33 | faces the walker | MET (title) | the cases of 2 |
| 34 | stays inside the view | MET (title) | `src/hands/messages.test.ts:122` "... each stays whole in the view of a walker who looks along the path while he walks in"; `:837`; `tests/hands/reading.test.mjs:117` "stand whole in the frame ..." |
| 35 | never hides the thing it names | MET (title) | `src/hands/messages.test.ts:122` "... neither hides its thing ..."; `src/hands/far-words.test.ts:99` |
| 36 | the reading test sets the letter size: each line read at `messages.readDistanceM` against the brightest and the darkest place a message shows | MET (title) | `tests/hands/reading.test.mjs:117`; `tests/hands/reading-places.test.mjs:108` "... at the start of every unit where a hand holds a thing" (the darkest and the brightest ground written, l.299, l.300) |
| 37 | the `messages` diagnostic view shows where each floats | MET (title) | `tests/core/standins.test.ts:348` "... and where each message floats in `messages`"; `tests/core/page.test.mjs:1753` |
| 38 | R8 Interface reads them | UNKNOWN | A critic's look round: stopped. No record was looked for. |
| 39 | named fallback: the same letters with a stronger shadow, never a card | MET (title) | `src/core/letters.test.ts:95` "fills the stronger shadow as a third picture ..."; `:282` "are the keys of engine, and the stronger shadow of the fallback is one key"; `:575` N6 |

Not clauses of this row: "Other words (the journal, the murals)" belong to their places; "Whether it is comfortable and readable on a real Quest is UNKNOWN" is the kit's own word.

## What (b) would build: the smallest case for each NOT MET clause

All five are node cases, added to files that are the hands'; no line of a standing case changes.

| Clause | File | The case |
|---|---|---|
| 13 | `src/hands/tools.test.ts` | the disc, let go where no floor lies, is back after `messages.returnSeconds` on the ground before his feet, no further than `hands.build.reachM`, and both hands take it there |
| 16, 17 | `src/hands/tools.test.ts` | the idol out of reach: the hand that held it full by then, it comes into the other; both full, what the first holds is where its `returnsTo` says and the idol is in that hand |
| 19 | `src/hands/tools.test.ts` | the idol let go over a floor of the escape is out of reach at once, has no words, and is back in the hand after `messages.returnSeconds` |
| 28 | `src/hands/messages.test.ts` | every text of `messages` is of English letters and marks, and `messages.language` says so |

UNKNOWN before they run: whether the code of 16 and 17 does what the kit says. If a case shows it does not and the mend lies in `src/walk/step.ts`, that is the walk's, and I stop and say so.

## Two things (c) meets, for the lead's ruling before any build

1. A standing case forbids the row's turn. `src/hands/draw.test.ts:77`, l.116 to l.119: every row that is not drawn as a built file must read `state: 'stand-in'` with a `madeOf.by` of `tools.parts.madeBy['stand-in']`. The messages' row is such a row. With the row built by code that case is red, and to mend it is a change of standing lines that changes what the case proves: it cannot be done by additions only. Its title also says "every other part a stand-in of the unit of the hands".
2. The flag in code is words only. `src/hands/draw.ts` l.4 and l.5 (a comment: "built by script, or staging in code"); the words the drawer hands in carry no `standIn` (l.125, `is: 'words'`). In data it is the row of `src/hands/parts.json` (`state`, `madeOf.by`). MEASURED at 1:41 AM (records/n4025): with the row turned and no file changed the parts check says `hash  relabel`. So on the merged tree the hash term passes only by what changes in the row's two files, `src/hands/draw.ts` and `src/hands/messages.ts`: by (b) nothing (its cases are tests), by (c) that comment alone. Whether a changed comment is "the hash changed since it was one" (`kit/05-ARCHITECTURE.md` l.142) is the lead's to say.

The record's shape (d), read from the two rows built by code in `parts/PARTS.json` (`heart.water-at-the-foot-of-the-steps`, `heart.puddle-in-front-of-the-altar`): `madeOf: { by: "code", script: null, planned: { file: "kit/03-METHOD.md", heading: <the section>, words: [<the section's words>] }, assets: [] }`. Both name `src/core/draw.ts` among their files beside the folder's own; whether the messages' row should name the engine's letters file too is not mine to choose.

## The disc's taking (the second question; by reading, nothing run)

- No disc lies in the side room. The side room holds the journal (`sideroom.cell` to `sideroom.read`). The stone disc lies in the crossing's shallows by the steps (`world/layout.json`, "Stone disc in the shallows by the steps"); its row is `crossing.shallows:take:disc`.
- It is taken by the hands' system, `src/hands/systems.ts` (l.36: a thing for both hands wants both closed on it, and both empty), through the walk's step (`src/walk/step.ts` l.295).
- A visitor: puts the machete in the sheath and the lantern on the belt hook, wades to the disc, bends, and closes both grips within `hands.build.reachM` of it.
- Cases on main, node: `tests/scenes/hands-on-back.test.ts:16` "lets a walker who left the disc in the shallows walk back for it from the socket, take it there and fit it"; `src/hands/tools.test.ts:252` "is carried in both hands where the config gives it to both: one hand closed on it takes nothing". No case with the hands given as two controllers lifts it out of the shallows: `tests/hands/route-emulator.test.mjs:224` grips it again while the take already carries it, and the cases of `tests/hands/route-hands.test.ts` start past its use.
- The smallest missing case: one node case added to `tests/hands/route-hands.test.ts`: from the take's state a little before the disc's tick, tools riding, his head lowered as a visitor bends, both hands within the arm and closed on the disc, and the table has the disc in hand as the take does. UNKNOWN: whether the hands reach it without a bend.
