# n4509, point 2: the tree's take held to the kept file, as a listed test

Time: 7:26 AM MT, Dec 12, 2026 (read from the clock). Labels: MEASURED unless marked.

FOR THE LEAD'S RULING: the new file takes 48 s on my machine and its line stands in tests/QUICK-SET.txt, so that it
runs beside every group; the slow list's own line ("test files that take 20 s or more") would send it to
tests/SLOW-SET.txt, where it runs only when a builder names it: the gap it is written to close. To move it is one
line out of one list and one line into the other.

## What a player gains

Nothing seen. A landing whose tree moves the performer's whole take without writing the kept file again is red in
the quick set, at once, with both counts and both sums in the red; from batch 167 to batch 184 it was not.

## The branch

agent/tools-take-held, head 96446b15e3009fdf56c685c3645754f9c7258286
= commit 933f4a81c (on main 65dcc1e81) + a merge of main d8275c992 (nothing met).
Against main: two files. tests/tools/kept-take-held.test.mjs (new, 59 lines, 4 cases); tests/QUICK-SET.txt (one
line more, the list still in order). No standing test, check, tool or word changed. No new config number.

## What the test does

It plays the performer's whole take once, in node, as `npm run perform` plays it from the tree (worldOf, perform;
no drawing, no page, no browser, no build, no file written), sums it with tools/lib/kept-take-core.mjs and holds it
against tools/kept-take.json: (1) it is the performer's whole take; (2) the count of ticks; (3) the sum; (4) the
words the world's line and `npm run take` print say THE SAME. It reads the same code the world's line reads, so
the two cannot drift apart.

What it does not prove: that the walk plays the list to the same take (step 3 of the five), and nothing drawn.
STATED by the deputy (n4509): the five were green on 762b56eea on room waters' machine, the walk's file among them.

## What it costs

| run | cases | vitest | wall |
|---|---|---|---|
| green-1, main 65dcc1e81 + the file | 4 of 4 | 48.13 s | 51.0 s |
| green-2, the head | 4 of 4 | 43.67 s | 46.6 s |

One play of the take is 42 to 47 s of it. In the lead's clone a file of this kind ran about five times longer
beside others (src/walk/person-coarse.test.ts: 63 s on walk's machine, 311 s there): FORECAST 4 minutes there.
As a landing step instead, the same check is two commands and writes 40 MB under out/work/takes:
`npm run -s perform -- --take whole` (57 s, Dec 9) then `npm run -s take -- --file out/work/takes/whole.take.json`.

## Red on a broken copy (the tree itself untouched)

Two copies of the tree under /dev/shm/s1-scratch (tools/, tests/, config/ copied, the rest linked), one fault each.

| copy | the fault | result | what the red says |
|---|---|---|---|
| a | the kept file as main had it, batches 167 to 184 (fb5b11846) | 3 red of 4, rc 1 | 41158 made, 41152 kept |
| b | config/showcase.json seed 1936 to 1937, kept file untouched | 3 red of 4, rc 1 | 41030 made, 41158 kept |

In both the first case stays green (it is the whole take), the three that hold the kept file are red, and the
fourth prints the DIFFERS lines with both sums and the command that writes the kept file again.

## Other runs at the head

tests/tools/kept-take.test.mjs: 10 of 10, rc 0, 2.3 s. npx tsc --noEmit: rc 0, 4 s.
NOT RUN: tests/core/page.test.mjs (nothing the page loads is touched; my machine can run it);
src/walk/person-coarse.test.ts (no walk, creature, config, engine, layout or collider file is touched);
the whole quick set (331 files beside this one: the trial's).

## Raw logs

kept-take/96446b15e-raw/: green-1.txt, green-2.txt, red-a.txt, red-b.txt, sibling.txt, tsc.txt, tsc-2.txt (WHO, HEAD,
COMMAND, the output, WALL SECONDS, RC), heavy-steps.txt (the disk figures written before each step).
