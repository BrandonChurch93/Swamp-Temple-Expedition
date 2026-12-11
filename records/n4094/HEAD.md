# n4094: the row branch on the candidate: main 24469526b merged into agent/hands-messages-built

Written 4:36 AM MT, Dec 11, 2026, from the clock. Head `196ad8801` (pushed), the merge of main `24469526b` into
`fa646ee01`. It waits; nothing is landed. `fa646ee01` changes what a standing test proves
(`src/hands/draw.test.ts`, the case of line 77, only for that row): the lead's YES of 4:02 AM, after the candidate.

- One conflict, `parts/PARTS.json`: main's was taken whole, then the register was written again by
  `npm run parts` alone. `node tools/parts.mjs --check`, unedited: rc 0, "parts: 10 stand-in, 336 built, 0
  fallback, 2 ended" (main: 11 and 335). "hash passes hands.messages: 2 of its file(s) new, changed or gone".
- The head differs from main `24469526b` in four files and no other (MEASURED, `git diff --numstat`):
  `parts/PARTS.json` 30 in, 16 out; `src/hands/draw.test.ts` 7, 1; `src/hands/draw.ts` 2, 1;
  `src/hands/parts.json` 1, 1.
- `tests/core/page.test.mjs`: named, NOT RUN here; it runs on the merged tree at engine's.
- Clauses 23, 26 and 38, what an eye must judge: `records/n4091/EYE.md`. Not proved.

## The runs on the merged tree (MEASURED; one file at a time; logs `out/work/hands/n4094/`)

| Run | Files | Cases | rc | Start (MT) | Seconds |
|---|---|---|---|---|---|
| `src/hands/draw.test.ts` | 1 passed (1) | 4 passed (4) | 0 | 4:29:03 AM | 2 |
| `tests/tools`, whole | 47 passed (47) | 784 passed and 12 skipped (796) | 0 | 4:29:05 AM | 87 |
| `src/hands`, whole | 15 passed (15) | 88 passed (88) | 0 | 4:30:32 AM | 210 |
| `tests/hands/all-drawn.test.ts`, `tests/core/page-lines.test.ts`, `tests/scenes/checks-parts.test.ts` | 3 passed (3) | 23 passed (23) | 0 | 4:34:02 AM | 4 |
| `tests/hands/route-hands.test.ts` | 1 passed (1) | 13 passed (13) | 0 | 4:34:06 AM | 45 |
| `tests/scenes/hands-on*` | 4 passed (4) | 8 passed (8) | 0 | 4:34:51 AM | 52 |
| `npx tsc --noEmit` (no line of output) | - | - | 0 | 4:35:43 AM | 3 |
