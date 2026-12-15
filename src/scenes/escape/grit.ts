// The grit that falls with the small debris of the escape (kit/03-METHOD.md, The escape: "The shaking is in the
// world, not only in the view: things rattle, grit falls, cracks run"; the lead's order EC-4 of Dec 14, 2026,
// point 3, on the ten rows of the plan O). At the tick the escape's system gives the cue of the small debris (E09)
// a short burst of grains begins at that cue's place, which lies beside the way and never over it
// (./system.ts, `debrisPlace`): one source of particles of the drawing contract (src/core/draw.ts, `Particles`),
// as the torrents are handed (./torrents.ts), and no new kind of thing. The grains are born in a flat square
// round the place, fall straight down by a pull and end at the floor of the way there, or at the water's sheet
// where it stands higher. Where a solid of the layout stands in the way of their fall (the place may lie at the
// face of a wall) the square is cut back to its greatest part that is free, so that no grain falls inside stone
// (`gritBoxOf`). And no grain is drawn within `clearOfEyesM` of the walker's eyes, seen from above, at any tick
// and at any height (the lead's ruling EC-6, point 1): a grain that would be nearer is left out for that tick,
// reckoned from the place of his head at that tick, which is read and never written. The burst falls on while he
// passes it. It is drawn only: no solid, no floor and no water is touched, nothing of the walker is
// moved (his view never answers: kit/02-SUBJECT.md row 376, kit/04-LOOK.md row 67), and no sound is made. Its look is a first pass, unjudged: it names the look's row loose-stone
// (config/look.json, the hand stone's row), the look draws its grains in that row's tone, and where the look answers the drawer reads them as a stand-in's no more
// (src/core/standins.ts, undrawnSources; the lead's rulings FF-97 and FF-99 of Dec 15, 2026).
//
// HOW IT IS HANDED. A source of the contract has no end of its own: it bears a grain every so often for as long as
// it is handed. A burst is therefore ONE source handed for `seconds` from the tick of its cue, and no more: one
// mesh of the drawer for each burst (the least a source can cost). Over the last `lifeSeconds` of the burst the
// side of its grains shrinks to nothing, so that the grains still in the air go small and are gone with the
// source; nothing is left hanging.
//
// WHOSE LIST IT RIDES IN. The escape's own list holds the torrents from the escape's first state on, and they
// have nearly all a list may have in the air (src/core/draw.ts, PARTICLES_MOST_LIST). So a burst rides in the
// list of the room it falls in (the heart, the flooded room, the hall of roots, the log run), which hands no
// other source. A folder's drawing is handed its own slot and no other, so the room's slot keeps a copy of the
// marks of the escape's slot, taken from the escape's slot as it stood a tick ago (`gritNext`), as the rooms keep
// the mark of a shudder (./shudder.ts): a burst is in the room's list from the tick after its cue.
//
// This file holds what the escape's system and the rooms' folders share: the numbers of the config, the mark of
// a burst, the source a mark is handed as, and where its grains are at a tick. It does not read the escape's
// system (the rooms' systems read this file, and the escape's system reads theirs).
import { NO_TURN, type DrawThing, type Particles } from '../../core/draw.ts';
import { PARTICLE_NUMBERS, particlesAt } from '../../core/particles.ts';
import type { TickContext, Vec3 } from '../../walk/contract.ts';
import type { WalkSources } from '../../walk/sources.ts';
import { kept, METHOD, partId, type OwnPart } from '../logrun/blockout.ts';
import { UNIT } from './way.ts';

/** The numbers of the grit: `units.escape.build.grit`. */
export interface GritNumbers {
  /** How long a burst is handed from the tick of its cue, in seconds. */
  seconds: number;
  /** How many grains are born a second. */
  perSecond: number;
  /** How long a grain is drawn, in seconds: the time of its fall. */
  lifeSeconds: number;
  /** Half the side of the square the grains are born in, in metres, seen from above. */
  boxM: number;
  /** The side of a grain, in metres. */
  sizeM: number;
  /** The pull on a grain, in metres a second squared. */
  pullMps2: number;
  /** How far a grain's own speed strays on each axis, in metres a second. */
  scatterMps: number;
  /** The round about the walker's eyes, seen from above, in which no grain is drawn: its distance in metres. */
  clearOfEyesM: number;
}

const KEYS: (keyof GritNumbers)[] = ['seconds', 'perSecond', 'lifeSeconds', 'boxM', 'sizeM', 'pullMps2', 'scatterMps', 'clearOfEyesM'];

/** The numbers of the grit by their names in the config, for a test that reads the block. */
export const gritKeys: readonly (keyof GritNumbers)[] = KEYS;

/**
 * The block of the config, or nothing where the config has none: then no grit falls (the lead's order EC-4, rider
 * (a): "without them the grit is off"). A block that is there is held to its notes: every number a number, all
 * above zero but the stray, which may be nought.
 */
export function gritOf(sources: WalkSources): GritNumbers | undefined {
  return kept(sources, 'escape/the grit', () => {
    const block = (sources.config.units as unknown as Record<string, { build?: { grit?: GritNumbers } }>)[UNIT]?.build?.grit;
    if (block === undefined) return undefined;
    for (const key of KEYS) {
      if (typeof block[key] !== 'number' || !Number.isFinite(block[key]) || block[key] < 0) throw new Error(`The escape's grit: units.escape.build.grit.${key} is no number of nought or more.`);
      if (key !== 'scatterMps' && !(block[key] > 0)) throw new Error(`The escape's grit: units.escape.build.grit.${key} is to be above zero.`);
    }
    return block;
  });
}

/** The part of the grit: the id its sources are handed under, its name in plain words and the heading it is made under. */
export const GRIT_NAME = 'Grit with the small debris';
export const grit: OwnPart = { part: partId(UNIT, GRIT_NAME), name: GRIT_NAME, method: METHOD.breaks };

/**
 * The name of the surface a grain asks the look for: loose-stone, a row of stone the look file already holds (the
 * hand stone's row, set by the hands' builder), so the look draws the grains by a line of its own in that row's
 * tone (src/world/flying.ts). A first pass, unjudged: the row is not the grit's own, its tone is not judged for the
 * grit, and the grit moves with it where that row is tuned (the lead's rulings FF-97 and FF-99 of Dec 15, 2026).
 * Under a name no row of the look bears, and before a drawer handed no look, the grains read as a stand-in's still.
 */
export const GRIT_SURFACE = 'loose-stone';

/** The pieces a burst is handed as: two names, so that two bursts stand in one list, and no more than two. */
export const GRIT_PIECES: readonly string[] = ['first', 'second'];

/**
 * The mark of one burst: the tick of its cue; the unit of the room it falls in; the place of the cue, which the
 * grains are born round; its seed, the draw of the stream of its run (./system.ts, `owedBy`); the piece it is
 * handed as; the part of the square its grains are born in, from the place, seen from above (`gritBoxOf`: the
 * least x, the least z, the greatest x, the greatest z); and the height it ends at as the tick has it: the floor
 * of the way under the place, or the top of the water's sheet there where that stands higher. In a room's slot it
 * bears as well the place of the walker's head at the slot's tick, seen from above (x and z): the middle of the
 * round its grains are left out of (`gritNext`). The escape's own slot, which draws no grit, bears no such place.
 */
export interface Grit { tick: number; unit: string; p: Vec3; seed: number; piece: string; box: GritBox; endYM: number; eyes?: [number, number] }

/** A part of the square round a cue's place, seen from above, in metres from the place: the least x, the least z, the greatest x, the greatest z. */
export type GritBox = [number, number, number, number];

/** The marks of a slot, the oldest first; none while no burst falls (the key `grit` is then absent). The key is read here and written by `withGritMarks` alone. */
export const gritsOf = (slot: unknown): readonly Grit[] => (slot as { grit?: Grit[] } | undefined | null)?.grit ?? [];

/** The whole ticks a burst is handed for. */
export const gritTicks = (numbers: GritNumbers, tickHz: number): number => Math.max(1, Math.round(numbers.seconds * tickHz));

/** How many grains one burst has in the air at once, at most: what it bears a second times the life of one. */
export const gritInTheAir = (numbers: GritNumbers): number => numbers.perSecond * numbers.lifeSeconds;

/** How far from the place of its cue a grain can be, seen from above, along each axis: half the square's side and the furthest it strays in its life. */
export const gritReachM = (numbers: GritNumbers): number => numbers.boxM + numbers.scatterMps * numbers.lifeSeconds;

/**
 * Whether the grit fits beside the way (the plan O, row 3): the furthest corner of the square its grains can be
 * in is no further from the place of its cue than `besideM`, how far that place lies off the way's line, less
 * half a body's width. Then no grain falls over the way's line or within half a body of it, however the way
 * turns. Where it does not fit no burst is born.
 */
export const gritFits = (numbers: GritNumbers, besideM: number, bodyWidthM: number): boolean => Math.hypot(gritReachM(numbers), gritReachM(numbers)) <= besideM - bodyWidthM / 2 + 1e-12;

/** How high over the place a grain can rise by its own stray before the pull has it, in metres. */
export const gritRiseM = (numbers: GritNumbers): number => (numbers.pullMps2 > 0 ? Math.min(numbers.scatterMps * numbers.lifeSeconds, (numbers.scatterMps * numbers.scatterMps) / (2 * numbers.pullMps2)) : numbers.scatterMps * numbers.lifeSeconds);

/** How many cells a side the square a burst's grains can be in is cut into where it is held against the solids. */
export const GRIT_CELLS = 8;

/**
 * The part of the square the grains of a burst are born in, or nothing where no part of it is free. The square
 * the grains can be in (`gritReachM` to each side of the place) is cut into `GRIT_CELLS` cells a side; `near`
 * says of a point, given from the place, whether a solid stands within so many metres of it over the heights of
 * the fall, and a cell is free where none stands within half its diagonal of its middle: then none stands in the
 * cell. Of the upright rectangles of free cells that are at least twice a grain's stray wide each way, the
 * greatest is taken (of two as great the one whose middle lies nearer the place, then the first found); the
 * grains are born in it less the stray on every side, so that none strays out of it. With nothing in the way it
 * is the whole square, `boxM` to each side.
 */
export function gritBoxOf(numbers: GritNumbers, near: (dx: number, dz: number, withinM: number) => boolean): GritBox | null {
  const reach = gritReachM(numbers);
  const stray = reach - numbers.boxM;
  const cell = (2 * reach) / GRIT_CELLS;
  const half = Math.hypot(cell, cell) / 2;
  const middle = (i: number): number => (i + 0.5) * cell - reach;
  const free: boolean[][] = [];
  for (let i = 0; i < GRIT_CELLS; i += 1) { free.push([]); for (let j = 0; j < GRIT_CELLS; j += 1) free[i].push(!near(middle(i), middle(j), half)); }
  const least = Math.max(1, Math.ceil((2 * stray) / cell - 1e-9));
  let best: { cells: number; off: number; at: [number, number, number, number] } | null = null;
  for (let i0 = 0; i0 < GRIT_CELLS; i0 += 1) for (let j0 = 0; j0 < GRIT_CELLS; j0 += 1) {
    for (let i1 = i0; i1 < GRIT_CELLS; i1 += 1) {
      // A row of cells that is not free ends every rectangle from this corner that would hold it.
      let j1 = j0;
      while (j1 < GRIT_CELLS && free.slice(i0, i1 + 1).every((column) => column[j1])) j1 += 1;
      for (let j = j0; j < j1; j += 1) {
        if (i1 - i0 + 1 < least || j - j0 + 1 < least) continue;
        const cells = (i1 - i0 + 1) * (j - j0 + 1);
        const off = Math.hypot((middle(i0) + middle(i1)) / 2, (middle(j0) + middle(j)) / 2);
        if (best === null || cells > best.cells || (cells === best.cells && off < best.off - 1e-9)) best = { cells, off, at: [i0, j0, i1, j] };
      }
    }
  }
  if (best === null) return null;
  const [i0, j0, i1, j1] = best.at;
  const from = (i: number): number => (i === 0 ? 0 - numbers.boxM : i * cell - reach + stray);
  const to = (i: number): number => (i === GRIT_CELLS - 1 ? numbers.boxM : (i + 1) * cell - reach - stray);
  const box: GritBox = [from(i0), from(j0), to(i1), to(j1)];
  // A rectangle just as wide as twice the stray leaves a line to be born on, and never less.
  if (box[2] < box[0]) box[0] = box[2] = (box[0] + box[2]) / 2;
  if (box[3] < box[1]) box[1] = box[3] = (box[1] + box[3]) / 2;
  return box;
}

const sameMark = (a: Grit, b: Grit): boolean => a.tick === b.tick && a.unit === b.unit && a.seed === b.seed && a.piece === b.piece && a.endYM === b.endYM && a.p[0] === b.p[0] && a.p[1] === b.p[1] && a.p[2] === b.p[2] && a.box.every((v, i) => v === b.box[i]) && a.eyes?.[0] === b.eyes?.[0] && a.eyes?.[1] === b.eyes?.[1];

/** A slot with the marks written in, or without the key where there is none; the slot itself where it bears them already. */
export function withGritMarks<S>(slot: S, marks: readonly Grit[]): S {
  const has = gritsOf(slot);
  if (has.length === marks.length && marks.every((m, i) => sameMark(m, has[i])) && (marks.length > 0 || (slot as { grit?: Grit[] } | undefined | null)?.grit === undefined)) return slot;
  const { grit: _was, ...rest } = slot as S & { grit?: Grit[] };
  return (marks.length > 0 ? { ...rest, grit: marks.map((m) => ({ tick: m.tick, unit: m.unit, p: [m.p[0], m.p[1], m.p[2]] as Vec3, seed: m.seed, piece: m.piece, box: [m.box[0], m.box[1], m.box[2], m.box[3]] as GritBox, endYM: m.endYM, ...(m.eyes ? { eyes: [m.eyes[0], m.eyes[1]] as [number, number] } : {}) })) } : rest) as S;
}

/** The slot without its marks: after a set-back no burst falls. */
export const gritOff = <S>(slot: S): S => withGritMarks(slot, []);

/**
 * The marks of the escape's slot after a tick (./system.ts, `eventCuesNext`). `was` are the marks before; `unit`
 * is the unit of the room of the slot's state, or nothing outside the rooms; `born` are the places of the small
 * debris given in this tick, each with the draw of its run; `endYM` gives the height a burst ends at as the tick
 * has the water; `solidNear` says whether a solid stands within so many metres of a point, seen from above,
 * between two heights. A mark is kept while its burst is handed, in its own room alone; a burst is born at each
 * place given, where the grit fits beside the way and a part of its square is free of solids (`gritBoxOf`); and
 * of more than two the oldest go. Where the walker stands says nothing here: the grains near his eyes are left
 * out as they are drawn (`gritNext`, `gritSource`). With no numbers there is no mark.
 */
export function gritMarksNext(numbers: GritNumbers | undefined, was: readonly Grit[], at: { tick: number; tickHz: number; unit: string | undefined; bodyWidthM: number; besideM: number }, born: readonly { p: Vec3; seed: number }[], endYM: (p: Vec3) => number, solidNear: (x: number, z: number, withinM: number, lowYM: number, highYM: number) => boolean): Grit[] {
  if (numbers === undefined) return [];
  const whole = gritTicks(numbers, at.tickHz);
  let marks = was.filter((m) => m.unit === at.unit && at.tick - m.tick < whole);
  if (at.unit !== undefined && gritFits(numbers, at.besideM, at.bodyWidthM)) {
    for (const one of born) {
      const end = endYM(one.p);
      const box = gritBoxOf(numbers, (dx, dz, withinM) => solidNear(one.p[0] + dx, one.p[2] + dz, withinM, end, one.p[1] + gritRiseM(numbers)));
      if (box === null) continue;
      if (marks.length >= GRIT_PIECES.length) marks = marks.slice(marks.length - GRIT_PIECES.length + 1);
      const piece = GRIT_PIECES.find((name) => !marks.some((m) => m.piece === name))!;
      marks = [...marks, { tick: at.tick, unit: at.unit, p: [one.p[0], one.p[1], one.p[2]], seed: one.seed, piece, box, endYM: end }];
    }
  }
  return marks.map((m) => { const end = endYM(m.p); return end === m.endYM ? m : { ...m, endYM: end }; });
}

/**
 * A room's slot after a tick, with the marks of the bursts that fall in it: those of the escape's slot as it
 * stood a tick ago (so that the order of the systems says nothing) that are of this room and still handed at
 * this tick, each with the place of the walker's head as this tick moved him, seen from above: the round about
 * it is kept clear of grains as the slot is drawn, so that a frame is drawn from its own state alone. The head
 * is read and nothing of the walker is written. A mark the escape's slot has lost (a run of another room, the
 * round door, a set-back) is gone from the room's the tick after.
 */
export function gritNext<S>(slot: S, unit: string, tick: Pick<TickContext, 'tick' | 'before' | 'world' | 'walker'>): S {
  const sources = tick.world.sources;
  const numbers = gritOf(sources);
  const from = gritsOf(tick.before.slots[UNIT]);
  if (numbers === undefined || from.length === 0) return gritOff(slot);
  const whole = gritTicks(numbers, sources.config.clock.tickHz);
  const eyes: [number, number] = [tick.walker.head.p[0], tick.walker.head.p[2]];
  return withGritMarks(slot, from.filter((m) => m.unit === unit && tick.tick - m.tick < whole).map((m) => ({ ...m, eyes })));
}

/**
 * The source a mark is handed as at a tick, or nothing where its burst is not handed then (before its cue, and
 * from `seconds` after it). The grains are born in the mark's part of the flat square round the place, at the place's height, with
 * no speed but their own stray, and are pulled down; one under `endYM` is not drawn. Over the last `lifeSeconds`
 * of the burst the side of a grain shrinks evenly toward nothing. Where the mark bears the place of the walker's
 * head, the round of `clearOfEyesM` about it is kept clear: a grain inside it is left out at this tick.
 */
export function gritSource(numbers: GritNumbers, tickHz: number, mark: Grit, tick: number): Particles | null {
  const whole = gritTicks(numbers, tickHz);
  const age = tick - mark.tick;
  if (!(age >= 0) || age >= whole) return null;
  const fade = Math.max(1, Math.min(whole, Math.round(numbers.lifeSeconds * tickHz)));
  const share = Math.min(1, (whole - age) / fade);
  return {
    is: 'particles', part: grit.part, unit: UNIT, standIn: false, piece: mark.piece,
    pose: { p: [mark.p[0], mark.p[1], mark.p[2]], q: [...NO_TURN] },
    box: { min: [mark.box[0], 0, mark.box[1]], max: [mark.box[2], 0, mark.box[3]] },
    speed: [0, 0, 0], scatter: numbers.scatterMps, pull: numbers.pullMps2, perSecond: numbers.perSecond, lifeS: numbers.lifeSeconds,
    sizeM: numbers.sizeM * share, surface: GRIT_SURFACE, seed: mark.seed, bornTick: mark.tick, floorYM: mark.endYM,
    ...(mark.eyes ? { clearOf: { at: [mark.eyes[0], mark.eyes[1]] as [number, number], withinM: numbers.clearOfEyesM } } : {}),
  };
}

/** The sources of a slot's marks at a tick, in the marks' order: none where the config has no grit. */
export function gritSources(sources: WalkSources, slot: unknown, tick: number): Particles[] {
  const numbers = gritOf(sources);
  const marks = gritsOf(slot);
  if (numbers === undefined || marks.length === 0) return [];
  const hz = sources.config.clock.tickHz;
  return marks.flatMap((mark) => { const source = gritSource(numbers, hz, mark, tick); return source ? [source] : []; });
}

/**
 * A room's list of things to draw with the bursts of its slot after them: every thing of the list as it is, in
 * its order, and then one source for each burst handed at the tick. While the slot bears no mark the list is
 * handed on as it is.
 */
export function withGrit(list: readonly DrawThing[], slot: unknown, tick: number, world: { sources: WalkSources }): DrawThing[] {
  const more = gritSources(world.sources, slot, tick);
  return more.length === 0 ? (list as DrawThing[]) : [...list, ...more];
}

/** Where the grains of a source are at a tick, as the drawer reckons them (src/core/particles.ts): the place of each, the oldest first. */
export function grainsAt(source: Particles, tick: number, tickHz: number): Vec3[] {
  const numbers = particlesAt(source, tick, tickHz);
  const out: Vec3[] = [];
  for (let i = 0; i < numbers.length; i += PARTICLE_NUMBERS) out.push([numbers[i], numbers[i + 1], numbers[i + 2]]);
  return out;
}
