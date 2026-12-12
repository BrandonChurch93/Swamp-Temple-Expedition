# The particle kind, second pass: a short plan (note n4232, end list item 9)

Written 7:14 PM MT, Dec 11, by engine_builder, for the lead's ruling. Nothing of it is built. Read from main 13767c9c2.

**Where it stands (read in the code).** A source (`Particles`, src/core/draw.ts) is plain data. Where its particles
are at a tick is one pure function (src/core/particles.ts). The drawer lays one mesh a source: a flat square a
particle, turned to the eyes, one size, at most 512 a source. Without a look one tint; with the look a plain lit
tone, each square lit as a flat face (src/world/flying.ts). The escape hands four sources; the row is a stand-in.
Hard-edged squares of one size do not read as water: that is what this pass is for.

**1. What it draws.** One kind, three forms, by one new field of a source that may be left out (`form`):
- `drop`: today's square. Left out means this, so no source of today changes by a byte.
- `streak`, the torrents through the side walls: a particle is a strip laid along its own speed at that tick
  (its length the speed times a number of the source), soft across. Many overlap into the body of a fall.
- `puff`, spray and foam: a soft round patch that grows from its size by a number of the source over its life
  and fades out. Foam is a puff with no pull, born on the water's line and held at the water's height.
The soft edge and the fade are alpha, reckoned in the shader from the corner's place in its square: no picture
file. Soft things must be drawn far to near: the drawer sorts each source's particles by depth along the eyes.

**2. Light by the groups.** As today the look's line dresses the mesh for a sample and lights it by where it
flies: the lights of its room's group, or sun and sky outside, with the air over it by depth. New from the
engine: each corner carries the normal of a round body (a puff is lit as a ball, a streak as a rod) and how much
of its life is spent. New in the look: its material reads the alpha. Without a look: the flat tint times alpha.

**3. The same frame alone and in a run.** Nothing is kept between pictures. Places, speeds, sizes and order come
from the source, the tick and the eyes alone; the mesh is filled whole for each picture, as today. The sort is a
pure function, ties broken by the particle's number. The places stay free of sine and root. One open point for
the lead: a streak's width needs one square root in the picture's triangles (not in the state, not in a take).

**4. Cost at the film tier: UNKNOWN.** Known of today's kind, by reading: one draw call a source, two triangles
a particle, four sources at the torrents with at most 1,024 in the air. The new cost is blended overlap and the
sort. The build's first number: seconds a frame at the film tier at the hall of roots, with the sources and
without, by code. Proposed cap: 5 percent of the frame's seconds; over it, the fallback.

**5. What the page plays.** The same sources at the page's tick in every mode and at every tier, as today; the
list does not change with the tier. The interface goes on saying how many fly. A headset draws them in the
session's own draw, soft edge included.

**6. Tests, additions only.** src/core/particles.test.ts: the speed at a tick and the order are pure; a `drop`
gives today's triangles byte for byte. tests/core/page.test.mjs, part world.particles, one added case (slow
file: page.test.mjs): a streak and a puff of the small world are the same bytes alone, in a run and out of order,
are the part's own pixels, and hold more than one tone. The look's own file: tests/world/flying-water.test.ts.

**7. What it touches, and whose.** Engine: src/core/draw.ts (new fields that may be left out), particles.ts,
standins.ts, look-hook.ts; the register's kept sum of draw.ts is made again by the parts command. Look builder:
src/world/flying.ts and index.ts (alpha, the round normal). Room waters: src/scenes/escape/torrents.ts, the
numbers under units.escape.build.torrents, and new sources for the rising water's spray and foam. The row's word
is the parts command's and the lead's. Order: engine, then look, then room waters, each its own batch.

**8. Fallback.** First: round dots and strips cut out by alpha with no blending and no sort; still round, still
lit. Second: today's squares stay, the row stays a stand-in, and the fall's body is the made file's sheet, as
now. Neither takes anything a walker can do.
