// The school of small fish of the flooded room (kit/02-SUBJECT.md, the creatures' table, Small fish: "about 35 to
// 40 in one school"; "The school turns together under the surface. Fish scatter from the walker's hand."; picture
// 10): one fish as a shape (./fish-shape.ts), drawn many times by seed. This file makes the list: how many, how
// long each, where each lies in the school's own frame, which way it heads, and its small sway as it swims in place.
//
// What is here and what is not (the deputy's note n3061 of Dec 7, 2026): the shape and the school's list are the
// creatures'; where the school swims in the room and how it parts before a hand is the walk's; its colour under
// the water is the look's. So nothing here reads the room, the walker or the state, and nothing here is a system:
// the list is a function of a seed, and a fish's pose a function of the list and a tick. It draws from no stream of
// the world (a stream of its own, by the seed handed in), so no take moves by it.
//
// The school's own frame: metres, +y up, its heading along +z (a built model's front, src/core/draw.ts), its
// middle at the origin. Whoever places the school hands its pose in the frame of world/layout.json.
import type { BuiltModel } from '../core/draw.ts';
import { Stream } from '../core/random.ts';
import type { Pose, Quat, Vec3, World } from '../walk/contract.ts';
import type { SmallCreature } from '../walk/sources.ts';
import data from './fish.json';
import { nodeOf, shapeNumbers } from './fish-shape.ts';
import { add, quatAbout, quatTimes, turned } from './math.ts';

/** The fish's name in the config's list of small creatures (`creatures.small`): the handle its row is found by. */
export const SMALL_FISH = 'small fish';

/** The school's numbers, as ./fish.json keeps them. */
export interface SchoolNumbers {
  countLeast: number;
  countMost: number;
  lengthLeastM: number;
  lengthMostM: number;
  sizes: number;
  longM: number;
  wideM: number;
  highM: number;
  apartLengths: number;
  apartAcrossLengths: number;
  tries: number;
  yawSpreadDegrees: number;
  pitchSpreadDegrees: number;
  swayDegrees: number;
  swayHz: number;
}

/** One fish of a school: which length of the file's it is, where its middle lies in the school's frame, and how it heads. */
export interface FishOf {
  index: number;
  /** The number of its length, 0 the shortest: the node of the file it is drawn from (./fish-shape.ts, nodeOf). */
  size: number;
  lengthM: number;
  at: Vec3;
  /** Its own heading off the school's, about +y, and how far its nose rises, in degrees. */
  yawDegrees: number;
  riseDegrees: number;
  /** Where in its sway it is at tick 0, as a share of one sway. */
  phase01: number;
}

/** One fish as it is drawn at a tick: its label among the school, the node of the file, and its pose. */
export interface FishDrawn { piece: string; node: string; pose: Pose }

const fault = (key: string, why: string): Error => new Error(`src/creatures/fish.json, school.${key}: ${why}.`);

/** The school's numbers, each checked as it is read: a number no school can be laid from stops here, by its name. */
export function schoolNumbers(from: unknown = data.school): SchoolNumbers {
  const s = from as SchoolNumbers;
  const over0 = (key: keyof SchoolNumbers): void => { if (typeof s[key] !== 'number' || !Number.isFinite(s[key]) || !(s[key] > 0)) throw fault(key, `${String(s[key])} is no number over 0`); };
  const whole = (key: keyof SchoolNumbers): void => { over0(key); if (!Number.isInteger(s[key])) throw fault(key, `${s[key]} is no whole number`); };
  const from0 = (key: keyof SchoolNumbers): void => { if (typeof s[key] !== 'number' || !Number.isFinite(s[key]) || s[key] < 0) throw fault(key, `${String(s[key])} is no number from 0`); };
  whole('countLeast'); whole('countMost'); whole('sizes'); whole('tries');
  over0('lengthLeastM'); over0('lengthMostM'); over0('longM'); over0('wideM'); over0('highM'); over0('apartLengths'); over0('apartAcrossLengths');
  from0('yawSpreadDegrees'); from0('pitchSpreadDegrees'); from0('swayDegrees'); from0('swayHz');
  if (s.countMost < s.countLeast) throw fault('countMost', 'the most is not under the least');
  if (s.lengthMostM < s.lengthLeastM) throw fault('lengthMostM', 'the longest is not under the shortest');
  if (s.sizes < 2 && s.lengthMostM > s.lengthLeastM) throw fault('sizes', 'two lengths need two sizes at least');
  return s;
}

/** The lengths the file holds, shortest first, in metres: equal steps from the least to the most. */
export function lengthsM(numbers: SchoolNumbers = schoolNumbers()): number[] {
  return Array.from({ length: numbers.sizes }, (_, size) => numbers.lengthLeastM + (numbers.sizes > 1 ? ((numbers.lengthMostM - numbers.lengthLeastM) * size) / (numbers.sizes - 1) : 0));
}

/** The config's row of the small fish: its name, the area it lives in and what it does. A config without the row stops here. */
export function fishRow(world: Pick<World, 'sources'>): SmallCreature {
  const row = world.sources.config.creatures.small.find((small) => small.name === SMALL_FISH);
  if (!row) throw new Error(`config/showcase.json, creatures.small: no row named "${SMALL_FISH}".`);
  return row;
}

/**
 * The school of a seed: the same seed gives the same school, to the last number. Each fish is laid where, of the
 * places the seed offers it, it lies furthest from the fish laid before it. Two fish are clear of one another by
 * `clearOf`: a fish is long and thin, so another may lie close over or beside it and not close before or behind it
 * (`apartLengths` along the heading, `apartAcrossLengths` across it and up). A school that cannot keep it stops, by
 * the number's name.
 */
export function schoolOf(seed: number, numbers: SchoolNumbers = schoolNumbers()): FishOf[] {
  const stream = new Stream(seed, `creatures/${SMALL_FISH}`);
  const lengths = lengthsM(numbers);
  const half: Vec3 = [numbers.wideM / 2, numbers.highM / 2, numbers.longM / 2];
  // How clear two middles are of one another: 1 where they are just clear, each distance in its own least.
  const least: Vec3 = [numbers.apartAcrossLengths * numbers.lengthMostM, numbers.apartAcrossLengths * numbers.lengthMostM, numbers.apartLengths * numbers.lengthMostM];
  const clearOf = (p: Vec3, q: Vec3): number => Math.hypot((p[0] - q[0]) / least[0], (p[1] - q[1]) / least[1], (p[2] - q[2]) / least[2]);
  const offered = (): Vec3 => {
    // A point of a ball, evenly: of a cube's points the first that lies in the ball.
    for (;;) {
      const p: Vec3 = [stream.range(-1, 1), stream.range(-1, 1), stream.range(-1, 1)];
      if (p[0] * p[0] + p[1] * p[1] + p[2] * p[2] <= 1) return [p[0] * half[0], p[1] * half[1], p[2] * half[2]];
    }
  };
  const count = stream.int(numbers.countLeast, numbers.countMost);
  const school: FishOf[] = [];
  for (let index = 0; index < count; index += 1) {
    const size = stream.int(0, numbers.sizes - 1);
    let at: Vec3 = [0, 0, 0];
    let clear = -1;
    // The places the seed offers it; more of them, up to the school's count times as many, while none is clear of the others.
    for (let tried = 0; tried < numbers.tries || (clear < 1 && tried < numbers.tries * count); tried += 1) {
      const p = offered();
      const nearest = school.reduce((best, other) => Math.min(best, clearOf(p, other.at)), Infinity);
      if (nearest > clear) { clear = nearest; at = p; }
    }
    if (clear < 1) throw fault('apartLengths', `fish ${index} of seed ${seed} finds no place clear of the others in the school's room`);
    school.push({ index, size, lengthM: lengths[size], at, yawDegrees: numbers.yawSpreadDegrees * stream.bell(), riseDegrees: numbers.pitchSpreadDegrees * stream.bell(), phase01: stream.next() });
  }
  return school;
}

/** A fish's turn in the school's frame at a tick: its own heading with its sway, then its nose's rise. */
function turnAt(fish: FishOf, tick: number, tickHz: number, numbers: SchoolNumbers): Quat {
  const sway = numbers.swayDegrees * Math.sin(2 * Math.PI * ((numbers.swayHz * tick) / tickHz + fish.phase01));
  // About +x a turn carries +z toward -y: a nose that rises turns the other way.
  return quatTimes(quatAbout('y', fish.yawDegrees + sway), quatAbout('x', -fish.riseDegrees));
}

/**
 * The school as it is drawn at a tick, where `where` places it: its middle and its turn in the frame of
 * world/layout.json. Of the drawing alone: a function of the list, the tick and the place handed in, with no
 * memory; the fish sway in place and the school goes nowhere by itself.
 */
export function schoolDrawn(school: readonly FishOf[], where: Pose, tick: number, tickHz: number, numbers: SchoolNumbers = schoolNumbers()): FishDrawn[] {
  const shape = shapeNumbers();
  return school.map((fish) => ({
    piece: nodeOf(fish.index, shape),
    node: nodeOf(fish.size, shape),
    pose: { p: add(where.p, turned(where.q, fish.at)), q: quatTimes(where.q, turnAt(fish, tick, tickHz, numbers)) },
  }));
}

/**
 * The school as things to draw (src/core/draw.ts, BuiltModel): one thing a fish, each a piece of the one part, all
 * from the one file. The file, the part and the unit are handed in by whoever lays the file in its folder of the
 * site and keeps its row: none of the three is the creatures' to name.
 */
export function schoolThings(drawn: readonly FishDrawn[], as: { file: string; part: string; unit: string }): BuiltModel[] {
  return drawn.map((fish) => ({ is: 'model' as const, part: as.part, unit: as.unit, standIn: false as const, piece: fish.piece, node: fish.node, file: as.file, pose: fish.pose }));
}
