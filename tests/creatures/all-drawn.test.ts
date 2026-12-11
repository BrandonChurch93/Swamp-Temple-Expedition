// Whether the creatures' five parts stand in the list the creatures' drawings hand the page, over the whole way.
// By node, with no page and no picture: the world as built, the table put in each state the outline of the way
// stands in (tests/scenes/checks.ts, `statesOnTheWay` and `stateIn`, every slot made to fit the state), and the
// two drawings of this folder asked what they hand at that tick. In the state the alligator's eyes come up in the
// walker then stands still for STILL_TICKS ticks and the drawings are asked at each: the animal begins that beat
// under the water and comes up within them.
//
// What is held, of the rows of the two parts.json:
//   the big alligator   handed at the first tick of the states of its wake, its pass and the scatter, and within
//                       the still ticks of the state its eyes come up in;
//   the second          handed at the first tick of the state of the scatter, and in no state before it;
//   the spider's body   handed at the first tick of each of the four states of its fight;
//   its fangs, its legs no things of their own: the body's one file carries them (src/creatures/spider/draw.ts),
//                       so the body's model is held to a posed bone for each fang and each bone of a leg that
//                       the record names, at every tick it is handed;
//   every one           in the list of at least one state of the way, never twice at a tick, never flagged a
//                       stand-in, and no thing handed under a part that is no row.
// NOT held here: that the page draws what it is handed (tests/creatures/live-page.test.mjs asks the page), what a
// state looks like later than the still ticks, and the states the outline never stands in.
import { describe, expect, it } from 'vitest';
import type { DrawList, DrawThing, FolderDrawing } from '../../src/core/draw.ts';
import type { World, WorldState } from '../../src/walk/contract.ts';
import { ALLIGATOR_PARTS, drawing as alligatorDrawing } from '../../src/creatures/alligator/draw.ts';
import alligatorRows from '../../src/creatures/alligator/parts.json';
import { alligatorNumbers } from '../../src/creatures/alligator/rig.ts';
import spiderRecord from '../../src/creatures/spider/body.json';
import { SPIDER_BOXES, SPIDER_PART, drawing as spiderDrawing } from '../../src/creatures/spider/draw.ts';
import spiderRows from '../../src/creatures/spider/parts.json';
import { spiderNumbers } from '../../src/creatures/spider/rig.ts';
import { makeWorld, stepState, stillInputs } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { allStates } from '../../src/walk/table.ts';
import { stateIn, statesOnTheWay } from '../scenes/checks.ts';
import { sources } from './hall.ts';

/** How many ticks the walker stands still where the alligator's eyes come up, while the drawings are asked: the file's own. */
const STILL_TICKS = 300;

const world: World = makeWorld(sources, gatherSystems());
const gator = alligatorNumbers(world);
const spider = spiderNumbers(world);
const rows = [...alligatorRows.parts, ...spiderRows.parts].map((row) => row.id);
const [big, second] = ALLIGATOR_PARTS;
/** The bones the record names for the fangs and for the legs: what the body's file carries of those two rows. */
const carried: Record<string, readonly string[]> = {
  [SPIDER_BOXES.fangs]: spiderRecord.fangs,
  [SPIDER_BOXES.legs]: spiderRecord.legs.flatMap((leg) => [leg.upper, leg.lower, leg.foot]),
};
const gatorStates = [gator.states.wake, gator.states.pass, gator.states.eyes, gator.states.scatter];
const fight = [spider.states.webs, spider.states.rears, spider.states.opening, spider.states.fallen];

/** The states of the way in its order: each unit's, as the outline stands in them. */
const units = [...new Set(allStates(world.table).map((s) => s.unit))];
const way = units.flatMap((unit) => statesOnTheWay(unit).map((id) => ({ unit, id })));

type Drawing = Pick<FolderDrawing<never>, 'slot'> & { draw(part: unknown, tick: number, world: World): DrawList };
const real: Drawing[] = [alligatorDrawing as unknown as Drawing, spiderDrawing as unknown as Drawing];

/** What one state told: the ticks asked, and of each part the ticks it was handed in and the first of them. */
interface Told { state: string; asked: number; parts: Map<string, { ticks: number; first: number }>; faults: string[] }

/** The states asked, made once: each state of the way at its first tick, and the still ticks after it where the eyes come up. */
const asked: { id: string; states: WorldState[] }[] = way.map(({ unit, id }) => {
  const states: WorldState[] = [stateIn(unit, id, world)];
  for (let n = 1; id === gator.states.eyes && n <= STILL_TICKS; n += 1) {
    const next = stepState(world, states.at(-1) as WorldState, stillInputs(world)).state;
    // A walker who stands still is asked only while the table keeps him in the state.
    if (next.walker.table.at !== id) break;
    states.push(next);
  }
  return { id, states };
});

/** Asks the drawings at every state made. */
function gather(drawings: readonly Drawing[]): Told[] {
  return asked.map(({ id, states }) => {
    const told: Told = { state: id, asked: 0, parts: new Map(), faults: [] };
    for (const [n, state] of states.entries()) {
      const things: DrawThing[] = drawings.flatMap((d) => [...d.draw(state.slots[d.slot], state.tick, world)]);
      told.asked += 1;
      const here = new Map<string, number>();
      for (const thing of things) {
        const part = (thing as { part?: string }).part ?? '(no part)';
        here.set(part, (here.get(part) ?? 0) + 1);
        if (!rows.includes(part)) told.faults.push(`${id} +${n}: a thing under ${part}, which is no row`);
        if (thing.is !== 'model') told.faults.push(`${id} +${n}: ${part} handed as ${String(thing.is)}, not as a built model`);
        else {
          if (thing.standIn !== false) told.faults.push(`${id} +${n}: ${part} is flagged a stand-in`);
          if (part === SPIDER_PART) {
            for (const [row, bones] of Object.entries(carried)) {
              const lacks = bones.filter((bone) => thing.bones?.[bone] === undefined);
              if (lacks.length > 0) told.faults.push(`${id} +${n}: ${row} is not carried, the body's model has no pose for ${lacks.join(', ')}`);
            }
          }
        }
      }
      for (const [part, count] of here) {
        if (count > 1) told.faults.push(`${id} +${n}: ${part} handed ${count} times`);
        const have = told.parts.get(part) ?? { ticks: 0, first: n };
        have.ticks += 1;
        told.parts.set(part, have);
      }
    }
    return told;
  });
}

/** Every gap of what was told against what is held: none where the five stand as they should. */
function gaps(all: readonly Told[]): string[] {
  const out = all.flatMap((told) => told.faults);
  const of = (state: string): Told | undefined => all.find((told) => told.state === state);
  const atFirst = (part: string, state: string): void => {
    if (of(state)?.parts.get(part)?.first !== 0) out.push(`${part} is not handed at the first tick of ${state}`);
  };
  const within = (part: string, state: string): void => {
    if (!of(state)?.parts.has(part)) out.push(`${part} is not handed within ${STILL_TICKS} still ticks of ${state}`);
  };
  for (const state of [gator.states.wake, gator.states.pass, gator.states.scatter]) atFirst(big, state);
  within(big, gator.states.eyes);
  atFirst(second, gator.states.scatter);
  const scatterAt = all.findIndex((told) => told.state === gator.states.scatter);
  for (const told of all.slice(0, Math.max(0, scatterAt))) if (told.parts.has(second)) out.push(`${second} is handed in ${told.state}, before the scatter`);
  for (const state of fight) atFirst(SPIDER_PART, state);
  // Each row in the list of at least one state: a row the body's file carries stands where the body does.
  for (const row of rows) {
    const part = row in carried ? SPIDER_PART : row;
    if (!all.some((told) => told.parts.has(part))) out.push(`${row} is in the list of no state of the way`);
  }
  return out;
}

/** A drawing whose list is changed before it is handed on: for the broken copies. */
const changed = (d: Drawing, change: (things: DrawThing[]) => DrawThing[]): Drawing => ({ slot: d.slot, draw: (part, tick, w) => change([...d.draw(part, tick, w)]) });
const without = (part: string) => (things: DrawThing[]): DrawThing[] => things.filter((thing) => (thing as { part?: string }).part !== part);
const lessBone = (bone: string) => (things: DrawThing[]): DrawThing[] => things.map((thing) => {
  if (thing.is !== 'model' || thing.bones === undefined) return thing;
  const bones = { ...thing.bones };
  delete bones[bone];
  return { ...thing, bones };
});
const [gatorReal, spiderReal] = real as [Drawing, Drawing];

describe('the five parts of the creatures in the list their drawings hand the page, over the whole way', () => {
  it('reads the five rows, and a way that stands in every state of the creatures\' own', () => {
    expect(rows.length).toBeGreaterThan(0);
    expect([...rows].sort()).toEqual([...ALLIGATOR_PARTS, ...Object.values(SPIDER_BOXES)].sort());
    expect(SPIDER_BOXES.body).toBe(SPIDER_PART);
    expect(carried[SPIDER_BOXES.fangs]?.length).toBeGreaterThan(0);
    expect(carried[SPIDER_BOXES.legs]?.length).toBeGreaterThan(0);
    const ids = way.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const state of [...gatorStates, ...fight]) expect(ids, state).toContain(state);
  });

  // Red first: each broken copy of the drawings is named by the same reading the real ones are held to.
  it.each([
    { name: 'the big alligator left out', drawings: [changed(gatorReal, without(big)), spiderReal], says: big },
    { name: 'the second alligator left out', drawings: [changed(gatorReal, without(second)), spiderReal], says: second },
    { name: 'the spider\'s body left out', drawings: [gatorReal, changed(spiderReal, without(SPIDER_PART))], says: SPIDER_PART },
    { name: 'the body with no pose for one fang', drawings: [gatorReal, changed(spiderReal, lessBone(spiderRecord.fangs[0] as string))], says: SPIDER_BOXES.fangs },
    { name: 'the body with no pose for one foot', drawings: [gatorReal, changed(spiderReal, lessBone((spiderRecord.legs[0] as { foot: string }).foot))], says: SPIDER_BOXES.legs },
    { name: 'the spider\'s body flagged a stand-in', drawings: [gatorReal, changed(spiderReal, (things) => things.map((thing) => (thing.is === 'model' ? { ...thing, standIn: true } : thing)))], says: 'flagged' },
    { name: 'the big alligator handed twice', drawings: [changed(gatorReal, (things) => [...things, ...things.filter((thing) => (thing as { part?: string }).part === big)]), spiderReal], says: 'times' },
    { name: 'the second alligator there from the first state on', drawings: [changed(gatorReal, (things) => things.flatMap((thing) => ((thing as { part?: string }).part === big ? [thing, { ...thing, part: second }] : [thing]))), spiderReal], says: 'before the scatter' },
  ])('a broken copy, $name, is named', ({ drawings, says }) => {
    const found = gaps(gather(drawings));
    expect(found.length).toBeGreaterThan(0);
    expect(found.some((line) => line.includes(says)), found.slice(0, 3).join(' | ')).toBe(true);
  });

  it('the drawings as built hand all five where they should, none flagged, in every state of the way', () => {
    const all = gather(real);
    expect(all.length).toBe(way.length);
    expect(all.find((told) => told.state === gator.states.eyes)?.asked).toBeGreaterThan(1);
    expect(gaps(all)).toEqual([]);
    // The count, by state: the body's rows stand wherever the body does.
    const statesWith = (part: string): number => all.filter((told) => told.parts.has(part)).length;
    for (const row of rows) expect(statesWith(row in carried ? SPIDER_PART : row), row).toBeGreaterThan(0);
    expect(statesWith(big)).toBeGreaterThan(statesWith(second));
  });
});
