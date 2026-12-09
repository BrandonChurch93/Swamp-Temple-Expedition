/**
 * The two steps of the kit's scripted run that no page test held at a desktop (kit/03-METHOD.md, Words in the
 * world: "on the blockout, at a desktop and in the emulator with the Quest 3 profile, a scripted run: pick up, drop
 * near, drop far, drop out of reach, arrive without a tool, and set the stone disc down and cut beside it"):
 *
 *   - drop out of reach: a thing he must carry is let go over a place where no floor lies. It has no place, the
 *     drawer draws neither it nor a line of it, and after messages.returnSeconds, no tick sooner and none later,
 *     it is back where its returnsTo says, drawn again, where the hand takes it;
 *   - the stone disc set down and the cut beside it: the disc lies within reach while he cuts the vines. Its
 *     count stands still for as long as the cut holds its words, starts anew when the cutting ends, and its words
 *     come messages.dropSeconds after that, above the disc, drawn by the drawer.
 *
 * Both run on the built page in the desktop view: a capture page with no device and no session, driven by the
 * written inputs of a take, as tests/hands/reading.test.mjs drives its page. Only the state and the drawer's
 * list are read; no picture is read or kept, so the page is a small one. The same two steps in a session of the
 * headset emulator: tests/hands/lost-emulator.test.mjs and tests/hands/disc-emulator.test.mjs. The other four
 * steps at a desktop: tests/hands/page.test.mjs (pick up) and tests/hands/reading.test.mjs (drop near, drop far,
 * arrive without a tool).
 */
import { execFileSync } from 'node:child_process';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { writeOut } from '../../tools/lib/capture.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld, lookOf } from '../../src/capture/hand-rest.ts';
import { headingOf } from '../../src/walk/geometry.ts';
import { floorAt, makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { partOf } from '../../src/hands/draw.ts';
import { HANDS, HAND_NAMES, buildOf } from '../../src/hands/numbers.ts';
import { bodyOf, gripPoint, ridePoint, ridePose } from '../../src/hands/places.ts';
import { nearestOn } from '../../src/hands/messages.ts';
import { Walk, inRig, sources, ticksUntil } from '../../src/hands/testing.ts';
import { grown, shapeOf, thingOf, within } from '../../src/scenes/area.ts';
import { CUT, cutBuildOf, cutRow } from '../../src/scenes/cut.ts';
import { glideTicks } from './glide.mjs';
import { onceMore } from './once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-desk', 'dist');
const out = (name) => rootPath('out', 'work', 'hands', 'reading', name);
/** The build of the page and each case have this long, as the two emulator files beside this one. The file's own. */
const TEST_MS = 600000;
/** The page is opened this many times smaller each way than the preview's: only its state and its drawer's list are read. The file's own, as tests/hands/reading.test.mjs has it. */
const SMALLER = 8;
/** The ways about his feet in which a place over no floor is looked for, a ring at a time. The file's own, as tests/hands/lost-emulator.test.mjs has it. */
const WAYS = 16;
const small = { width: Math.round(config.formats.preview.width / SMALLER), height: Math.round(config.formats.preview.height / SMALLER) };
const frameOf = (tick) => Math.ceil((tick / config.clock.tickHz) * config.clock.captureFps);
const tickOf = (frame) => (frame * config.clock.tickHz) / config.clock.captureFps;
const onPlan = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
/** His two hands where a desktop holds them before him, in the rig's frame. */
const atRest = () => Object.fromEntries(HAND_NAMES.map((hand) => [hand, handHeld(hand, [0, config.walk.eyeHeightM, 0], 0, config.engine, { yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM })]));
/** Every hand closed, or every hand open. */
const allHands = (closed) => Object.fromEntries(HAND_NAMES.map((hand) => [hand, closed]));
let server;
let launched;
const contexts = [];

beforeAll(async () => {
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  server = await serveDist({ dir });
  launched = await launchBrowser();
}, TEST_MS);

afterEach(async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
});

afterAll(async () => {
  for (const context of contexts) await context.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, TEST_MS);

/**
 * The page's clock stepped to tick `from` in one go, then a tick at a time until what `end` names has come, or to
 * the bound of ticks. One question to the page: no frame is drawn between two ticks. Given back: the state at
 * that tick and, where a thing was waited on at a place, in how many of those ticks, the thing still there, a
 * line of it showed.
 *
 *   { until: 'tick' }                                     the bound itself
 *   { until: 'at', place }                                the table has the walker at the place
 *   { until: 'near', point, withinM, place, stillTicks }  his feet within withinM of the point, on plan, and the
 *                                                         table at the place; or he came no nearer for stillTicks
 *   { until: 'words', slot, id, showing }                 the line shows, or does not, as asked
 *   { until: 'quiet', slot, thing }                       no line of the thing shows or is still going
 *   { until: 'moved', slot, thing, place }                the table has the thing at another place than this one
 */
const stepOn = (page, from, end, bound) => page.evaluate(([start, t, most]) => {
  const lines = (s) => s.slots[t.slot].messages;
  const off = (s) => Math.hypot(s.walker.feet[0] - t.point[0], s.walker.feet[2] - t.point[2]);
  const waits = (s) => {
    if (t.until === 'tick') return true;
    if (t.until === 'at') return s.walker.table.at !== t.place;
    if (t.until === 'near') return off(s) > t.withinM || s.walker.table.at !== t.place;
    if (t.until === 'words') return lines(s).find((m) => m.id === t.id).showing !== t.showing;
    if (t.until === 'quiet') return lines(s).some((m) => m.thing === t.thing && (m.showing || m.goesInTicks !== null));
    if (t.until === 'moved') return s.walker.table.tools[t.thing] === t.place;
    throw new Error(`The steps know no such end: ${t.until}.`);
  };
  let s = window.showcase.state();
  if (s.tick < start) { window.showcase.step(start - s.tick); s = window.showcase.state(); }
  let worded = 0;
  let stood = 0;
  while (waits(s) && s.tick < most && (t.until !== 'near' || stood < t.stillTicks)) {
    const before = t.until === 'near' ? off(s) : 0;
    window.showcase.step(1);
    s = window.showcase.state();
    if (t.until === 'near') stood = off(s) < before ? 0 : stood + 1;
    if (t.until === 'moved' && waits(s) && lines(s).some((m) => m.thing === t.thing && m.showing)) worded += 1;
  }
  return { s, worded };
}, [from, end, bound]);

/** A small page of the built world in the desktop view, in capture mode: no device, no session. */
const openSmall = async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
  if (!launched?.browser.isConnected()) launched = await launchBrowser();
  const opened = await openPage(launched.browser, small);
  contexts.push(opened.context);
  opened.context.setDefaultTimeout(TEST_MS);
  const { page } = opened;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
  await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world' }).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
  await page.evaluate((format) => window.showcase.setFormat(format), small);
  return { page, said };
};

/**
 * The walker of a page, driven as a desktop's take drives him: by written inputs, each from its tick on until the
 * next. `s` is the state the page stands at.
 */
const drive = (page, preset) => {
  const inputs = [];
  const d = {
    s: null,
    /** One more input: the take is loaded anew with it, and the page stepped to the input's tick, from which it holds. */
    async give(entry) {
      if (inputs.length > 0) expect(entry.tick, 'an input comes after the one before it').toBeGreaterThan(inputs[inputs.length - 1].tick);
      inputs.push(entry);
      const loaded = await page.evaluate((take) => window.showcase.loadTake(take), { preset, seed: config.seed, inputs });
      expect(loaded.presetBuilt, `the preset ${preset} is built on the page`).toBe(true);
      await d.to(entry.tick);
    },
    /** The page stepped to a tick. */
    async to(tick) { d.s = (await stepOn(page, tick, { until: 'tick' }, tick)).s; },
    /** The page stepped a tick at a time until an end of `stepOn` has come, or to the bound. */
    async on(end, bound) {
      const got = await stepOn(page, d.s.tick, { slot: HANDS, ...end }, bound);
      d.s = got.s;
      return got;
    },
    /** The frame at the page's tick is drawn (at the next tick where no frame stands at this one): the ids of the lines and the parts in the drawer's list of it. */
    async drawn() {
      const got = await page.evaluate(async (frame) => {
        await window.showcase.frame(frame);
        const { scene } = window.showcase.info();
        return { s: window.showcase.state(), words: scene.wordsDrawn.map((line) => line.id), parts: [...scene.modelParts, ...scene.standInParts] };
      }, frameOf(d.s.tick));
      d.s = got.s;
      return got;
    },
  };
  return d;
};

describe('the last two steps of the scripted run on the built page, in the desktop view', () => {
  it('a thing let go out of reach has no place, is not drawn and gets no words, and is back where its returnsTo says after messages.returnSeconds, drawn again, where a hand takes it', () => onceMore(async () => {
    const { page, said } = await openSmall();
    const node = new Walk();
    const n = buildOf(node.world);
    // The world as the page makes it, every folder's systems gathered (src/capture/walked.ts): its ground is the
    // ground the page's hands ask when a hand opens. The hands' own test world has a floor of its own making.
    const real = makeWorld(sources, gatherSystems());
    const tools = node.world.table.tools.filter((t) => t.mustCarry && t.ridesAt !== null);
    const handOf = (t) => config.hands.items[t.id].hand;
    const item = config.messages.items[0];
    const tool = tools.find((t) => t.id === item.thing);
    expect(tool, 'the first thing of messages.items is a thing he must carry').toBeDefined();
    const hand = handOf(tool);
    const id = `${item.thing}.dropped`;
    const backTicks = ticksUntil(node.world, config.messages.returnSeconds);
    /** A pose as plain numbers, a zero written one way. */
    const flat = (pose) => [...pose.p, ...pose.q].map((v) => v + 0);
    const placeOf = (s, t) => s.walker.table.tools[t.id];
    const wordsOf = (s, which) => s.slots[HANDS].messages.find((m) => m.id === which);
    /** The lines of the thing that show in a state, and those of a list of drawn lines that are the thing's. */
    const showing = (s) => s.slots[HANDS].messages.filter((m) => m.thing === tool.id && m.showing).map((m) => m.id);
    const ofTheThing = (list) => list.filter((line) => line.startsWith(`${tool.id}.`));
    const hands = atRest();
    const d = drive(page, (await page.evaluate(() => window.showcase.state())).preset);

    // The pick-up, as tests/hands/reading.test.mjs holds it: from the boat's rest he walks on to the dock, stands,
    // each hand goes to its thing and closes.
    const start = tickOf(frameOf(glideTicks(config)));
    await d.give({ tick: start, hands, move: { forward: 1 } });
    await d.on({ until: 'at', place: tool.foundIn }, start + config.clock.tickHz * config.messages.returnSeconds);
    expect(d.s.walker.table.at).toBe(tool.foundIn);
    await d.give({ tick: d.s.tick + 1, hands });
    await d.to(d.s.tick + 1);
    const taken = Object.fromEntries(tools.map((t) => [handOf(t), inRig(d.s, gripPoint(node.world, t, d.s.slots[HANDS].things[t.id].pose))]));
    /** The hand of the thing closed or open; every other hand closed on its own thing. */
    const grip = (closed) => Object.fromEntries(HAND_NAMES.map((name) => [name, closed || name !== hand]));
    await d.give({ tick: d.s.tick + 1, hands: taken, grip: grip(true) });
    await d.to(d.s.tick + 2);
    for (const t of tools) expect(placeOf(d.s, t), t.id).toBe('hand');
    expect(wordsOf(d.s, id).showing, `${id} while the thing is in his hand`).toBe(false);
    expect((await d.drawn()).parts, `${tool.id} is drawn while it is in his hand`).toContain(partOf(tool.id));

    // The line that told him to take it goes on going where it stood, as the fade of the words has it. It is let
    // go to its end first, so that a line of the thing in the drawer's list after the loss came by the loss.
    await d.on({ until: 'quiet', thing: tool.id }, d.s.tick + ticksUntil(node.world, config.messages.dropSeconds));
    expect(d.s.slots[HANDS].messages.filter((m) => m.thing === tool.id && (m.showing || m.goesInTicks !== null)).map((m) => m.id), `the lines of ${tool.id} that still go, messages.dropSeconds after it was taken at the most`).toEqual([]);
    expect(placeOf(d.s, tool), 'held while its line went').toBe('hand');
    expect(ofTheThing((await d.drawn()).words), 'no line of it is drawn while he holds it').toEqual([]);

    // Out of reach: the nearest place about him where no floor lies, looked for ring by ring from his feet, half
    // a body's width a ring, within messages.dropFarM. The hand of the thing is held over it, a reach and a
    // reach above the floor he stands on, and opens. The other hand keeps its thing.
    const feet = d.s.walker.feet;
    const ring = config.walk.bodyWidthM / 2;
    let over = null;
    for (let r = ring; over === null && r <= config.messages.dropFarM; r += ring) {
      for (let k = 0; over === null && k < WAYS; k += 1) {
        const [x, z] = [feet[0] + Math.sin((2 * Math.PI * k) / WAYS) * r, feet[2] + Math.cos((2 * Math.PI * k) / WAYS) * r];
        if (floorAt(real.ground, x, z) === null) over = [x, feet[1] + n.reachM * 2, z];
      }
    }
    expect(over, `a place over no floor within messages.dropFarM of his feet at ${feet}`).not.toBeNull();
    const far = { ...taken, [hand]: inRig(d.s, over) };
    await d.give({ tick: d.s.tick, hands: far, grip: grip(true) });
    await d.to(d.s.tick + 1);
    expect(placeOf(d.s, tool), 'carried over the place where no floor lies').toBe('hand');
    const held = d.s.tick;
    await d.give({ tick: held, hands: far, grip: grip(false) });
    await d.on({ until: 'moved', thing: tool.id, place: 'hand' }, held + config.clock.tickHz);
    expect(placeOf(d.s, tool), `${tool.id} let go over no floor, ${onPlan(over, feet)} m from his feet`).toBe('lost');
    const lostAt = d.s.tick;
    expect(d.s.slots[HANDS].things[tool.id].pose, 'it has no place').toBeNull();
    for (const t of tools) if (t !== tool) expect(placeOf(d.s, t), `${t.id} stays in its hand`).toBe('hand');
    expect(showing(d.s), 'its lines at once').toEqual([]);
    // The hand goes back to where a desktop holds it. The next frame: the drawer draws no such thing and no line
    // of it.
    await d.give({ tick: lostAt, hands: { ...taken, [hand]: hands[hand] }, grip: grip(false) });
    const after = await d.drawn();
    expect(after.parts, `${tool.id} out of reach is not drawn`).not.toContain(partOf(tool.id));
    expect(ofTheThing(after.words)).toEqual([]);

    // Back after messages.returnSeconds, no tick sooner and none later, where its returnsTo says; no line of
    // it showed in any tick between.
    const gone = await d.on({ until: 'moved', thing: tool.id, place: 'lost' }, lostAt + backTicks + config.clock.tickHz);
    expect(placeOf(d.s, tool), `${tool.id} after messages.returnSeconds`).toBe(tool.returnPlace);
    expect(d.s.tick - lostAt, 'the ticks it was out of reach').toBe(backTicks);
    expect(gone.worded, 'the ticks in which a line of it showed while it was out of reach').toBe(0);
    expect(showing(d.s), 'its lines when it is back').toEqual([]);
    expect(wordsOf(d.s, id).showing, `${id} when it is back`).toBe(false);
    expect(flat(d.s.slots[HANDS].things[tool.id].pose), 'it is where it rides on him').toEqual(flat(ridePose(node.world, tool, bodyOf(d.s.walker))));
    for (const t of tools) if (t !== tool) expect(placeOf(d.s, t), `${t.id} is still in its hand`).toBe('hand');
    const back = { tick: d.s.tick, place: placeOf(d.s, tool), at: d.s.slots[HANDS].things[tool.id].pose.p };
    const again = await d.drawn();
    expect(again.parts, `${tool.id} is drawn again`).toContain(partOf(tool.id));
    expect(ofTheThing(again.words)).toEqual([]);

    // Nobody is stuck: the hand held where it rides closes on it and has it.
    const atRide = { ...taken, [hand]: inRig(d.s, ridePoint(node.world, tool, bodyOf(d.s.walker))) };
    await d.give({ tick: d.s.tick, hands: atRide, grip: grip(false) });
    await d.to(d.s.tick + 1);
    const closed = d.s.tick;
    await d.give({ tick: closed, hands: atRide, grip: grip(true) });
    await d.on({ until: 'moved', thing: tool.id, place: tool.returnPlace }, closed + config.clock.tickHz);
    expect(placeOf(d.s, tool), `${tool.id} taken from where it rides`).toBe('hand');
    for (const t of tools) expect(placeOf(d.s, t), `${t.id} is with him`).toBe('hand');

    writeOut(out('lost-desk.json'), `${JSON.stringify({ view: 'desktop', thing: tool.id, returnTicks: backTicks, over, fromFeetM: onPlan(over, feet), lostAtTick: lostAt, back, takenAtTick: d.s.tick }, null, 2)}\n`);
    expect(said).toEqual([]);
  }, async () => undefined), TEST_MS);

  it('the stone disc set down within reach gets no words while he cuts beside it, and its words messages.dropSeconds after the cut, above it, drawn by the drawer', () => onceMore(async () => {
    const { page, said } = await openSmall();
    const node = new Walk();
    const n = buildOf(node.world);
    // The unit whose cut holds the words of a thing: the first of the config's units that has such a row.
    const unit = Object.keys(config.units).find((name) => {
      try { return (cutRow(node.world, name).row.holdsWords ?? []).length > 0; } catch { return false; }
    });
    expect(unit, 'a unit whose cut holds the words of a thing').toBeDefined();
    const { row } = cutRow(node.world, unit);
    const build = cutBuildOf(sources, unit);
    const disc = node.world.table.tools.find((t) => row.holdsWords.includes(t.id));
    expect(disc, 'the thing whose words the cut holds').toBeDefined();
    expect(disc.hands, `${disc.id} is carried in both hands`).toBeGreaterThan(1);
    const blade = node.world.table.tools.find((t) => (row.needs?.inHand ?? []).includes(t.id));
    expect(blade, 'the thing the cut needs in a hand').toBeDefined();
    const bladeHand = config.hands.items[blade.id].hand;
    const item = config.messages.neededLater.find((m) => m.thing === disc.id);
    expect(item, `messages.neededLater has ${disc.id}`).toBeDefined();
    const id = `${disc.id}.dropped`;
    const dropTicks = config.clock.tickHz * config.messages.dropSeconds;
    /** How long the disc lies before he takes the blade: a third of the ticks of messages.dropSeconds, the file's own share. */
    const lieTicks = Math.floor(dropTicks / 3);
    const vines = thingOf(sources, unit, CUT);
    const reach = grown(shapeOf(vines), build.reachM);
    const placeOf = (s, t) => s.walker.table.tools[t.id];
    const wordsOf = (s, which) => s.slots[HANDS].messages.find((m) => m.id === which);
    const countOf = (s) => s.walker.table.seconds[disc.id];
    const hands = atRest();
    const d = drive(page, unit);

    // He starts where the unit's preset has him, both hands closed on the disc he carries: from now it is let go
    // as any thing is.
    await d.give({ tick: 0, hands, grip: allHands(true) });
    await d.to(1);
    expect(d.s.preset, 'the preset the take starts in').toBe(unit);
    expect(wordsOf(d.s, id), `the row ${id} among the messages of the hands`).toBeDefined();
    expect(placeOf(d.s, disc), `${disc.id} where the preset of ${unit} starts`).toBe('hand');
    expect(placeOf(d.s, blade), `${blade.id} where the preset of ${unit} starts`).toBe('rides');

    // He turns to the vines and walks until the table has him before them and his feet stand at the far edge of
    // the cut's reach of them. No longer than that way takes twice over at the slower of his two speeds.
    const c = vines.centre;
    const slowMps = Math.min(config.walk.walkSpeedMps, config.walk.wadeSpeedMps);
    const walkedFrom = d.s.tick;
    const walkBound = walkedFrom + Math.ceil((2 * config.clock.tickHz * onPlan(c, d.s.walker.feet)) / slowMps);
    const turnDeg = headingOf(c[0] - d.s.walker.feet[0], c[2] - d.s.walker.feet[2]) - lookOf(d.s.walker.head.q).yawDeg;
    await d.give({ tick: walkedFrom, hands, grip: allHands(true), move: { forward: 1 }, turnDeg });
    await d.give({ tick: walkedFrom + 1, hands, grip: allHands(true), move: { forward: 1 } });
    await d.on({ until: 'near', point: c, withinM: vines.size[2] / 2 + build.reachM, place: row.from, stillTicks: config.clock.tickHz }, walkBound);
    await d.give({ tick: d.s.tick, hands, grip: allHands(true) });
    await d.to(d.s.tick + 1);
    expect(d.s.walker.table.at, `the walker before the vines after ${d.s.tick - walkedFrom} ticks, ${onPlan(c, d.s.walker.feet)} m from their middle`).toBe(row.from);
    expect(placeOf(d.s, disc), `${disc.id} carried to the vines`).toBe('hand');
    expect(wordsOf(d.s, id).showing, `${id} while the thing is in his hands`).toBe(false);
    const gapM = nearestOn(vines, d.s.walker.feet).awayM;
    expect(gapM, 'he does not stand in the vines').toBeGreaterThan(0);

    // He opens both hands: the disc lies on the floor under them, within reach as the table has it.
    const before = d.s;
    await d.give({ tick: d.s.tick, hands, grip: allHands(false) });
    await d.to(d.s.tick + 2);
    expect(placeOf(d.s, disc), `${disc.id} let go of both hands`).toBe('down');
    const lies = d.s.slots[HANDS].things[disc.id].pose.p;
    expect(Math.min(...HAND_NAMES.map((hand) => onPlan(lies, before.walker.hands[hand].p))), 'it lies under a hand that let it go').toBeLessThan(n.reachM);
    // It lies for a while, and its count runs: not yet for messages.dropSeconds.
    await d.to(d.s.tick + lieTicks);
    expect(wordsOf(d.s, id).showing, `${id} after ${lieTicks} ticks on the floor`).toBe(false);

    // He takes the blade from where it rides: the hand goes there and closes.
    const atRide = { ...hands, [bladeHand]: inRig(d.s, d.s.slots[HANDS].rides[blade.id]) };
    const cuts = { ...allHands(false), [bladeHand]: true };
    await d.give({ tick: d.s.tick, hands: atRide, grip: allHands(false) });
    await d.to(d.s.tick + 1);
    await d.give({ tick: d.s.tick, hands: atRide, grip: cuts });
    await d.on({ until: 'moved', thing: blade.id, place: 'rides' }, d.s.tick + config.clock.tickHz);
    expect(placeOf(d.s, blade), `${blade.id} taken from where it rides`).toBe('hand');
    expect(placeOf(d.s, disc)).toBe('down');
    expect(d.s.walker.table.at).toBe(row.from);
    const counted = countOf(d.s);
    expect(counted, 'the count of the disc ran while it lay and no blade was in his hand').toBeGreaterThan(0);
    expect(counted).toBeLessThan(config.messages.dropSeconds);

    // He stands before the vines with the blade in his hand for longer than messages.dropSeconds: the count
    // stands still, the words do not show, and the drawer draws no such line.
    const waitedFrom = d.s.tick;
    const waitTicks = dropTicks + config.clock.tickHz;
    await d.on({ until: 'words', id, showing: true }, waitedFrom + waitTicks);
    expect(wordsOf(d.s, id).showing, `${id} while he stands at the vines, the blade in his hand`).toBe(false);
    expect(d.s.tick, 'he stood the whole time').toBe(waitedFrom + waitTicks);
    expect(countOf(d.s), 'the count of the disc stands still while he cuts').toBe(counted);
    expect(placeOf(d.s, disc)).toBe('down');
    expect(d.s.slots[HANDS].things[disc.id].pose.p).toEqual(lies);
    expect((await d.drawn()).words, 'the lines the drawer drew while he stood at the vines').not.toContain(id);

    // The swings: the hand of the blade goes from one end to the other across the face of the vines that is
    // nearest to him, and rests two ticks at each end. The ends lie an eighth of the vines' width to either side
    // and a sixteenth and three sixteenths of their height under their middle: the file's own shares, as
    // tests/hands/disc-emulator.test.mjs has them.
    const face = nearestOn(vines, d.s.walker.feet).p;
    const ends = [[face[0] - vines.size[0] / 8, c[1] - vines.size[1] / 16, face[1]], [face[0] + vines.size[0] / 8, c[1] - (3 * vines.size[1]) / 16, face[1]]];
    for (const end of ends) expect(within(reach, end), `the end ${end} of a swing within the cut's reach of the vines`).toBe(true);
    let swung = 0;
    while (swung < build.swings * 3 && d.s.walker.table.at === row.from) {
      expect(wordsOf(d.s, id).showing, `${id} after ${swung} swings`).toBe(false);
      expect(placeOf(d.s, disc), `${disc.id} lies within reach after ${swung} swings`).toBe('down');
      await d.give({ tick: d.s.tick, hands: { ...hands, [bladeHand]: inRig(d.s, ends[swung % 2]) }, grip: cuts });
      await d.on({ until: 'at', place: row.to }, d.s.tick + 2);
      swung += 1;
    }
    expect(d.s.walker.table.at, `the vines cut after ${swung} swings`).toBe(row.to);
    expect(swung, 'the swings the cut took').toBe(build.swings);
    // The first tick the table has the vines cut: the count has started anew, and the words do not show yet.
    const cutAt = d.s.tick;
    expect(wordsOf(d.s, id).showing, `${id} at the tick of the cut`).toBe(false);
    expect(countOf(d.s), 'the count of the disc starts anew when the cutting ends').toBeLessThan(counted);
    expect(placeOf(d.s, disc)).toBe('down');

    // The words come messages.dropSeconds after the last tick the vines stood, and not sooner: with the
    // config's words, above the disc where it lies, and nowhere beside it.
    await d.on({ until: 'words', id, showing: true }, cutAt + dropTicks + config.clock.tickHz);
    expect(wordsOf(d.s, id).showing, `${id} after the cut`).toBe(true);
    const wordsAt = d.s.tick;
    const cameAfter = wordsAt - (cutAt - 1);
    expect(cameAfter, `${id} came ${cameAfter} ticks after the last tick the vines stood`).toBeGreaterThanOrEqual(dropTicks);
    expect(wordsOf(d.s, id).text).toBe(item.dropped);
    expect(wordsOf(d.s, id).floats).toBe('above');
    expect(wordsOf(d.s, id).at[1]).toBeGreaterThan(lies[1]);
    expect([wordsOf(d.s, id).at[0], wordsOf(d.s, id).at[2]]).toEqual([lies[0], lies[2]]);
    expect(placeOf(d.s, disc)).toBe('down');
    expect(d.s.slots[HANDS].things[disc.id].pose.p).toEqual(lies);
    // The next frame: the drawer draws that line.
    const shown = (await d.drawn()).words;
    expect(shown, `the lines the page's drawer drew: ${shown}`).toContain(id);

    writeOut(out('disc-desk.json'), `${JSON.stringify({ view: 'desktop', unit, state: row.from, after: row.to, thing: disc.id, blade: blade.id, solid: vines.name, feetOffSolidM: gapM, lies, dropTicks, layTicksBeforeTheBlade: lieTicks, countAtTheBladeS: counted, stoodWithTheBladeTicks: waitTicks, swings: swung, cutAtTick: cutAt, wordsAtTick: wordsAt, wordsAfterTheVinesStoodTicks: cameAfter }, null, 2)}\n`);
    expect(said).toEqual([]);
  }, async () => undefined), TEST_MS);
});
