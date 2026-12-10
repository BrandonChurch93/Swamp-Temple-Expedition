/**
 * The dropped words read along the whole way, past the landing (kit/03-METHOD.md, Words in the world: "Every
 * message appears where and when `messages` says, faces the walker, stays inside the view and never hides the
 * thing it names ... against the brightest and the darkest place a message shows"; kit/02-SUBJECT.md, The pick-up
 * messages: "a message floats above the dropped thing ... It stays until the thing is picked up", and of the
 * crossing: "it is waist-deep, and a tool dropped there is within reach").
 *
 * tests/hands/reading.test.mjs reads every line on the landing. This file reads the dropped words where the walk
 * goes on: at the start of every unit's preset that is built, each hand that holds a thing there lets it go
 * before him, and the line that comes above the thing is read in the frame, from where he stands, as that test
 * reads the dropped words above their thing: with the words and without them, the letters against the shadow
 * round them, as (letters + 0.05) / (shadow + 0.05), at 4.5 to 1 or more. So are held:
 *
 *   - a thing let go in water that is not seen through (the crossing, the foot of the flooded hall): it lies
 *     under the surface, and its line stands hands.build.wordsAboveM over the surface, not under it, where the
 *     engine would hide every letter of it (src/core/words.ts: a letter is hidden by what stands more than an arm
 *     before it). MEASURED on 79d26328 before the mend: such a line changed no pixel of the whole frame;
 *   - the words of a thing he needs later (messages.neededLater: the stone disc) where he carries it;
 *   - the lines against the grounds of the way in: the darkest and the brightest ground of the run are written
 *     into the record with the place of each.
 *
 * A thing that has no place when it is let go (messages.unreachable; the idol of the escape) gets no line: that
 * is written down and nothing is read. Where his eyes stand inside a solid of the layout at a preset's start (a
 * roof lower than he is tall), he first walks on to the next point of that area's path, or as near to it as he
 * comes: a look from inside a solid reads nothing of the place.
 *
 * The record: out/work/hands/reading/places.json, and the two frames of each line beside it, unmarked.
 */
import { execFileSync } from 'node:child_process';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { encodePng, writeOut } from '../../tools/lib/capture.mjs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import { handHeld, lookOf, turnOf } from '../../src/capture/hand-rest.ts';
import { headingOf, turnedBy } from '../../src/walk/geometry.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { HANDS, HAND_NAMES, buildOf, fadeTicksOf } from '../../src/hands/numbers.ts';
import { topOfThing, topOverThing, waterOver } from '../../src/hands/places.ts';
import { lineLengthM } from '../../src/hands/messages.ts';
import { insideSolid } from '../../src/hands/sight.ts';
import { sources } from '../../src/hands/testing.ts';
import { onceMore } from './once-more.mjs';

const config = readConfig();
const dir = rootPath('out', 'work', 'test-hands-places', 'dist');
const out = (name) => rootPath('out', 'work', 'hands', 'reading', name);
/** The build of the page and the run have this long. The file's own. */
const TEST_MS = 1800000;
/** The least a line's letters stand against the shadow round them, as tests/hands/reading.test.mjs holds it (the lead's note n2550). */
const WORDS_LEAST = 4.5;
/** How far down before him the hand is held that lets a thing go, in degrees. The file's own. */
const LET_GO_PITCH_DEG = -35;
/** The ticks between the steps of a letting go: the hand goes out, opens, comes back. The file's own. */
const LET_GO_TICKS = { out: 6, open: 26, back: 30, down: 36 };
/** He has come no nearer to a point for this many ticks: he stands. The file's own. */
const STILL_TICKS = 30;
const DEG = 180 / Math.PI;
const size = config.formats.preview;
const eye = config.walk.eyeHeightM;
const frameOf = (tick) => Math.ceil((tick / config.clock.tickHz) * config.clock.captureFps);
const held = (hold) => Object.fromEntries(HAND_NAMES.map((hand) => [hand, handHeld(hand, [0, eye, 0], 0, config.engine, hold)]));
/** His two hands where a desktop holds them before him, and held out and down where they let a thing go. */
const atRest = () => held({ yawDeg: 0, pitchDeg: 0, reachM: config.engine.desktopHandNearM });
const heldOut = () => held({ yawDeg: 0, pitchDeg: LET_GO_PITCH_DEG, reachM: config.engine.desktopHandFarM });
/** Every hand closed but the ones named. */
const grips = (open) => Object.fromEntries(HAND_NAMES.map((hand) => [hand, !open.includes(hand)]));
const bright = (r, g, b) => {
  const lin = (v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const share = (list, at) => (list.length === 0 ? null : [...list].sort((a, b) => a - b)[Math.min(list.length - 1, Math.floor(list.length * at))]);
const r4 = (v) => (v === null || v === undefined ? v : Math.round(v * 10000) / 10000);
let server;
let launched;
const contexts = [];

beforeAll(async () => {
  execFileSync(process.execPath, [rootPath('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', dir, '--emptyOutDir', '-l', 'error', '--bypass-lock'], { cwd: rootPath(), stdio: 'pipe' });
  server = await serveDist({ dir });
  launched = await launchBrowser();
}, TEST_MS);

afterAll(async () => {
  for (const context of contexts) await context.close().catch(() => undefined);
  await launched?.browser.close().catch(() => undefined);
  await server?.close();
}, TEST_MS);

/** The page of the built world in the desktop view, in capture mode, as large as the preview: its frames are read. */
const openLarge = async () => {
  for (const context of contexts.splice(0)) await context.close().catch(() => undefined);
  if (!launched?.browser.isConnected()) launched = await launchBrowser();
  const opened = await openPage(launched.browser, size);
  contexts.push(opened.context);
  opened.context.setDefaultTimeout(TEST_MS);
  const { page } = opened;
  const said = [];
  page.on('pageerror', (e) => said.push(String(e.stack ?? e.message)));
  await page.goto(`${server.url}?${new URLSearchParams({ mode: 'capture', tier: 'rough', scene: 'world' }).toString()}`, { waitUntil: 'load' });
  await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready));
  await page.evaluate((format) => window.showcase.setFormat(format), size);
  return { page, said };
};

describe('the dropped words read on the built page along the way, in the desktop view', () => {
  it('stand above their thing, and above the water where it lies under it, whole in the frame and at 4.5 to 1 or more against the shadow round them, at the start of every unit where a hand holds a thing', () => onceMore(async () => {
    const { page, said } = await openLarge();
    // The world as the page makes it, every folder's systems gathered: its waters are the waters the page's hands ask.
    const real = makeWorld(sources, gatherSystems());
    const n = buildOf(real);
    const fade = fadeTicksOf(real);
    const perM = size.width / 2 / Math.tan((config.formats.captureFovDegrees * Math.PI) / 360);
    const dropTicks = Math.ceil(config.messages.dropSeconds * config.clock.tickHz);
    const toolOf = (id) => real.table.tools.find((t) => t.id === id);
    const records = [];

    for (const preset of Object.keys(config.units)) {
      const load = (inputs) => page.evaluate((take) => window.showcase.loadTake(take), { preset, seed: config.seed, inputs });
      const to = (tick) => page.evaluate((t) => { const at = window.showcase.state().tick; if (t > at) window.showcase.step(t - at); return window.showcase.state(); }, tick);
      const start = { tick: 1, hands: atRest(), grip: grips([]) };
      if (!(await load([start])).presetBuilt) { records.push({ name: preset, note: 'no such preset is built' }); continue; }
      const first = await to(4);
      const inHand = Object.keys(first.walker.table.tools).filter((thing) => first.walker.table.tools[thing] === 'hand');
      if (inHand.length === 0) { records.push({ name: preset, at: first.walker.table.at, note: 'no hand holds a thing here' }); continue; }

      // His eyes inside a solid of the layout that does not move and is no water: he walks on along the area's path first.
      const area = sources.layout.areas.find((a) => a.unit === preset);
      const headIn = (s) => (area?.solids ?? []).filter((solid) => !solid.moves && solid.kind !== 'water').find((solid) => {
        const inIt = insideSolid(s.walker.feet, s.walker.head.p, solid);
        return inIt !== null && inIt[1] >= 1;
      });
      const base = [start];
      let from = first;
      let walkedOn = null;
      const roof = headIn(first);
      if (roof) {
        const onPlan = (p) => Math.hypot(p[0] - first.walker.feet[0], p[2] - first.walker.feet[2]);
        const nearest = area.path.reduce((best, point, i) => (onPlan(point.p) < onPlan(area.path[best].p) ? i : best), 0);
        const next = area.path[nearest + 1]?.p;
        expect(next, `${preset}: the area's path goes on from where he stands inside ${roof.name}`).toBeDefined();
        const turnDeg = headingOf(next[0] - first.walker.feet[0], next[2] - first.walker.feet[2]) - lookOf(first.walker.head.q).yawDeg;
        base.push({ ...start, tick: first.tick + 1, turnDeg }, { ...start, tick: first.tick + 2, move: { forward: 1 } });
        await load(base);
        const stood = await page.evaluate(([point, withinM, still, most]) => {
          const off = (s) => Math.hypot(s.walker.feet[0] - point[0], s.walker.feet[2] - point[2]);
          let s = window.showcase.state();
          let same = 0;
          while (off(s) > withinM && same < still && s.tick < most) {
            const was = off(s);
            window.showcase.step(1);
            s = window.showcase.state();
            same = off(s) < was ? 0 : same + 1;
          }
          return s;
        }, [next, config.walk.bodyWidthM / 2, STILL_TICKS, first.tick + 2 + Math.ceil((Math.hypot(next[0] - first.walker.feet[0], next[2] - first.walker.feet[2]) / config.walk.wadeSpeedMps + 1) * config.clock.tickHz) + STILL_TICKS]);
        base.push({ ...start, tick: stood.tick });
        from = stood;
        walkedOn = { outOf: roof.name, toward: next.map(r4), from: first.walker.feet.map(r4), feet: stood.walker.feet.map(r4), tick: stood.tick };
        expect(headIn(stood), `${preset}: his eyes are out of every solid where he stands after walking on (feet ${stood.walker.feet.map(r4)})`).toBeUndefined();
      }

      const seen = new Set();
      for (const hand of HAND_NAMES) {
        // The hand goes out and down before him, opens, and comes back open.
        const t0 = from.tick;
        const lets = [...base, { tick: t0 + LET_GO_TICKS.out, hands: heldOut(), grip: grips([]) }, { tick: t0 + LET_GO_TICKS.open, hands: heldOut(), grip: grips([hand]) }, { tick: t0 + LET_GO_TICKS.back, hands: atRest(), grip: grips([hand]) }];
        await load(lets);
        const after = await to(t0 + LET_GO_TICKS.down);
        const things = inHand.filter((thing) => after.walker.table.tools[thing] !== 'hand');
        const key = things.join('+');
        if (things.length === 0 || seen.has(key)) continue;
        seen.add(key);
        expect(things.length, `${preset}: one opened hand lets one thing go`).toBe(1);
        const [thing] = things;
        const name = `${preset}.${thing}`;
        const id = `${thing}.dropped`;
        const tool = toolOf(thing);
        const most = t0 + LET_GO_TICKS.down + dropTicks + fade.comes + 1;
        const waited = await page.evaluate(([slot, lineId, bound]) => {
          let s = window.showcase.state();
          const shows = () => s.slots[slot].messages.some((m) => m.id === lineId && m.showing);
          while (!shows() && s.tick < bound) { window.showcase.step(1); s = window.showcase.state(); }
          return s;
        }, [HANDS, id, most]);
        const place = waited.walker.table.tools[thing];
        const row = { name, preset, thing, hand, at: waited.walker.table.at, place, feet: waited.walker.feet.map(r4), waterAtHisFeetYM: waited.walker.waterYM, ...(walkedOn ? { walkedOn } : {}) };
        const line = waited.slots[HANDS].messages.find((m) => m.id === id);
        if (place !== 'down') {
          // It has no place: no line of it shows (messages.unreachable; it comes back by itself).
          expect(waited.slots[HANDS].messages.filter((m) => m.thing === thing && m.showing).map((m) => m.id), `${name}: a thing that is ${place} has no words`).toEqual([]);
          records.push({ ...row, note: `the thing is ${place}, not down: no words` });
          continue;
        }
        // Down: its line shows when it has lain for messages.dropSeconds, above it, or above the water it lies under.
        expect(line?.showing, `${name}: the dropped words show by tick ${most} (at ${waited.tick})`).toBe(true);
        expect(line.floats).toBe('above');
        const pose = waited.slots[HANDS].things[thing].pose;
        const top = topOfThing(real, tool, pose);
        const surface = waterOver(real, pose.p[0], pose.p[2]);
        const underWater = surface !== null && surface > top;
        expect(line.at[0]).toBeCloseTo(pose.p[0], 9);
        expect(line.at[2]).toBeCloseTo(pose.p[2], 9);
        expect(line.at[1], `${name}: the line's height over ${underWater ? 'the water' : 'the thing'}`).toBeCloseTo(topOverThing(real, tool, pose) + n.wordsAboveM, 9);
        if (underWater) expect(line.at[1], `${name}: the line stands over the surface of the water (${surface})`).toBeGreaterThan(surface);

        // He stands and looks at the middle of the line: the rig turns, the head tilts; the frame is read when the line is whole.
        const stopTick = waited.tick;
        const eyes = waited.walker.head.p;
        const turnDeg = headingOf(line.at[0] - eyes[0], line.at[2] - eyes[2]) - lookOf(waited.walker.head.q).yawDeg;
        const tilt = Math.atan2(line.at[1] - eyes[1], Math.hypot(line.at[0] - eyes[0], line.at[2] - eyes[2])) * DEG;
        const head = { p: [0, eye, 0], q: turnOf(0, tilt) };
        const still = { hands: atRest(), grip: grips([hand]) };
        await load([...lets, { tick: stopTick, ...still, head, turnDeg }, { tick: stopTick + 1, ...still, head }]);
        const readFrame = frameOf(stopTick + 1 + fade.comes) + 1;
        const got = await page.evaluate(async (f) => { await window.showcase.frame(f); return { state: window.showcase.state(), drawn: window.showcase.info().scene.wordsDrawn.map((w) => w.id), pixels: window.showcase.pixels() }; }, readFrame);
        const gotBare = await page.evaluate(async (f) => {
          window.showcase.setWords(false);
          try { await window.showcase.frame(f); return { state: window.showcase.state(), pixels: window.showcase.pixels() }; } finally { window.showcase.setWords(true); }
        }, readFrame);
        const state = got.state;
        const now = state.slots[HANDS].messages.find((m) => m.id === id);
        expect(now?.showing, `${name}: the line shows in the frame that is read`).toBe(true);
        expect(now.at).toEqual(line.at);
        expect(got.drawn, `${name}: the drawer's list of lines`).toContain(id);
        expect(gotBare.state.tick).toBe(state.tick);
        expect(gotBare.state.walker.head).toEqual(state.walker.head);
        const rgb = Buffer.from(got.pixels.base64, 'base64');
        const rgbBare = Buffer.from(gotBare.pixels.base64, 'base64');
        expect([got.pixels.width, got.pixels.height, gotBare.pixels.width, gotBare.pixels.height]).toEqual([size.width, size.height, size.width, size.height]);
        // The two frames are kept, unmarked, whether the reading holds or not.
        writeOut(out(`places.${name}.png`), encodePng(rgb, size.width, size.height));
        writeOut(out(`places.${name}.ground.png`), encodePng(rgbBare, size.width, size.height));

        // Where the state has the line in the frame: from the eyes' own turn and the width of the view.
        const hp = state.walker.head.p;
        const inFrame = (p) => {
          const q = state.walker.head.q;
          const v = turnedBy([p[0] - hp[0], p[1] - hp[1], p[2] - hp[2]], [-q[0], -q[1], -q[2], q[3]]);
          return [size.width / 2 + (perM * v[0]) / -v[2], size.height / 2 - (perM * v[1]) / -v[2]];
        };
        const far = Math.hypot(now.at[0] - hp[0], now.at[1] - hp[1], now.at[2] - hp[2]);
        const [cx, cy] = inFrame(now.at);
        const capitalPx = (perM * now.letterHeightM) / far;
        const halfPx = (perM * lineLengthM(real, now.text, now.letterHeightM)) / 2 / far;
        // The whole line is inside the frame, with a capital's height to spare all round.
        expect(cx - halfPx - capitalPx, `${name} left`).toBeGreaterThan(0);
        expect(cx + halfPx + capitalPx, `${name} right`).toBeLessThan(size.width);
        expect(cy - 2 * capitalPx, `${name} top`).toBeGreaterThan(0);
        expect(cy + 2 * capitalPx, `${name} bottom`).toBeLessThan(size.height);

        // The pixels, where the state has the line: a pixel of a letter's face is one that is lighter than the same
        // pixel without the words by more than half of the most any is there; the shadow round the letters is read
        // two pixels from a face and not one.
        const box = { x0: Math.max(0, Math.floor(cx - halfPx - 2 * capitalPx)), x1: Math.min(size.width - 1, Math.ceil(cx + halfPx + 2 * capitalPx)), y0: Math.max(0, Math.floor(cy - 3 * capitalPx)), y1: Math.min(size.height - 1, Math.ceil(cy + 3 * capitalPx)) };
        const lum = (buf, x, y) => { const i = (y * size.width + x) * 3; return bright(buf[i], buf[i + 1], buf[i + 2]); };
        const lighter = (x, y) => { const i = (y * size.width + x) * 3; return Math.max(rgb[i] - rgbBare[i], rgb[i + 1] - rgbBare[i + 1], rgb[i + 2] - rgbBare[i + 2]); };
        let differ = 0;
        for (let i = 0; i < rgb.length; i += 3) if (rgb[i] !== rgbBare[i] || rgb[i + 1] !== rgbBare[i + 1] || rgb[i + 2] !== rgbBare[i + 2]) differ += 1;
        let mostLighter = 0;
        for (let y = box.y0; y <= box.y1; y += 1) for (let x = box.x0; x <= box.x1; x += 1) mostLighter = Math.max(mostLighter, lighter(x, y));
        const [wide, high] = [box.x1 - box.x0 + 1, box.y1 - box.y0 + 1];
        const face = new Uint8Array(Math.max(1, wide * high));
        const letters = [];
        const ground = [];
        for (let y = box.y0; y <= box.y1; y += 1) for (let x = box.x0; x <= box.x1; x += 1) {
          ground.push(lum(rgbBare, x, y));
          if (mostLighter > 0 && lighter(x, y) > mostLighter / 2) { face[(y - box.y0) * wide + (x - box.x0)] = 1; letters.push(lum(rgb, x, y)); }
        }
        const nearFace = (x, y, by) => {
          for (let dy = -by; dy <= by; dy += 1) for (let dx = -by; dx <= by; dx += 1) {
            const [u, v] = [x + dx - box.x0, y + dy - box.y0];
            if (u >= 0 && u < wide && v >= 0 && v < high && face[v * wide + u] === 1) return true;
          }
          return false;
        };
        const round = [];
        for (let y = box.y0; y <= box.y1; y += 1) for (let x = box.x0; x <= box.x1; x += 1) if (!nearFace(x, y, 1) && nearFace(x, y, 2)) round.push(lum(rgb, x, y));
        const [lettersAre, shadowIs] = [share(letters, 0.5), share(round, 0.5)];
        const toShadow = lettersAre === null || shadowIs === null ? null : (lettersAre + 0.05) / (shadowIs + 0.05);
        const record = {
          ...row, id, text: now.text, thingAt: pose.p.map(r4), thingTopYM: r4(top), waterOverItYM: surface, underWater, wordsAt: now.at.map(r4), distanceM: r4(far), letterHeightM: now.letterHeightM,
          tick: state.tick, frame: readFrame, inFrame: [Math.round(cx), Math.round(cy)], capitalPx: r4(capitalPx), tiltDeg: r4(tilt), pixelsThatDiffer: differ, mostLighter, letterPixels: letters.length,
          ground: r4(share(ground, 0.5)), groundLow: r4(share(ground, 0.05)), groundHigh: r4(share(ground, 0.95)), letters: r4(lettersAre), shadow: r4(shadowIs), contrastToShadow: r4(toShadow),
        };
        records.push(record);
        // The line is drawn where the state has it, not hidden by the place: the frame with it differs from the frame without.
        expect(differ, `${name}: the pixels of the whole frame that the words change (the line at ${now.at.map(r4)}, ${r4(far)} m from his eyes${underWater ? `, its thing under water at ${surface}` : ''})`).toBeGreaterThan(0);
        expect(letters.length, `${name}: the pixels of the letters' faces where the state has the line`).toBeGreaterThan(text(now.text) * capitalPx);
        expect(toShadow, `${name}: letters ${lettersAre} against ${shadowIs} round them (ground ${record.ground})`).toBeGreaterThanOrEqual(WORDS_LEAST);
      }
    }

    const read = records.filter((r) => r.contrastToShadow !== undefined);
    const byGround = [...read].sort((a, b) => a.ground - b.ground);
    writeOut(out('places.json'), `${JSON.stringify({
      view: 'desktop', format: size, contrastRead: 'the letters against the shadow round them, in the frame with the words, as (letters + 0.05) / (shadow + 0.05)', leastContrast: WORDS_LEAST,
      darkest: byGround.length ? { name: byGround[0].name, ground: byGround[0].ground, contrastToShadow: byGround[0].contrastToShadow } : null,
      brightest: byGround.length ? { name: byGround[byGround.length - 1].name, ground: byGround[byGround.length - 1].ground, contrastToShadow: byGround[byGround.length - 1].contrastToShadow } : null,
      records,
    }, null, 2)}\n`);
    console.log(records.map((r) => [r.name, r.at ?? '', r.place ?? '', r.note ?? '', r.underWater ?? '', r.distanceM ?? '', r.ground ?? '', r.letterPixels ?? '', r.contrastToShadow ?? ''].join(' | ')).join('\n'));

    // What the run must have read, so that a case that is lost does not hide in a green: a line of a thing under
    // water, each thing of messages.items, a thing of messages.neededLater, and a walk out from under a roof or none needed.
    expect(read.filter((r) => r.underWater).map((r) => r.name), 'the lines read of a thing that lies under water').not.toEqual([]);
    for (const item of config.messages.items) expect(read.filter((r) => r.thing === item.thing).length, `the dropped words of the ${item.thing} read`).toBeGreaterThan(0);
    expect(read.filter((r) => config.messages.neededLater.some((item) => item.thing === r.thing)).map((r) => r.name), 'the dropped words read of a thing he needs later').not.toEqual([]);
    expect(said, 'what the page said in errors').toEqual([]);
  }, async () => undefined), TEST_MS);
});

/** How many letters of a line are inked: every sign but the spaces. */
function text(line) {
  return line.replace(/\s/g, '').length;
}
