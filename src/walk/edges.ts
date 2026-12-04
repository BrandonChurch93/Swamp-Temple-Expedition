// The lists off the edges of the dry ways (kit/addenda/013-the-alligator-gives-way-the-boat-is-not-left.md,
// rule 4; the lead's note of Dec 3, 2026, 11:53 PM MT, point 5): "On the platform, the boardwalk and the causeway:
// lists that press off each edge of the platform, and off each side of the deck and of the paved way at three or
// more places along it, for 10 s each. The deck's end is not among them: the way down and the fall are there."
//
// Which floors they are is read, not named: the floors of the ground that the path of world/layout.json runs
// flat on over a bed that is off the walk (`noFloor` under a unit's `build`), each wide enough to stand on with
// the whole body. The platform is the one the way off the first boat leads onto: its four edges are pressed from its
// middle. Every other one is pressed off both its long sides; those that lie at one height are one way, and a way
// of fewer floors than the least count of lists (`walk.build.freeWalkers`) gets its places spread along each
// floor until they are that many. A list is made at the nearest preset of the table (a unit's or a set-back's)
// from which a walker comes to the place straight, as every walk begins or as it begins again behind a set-back.
//
// Every number is read from the config, the layout and the state.
import { deckUnder, glideIn } from './boats.ts';
import type { BoxShape, Floor, World } from './contract.ts';
import { REACHED_M } from './drive.ts';
import { bedsOff, Driven, freeFigures, type FreeList } from './free.ts';
import { inside, topOf, turned } from './geometry.ts';
import { floorAt, makeState, setBackPresets } from './state.ts';
import { allStates } from './table.ts';

/** A place or a way of the plan: x and z. */
type Plan = readonly [number, number];

/** A list off an edge: the floor he presses from, the place on it he goes to first, and the way he presses. */
export interface EdgeList extends FreeList {
  what: 'platform' | 'side';
  floor: Floor & { shape: BoxShape };
  place: Plan;
  way: Plan;
}

type BoxFloor = Floor & { shape: BoxShape };

/** The floor of the ground at a place of the plan: of the boxes at the highest top there that no fall ends on, the widest. */
function floorOn(world: World, p: Plan): BoxFloor | null {
  const top = floorAt(world.ground, p[0], p[1]);
  if (top === null) return null;
  const at = world.ground.floors.filter((f): f is BoxFloor => f.shape.kind === 'box' && !f.fall && inside(f.shape, p[0], p[1]) && Math.abs(topOf(f.shape) - top) <= REACHED_M);
  return at.length === 0 ? null : at.reduce((a, b) => (b.shape.size[0] * b.shape.size[2] > a.shape.size[0] * a.shape.size[2] ? b : a));
}

/** The dry floors the path crosses over a bed that is off the walk, in the path's order: each once. */
export function edgeFloors(world: World): BoxFloor[] {
  const beds = bedsOff(world);
  const body = world.sources.config.walk.bodyWidthM;
  const path = world.sources.layout.areas.flatMap((a) => a.path.map((p) => p.p));
  const out: BoxFloor[] = [];
  for (let i = 0; i + 1 < path.length; i++) {
    const mid: Plan = [(path[i][0] + path[i + 1][0]) / 2, (path[i][2] + path[i + 1][2]) / 2];
    if (!beds.some((b) => inside(b.shape, mid[0], mid[1]))) continue;
    const floor = floorOn(world, mid);
    if (!floor || Math.min(floor.shape.size[0], floor.shape.size[2]) < body) continue;
    // The path runs flat on it, at its height: a stretch that rises or drops is a way onto a floor (off a boat, down a flight), no way of its own.
    if (Math.abs(path[i][1] - topOf(floor.shape)) > REACHED_M || Math.abs(path[i + 1][1] - topOf(floor.shape)) > REACHED_M) continue;
    if (!out.some((f) => f.id === floor.id)) out.push(floor);
  }
  return out;
}

interface Start { preset: string; at: Plan }

const startsBy = new WeakMap<World, Start[]>();

/** The presets of the table a list can be made at: each unit's and each set-back's, with where its walker stands. */
function startsOf(world: World): Start[] {
  let starts = startsBy.get(world);
  if (starts) return starts;
  const seed = world.sources.config.seed;
  const units = [...new Set(allStates(world.table).map((s) => s.unit))];
  starts = [...units, ...setBackPresets(world).map((p) => p.name)].map((preset) => {
    const feet = makeState(world, seed, preset).walker.feet;
    return { preset, at: [feet[0], feet[2]] as Plan };
  });
  startsBy.set(world, starts);
  return starts;
}

/** A walker made at a preset who has come onto the ground: a floor that moves under him has come to its rest, and he has stepped off it along the path. */
function landed(world: World, preset: string): Driven | null {
  const d = new Driven(world, makeState(world, world.sources.config.seed, preset));
  if (deckUnder(world, d.state) === undefined) return d;
  const glide = glideIn(world);
  if (glide.preset !== preset) return null;
  d.stand(glide.ticks);
  const next = world.sources.layout.areas.find((a) => a.unit === preset)?.path.map((p): Plan => [p.p[0], p.p[2]]).find((p) => floorOn(world, p) !== null);
  return next && d.to(next, false) ? d : null;
}

/** How many of the presets nearest a place are tried for it. */
const TRIED = 3;

/** A walker who stands at a place of a floor, or as near to it on that floor as he comes from the nearest presets. */
function comeTo(world: World, floor: BoxFloor, place: Plan): { d: Driven; preset: string } {
  const far = (s: Start): number => Math.hypot(s.at[0] - place[0], s.at[1] - place[1]);
  const nearest = [...startsOf(world)].sort((a, b) => far(a) - far(b)).slice(0, TRIED);
  let short: { d: Driven; preset: string } | null = null;
  for (const start of nearest) {
    const d = landed(world, start.preset);
    if (!d) continue;
    const came = d.to(place, false);
    const [x, y, z] = d.state.walker.feet;
    const on = inside(floor.shape, x, z) && Math.abs(topOf(floor.shape) - y) <= REACHED_M;
    if (came && on) return { d, preset: start.preset };
    if (on && short === null) short = { d, preset: start.preset };
  }
  if (short) return short;
  throw new Error(`The lists off the edges: from none of the presets ${nearest.map((s) => `\`${s.preset}\``).join(', ')} does a walker come onto "${floor.id}" toward x ${place[0]}, z ${place[1]}.`);
}

/**
 * The lists off the edges (rule 4): four off the platform, one over each edge from its middle; and off both long
 * sides of every other floor of `edgeFloors`, at its places. Each presses on for the press of rule 4.
 */
export function edgeLists(world: World): EdgeList[] {
  const figures = freeFigures(world);
  const seed = world.sources.config.seed;
  const reach = figures.pressTicks * world.sources.config.walk.runSpeedMps * world.tickSeconds;
  const floors = edgeFloors(world);
  // The platform: the floor of the ground the way off the first boat leads onto.
  const first = world.table.first.split('.')[0];
  const onto = world.sources.layout.areas.find((a) => a.unit === first)?.path.map((p): Plan => [p.p[0], p.p[2]]).map((p) => floorOn(world, p)).find((f) => f !== null);
  const platform = floors.find((f) => f.id === onto?.id);
  if (!platform) throw new Error(`The lists off the edges: the path of \`${first}\` comes onto no floor of the ground over a bed that is off the walk.`);
  const out: EdgeList[] = [];
  const pressed = (what: EdgeList['what'], floor: BoxFloor, place: Plan, way: Plan, name: string): void => {
    const { d, preset } = comeTo(world, floor, place);
    const [x, , z] = d.state.walker.feet;
    d.press([x + way[0] * reach, z + way[1] * reach], figures.pressTicks);
    out.push({
      name: `edges/press/${floor.id}/${name}`, group: 'edges', kind: 'press', gait: 'walk', seed, preset, inputs: d.inputs,
      firstDownTick: d.firstDownTick, firstWetTick: d.firstWetTick, setBackTick: d.setBackTick, what, floor, place, way,
    });
  };
  const axes = (f: BoxFloor): { across: Plan; along: Plan; lengthM: number } => {
    const [ux, uz] = [turned(1, 0, f.shape.turnYDeg), turned(0, 1, f.shape.turnYDeg)];
    return f.shape.size[2] >= f.shape.size[0] ? { across: ux, along: uz, lengthM: f.shape.size[2] } : { across: uz, along: ux, lengthM: f.shape.size[0] };
  };
  const middle = (f: BoxFloor): Plan => [f.shape.centre[0], f.shape.centre[2]];
  {
    const { across, along } = axes(platform);
    for (const [name, way] of [['across-', [-across[0], -across[1]]], ['across+', across], ['along-', [-along[0], -along[1]]], ['along+', along]] as const) {
      pressed('platform', platform, middle(platform), way, name);
    }
  }
  const sides = floors.filter((f) => f.id !== platform.id);
  for (const floor of sides) {
    // The floors at its height are one way: its places are as many as bring that way to the least count.
    const together = sides.filter((f) => Math.abs(topOf(f.shape) - topOf(floor.shape)) <= REACHED_M).length;
    const places = Math.max(1, Math.ceil(figures.atLeast / together));
    const { across, along, lengthM } = axes(floor);
    for (let k = 1; k <= places; k++) {
      const alongM = (k / (places + 1) - 0.5) * lengthM;
      const place: Plan = [floor.shape.centre[0] + along[0] * alongM, floor.shape.centre[2] + along[1] * alongM];
      pressed('side', floor, place, [-across[0], -across[1]], `${k}/across-`);
      pressed('side', floor, place, across, `${k}/across+`);
    }
  }
  return out;
}
