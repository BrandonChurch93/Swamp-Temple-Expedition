# The hands' reading of walk's change in src/hands/slot.ts (the deputy's note n4564)

Written 8:56 AM MT, Dec 12, 2026. Read, not run: GitHub's compare of main 1b9ffa497 with agent/walk-heart-cut c82a2f2f2 (ahead 10, behind 0, 9 files); nothing fetched, nothing changed. The changed lines of slot.ts as read: `slot.patch.txt`.

## Answer

YES: the change in slot.ts is right for the hands and breaks nothing of the lid, the ring, the lantern held or the disc.

## What the change is (slot.ts, +10 -4)

- Line 7: `ownMoveM` taken in from `../walk/geometry.ts`.
- Lines 84 to 88: `settle` takes a seventh thing, `carried` (the walker's part at the tick before), null when not given.
- Lines 138 to 142: the speed of the blade's tip is its own move against the body that carries it where `carried` is given; without it the tip's move in the world, as on main.
- With it `src/hands/systems.ts` line 124 hands in `tick.before.walker`.

## Why yes (READ)

1. It touches the blade's speed and `swings` alone. The lantern's place, the light's row, the things' poses, the rides, the hands, the words and what is drawn are made by lines the change does not touch.
2. Callers that give no `carried` get main's number: the make (line 116), the second settle of a tick (line 135: `sameTick`, the speed measured before is kept), the put-back (line 145: `fresh`, speed 0) and every call of my tests (`src/hands/built.test.ts`, `light.test.ts`, `standing.test.ts`, `duck.test.ts`, `tools.test.ts`, `tests/hands/all-drawn.test.ts`: all `fresh`, so no speed is read).
3. The two walkers pair rightly with the two tips: `before` is the slot settled at the tick before with that tick's walker, and `tick.before.walker` is that walker. After a set-back the slot is put back with the walker at the point and the state keeps a walker on the same rig (`src/walk/state.ts`, round line 985), and the put-back is `fresh` besides.
4. `inRig` undoes what the walk does to a hand: `inWorld` (`state.ts` 352: turned by the rig's heading, the rig's place added) and the lowering under a low roof (`sunkM`, `state.ts` 405 to 417). So a hand held still reads no move while the walker goes, runs, steps, turns or ducks, and a stroke reads as the inputs made it.

## Not done

- No test of mine was run on that head: the work disk has 668 MB free and a tree of the branch would cross the line; the reading stands on the lines above.
- Outside my reading: `src/scenes/hands.ts`, `src/walk/geometry.ts`, the take's 236 ticks, `tools/kept-take.json`, the follower's sums.
