// Where the alligator of the way in stands, tick by tick, in the state a view names: read by code, in node.
//   node alligator-pass.mjs --root <a tree of the repo> --view <a view of config/showcase.json> --out <folder>
// It makes the world the folders hand in (src/walk/systems.ts), makes the state of the view's preset with the
// config's seed, and steps it with no inputs, as the page does for a view's state (src/capture/interface.ts).
// At every tick it reads the animal's part of the state and asks the rig (src/creatures/alligator/rig.ts) where
// the nose, the two eye bumps, the middle and the tip of the tail stand. Nothing is drawn, no page is opened,
// nothing is built and no file of the tree is written: the three files it writes go into --out.
// Every number comes from config/showcase.json and world/layout.json through the tree's own code.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runnerImport } from 'vite';

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const root = resolve(flag('root') ?? '.');
const viewId = flag('view');
const out = resolve(flag('out') ?? '.');
if (!viewId) throw new Error('Give --view <a view of config/showcase.json>.');

const load = async (file) => (await runnerImport(resolve(root, file), { root, configFile: false })).module;
const walk = await load('src/walk/state.ts');
const { readWalkSources } = await load('src/walk/sources-node.ts');
const { gatherSystems } = await load('src/walk/systems.ts');
const rig = await load('src/creatures/alligator/rig.ts');

const sources = readWalkSources(root);
const config = sources.config;
const layout = sources.layout;
const view = config.views[viewId];
if (!view || !view.state) throw new Error(`The config has no view "${viewId}" with a state.`);
const world = walk.makeWorld(sources, gatherSystems());
const n = rig.alligatorNumbers(world);

// The walker's frame, from world/layout.json: his stop is where the path of the area of the pass ends, and he
// heads as the path's last stretch does. `ahead` is along that heading, `right` to his right hand, seen from above.
const area = layout.areas.find((a) => a.id === n.beats.pass.area);
const stopRow = area.path[area.path.length - 1];
const stop = stopRow.p;
const before = area.path[area.path.length - 2].p;
const len = Math.hypot(stop[0] - before[0], stop[2] - before[2]);
const h = [(stop[0] - before[0]) / len, (stop[2] - before[2]) / len];
const r = [-h[1], h[0]];
const along = (p, axis) => (p[0] - stop[0]) * axis[0] + (p[2] - stop[2]) * axis[1];

// The deck: the solid of that area on whose top the stop lies. Its end is its far edge along the walker's heading.
const turnOf = (s) => ((s.turn_y_deg ?? 0) * Math.PI) / 180;
const axesOf = (s) => { const t = turnOf(s); return { x: [Math.cos(t), -Math.sin(t)], z: [Math.sin(t), Math.cos(t)] }; };
const holds = (s, p) => {
  if (s.shape !== 'box') return false;
  const a = axesOf(s);
  const d = [p[0] - s.centre[0], p[2] - s.centre[2]];
  const top = s.centre[1] + s.size[1] / 2;
  return Math.abs(d[0] * a.x[0] + d[1] * a.x[1]) <= s.size[0] / 2 && Math.abs(d[0] * a.z[0] + d[1] * a.z[1]) <= s.size[2] / 2 && Math.abs(top - p[1]) < 1e-9;
};
const decks = area.solids.filter((s) => holds(s, stop));
if (decks.length !== 1) throw new Error(`${decks.length} solids of area ${area.id} carry the stop on their top; the deck is the one.`);
const deck = decks[0];
const reach = (axis) => { const a = axesOf(deck); return (Math.abs(a.x[0] * axis[0] + a.x[1] * axis[1]) * deck.size[0]) / 2 + (Math.abs(a.z[0] * axis[0] + a.z[1] * axis[1]) * deck.size[2]) / 2; };
const deckEndAheadM = along(deck.centre, h) + reach(h);
const deckHalfWideM = reach(r);
const deckMidRightM = along(deck.centre, r);
const waterY = area.water_level_y;

const line = n.lines[0];
const onLineAt = (alongM, deepM) => { const on = rig.onLine(line, alongM); return [on.p[0], on.p[1] + n.liftM - deepM, on.p[2]]; };
const where = (p) => ({ p, rightM: along(p, r), aheadM: along(p, h), pastEndM: along(p, h) - deckEndAheadM, fromStopM: Math.hypot(p[0] - stop[0], p[2] - stop[2]) });

// The walk: the preset, the config's seed, no inputs. It runs until the animal has neither gone on nor changed its depth for a whole second.
let state = walk.makeState(world, config.seed, view.state.preset);
const idleFor = Math.round(1 / world.tickSeconds);
const stopTicks = Math.round(stopRow.stop_s / world.tickSeconds);
const rows = [];
let idle = 0;
let walkerOffM = 0;
let last = null;
while (idle < idleFor || state.tick <= Math.max(view.state.tick, stopTicks)) {
  state = walk.stepState(world, state, walk.stillInputs(world)).state;
  const slot = walk.slotOf(state, rig.ALLIGATOR);
  const a = slot.animals[0];
  const eyes = rig.eyesOf(a, n).map((e) => e.p);
  const eyesMid = [0, 1, 2].map((i) => (eyes[0][i] + eyes[1][i]) / 2);
  const drawnUpM = a.deepM - rig.drawnDeepM(a, n);
  const feet = state.walker.feet;
  const head = state.walker.head.p;
  const sight = [eyesMid[0] - head[0], eyesMid[1] - head[1], eyesMid[2] - head[2]];
  const sightPlanM = Math.hypot(sight[0], sight[2]);
  walkerOffM = Math.max(walkerOffM, Math.hypot(feet[0] - stop[0], feet[1] - stop[1], feet[2] - stop[2]));
  const changed = last === null || a.alongM !== last.alongM || a.deepM !== last.deepM || a.line !== last.line;
  idle = changed ? 0 : idle + 1;
  last = { alongM: a.alongM, deepM: a.deepM, line: a.line };
  rows.push({
    tick: state.tick, seconds: state.tick * world.tickSeconds, beat: rig.BEATS[slot.beat], line: a.line, alongM: a.alongM, deepM: a.deepM,
    wentM: a.wentM ?? 0, gave: a.gave ?? null, shows: rig.shows(a, n), table: state.walker.table.at,
    nose: where(rig.noseOf(a, n)), eyes: where(eyesMid), middle: where(onLineAt(a.alongM - n.size[2] / 2, a.deepM)), tail: where(onLineAt(a.alongM - n.size[2], a.deepM)),
    eyesFromWalkersEyeM: Math.hypot(sight[0], sight[1], sight[2]), eyesDownDeg: (Math.atan2(-sight[1], sightPlanM) * 180) / Math.PI,
    eyesBearingDeg: (Math.atan2(sight[0] * r[0] + sight[2] * r[1], sight[0] * h[0] + sight[2] * h[1]) * 180) / Math.PI,
    eyeTopOverWaterM: eyesMid[1] + n.eyeM / 2 - waterY, eyeTopOverWaterDrawnM: eyesMid[1] + n.eyeM / 2 + drawnUpM - waterY,
  });
}

// The ticks that can be meant by "glides past below".
const firstTick = (test) => { const row = rows.find(test); return row ? row.tick : null; };
const lastTick = (test) => { const hit = rows.filter(test); return hit.length ? hit[hit.length - 1].tick : null; };
const least = (of) => rows.reduce((best, row) => (of(row) < of(best) ? row : best), rows[0]);
const moving = rows.filter((row) => row.wentM > 0);
const inBand = (part) => (row) => Math.abs(row[part].rightM - deckMidRightM) <= deckHalfWideM;
const events = {
  firstMoves: moving[0].tick,
  lastMoves: moving[moving.length - 1].tick,
  noseNearestStop: least((row) => row.nose.fromStopM).tick,
  eyesNearestStop: least((row) => row.eyes.fromStopM).tick,
  noseEntersDeckWidth: firstTick(inBand('nose')),
  eyesEnterDeckWidth: firstTick(inBand('eyes')),
  noseOnWalkersLine: firstTick((row) => row.nose.rightM >= 0),
  eyesOnWalkersLine: firstTick((row) => row.eyes.rightM >= 0),
  eyesLeaveDeckWidth: lastTick(inBand('eyes')),
  middleOnWalkersLine: firstTick((row) => row.middle.rightM >= 0),
  tailEntersDeckWidth: firstTick(inBand('tail')),
  tailOnWalkersLine: firstTick((row) => row.tail.rightM >= 0),
  tailLeavesDeckWidth: lastTick(inBand('tail')),
  startsUnder: firstTick((row) => row.deepM > 0),
  whollyUnder: firstTick((row) => !row.shows),
  lastOfTheStop: stopTicks - 1,
  theView: view.state.tick,
};
const at = (tick) => rows.find((row) => row.tick === tick);
const here = at(view.state.tick);
const against = Object.fromEntries(Object.entries(events).filter(([, tick]) => tick !== null).map(([name, tick]) => {
  const row = at(tick);
  return [name, {
    tick, seconds: tick * world.tickSeconds, ticksToTheView: view.state.tick - tick, secondsToTheView: (view.state.tick - tick) * world.tickSeconds,
    alongLineToTheViewM: here.alongM - row.alongM, eyesToTheViewM: Math.hypot(here.eyes.p[0] - row.eyes.p[0], here.eyes.p[2] - row.eyes.p[2]),
    nose: row.nose, eyes: row.eyes, middle: row.middle, tail: row.tail, eyesFromWalkersEyeM: row.eyesFromWalkersEyeM, eyesDownDeg: row.eyesDownDeg, eyesBearingDeg: row.eyesBearingDeg, deepM: row.deepM, shows: row.shows, eyeTopOverWaterM: row.eyeTopOverWaterM, eyeTopOverWaterDrawnM: row.eyeTopOverWaterDrawnM,
  }];
}));

// Where the line crosses the walker's line, and the config's look point against the run.
// The nose keeps to the line, so the line is read off the nose: where the nose stands as it comes to a distance to the walker's right.
const lineAtRight = (rightM) => { const k = rows.findIndex((row) => row.nose.rightM >= rightM); const a = rows[k - 1].nose; const b = rows[k].nose; const t = (rightM - a.rightM) / (b.rightM - a.rightM); return { rightM, aheadM: a.aheadM + (b.aheadM - a.aheadM) * t, pastEndM: a.pastEndM + (b.pastEndM - a.pastEndM) * t }; };
const crossing = { onWalkersLine: lineAtRight(0), entersDeckWidth: lineAtRight(deckMidRightM - deckHalfWideM), leavesDeckWidth: lineAtRight(deckMidRightM + deckHalfWideM) };
const lookAt = view.place?.lookAt ?? null;
const lookAtOffM = lookAt ? Math.hypot(lookAt[0] - here.middle.p[0], lookAt[1] - here.middle.p[1], lookAt[2] - here.middle.p[2]) : null;

const report = {
  view: viewId, preset: view.state.preset, viewTick: view.state.tick, seed: config.seed, tickSeconds: world.tickSeconds, ticksRun: rows.length,
  walker: { area: area.id, stop, eye: state.walker.head.p, heading: h, right: r, stopSeconds: stopRow.stop_s, stopTicks, farthestFromStopM: walkerOffM, tableAtStart: rows[0].table, tableAtEnd: rows[rows.length - 1].table },
  deck: { name: deck.name, centre: deck.centre, size: deck.size, turnYDeg: deck.turn_y_deg, endAheadOfStopM: deckEndAheadM, end: [stop[0] + h[0] * deckEndAheadM, stop[2] + h[1] * deckEndAheadM], halfWideM: deckHalfWideM, waterY },
  animal: { size: n.size, line: line.points, cornersAtM: line.at, startsAtM: rows[0].alongM - rows[0].wentM, passAtM: n.passAtM, underFromM: n.passAtM + n.underAfterPassM, endsAtM: n.toM.pass, glideMps: n.glideTickM / world.tickSeconds, sinkMps: n.sinkTickM / world.tickSeconds, underDepthM: n.underDepthM, eyeBumpM: n.eyeM, eyesBehindNoseM: (n.size[2] / n.widths01.length) * 1.5 },
  lineCrossesWalkersLine: crossing,
  lookAt: { config: lookAt, middleAtTheViewTick: here.middle.p, apartM: lookAtOffM },
  events: against,
};

const f = (x) => (typeof x === 'number' ? x.toFixed(3) : String(x));
const csvHead = ['tick', 'seconds', 'alongM', 'wentM', 'deepM', 'shows', 'nose_right_m', 'nose_past_deck_end_m', 'nose_from_stop_m', 'eyes_right_m', 'eyes_past_deck_end_m', 'eyes_from_stop_m', 'eyes_from_walkers_eye_m', 'eyes_down_deg', 'eyes_bearing_deg', 'middle_right_m', 'middle_past_deck_end_m', 'tail_right_m', 'tail_past_deck_end_m', 'eye_top_over_water_m', 'eye_top_over_water_drawn_m'];
const csv = [csvHead.join(',')].concat(rows.filter((row) => row.wentM > 0 || row.tick <= events.whollyUnder).map((row) => [row.tick, f(row.seconds), f(row.alongM), f(row.wentM), f(row.deepM), row.shows, f(row.nose.rightM), f(row.nose.pastEndM), f(row.nose.fromStopM), f(row.eyes.rightM), f(row.eyes.pastEndM), f(row.eyes.fromStopM), f(row.eyesFromWalkersEyeM), f(row.eyesDownDeg), f(row.eyesBearingDeg), f(row.middle.rightM), f(row.middle.pastEndM), f(row.tail.rightM), f(row.tail.pastEndM), f(row.eyeTopOverWaterM), f(row.eyeTopOverWaterDrawnM)].join(',')));

const m = (x) => x.toFixed(2);
const table = ['| what | tick | s | the view\'s tick after it: ticks | s | m along its line | eyes: right, m | eyes: past the deck\'s end, m | eyes: from the walker\'s eye, m | eyes: degrees down | eyes: degrees to the right | nose: right, m | nose: past the deck\'s end, m | under, m |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|']
  .concat(Object.entries(against).sort((x, y) => x[1].tick - y[1].tick).map(([name, e]) => `| ${name} | ${e.tick} | ${m(e.seconds)} | ${e.ticksToTheView} | ${m(e.secondsToTheView)} | ${m(e.alongLineToTheViewM)} | ${m(e.eyes.rightM)} | ${m(e.eyes.pastEndM)} | ${m(e.eyesFromWalkersEyeM)} | ${e.eyesDownDeg.toFixed(1)} | ${e.eyesBearingDeg.toFixed(1)} | ${m(e.nose.rightM)} | ${m(e.nose.pastEndM)} | ${m(e.deepM)} |`));

mkdirSync(out, { recursive: true });
writeFileSync(resolve(out, 'alligator-pass.json'), `${JSON.stringify(report, null, 1)}\n`);
writeFileSync(resolve(out, 'alligator-pass.csv'), `${csv.join('\n')}\n`);
writeFileSync(resolve(out, 'alligator-pass.table.md'), `${table.join('\n')}\n`);
console.log(`alligator-pass: view ${viewId}, preset ${view.state.preset}, tick ${view.state.tick}; ${rows.length} ticks run, the animal moves in ticks ${events.firstMoves} to ${events.lastMoves}.`);
console.log(table.join('\n'));
