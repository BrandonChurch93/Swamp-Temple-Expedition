// Writes the paper from the figures files, so that no figure is copied by hand.
//   node paper.mjs <folder of the figures> <head of main> <clock> <node version> <out file>
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const [dir, head, clock, node, outFile] = process.argv.slice(2);
const read = (name) => readFileSync(`${dir}/${name}`, 'utf8');
const sum = (name) => createHash('sha256').update(readFileSync(`${dir}/${name}`)).digest('hex');
const J = JSON.parse(read('alligator-view.json'));
const E = JSON.parse(read('alligator-view.eyes.json'));
const P = JSON.parse(read('pins.json'));
const m = (x, d = 2) => x.toFixed(d);
const p = (v) => `[${v.join(', ')}]`;
const fr = (r) => `${m(r.acrossWidth01, 3)}, ${m(r.downHeight01, 3)}`;
const span = (v) => `${m(v[0], 3)} to ${m(v[1], 3)}`;
const yes = (b) => (b ? 'yes' : 'NO');
const by = (r, kind) => r.cuts.filter((c) => c.kind === kind);
const short = (name) => name.replace(/: public\/models\/.*$/, '').replace(/^world\/layout\.json: /, 'the layout\'s "').replace(/ \(area (\S+)\)$/, '" (area $1)');
const cutWords = (r, kind) => (by(r, kind).length ? by(r, kind).map((c) => `${short(c.name)} at ${m(c.atM)} m`).join('; ') : 'none');
const T = J.today;
const [A, B, C] = J.tries;
const [EA, EB, EC] = E.tries;
const rayRows = (t) => t.rays.map((r) => `| ${r.group} | ${r.name} | ${fr(r)}${r.inFrame ? '' : ' (OUT)'} | ${m(r.fromEyeM)} | ${m(r.overWaterM, 3)} | ${cutWords(r, 'scene')} | ${m(r.nearDeck.leastM)} | ${r.nearestOfTheArea[0].name}, ${m(r.nearestOfTheArea[0].leastM)} | ${cutWords(r, 'carried')} | ${by(r, 'water').length ? `yes, at ${m(by(r, 'water')[0].atM)} m` : 'no'} |`).join('\n');
const rayHead = '| which | the point | in the frame (across, down) | from his eyes, m | over the water, m | cut by the scene | nearest to the deck\'s box, m | nearest solid of the area, m | cut by a carried thing | meets the layout\'s water first |\n|---|---|---|---|---|---|---|---|---|---|';
const skinLine = (t) => { const o = t.skin.overTheWater; const e = t.skin.eyesOverTheWater; const w = t.skin.whole; return `| ${t.tick} | ${p(t.lookAt.used)} | ${w.inFrame} of ${w.points} | ${o.points} | ${o.cutByScene} | ${o.cutByCarried} | ${o.inFrameAndCutByNeither} | ${e.inFrameAndCutByNeither} of ${e.points} | ${Object.entries(o.sceneBy).map(([k, v]) => `${short(k)} ${v}`).join('; ') || 'none'} | ${Object.entries(o.carriedBy).map(([k, v]) => `${short(k)} ${v}`).join('; ') || 'none'} |`; };
const skinHead = '| tick | look point | skin points in the frame | of them over the water | cut by the scene | cut by a carried thing | in the frame and cut by neither | eye points over the water, uncut | the scene\'s cutters | the carried cutters |\n|---|---|---|---|---|---|---|---|---|---|';
const carriedLine = (t) => t.carried.filter((c) => c.cornersInFrame).map((c) => `\`${c.part}\` across ${span(c.acrossWidth01)}, down ${span(c.downHeight01)}, nearest ${m(c.nearestFromEyeM)} m`).join('; ');
const groupOf = (t, g) => t.rays.filter((r) => r.group === g);
const frames = (t, g) => groupOf(t, g).map((r) => `(${fr(r)})`).join(', ');
const lo = (t, g, k) => m(Math.min(...groupOf(t, g).map((r) => r[k])), 3);
const hi = (t, g, k) => m(Math.max(...groupOf(t, g).map((r) => r[k])), 3);
const rng = (t, g) => `${lo(t, g, 'acrossWidth01')} to ${hi(t, g, 'acrossWidth01')} across, ${lo(t, g, 'downHeight01')} to ${hi(t, g, 'downHeight01')} down`;
const cutRays = (t, g) => groupOf(t, g).filter((r) => by(r, 'carried').length).length;
const clearWords = (t) => `eyes ${yes(t.clearOfScene.eyes)}, nose ${yes(t.clearOfScene.nose)}, tail root ${yes(t.clearOfScene['tail root'])}`;
const clearBoth = (t) => `eyes ${yes(t.clearOfSceneAndCarried.eyes)}, nose ${yes(t.clearOfSceneAndCarried.nose)}, tail root ${yes(t.clearOfSceneAndCarried['tail root'])}`;
const cutEye = A.rays.filter((r) => r.group === 'eyes' && by(r, 'carried').length);
const same = J.walkerSame;
const allSame = J.ticksTried.every((t) => same[t].feetSame && same[t].eyesSame && same[t].eyesTurnSame && same[t].cameraEyeSame);
const sheetUnit = P.sheets.sheetsHoldingACopyOfTheView[0];
const sheetWas = P.sheets.asItIs[sheetUnit];
const sheetNow = P.sheets.moved[sheetUnit];
const L = P.configLines;
const laid = (line) => L.laidBy.find((l) => l.line === line);
const hand = A.skinned.find((s) => s.part === 'hands.main');
const handNear = Math.min(...groupOf(A, 'eyes').map((r) => r.skinnedPosePointsFromRayM.find((s) => s.part === 'hands.main').m));
const stateNoteOffered = `The view's own state and its own tick, parted from boardwalk.test and boardwalk.look on the lead's ruling of 6:42 AM MT, Dec 10, 2026 (the deputy's note n3734): the preset those two views name, at the tick at which the alligator's eyes cross the walker's line, straight ahead of his stop at the boardwalk's broken end (world/layout.json: the path point ${p(J.area.stop)}). The walker stands as he stands in the state of those two views: the same feet and the same eyes. Read by code from the world's own run, no frame drawn (creatures_builder, the papers alligator-pass and alligator-view of the branch agent/creatures-report, Dec 10, 2026). boardwalk.test and boardwalk.look keep their state and their tick. Before: tick ${P.moved.tick.old}, one state for the three views (engine_builder on the lead's note n2160, point 1b, Dec 4, 2026, 12:30 AM MT). Whether the eyes shine in the lantern is not yet seen: no still has been drawn at this tick.`;
const placeNoteOffered = `No \`p\`: the walker of the state stands at the stop already. \`lookAt\` is the middle of the alligator at the view's own tick, to the centimetre, as the world's own run gives it in the view's state: under the water of the boardwalk (the boardwalk's water_level_y of world/layout.json), ahead of the walker's stop and to the left of his line, so that the animal's head stands right of the frame's middle with its eyes on his line, and its tail left of the middle. Fitted again for the view's own tick on the lead's ruling of 6:42 AM MT, Dec 10, 2026 (the deputy's note n3734), by the same rule. Before, for tick ${P.moved.tick.old}, it was ${p(P.moved.lookAt.old)} (moved there by engine_builder on the lead's word as the deputy's note n3064 passed it on, Dec 7, 2026, 9:01 AM MT); before that, a point on the water on the walker's line, 1.6 m past his stop. First proposed by engine_builder on the lead's note n2160, point 1b (Dec 4, 2026, 12:30 AM MT).`;

const text = `# The alligator's view at a tick of its own, read by code

Written ${clock} MT (clock) by creatures_builder, on the deputy's note n3734 (6:51 AM MT, Dec 10, 2026), which carries the lead's ruling of 6:42 AM MT: the view \`${J.view}\` is parted from the two boardwalk views and gets a tick of its own, ${A.tick}; before any config line moves, a paper shows three things for that tick.

Every figure below is MEASURED unless it says STATED or UNKNOWN. The tools lie beside this paper: \`alligator-view.mjs\` (the walker, the camera, the frame, the rays) and \`pins.mjs\` (the tests' selectors, the config's lines, the sheet). Both ran in node ${node} through Vite's own runner, which loads the TypeScript of the tree as the tests do, on main \`${head}\`, the tree clean before and after. Nothing was drawn, no picture was opened, no page, no build. No tracked file was changed: no config line, no test line, no file of \`src/\`. I lay nothing; the change is the engine builder's to lay, after the lead has read this.

## In short

1. (a) His feet and his eyes at tick ${A.tick} are those at tick ${T.tick}: feet ${p(A.walker.feet)}, eyes ${p(A.walker.eyes)}, the same numbers to the last digit${allSame ? `; so also at ticks ${B.tick} and ${C.tick}` : ''}.
2. (b) The new look point by the rule of the view's place note (the middle of the animal at the view's own tick, to the centimetre): ${p(A.lookAt.fittedByTheRule)}. The same rule at tick ${T.tick} gives ${p(J.todayFitted.lookAt.fittedByTheRule)}, which ${J.todayFitted.fittedIsTheConfigs ? 'is the point the config holds today: the rule is the old one' : 'is NOT the point the config holds today'}. With it, at tick ${A.tick}, as fractions of the frame's width (from the left) and height (from the top): the eyes fall at ${rng(A, 'eyes')}; the nose at ${rng(A, 'nose')}. All inside the frame; the nose is near its right edge.
3. (c) At tick ${A.tick} no ray from his eyes to the animal's eyes, nose or tail root is cut by the deck, a plank or any other solid of the scene (${clearWords(A)}). Of the ${A.skin.overTheWater.points} points of its skin that stand over the water, ${A.skin.overTheWater.cutByScene} are cut by the scene. So of the ticks tried in the lead's order the first clear one is ${J.firstClearOfTheScene}; ticks ${B.tick} and ${C.tick} were tried the same way and are shown below for knowledge.
4. FOUND BESIDE, not asked, and not settled by me: the walker's hands are drawn in this view (it stands beside no picture), and at tick ${A.tick} with that look point the carried machete stands before part of the animal's head: it cuts ${cutEye.length} of the ${groupOf(A, 'eyes').length} eye rays (${cutEye.map((r) => `${r.name}, at ${m(by(r, 'carried')[0].atM, 3)} m from his eyes`).join('; ')}), ${A.skin.eyesOverTheWater.cutByCarried} of the ${A.skin.eyesOverTheWater.points} eye points over the water and ${A.skin.overTheWater.cutByCarried} of the ${A.skin.overTheWater.points} skin points over the water. Two readings of "the scene's solids" are named in the section on what the walker carries; by the lead's words (deck or plank) tick ${J.firstClearOfTheScene} is clear; counting the carried things, the first tick at which not one eye, nose or tail-root ray is cut is ${J.firstClearOfTheSceneAndTheCarriedThings ?? 'none of the three'}.
5. No test line pins \`${J.view}\` to the state or the tick of the two boardwalk views: the deputy's read holds. One command would end 1 after the change: the check of the sheet \`${sheetNow.again.file}\`, which holds a copy of the view.
6. The owner of line ${L.changed[0].line} and of both notes is the engine builder, by the notes' own words.

## The view, as the tree has it

- \`views["${J.view}"]\`: unit \`${J.unit}\`, preset \`${J.preset}\`, tick ${J.viewTickToday} today; \`fovDegrees\` \`${J.frame.fovKey}\` = ${J.frame.fovWideDeg} degrees across the width; \`format\` \`${J.frame.formatKey}\` = ${J.frame.width} by ${J.frame.height}; so ${m(J.frame.fovHighDeg, 3)} degrees over the height (the tree's \`viewHeightDegrees\`); tier \`${J.frame.tier}\`. Its place has no spot of its own: the walker of the state stands where the state has him, turned to the look point, his eyes \`walk.eyeHeightM\` (${J.place.eyeHeightM} m) over the floor under him.
- The camera is made as the page makes it (\`src/capture/interface.ts\` and \`src/capture/walked.ts\`, the part for a view with a place): the tool mirrors those lines, because \`walked.ts\` asks for a font reader that node cannot load here; the mirror is said in the tool. The camera's eye at every tick tried is the walker's own eyes of the state (${yes(A.camera.eyeIsTheStatesOwn)}).
- The animal: ${p(J.animal.size)} m (across, high, long) by the rig; its built file \`${J.animal.modelFile}\`, ${J.animal.skinPoints} skin points, of which ${J.animal.eyePoints} are of the eyes' material (\`${J.animal.eyeMaterial}\`). The tail root is the skin's joint at which bone \`${J.animal.tailRootBone}\` begins. The water of area ${J.area.id} stands at y ${J.area.waterY}; the deck is the layout's "${J.area.deck.name}".

## (a) His feet and his eyes

| tick | feet | eyes | feet as at ${T.tick} | eyes as at ${T.tick} | the turn of his eyes as at ${T.tick} |
|---|---|---|---|---|---|
| ${T.tick} | ${p(T.walker.feet)} | ${p(T.walker.eyes)} | | | |
${J.tries.map((t) => `| ${t.tick} | ${p(t.walker.feet)} | ${p(t.walker.eyes)} | ${yes(same[t.tick].feetSame)} | ${yes(same[t.tick].eyesSame)} | ${yes(same[t.tick].eyesTurnSame)} |`).join('\n')}

Tool: \`alligator-view.mjs\`, \`walkerSame\` and each tick's \`walker\`. The state is the preset made with the config's seed (${J.seed}) and stepped with no inputs, as the page does it for a view.

## (b) The look point and the frame

The rule is the one the place note of the view states: "the middle of the alligator at the view's own tick, to the centimetre". The tool takes the rig's middle of the animal in the state and rounds it to the centimetre.

| tick | the animal's middle | look point by the rule | he is turned (yaw, degrees) | the camera looks down, degrees | from his eyes to the look point, m |
|---|---|---|---|---|---|
${[T, ...J.tries].map((t) => `| ${t.tick} | [${t.animal.middle.map((x) => m(x, 4)).join(', ')}] | ${p(t.lookAt.fittedByTheRule)} | ${m(t.camera.stood.yawDeg)} | ${m(t.camera.downDeg)} | ${m(t.camera.toLookAtM)} |`).join('\n')}

At tick ${A.tick} the look point lies ${m(Math.abs(A.lookAt.fittedByTheRule[0]))} m to the ${A.lookAt.fittedByTheRule[0] < 0 ? 'left' : 'right'} of the walker's line and ${m(J.area.stop[2] - A.lookAt.fittedByTheRule[2])} m ahead of his stop; at tick ${T.tick} it lies ${m(Math.abs(T.lookAt.used[0]))} m to the ${T.lookAt.used[0] < 0 ? 'left' : 'right'} and ${m(J.area.stop[2] - T.lookAt.used[2])} m ahead.

Where the animal falls in the frame at tick ${A.tick} with that look point, by projection with the view's own field of view and format. "Across" is the fraction of the frame's width from its left edge, "down" the fraction of its height from its top edge; the look point itself falls at (${fr(A.camera.lookAtInFrame)}).

${rayHead}
${rayRows(A)}

- The whole skin, ${A.skin.whole.points} points: ${A.skin.whole.inFrame} in the frame, across ${span(A.skin.wholeAcrossWidth01)}, down ${span(A.skin.wholeDownHeight01)}. The part over the water: across ${span(A.skin.overTheWaterAcrossWidth01)}, down ${span(A.skin.overTheWaterDownHeight01)}.
- For comparison, tick ${T.tick} with today's point: the eyes at ${rng(T, 'eyes')}; the nose at ${rng(T, 'nose')}; the whole skin across ${span(T.skin.wholeAcrossWidth01)}, down ${span(T.skin.wholeDownHeight01)}.

## (c) The rays from his eyes

What the rays are tried against, and where each comes from:

- kind "scene", first source: every solid of \`world/layout.json\` that does not move and whose top stands over the water of its area, ${A.tried.layoutOverWater} solids of all areas, as boxes or drums of the layout's own size and turn. This is the rule of the stills' own test (\`tests/creatures/alligator-judged.test.ts\`, line 122, \`hides\`). In area ${J.area.id} these are: ${J.area.solids.filter((s) => s.overWater).map((s) => `"${s.name}"`).join(', ')}. Solids of a shape the tool cannot try are named, not skipped silently: ${A.tried.layoutNotTried.length} of them, the nearest ${m(Math.min(...A.tried.layoutNotTried.map((s) => s.fromEyeM)))} m from his eyes, each further than any ray is long.
- kind "scene", second source: every triangle of every built file the folders hand in for the picture at that tick (the tree's \`drawEach\`, the files of the view's tier), ${A.tried.placeModels} placed things; the boardwalk's deck, planks, posts and trunks are among them as built files under \`public/models/boardwalk/\`.
- kind "carried": the triangles of the rigid files of the hands' slots: ${A.tried.carriedModels.map((c) => `\`${c}\``).join(', ')}.
- kind "water": the layout's solids at or under the water (${A.tried.layoutAtOrUnderWater}); a ray to a point under the water meets these first. Whether the drawn water hides what is under it is the drawing's and is not judged here.
- kind "ground": the floors, solids and ceilings the walk stands on (${A.tried.ground}), a second reading of the same places.
- Not tried, and named: the skinned things (${A.skinned.map((s) => `\`${s.part}\``).join(', ')}), whose points move with their bones; and ${A.notModels.length} stand-in waters and beds that are drawn as plain sheets. The tool gives how near each skinned thing's pose point lies to each ray: the right hand's lies ${m(handNear)} m from the nearest eye ray, at (${fr(hand.inFrame)}) in the frame. Whether a finger crosses a ray is UNKNOWN.
- The tool's check on itself: a ray from his eyes straight down, ${m(T.rayStraightDownThroughTheDeck.lengthM)} m long, is cut by ${T.rayStraightDownThroughTheDeck.cuts.map((c) => `${short(c.name)} at ${m(c.atM)} m`).join('; ')}.

Each try, with the look point of the rule:

| tick | clear of the scene | the scene's cutters of any eye, nose or tail-root ray |
|---|---|---|
${J.tries.map((t) => `| ${t.tick} | ${clearWords(t)} | ${[...new Set(t.rays.filter((r) => r.group !== 'beside').flatMap((r) => by(r, 'scene').map((c) => short(c.name))))].join('; ') || 'none'} |`).join('\n')}

A group (eyes, nose, tail root) counts as clear only where not one of its rays is cut by a thing of the kind asked for; that is the strictest reading. The table of (b) has every ray of tick ${A.tick}: no ray of the three groups is cut by the scene, and the deck's box is nowhere nearer to an eye ray than ${m(Math.min(...groupOf(A, 'eyes').map((r) => r.nearDeck.leastM)))} m. The rays to the two points that lie under the water (the rig's nose point at the body's middle height, the skin's tail-root joint) meet the layout's water and nothing of the deck.

The skin, point by point (a ray from his eyes to each skin point):

${skinHead}
${[T, ...J.tries].map(skinLine).join('\n')}

Under the water, at tick ${A.tick}, ${A.skin.whole.cutByScene} of the ${A.skin.whole.points} skin points lie behind a solid of the scene (${Object.entries(A.skin.whole.sceneBy).map(([k, v]) => `${short(k)} ${v}`).join('; ')}); none of them stands over the water.

So, by the lead's words: at tick ${A.tick} neither deck nor plank hides the eyes, the nose or the tail root. The first clear tick of ${J.ticksTried.join(', ')} is ${J.firstClearOfTheScene}.

## What the walker carries (found beside; two readings, neither settled)

The view stands beside no picture, so the hands are drawn in it (\`src/capture/interface.ts\`: the hands are left out only of a still beside a picture; for this view the tool reads ${yes(!J.place.handsLeftOutOfTheView)}, they are drawn). The hands turn with the walker, and he is turned to the look point, so the carried things keep their place in the frame at every tick: at tick ${A.tick}, ${carriedLine(A)}.

- Reading 1, the lead's words: "whether deck or plank hides eyes, nose or tail root". Tick ${A.tick} is clear.
- Reading 2, everything that is drawn between his eyes and the animal: at tick ${A.tick} with the rule's look point (${clearBoth(A)}): ${cutEye.length} of the ${groupOf(A, 'eyes').length} eye rays is cut by the machete, and ${A.skin.overTheWater.cutByCarried} of the ${A.skin.overTheWater.points} skin points over the water lie behind it (${A.skin.overTheWaterByPart.head.cutByCarried} of the head's ${A.skin.overTheWaterByPart.head.points}, ${A.skin.overTheWaterByPart.trunk.cutByCarried} of the trunk's ${A.skin.overTheWaterByPart.trunk.points}). At tick ${B.tick}: ${B.skin.overTheWater.cutByCarried} behind it, ${cutRays(B, 'eyes')} of the ${groupOf(B, 'eyes').length} eye rays cut, and the nose at ${m(Math.max(...groupOf(B, 'nose').map((r) => r.acrossWidth01)), 3)} across, nearer the edge. At tick ${C.tick}: ${C.skin.overTheWater.cutByCarried} behind it, ${cutRays(C, 'eyes')} of the ${groupOf(C, 'eyes').length} eye rays cut.
- These two read against each other only if the lead counts the carried tool as a solid of the scene. I name both and settle neither.

A rule named, tried the same way (\`--rule eyes\`: the look point is the middle between the rig's two eye bumps, to the centimetre):

| tick | look point | eyes in the frame | nose in the frame | skin points in the frame | over the water, cut by a carried thing | clear of the scene | with the carried things |
|---|---|---|---|---|---|---|---|
${E.tries.map((t) => `| ${t.tick} | ${p(t.lookAt.fittedByTheRule)} | ${m(Math.min(...groupOf(t, 'eyes').map((r) => r.acrossWidth01)), 3)} to ${m(Math.max(...groupOf(t, 'eyes').map((r) => r.acrossWidth01)), 3)} across, ${m(Math.min(...groupOf(t, 'eyes').map((r) => r.downHeight01)), 3)} to ${m(Math.max(...groupOf(t, 'eyes').map((r) => r.downHeight01)), 3)} down | ${m(Math.min(...groupOf(t, 'nose').map((r) => r.acrossWidth01)), 3)} to ${m(Math.max(...groupOf(t, 'nose').map((r) => r.acrossWidth01)), 3)} across | ${t.skin.whole.inFrame} of ${t.skin.whole.points} | ${t.skin.overTheWater.cutByCarried} of ${t.skin.overTheWater.points} | ${clearWords(t)} | ${clearBoth(t)} |`).join('\n')}

With that rule at tick ${EA.tick} the head stands in the middle of the frame and nothing carried stands before any point over the water, but the tail leaves the frame (${EA.skin.whole.points - EA.skin.whole.inFrame} skin points outside it, the tail's tip at ${fr(EA.rays.find((r) => r.name.includes('tip of the tail')))}) and the lantern stands before the tail root, which lies under the water there. So each rule pays something: the old rule keeps the whole animal in the frame and puts the machete before part of the head; the rule "eyes" frees the head and loses the tail.

## The tests (point 4)

Read by code (\`pins.mjs\`), on the config as it is and on a copy in memory with tick ${P.moved.tick.offered} and the look point ${p(P.moved.lookAt.offered)}; no test was run on a changed tree, because I change no tracked file.

- \`${P.judgedTest.file}\`, lines 204 to 206 (two views, two keys, one tick). Its views are chosen at lines 115 to 120 by the pattern of line ${P.judgedTest.patternLine} on a view's \`camera\` words (a camera of the layout, by the key of its picture). The words of \`${J.view}\` ${P.judgedTest.theViewMatches ? 'MATCH it' : 'do not match it'}. Chosen as it is: ${P.judgedTest.asItIs.map((v) => `\`${v.id}\` (${v.tick})`).join(', ')}; with the change: ${P.judgedTest.moved.map((v) => `\`${v.id}\` (${v.tick})`).join(', ')}. The lines hold the two boardwalk views alone.
- \`${P.viewCamerasTest.file}\`, lines 210 to 220. Its \`judged\` are the views of the look sample's unit (\`${P.viewCamerasTest.asItIs.sample}\`) that stand beside a key: ${P.viewCamerasTest.moved.judged.map((v) => `\`${v}\``).join(', ')}, as it is and with the change; they share one state with the change (${yes(P.viewCamerasTest.moved.namedShareOneState)}). Line 212 asks that every view's state can be read (with the change: ${Object.keys(P.viewCamerasTest.moved.statesWithout).length} unread) and line 213 that every state has a note that is a string (${yes(P.viewCamerasTest.moved.notesAreStrings)}): the offered note keeps both.
- \`${P.gate.file}\`, lines 831 to 833 (the gate's line "two states"): its list is \`sampleViews\`, ${P.gate.moved.sampleViews.map((v) => `\`${v}\``).join(', ')}; apart with the change: ${P.gate.moved.apart ? 'YES' : 'no'}. Lines 806 to 809 and 1248 to 1251 of the same file hold a kept still to the state its view names: a kept still of \`${J.view}\` drawn at tick ${P.moved.tick.old} would no longer count. Committed records that name the view: ${P.keptRecordsNamingTheView.length}.
- \`tests/tools/unit-sheet.test.mjs\`, lines 405 to 421, makes the look sample's sheet again from the tree and asks for no fault and the same bytes on a second making. With the change: faults ${sheetNow.again.faults}, the second making the same bytes ${yes(sheetNow.again.secondMakingSameBytes)}. It stays as it is.
- NOT a test, but a command that turns: \`npm run sheet -- --unit ${sheetUnit} --check\`. \`${sheetNow.again.file}\` holds a copy of the view (from its line ${sheetNow.again.namesTheViewAtLines[0]}). As it is the check ends ${sheetWas.check.code}; with the change it ends ${sheetNow.check.code}: "${sheetNow.check.says[0]}". So the sheet is made again by its command in the same commit or right after, by its owner's word; I change no sheet.
- The number ${P.moved.tick.old} as a literal (rg over \`tests/\`, \`src/\`, \`tools/\`): \`tools/still.mjs\` lines 16 and 53 (an example for \`boardwalk.look\`); \`tests/tools/pictures.test.mjs\` lines 370 and 409 (the test's own tick of a working still it makes up); \`tests/core/capture-lib.test.mjs\` lines 127 to 138 (a made-up view \`a.test\`); \`tests/tools/unit-sheet.test.mjs\` lines 84 and 88 (a made-up view \`deck.test\`). None of them reads the tick of \`${J.view}\`. The view's name stands there only in a comment (\`tests/world/surfaces.test.ts\` line 258) and in three builders' records (\`src/core/REPORT.md\`, \`src/creatures/REPORT.md\`, \`src/walk/REPORT.md\`), which tell what was; no code reads it by name.
- Whether any other test turns red is UNKNOWN until the four run on the engine's branch. I loosen none and name none to be loosened.

## The config's lines (point 5), offered only

\`${L.file}\` on main \`${P.head}\`; the view begins at line ${L.theView}.

| line | old text | offered | laid by |
|---|---|---|---|
${L.changed.map((c) => `| ${c.line} | \`${c.old}\` | \`${c.offered}\` | \`${laid(c.line).commit.slice(0, 10)}\`: ${laid(c.line).subject} |`).join('\n')}

Line ${L.changed[1].line + 1} (the look point's height) stays. The two moving values are the tick (line ${L.changed[0].line}) and the look point (lines ${L.changed[1].line} and ${L.changed[2].line}).

The owner: the notes' own words name \`engine_builder\` ("Proposed by engine_builder", line ${L.stateNote.line}; "Moved by engine_builder", line ${L.placeNote.line}), and the deputy's note n3734 says the same (STATED). git names one author for every commit, so the commits alone do not tell it; the three commits are \`${laid(L.changed[0].line).commit}\` (lines ${L.changed[0].line} and ${L.stateNote.line}), \`${laid(L.changed[1].line).commit}\` (the look point) and \`${laid(L.placeNote.line).commit}\` (line ${L.placeNote.line}).

The state's note, line ${L.stateNote.line}. Old text, whole:

> ${JSON.parse(L.stateNote.old.replace(/^"note": /, '').replace(/,$/, ''))}

Offered:

> ${stateNoteOffered}

The place's note, line ${L.placeNote.line}. Old text, whole:

> ${JSON.parse(L.placeNote.old.replace(/^"note": /, '').replace(/,$/, ''))}

Offered:

> ${placeNoteOffered}

The view's \`camera\` words (line ${L.theView + 2}) already say "at the tick the alligator glides past below"; they stay.

## UNKNOWN

- Whether the eyes shine in the lantern: no draw.
- Whether the drawn water hides what lies under it; how much of the head the picture shows above it. The tool counts a point as over the water by its height alone.
- Whether a finger of the right hand crosses a ray (skinned; not tried).
- Whether any test other than those named turns red with the change.

## Lines that read against each other (named, not settled)

- kit/02-SUBJECT.md line 504 and kit/04-LOOK.md line 64, "half a metre past the end of the deck", against the layout's line of the pass, about two metres past the broken end (my paper alligator-pass). The lead: recorded, nothing moves.
- "The scene's solids" read with or without what the walker carries: the section above.

## To run it again

From a tree at main \`${head}\` with its packages in place, the two tools copied into a folder of that tree that git ignores (I ran them from \`out/work/creatures/glide2/\`), so that node finds the tree's own \`vite\`:

\`\`\`
node alligator-view.mjs --root . --view ${J.view} --ticks ${J.ticksTried.join(',')} --out <folder>
node alligator-view.mjs --root . --view ${J.view} --ticks ${J.ticksTried.join(',')} --rule eyes --out <folder>
node pins.mjs --root . --view ${J.view} --from <folder>/alligator-view.json --out <folder>
\`\`\`

Each of the first two ran twice here and wrote the same bytes both times. sha256 of what they wrote, as it lies beside this paper: \`alligator-view.json\` ${sum('alligator-view.json')}; \`alligator-view.eyes.json\` ${sum('alligator-view.eyes.json')}; \`pins.json\` ${sum('pins.json')}. \`alligator-view.eyes.json\` is the second command's \`alligator-view.json\` under another name; \`alligator-view.txt\` is what the first printed.

This paper moves nothing of the performer's whole take: it changes no file of main.
`;
writeFileSync(outFile, text);
console.log(`${outFile}: ${text.split('\n').length} lines`);
