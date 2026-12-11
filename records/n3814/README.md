# Note n3814: the hand-in of the escape's water after a set-back

Branch `agent/scenes-far-play`, head aaa5efc839cb3919c024c484aeb33695dbd4520e: one commit of far's (56a2d038e) and two merges of main's head (c9d329da0, then c636f3d40; never rebased). Rows stay stand-in; nothing is marked built or complete. MEASURED unless a line says otherwise.

## What a person gains

A person whose keys stop and go is no longer held in a room of the escape for ever. After each set-back in a room the water of the next try in that room rises at half the rise it had, and no slower than an eighth of the room's own rise. With the keys held a quarter of the time, and a third, he is through each of the four rooms (the heart, the flooded room, the hall of roots, the log run) by his third try. The first try in a room, and a room made at once at a preset, are as they were.

## What changed

- `src/scenes/escape/system.ts`: `riseAfterSetBack` (new, exported), read by `putBack`; the two numbers added to the type of `units.escape.build`. The count of set-backs needs no place of its own and no line outside far's files: `putBack` reads the rise the slot had at the set-back (the slot's own `riseMps`, in the same room) and takes the share of it.
- `config/showcase.json`, two new numbers under `units.escape.build`, each with its note: `setBackRiseShare` 0.5 (how much slower per set-back) and `setBackRiseLeastShare` 0.125 (its floor, as a share of the room's own rise). `src/scenes/escape/config-paths.ts` carries `units.escape.build` whole already; no other list changed.
- `src/scenes/escape/slow.test.ts` (new, 6 cases). No line of an existing test moved; no threshold changed.

## The runs (WHO, HEAD, COMMAND, RC in each `.head.txt` and `.end.txt`; raw logs `<run>.raw.log`)

- `before1`: red first: the new case and the sums on main 6ec7d78fe, before the change (4 of the new case's 6 fail; the broken copy is caught). HEAD 6ec7d78fe; START 6:28:25 PM MT, Dec 10, 2026; END 6:29:29 PM MT, Dec 10, 2026; RC 1; files 1 failed | 1 passed (2); tests 4 failed | 3 passed (7)
- `after1`: the same two with the change in the tree. HEAD 6ec7d78fe; START 6:29:45 PM MT, Dec 10, 2026; END 6:31:17 PM MT, Dec 10, 2026; RC 0; files 2 passed (2); tests 7 passed (7)
- `wide1`: with the change: every case of src/scenes/escape/, src/walk/setback.test.ts, src/walk/config-paths.test.ts, and far's case of note n3776 (the whole take and the seven set-back lists). HEAD 6ec7d78fe; START 6:31:30 PM MT, Dec 10, 2026; END 6:34:50 PM MT, Dec 10, 2026; RC 0; files 10 passed (10); tests 145 passed (145)
- `hand1`: on the committed head merged with main c9d329da0: the new case, escape.test.ts, the sums. HEAD 0bab38ece; START 6:35:47 PM MT, Dec 10, 2026; END 6:37:55 PM MT, Dec 10, 2026; RC 0; files 3 passed (3); tests 75 passed (75)
- `hand2`: on the head handed in (merged with main c636f3d40): the new case and site-config.test.ts. HEAD aaa5efc83; START 6:38:35 PM MT, Dec 10, 2026; END 6:39:28 PM MT, Dec 10, 2026; RC 0; files 2 passed (2); tests 10 passed (10)
- `checks1.raw.log`: `npx tsc --noEmit -p .` RC 0; `node tools/parts.mjs --check` RC 0 (the change in the tree on 6ec7d78fe); 6:34:58 PM MT, Dec 10, 2026 to 6:35:19 PM MT, Dec 10, 2026
- `checks2.raw.log`: `npx tsc --noEmit -p .` RC 0; `node tools/parts.mjs --check` RC 0 (head 0bab38ece); 6:38:04 PM MT, Dec 10, 2026 to 6:38:25 PM MT, Dec 10, 2026
- `checks3.raw.log`: `npx tsc --noEmit -p .` RC 0; `node tools/parts.mjs --check` RC 0 (the head handed in, aaa5efc83); 6:39:39 PM MT, Dec 10, 2026 to 6:39:57 PM MT, Dec 10, 2026

## The take's sums, before and after

The performer's whole take, played once by `zz-n3814-sums.test.ts.txt`; sha256 of its inputs, of its events, of the escape's slot at every tick, of the walker at every tick and of the last state.

```
N3814 SUMS ticks 41152 (watched 41152); acts 77 of 77; ended in `escape.away`; set-backs 0
N3814 SUMS inputs sha256 4f325902a5c4c4f86242ff7793f8dd5b739eb53bc75a56e2109fa4d866d62a3f
N3814 SUMS events sha256 989f6546f839332d7749b9cf1e43830e0486d733675657d78b75fdc0fc79b035 (887 events)
N3814 SUMS the escape's slot at every tick sha256 69529c013fe911b1cdcdb8d1ffa96d843b5f8b5570b371aa07b2f077d838d5ec
N3814 SUMS the walker at every tick sha256 3f958c7529f51554a2386e7ed996dc109882816a5a7e379551a3a93f2ffc2f69
N3814 SUMS the last state sha256 77901a158d56f378b871a034841c4d6d958b3bab19739e601e96efeece370410
```

- before the change (before1) and with it (after1): the files are the same byte for byte.
- before the change (before1) and on the head merged with main c9d329da0 (hand1): the same byte for byte.
- The seven set-back lists of note n3776's case: 7 of 7 pass with the change (wide1).

## Not done, and what is not known

- The whole suite was not run (the standing word); the reading test ran alone on main 6ec7d78fe before the change (records/n3800/read1.*: RC 0) and is run again on main's head after a landing.
- UNKNOWN: what share of standing a real person on keys has. The two numbers are starting numbers, free to tune.
- The log run's own obstacles are near's; the water of the escape in the log run is the escape's and is covered here.
