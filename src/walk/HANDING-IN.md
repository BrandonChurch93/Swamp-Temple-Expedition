# Handing in to the walk

For the builders of `src/scenes/`, `src/hands/` and `src/creatures/`. Written by hand. The types are in `src/walk/contract.ts`
(a change to it is a message to the lead first); each point names its lines there. The table's rows are in `src/walk/WALK.md`.

## What a folder hands in

1. **One file.** `src/<folder>/systems.ts` exports `systems: readonly System[]` and nothing else is looked for:
   `contract.ts` 26 to 37 (`WHAT ANOTHER FOLDER WRITES`). The walk gathers scenes, then hands, then creatures, and
   steps them in that order. The file runs under `npm run walk` with no page: it imports no three.js and no drawing.
2. **A system.** `contract.ts` 309 to 322 (`System`): `name`, `ground`, `make`, `step`, `moving`, `putBack`.
   `make` and `step` are pure; chance comes from `stream()` only: `contract.ts` 39 to 46 (`THE RULES OF A SYSTEM`).
3. **A slot.** `contract.ts` 237 to 238 (`Slots`). A system's `name` is its slot: a unit's id, a creature's key. Its type is
   yours, declared beside your system, plain data. Others read it with `slotOf<YourSlot>(state, name)` of `state.ts`.
4. **The colliders.** `contract.ts` 120 to 131 (`Ground`), from `ground(sources)`, once, in metres, in the layout's frame:
   - `floors`: `contract.ts` 87 to 102 (`Floor`). The top of a shape is a floor. The walker cannot go where no floor
     is. He takes a rise or a drop up to `walk.build.stepRiseM`; a drop beyond it only onto a floor marked `fall`. One marked `notIn` is no floor in the states of the units it names. `ground` names what the floor is made of, one of `'deck'`, `'planks'`, `'creaking plank'`, `'mud'`, `'stone'`, `'litter'`: the walk gives one step cue for every `walk.stepLengthM` he covers on it, of the row that kind picks (`steps.ts`). A floor that names none has no step cue; `steps.test.ts` lists every such floor. Water he wades in needs no kind. An act of the table gives its step cue only where the floor under him names no kind (`actsteps.test.ts`).
   - `solids`: `contract.ts` 103 to 104 (`Solid`). They stop his body, round and `walk.bodyWidthM` across.
   - `waters`: `contract.ts` 105 to 106 (`Water`). Water that stands. With his feet in it his gait is `wade`; his speed is `speedInWaterMps` (`timing.ts`). `ceilings`: `contract.ts` 109 to 114 (`Ceiling`). The layout's still ceilings, each once, where a unit has any. A roof stops nobody: under one the walk lays the head and both hands lower so that no head stands in its stone, and names the amount in `walker.sunkM` (`state.ts`, `sunkOf`).
5. **The places.** `contract.ts` 107 to 108 (`Place`): where a state of the table is, seen from above. A going with no
   thing happens at the tick his feet stand in a place of the state it leads to; a state with no place is never walked
   into. Of two states joined by such a going each way, the one to the earlier state waits till his feet have left the place of the state he is in: where the two places share ground the table never steps back. Not so the step back of the fight and the head under water: his feet and his eyes tell them. States that need one:
   - landing: `landing.dock`, `landing.run`. Boardwalk: `boardwalk.curtain`, `boardwalk.end`. Crossing:
     `crossing.water`, `crossing.shallows`, `crossing.climb`. Causeway: `causeway.flight`, `causeway.vines`.
   - gate: `gate.vines`, `gate.socket`, `gate.backCauseway`, `gate.backFlight`, `gate.backShallows`.
   - log run: `logrun.sill`, `logrun.logs`, `logrun.logs1`, `logrun.logs2`, `logrun.past`.
   - roots: `roots.thin`, `roots.curtains`, `roots.murals`, `roots.rears`, `roots.far`, `roots.backInLogRun`.
   - flooded room, the ledge once for each count of catches that hold: `flooded.foot`, `flooded.catch1`,
     `flooded.catch2`, `flooded.catch3`, `flooded.open` (one shape, five places).
   - side room: `sideroom.cellFoot`, `sideroom.cellCatch1`, `sideroom.cellCatch2`, `sideroom.cellCatch3`,
     `sideroom.cell` (one shape, five places). Heart: `heart.chamber`, `heart.altar`.
   - escape: `escape.heart`, `escape.flooded`, `escape.roots`, `escape.logrun`, `escape.flight`, `escape.away`.
     The doors and the stair top of the escape need no place: the walk reads the line through their set-back points.
6. **What moves.** `contract.ts` 151 to 161 (`Moving`), from `moving(slot, tick, world)`, at every tick:
   - `shapes`: `contract.ts` 133 to 149 (`MovingShape`). `solid` stops the body. `touch` sets the walker back when
     the shape meets his body; the walk finds that from the shapes at every tick, so hand in the true shape.
   - `waters`: water that rises. It gets the walker at the tick its surface closes over his eyes.
   - `floors`: the two boats and nothing else. A walker who stands on one is carried by as much as it moved. One under a preset's place, or at the start of its ride (`rideIn`, `state.ts`), is where he is made; `make` then runs once more, with him on it. One that comes in along a `line_in` of his state's unit is his one floor till it lies at the line's end: its edge is shut on every side, and he steps off at its rest.

## What a system does at a tick

7. `contract.ts` 264 to 293 (`TickContext`). `act(input, where)` reports an act of the table (a vine cut, the disc
   fitted, a hit landed); the table steps at once and the result says whether it held. `setBack(by)` asks for the
   set-back of the obstacle he is in. `cue(id, p)` sets off a cue no row carries, and the cues of a row marked `cuesLater` (`types.ts`) when its change happens: a mechanism's row, or a creature's beat (the spider's stand-off, whose cue the spider gives from its body as each stand-off begins; the row keeps the cue's id for it), and those of a mechanism's row marked `cuesAtEvents`, each at an event of the system's own, as often as it happens (what falls in the escape). `table()` is the table's state now.
8. `contract.ts` 250 to 262 (`MakeContext`). `make` builds your slot to fit `table`, the table's state at the preset.
9. `contract.ts` 295 to 306 (`PutBackContext`). At a set-back the walk puts the walker on the point, starts the flash where 2 s have passed since the last flash began (walk.build.flashApartSeconds; sooner it lays none, and he is put back all the same)
   and steps the table. Your `putBack` returns your slot with your part of that obstacle put back, as the kit says.
10. `contract.ts` 324 to 335 (`TickEvent`). What the walk gives back for the take and the drawing; you write none.

## Who reports an act

The lead's rulings of Dec 3, 2026, 2:43 AM MT (points 1 to 3, as they stand) and 2:49 AM MT (point 4). The section counts beside the 60 lines of the text above and below.

1. One reporter for each act: the folder that owns the thing the act changes.
   - A scene's own system reports the acts on its own mechanisms: `cut` (its curtain, its vines), `fit` and `turn` (the disc at its socket), a ring pulled, and the like.
   - The creatures' systems report the acts on a creature: `hit spider`, `light spider`.
   - `src/hands/` reports the acts of gripping, for the tools and for anything else a hand carries, the disc included: `take`, `stow`, `hold`, `set down`, `pick up`, `let go`.
   - Where a hand lets go of a thing inside a scene's reach shape for it (the disc at its socket), the act is the scene's (`fit`), and `src/hands/` reports no `let go` for it.
2. What each hands over for it, as exports, never as inner files. A scene exports the shapes a hand or a tool can reach, each with the table's `verb` and `thing` (`src/scenes/reach.ts`, the near builder's file). The creatures export the body shapes that can be hit or lit. `src/hands/` exports the shapes of the two hands, of the machete's swing and of the lantern held up, and which hand holds what.
3. Until `src/hands/` is on `main`, a scene or a creature reads the hands' places and what they grip from the tick (`tick.walker.hands`, `tick.gripped`, `tick.table().tools`), behind one small function of its own, so that the change to the hands' exports is made in one place. An act counts for the hand that holds the tool, whichever hand it is.
4. `src/hands/` also reports the table's two hand inputs that pass time and lose a thing. The mover gives neither.
   - `wait`: `tick.act({ verb: 'wait', seconds: tick.world.tickSeconds })`, once at every tick, by one system only, with no
     thing and no place. It always holds. It counts the seconds a thing set down has lain, up to `messages.dropSeconds`,
     where its dropped words show; and the seconds a lost thing is gone, up to `messages.returnSeconds`, where the table
     brings it back to its place and the result's events say so. Two waits in a tick run those clocks twice as fast.
   - `lose`: `tick.act({ verb: 'lose', thing }, { p })`, once for the thing, at the tick it has come to rest where no hand
     reaches; `thing` is the tool's id in the table, the point is where it rests. It holds for a thing that is in a hand,
     rides or lies set down, and is refused for any other. A `set down` in a state the table marks as out of reach
     loses the thing by itself: report no `lose` after it.

The walk itself reports only the goings that name no thing (point 5) and the danger's row at a set-back (point 9).

## What a system may call

- `timing.ts`: `spiderDropTicks(world)`, the least wait from a return to the spider's next drop; `standingRiseMps(world, room)` and `waterNext(world,
  surfaceYM, eyesYM, gainedM, riseMps, eyesAheadYM)`, a room's water one tick on (it never falls; the caller hands in his eyes on the lowest floor ahead); `speedInWaterMps(world, dryMps, depthM)`: his speed at a depth, from the dry speed to `walk.wadeSpeedMps` at `walk.build.wadeFullDepthM`; `cueTimesInTicks`, `beatTicks`, `changeTicks(world, act)`:
  the swarm's, the tap's, the stand-off's and a mechanism's times; `beginsWalk(world, before)`: the walk's first tick in the first state (the bow's cue sounds when the bow meets the dock, by the landing's system).
- `words.ts`: `wordsPlace(numbers, thing, eyes, atShutWay)`, where the words of a dropped thing stand.
- `logline.ts`: `logRunOf(sources)`, `swingAt(swing, log, seconds)`, `logShape(log, spikeReachM, acrossM)`: the swing and
  the shape that `logs.test.ts` passes. It takes the unit's own logs once a system hands in a `touch` shape in the log run.
- `state.ts`: `slotOf`, `floorAt`, `makeWorld`, `makeState`, `stepState`; `testworld.ts` for a floor to test on. `free.ts` (addendum 013): `wetOf(world, walker)`, in the water or on the way down, read from his feet; `passLists(world, { passNow, line })`, `crossingLists` and `playFree(world, list, each, from)`: the lists of free walkers, each a preset, a seed and its inputs tick by tick; one that leaves the performer's list names the tick (`leavesAtTick`) and is played from his state at it (`from`). `arrival.ts` (addendum 009, rule 6): `arrivalBegins(world, { preset, table })`, the walks the landing's arrival goes by in (those whose boat glides in); `arrivalOf(world)`, its ticks; `arrivalAt(world, tick)`, where the animal is at a tick of such a walk: on its line, under or at its rest, how far along, how far under (0 afloat, 1 wholly under), drawn or not, a wake or none. The animal's own code lays it so. `scatter.ts` (rule 9): `scatterOf(world)` and `scatterAt(world, boatM)`, the two alligators of the escape by the metres the boat has gone: each at its rest, on its line or under, how far along, how far under, drawn or not, a wake or none; `sightAt(world, boatM, eyes?)`, whether the wave is in sight from the boat there (a straight line from the eyes to the top of the wave's front crosses no solid of the layout); `scatterOf(world).sightBoatM`, the first metre at which it is, and no start lies before it. The beat's cue falls at the start (`BeatRow.then` has the words). `marks.ts`: the walk's own slot `state.slots['walker on water']` (`WALKER_SLOT`; no system may take the name), a `WalkerWater`. Its `mark` is there only at a tick where the walker's body cuts a water's surface, not on a floor that moves and not with his head under: where he meets the water, how deep he stands, how strong the mark is, and his heading and speed where he moved. Its `rings` are the rings he has left behind (unit, place, `bornTick`, strength): one is born with a mark at each step of his in water, as he comes to a stand, as his mark begins and as he is put into water, and it leaves when it is older than `walk.ringKeepSeconds`. The slot is there while he has a mark or a ring is left; `draw.ts` hands the mark and then the rings to the engine's member for the marks on the water.

The keys of the config your folder reads go into your own `config-paths.ts` (`src/core/draw.ts`, its head comment).
