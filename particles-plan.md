# The particle kind: a short plan, nothing built (n4070)

Written 3:07 AM MT, Dec 11, by engine_builder. A plan only: no file of the project is changed by it.
READ for it: src/core/draw.ts, standins.ts, random.ts, look-hook.ts, moved.ts on main
524329c654a5efa4b328980637754c4c66e20bfd (the parts named, not the whole files), and the last section of
roomwater-play/rising-hand-in.md on agent/roomwater-play-report 5cf3d40ee30e013556e8f6c5445df04ebcb316e1.
Everything below is PLANNED unless it carries another label.

## 1. The kind in src/core/draw.ts

    export interface Particles {
      is: 'particles';
      part: string;            // its row in parts/PARTS.json
      unit: string;            // a key of units in the config
      standIn: false;          // built by code; standInsOf never gives it
      piece?: string;          // one source of a part in several ("left", "right")
      box: { min: Vec3; max: Vec3 };  // where they are born, metres, the world's frame
      speed: Vec3;             // metres a second, each as it leaves
      scatter: number;         // metres a second, how far a particle's speed strays, 0 or more
      pull: number;            // metres a second squared, downward, 0 or more
      perSecond: number;       // how many are born a second, over 0
      lifeS: number;           // how long each is drawn, seconds, over 0
      sizeM: number;           // the side of one, metres, over 0
      surface: string;         // the name of a surface of the look, as a made file names its materials
      seed: number;            // a whole number: the state's seed, or one made of it
      bornTick: number;        // the tick the source began: whole, 0 or more, never after the picture's tick
      floorYM?: number;        // a particle under this height is not drawn (the water it falls into)
    }

DrawThing gains it. faultsOf gains a branch (every number checked as above; perSecond * lifeS not over
PARTICLES_MOST). A taker particlesOf(list) beside waterSheetsOf. The comment at the head of the file that
counts the kinds is brought up to date.

## 2. What draws it

src/core/standins.ts lays one mesh a source (a THREE.InstancedMesh of one small face of two triangles, turned to
the eyes), so a source is one draw call. Its buffer is filled whole at every picture from the source and the
tick; the mesh is kept by part and piece as the other kinds are, and holds nothing of the last picture. In the
standins view it reads built (a flat tint, as a built sheet). In the clean view the look gives the surface
by its name through one new line of src/core/look-hook.ts, left out by a look that has none; then the drawer
draws its own flat tint of that name (colourOfName), so the kind is a working stand-in from its first day.
info tells the sources and the particles drawn of each part.

## 3. The same tick, the same frame

A new file src/core/particles.ts with one pure function, particlesAt(source, tick, ticksPerSecond), that
gives the places as numbers. Particle k (k = 0, 1, 2 ...) is born at the tick
bornTick + ceil(k * ticksPerSecond / perSecond); its age is the picture's tick less that, in seconds; it is
drawn while 0 <= age < lifeS. Its birth point and its stray speed come from hash01(seed, k, n) of
src/core/random.ts (MEASURED: it is there, a value from whole numbers alone, without stepping). Its place is
birth + (speed + stray) * age - pull * age * age / 2 on the height. No stream is stepped, no clock of the
machine is read, no variable of a module changes: the tick and the source in, the places out, alone or after
any other tick. Only the k that can be alive at the tick are reckoned (a window of perSecond * lifeS), so
the cost does not grow with the tick.
One thing it does not do, said plainly: a particle is reckoned from the source as it is handed at this tick.
A source whose box moves (the spray on a rising surface) carries its live particles with it. For a life of
under a second on water that rises slowly that is within what the stand-in needs.

## 4. Tests added (none edited, none loosened)

- src/core/particles.test.ts (new): the same source and tick give the same bytes, twice and after any other
  tick; none before bornTick; never more than PARTICLES_MOST; each place inside the reach reckoned from the
  fields; another seed gives other places; a tick later moves each by its speed and the pull.
- src/core/draw.test.ts: faultsOf for the kind, field by field; particlesOf.
- tests/core/standins.test.ts: one mesh a source, read built in the standins view, the counts of info.
- tests/core/page.test.mjs: one new case, no old one touched: a source in the test scene, the same tick drawn
  twice gives the same picture by code, and info tells its count. The page file is this change's slow file;
  this machine runs it (MEASURED tonight, 83 of 83 twice).
- A change of what a test proves, outside my label, for the lead's ruling: tests/scenes/checks.ts, where
  partsFaults lets only a sheet of water read built by code (STATED by room waters; not read by me).

## 5. Files the page loads

src/core/draw.ts, src/core/particles.ts (new), src/core/standins.ts, src/core/look-hook.ts, src/testscene
(one source for the cases), src/capture/interface.ts (the count in info). Not mine: a surface under
src/world for the clean view (torrent-water and foam, STATED by room waters to be in surfaces.ts), and the
scene that hands the sources (src/scenes/escape).

## 6. Config numbers

None is needed: the pull is a field of the source, and the caps are constants of the contract beside
MOVED_MOST: PARTICLES_MOST = 512 a source and 2,048 a picture, STATED starting numbers (4,096 triangles at
most, against budgets.rough.triangles 200,000; one draw call a source against drawCalls 100). If the lead
would rather have the pull or the caps in config/showcase.json, they are his to add: config/ is not mine.

## 7. What the rows would list

The torrents (numbers STATED by room waters from the bake's table): one part, two sources, pieces left and
right. box: the lip in each wall's face (left at z -18.3, 1.5 m wide; right at z -18.05, 1.0 m wide; both
2.5 to 3.0 m over the hall's floor); speed 2.066 and 2.015 m/s into the room; pull 9.81; lifeS 0.749;
perSecond 240 (about 180 alive each); surface torrent-water; bornTick the tick the escape begins; floorYM the
slot's surfaceYM.
The spray: one part, two sources at the torrents' feet on the rising surface (x -1.153 and 1.192, half
widths 1.15 and 0.9 m, at the slot's surfaceYM); speed upward about 1.5 m/s with scatter 1; pull 9.81; lifeS
0.4; perSecond 200 (about 80 alive each); surface foam. In all about 520 particles, 4 draw calls.
Each row of parts/PARTS.json: the part's id, its unit, built by code as particles with no file, its sources
by piece. Until the kind lands both stay the recorded stand-ins they are.

## 8. Order of the build

One branch, three commits, each with its red first: the contract and particles.ts with their node cases;
the drawer, info and the test scene with the standins cases and the page case; then, on the lead's word, the
hook line for the look. The scene's sources and the rows are room waters'.
