// npm run still: draws one frame of a take, or one view, to a PNG in out/work/stills/ with its record.
//
//   npm run still -- --view testscene                       one view (any view of `views`, or testscene)
//   npm run still -- --frame 45                             one frame of the take (the stand-in take until `npm run perform` makes takes)
//   npm run still -- --take out/work/takes/x.json --frame 45
//   --tier rough|preview|film   --width 1280 --height 720   --format preview|sceneStill|final
//   --diagnostic ids            a diagnostic view (flat colours, drawn by code from the scene)
//   --out <file under out/work/>
//   --pieces                    also writes the test scene's placed pieces to out/work/testscene/pieces.json
//   npm run still -- --scene world --preset landing         a still of the world, the walker at that preset (any preset the
//                                                           page lists: the start, a unit, a set-back point); --frame <n> for a
//                                                           later frame of the same resting take, --seed <n> for another seed
//   npm run still -- --scene world --view boardwalk.look    a judged view of the world, one by one: the page draws it from
//                                                           the view's camera in the state the view names (views.<view>.state
//                                                           of the config); nothing is passed and nothing is loaded for it
//   npm run still -- --scene world --view boardwalk.look --tick 479
//                                                           the same view with the world stepped to that tick of the view's
//                                                           own preset, in place of the tick its state names: a working still
//                                                           for choosing a tick, never the judged one. Its record says so
//                                                           (`tickAsked`, `ofState`) and its file's name carries the tick
//
// A place that is asked for (--preset, or the take of --take) is drawn only where the page says its preset is
// built. Where it is not, no still is made: the tool prints the page's line of what the preset lacks and exits 1
// (tools/lib/preset-core.mjs). --view and --frame alone draw the heavy test scene, flagged as the stand-in it is.
// A view of the world is written only where the page's own record says the state it was drawn in: a view that
// names no state, or a page built before the key, gives no still, the line of why, and exit 1.
// A still with --tick is written only where the page's record says the tick asked for and whether it is the state's
// (`ofState`); where it is not, the record, the file's name and the printed line all say that it is a working still.
// `npm run compare` puts no such still beside a picture (tools/lib/judge-core.mjs, stillSays).
//
// The site is drawn only where dist/ was built from the tree's head: where the page names another commit than git
// does, nothing is drawn and the two commits are named (tools/lib/site-head.mjs).
//
// With no --tier a still is drawn at the film tier and a frame at the preview tier; with no size, a still
// at formats.sceneStill and a frame at formats.preview (kit/05-ARCHITECTURE.md, Recording and rendering).
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { contextHolds } from './lib/page-context.mjs';
import { mayKeep, mayRecord, viewStill } from './lib/preset-core.mjs';
import { cameraLine, standInLine, thingsOf } from './lib/still-says.mjs';
import { LIST_OF, frameListOf, listOfDrawn } from './lib/record-list.mjs';
import { tickWord } from './lib/judge-core.mjs';
import { readToolState } from './lib/record.mjs';
import { captureOfHead } from './lib/site-head.mjs';

/** Every flag the tool reads. One that is not here is refused, never passed over. */
export const FLAGS = ['view', 'frame', 'take', 'tier', 'width', 'height', 'format', 'diagnostic', 'out', 'pieces', 'scene', 'preset', 'seed', 'tick'];

/** Seconds to three places as a record holds them; null for what is no time (not a number, not finite): never 0, never NaN. */
const thousandths = (seconds) => (typeof seconds === 'number' && Number.isFinite(seconds) ? +seconds.toFixed(3) + 0 : null);

/** The tick of --tick: a whole number of 0 or more, as a number (the page refuses a string). Throws on anything else. */
function tickOf(word) {
  const whole = typeof word === 'number' ? Number.isSafeInteger(word) && word >= 0 : typeof word === 'string' && /^\d+$/.test(word) && Number.isSafeInteger(Number(word));
  if (!whole) throw new Error(`--tick takes a whole number of 0 or more, and was given ${word === true ? 'none' : JSON.stringify(word)}. Example: npm run still -- --scene world --view boardwalk.look --tick 479. Nothing was drawn.`);
  return Number(word);
}

function sizeOf(config, flags, isFrame) {
  const named = {
    preview: config.formats.preview,
    sceneStill: config.formats.sceneStill,
    final: /4K/i.test(String(config.film.finalResolution)) ? { width: 3840, height: 2160 } : null,
  };
  if (flags.width || flags.height) {
    const width = Number(flags.width);
    const height = Number(flags.height);
    if (!Number.isInteger(width) || !Number.isInteger(height)) throw new Error('--width and --height are whole numbers of pixels, given together.');
    return { width, height };
  }
  const name = flags.format ?? (isFrame ? 'preview' : 'sceneStill');
  if (!named[name]) throw new Error(`--format ${name} is not a format. The formats are: preview, sceneStill, final.`);
  return { width: named[name].width, height: named[name].height };
}

/**
 * One run of the tool. `capture` is the engine's capture module (tools/lib/capture.mjs); a test hands in its own.
 * Resolves to { file, record, drawn } once the still is written, or to null where only --pieces was asked for.
 */
export async function runStill({ flags, config = readConfig(), capture, say = console.log }) {
  const { drawFrame, drawStill, loadTake, openShowcase, recordOf, standInTake, writeOut } = capture;
  // A flag the tool does not know is refused before anything is drawn: a still is never made of something
  // other than what was asked for.
  const unknown = Object.keys(flags).filter((name) => !FLAGS.includes(name));
  if (unknown.length > 0) throw new Error(`still does not know ${unknown.map((name) => `--${name}`).join(', ')}. Its flags are: ${FLAGS.map((name) => `--${name}`).join(', ')}. Nothing was drawn.`);
  const scene = typeof flags.scene === 'string' ? flags.scene : null;
  const preset = typeof flags.preset === 'string' ? flags.preset : null;
  if (flags.scene !== undefined && scene === null) throw new Error('--scene takes the name of a scene. Example: npm run still -- --scene world --preset landing');
  if (flags.preset !== undefined && preset === null) throw new Error('--preset takes the name of a preset. Example: npm run still -- --scene world --preset landing');
  if (preset !== null && typeof flags.take === 'string') throw new Error('--preset and --take are two ways to name a place: a take names its own preset. Give one of them.');
  if (preset !== null && flags.view) throw new Error('--preset and --view are two stills: the walker at a preset, or one view. Give one of them.');
  // --tick: a view of the world at another tick of its own preset than the one its state names (the lead's
  // rulings of 3:21 and 3:37 PM MT, Dec 3, 2026). The judged still is the one drawn without it.
  const tickAsked = flags.tick !== undefined ? tickOf(flags.tick) : null;
  if (tickAsked !== null && (typeof flags.view !== 'string' || preset !== null || flags.frame !== undefined || typeof flags.take === 'string')) {
    throw new Error('--tick steps the world of a view to a tick: give it with --scene <scene> --view <view> alone. A frame of a take is named by --frame, and the walker at a preset by --preset with --frame. Nothing was drawn.');
  }
  // A preset is drawn through a take: the walker put there, at rest. Without --frame it is the take's first frame.
  const isFrame = flags.frame !== undefined || preset !== null;
  if (!isFrame && !flags.view && !flags.pieces) throw new Error('Give --view <view>, --frame <index> or --scene <scene> --preset <preset> (or --pieces). Example: npm run still -- --view testscene --tier rough');
  const tier = flags.tier ?? (isFrame && preset === null ? 'preview' : 'film');
  if (!config.tiers[tier] || typeof config.tiers[tier] !== 'object') throw new Error(`--tier ${tier} is not a tier. The tiers are: rough, preview, film.`);
  const { width, height } = sizeOf(config, flags, isFrame && preset === null);
  const diagnostic = typeof flags.diagnostic === 'string' ? flags.diagnostic : null;
  const index = flags.frame !== undefined ? Number(flags.frame) : 0;
  if (isFrame && (!Number.isInteger(index) || index < 0)) throw new Error('--frame is a whole number, 0 or more.');
  const seed = flags.seed !== undefined ? Number(flags.seed) : null;
  const query = { ...(flags.seed !== undefined ? { seed: flags.seed } : {}), ...(scene !== null ? { scene } : {}), ...(preset !== null ? { preset } : {}) };
  const file = typeof flags.out === 'string' ? resolve(flags.out) : null;
  if (file !== null && !file.startsWith(rootPath('out', 'work'))) throw new Error('--out must be a file under out/work/.');

  const session = await openShowcase({ mode: 'capture', width, height, tier, query });
  try {
    // Which scene stands behind the page is read from the page, never taken from the flag.
    const world = session.info?.world ?? null;
    const drawsWorld = Boolean(world && world.drawn === true);
    if (scene !== null) {
      const reached = world && world.reachedBy && typeof world.reachedBy === 'object' ? world.reachedBy : {};
      const want = new URLSearchParams(Object.entries({ scene }));
      if (!Object.hasOwn(reached, scene) || new URLSearchParams(String(reached[scene])).toString() !== want.toString()) {
        throw new Error(`--scene ${scene} is not a scene of the page. ${Object.keys(reached).length ? `Its scenes are: ${Object.keys(reached).join(', ')}.` : 'The page names no scene (info().world.reachedBy): its build is older than the drawing of the world.'}`);
      }
    }
    if (preset !== null) {
      const names = (session.info?.presets ?? []).map((p) => p.name);
      if (!names.includes(preset)) throw new Error(`--preset ${preset} is not a preset of the page. The presets are: ${names.join(', ')}.`);
      if (!drawsWorld) {
        const how = Object.entries(world?.reachedBy ?? {}).map(([name, by]) => `${by} (${name})`);
        throw new Error(`--preset ${preset} puts the walker in the world, and the page ${scene !== null ? `draws the scene "${scene}", which no preset changes` : 'was not asked for the world'}. ${world?.state === false ? 'The page has no state of the world yet.' : how.length ? `Give --scene with it: the page reaches its scenes by ${how.join(', ')}.` : 'The page names no scene (info().world.reachedBy): its build is older than the drawing of the world.'}`);
      }
    }
    if (tickAsked !== null && !drawsWorld) {
      const how = Object.entries(world?.reachedBy ?? {}).map(([name, by]) => `${by} (${name})`);
      throw new Error(`--tick ${tickAsked} steps the state of the world, and the page ${scene !== null ? `draws the scene "${scene}", which has no such state` : 'was not asked for the world'}. ${how.length ? `Give --scene with it: the page reaches its scenes by ${how.join(', ')}.` : 'The page names no scene (info().world.reachedBy): its build is older than the drawing of the world.'} Nothing was drawn.`);
    }
    if (flags.pieces) {
      const doc = await session.page.evaluate(() => window.showcase.testscene.pieces());
      const piecesFile = writeOut(rootPath('out', 'work', 'testscene', 'pieces.json'), JSON.stringify(doc, null, 1) + '\n');
      say(`pieces: ${doc.count} pieces of the heavy test scene (seed ${doc.seed}) -> ${relative(rootPath(), piecesFile)}`);
      if (!isFrame && !flags.view) return null;
    }
    let drawn;
    let name;
    // A judged view of the world: what the page's own record says of its state and its camera.
    let view = null;
    if (isFrame) {
      const take = preset !== null
        ? { preset, ...(seed !== null ? { seed } : {}), inputs: [], frames: index + 1 }
        : typeof flags.take === 'string' ? JSON.parse(readFileSync(resolve(flags.take), 'utf8')) : standInTake(config);
      // A place that is asked for is drawn only where the page says its preset is built and no hand stands at the head; the tool's own take on the heavy test scene asks for none.
      const given = preset !== null || typeof flags.take === 'string';
      const loaded = await mayRecord(session, await loadTake(session, take), { given });
      // The question to the page whether its drawing context fell (tools/lib/page-context.mjs; the lead's ruling FC-16
      // of Dec 14, 2026, point 3a): once here, behind the door and before the frame, and once behind it, behind the
      // reading of the hands. A fallen context throws before anything is written: no still and no record of it.
      await contextHolds(session, 'before the first frame');
      if (diagnostic) await session.page.evaluate((d) => window.showcase.setDiagnostic(d), diagnostic);
      drawn = await drawFrame(session, index);
      // The frame asked for may lie later than the load: the hands are read again at its tick, before anything is written.
      await mayKeep(session, loaded, index, { given });
      await contextHolds(session, `behind frame ${index}`);
      drawn.take = loaded;
      name = preset !== null ? `${scene ?? loaded.scene ?? 'scene'}-${preset.replace(/[^\w.-]+/g, '-')}${index ? `-frame-${String(index).padStart(5, '0')}` : ''}` : `frame-${String(index).padStart(5, '0')}`;
    } else {
      // The tick is handed on only where one was asked: without it the page is asked exactly as before.
      // A still of a view is asked of the same way: before it is drawn and behind it, before anything is written.
      await contextHolds(session, `before the still of the view ${flags.view}`);
      drawn = await drawStill(session, { view: flags.view, tier, width, height, diagnostic, ...(tickAsked !== null ? { tick: tickAsked } : {}) });
      await contextHolds(session, `behind the still of the view ${flags.view}`);
      // Of the world, a view is kept only in the state it names, or at the tick asked for and said so: read from
      // the page's record before anything is written.
      if (drawsWorld) view = viewStill(drawn.record, flags.view, { tickAsked });
      // A still with a tick asked never takes the name of the judged one.
      name = `view-${flags.view}${tickAsked !== null ? tickWord(tickAsked) : ''}`;
    }
    // What the picture is drawn from: each part with its stand-in pieces, its built models and its sheets
    // (tools/lib/still-says.mjs), and the word of the state that list is of (tools/lib/record-list.mjs, `listOf`).
    //   A still of a view: the list in the page's own record of the draw (`draw`). The page puts its own run back
    //   before the still returns, so what it would answer afterwards is the list of the page as it opened: the page
    //   is asked nothing after the draw.
    //   A frame of a take, whose record carries no list: the page is asked once after the draw, as before, and what
    //   it answers is of the frame's tick (`tick`).
    //   A still from a page whose record of the draw holds no list (a build from before the word): asked once too,
    //   and what it answers is of the page as it opened (`opening`); it is never said of the draw.
    // Null where no list is given.
    const listed = drawsWorld ? listOfDrawn(drawn.record) : null;
    const counted = !drawsWorld ? null : thingsOf(listed !== null ? listed.parts : await session.page.evaluate(() => window.showcase.testscene?.parts?.() ?? null), drawn.record.modelsLeftOut);
    const things = counted === null ? null : { listOf: listed !== null ? LIST_OF.draw : isFrame ? LIST_OF.tick : LIST_OF.opening, ...counted };
    // A frame of a take whose record tells the stand-in parts of its own list (`standInsOfDraw`, laid in by the page):
    // the frame's own rows are made from the list the page gave as it opened and that object, and are taken only
    // where they come out at the object's counts and its sum (tools/lib/record-list.mjs, frameListOf). Where they do
    // not, or the page told no object, the list beside the record stays the page's as it opened, as before.
    const framed = drawsWorld && isFrame ? frameListOf(session.info?.standIns, drawn.record.standInsOfDraw) : null;
    const ownList = listed !== null && listed.standIns !== null ? listed.standIns : framed !== null && framed.rows !== null ? framed.rows : null;
    const stem = `${name}${diagnostic ? `-${diagnostic}` : ''}-${tier}-${width}x${height}`;
    const to = file ?? rootPath('out', 'work', 'stills', `${stem}.png`);
    writeOut(to, drawn.png);
    // Beside `seconds` the record names its two parts (tools/lib/capture.mjs, the comment at its head).
    // `pageDrawSeconds`: the page's call `frame` or `still` whole, by the page's clock: going to the tick, the wait
    // for the models, the draw and THE READ OF THE PIXELS OFF THE GRAPHICS CARD. `handBackSeconds`: the rest, the
    // packing of the pixels as a text and the answer's way to node. Each is rounded by itself, so the two may miss
    // `seconds` by 0.001. Both are null, never 0, where the draw came with no time of the page's call.
    const record = recordOf(session, {
      what: preset !== null ? 'one still of the world, the walker at a preset' : isFrame ? 'one frame of a take' : view ? (view.ofState ? 'one view of the world, in the state the view names' : 'one view of the world at a tick asked for, NOT the state the view names: a working still, never the judged one') : 'one view',
      file: relative(rootPath(), to), sha256: drawn.sha256, pixelSha256: drawn.pixelSha256,
      width: drawn.width, height: drawn.height, tier, diagnostic, seconds: +drawn.seconds.toFixed(3), pageDrawSeconds: thousandths(drawn.pageDrawSeconds), handBackSeconds: thousandths(drawn.handBackSeconds), loadSeconds: +session.loadSeconds.toFixed(3),
      drawn: drawn.record, take: drawn.take ?? null, view,
      drawnBy: readToolState(),
      // The count of what the still holds, stand-in and built, with its own word of the state it is of; left out where the world is not drawn.
      ...(drawsWorld ? { things } : {}),
      // The list of stand-ins beside the record, and its word: the draw's own where the page's record of the still
      // holds one, or where the record of a frame proves the frame's own rows; else the list recordOf copied as the
      // page opened, and said to be that.
      ...(drawsWorld ? (ownList !== null ? { standIns: ownList, listOf: LIST_OF.draw } : { listOf: LIST_OF.opening }) : {}),
      world: drawsWorld ? { address: query, preset: drawn.take?.preset ?? null, presetBuilt: drawn.take?.presetBuilt ?? null, drawings: world.drawings ?? null } : null,
    });
    writeOut(to.replace(/\.png$/, '') + '.json', JSON.stringify(record, null, 1) + '\n');
    say(`still: ${relative(rootPath(), to)}`);
    const handed = `${world?.drawings?.length ?? 0} drawings handed in${(world?.drawings?.length ?? 0) ? `: ${world.drawings.join(', ')}` : ''}`;
    // Where the still is taken from, by what the view names: its camera, its place, or neither (tools/lib/still-says.mjs).
    const cameraSays = view ? cameraLine(view) : '';
    if (view && !view.ofState) say(`  the world, the view ${view.id} at tick ${view.tick}, the tick asked for: NOT the state the view names, which is the preset ${view.state.preset} at tick ${view.state.tick}. A working still, never the judged one: compare puts it beside no picture. The preset ${view.state.preset} with the config's seed and no inputs; ${cameraSays}; ${handed}`);
    else if (view) say(`  the world, the view ${view.id} in the state it names: the preset ${view.state.preset} at tick ${view.state.tick}${view.tickAsked !== null ? ', which is the tick asked for' : ''}; ${cameraSays}; ${handed}`);
    else if (drawsWorld) say(`  the world, the walker at the preset ${drawn.take?.preset}, which the page says is built; ${handed}`);
    say(`  ${drawn.width}x${drawn.height}, tier ${tier} (${drawn.record.samples} sample${drawn.record.samples === 1 ? '' : 's'})${diagnostic ? `, diagnostic ${diagnostic}` : ''}, ${drawn.seconds.toFixed(2)} s to draw, ${session.loadSeconds.toFixed(2)} s to load`);
    // The two parts of the seconds to draw, where the draw came with them (tools/lib/capture.mjs, the comment at its head).
    if (record.pageDrawSeconds !== null && record.handBackSeconds !== null) say(`  of the ${record.seconds.toFixed(3)} s to draw: ${record.pageDrawSeconds.toFixed(3)} s the page's own call (to the tick, the models, the draw, the read of the pixels off the graphics card), ${record.handBackSeconds.toFixed(3)} s the hand-back (the pixels packed as a text, and the answer's way to node)`);
    say(`  sha256 ${drawn.sha256}`);
    // What stands in: grey is said of the whole world only where no built thing is in the list the picture is drawn from.
    const standInSays = standInLine({ drawsWorld, record: drawn.record, things });
    if (standInSays !== null) say(standInSays);
    // A frame whose record tells the stand-in parts of its own list: whether the list beside the record is that one.
    if (framed !== null && framed.there) say(framed.rows !== null
      ? `  the list beside the record is the frame's own: ${framed.rows.length} stand-in parts, held by the counts and the sum the page's record of the frame tells (standInsOfDraw)`
      : `  the list beside the record is NOT the frame's own, it is the page's as it opened: the page's record of the frame tells its stand-in parts (standInsOfDraw) and the list the page gave as it opened does not come out at it: ${framed.why}`);
    return { file: to, record, drawn };
  } finally {
    await session.close();
  }
}

// Run as a command (not where a test imports it).
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  import('./lib/capture.mjs')
    .then((capture) => runStill({ flags: readFlags().flags, capture: captureOfHead(capture) }))
    .catch((e) => {
      console.error(`still: ${e.message}`);
      process.exit(1);
    });
}
