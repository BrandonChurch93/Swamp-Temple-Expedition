# The Escape's water: type check and the named test files on two heads (note n4783)

Written 6:52 PM MT, Dec 12, 2026, by /root/tools_builder. Tests only: no build, no draw, nothing changed in either head,
nothing committed but this log. Every figure is MEASURED on this machine, one step at a time.

- A = agent/escape-water, d02ac1195b583b36afe8b9af674364eed9c05317, tree c93f3c6dbe013927597918c53c34bcdfcb941910.
- B = agent/escape-water-trial-low-lips, f0cbf426a22e1b8c4a3bde45fff71aa2c90f4d19, tree
  619868262529ac40e6120bed2fac634660401f7e.

Each was fetched from GitHub (raw/0-fetch.txt) and stands in its own worktree, detached, clean before and after
every step (0 files changed): out/work/n4783/A-d02ac1195 and out/work/n4783/B-f0cbf426a.

TOLD PLAINLY, how the worktrees are made (raw/1-setup-A.txt, raw/1-setup-B.txt): the work disk has no room for
two whole trees (1,567 MB each; 931 MB free, floor 700). Each is a sparse worktree (30 MB: all of the tree but
references/, planning/, out/ and the big files of public/ and pipeline/), and the head's 721 files under public/ and
references/approved are laid beside it: 693 as hard links to the main clone's files whose blob is the head's own,
4 written from git, 24 there already. node_modules is links to the main clone's packages (package.json and the
lock are the same). No test asked for a file that was not there. Neither worktree holds a built site (dist/).

## Is src/scenes/escape/torrents.test.ts byte for byte main's?

YES on both, by git's own sum of the file (git rev-parse <commit>:src/scenes/escape/torrents.test.ts):
b3e39a8d4788895038e63456dd0ee21a1e784f88 at main bd5306b05, at A and at B.

## Type check

npx tsc --noEmit -p . (tsc 7.0.2; 600 files of the project): A rc 0, no line of output (raw/A-01.txt). B rc 0, no
line of output (raw/B-01.txt).

## The test files (every *.test.* whose path holds "escape", "torrent" or "risen": 18, the same list on both)

Each alone: npx vitest run <file>.

| file | A | B |
|---|---|---|
| src/scenes/escape/door.test.ts | 2 passed, rc 0 | 2 passed, rc 0 |
| src/scenes/escape/escape.test.ts | 68 passed, rc 0 | 68 passed, rc 0 |
| src/scenes/escape/gap-angles.test.ts | 5 passed, rc 0 | 5 passed, rc 0 |
| src/scenes/escape/gap-corner.test.ts | 4 passed, rc 0 | 4 passed, rc 0 |
| src/scenes/escape/gap-leads.test.ts | 4 passed, rc 0 | 4 passed, rc 0 |
| src/scenes/escape/gap-sideways.test.ts | 4 passed, rc 0 | 4 passed, rc 0 |
| src/scenes/escape/gap.test.ts | 8 passed, rc 0 | 8 passed, rc 0 |
| src/scenes/escape/made.test.ts | 9 passed, rc 0 | 9 passed, rc 0 |
| src/scenes/escape/sinking.test.ts | 9 passed, rc 0 | 9 passed, rc 0 |
| src/scenes/escape/site-config.test.ts | 1 failed, 3 passed, rc 1 | 1 failed, 3 passed, rc 1 |
| src/scenes/escape/slow.test.ts | 6 passed, rc 0 | 6 passed, rc 0 |
| src/scenes/escape/torrents-top.test.ts | 1 passed, rc 0 | 1 passed, rc 0 |
| src/scenes/escape/torrents.test.ts | 8 passed, rc 0 | 4 failed, 4 passed, rc 1 |
| src/walk/escapelists.test.ts | 11 passed, rc 0 | 11 passed, rc 0 |
| tests/scenes/escape-waters.test.ts | 5 passed, rc 0 | 5 passed, rc 0 |
| tests/scenes/hero-escape-torrents.test.ts | 4 passed, rc 0 | 4 passed, rc 0 |
| tests/world/risen-air.test.ts | 10 passed, rc 0 | 10 passed, rc 0 |
| tests/world/risen-water.test.ts | 12 passed, rc 0 | 12 passed, rc 0 |

- A: 18 files run, 17 green, 1 red; 174 cases, 173 passed, 1 failed. 455 s for the 18 and the type check.
- B: 18 files run, 16 green, 2 red; 174 cases, 169 passed, 5 failed. 457 s.
- Least free while they ran: work 840 MB, memory 2,623 MB.

## The red files, raw

A and B, src/scenes/escape/site-config.test.ts (raw/A-11.txt, raw/B-11.txt), the same on both, 1 of 4:

    the boat's speed in the config of the page > is in the site as it is built, and a copy of that site's config
      without the key is caught
    AssertionError: dist/assets holds one file of the page's world: run npm run build before the full test:
      expected +0 to be 1 // Object.is equality
    src/scenes/escape/site-config.test.ts:67:117
    67|     expect(files.length, `${SITE_CODE} holds one file of the page's wo…

This case reads the site that npm run build writes, and no site was built here (tests only; a build writes up to
510 MB, which a worktree has no room for). It says nothing of the head's code: its three other cases, which read
the cut the build makes, are green. NOT RUN in truth for that one case, on both heads.

B only, src/scenes/escape/torrents.test.ts (raw/B-14.txt), 4 of 8 failed; all under "the torrents through the side
walls of the hall, their water that flies". The first is the expected one, at line 200:

    1. is born in the lips the made file leaves each wall by: the config's lips are the file's, read from the file,
       within a millimetre, and lie between the two heights of the layout's words; a lip a centimetre off is caught
       AssertionError: left: expected 0.9 to be greater than or equal to 2.45
       src/scenes/escape/torrents.test.ts:200:48
       200|         expect(lip.min[1] - hall.floorY, side).toBeGreaterThanOrEqual(…
    2. goes down with the room as the made file does: with the temple settled every source stands lower by what the
       file is lower, and so does every particle; a source left up is caught
       AssertionError: escape.stairTop, right.spray: expected [ 'right.spray is moved sideways' ] to deeply equal []
       src/scenes/escape/torrents.test.ts:234:57
    3. flies inside the hall at every state: no particle outside it, none higher over its floor than the layout's
       words have the water burst in, none under what it falls into, none within half the walker's body of his
       way out, and the falls leave their walls toward the middle; a fall thrown out through its wall, one thrown
       up, one thrown across the way and one with no floor under it are caught
       AssertionError: thrown up: expected false to be true // Object.is equality
       src/scenes/escape/torrents.test.ts:273:170
    4. falls into the rising water where its sheet stands over the hall's floor and onto the floor where it does
       not, and the spray is born there, under where the middle of the lip's water comes down; a side whose lip
       the water has reached hands nothing
       AssertionError: escape.stairTop, right: expected 0.2091862763628476 to be less than 0.2
       src/scenes/escape/torrents.test.ts:309:123

The same file on A: 8 of 8 green (raw/A-14.txt). Nothing was mended.

## Files

raw/0-fetch.txt; raw/1-setup-A.txt, raw/1-setup-B.txt; raw/A-01.txt (type check) to raw/A-19.txt and raw/B-01.txt to
raw/B-19.txt, in the order of raw/files-*.txt, each with WHO, HEAD, TREE, COMMAND, the output whole, RC;
raw/status-A.txt, raw/status-B.txt (one line a step); n4783-setup.sh, n4783-run.sh, n4783-chain.sh, lay-wt.py.

Left on the machine, nothing removed: the two worktrees (84 MB of the work disk together) and the fetched refs
(22 MB in .git).
