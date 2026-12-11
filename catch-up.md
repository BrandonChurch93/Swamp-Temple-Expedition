# The proofs' switch for the ticks of one drawn frame

Engine, for the lead's ruling in the deputy's note n3887 of Dec 10, 2026, 1. Branch `agent/core-proof-catch-up`,
head 35749f679fa512459ce7b76ad56c8ff2b30d2626 (main 1055f5aa5 merged in). Nothing here is judged by eye; no picture
was made or opened.

## What it is

- `?catchup=<ticks>` in the address of a `live` page at a desktop lets the page's own frame run up to that many
  ticks, for that load. `?catchup=150` is the value the proofs asked for.
- Absent it is 4, the config's `clock.maxCatchUpTicks`: the number people get. `config/` is untouched.
- Ignored, with a note in the console ("... is ignored: it is for the proofs of a live page at a desktop only"):
  `mode=capture` (so every helper command, a drawn take and the film), `mode=autopilot` (a take played), `mode=probe`,
  and `device=headset`. The session of a headset, entered from any page, follows with the clock's own 4: the switch
  reaches the page's own frame alone.
- A value that is not a whole number of ticks above the config's (digits only) is repaired to 4, with a note.
- The evidence names it: `info().catchUp` is `{ word: "catchup", most, configured, lifted, asked }`. A lifted load also
  says one line in the console: `showcase: catchup="150" lifts the most ticks of one drawn frame from 4 to 150 for
  this load. It is for proofs only: people get 4.`

## For a builder's packet

A proof that walks far may open the page with `?catchup=150` and must say so: quote `info().catchUp` in the record.
By the lead's ruling each packet keeps its keys-alone run without the switch, at the plain address.

## Files

- `src/capture/catch-up.ts` (new): `CATCH_UP_WORD`, `catchUpOf(search, mode, device, configured)`.
- `src/core/clock.ts`: `FixedClock.follow(elapsedSeconds, most = this.maxCatchUpTicks)`. This widens the clock: a
  caller may hand in the frame's most. Every caller but the page's own frame follows as before; the clock's own
  cases (`src/core/clock.test.ts`) are unchanged and green.
- `src/capture/interface.ts`: reads the switch once; the page's own frame follows with its most; `info().catchUp`.
- `README.md`: one clause in the line of the other words the address takes.
- `tests/core/catch-up.test.ts` (new, 6 cases). It is not in `tests/QUICK-SET.txt`: that list is the lead's.

## Measured

- Node, red before: `red-green/Y-catchup-1-red.txt` (the module is not there). Green after, on the merged head:
  `red-green/Y-catchup-6-merged.txt`: catch-up, clock, loading, no-wall-clock, desktop, desktop-focus, session-rig,
  papers, pause, flash: 57 of 57; tsc 0.
- A page, the working build of 94bcd34e7 (the head before main was merged in), a top page 160 x 90, drawn by
  software (`red-green/Y-catchup-5-page.txt`, rc 0, every check held, no console error):
  - the plain address: `info().catchUp` most 4, not lifted; ten frames after ready ran 4, 4, 4, 4, 4, 4, 4, 4, 4, 4
    ticks; the console says nothing of the switch;
  - `?catchup=150`: most 150, lifted, asked "150"; ten frames ran 150, 150, 145, 134, 133, 137, 132, 138, 132, 140
    ticks; the console says the one line;
  - `?mode=capture&catchup=150`: most 4, not lifted, asked "150"; the console says it is ignored.

NOT RUN: the whole suite; a page run on the merged head; autopilot, probe and a headset on a page (their ignoring
is proved by the node case alone); the frame inside another page.
