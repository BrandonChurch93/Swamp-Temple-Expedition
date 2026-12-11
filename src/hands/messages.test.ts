// The pick-up messages by state (kit/08-BUILD-ORDER.md, Phase 2, step 4, the pick-up messages test): what each
// says, where it floats, when it shows and when it goes. The letters are the engine's; here every message is its
// words, its place and whether it shows. Each test here fails on a broken copy of what it guards.
import { describe, expect, it } from 'vitest';
import type { Words } from '../core/draw.ts';
import { lineWidth } from '../core/letters.ts';
import { wordsFont } from '../core/words-font.ts';
import { handResting, lookOf, turnOf, HAND_RESTING_PATHS, type HandRestingKeys } from '../capture/hand-rest.ts';
import type { Pose, System, Vec3, Water, World } from '../walk/contract.ts';
import { headingOf } from '../walk/geometry.ts';
import type { ToolRow } from '../walk/types.ts';
import { wordsPlace } from '../walk/words.ts';
import { drawing } from './draw.ts';
import { HAND_NAMES, buildOf, fadeTicksOf, letterHeightOf, type HandName } from './numbers.ts';
import { hangRiseM } from './built.ts';
import { apart, foundPose, gripPoint, kindOf, sizeOf, solidOf, topOfThing, topOverThing, waterOver } from './places.ts';
import { lineLengthM, linePoints, linesApart, nearestOn, shutSolid, shutWay, takeAt, takeWords, wordsMade, wordsMadeTimes, wordsOf, type FarWords, type Message } from './messages.ts';
import type { LayoutSolid } from '../walk/sources.ts';
import { before, foundRound, insideSolid, readPlace } from './sight.ts';
import { Walk, sources, ticksUntil, withLetterHeight } from './testing.ts';
import { systems } from './systems.ts';
import { stepState, stillInputs } from '../walk/state.ts';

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
/** Where a hand lies that nothing holds: the engine's keys of the rest, read from the config, never written here as numbers. */
const restKeys = (sources.config as unknown as { engine: HandRestingKeys }).engine;
/**
 * The lead's ruling of 12:31 PM MT, Dec 3, 2026: when the walker looks at a message's words (the words' middle
 * on the middle of his view), no resting hand lies in his sight to any letter of it. A hand that rests in a
 * lower corner of the view may cover what lies in that corner while he looks elsewhere, as a hand does.
 * Given his eyes, the middle of a line and the points of its letters: the head is turned to that middle, both
 * hands lie where the engine's `handResting` puts them by its keys of the rest, and what comes back names every
 * point that lies behind a hand. Nothing comes back for words that hold the rule.
 */
function behindRestingHands(world: Walk['world'], eyes: Vec3, at: readonly number[], points: readonly (readonly number[])[]): string[] {
  for (const path of HAND_RESTING_PATHS) {
    const value = path.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], sources.config);
    if (!(typeof value === 'number' && Number.isFinite(value) && value > 0)) return [`${path} is no length in the config`];
  }
  const handM = Math.hypot(...buildOf(world).handSizeM) / 2;
  const toWords = [at[0] - eyes[0], at[1] - eyes[1], at[2] - eyes[2]];
  const toWordsM = Math.hypot(...toWords);
  const reader: Pose = { p: eyes, q: turnOf((Math.atan2(-toWords[0], -toWords[2]) * 180) / Math.PI, (Math.asin(toWords[1] / toWordsM) * 180) / Math.PI) };
  // The way that head looks, read back from its turn as the engine reads it: it passes through the words' middle.
  const facing = lookOf(reader.q);
  const [yaw, pitch] = [(facing.yawDeg * Math.PI) / 180, (facing.pitchDeg * Math.PI) / 180];
  const ahead = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
  const found: string[] = [];
  const offM = Math.hypot(...toWords.map((c, i) => c - ahead[i] * toWordsM));
  if (!(offM < 1e-9)) found.push(`the words' middle lies ${offM} m off the middle of his view`);
  for (const hand of HAND_NAMES) {
    const place = handResting(hand, reader, restKeys).p;
    const e = [place[0] - eyes[0], place[1] - eyes[1], place[2] - eyes[2]];
    // A hand at rest lies before him: in his sight.
    if (!(e[0] * ahead[0] + e[1] * ahead[1] + e[2] * ahead[2] > 0)) found.push(`the ${hand} hand at rest does not lie before him`);
    for (const p of points) {
      const d = [p[0] - eyes[0], p[1] - eyes[1], p[2] - eyes[2]];
      const t = Math.min(1, Math.max(0, (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2])));
      const passM = Math.hypot(e[0] - d[0] * t, e[1] - d[1] * t, e[2] - d[2] * t);
      if (!(passM > handM)) found.push(`a letter at ${p.join(' ')} behind the ${hand} hand at rest: its sight passes the hand at ${passM} m, the hand reaches ${handM} m`);
    }
  }
  return found;
}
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
      // it, its near end hands.build.wordsBesideM clear of the thing. The lantern on its hook is taken by the eye
      // of its bail, the bail's rise over the top the walk reckons: the top of the thing as it is drawn.
      const at = m.at as Vec3;
      const takenAt = gripPoint(w.world, tool, pose);
      expect(m.floats).toBe('beside');
      expect(at[1]).toBe(takenAt[1]);
      expect(at[1]).toBeLessThanOrEqual(topOfThing(w.world, tool, pose) + (kindOf(w.world, tool.id) === 'light' ? hangRiseM() : 0));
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

  it('stand beside their thing as the walker sees them from where he is: neither hides its thing, no solid and no thing hides either, no hand at rest lies in his sight to a letter of the words he looks at, and each stays whole in the view of a walker who looks along the path while he walks in', () => {
    const w = new Walk();
    const tools = items.map((i) => toolOf(w, i.thing));
    const formats = (sources.config as unknown as { formats: { captureFovDegrees: number; preview: { width: number; height: number } } }).formats;
    // Half the view, as a length across for each metre ahead: its width is the config's, its height follows the picture's shape.
    const halfWide = Math.tan((formats.captureFovDegrees * Math.PI) / 360);
    const halfHigh = (halfWide * formats.preview.height) / formats.preview.width;
    const eyeM = sources.config.walk.eyeHeightM;
    const handM = Math.hypot(...buildOf(w.world).handSizeM) / 2;
    /** How near the way from the eyes to a point passes a place. */
    const passes = (eyes: Vec3, point: Vec3, place: Vec3): number => {
      const d = [point[0] - eyes[0], point[1] - eyes[1], point[2] - eyes[2]];
      const e = [place[0] - eyes[0], place[1] - eyes[1], place[2] - eyes[2]];
      const t = Math.min(1, Math.max(0, (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2])));
      return Math.hypot(e[0] - d[0] * t, e[1] - d[1] * t, e[2] - d[2] * t);
    };
    const STEPS = 40;
    for (const [i, item] of items.entries()) {
      const tool = tools[i];
      const m = message(w, `${item.thing}.take`);
      const round = foundRound(w.world, tool);
      const takenAt = gripPoint(w.world, tool, foundPose(w.world, tool));
      const awayM = (p: readonly number[]): number => Math.hypot(p[0] - takenAt[0], p[2] - takenAt[2]);
      // Where the words are read from: on the way in, at reading distance from the thing or at the path's start.
      const place = readPlace(w.world, tool);
      const read = place.eyes;
      const path = (solidOf(w.world, tool)?.area.path ?? []).map((point) => point.p);
      const start = path[0];
      const readM = w.world.table.numbers.readDistanceM;
      if (read[0] !== start[0] || read[2] !== start[2]) expect(awayM(read)).toBeCloseTo(readM, 9);
      else expect(awayM(read)).toBeLessThanOrEqual(readM);
      expect(Math.hypot(...place.ahead)).toBeCloseTo(1, 9);
      // The way in: from the start of the path, step by step along it, to the place where he reads the words;
      // at each step his eyes, and the way he walks there.
      const wayIn: { eyes: Vec3; ahead: [number, number] }[] = [];
      walk: for (let k = 0; k + 1 < path.length; k += 1) {
        const [a, b] = [path[k], path[k + 1]];
        const run = Math.hypot(b[0] - a[0], b[2] - a[2]);
        for (let step = 0; step < STEPS; step += 1) {
          const t = step / STEPS;
          const eyes: Vec3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + eyeM, a[2] + (b[2] - a[2]) * t];
          if (awayM(eyes) < readM) break walk;
          wayIn.push({ eyes, ahead: [(b[0] - a[0]) / run, (b[2] - a[2]) / run] });
        }
      }
      wayIn.push(place);
      expect(wayIn.length, `${m.id}: steps on the way in`).toBeGreaterThan(1);
      for (const { eyes, ahead } of wayIn) {
        const from = `${m.id} from ${eyes.join(' ')}`;
        const at = takeAt(w.world, tool, m.text, tools, eyes);
        expect(at[1]).toBe(takenAt[1]);
        const points = linePoints(w.world, at, eyes, m.text);
        expect(points.length).toBeGreaterThan(2);
        // The middle of the line lies straight across the way he looks at the thing.
        expect((at[0] - takenAt[0]) * (takenAt[0] - eyes[0]) + (at[2] - takenAt[2]) * (takenAt[2] - eyes[2]), from).toBeCloseTo(0, 9);
        const look = [takenAt[0] - eyes[0], takenAt[2] - eyes[2]];
        const lookM = Math.hypot(look[0], look[1]);
        // No hand at rest lies in his sight to a letter of the words he looks at (the lead's ruling of 12:31 PM MT, Dec 3, 2026).
        expect(behindRestingHands(w.world, eyes, at, points), from).toEqual([]);
        for (const p of points) {
          // Whole in the view of a walker who looks along the path: every point ahead of him, inside the width and the height of the view.
          const aheadM = (p[0] - eyes[0]) * ahead[0] + (p[2] - eyes[2]) * ahead[1];
          const acrossM = (p[0] - eyes[0]) * ahead[1] - (p[2] - eyes[2]) * ahead[0];
          expect(aheadM, from).toBeGreaterThan(0);
          expect(Math.abs(acrossM) / aheadM, `${from}: across the view`).toBeLessThan(halfWide);
          expect(Math.abs(p[1] - eyes[1]) / aheadM, `${from}: up the view`).toBeLessThan(halfHigh);
          // Never nearer to him than its thing, so he walks through no letter.
          expect(Math.hypot(p[0] - eyes[0], p[2] - eyes[2]), `${from}: nearer than the thing`).toBeGreaterThan(lookM);
          // No solid of the area (the post among them) and no thing that waits stands before the words.
          expect(before(w.world, tool, tools, eyes, p), from).toEqual([]);
          // The words stand before no thing that waits: the way to each thing's top, grip and foot passes clear of the line.
          for (const other of tools) {
            const r = foundRound(w.world, other);
            const g = gripPoint(w.world, other, foundPose(w.world, other));
            for (const y of [r.top, g[1], r.low]) expect(passes(eyes, [r.x, y, r.z], p), `${from} before the ${other.name}`).toBeGreaterThan(letterHeightOf(w.world) / 2);
          }
        }
        // Beside, as he sees it: the whole line lies to one side of the way he looks at the thing, clear of it,
        // and on the same side at every step.
        const sides = points.map((p) => (look[0] * (p[2] - eyes[2]) - look[1] * (p[0] - eyes[0])) / lookM);
        expect(Math.min(...sides.map(Math.abs))).toBeGreaterThan(round.radiusM);
        expect(new Set(sides.map(Math.sign)).size).toBe(1);
        const first = takeAt(w.world, tool, m.text, tools, wayIn[0].eyes);
        const firstLook = [takenAt[0] - wayIn[0].eyes[0], takenAt[2] - wayIn[0].eyes[2]];
        expect(Math.sign(sides[0])).toBe(Math.sign(firstLook[0] * (first[2] - wayIn[0].eyes[2]) - firstLook[1] * (first[0] - wayIn[0].eyes[0])));
      }
      // On the way in beyond the reading place, to the point of the path nearest the thing: the line leaves the
      // view of a walker who looks along the path no sooner than its thing does, as long as he is far enough
      // from the thing for the view to hold the thing and its line side by side.
      const roomM = (round.radiusM + buildOf(w.world).wordsBesideM + lineLengthM(w.world, m.text)) / halfWide;
      expect(roomM, `${m.id}: the view holds the thing and its line at reading distance`).toBeLessThan(readM);
      let nearest = 0;
      for (const [k, point] of path.entries()) if (awayM(point) < awayM(path[nearest])) nearest = k;
      let seen = 0;
      for (let k = 0; k < nearest; k += 1) {
        const [a, b] = [path[k], path[k + 1]];
        const run = Math.hypot(b[0] - a[0], b[2] - a[2]);
        const ahead = [(b[0] - a[0]) / run, (b[2] - a[2]) / run];
        for (let step = 0; step < STEPS; step += 1) {
          const t = step / STEPS;
          const eyes: Vec3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + eyeM, a[2] + (b[2] - a[2]) * t];
          const inView = (p: readonly number[]): boolean => {
            const aheadM = (p[0] - eyes[0]) * ahead[0] + (p[2] - eyes[2]) * ahead[1];
            return aheadM > 0 && Math.abs((p[0] - eyes[0]) * ahead[1] - (p[2] - eyes[2]) * ahead[0]) / aheadM < halfWide;
          };
          if (!inView(takenAt) || awayM(eyes) < roomM) continue;
          seen += 1;
          const stands = takeWords(w.world, tool, m.text, tools, eyes);
          for (const p of linePoints(w.world, stands.at, eyes, m.text, stands.letterHeightM)) expect(inView(p), `${m.id} from ${eyes.join(' ')}: the thing is in the view, its words are not`).toBe(true);
        }
      }
      expect(seen, `${m.id}: steps with the thing in the view`).toBeGreaterThanOrEqual(wayIn.length - 1);
      // The state holds the line where the rule puts it for the walker's own eyes: at the start, and once he stands at the dock.
      expect(m.at).toEqual(takeAt(w.world, tool, m.text, tools, w.state.walker.head.p));
    }
    dock(w);
    for (const [i, item] of items.entries()) expect(message(w, `${item.thing}.take`).at).toEqual(takeAt(w.world, tools[i], item.take, tools, w.state.walker.head.p));
    // The words of one thing stay where they are when a hand takes another.
    const were = items.map((i) => message(w, `${i.thing}.take`).at);
    const stood = w.state.walker.head.p;
    grip(w, HAND_NAMES[0], items[0].thing);
    expect(w.state.walker.head.p).toEqual(stood);
    expect(items.map((i) => message(w, `${i.thing}.take`).at)).toEqual(were);
  });

  it('take the other side of their thing where a solid of the area stands before the side nearer the way in', () => {
    const plain = new Walk();
    const tools = items.map((i) => toolOf(plain, i.thing));
    for (const [i, item] of items.entries()) {
      const tool = tools[i];
      const takenAt = gripPoint(plain.world, tool, foundPose(plain.world, tool));
      const { eyes } = readPlace(plain.world, tool);
      const at = takeAt(plain.world, tool, item.take, tools, eyes);
      const sideOf = (p: Vec3): number => Math.sign((takenAt[0] - eyes[0]) * (p[2] - eyes[2]) - (takenAt[2] - eyes[2]) * (p[0] - eyes[0]));
      // A copy of the layout, in the test alone, with a board halfway between the reading eyes and the line:
      // half as long as the line and turned to the eyes, it stands before all of the line and before nothing else.
      const layout = JSON.parse(JSON.stringify(sources.layout)) as typeof sources.layout;
      const area = layout.areas.find((a) => a.id === solidOf(plain.world, tool)?.area.id) as (typeof layout.areas)[number];
      const letterM = letterHeightOf(plain.world);
      const centre = [(eyes[0] + at[0]) / 2, (eyes[1] + at[1]) / 2, (eyes[2] + at[2]) / 2];
      area.solids.push({ ...area.solids[0], name: 'a board of the test', shape: 'box', centre, size: [lineLengthM(plain.world, item.take) / 2, letterM * 2, letterM / 2], turn_y_deg: headingOf(at[0] - eyes[0], at[2] - eyes[2]) });
      const w = new Walk({ sources: { ...sources, layout } });
      const tool2 = toolOf(w, item.thing);
      const tools2 = items.map((x) => toolOf(w, x.thing));
      const hidden = (middle: Vec3): number => linePoints(w.world, middle, eyes, item.take).filter((p) => before(w.world, tool2, tools2, eyes, p).length > 0).length;
      expect(hidden(at), item.thing).toBe(linePoints(w.world, at, eyes, item.take).length);
      // The words take the side where fewer of their points are hidden.
      const moved = takeAt(w.world, tool2, item.take, tools2, eyes);
      expect(sideOf(moved), item.thing).toBe(-sideOf(at));
      expect(hidden(moved), item.thing).toBeLessThan(hidden(at));
    }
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

  it('grow no larger in the view past the reading place, stay beside their thing and follow no walker who passes it', () => {
    // The lead's ruling of Dec 3, 2026, 5:30 AM MT, point 1. A walker walks straight on from the start, tick
    // by tick, past both things and on until each lies reading distance behind him; he takes neither.
    const w = new Walk();
    const tools = carried(w);
    const readM = w.world.table.numbers.readDistanceM;
    const formats = (sources.config as unknown as { formats: { captureFovDegrees: number } }).formats;
    const halfWide = Math.tan((formats.captureFovDegrees * Math.PI) / 360);
    const grips = tools.map((tool) => gripPoint(w.world, tool, foundPose(w.world, tool)));
    const planM = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
    const farM = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const sideOf = (eyes: Vec3, g: Vec3, p: readonly number[]): number => Math.sign((g[0] - eyes[0]) * (p[2] - eyes[2]) - (g[2] - eyes[2]) * (p[0] - eyes[0]));
    // Where each line stands at its reading place: its side, and how far its middle is from the thing.
    const atRead = tools.map((tool, i) => {
      const eyes = readPlace(w.world, tool).eyes;
      const stands = takeWords(w.world, tool, items[i].take, tools, eyes);
      return { side: sideOf(eyes, grips[i], stands.at), outM: planM(stands.at, grips[i]), letterM: stands.letterHeightM, viewed: stands.letterHeightM / farM(eyes, stands.at) };
    });
    /** How far the far end of each line is from its thing at the reading place. */
    const reachM = tools.map((tool, i) => atRead[i].outM + lineLengthM(w.world, items[i].take, atRead[i].letterM) / 2);
    const count = tools.map(() => ({ ahead: 0, out: 0, behind: 0, smaller: 0 }));
    const walked = { ...stillInputs(w.world), move: { forward: 1, right: 0, run: false } };
    let passed = false;
    for (let tick = 0; !passed; tick += 1) {
      expect(tick, 'ticks of walking on').toBeLessThan(ticksUntil(w.world, 60));
      const was = w.state.walker.feet;
      w.state = stepState(w.world, w.state, walked).state;
      const feet = w.state.walker.feet;
      const stepM = planM(feet, was);
      expect(stepM, `tick ${w.state.tick}: he walks on`).toBeGreaterThan(0);
      const ahead = [(feet[0] - was[0]) / stepM, (feet[2] - was[2]) / stepM];
      const eyes = w.state.walker.head.p;
      const view = (p: readonly number[]): { aheadM: number; inView: boolean } => {
        const aheadM = (p[0] - eyes[0]) * ahead[0] + (p[2] - eyes[2]) * ahead[1];
        return { aheadM, inView: aheadM > 0 && Math.abs((p[0] - eyes[0]) * ahead[1] - (p[2] - eyes[2]) * ahead[0]) / aheadM < halfWide };
      };
      const drawn = drawing.draw(w.hands, w.state.tick, w.world).filter((t): t is Words => t.is === 'words');
      passed = true;
      for (const [i, item] of items.entries()) {
        const m = message(w, `${item.thing}.take`);
        const at = m.at as Vec3;
        const from = `${m.id} at tick ${w.state.tick}`;
        expect(m.showing, from).toBe(true);
        // No larger in his view than at reading distance: nearer than that, a letter's height falls with the distance from his eyes.
        const awayM = farM(eyes, at);
        expect(m.letterHeightM, from).toBeCloseTo(engineLetterM * Math.min(1, awayM / readM), 12);
        expect(m.letterHeightM / awayM, `${from}: larger in the view than at reading distance`).toBeLessThanOrEqual((engineLetterM / readM) * (1 + 1e-9));
        expect(m.letterHeightM / awayM, `${from}: larger in the view than at its reading place`).toBeLessThanOrEqual(Math.max(atRead[i].viewed, engineLetterM / readM) * (1 + 1e-9));
        if (m.letterHeightM < engineLetterM) count[i].smaller += 1;
        // Beside its thing: at its height, across the way he looks at it, on the side it has at its reading
        // place, its near end hands.build.wordsBesideM clear of the thing, and never farther out than there.
        expect(at[1], from).toBe(grips[i][1]);
        expect((at[0] - grips[i][0]) * (grips[i][0] - eyes[0]) + (at[2] - grips[i][2]) * (grips[i][2] - eyes[2]), from).toBeCloseTo(0, 9);
        expect(sideOf(eyes, grips[i], at), `${from}: its side`).toBe(atRead[i].side);
        expect(planM(at, grips[i]), from).toBeCloseTo(foundRound(w.world, tools[i]).radiusM + buildOf(w.world).wordsBesideM + lineLengthM(w.world, m.text, m.letterHeightM) / 2, 9);
        expect(planM(at, grips[i]), `${from}: farther from its thing than at its reading place`).toBeLessThanOrEqual(atRead[i].outM * (1 + 1e-9));
        // The engine is handed the line at that height.
        expect(drawn.find((t) => t.id === m.id)?.letterHeightM, from).toBe(m.letterHeightM);
        const thing = view(grips[i]);
        const points = linePoints(w.world, at, eyes, m.text, m.letterHeightM);
        expect(behindRestingHands(w.world, eyes, at, points), from).toEqual([]);
        if (planM(eyes, grips[i]) < readM) {
          if (thing.inView) count[i].ahead += 1;
          else count[i].out += 1;
        }
        // Never nearer to him than its thing: the words come no step after him.
        expect(awayM, `${from}: nearer than its thing`).toBeGreaterThanOrEqual(farM(eyes, grips[i]));
        if (thing.aheadM < -reachM[i]) {
          // He has passed the thing by more than its line reaches from it at the reading place: the words
          // stay behind with their thing, and no letter of them is before him.
          count[i].behind += 1;
          for (const p of points) expect(view(p).aheadM, `${from}: the words follow him`).toBeLessThan(0);
        }
        if (!(thing.aheadM < -reachM[i] && planM(eyes, grips[i]) > readM)) passed = false;
      }
    }
    for (const [i, item] of items.entries()) {
      expect(count[i].ahead, `${item.thing}: ticks past the reading place with the thing ahead`).toBeGreaterThan(0);
      expect(count[i].out, `${item.thing}: ticks past the reading place with the thing out of the view`).toBeGreaterThan(0);
      expect(count[i].behind, `${item.thing}: ticks with the thing well behind him`).toBeGreaterThan(0);
      expect(count[i].smaller, `${item.thing}: ticks with smaller letters`).toBeGreaterThan(0);
      // Far past the thing the line has the engine's letter height again, and both things still wait.
      expect(message(w, `${item.thing}.take`).letterHeightM).toBe(engineLetterM);
      expect(w.hands.things[item.thing].place).toBe(new Walk().hands.things[item.thing].place);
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

  it('stand above the water where the thing lies under it, and above the thing where the water stands lower than it', () => {
    // A water of the test's own about the place where the thing comes to lie: its surface is set from the thing's top
    // and the floor, as the same walk finds them with no water. The water of the crossing is not seen through and the
    // engine hides a letter behind what stands more than an arm before it: a line left under the surface shows to nobody.
    const wideM = sources.config.messages.dropFarM * 2;
    const pool = (id: string, at: Vec3, surface: number): Water => ({ id, shape: { kind: 'box', centre: [at[0], surface - wideM / 2, at[2]], size: [wideM, wideM, wideM], turnYDeg: 0 } });
    const inWater = (surfaceOf: (top: number, floor: number) => number) => {
      const dry = dock(new Walk());
      const tool = carried(dry)[0];
      letDown(dry, 'main', tool.id);
      const lay = dry.hands.things[tool.id].pose as Pose;
      const surface = surfaceOf(topOfThing(dry.world, tool, lay), dry.state.walker.feet[1]);
      const water: System = { name: 'test water', ground: () => ({ floors: [], solids: [], waters: [pool('test water', lay.p, surface)], places: [] }), make: () => ({}), step: (slot) => slot };
      const w = dock(new Walk({ hands: [water, ...systems] }));
      letDown(w, 'main', tool.id);
      w.wait(ticksUntil(w.world, w.world.table.numbers.dropSeconds));
      const lies = w.hands.things[tool.id].pose as Pose;
      return { w, tool, lies, top: topOfThing(w.world, tool, lies), surface: waterOver(w.world, lies.p[0], lies.p[2]) as number, wanted: surface, line: message(w, `${tool.id}.dropped`) };
    };
    const aboveM = buildOf(new Walk().world).wordsAboveM;

    // Under the water: the line stands hands.build.wordsAboveM over the surface, straight over the thing.
    const under = inWater((top) => top + sources.config.walk.eyeHeightM / 4);
    expect(under.w.table.tools[under.tool.id]).toBe('down');
    expect(under.surface).toBeCloseTo(under.wanted, 9);
    expect(under.surface).toBeGreaterThan(under.top + aboveM);
    expect(under.line.showing).toBe(true);
    expect(under.line.floats).toBe('above');
    expect(topOverThing(under.w.world, under.tool, under.lies)).toBe(under.surface);
    expect(under.line.at).toEqual([under.lies.p[0], under.surface + aboveM, under.lies.p[2]]);
    expect((under.line.at as Vec3)[1]).toBeGreaterThan(under.surface);

    // Water that stands lower than the thing's top: the line stands over the thing, as on a dry floor.
    const over = inWater((top, floor) => (top + floor) / 2);
    expect(over.w.table.tools[over.tool.id]).toBe('down');
    expect(over.surface).toBeLessThan(over.top);
    expect(over.line.showing).toBe(true);
    expect(topOverThing(over.w.world, over.tool, over.lies)).toBe(over.top);
    expect(over.line.at).toEqual([over.lies.p[0], over.top + aboveM, over.lies.p[2]]);

    // Of two waters at one place the higher surface counts; beside them there is none.
    const two = { ground: { waters: [pool('low', [0, 0, 0], under.wanted), pool('high', [0, 0, 0], under.wanted + aboveM)] } } as unknown as World;
    expect(waterOver(two, 0, 0)).toBeCloseTo(under.wanted + aboveM, 9);
    expect(waterOver(two, wideM, 0)).toBeNull();
    expect(waterOver({ ground: { waters: [] } } as unknown as World, 0, 0)).toBeNull();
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
    // Past it: the words at messages.readDistanceM before the eyes, toward the thing, over the height of the eyes by hands.build.wordsFarAboveEyesM.
    const from = eyesAt(numbers.dropFarM + numbers.readDistanceM);
    const first = step(from);
    expect(first.showing).toBe(true);
    expect(first.text).toBe(message(w, id).text);
    const toward = wordsPlace(numbers, lies, from, false).p;
    expect(first.at).toEqual([toward[0], toward[1] + buildOf(w.world).wordsFarAboveEyesM, toward[2]]);
    expect(Math.hypot((first.at as Vec3)[0] - from[0], (first.at as Vec3)[2] - from[2])).toBeCloseTo(numbers.readDistanceM, 9);
    expect((first.at as Vec3)[1]).toBe(eyeY + buildOf(w.world).wordsFarAboveEyesM);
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

describe('the lines of two things in one view', () => {
  it('stand a line\'s step apart where one would lie over the other: the line of the thing farther from his eyes is lifted straight up, and no line lies across a thing he must take', () => {
    // The lead's ruling of Dec 3, 2026, 5:44 AM MT, point 1. One thing is taken at the dock and let down on
    // the floor, at one spot after another along the walker's sight of the words of the thing that still
    // waits, nearer than those and beyond them; its dropped words show above it.
    const plain = new Walk();
    const [down, waits] = carried(plain);
    const hand = (sources.config.hands.items as unknown as Record<string, { hand: HandName }>)[down.id].hand;
    const gapM = engineLetterM + buildOf(plain.world).wordsLineGapM;
    const [droppedId, takeId] = [`${down.id}.dropped`, `${waits.id}.take`];
    const eyes = plain.state.walker.head.p;
    const beside = message(plain, takeId).at as Vec3;
    const sightM = Math.hypot(beside[0] - eyes[0], beside[2] - eyes[2]);
    const way = [(beside[0] - eyes[0]) / sightM, (beside[2] - eyes[2]) / sightM];
    /** How near the way from the eyes to a point passes a place. */
    const passes = (point: Vec3, place: Vec3): number => {
      const d = [point[0] - eyes[0], point[1] - eyes[1], point[2] - eyes[2]];
      const e = [place[0] - eyes[0], place[1] - eyes[1], place[2] - eyes[2]];
      const t = Math.min(1, Math.max(0, (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2])));
      return Math.hypot(e[0] - d[0] * t, e[1] - d[1] * t, e[2] - d[2] * t);
    };
    const SPOTS = 24;
    const lifted: string[] = [];
    let lay = 0;
    for (let k = 1; k <= SPOTS; k += 1) {
      const w = dock(new Walk());
      expect(w.state.walker.head.p).toEqual(eyes);
      grip(w, hand, down.id);
      // From half the way to the waiting thing's words to three and a half times as far.
      const alongM = sightM * (0.5 + (3 * k) / SPOTS);
      const over: Vec3 = [eyes[0] + way[0] * alongM, w.state.walker.feet[1] + buildOf(w.world).reachM * 4, eyes[2] + way[1] * alongM];
      w.tick({ [hand]: { at: over } }).tick({ [hand]: { closed: false } });
      if (w.table.tools[down.id] !== 'down') continue;
      lay += 1;
      w.wait(ticksUntil(w.world, w.world.table.numbers.dropSeconds));
      const [above, take] = [message(w, droppedId), message(w, takeId)];
      expect(above.showing && take.showing, `spot ${k}`).toBe(true);
      // Where each would stand by its own rule: above the thing where it lies, beside the thing that waits.
      const lies = w.hands.things[down.id].pose as Pose;
      const own: Record<string, Vec3> = {
        [droppedId]: [lies.p[0], topOfThing(w.world, down, lies) + buildOf(w.world).wordsAboveM, lies.p[2]],
        [takeId]: takeAt(w.world, waits, take.text, carried(w), eyes),
      };
      const unlifted = linesApart(w.world, { ...above, at: own[droppedId] }, { ...take, at: own[takeId] }, eyes);
      const would = unlifted.acrossM < unlifted.sideBySideM && Math.abs(unlifted.upM) < gapM;
      const now = linesApart(w.world, above, take, eyes);
      // Never one over the other nearer than a letter's height and the gap between two lines.
      expect(now.acrossM < now.sideBySideM && Math.abs(now.upM) < gapM * (1 - 1e-9), `spot ${k}: ${now.acrossM} across, ${now.upM} up`).toBe(false);
      for (const m of [above, take]) {
        const at = m.at as Vec3;
        // A line moves only straight up, and only the line of the thing farther from his eyes, and only where it must.
        expect([at[0], at[2]], `${m.id} at spot ${k}`).toEqual([own[m.id][0], own[m.id][2]]);
        if (would && m.id === unlifted.farther.id) {
          expect(at[1], `${m.id} at spot ${k}`).toBeGreaterThan(own[m.id][1]);
          expect(now.farther.id).toBe(m.id);
          expect(now.upM, `${m.id} at spot ${k}`).toBeCloseTo(gapM, 9);
          lifted.push(m.id);
        } else expect(at[1], `${m.id} at spot ${k}`).toBe(own[m.id][1]);
        // No hand at rest lies in his sight to a letter of the line he looks at, lifted or not.
        expect(behindRestingHands(w.world, eyes, at, linePoints(w.world, at, eyes, m.text, m.letterHeightM)), `${m.id} at spot ${k}`).toEqual([]);
        // No line lies across a thing he must take: the way to its top, its grip and its foot passes clear of every letter.
        for (const other of carried(w)) {
          if (w.hands.things[other.id].place !== 'found') continue;
          const r = foundRound(w.world, other);
          const g = gripPoint(w.world, other, foundPose(w.world, other));
          for (const p of linePoints(w.world, at, eyes, m.text, m.letterHeightM)) for (const y of [r.top, g[1], r.low]) expect(passes([r.x, y, r.z], p), `${m.id} at spot ${k} before the ${other.name}`).toBeGreaterThan(m.letterHeightM / 2);
        }
      }
      // The engine is handed each line where the state has it.
      const drawn = drawing.draw(w.hands, w.state.tick, w.world).filter((t): t is Words => t.is === 'words');
      for (const m of [above, take]) expect(drawn.find((t) => t.id === m.id)?.at).toEqual(m.at);
    }
    expect(lay, 'spots with a floor to lie on').toBeGreaterThan(SPOTS / 2);
    expect(lifted.length, 'spots where a line had to be lifted').toBeGreaterThan(0);
  });
});

describe('the words at the way forward that is shut', () => {
  const route = sources.layout.areas.flatMap((a) => a.path.map((x): Vec3 => [x.p[0], x.p[1], x.p[2]]));
  const solids = sources.layout.areas.flatMap((a) => a.solids);
  const shutLines = (w: Walk): Message[] => shown(w).filter((m) => m.floats === 'shut way');
  const curtainOf = (w: Walk): LayoutSolid => shutSolid(w.world) as LayoutSolid;
  const off = (w: Walk): number => nearestOn(curtainOf(w), w.state.walker.head.p).awayM;
  /** He walks the layout's path on his own feet, point after point up to the one nearest the solid that shuts the way, until `until` holds. */
  const toCurtain = (w: Walk, until: (w: Walk) => boolean): Walk => {
    const last = route.reduce((best, p, i) => (nearestOn(curtainOf(w), p).awayM < nearestOn(curtainOf(w), route[best]).awayM ? i : best), 0);
    for (const p of route.slice(0, last + 1)) { if (until(w)) break; w.walkTo(p, until); }
    return w;
  };
  const within = (w: Walk): boolean => off(w) <= w.world.table.numbers.readDistanceM;
  /** No line stands inside or behind a solid: from his eyes the way to every point of it is clear of every solid of the layout. */
  const onPlan = (w: Walk, at: Vec3): number => Math.hypot(at[0] - w.state.walker.head.p[0], at[2] - w.state.walker.head.p[2]);
  /** No line stands in or behind a solid, ever (the lead's ruling of Dec 3, 2026, 10:12 AM MT: a solid goes before the least distance). */
  /** Half the height of a line's letters beyond one of its points, on his sight of that point: where an edge of letters turned to his eyes can lie. */
  const edgeOf = (eyes: Vec3, p: Vec3, letterHighM: number): Vec3 => {
    const far = Math.hypot(p[0] - eyes[0], p[2] - eyes[2]);
    return far > 0 ? [p[0] + ((p[0] - eyes[0]) / far) * (letterHighM / 2), p[1], p[2] + ((p[2] - eyes[2]) / far) * (letterHighM / 2)] : p;
  };
  const clearOfSolids = (w: Walk, m: Message): void => {
    const eyes = w.state.walker.head.p;
    // The engine turns the letters to his eyes, so an edge of a line over or under his eyes lies farther from him than
    // its middle: each point is held clear half the height of the line's letters beyond it, on his sight of it.
    expect(behindRestingHands(w.world, eyes, m.at as Vec3, linePoints(w.world, m.at as Vec3, eyes, m.text, m.letterHeightM)), m.id).toEqual([]);
    for (const p of linePoints(w.world, m.at as Vec3, eyes, m.text, m.letterHeightM)) {
      const edge = edgeOf(eyes, p, m.letterHeightM);
      for (const s of solids) { const part = insideSolid(eyes, edge, s); expect(part === null || part[0] <= 0, `${m.id} behind or in "${s.name}", or an edge of its letters`).toBe(true); }
    }
  };
  /** Two lines of the shut way in his view: one over the other with a line's step between, wherever they stand across his view. */
  const apartInView = (w: Walk, a: Message, b: Message): ReturnType<typeof linesApart> & { stepsUp: number } => {
    // A line's step is as large in his view as at reading distance: it shrinks with the nearer line's letters.
    const stepM = (letterHeightOf(w.world) + buildOf(w.world).wordsLineGapM) * (Math.min(a.letterHeightM, b.letterHeightM) / letterHeightOf(w.world));
    const eyes = w.state.walker.head.p;
    const now = linesApart(w.world, a, b, eyes);
    // Up: the farther line brought along his sight to the nearer one's distance on the plan, worked out here on its own.
    const plan = (m: Message): number => Math.hypot((m.at as Vec3)[0] - eyes[0], (m.at as Vec3)[2] - eyes[2]);
    const [nearer, farther] = plan(a) <= plan(b) ? [a, b] : [b, a];
    const upM = (((farther.at as Vec3)[1] - eyes[1]) * plan(nearer)) / plan(farther) - ((nearer.at as Vec3)[1] - eyes[1]);
    // One over the other in every pair, also where they would stand side by side (the lead's ruling of Dec 3, 2026,
    // 6:51 AM MT: with empty rows between): the two share no row of his view. The built page reads the same from its pixels (tests/hands/reading.test.mjs).
    expect(Math.abs(upM) < stepM - 1e-9, `${a.id} and ${b.id}: ${now.acrossM} m across, ${upM} m up, a step is ${stepM} m`).toBe(false);
    return { ...now, stepsUp: Math.abs(upM) / stepM };
  };

  it('are placed when he comes within messages.readDistanceM of the solid that shuts it, before that solid where he looks as he comes, and not when the table steps into the state before it', () => {
    const way = shutWay(new Walk().world) as { from: string; wants: string[] };
    expect(way.wants.sort()).toEqual(items.map((i) => i.thing).sort());
    const none = dock(new Walk()).to(way.from);
    const numbers = none.world.table.numbers;
    const solid = curtainOf(none);
    expect(solid).not.toBeNull();
    expect(solids).toContain(solid);

    // The table is in the state before the shut way while he still stands far from it: no line of it shows.
    expect(none.table.at).toBe(way.from);
    expect(off(none)).toBeGreaterThan(numbers.readDistanceM);
    expect(shutLines(none)).toEqual([]);

    // He walks on: the lines show at the first tick that has his eyes within reading distance of the solid.
    let before = Infinity;
    toCurtain(none, (w) => { if (shutLines(w).length > 0) return true; before = off(w); return false; });
    expect(before).toBeGreaterThan(numbers.readDistanceM);
    expect(off(none)).toBeLessThanOrEqual(numbers.readDistanceM);
    expect(off(none)).toBeGreaterThan(0);
    expect(none.table.at).toBe(way.from);
    expect(shutLines(none).map((m) => m.id).sort()).toEqual(items.map((i) => `${i.thing}.leftBehind`).sort());

    const eyes = none.state.walker.head.p;
    const near = nearestOn(solid, eyes);
    const letterM = letterHeightOf(none.world);
    const lines = items.map((i) => message(none, `${i.thing}.leftBehind`));
    for (const [i, item] of items.entries()) {
      expect(lines[i].text).toBe(item.leftBehind);
      expect(lines[i].floats).toBe('shut way');
      // Before the solid: on his way to its nearest point, at reading distance or the height of its own letters before its face, whichever is nearer.
      const at = lines[i].at as Vec3;
      const far = Math.hypot(at[0] - eyes[0], at[2] - eyes[2]);
      expect(far).toBeCloseTo(Math.min(numbers.readDistanceM, near.awayM / (1 + letterM / numbers.readDistanceM)), 9);
      expect(Math.hypot(near.p[0] - at[0], near.p[1] - at[2])).toBeCloseTo(near.awayM - far, 9);
      expect(nearestOn(solid, at).awayM).toBeGreaterThan(0);
      clearOfSolids(none, lines[i]);
    }
    // One over the other with a line's step between, the lower one at the height of his eyes. The step keeps its size
    // in his view as the letters do: it is the share of the full step that the lower line's distance is of the reading distance.
    const lowest = lines.reduce((a, b) => ((a.at as Vec3)[1] <= (b.at as Vec3)[1] ? a : b)).at as Vec3;
    const step = (letterM + buildOf(none.world).wordsLineGapM) * Math.min(1, Math.hypot(lowest[0] - eyes[0], lowest[1] - eyes[1], lowest[2] - eyes[2]) / numbers.readDistanceM);
    expect(Math.min(...lines.map((m) => (m.at as Vec3)[1]))).toBeCloseTo(eyes[1], 9);
    expect(Math.abs((lines[1].at as Vec3)[1] - (lines[0].at as Vec3)[1])).toBeCloseTo(step, 9);
    const pair = apartInView(none, lines[0], lines[1]);
    expect(pair.acrossM).toBeLessThan(pair.sideBySideM);

    // Still in the world: they stay where they were placed while he stands, and as he steps back out of reading distance.
    const were = lines.map((m) => m.at);
    none.wait(3);
    expect(items.map((i) => message(none, `${i.thing}.leftBehind`).at)).toEqual(were);
    // He steps back the way he came. A line turns with his eyes, so an end of one that stood a letter's height
    // before the solid can turn into it as he walks off to the side. Within reading distance of the solid each
    // line still shows at every tick, clear of every solid, before the solid, and the two one over the other.
    // Farther off they stay where they stood when he left reading distance: no line follows him.
    let left: (Vec3 | null)[] | null = null;
    none.walkTo(route[0], (w) => {
      const now = items.map((i) => message(w, `${i.thing}.leftBehind`));
      for (const m of now) expect(m.showing).toBe(true);
      if (within(w)) {
        // And none is lifted off its row for the other, which is itself looked at again in the same tick.
        for (const [i, m] of now.entries()) { clearOfSolids(w, m); expect(nearestOn(solid, m.at as Vec3).awayM).toBeGreaterThan(0); expect((m.at as Vec3)[1]).toBe((were[i] as Vec3)[1]); }
        apartInView(w, now[0], now[1]);
      } else {
        left ??= now.map((m) => m.at);
        expect(now.map((m) => m.at)).toEqual(left);
      }
      return off(w) > numbers.readDistanceM * 4;
    });
    expect(off(none)).toBeGreaterThan(numbers.readDistanceM * 4);
    expect(none.table.at).toBe(way.from);
    expect(left).not.toBeNull();
    for (const [i, at] of (left as unknown as Vec3[]).entries()) expect(Math.hypot(at[0] - (were[i] as Vec3)[0], at[2] - (were[i] as Vec3)[2])).toBeLessThan(lineLengthM(none.world, items[i].leftBehind) / 2);

    // The table's state is the walk's: once it leaves the state before the shut way the lines go.
    dock(none);
    expect(none.table.at).not.toBe(way.from);
    expect(shutLines(none)).toEqual([]);
  });

  it('name each thing the walker lacks: left behind for one never taken, the dropped words at once for one let go, none for one out of reach or with the walker', () => {
    const way = shutWay(new Walk().world) as { from: string; wants: string[] };
    const [first, second] = items;

    // One taken and let down at the dock, the other never taken: nothing until he is at the solid, then both at once.
    const one = letDown(dock(new Walk()), 'main', first.thing).to(way.from);
    const numbers = one.world.table.numbers;
    expect(shutLines(one)).toEqual([]);
    toCurtain(one, within);
    one.tick();
    const said = message(one, `${first.thing}.dropped.shutWay`);
    expect(said.showing).toBe(true);
    expect(said.text).toBe(first.dropped);
    expect(message(one, `${first.thing}.leftBehind`).showing).toBe(false);
    expect(message(one, `${second.thing}.leftBehind`).showing).toBe(true);
    expect(message(one, `${second.thing}.dropped.shutWay`).showing).toBe(false);
    // The dropped words: at reading distance from where he stood as they showed, in the direction of the thing.
    const lies = (one.hands.things[first.thing].pose as Pose).p;
    const at = said.at as Vec3;
    const eyes = one.state.walker.head.p;
    const toThing = Math.hypot(lies[0] - eyes[0], lies[2] - eyes[2]);
    expect(toThing - Math.hypot(lies[0] - at[0], lies[2] - at[2])).toBeGreaterThan(numbers.readDistanceM * 0.9);
    expect(toThing - Math.hypot(lies[0] - at[0], lies[2] - at[2])).toBeLessThanOrEqual(numbers.readDistanceM + 1e-9);
    clearOfSolids(one, said);
    clearOfSolids(one, message(one, `${second.thing}.leftBehind`));

    // One out of reach: it has no words; it comes back by itself.
    const lost = letFall(dock(new Walk()), 'main', first.thing).to(way.from);
    expect(lost.table.tools[first.thing]).toBe('lost');
    expect(shown(lost).filter((m) => m.thing === first.thing)).toEqual([]);
    toCurtain(lost, (w) => within(w) || lost.table.tools[first.thing] !== 'lost');
    lost.tick();
    expect(shown(lost).filter((m) => m.thing === first.thing)).toEqual([]);
    toCurtain(lost, within);
    lost.tick();
    expect(shown(lost).filter((m) => m.thing === first.thing)).toEqual([]);
    expect(shutLines(lost).map((m) => m.id)).toEqual([`${second.thing}.leftBehind`]);

    // Both with the walker: no words at all.
    const both = dock(new Walk());
    items.forEach((item, i) => grip(both, HAND_NAMES[i], item.thing));
    both.to(way.from);
    toCurtain(both, within);
    both.tick();
    expect(within(both)).toBe(true);
    expect(shown(both)).toEqual([]);
  });

  it('stand one over the other in every pair, a line\'s step between, also where they would stand side by side: dropped with left behind, dropped with dropped, and clear of every solid', () => {
    const way = shutWay(new Walk().world) as { from: string; wants: string[] };
    const [first, second] = items;
    /** A point of the floor's air before the solid, a part of its width off its middle, where a hand lets a thing go. */
    const beforeSolid = (w: Walk, share: number): Vec3 => {
      const s = curtainOf(w);
      const feet = w.state.walker.feet;
      const mid = nearestOn(s, [s.centre[0], 0, feet[2]]);
      const out = (feet[2] - mid.p[1]) / 2;
      return [s.centre[0] + ((s.size as number[])[0] * share) / 2, feet[1] + buildOf(w.world).reachM * 2, mid.p[1] + out];
    };

    // Dropped with left behind: he carries the first to the solid, where the line of the second already stands, and lets it down before the solid.
    const one = dock(new Walk());
    grip(one, 'main', first.thing);
    one.to(way.from);
    toCurtain(one, within);
    one.tick();
    expect(shutLines(one).map((m) => m.id)).toEqual([`${second.thing}.leftBehind`]);
    const stood = message(one, `${second.thing}.leftBehind`).at;
    one.tick({ main: { at: beforeSolid(one, 0) } }).tick({ main: { closed: false } }).wait(2);
    // At once: long before its words above it are due.
    expect(message(one, `${first.thing}.dropped`).showing).toBe(false);
    expect(one.table.tools[first.thing]).toBe('down');
    expect(shutLines(one).map((m) => m.id).sort()).toEqual([`${first.thing}.dropped.shutWay`, `${second.thing}.leftBehind`].sort());
    expect(message(one, `${second.thing}.leftBehind`).at).toEqual(stood);
    const mixed = apartInView(one, message(one, `${first.thing}.dropped.shutWay`), message(one, `${second.thing}.leftBehind`));
    // Nearer than reading distance the lines are shorter in the world: the two stand one over the other, a step of that size between (apartInView).
    expect(mixed.acrossM < mixed.sideBySideM ? Math.abs(mixed.upM) : mixed.acrossM).toBeGreaterThan(0);
    for (const m of shutLines(one)) clearOfSolids(one, m);

    // Dropped with dropped: he carries both to the solid and lets both down before it.
    const two = dock(new Walk());
    items.forEach((item, i) => grip(two, HAND_NAMES[i], item.thing));
    two.to(way.from);
    toCurtain(two, within);
    two.tick();
    expect(shutLines(two)).toEqual([]);
    two.tick({ [HAND_NAMES[0]]: { at: beforeSolid(two, 0.2) }, [HAND_NAMES[1]]: { at: beforeSolid(two, -0.2) } }).tick({ [HAND_NAMES[0]]: { closed: false }, [HAND_NAMES[1]]: { closed: false } }).wait(2);
    for (const item of items) expect(two.table.tools[item.thing]).toBe('down');
    expect(shutLines(two).map((m) => m.id).sort()).toEqual(items.map((i) => `${i.thing}.dropped.shutWay`).sort());
    const dropped = apartInView(two, message(two, `${first.thing}.dropped.shutWay`), message(two, `${second.thing}.dropped.shutWay`));
    expect(dropped.acrossM < dropped.sideBySideM ? Math.abs(dropped.upM) : dropped.acrossM).toBeGreaterThan(0);
    for (const m of shutLines(two)) clearOfSolids(two, m);
  });
  it('nearer than messages.readDistanceM keep their size in his view, move with no jump, stand no nearer than hands.build.wordsNearLeastM in open air, and before the solid\'s face, drawn and whole in his view, where he comes nearer to it than that', () => {
    const way = shutWay(new Walk().world) as { from: string; wants: string[] };
    const w = new Walk().to(way.from);
    toCurtain(w, (x) => shutLines(x).length > 0);
    const n = buildOf(w.world);
    const letterM = letterHeightOf(w.world);
    const readM = w.world.table.numbers.readDistanceM;
    const formats = (sources.config as unknown as { formats: { captureFovDegrees: number; preview: { width: number; height: number } } }).formats;
    // Half the view, as a length across for each metre ahead: its width is the config's, its height follows the picture's shape.
    const halfWide = Math.tan((formats.captureFovDegrees * Math.PI) / 360);
    const halfHigh = (halfWide * formats.preview.height) / formats.preview.width;
    const hiddenAt = (eyes: Vec3, p: Vec3): boolean => solids.some((s) => { const part = insideSolid(eyes, p, s); return part !== null && part[0] > 0; });
    const lower = shutLines(w).reduce((a, b) => ((a.at as Vec3)[1] <= (b.at as Vec3)[1] ? a : b));
    const row = (lower.at as Vec3)[1];
    const first = lower.at as Vec3;
    let before = new Map(shutLines(w).map((m) => [m.id, m.at as Vec3]));
    let eyesBefore = w.state.walker.head.p;
    let stoodStill = 0;
    let moved = 0;
    let nearerThanLeast = 0;
    // On along his path to its point nearest the solid.
    const nearest = route.reduce((best, p) => (nearestOn(curtainOf(w), p).awayM < nearestOn(curtainOf(w), best).awayM ? p : best), route[0]);
    w.walkTo(nearest, (x) => {
      const now = shutLines(x);
      const eyes = x.state.walker.head.p;
      // Every line is drawn at every tick, however near he comes to the solid.
      expect(now.length, `at ${off(x)} m from the solid`).toBe(items.length);
      const face = nearestOn(curtainOf(x), eyes);
      const look = [(face.p[0] - eyes[0]) / face.awayM, (face.p[1] - eyes[2]) / face.awayM];
      for (const m of now) {
        const at = m.at as Vec3;
        // In or behind no solid, ever.
        clearOfSolids(x, m);
        // The same angle as at reading distance: its letters are as high as its distance from his eyes is a share of that distance.
        const away = Math.hypot(at[0] - eyes[0], at[1] - eyes[1], at[2] - eyes[2]);
        expect(m.letterHeightM, `${m.id} at ${away} m`).toBeCloseTo(letterM * Math.min(1, away / readM), 12);
        // Whole inside the frame while he looks at the face: every point of the line, and a letter's height over and under it.
        expect(behindRestingHands(x.world, eyes, at, linePoints(x.world, at, eyes, m.text, m.letterHeightM)), `${m.id} at ${away} m`).toEqual([]);
        for (const p of linePoints(x.world, at, eyes, m.text, m.letterHeightM)) {
          const ahead = (p[0] - eyes[0]) * look[0] + (p[2] - eyes[2]) * look[1];
          const across = (p[0] - eyes[0]) * -look[1] + (p[2] - eyes[2]) * look[0];
          expect(ahead, `${m.id} at ${off(x)} m from the solid: before his eyes`).toBeGreaterThan(0);
          expect(Math.abs(across), `${m.id} at ${off(x)} m from the solid: across the frame`).toBeLessThan(ahead * halfWide);
          expect(Math.abs(p[1] - eyes[1]) + m.letterHeightM, `${m.id} at ${off(x)} m from the solid: up the frame`).toBeLessThan(ahead * halfHigh);
        }
        // In open air never nearer than the least distance: where it stands nearer, a solid stands on that sight at the least distance.
        if (onPlan(x, at) < n.wordsNearLeastM - 1e-9) {
          nearerThanLeast += 1;
          const k = n.wordsNearLeastM / onPlan(x, at);
          const out: Vec3 = [eyes[0] + (at[0] - eyes[0]) * k, at[1], eyes[2] + (at[2] - eyes[2]) * k];
          const high = letterM * Math.min(1, Math.hypot(out[0] - eyes[0], out[1] - eyes[1], out[2] - eyes[2]) / readM);
          expect(linePoints(x.world, out, eyes, m.text, high).some((p) => hiddenAt(eyes, edgeOf(eyes, p, high))), `${m.id} stands ${onPlan(x, at)} m from his eyes, nearer than the least distance, with no solid at that distance for it or an edge of its letters`).toBe(true);
          // And it stands before the face by no more than the solid asks: within the height of a letter at reading distance.
          expect(nearestOn(curtainOf(x), at).awayM, `${m.id} before the face`).toBeGreaterThan(0);
        }
        // No jump: in one tick it goes no farther than its bounded speed allows and what he himself walked.
        const was = before.get(m.id) as Vec3;
        const walked = Math.hypot(eyes[0] - eyesBefore[0], eyes[1] - eyesBefore[1], eyes[2] - eyesBefore[2]);
        const went = Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]);
        expect(went, `${m.id} moved ${went} m in a tick in which he walked ${walked} m`).toBeLessThanOrEqual(n.wordsMoveMps * x.world.tickSeconds + walked + 1e-9);
        if (m.id === lower.id) { if (went === 0) stoodStill += 1; else moved += 1; }
      }
      // One step over the other, however little the two differ in their distance from him: the upper line never goes up
      // a second step (on its way down to a row that sinks as he comes near it is a little over one step, never half a step more).
      expect(apartInView(x, now[0], now[1]).stepsUp, `at ${off(x)} m from the solid: steps between the two lines`).toBeLessThan(1 + 1 / 2);
      expect((message(x, lower.id).at as Vec3)[1], 'the lower line in its row').toBe(row);
      // Farther from it than the least distance, a line that is clear stands where it stood: not a digit of its place moves.
      if (onPlan(x, first) > n.wordsNearLeastM && off(x) > n.wordsNearLeastM + letterM) expect(message(x, lower.id).at).toEqual(first);
      before = new Map(now.map((m) => [m.id, m.at as Vec3]));
      eyesBefore = eyes;
      return false;
    });
    expect(within(w)).toBe(true);
    // He came nearer to the solid than the least distance on this walk: the line stood still at first, then gave way, and stands before the face, nearer to him than the least distance.
    expect(off(w)).toBeLessThan(n.wordsNearLeastM);
    expect(stoodStill).toBeGreaterThan(0);
    expect(moved).toBeGreaterThan(0);
    expect(nearerThanLeast).toBeGreaterThan(0);
    const ends = message(w, lower.id);
    expect(onPlan(w, ends.at as Vec3)).toBeLessThan(off(w));
    expect(onPlan(w, ends.at as Vec3)).toBeGreaterThan(off(w) - 2 * letterM);
  });
  it('go to a place that moved at hands.build.wordsMoveMps and no faster: a line that stood behind the solid comes before it tick by tick, with no jump, and then stands', () => {
    const way = shutWay(new Walk().world) as { from: string; wants: string[] };
    const w = new Walk().to(way.from);
    toCurtain(w, (x) => shutLines(x).length > 0);
    const n = buildOf(w.world);
    const moveM = n.wordsMoveMps * w.world.tickSeconds;
    const eyes = w.state.walker.head.p;
    const solid = curtainOf(w);
    const lower = shutLines(w).reduce((a, b) => ((a.at as Vec3)[1] <= (b.at as Vec3)[1] ? a : b));
    const stands = lower.at as Vec3;
    // The same line a tick ago, as far behind the solid's face as he stands before it: on his sight, hidden by the solid.
    const [dx, dz] = [stands[0] - eyes[0], stands[2] - eyes[2]];
    const far = Math.hypot(dx, dz);
    const behindM = far + 2 * off(w);
    const behind: Vec3 = [eyes[0] + (dx / far) * behindM, stands[1], eyes[2] + (dz / far) * behindM];
    expect(linePoints(w.world, behind, eyes, lower.text, lower.letterHeightM).some((p) => { const part = insideSolid(eyes, p, solid); return part !== null && part[0] > 0; }), 'the place a tick ago is hidden by the solid').toBe(true);
    let before: Message[] = w.hands.messages.map((m) => (m.id === lower.id ? { ...m, at: behind } : m));
    let farWords = w.hands.far;
    let was = behind;
    let ticks = 0;
    let atBound = 0;
    for (; ticks < Math.ceil(behindM / moveM) * 2; ticks += 1) {
      const got = wordsOf(w.world, w.table, w.hands.things, eyes, before, farWords);
      const now = (got.messages.find((m) => m.id === lower.id) as Message).at as Vec3;
      const moved = Math.hypot(now[0] - was[0], now[1] - was[1], now[2] - was[2]);
      // He stands: the line alone moves, and never farther in a tick than its bound.
      expect(moved, `tick ${ticks}`).toBeLessThanOrEqual(moveM + 1e-9);
      if (moved > moveM - 1e-9) atBound += 1;
      before = got.messages;
      farWords = got.far;
      if (moved === 0) break;
      was = now;
    }
    // It came the whole way at its bound, in as many ticks as the way is long, and stands before the solid, clear.
    expect(atBound).toBeGreaterThan(1);
    expect(atBound).toBeGreaterThanOrEqual(Math.floor((2 * off(w) - 2 * letterHeightOf(w.world)) / moveM));
    const ends = before.find((m) => m.id === lower.id) as Message;
    expect(linePoints(w.world, ends.at as Vec3, eyes, ends.text, ends.letterHeightM).some((p) => { const part = insideSolid(eyes, p, solid); return part !== null && part[0] > 0; }), 'where it ends it is clear of the solid').toBe(false);
  });
  it('are brought before a solid: a line whose end would stand in the solid that shuts the way is nearer to him than reading distance, on his way to the thing, and clear', () => {
    const way = shutWay(new Walk().world) as { from: string; wants: string[] };
    const [first, second] = items;
    const w = dock(new Walk());
    grip(w, 'main', first.thing);
    w.to(way.from);
    const numbers = w.world.table.numbers;
    const solid = curtainOf(w);
    const size = solid.size as number[];
    // He comes to the solid's one end, well within reading distance of it, and lets the thing down at its foot near the other end.
    toCurtain(w, (x) => off(x) <= numbers.readDistanceM / 3);
    const face = nearestOn(solid, w.state.walker.head.p).p;
    const feet = w.state.walker.feet;
    w.walkTo([solid.centre[0] + size[0] / 2, feet[1], feet[2]]);
    w.tick();
    expect(within(w)).toBe(true);
    expect(shutLines(w).map((m) => m.id)).toEqual([`${second.thing}.leftBehind`]);
    const footM = sources.config.walk.bodyWidthM / 10;
    const front = Math.sign(w.state.walker.feet[2] - face[1]);
    w.tick({ main: { at: [solid.centre[0] - (size[0] / 2) * 0.8, w.state.walker.feet[1] + buildOf(w.world).reachM * 2, face[1] + front * footM] } }).tick({ main: { closed: false } }).wait(2);
    expect(w.table.tools[first.thing]).toBe('down');
    const said = message(w, `${first.thing}.dropped.shutWay`);
    expect(said.showing).toBe(true);
    const eyes = w.state.walker.head.p;
    const lies = (w.hands.things[first.thing].pose as Pose).p;
    const at = said.at as Vec3;
    // Where the walk's own rule has the words, at reading distance toward the thing, an end of the line would stand in the solid.
    const plain = wordsPlace(numbers, lies, eyes, true).p;
    expect(Math.hypot(plain[0] - eyes[0], plain[2] - eyes[2])).toBeCloseTo(numbers.readDistanceM, 9);
    const hides = linePoints(w.world, [plain[0], at[1], plain[2]], eyes, said.text, said.letterHeightM).some((p) => { const part = insideSolid(eyes, p, solid); return part !== null && part[0] > 0; });
    expect(hides, 'the line at reading distance would stand in or behind the solid').toBe(true);
    // So it stands nearer, on the same way to the thing, and clear of every solid.
    const far = Math.hypot(at[0] - eyes[0], at[2] - eyes[2]);
    expect(far).toBeLessThan(numbers.readDistanceM - letterHeightOf(w.world) / 2);
    expect(far).toBeGreaterThan(0);
    const toThing = Math.hypot(lies[0] - eyes[0], lies[2] - eyes[2]);
    expect(Math.hypot(lies[0] - at[0], lies[2] - at[2])).toBeCloseTo(toThing - far, 9);
    for (const m of shutLines(w)) clearOfSolids(w, m);

    // Nearer the solid than half the line is long, his sight to the thing runs along its face and no place on that
    // sight is clear: there the line stands before the solid, as a left-behind line does, and clear.
    // On that walk no line jumps: in a tick it goes no farther than hands.build.wordsMoveMps allows and he himself walked.
    const moveM = buildOf(w.world).wordsMoveMps * w.world.tickSeconds;
    let stoodAt = new Map(shutLines(w).map((m) => [m.id, m.at as Vec3]));
    let eyesWere = w.state.walker.head.p;
    const noJump = (x: Walk): void => {
      const eyesNow = x.state.walker.head.p;
      const walked = Math.hypot(eyesNow[0] - eyesWere[0], eyesNow[1] - eyesWere[1], eyesNow[2] - eyesWere[2]);
      for (const m of shutLines(x)) {
        const was = stoodAt.get(m.id);
        if (was === undefined) continue;
        const now = m.at as Vec3;
        const moved = Math.hypot(now[0] - was[0], now[1] - was[1], now[2] - was[2]);
        expect(moved, `${m.id} moved ${moved} m in a tick in which he walked ${walked} m`).toBeLessThanOrEqual(moveM + walked + 1e-9);
      }
      stoodAt = new Map(shutLines(x).map((m) => [m.id, m.at as Vec3]));
      eyesWere = eyesNow;
    };
    w.walkTo([w.state.walker.feet[0], feet[1], face[1]], (x) => { noJump(x); return off(x) <= lineLengthM(x.world, said.text) / 3; });
    w.tick();
    noJump(w);
    expect(off(w)).toBeLessThan(lineLengthM(w.world, said.text) / 2);
    expect(shutLines(w).map((m) => m.id).sort()).toEqual([`${first.thing}.dropped.shutWay`, `${second.thing}.leftBehind`].sort());
    for (const m of shutLines(w)) { clearOfSolids(w, m); expect(nearestOn(solid, m.at as Vec3).awayM).toBeGreaterThan(0); }
    const [low, high] = shutLines(w);
    apartInView(w, low, high);
  });
});

describe('the words are made on a change only', () => {
  // The lead's note n2550, point 3 (Dec 4, 2026): the words were made at every tick, a sixth of a step. They are
  // made where something they hang on has changed, and handed back as they stood where nothing has; and what is
  // handed back is, value for value, what making them anew gives.
  it('are handed back as they stood while nothing they hang on changes, and are made anew when his eyes, a thing\'s place, a thing where it lies, a line of the tick before or the far words change', () => {
    const w = dock(new Walk());
    const tool = carried(w)[0];
    letDown(w, 'main', tool.id);
    w.wait(ticksUntil(w.world, w.world.table.numbers.dropSeconds));
    const numbers = w.world.table.numbers;
    const lies = (w.hands.things[tool.id].pose as Pose).p;
    // Far from the thing, so that its words show once more at reading distance: a line with a count of ticks.
    const eyes: Vec3 = [lies[0], w.state.walker.head.p[1], lies[2] + numbers.dropFarM + numbers.readDistanceM];
    const first = wordsOf(w.world, w.table, w.hands.things, eyes, [], {});
    expect(first.far[tool.id]?.state).toBe('showing');
    const made = (): number => wordsMadeTimes(w.world);
    // The same once more: the same words, the very same, and nothing made.
    let count = made();
    expect(wordsOf(w.world, w.table, w.hands.things, eyes, [], {})).toBe(first);
    expect(wordsOf(w.world, w.table, w.hands.things, [eyes[0], eyes[1], eyes[2]], [], {})).toBe(first);
    expect(made()).toBe(count);
    // Asked a second time in a tick is another asking: made, and kept beside the first.
    const second = wordsOf(w.world, w.table, w.hands.things, eyes, first.messages, first.far, true);
    expect(made()).toBe(count + 1);
    expect(wordsOf(w.world, w.table, w.hands.things, eyes, first.messages, first.far, true)).toBe(second);
    expect(wordsOf(w.world, w.table, w.hands.things, eyes, [], {})).toBe(first);
    expect(made()).toBe(count + 1);
    // Each thing they hang on, changed alone: made anew, and what comes is what making them gives.
    const moved: Vec3 = [eyes[0] + numbers.readDistanceM / 100, eyes[1], eyes[2]];
    const thingMoved = { ...w.hands.things, [tool.id]: { ...w.hands.things[tool.id], pose: { ...(w.hands.things[tool.id].pose as Pose), p: [lies[0] + numbers.readDistanceM / 100, lies[1], lies[2]] as Vec3 } } };
    const taken = { ...w.table, tools: { ...w.table.tools, [tool.id]: 'hand' as const } };
    const lineMoved = first.messages.map((m) => (m.id === `${tool.id}.dropped.far` ? { ...m, at: [(m.at as Vec3)[0], (m.at as Vec3)[1] + numbers.readDistanceM / 100, (m.at as Vec3)[2]] as Vec3 } : m));
    const lineGone = first.messages.map((m) => (m.showing ? { ...m, showing: false } : m));
    const farOn = { [tool.id]: { ...first.far[tool.id], ticksLeft: first.far[tool.id].ticksLeft - 1 } };
    const changes: [string, Parameters<typeof wordsOf>][] = [
      ['his eyes', [w.world, w.table, w.hands.things, moved, first.messages, first.far]],
      ['where the thing lies', [w.world, w.table, thingMoved, eyes, first.messages, first.far]],
      ['the thing in a hand', [w.world, taken, w.hands.things, eyes, first.messages, first.far]],
      ['a line of the tick before, moved', [w.world, w.table, w.hands.things, eyes, lineMoved, first.far]],
      ['the lines of the tick before, none showing', [w.world, w.table, w.hands.things, eyes, lineGone, first.far]],
      ['the far words a tick on', [w.world, w.table, w.hands.things, eyes, first.messages, farOn]],
    ];
    for (const [what, args] of changes) {
      // From the unchanged asking each time, so that the one change alone lies between the two.
      const base = wordsOf(w.world, w.table, w.hands.things, eyes, first.messages, first.far);
      expect(wordsOf(w.world, w.table, w.hands.things, eyes, first.messages, first.far), what).toBe(base);
      count = made();
      const got = wordsOf(...args);
      expect(made(), `${what}: made anew`).toBe(count + 1);
      expect(got, what).not.toBe(base);
      expect(got, what).toEqual(wordsMade(...args));
    }
  });

  it('are not made while the walker stands, are made as he walks, and are at every tick of a walk with a thing let down what making them at that tick gives', () => {
    const w = dock(new Walk());
    const tool = carried(w)[0];
    const sameAsMade = (was: Walk['hands'], what: string): void => {
      // The tick's own asking once more, from the hands of the tick before: what the state holds is what making gives.
      const made = wordsMade(w.world, w.table, w.hands.things, w.state.walker.head.p, was.messages, was.far);
      expect(w.hands.messages, what).toEqual(made.messages);
      expect(w.hands.far, what).toEqual(made.far);
    };
    // He stands: after the first tick of standing nothing changes, and nothing is made.
    w.wait(2);
    let count = wordsMadeTimes(w.world);
    for (let i = 0; i < 20; i += 1) { const was = w.hands; w.tick(); sameAsMade(was, `standing, tick ${i}`); }
    // sameAsMade makes them itself once a tick, in this test: beyond that, none.
    expect(wordsMadeTimes(w.world) - count).toBe(20);
    // A thing let down, its words due after messages.dropSeconds: he stands through it, then walks away from it.
    letDown(w, 'main', tool.id);
    for (let i = 0; i < ticksUntil(w.world, w.world.table.numbers.dropSeconds) + 2; i += 1) { const was = w.hands; w.tick(); sameAsMade(was, `the thing down, tick ${i}`); }
    expect(message(w, `${tool.id}.dropped`).showing).toBe(true);
    const feet = w.state.walker.feet;
    const lies = (w.hands.things[tool.id].pose as Pose).p;
    const far = w.world.table.numbers.dropFarM + w.world.table.numbers.readDistanceM;
    const out = Math.hypot(feet[0] - lies[0], feet[2] - lies[2]) || 1;
    const to: Vec3 = [lies[0] + ((feet[0] - lies[0]) / out) * far, feet[1], lies[2] + ((feet[2] - lies[2]) / out) * far];
    count = wordsMadeTimes(w.world);
    let ticks = 0;
    let was = w.hands;
    w.walkTo(to, (now) => { if (ticks > 0) sameAsMade(was, `walking, tick ${ticks}`); was = now.hands; ticks += 1; return ticks > 600; });
    expect(ticks).toBeGreaterThan(20);
    // As he walks his eyes move at every tick: the words are made at every tick, at the least (and once more by this test).
    expect(wordsMadeTimes(w.world) - count).toBeGreaterThanOrEqual(2 * (ticks - 2));
  });
});

describe('the lines come and go softly', () => {
  // The lead's note n2550, point 1 (Dec 4, 2026): the state hands the engine, for each line, how many ticks it
  // has stood and in how many it is gone; the lengths are the engine's keys, engine.wordsFadeInSeconds and
  // engine.wordsFadeOutSeconds, and the hands hold none of their own.
  const engine = (sources.config as unknown as { engine: { wordsFadeInSeconds: number; wordsFadeOutSeconds: number } }).engine;
  const withEngine = (keys: Record<string, unknown>) => ({ ...sources, config: { ...sources.config, engine: { ...(sources.config as unknown as { engine: Record<string, unknown> }).engine, ...keys } } }) as unknown as typeof sources;

  it('count the ticks of the engine\'s two keys, and are refused by the key\'s name where the config does not hold one', () => {
    const w = new Walk();
    const fade = fadeTicksOf(w.world);
    expect(fade).toEqual({ comes: Math.round(engine.wordsFadeInSeconds / w.world.tickSeconds), goes: Math.round(engine.wordsFadeOutSeconds / w.world.tickSeconds) });
    expect(fade.comes).toBeGreaterThan(1);
    expect(fade.goes).toBeGreaterThan(1);
    // Another length in the config, another count: no number of the hands' own stands in its place.
    const longer = new Walk({ sources: withEngine({ wordsFadeInSeconds: engine.wordsFadeInSeconds * 2, wordsFadeOutSeconds: engine.wordsFadeOutSeconds * 3 }) });
    expect(fadeTicksOf(longer.world)).toEqual({ comes: Math.round((engine.wordsFadeInSeconds * 2) / w.world.tickSeconds), goes: Math.round((engine.wordsFadeOutSeconds * 3) / w.world.tickSeconds) });
    expect(() => new Walk({ sources: withEngine({ wordsFadeInSeconds: undefined }) })).toThrow(/engine\.wordsFadeInSeconds/);
    expect(() => new Walk({ sources: withEngine({ wordsFadeOutSeconds: -1 }) })).toThrow(/engine\.wordsFadeOutSeconds/);
  });

  it('are whole at once where they stand when the world is made, count from 0 where they come later, and count no further than the engine takes to let a line come', () => {
    const w = new Walk();
    const fade = fadeTicksOf(w.world);
    for (const item of items) {
      const m = message(w, `${item.thing}.take`);
      expect(m.showing).toBe(true);
      expect(m.shownTicks, `${m.id} when the world is made`).toBe(fade.comes);
      expect(m.goesInTicks).toBeNull();
    }
    w.wait(3);
    for (const item of items) expect(message(w, `${item.thing}.take`).shownTicks).toBe(fade.comes);
    // The words above a thing let down come later: 0 at the tick they come, one more at each tick, and then no more.
    dock(w);
    const tool = carried(w)[0];
    letDown(w, 'main', tool.id);
    const id = `${tool.id}.dropped`;
    expect(message(w, id).shownTicks).toBe(0);
    for (let i = 0; i < 100000 && !message(w, id).showing; i += 1) w.tick();
    expect(message(w, id).showing).toBe(true);
    expect(message(w, id).shownTicks).toBe(0);
    for (let i = 1; i <= fade.comes + 3; i += 1) {
      w.tick();
      expect(message(w, id).shownTicks, `tick ${i}`).toBe(Math.min(i, fade.comes));
      expect(message(w, id).goesInTicks).toBeNull();
    }
  });

  it('show no longer at the tick their thing is taken, and go where they stood for the ticks the engine takes to let a line go: the words to take a thing and the words above one that lay', () => {
    const w = dock(new Walk());
    const fade = fadeTicksOf(w.world);
    const tool = carried(w)[0];
    const goes = (id: string, stood: Vec3 | null): void => {
      for (let left = fade.goes - 1; left >= 1; left -= 1) {
        const m = message(w, id);
        expect(m.showing, `${id}, ${left} ticks left`).toBe(false);
        expect(m.goesInTicks, id).toBe(left);
        expect(m.shownTicks, id).toBe(fade.comes);
        expect(m.at).not.toBeNull();
        if (stood) expect(m.at).toEqual(stood);
        // It is handed in still, with both counts.
        const line = (drawing.draw(w.hands, w.state.tick, w.world) as Words[]).find((x) => x.is === 'words' && x.id === id) as Words;
        expect(line, `${id} is handed in while it goes`).toBeDefined();
        expect([line.shownTicks, line.goesInTicks]).toEqual([fade.comes, left]);
        w.tick();
      }
      expect(message(w, id).goesInTicks, `${id} gone`).toBeNull();
      expect(message(w, id).showing).toBe(false);
      expect((drawing.draw(w.hands, w.state.tick, w.world) as Words[]).some((x) => x.is === 'words' && x.id === id)).toBe(false);
    };
    // The words to take it: a hand takes it.
    grip(w, 'main', tool.id);
    expect(w.table.tools[tool.id]).toBe('hand');
    goes(`${tool.id}.take`, null);
    // Let down; its words above it show and stand; a hand takes it again.
    w.tick({ main: { at: away(w) } }).tick({ main: { closed: false } });
    const id = `${tool.id}.dropped`;
    for (let i = 0; i < 100000 && !message(w, id).showing; i += 1) w.tick();
    w.wait(fade.comes);
    const stood = message(w, id).at as Vec3;
    expect(message(w, id).shownTicks).toBe(fade.comes);
    grip(w, 'main', tool.id);
    expect(w.table.tools[tool.id]).toBe('hand');
    goes(id, stood);
  });

  it('go at once where their thing came back to its place, and count a tick asked twice once', () => {
    const w = dock(new Walk());
    const fade = fadeTicksOf(w.world);
    const tool = carried(w)[0];
    letDown(w, 'main', tool.id);
    const id = `${tool.id}.dropped`;
    for (let i = 0; i < 100000 && !message(w, id).showing; i += 1) w.tick();
    w.wait(2);
    const eyes = w.state.walker.head.p;
    const line = (got: { messages: Message[] }): Message => got.messages.find((m) => m.id === id) as Message;
    expect(line(w.hands).shownTicks).toBe(2);
    // Back on the walker, as a thing out of reach comes back (kit/02-SUBJECT.md): its words go at once.
    const back = { ...w.table, tools: { ...w.table.tools, [tool.id]: 'rides' as const } };
    const gone = wordsMade(w.world, back, w.hands.things, eyes, w.hands.messages, w.hands.far);
    expect(line(gone).showing).toBe(false);
    expect(line(gone).goesInTicks).toBeNull();
    // In a hand: they go softly; the same tick asked a second time counts no further.
    const taken = { ...w.table, tools: { ...w.table.tools, [tool.id]: 'hand' as const } };
    const first = wordsMade(w.world, taken, w.hands.things, eyes, w.hands.messages, w.hands.far);
    expect(line(first).goesInTicks).toBe(fade.goes - 1);
    const again = wordsMade(w.world, taken, w.hands.things, eyes, first.messages, first.far, true);
    expect(line(again).goesInTicks).toBe(fade.goes - 1);
    const next = wordsMade(w.world, taken, w.hands.things, eyes, again.messages, again.far);
    expect(line(next).goesInTicks).toBe(fade.goes - 2);
    // Going, and the thing lies again where its words show: the line comes from the share it had gone to, and goes no more.
    const half = Math.floor(fade.goes / 2);
    const halfGone = first.messages.map((m) => (m.id === id ? { ...m, shownTicks: fade.comes, goesInTicks: half } : m));
    const shownAgain = wordsMade(w.world, w.table, w.hands.things, eyes, halfGone, first.far);
    expect(line(shownAgain).showing).toBe(true);
    expect(line(shownAgain).shownTicks).toBe(Math.round((fade.comes * half) / fade.goes));
    expect(line(shownAgain).shownTicks).toBeGreaterThan(0);
    expect(line(shownAgain).shownTicks).toBeLessThan(fade.comes);
    expect(line(shownAgain).goesInTicks).toBeNull();
    // And a line that stands: one more tick stood at a tick's first asking, none at its second.
    const on = wordsMade(w.world, w.table, w.hands.things, eyes, w.hands.messages, w.hands.far);
    expect(line(on).shownTicks).toBe(3);
    expect(line(wordsMade(w.world, w.table, w.hands.things, eyes, on.messages, on.far, true)).shownTicks).toBe(3);
  });

  it('count down their own time where they show once at reading distance: they are gone in as many ticks as they have left', () => {
    const w = dock(new Walk());
    const tool = carried(w)[0];
    letDown(w, 'main', tool.id);
    w.wait(ticksUntil(w.world, w.world.table.numbers.dropSeconds));
    const numbers = w.world.table.numbers;
    const lies = (w.hands.things[tool.id].pose as Pose).p;
    const eyes: Vec3 = [lies[0], w.state.walker.head.p[1], lies[2] + numbers.dropFarM + numbers.readDistanceM];
    const farLine = (got: { messages: Message[] }): Message => got.messages.find((m) => m.id === `${tool.id}.dropped.far`) as Message;
    let got = wordsOf(w.world, w.table, w.hands.things, eyes, [], {});
    const ticks = Math.round(buildOf(w.world).wordsFarSeconds / w.world.tickSeconds);
    expect(farLine(got).showing).toBe(true);
    expect([farLine(got).shownTicks, farLine(got).goesInTicks]).toEqual([0, ticks]);
    for (let i = 1; i < ticks; i += 1) {
      got = wordsOf(w.world, w.table, w.hands.things, eyes, got.messages, got.far);
      expect(farLine(got).showing, `tick ${i}`).toBe(true);
      expect(farLine(got).goesInTicks, `tick ${i}`).toBe(ticks - i);
      expect(farLine(got).goesInTicks).toBe(got.far[tool.id].ticksLeft);
    }
    // Its time is up: gone, and it does not go a second time.
    got = wordsOf(w.world, w.table, w.hands.things, eyes, got.messages, got.far);
    expect(farLine(got).showing).toBe(false);
    expect(farLine(got).goesInTicks).toBeNull();
  });
});

// Added by the deputy's note n4049 (the lead's ruling on the pick-up messages, point b): kit/03-METHOD.md, Words
// in the world, "English only", which no case held.
describe('the language of the words', () => {
  it('is English only, as far as code can tell: messages.language says so, and every line the config has and every line the hands make is of the twenty-six letters, spaces and plain marks', () => {
    // The kit's own word for the language, no name of the world.
    expect((sources.config.messages as unknown as { language: string }).language).toBe('English');
    const w = new Walk();
    const lines = [...items.flatMap((i) => [i.take, i.dropped, i.leftBehind]), ...later.map((i) => i.dropped), ...w.hands.messages.map((m) => m.text)];
    expect(lines.length).toBeGreaterThan(items.length);
    // The file's own bound, no number of the world: a line begins with a capital, ends with a full stop, and holds nothing but letters, spaces and these marks.
    const english = /^[A-Z][A-Za-z ,'-]*\.$/;
    for (const text of lines) expect(text, text).toMatch(english);
    // The broken copies: a letter with a mark over it, a letter of another alphabet, a line of no letters.
    for (const text of ['Prends la machette, lá.', 'Take the machéte.', 'Возьми мачете.', '12.']) expect(text, text).not.toMatch(english);
  });
});
