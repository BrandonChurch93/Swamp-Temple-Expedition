# Why the rest case docks 5 to 7 ticks later than in packet 5 (the lead's question, the deputy's note n4161), written 09:47 AM MT, Dec 11, 2026

The cause is the runner's reading, not the page. No page was opened for this; it is read from the three raws, the
runner's own lines, git and the config.

## What is MEASURED

| packet, head | page's first tick read | click at tick | W down "at the boat's rest" | feet at the rest | dock at tick | ticks from W to the dock | feet at the dock |
|---|---|---|---|---|---|---|---|
| 4, 24469526b | 20 | 24 | 607 | [3.1, -1.1, 67.611] | 759 | 152 | [3.389, -0.7, 64.33] |
| 5, 2ef19f1c0 | 20 | 24 | 609 | [3.1, -1.1, 67.611] | 759 | 150 | [3.383, -0.7, 64.395] |
| 6, c7636729f | 29 | 33 | 614 | [3.1, -1.1, 67.611] | 766 | 152 | [3.389, -0.7, 64.33] |

(`packet4-24469526b-w-rest.txt`, `packet5-2ef19f1c0-w-rest.txt`, `packet6-c7636729f-w-rest.txt`.)

- The boat lies still at the same place in all three, to the millimetre: his feet [3.1, -1.1, 67.611].
- From W going down to the dock: 152 ticks in packets 4 and 6, ending at the same feet. So the dock comes 7 ticks
  later than in packet 4 because W went down 7 ticks later, and for nothing else.
- Between 2ef19f1c0 and c7636729f no file under `src/scenes/landing/` or `src/walk/` changed (`git diff --name-only`),
  and config/showcase.json changed by one line, the torrents' key. The glide's last tick is
  `Math.round(glideInS * tickHz)` (src/scenes/landing/system.ts line 51) = 10 x 60 = 600 on both heads.

## How the runner finds the rest (frame6.mjs lines 481 to 485; all three packets were run by frame6.mjs)

It does not ask the page for the boat. It reads his state, waits until the page is at least 6 ticks on, reads again,
and calls the boat at rest at the first read whose feet are those of the read before it. Each read is the next after
the last, so where they fall is set by the tick of the first one and by how many ticks the page makes between two
reads (it makes up to 4 ticks a drawn frame here, and the reads are 200 ms apart). The tick it writes is therefore
some ticks after the glide's end at 600, never the end itself: 607, 609 and 614 are three such readings of one rest.

This time the page was read first at tick 29 and the click was at tick 33 (20 and 24 in packets 4 and 5: the load
took 8 s by the raw's own RESULT line; 3.6 s and 3.8 s in packets 4 and 5), so the chain of reads began 9 ticks later.

## What is RECKONED, and what is not known

- RECKONED: that the later start of the chain is what put the last read at 614 and not at 607 or 609. The runner
  does not log each read, so the chain itself is not on paper; only its first and last ticks are.
- UNKNOWN: why the load took 8 s this time. The other three cases of this packet loaded in 4.0 to 4.1 s.
- A shortfall of the runner, said plainly: "W down at the boat's rest, tick N" names the tick of the runner's
  read, not the tick the boat came to rest. A runner that pressed W at a named tick after 600 would give the same
  dock tick every time; I have not changed it.
