# The page run of far's half (notes n3800 point 3, n3814 point 4, n3821), and the reading test after batch 39 (written 7:00 PM MT, Dec 10)

The question (the deputy, n3800): "does anything in your five scenes stop a person on a page that node did not show."

**Answer, MEASURED: no. Nothing stopped him.** On one page of the built site, in capture mode with the stepped clock, a person's keys, mouse, buttons and wheel alone took the walker from the landing through the roots, the flooded room, the side room, the heart and the escape to `escape.away`, the table's last state, at tick 41,152. The page stood in the same 60 states as node at the same ticks (my half: 40 of them, from `roots.curtains` at tick 16,004 to `escape.away` at tick 40,483); its feet were never farther than 0.0000005 m from node's at any tick (node's were written to six places); the page told no fault and no error; no set-back.

## How it ran (all MEASURED, from the raw logs beside this paper, in `page/`)

- **The site**: `npx vite build --outDir out/work/n3800/page/dist-c636f3d40` in a tree at main `c636f3d406c9c83a7aed6786cd8a054f60a4d69d`, started 6:44:58 PM MT, "built in 26.74s", 340 MB, 697 files (`build1.raw.log`). Free disk before: 1,380 MB; after: 1,040 MB. Main moved to `a12dcf201` (batch 39, far's own mend of the escape's water) at 6:45 PM MT, while the list below was being made: **the page is one landing behind main's head.** The mend acts only after a set-back and this run had none; a run on `a12dcf201` was not made.
- **What the person does** (`node1.raw.log`, 6:45:54 to 6:47:29 PM MT, RC 0, by node, same head): walk's follower (`src/walk/person.ts`, `personFollows`) beside the performer's whole take (41,152 ticks, 77 of 77 acts, inputs sha256 `4f325902a5c4...`). Every call he made on the desktop's device (`DesktopDevice`: key, mouse move, button, wheel) was written down tick by tick: 130,706 calls. By node he came to all 60 states, was set beside the take 0 times, was set back nowhere, ended in `escape.away`.
- **The page** (`page1.head.txt`, `page1.raw.log`, `page1.end.txt`: START 6:57:14 PM MT, END 6:59:12 PM MT, RC 0; processes of earlier starts alive 0; free 1,036 MB before and after): address `?mode=capture&tier=rough&scene=world&device=desktop&preset=start`, 480 by 270, served on 127.0.0.1 by the repo's own `tools/lib/serve.mjs`; browser by `tools/lib/browser.mjs`: the headless shell, build 1255, **version 159.0.8154.6**. In each tick the list's calls were handed to the PAGE'S OWN listeners as events (keydown and keyup on the window, mousemove on the document with its movement, mousedown and wheel on the canvas), then `window.showcase.step(1)`, then `window.showcase.state()` read and laid beside node's. 41,152 ticks in 102.1 s (about 400 ticks a second).
- **Real keys and mouse** (a second page, alone, after the first was closed; the lines `REAL` of `page1.raw.log`): the browser's own driver held W for 60 ticks (the feet moved 2.812 m; with no key the boat alone carries them 0.024 m a tick), moved the mouse 100 pixels to the right (the view turned 12.00 degrees), pressed the left button (the main hand closed). So the driver's events reach the same listeners. Page errors: 0.
- No picture was taken, none was opened, no film was recorded, nothing was judged by eye.

## What this does not show (UNKNOWN)

- The long run's events were made inside the page and handed to its listeners; only the short second page used the browser's own driver. A browser that keeps the mouse for itself (the click that hands the mouse to the page, in live) was not tried: `device=desktop` takes the mouse as it moves.
- The live clock, the finer tiers, sound, and anything a person must SEE to know what to do: not measured. The follower knows the take; a person does not.
- A set-back on a page, and the mend of n3814 on a page: not run (the follower was set back nowhere).
- Whether a person slower or clumsier than the follower is stopped: by node only (`records/n3806/pace.md`, `records/n3814/README.md`).

## The reading test beside the landings (n3800 point 4)

MEASURED, each run alone, `npx vitest run tests/hands/reading.test.mjs --maxWorkers=1`:
- `read1` on main `6ec7d78fe` (batch 35): RC 0 (`read1.head.txt`, `read1.end.txt`, `read1.raw.log`).
- `read2` on main `a12dcf20112e05b353d64e3de1e3ed36c2ba68af` (batch 39): RC 0, START 6:47:56 PM MT, END 6:56:39 PM MT, 1 test passed, 521.63 s; tracked files changed after: 0 (`read2.head.txt`, `read2.end.txt`, `read2.raw.log`).
- `read3` on main `ae332ee5c02e8f451b4b04dc1777c473746f2445` (batch 43): RC 0, START 7:01:46 PM MT, END 7:10:19 PM MT, 1 test passed, 510.65 s; tracked files changed after: 0 (`read3.head.txt`, `read3.end.txt`, `read3.raw.log`).
- `read4` on main `16818412dd633371241343d9b490fec6c9bf3cff` (batch 45): RC 0, START 7:10:50 PM MT, END 7:19:41 PM MT, 1 test passed, 527.81 s; tracked files changed after: 0 (`read4.*`).
- `read5` on main `8a42a12a952542a1b7172b90addd19fa7d77360b` (a commit of PROGRESS over batch 45): RC 0, START 7:19:57 PM MT, END 7:28:47 PM MT, 1 test passed, 527.14 s; tracked files changed after: 0 (`read5.*`).
- `read6` on main `08b79011cd8e4da0bcad76dca4e1a0b90d1a69b6`: RC 0, START 7:29:17 PM MT, END 7:38:07 PM MT, 1 test passed, 526.96 s; tracked files changed after: 0 (`read6.*`).
- `read7` on main `d32d85f7c39639f6fd32599b34ef7b53200a9d0b` (batch 50): RC 0, START 8:09:08 PM MT, END 8:17:54 PM MT, 1 test passed, 523.06 s; tracked files changed after: 0 (`read7.*`).
- `read8` on main `9ebc9653a46d672a27dee1a620725b76a4645480`: RC 0, START 8:34:16 PM MT, END 8:43:05 PM MT, 1 test passed, 527.98 s; tracked files changed after: 0 (`read8.*`).
- `read9` on main `f20e5f424342bdb311c9d6379b25fc078d60e817` (batch 55): RC 0, START 8:58:27 PM MT, END 9:07:06 PM MT, 1 test passed, 517.59 s; tracked files changed after: 0 (`read9.*`).
- `read10` on main `1055f5aa51418a096b3e46fd54457f5240758449` (batches 56 to 60): RC 0, START 9:46:26 PM MT, END 9:55:05 PM MT, 1 test passed, 517.00 s; tracked files changed after: 0 (`read10.*`).
- `read11` on main `647e92188d6257e5beef7be650fa18f8a637ead0` (batches 61 to 64): RC 0, START 9:59:34 PM MT, END 10:08:06 PM MT, 1 test passed, 511.02 s; tracked files changed after: 0 (`read11.*`).
- `read12` on main `8e18f39205f7aae5cc2997a029799a5cff456a95` (batches 65 to 69, far's kerb among them as batch 67): RC 0, START 10:26:36 PM MT, END 10:34:24 PM MT, 1 test passed, 466.73 s; tracked files changed after: 0 (`read12.*`).
- `read13` on main `84ce1ac3fe0236814453c25856a3d290815c04e0` (batch 70; the head the deputy names for the second publish, note n3916): RC 0, START 10:36:05 PM MT, END 10:43:49 PM MT, 1 test passed, 461.96 s; tracked files changed after: 0 (`read13.*`).
- `read14` on main `e7569ee2e670ed871ecd91fc4495ca86ad58d179` (batches 71 to 74, the deputy's note n3955): RC 0, START 11:28:18 PM MT, END 11:36:03 PM MT, 1 test passed, 462.46 s; tracked files changed after: 0 (`read14.*`).
- Batches 36 to 38, 40 to 42 and 44 were not read one by one: they landed while far built the mend or while a run of 9 minutes stood; the later runs stand on all of them.

## The files

`page/page-run.mjs.txt` (the page's driver), `page/page-node.ts.txt` and `page/node-run.mjs.txt` (the list, by node), `page/probe1.raw.log` (a first 400 ticks, RC 0), the raw logs named above. The list itself (3.5 MB, sha256 `1afb75d82608...`) lies in `out/work/n3800/page/follower.json` on far's machine and is not pushed. The built site (340 MB) lies in `out/work/n3800/page/dist-c636f3d40`, ignored by git; it is not removed (a removal needs the deputy's mail).
