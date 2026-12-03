// The pick-up messages by state (kit/08-BUILD-ORDER.md, Phase 2, step 4, the pick-up messages test): what each
// says, where it floats, when it shows and when it goes. The letters are the engine's; here every message is its
// words, its place and whether it shows. Each test here fails on a broken copy of what it guards.
import { describe, expect, it } from 'vitest';
import type { Words } from '../core/draw.ts';
import { lineWidth } from '../core/letters.ts';
import { wordsFont } from '../core/words-font.ts';
import { handAtRest, type HandRestKeys } from '../capture/hand-rest.ts';
import type { Pose, Vec3 } from '../walk/contract.ts';
import { headingOf, quatOfYaw } from '../walk/geometry.ts';
import type { ToolRow } from '../walk/types.ts';
import { wordsPlace } from '../walk/words.ts';
import { drawing } from './draw.ts';
import { HAND_NAMES, buildOf, letterHeightOf, type HandName } from './numbers.ts';
import { apart, foundPose, gripPoint, sizeOf, solidOf, topOfThing } from './places.ts';
import { lineLengthM, linePoints, shutWay, wordsOf, type FarWords, type Message } from './messages.ts';
import { before, foundRound, readFrom } from './sight.ts';
import { Walk, sources, ticksUntil, withLetterHeight } from './testing.ts';

const items = sources.config.messages.items as readonly { thing: string; take: string; dropped: string; leftBehind: string }[];
const later = sources.config.messages.neededLater as readonly { thing: string; dropped: string }[];
const toolOf = (w: Walk, id: string): ToolRow => w.world.table.tools.find((t) => t.id === id) as ToolRow;
const carried = (w: Walk): ToolRow[] => w.world.table.tools.filter((t) => t.mustCarry);
const dock = (w: Walk): Walk => w.to(carried(w)[0].foundIn);
const gripOf = (w: Walk, id: string): Vec3 => gripPoint(w.world, toolOf(w, id), w.hands.things[id].pose as Pose);
const grip = (w: Walk, hand: HandName, id: string): Walk => w.tick({ [hand]: { at: gripOf(w, id), closed: true } });
const away = (w: Walk, alongM = 1): Vec3 => [w.state.walker.feet[0], w.state.walker.feet[1] + buildOf(w.world).reachM * 2, w.state.walker.feet[2] - alongM];
/** A hand takes a thing at the dock and lets it down on the floor beside the walker. */
const letDown = (w: Walk, hand: HandName, id: string): Walk => grip(w, hand, id).tick({ [hand]: { at: away(w) } }).tick({ [hand]: { closed: false } });
/** A hand takes a thing at the dock and lets it go where no floor is. */
const letFall = (w: Walk, hand: HandName, id: string): Walk => {
  grip(w, hand, id);
  const feet = w.state.walker.feet;
  return w.tick({ [hand]: { at: [feet[0] + sources.config.walk.bodyWidthM * 20, feet[1] + 1, feet[2]] } }).tick({ [hand]: { closed: false } });
};
const shown = (w: Walk): Message[] => w.hands.messages.filter((m) => m.showing);
const message = (w: Walk, id: string): Message => w.hands.messages.find((m) => m.id === id) as Message;
/** A letter height for the tests that run before the engine's key is in the config: a length the config holds, not the engine's number. */
const testLetterM = sources.config.walk.bodyWidthM / 10;
/** The height of a capital as the engine's key has it. */
const engineLetterM = (sources.config as unknown as { engine: { wordsLetterHeightM: number } }).engine.wordsLetterHeightM;

describe('the words that tell the walker to take a thing', () => {
  it('say what the config says, show from the start at their thing, and go when a hand takes it', () => {
    const w = new Walk();
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      const m = message(w, `${item.thing}.take`);
      const tool = toolOf(w, item.thing);
      const pose = foundPose(w.world, tool);
      expect(m.text).toBe(item.take);
      expect(m.showing).toBe(true);
      // Beside its thing and never above it (the lead's ruling of 4:31 AM MT): at the height where a hand takes
      // it, its near end hands.build.wordsBesideM clear of the thing.
      const at = m.at as Vec3;
      const takenAt = gripPoint(w.world, tool, pose);
      expect(m.floats).toBe('beside');
      expect(at[1]).toBe(takenAt[1]);
      expect(at[1]).toBeLessThanOrEqual(topOfThing(w.world, tool, pose));
      expect(Math.hypot(at[0] - takenAt[0], at[2] - takenAt[2])).toBeCloseTo(foundRound(w.world, tool).radiusM + buildOf(w.world).wordsBesideM + lineLengthM(w.world, m.text) / 2, 9);
    }
    // The things found later on the way get no words to take them.
    for (const item of later) expect(w.hands.messages.some((m) => m.id === `${item.thing}.take`)).toBe(false);
    expect(shown(w).map((m) => m.id).sort()).toEqual(items.map((i) => `${i.thing}.take`).sort());
    dock(w);
    expect(shown(w).length).toBe(items.length);
    for (const [i, item] of items.entries()) {
      grip(w, HAND_NAMES[i], item.thing);
      expect(message(w, `${item.thing}.take`).showing).toBe(false);
      expect(shown(w).map((m) => m.id).sort()).toEqual(items.slice(i + 1).map((x) => `${x.thing}.take`).sort());
    }
    // Put away and held again, they stay gone.
    w.wait(3);
    expect(shown(w)).toEqual([]);
  });

  it('stand beside their thing as the walker sees them from where he reads them: neither hides its thing, and no solid, thing or hand at rest hides either', () => {
    const w = new Walk();
    const tools = items.map((i) => toolOf(w, i.thing));
    const engine = (sources.config as unknown as { engine: HandRestKeys }).engine;
    const handM = Math.hypot(...buildOf(w.world).handSizeM) / 2;
    /** How near the way from the eyes to a point passes a place. */
    const passes = (eyes: Vec3, point: Vec3, place: Vec3): number => {
      const d = [point[0] - eyes[0], point[1] - eyes[1], point[2] - eyes[2]];
      const e = [place[0] - eyes[0], place[1] - eyes[1], place[2] - eyes[2]];
      const t = Math.min(1, Math.max(0, (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2])));
      return Math.hypot(e[0] - d[0] * t, e[1] - d[1] * t, e[2] - d[2] * t);
    };
    for (const [i, item] of items.entries()) {
      const tool = tools[i];
      const m = message(w, `${item.thing}.take`);
      const at = m.at as Vec3;
      const round = foundRound(w.world, tool);
      const takenAt = gripPoint(w.world, tool, foundPose(w.world, tool));
      // Where the words are read from: on the way in, at reading distance from the thing or at the path's start.
      const read = readFrom(w.world, tool);
      const start = solidOf(w.world, tool)?.area.path[0].p as number[];
      const far = Math.hypot(read[0] - takenAt[0], read[2] - takenAt[2]);
      if (read[0] !== start[0] || read[2] !== start[2]) expect(far).toBeCloseTo(w.world.table.numbers.readDistanceM, 9);
      else expect(far).toBeLessThanOrEqual(w.world.table.numbers.readDistanceM);
      // From there, and from where the walk starts (the eyes of the first still).
      const heads: Pose[] = [{ p: read, q: quatOfYaw(headingOf(takenAt[0] - read[0], takenAt[2] - read[2])) }, w.state.walker.head];
      for (const head of heads) {
        const eyes = head.p;
        const points = linePoints(w.world, at, eyes, m.text);
        expect(points.length).toBeGreaterThan(2);
        for (const p of points) {
          // No solid of the area (the post among them) and no thing that waits stands before the words.
          expect(before(w.world, tool, tools, eyes, p), `${m.id} from ${eyes.join(' ')}`).toEqual([]);
          // No hand at rest stands before them.
          for (const hand of HAND_NAMES) expect(passes(eyes, p, handAtRest(hand, head, engine).p), `${m.id} behind the ${hand} hand`).toBeGreaterThan(handM);
          // The words stand before no thing that waits: the way to each thing's top, grip and foot passes clear of the line.
          for (const other of tools) {
            const r = foundRound(w.world, other);
            const g = gripPoint(w.world, other, foundPose(w.world, other));
            for (const y of [r.top, g[1], r.low]) expect(passes(eyes, [r.x, y, r.z], p), `${m.id} before the ${other.name}`).toBeGreaterThan(letterHeightOf(w.world) / 2);
          }
        }
        // Beside, as he sees it: the whole line lies to one side of the way he looks at the thing, clear of it.
        const look = [takenAt[0] - eyes[0], takenAt[2] - eyes[2]];
        const sides = points.map((p) => (look[0] * (p[2] - eyes[2]) - look[1] * (p[0] - eyes[0])) / Math.hypot(look[0], look[1]));
        expect(Math.min(...sides.map(Math.abs))).toBeGreaterThan(round.radiusM);
        expect(new Set(sides.map(Math.sign)).size).toBe(1);
      }
    }
    // The words of one thing stay where they are when a hand takes another.
    const were = items.map((i) => message(w, `${i.thing}.take`).at);
    dock(w);
    grip(w, HAND_NAMES[0], items[0].thing);
    expect(items.map((i) => message(w, `${i.thing}.take`).at)).toEqual(were);
  });

  it('lie across no thing the walker must take: not their own, not another', () => {
    // At a letter height of the test's own, and at the engine's as the config holds it.
    const walks = [new Walk({ sources: withLetterHeight(testLetterM) }), new Walk()];
    expect(letterHeightOf(walks[0].world)).toBe(testLetterM);
    expect(letterHeightOf(walks[1].world)).toBe(engineLetterM);
    for (const w of walks) for (const m of shown(w)) {
      const letterM = letterHeightOf(w.world);
      expect(shown(w).length).toBe(items.length);
      // The hands' line is the line as the engine draws it, from the letters of its font.
      const drawn = lineWidth(wordsFont(), m.text) * letterM;
      expect(drawn).toBeGreaterThan(0);
      expect(lineLengthM(w.world, m.text)).toBeCloseTo(drawn, 9);
      const half = drawn / 2;
      const at = m.at as Vec3;
      for (const tool of carried(w)) {
        const pose = foundPose(w.world, tool);
        const size = sizeOf(w.world, tool);
        // The engine turns the line to the walker about its middle: whichever way it is turned, it stays inside
        // a round of half its length. The thing is crossed where that round meets it at the height of the letters.
        const top = topOfThing(w.world, tool, pose);
        const low = Math.min(pose.p[1] - size[1] / 2, top - size[1], top - size[2]);
        const sameHeight = at[1] + letterM / 2 > low && at[1] - letterM / 2 < top;
        const reach = half + Math.max(size[0], size[1]) / 2;
        const near = Math.hypot(at[0] - pose.p[0], at[2] - pose.p[2]) < reach;
        expect(sameHeight && near, `${m.id} across the ${tool.name}`).toBe(false);
      }
    }
  });

  it('are handed in at the engine\'s letter height, in letters its font holds', () => {
    // The reading test of the step sets engine.wordsLetterHeightM; the hands put no number of their own beside it.
    expect(engineLetterM).toBeGreaterThan(0);
    const w = new Walk();
    const words = drawing.draw(w.hands, w.state.tick, w.world).filter((t): t is Words => t.is === 'words');
    expect(words.map((t) => t.id).sort()).toEqual(items.map((i) => `${i.thing}.take`).sort());
    for (const t of words) expect(t.letterHeightM).toBe(engineLetterM);
    // Every line the config has for a message can be set in the engine's font: it holds each of its letters.
    const lines = [...items.flatMap((i) => [i.take, i.dropped, i.leftBehind]), ...later.map((i) => i.dropped), ...w.hands.messages.map((m) => m.text)];
    expect(lines.length).toBeGreaterThan(items.length);
    for (const text of lines) expect(lineWidth(wordsFont(), text) * engineLetterM, text).toBeGreaterThan(text.length * engineLetterM / 2);
  });
});

describe('the words for a thing that was let go', () => {
  it('show above it once it has lain for messages.dropSeconds, stay while it lies, and go when a hand picks it up', () => {
    const w = dock(new Walk());
    const tool = carried(w)[0];
    const item = items.find((i) => i.thing === tool.id) as (typeof items)[number];
    letDown(w, 'main', tool.id);
    expect(w.table.tools[tool.id]).toBe('down');
    const id = `${tool.id}.dropped`;
    const after = ticksUntil(w.world, w.world.table.numbers.dropSeconds);
    for (let i = 0; i < after - 1; i += 1) {
      w.wait(1);
      expect(message(w, id).showing, `tick ${i + 1} of ${after}`).toBe(false);
    }
    w.wait(1);
    const m = message(w, id);
    expect(m.showing).toBe(true);
    expect(m.text).toBe(item.dropped);
    expect(m.floats).toBe('above');
    const lies = w.hands.things[tool.id].pose as Pose;
    expect(m.at).toEqual([lies.p[0], topOfThing(w.world, tool, lies) + buildOf(w.world).wordsAboveM, lies.p[2]]);
    // A walker who stands by it gets the words above it and no second line.
    expect(shown(w).filter((x) => x.thing === tool.id).map((x) => x.id)).toEqual([id]);
    w.wait(after);
    expect(message(w, id).showing).toBe(true);
    expect(message(w, id).at).toEqual(m.at);
    w.tick({ main: { at: gripOf(w, tool.id), closed: true } });
    expect(w.table.tools[tool.id]).toBe('hand');
    expect(shown(w).filter((x) => x.thing === tool.id)).toEqual([]);
    // Let down again, the count starts again.
    w.tick({ main: { at: away(w) } }).tick({ main: { closed: false } }).wait(after - 1);
    expect(message(w, id).showing).toBe(false);
    w.wait(1);
    expect(message(w, id).showing).toBe(true);
  });

  it('show once more at reading distance for a walker who went past messages.dropFarM, stand still in the world, go, and do not come again', () => {
    const w = dock(new Walk());
    const tool = carried(w)[0];
    letDown(w, 'main', tool.id);
    w.wait(ticksUntil(w.world, w.world.table.numbers.dropSeconds));
    const id = `${tool.id}.dropped`;
    expect(message(w, id).showing).toBe(true);
    const numbers = w.world.table.numbers;
    const lies = (w.hands.things[tool.id].pose as Pose).p;
    const eyeY = w.state.walker.head.p[1];
    const eyesAt = (awayM: number): Vec3 => [lies[0], eyeY, lies[2] + awayM];
    let before: Message[] = [];
    let far: Record<string, FarWords> = {};
    const step = (eyes: Vec3): Message => {
      const got = wordsOf(w.world, w.table, w.hands.things, eyes, before, far);
      before = got.messages;
      far = got.far;
      // The words above the thing stay all the while.
      expect((got.messages.find((m) => m.id === id) as Message).showing).toBe(true);
      return got.messages.find((m) => m.id === `${id}.far`) as Message;
    };
    // At messages.dropFarM and nearer: no second line.
    expect(step(eyesAt(numbers.dropFarM / 2)).showing).toBe(false);
    expect(step(eyesAt(numbers.dropFarM)).showing).toBe(false);
    // Past it: the words at messages.readDistanceM before the eyes, toward the thing, at the height of the eyes.
    const from = eyesAt(numbers.dropFarM + numbers.readDistanceM);
    const first = step(from);
    expect(first.showing).toBe(true);
    expect(first.text).toBe(message(w, id).text);
    expect(first.at).toEqual(wordsPlace(numbers, lies, from, false).p);
    expect(Math.hypot((first.at as Vec3)[0] - from[0], (first.at as Vec3)[2] - from[2])).toBeCloseTo(numbers.readDistanceM, 9);
    expect((first.at as Vec3)[1]).toBe(eyeY);
    // Asked again within the same tick, they count no time.
    for (let i = 0; i < 3; i += 1) {
      const again = wordsOf(w.world, w.table, w.hands.things, from, before, far, true);
      expect(again.far).toEqual(far);
      expect((again.messages.find((m) => m.id === `${id}.far`) as Message).at).toEqual(first.at);
    }
    // They show for hands.build.wordsFarSeconds, in the world where they first showed, however the walker moves.
    const ticks = Math.round(buildOf(w.world).wordsFarSeconds / w.world.tickSeconds);
    for (let i = 1; i < ticks; i += 1) {
      const m = step(eyesAt(numbers.dropFarM + numbers.readDistanceM + i * w.world.tickSeconds));
      expect(m.showing, `tick ${i + 1} of ${ticks}`).toBe(true);
      expect(m.at).toEqual(first.at);
    }
    expect(step(from).showing).toBe(false);
    // Once: not again while it lies, near or far.
    expect(step(eyesAt(numbers.dropFarM / 2)).showing).toBe(false);
    expect(step(eyesAt(numbers.dropFarM * 3)).showing).toBe(false);
  });
});

describe('the words at the way forward that is shut', () => {
  it('name each thing the walker lacks: left behind for one never taken, the dropped words at once for one let go, none for one out of reach or with the walker', () => {
    const way = shutWay(new Walk().world) as { from: string; wants: string[] };
    expect(way.wants.sort()).toEqual(items.map((i) => i.thing).sort());
    const [first, second] = items;

    // Nothing taken: both left behind, each line at reading distance toward its thing, one over the other, still in the world.
    const none = dock(new Walk()).to(way.from);
    expect(shown(none).map((m) => m.id).sort()).toEqual([...items.map((i) => `${i.thing}.leftBehind`), ...items.map((i) => `${i.thing}.take`)].sort());
    const lines = items.map((i) => message(none, `${i.thing}.leftBehind`));
    for (const [i, item] of items.entries()) {
      expect(lines[i].text).toBe(item.leftBehind);
      expect(lines[i].floats).toBe('shut way');
    }
    const numbers = none.world.table.numbers;
    const flat = (m: Message, thing: string): number => {
      const to = foundPose(none.world, toolOf(none, thing)).p;
      const at = m.at as Vec3;
      return apart([at[0], 0, at[2]], [to[0], 0, to[2]]);
    };
    for (const [i, item] of items.entries()) {
      // Toward its thing: nearer to it than the eyes are, by the reading distance.
      const eyes = none.state.walker.head.p;
      const to = foundPose(none.world, toolOf(none, item.thing)).p;
      expect(Math.hypot(to[0] - eyes[0], to[2] - eyes[2]) - flat(lines[i], item.thing)).toBeCloseTo(numbers.readDistanceM, 6);
    }
    const gap = letterHeightOf(none.world) + buildOf(none.world).wordsLineGapM;
    expect(Math.abs((lines[1].at as Vec3)[1] - (lines[0].at as Vec3)[1])).toBeCloseTo(gap, 9);
    const were = lines.map((m) => m.at);
    none.wait(3);
    expect(items.map((i) => message(none, `${i.thing}.leftBehind`).at)).toEqual(were);

    // One taken and let down on the way, the other never taken.
    const one = letDown(dock(new Walk()), 'main', first.thing).to(way.from);
    expect(one.state.tick).toBeLessThan(ticksUntil(one.world, numbers.dropSeconds));
    expect(message(one, `${first.thing}.dropped.shutWay`).showing).toBe(true);
    expect(message(one, `${first.thing}.dropped.shutWay`).text).toBe(first.dropped);
    expect(message(one, `${first.thing}.leftBehind`).showing).toBe(false);
    expect(message(one, `${second.thing}.leftBehind`).showing).toBe(true);
    expect(message(one, `${second.thing}.dropped.shutWay`).showing).toBe(false);

    // One out of reach: it has no words; it comes back by itself.
    const lost = letFall(dock(new Walk()), 'main', first.thing).to(way.from);
    expect(lost.table.tools[first.thing]).toBe('lost');
    expect(shown(lost).filter((m) => m.thing === first.thing)).toEqual([]);

    // Both with the walker: no words at all.
    const both = dock(new Walk());
    items.forEach((item, i) => grip(both, HAND_NAMES[i], item.thing));
    both.to(way.from);
    expect(shown(both)).toEqual([]);
  });
});
