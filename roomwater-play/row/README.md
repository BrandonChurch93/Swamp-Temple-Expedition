# The torrents' row: turned by the command, STOPPED (the deputy's note n4159), written 09:32 AM MT, Dec 11, 2026

All MEASURED unless marked. No page opened, no picture, no render. Nothing mended, no test touched.

Branch `agent/roomwater-torrents-row`, LOCAL ONLY (not pushed, not handed in), one commit
`2775825b638d52d291c59c71fda30b1dc277b93f` (tree `06094a48bf1a0c85df1ded6a2f64b25fed45bb5b`) on main
`c7636729f50b7cee7ba66a73c1c8f55e42f00fb2`. Two files: `src/scenes/escape/parts.json` (10 in, 3 out, by hand:
my folder's list) and `parts/PARTS.json` (24 in, 9 out, as `node tools/parts.mjs` wrote it; no row by hand).

## Which source line makes the command read the row built

The command reads a row's state from the folder's own list and from nowhere else (tools/lib/parts-core.mjs,
`registerRow`: `state: row.state`). So the lines are in `src/scenes/escape/parts.json`:

- line 109: `"state": "built"` (was `"state": "stand-in"`);
- line 111: `"by": "code"` (was `"by": "stand-in"`);
- lines 119 to 125: `planned`: kit/03-METHOD.md, "Rooms that break", the words "torrents through the walls as
  particles from the tick and the seed" (the command looks them up under that heading and found them).

No line of `torrents.ts`, `draw.ts` or `made.ts` is read by the command for the state: it reads their sums only.
`made.ts` line 55 (`readsStandIn`) reads the same word of the same list for the page: with the row built, the made
file loses the flag of a stand-in on the page (READ from the code; no page run was made).

The list's diff: `list-diff.txt`. The row in the list before and after: `row-list-before.txt`, `row-list-after.txt`.
The row in the register before and after: `row-register-before.txt`, `row-register-after.txt`; the register's whole
diff: `register-diff.txt`.

## What the command printed

- Before, `node tools/parts.mjs --check` at c7636729f (`parts-check-before.txt`), RC 0:
  `parts: 5 stand-in, 341 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. The register on disk reads as the lists give it.`
  Its hash line: `of 341 part(s) that read built, by the sums the register keeps: 240 passes; 59 relabel (0 with every file at its kept sum, 59 made by a script with no made file new or changed); 42 no kept sums.`
- The turn, `node tools/parts.mjs` (`parts-run.txt`), RC 0, no FAIL line, no refusal:
  `parts: 4 stand-in, 342 built, 0 fallback, 2 ended; 0 unit(s) wait for their folder. Written: parts/PARTS.json`
- Its line for the row, word for word:
  `hash  relabel       escape.torrents-through-the-side-walls-of-the-hall: each of its 5 file(s) stands at the sum kept of its stand-in: nothing is new or changed`
- Its hash line: `of 342 part(s) that read built, by the sums the register keeps: 240 passes; 60 relabel (1 with every file at its kept sum, 59 made by a script with no made file new or changed); 42 no kept sums. A relabel keeps its word and does not pass. Nothing is failed or turned back for it.`

So the command turns the row and calls the turn a relabel: the first and only one of its first kind in the register.

## Why it says relabel, and what the same tool says against batch 119

The sums the register keeps of a stand-in are those of the row as the register last had it as a stand-in. The
torrents' sources landed as batch 127 with the row still a stand-in and `torrents.ts` named among its files, so the
kept sums are of the files after the making. `against-119.mjs` (reads only; the tool's own `hashVerdict`) holds the
row as it stands now against the sums the register had at d12e29ab7 (batch 119, 4 files) and at c7636729f (5 files):

- against d12e29ab7: `passes`: "3 of its file(s) new, changed or gone since the sums kept of its stand-in"
  (torrents.ts new; draw.ts and made.ts changed; the made file and its table the same);
- against c7636729f: `relabel`, term a: "each of its 5 file(s) stands at the sum kept of its stand-in".

I changed nothing to make it read otherwise.

## The two reds (the escape's own slow files, run one at a time on the turn)

1. `src/scenes/escape/made.test.ts`, 8 of 9, 44 s, RC 1 (`slow-made.txt`). The case: "gives a handed-in file the
   flag of a stand-in exactly where its row reads stand-in (the torrents), and calls a flag that does not match its
   row a fault, both ways: a file that carries the flag while its row reads built, and one that carries none while
   its row reads stand-in". First fault line: `AssertionError: expected 0 to be greater than 0` at line 424,
   `expect(waiting.length).toBeGreaterThan(0);`: no handed-in file's row waits any more.
2. `src/scenes/escape/escape.test.ts`, 67 of 68, 36 s, RC 1 (`slow-escape.txt`). The case: "keeps a parts.json that
   is the list of what it draws, and a list with a row less is caught". First fault line:
   `AssertionError: expected [ …(2) ] to deeply equal []` at line 287, `expect(builtFaults(onDisk.parts)).toEqual([]);`
   with: "escape.torrents-through-the-side-walls-of-the-hall: a made file is drawn for it and its row does not read
   built by script" and "…: its script is not named with branch, commit and path".
   READ, not reached by the run: lines 297 and 304 of the same case ask that a row of the escape still reads a
   stand-in (`expect(standInRow).toBeDefined()`, `expect(waits).toBeDefined()`); with the turn none does.

Both cases hold the lead's earlier word that the torrents' row waits while its made file is drawn (the notes n2630,
n3658, n3659). To pass with the row built, each would have to prove something else: that is the lead's to rule, not
mine to mend. The row by script in place of by code would pass line 287 only with the made file's script named, and
the kit plans the torrents as particles; I did not try it.

## Not run

The quick list, the other slow files, tsc and the page file: stopped at the first refusal and red, as told.
Free disk 3,181 MB.
