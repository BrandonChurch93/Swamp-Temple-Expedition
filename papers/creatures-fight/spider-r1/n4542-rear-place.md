# The rear standing place alone, on main's head with main's legs (note n4542, point 2)

Written 8:35 AM MT, Dec 12 by the creatures builder. First line of the hand-in: this head changes what one check proves, `plantAgainFaults` of
`tests/creatures/checks.ts` (the lead's word on ASK 71): it waits on its branch for the lead's word.

- Branch `agent/creatures-spider-rear-place`, head `aa13461db09a540450996f7c86b240c11c5fc6a2`: the head 0e6ba948b of ASK 71 with main
  `1b9ffa497ae222e081f311b3d978131ecf45120b` merged into it (a merge, never a rebase). The legs are main's: no file of the legs' take is in it.
- Against main, 8 files: `config/showcase.json` (2 lines), `src/creatures/config-paths.ts` (1), `src/creatures/spider/rig.ts`,
  `src/creatures/spider/system.ts` (one line and its comment), `tests/creatures/checks.ts`, `tests/creatures/spider-rear-feet.test.ts` (new,
  3 cases), `tests/QUICK-SET.txt` (1 line: the new file), `parts/PARTS.json` (the sums the command wrote).
- New config number: `creatures.spider.build.rearStandRadiusM` (two numbers: the third pair, then the fourth), with its note.
- What the check proves now: a foot that lifts in a hold is set down at its place under the body; while the spider rears that place is the
  reared place, the rig's own number, and in every other hold the stand's. Before, the stand's place in every hold. The broken copy (the
  reared foot set down off its place) was handed in with note n4483 and turns cases 2 and 3 red.

## What was run on this head (clean tree), with rc, counts and seconds

| what | rc | count | seconds |
|---|---|---|---|
| `npm run build` | 0 | | 9 |
| `npx tsc --noEmit` | 0 | | 3 |
| `node tools/parts.mjs --check` | 0 | 2 stand-in, 344 built, 0 fallback, 2 ended | 2 |
| `tests/creatures/spider-rear-feet.test.ts` | 0 | 3 of 3 | 4 |
| slow: `tests/creatures/spider.test.ts`, `spider-late.test.ts`, `spider-mercy-person.test.ts` | 0 | 3 files, 36 of 36 | 178 |
| `src/walk/person-coarse.test.ts` alone | 0 | 5 of 5 | 298 |
| the quick list whole (`tests/QUICK-SET.txt`) | 0 | 333 files; 3,278 passed, 1 expected fail, 2 skipped (the skipped: `tests/tools/audiomap.test.mjs`) | 338 |

- The performer's whole take: NOT moved. `src/walk/person-coarse.test.ts` holds its pin and passes it on this head: ticks 41158, inputs
  `b8a368bc4328c5fa91ca1eb94732bf3aa644f7f171390689cdde8a17a6529a42`, calls `f60dd14efed2ae956ef66439e82135b13cd6b75184270f5f9c44e395bd82051f`,
  stood `13e9fa01ad4788db60fca01fce39446834854593a62778272126e78599e1110f`.
- `tests/core/page.test.mjs` cannot run on this machine; this head changes nothing of what the page loads but the spider's code.
- No still was drawn for this hand-in. UNKNOWN from this turn: where the expected fail of the quick list stands (not in a file of this head's change: its three cases and the 36 slow ones pass).
- The raw logs: the folder `n4542-rear-place/` beside this file.
