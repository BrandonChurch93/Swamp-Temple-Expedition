// Writes the paper from the figures file, so that no figure is copied by hand.
import { readFileSync, writeFileSync } from 'node:fs';
const [dir, head, clock, node, sums, outFile] = process.argv.slice(2);
const j = JSON.parse(readFileSync(`${dir}/alligator-pass.json`, 'utf8'));
const table = readFileSync(`${dir}/alligator-pass.table.md`, 'utf8').trim();
const e = j.events;
const m = (x, d = 2) => x.toFixed(d);
const p = (v) => `[${v.map((x) => m(x)).join(', ')}]`;
const side = (x) => (x >= 0 ? `${m(x)} m to his right` : `${m(-x)} m to his left`);
const ev = (k) => e[k];
const V = ev('theView');
const row = (k) => `tick ${ev(k).tick} (${m(ev(k).seconds)} s)`;
const after = (k) => `${ev(k).ticksToTheView} ticks, ${m(ev(k).secondsToTheView)} s, ${m(ev(k).alongLineToTheViewM)} m along its line`;
const L = j.lineCrossesWalkersLine;
const text = `# The alligator's pass at the broken end of the boardwalk, read by code

Written ${clock} MT (clock) by creatures_builder, on the deputy's note n3730 (5:50 AM MT, Dec 10, 2026).

This item started at once on the builder's own branch, under the lead's line of 5:30 AM as n3730 copies it: STATED by that note, it lies plainly inside lead-2204 and needs no ruling of his to be read. It changes nothing and nothing of it lands without his word. Whether the tick of the view moves is his to rule.

Every figure below is MEASURED unless it says STATED or UNKNOWN. The tool of every MEASURED figure is \`alligator-pass.mjs\`, beside this paper, run in node ${node} through Vite's own runner, which loads the TypeScript of the tree as the tests do. Nothing was drawn, no picture and no page was opened, nothing was built, and no file of the tree was written.

## The question

The view \`${j.view}\` stands at the preset \`${j.preset}\`, tick ${j.viewTick} (config/showcase.json, read by the tool). kit/02-SUBJECT.md line 504 has it "taken at the tick the alligator glides past below with its eyes shining in the lantern". Which tick or ticks is that, and how far is tick ${j.viewTick} from them?

## The three chief figures

1. The animal's eyes come onto the walker's line, straight ahead of him, at ${row('eyesOnWalkersLine')} of the preset, ${m(ev('eyesOnWalkersLine').eyes.pastEndM)} m past the deck's end. They are nearest to him at ${row('eyesNearestStop')}; its nose is nearest to him (the rig's own "passes the broken end") at ${row('noseNearestStop')}.
2. The view's tick ${j.viewTick} lies ${ev('eyesOnWalkersLine').ticksToTheView} ticks (${m(ev('eyesOnWalkersLine').secondsToTheView)} s) after the eyes come onto his line, ${ev('eyesNearestStop').ticksToTheView} ticks (${m(ev('eyesNearestStop').secondsToTheView)} s) after they are nearest, and ${ev('noseNearestStop').ticksToTheView} ticks (${m(ev('noseNearestStop').secondsToTheView)} s) after the nose is nearest.
3. In metres: between the tick its eyes are on his line and tick ${j.viewTick} the animal goes ${m(ev('eyesOnWalkersLine').alongLineToTheViewM)} m on along its line (${m(ev('eyesNearestStop').alongLineToTheViewM)} m since the eyes were nearest, ${m(ev('noseNearestStop').alongLineToTheViewM)} m since the nose was). At tick ${j.viewTick} its eyes stand ${side(V.eyes.rightM)} and ${m(V.eyes.pastEndM)} m past the deck's end, ${m(V.eyesFromWalkersEyeM)} m from his eye.

## What was read, and how

- The tree: main at \`${head}\` (\`git rev-parse HEAD\` of the tree the tool read; \`git status --short\` gave no line before the runs and none after).
- The command, from the tree's top: \`node <this folder>/alligator-pass.mjs --root . --view ${j.view} --out <a folder git ignores>\`. Run twice: the three files it writes were the same bytes both times (\`cmp\`). Their sha256:
${sums.split('|').map((s) => `  - \`${s}\``).join('\n')}
- The world is the one the folders hand in (\`gatherSystems\` of src/walk/systems.ts). The state is made from the view's preset with the config's seed (${j.seed}) and stepped with no inputs, which is how the page makes a view's state (src/capture/interface.ts says so in its own words: "the preset ... with the config's seed and no inputs, at tick ..."). Tick t is the state after t steps; a tick is ${m(j.tickSeconds, 5)} s.
- The walker: his stop is the last point of the path of area ${j.walker.area} of world/layout.json, ${p(j.walker.stop)}, where he stops ${j.walker.stopSeconds} s, which is ${j.walker.stopTicks} ticks: tick ${ev('lastOfTheStop').tick} is the last of them. He heads as the last stretch of that path does. In every tick of the run his feet were ${m(j.walker.farthestFromStopM, 3)} m from the stop, and the table stood in \`${j.walker.tableAtStart}\` from the first tick to the last. His eye in the state: ${p(j.walker.eye)}.
- The deck: the solid of that area on whose top the stop lies, "${j.deck.name}". Its end lies ${m(j.deck.endAheadOfStopM)} m ahead of the stop, at z ${m(j.deck.end[1])}; it is ${m(j.deck.halfWideM * 2)} m wide. The water there is at y ${m(j.deck.waterY)}.
- The animal: where it is comes from its part of the state at every tick. Its nose is the rig's \`noseOf\`; its eyes are the middle of the two eye bumps of the rig's \`eyesOf\`, ${m(j.animal.eyesBehindNoseM)} m behind the nose along its line; its middle and the tip of its tail lie ${m(j.animal.size[2] / 2)} m and ${m(j.animal.size[2])} m behind the nose on the line.
- "Right" and "left" are the walker's, seen from above; "past the deck's end" is along his heading from the deck's end; "degrees down" and "degrees to the right" are from his eye to the animal's eyes.
- A check of the tool against the config: \`views.${j.view}.place.lookAt\` is ${p(j.lookAt.config)}, and its note says it is the middle of the animal at the view's tick "to the centimetre, as the world's own run gives it". The tool's middle at tick ${j.viewTick} is ${p(j.lookAt.middleAtTheViewTick)}: ${m(j.lookAt.apartM, 4)} m apart.

## What the animal does in this preset

- It starts with its nose at the first corner of its line, ${m(j.animal.startsAtM)} m along it, and moves in ticks ${ev('firstMoves').tick} to ${ev('lastMoves').tick} (${m(ev('lastMoves').seconds)} s) at ${m(j.animal.glideMps)} m/s, to the next corner past the broken end, ${m(j.animal.endsAtM)} m along.
- Its line does not run under the planks. It crosses the walker's line ${m(L.onWalkersLine.pastEndM)} m past the deck's end, and crosses the deck's width from ${m(L.entersDeckWidth.pastEndM)} m to ${m(L.leavesDeckWidth.pastEndM)} m past it, from his left to his right.
- It starts to slide under at ${row('startsUnder')}, which is after the ${j.walker.stopSeconds} s of the stop, and is wholly under at ${row('whollyUnder')}. Up to tick ${ev('startsUnder').tick - 1} it glides at its full height: the top of the rig's eye bumps ${m(V.eyeTopOverWaterM)} m over the water by its state, ${m(V.eyeTopOverWaterDrawnM)} m as the pose draws it higher.

## The ticks, each against the view's tick

"The view's tick after it" is how far tick ${j.viewTick} lies behind the row's tick: ticks, seconds, and the metres the animal goes on along its line between the two. A row after tick ${j.viewTick} carries minus figures there. In the other columns a minus figure is to his left, or short of the deck's end.

${table}

The names in the first column:

- \`noseNearestStop\`: the nose is nearest to the walker's stop, seen from above. It is the tick nearest to the rig's own number for the pass (\`passAtM\`, ${m(j.animal.passAtM)} m along the line; the nose is ${m(ev('noseNearestStop').nose.fromStopM)} m from the stop then).
- \`noseEntersDeckWidth\`, \`eyesEnterDeckWidth\`, \`eyesLeaveDeckWidth\`, \`tailEntersDeckWidth\`, \`tailLeavesDeckWidth\`: the first and the last tick at which that point lies within the deck's width, carried on past its end.
- \`eyesNearestStop\`: the eyes are nearest to the walker's stop, seen from above.
- \`noseOnWalkersLine\`, \`eyesOnWalkersLine\`, \`middleOnWalkersLine\`, \`tailOnWalkersLine\`: the first tick at which that point is on the walker's line or to the right of it.
- \`startsUnder\`, \`whollyUnder\`, \`firstMoves\`, \`lastMoves\`, \`lastOfTheStop\`, \`theView\`: as they say.

Every tick in which the animal moves or sinks stands in \`alligator-pass.csv\` (ticks ${ev('firstMoves').tick} to ${ev('whollyUnder').tick}), with the nose, the eyes, the middle and the tail against the walker's line and the deck's end. \`alligator-pass.json\` holds the full figures and the points.

## Which ticks "glides past below" can mean

The words do not name a point of the animal, so three readings are given, each MEASURED; the lead rules which stands.

- The nose passes the broken end, as the rig counts the pass: ${row('noseNearestStop')}. The eyes are then ${side(ev('noseNearestStop').eyes.rightM)}, ${m(ev('noseNearestStop').eyes.pastEndM)} m past the deck's end, ${m(ev('noseNearestStop').eyesDownDeg, 1)} degrees down from his eye.
- The eyes are nearest to him: ${row('eyesNearestStop')}: ${side(ev('eyesNearestStop').eyes.rightM)}, ${m(ev('eyesNearestStop').eyes.pastEndM)} m past the deck's end, ${m(ev('eyesNearestStop').eyesFromWalkersEyeM)} m from his eye, ${m(ev('eyesNearestStop').eyesDownDeg, 1)} degrees down.
- The eyes are straight ahead of him: ${row('eyesOnWalkersLine')}: ${m(ev('eyesOnWalkersLine').eyes.pastEndM)} m past the deck's end, ${m(ev('eyesOnWalkersLine').eyesFromWalkersEyeM)} m from his eye, ${m(ev('eyesOnWalkersLine').eyesDownDeg, 1)} degrees down. Some part of its body lies on his line from ${row('noseOnWalkersLine')}, the nose, to ${row('tailOnWalkersLine')}, the tip of the tail.

So the pass below him, by any of the three, lies in ticks ${ev('noseNearestStop').tick} to ${ev('eyesOnWalkersLine').tick}. Tick ${j.viewTick} is ${ev('eyesOnWalkersLine').ticksToTheView} to ${ev('noseNearestStop').ticksToTheView} ticks later, ${m(ev('eyesOnWalkersLine').alongLineToTheViewM)} to ${m(ev('noseNearestStop').alongLineToTheViewM)} m further along its line.

At tick ${j.viewTick} itself: the nose is ${side(V.nose.rightM)} and ${m(V.nose.pastEndM)} m past the deck's end; the eyes ${side(V.eyes.rightM)} and ${m(V.eyes.pastEndM)} m past it, ${m(V.eyesDownDeg, 1)} degrees down and ${m(V.eyesBearingDeg, 1)} degrees to the right of his heading; the tip of the tail is still ${side(V.tail.rightM)}, ${m(V.tail.pastEndM)} m past the deck's end. It has not begun to slide under.

My recommendation, for the lead to take or leave: if the view is to show the words of line 504, I would take the reading "the eyes straight ahead of him", ${row('eyesOnWalkersLine')}: its eyes then lie straight ahead of a walker who stands at his stop and looks down past the deck's end. I change no config line.

## What this paper does not tell

- Whether its eyes shine in the lantern at any tick: UNKNOWN without a draw.
- Whether anything stands between the walker's eye and the animal at a tick (the deck's end, the loose plank at the break, the branch): UNKNOWN; not measured here.
- Where the eyes of the built body stand against the rig's eye bumps: UNKNOWN; the tool reads the rig, not the built file.
- The performer's whole take: not read. The figures are those of the view's own state: the preset, no inputs. STATED from src/creatures/alligator/system.ts: where the walker is at the broken end before the animal is at its corner, it glides on from where it has come to, "at the same speed, late".
- If the tick moved, the look point would no longer be the animal's middle: the config's note ties \`place.lookAt\` to the view's own tick. The middle at each tick named above is in \`alligator-pass.json\` (at tick ${ev('eyesOnWalkersLine').tick}: ${p(ev('eyesOnWalkersLine').middle.p)}; at tick ${ev('eyesNearestStop').tick}: ${p(ev('eyesNearestStop').middle.p)}).

## Lines that read against each other (named, none settled)

- kit/02-SUBJECT.md line 504 ("at the tick the alligator glides past below"; the same words in kit/04-LOOK.md line 64 and kit/07-QUALITY-BAR.md line 162) against kit/02-SUBJECT.md line 503 ("has passed the deck's end and glides off to the right of the deck") with the note of \`views.${j.view}.state\` in the config ("One state for the three views"). The config has the second.
- The same note of the config says that at its tick "the alligator glides on its line below the end of the deck". MEASURED at tick ${j.viewTick}: its nose is ${m(V.nose.pastEndM)} m and its middle ${m(V.middle.pastEndM)} m past the deck's end.
- kit/02-SUBJECT.md line 504 and kit/04-LOOK.md line 64 have the line crossing "half a metre past the end of the deck", and kit/07-QUALITY-BAR.md line 132 has it crossing the deck's width "at z 39.3 to 39.6". The note of the animal's solid in world/layout.json has it "across the axis 2.0 m past the broken end" (re-laid in the sixth pass). MEASURED from the line as the layout has it: ${m(L.onWalkersLine.pastEndM)} m past the deck's end on the walker's line; the deck's width from z ${m(j.deck.end[1] - L.entersDeckWidth.pastEndM)} to z ${m(j.deck.end[1] - L.leavesDeckWidth.pastEndM)}.

## Files beside this paper

- \`alligator-pass.mjs\`: the tool. \`paper.mjs\`: writes this text from the tool's figures, so that none is copied by hand.
- \`alligator-pass.json\`, \`alligator-pass.csv\`, \`alligator-pass.table.md\`: what the tool wrote.
`;
writeFileSync(outFile, text);
