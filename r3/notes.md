# Notes of the causeway water builder, round 3

## The chain that drew three at once (asked by the lead's mail 65, point 1)

What it was: `/tmp/r3chain2.sh`, kept as `r3/tools/r3chain2.sh`. I wrote it and started it a little before 4:20 PM MT on Dec 12, 2026 (from memory; the machine's process list at 5:14 PM showed it 3,457 seconds old, MEASURED).

What it did: it waited for the still then running, drew two previews of the build one after the other, and then started THREE loops side by side with `&`, each drawing five previews at 1280x720: the build in the quality clone, the front wall alone in `prep/main-wt`, and main in `prep/main2-wt`. Beside them I ran a build and a type check.

How it came to run three: I took "one after another" to hold inside each tree and judged three trees to be three separate queues. That was my error, not the tool's: each preview holds a browser of 1 to 1.7 GB and this machine has 8 GB, so three of them filled it and the shell stopped answering for about an hour. Stills that took 100 to 170 seconds alone took 2,900 to 3,000 seconds (MEASURED, `r3/tools/r3chain.log`); five ended with an error.

What stands from now: no script of mine starts a still with `&` beside another. The one I use, `/tmp/draw1.sh`, draws its views in one loop and refuses to start while any still runs. No build and no test beside a draw.

When the shell answered again at 5:10 PM MT I pushed first, then stopped two of the three loops; the third ended by itself at 5:17 PM.
