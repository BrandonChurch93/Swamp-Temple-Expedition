// The drawing behind the reader of the `texels` view (tools/lib/texels-core.mjs): one judged view of the world, in
// the state the view names, drawn twice by the built page (the `texels` view and the `ids` view), and the pixels of
// both read by code as the page hands them on. Where a held thing is seen in it, the `texels` view is drawn a third
// time with every surface reckoned straight on at arm's length (quality.measures.texelsHeldAtM; the lead's ruling
// TX-2 of Dec 14, 2026, point 7). No file is written and no picture is made or opened.
//
// The site is drawn only where dist/ was built from the tree's head (tools/lib/site-head.mjs).
import { viewStill } from './preset-core.mjs';
import { listOfDrawn } from './record-list.mjs';
import { ofHead } from './site-head.mjs';
import { HELD_PARTS, linesOf, readTexels } from './texels-core.mjs';
import { focalPx, focalPxOfHeight, formatTimes } from '../../src/world/texel-code.mjs';

/**
 * The word that asks the page's look for the `texels` view at a set distance: `held:` and the metres, as
 * src/world/texels.ts reads it (TEXELS_HELD, heldAtOf; tests/tools/texels.test.mjs holds the two together).
 */
export const heldWordOf = (metres) => `held:${metres}`;

/** Every flag the reader takes beside --texels. */
export const TEXELS_FLAGS = ['texels', 'view', 'tier', 'width', 'height'];

/** The pixels of one diagnostic view of a still, as the page hands them on: three bytes a pixel, rows from the top, with the page's record. */
async function pixelsOf(session, { view, tier, width, height, diagnostic, word = null }) {
  const got = await session.page.evaluate(async ({ view, tier, width, height, diagnostic, word }) => {
    const s = window.showcase;
    s.setFormat({ width, height });
    s.setTier(tier);
    // The second word is the look's to know: the page hands it on as it was given, and says so.
    const set = s.setDiagnostic(diagnostic, word);
    await s.still(view);
    return { ...s.pixels(), word: set?.lightGroup ?? null };
  }, { view, tier, width, height, diagnostic, word });
  if ((got.word ?? null) !== word) throw new Error(`The page was asked for the \`${diagnostic}\` view with the word ${word === null ? 'none' : `"${word}"`} and took ${got.word === null || got.word === undefined ? 'none' : `"${got.word}"`}. Nothing was read.`);
  return { rgb: Buffer.from(got.base64, 'base64'), width: got.width, height: got.height, record: got.record };
}

/**
 * The walker's still that is read in place of a view, or null (the lead's ruling TX-3 of Dec 14, 2026, point 4;
 * kit/07-QUALITY-BAR.md, Measures, Texture detail: "For `roots`, `spider` and `escape` the walker's still,
 * `<unit>.walker`, is read in place of the test view"). The config names it: the view `<unit>.walker` of the same
 * unit whose `place.ofView` is the view asked for. Asked for such a view, the reader says so in its first words and
 * prints no PASS: the measure for its unit is read at the walker's still.
 */
export function walkerStillOf(views, view) {
  const unit = views?.[view]?.unit;
  if (typeof unit !== 'string') return null;
  const name = `${unit}.walker`;
  return name !== view && views[name]?.unit === unit && views[name]?.place?.ofView === view ? name : null;
}

/**
 * One run of the reader. `capture` is the engine's capture module (tools/lib/capture.mjs); a test hands in its own.
 * Resolves to { lines, got }: the text and the numbers behind it.
 *   The format the numbers are read for is the scene stills' (formats.sceneStill, formats.captureFovDegrees wide).
 *   The picture is drawn at that size unless --width and --height name another; the numbers are the format's either way.
 */
export async function runTexels({ flags, config, capture, readHead }) {
  const unknown = Object.keys(flags).filter((name) => !TEXELS_FLAGS.includes(name));
  if (unknown.length > 0) throw new Error(`measure --texels does not know ${unknown.map((name) => `--${name}`).join(', ')}. Its flags are: ${TEXELS_FLAGS.map((name) => `--${name}`).join(', ')}. Nothing was drawn.`);
  const view = flags.view;
  if (typeof view !== 'string' || !Object.hasOwn(config.views ?? {}, view)) throw new Error(`Give --texels --view <view>, a view of the config's \`views\`. Example: npm run measure -- --texels --view boardwalk.look. Nothing was drawn.`);
  const readAt = walkerStillOf(config.views, view);
  const tier = typeof flags.tier === 'string' ? flags.tier : 'film';
  if (!config.tiers[tier] || typeof config.tiers[tier] !== 'object') throw new Error(`--tier ${tier} is not a tier. The tiers are: rough, preview, film.`);
  const format = { name: 'formats.sceneStill', width: config.formats.sceneStill.width, height: config.formats.sceneStill.height, fovWidthDegrees: config.formats.captureFovDegrees };
  format.focalPx = focalPx(format.width, format.fovWidthDegrees);
  let width = format.width;
  let height = format.height;
  if (flags.width !== undefined || flags.height !== undefined) {
    width = Number(flags.width);
    height = Number(flags.height);
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) throw new Error('--width and --height are whole numbers of pixels, given together.');
  }
  const bar = config.quality?.measures?.texelsPerPixelMin;
  const heldAtM = config.quality?.measures?.texelsHeldAtM;
  if (!(typeof heldAtM === 'number' && heldAtM > 0 && Number.isFinite(heldAtM))) throw new Error('config/showcase.json does not hold quality.measures.texelsHeldAtM, a length above 0 in metres. Nothing was drawn.');
  const open = ofHead(capture.openShowcase, readHead);
  const session = await open({ mode: 'capture', width, height, tier, query: { scene: 'world' } });
  try {
    if (!(session.info?.world && session.info.world.drawn === true)) throw new Error('The page does not draw the world: the texels view is the world\'s. Nothing was read.');
    const views = session.info?.diagnostics?.built;
    if (!Array.isArray(views) || !views.includes('texels') || !views.includes('ids')) throw new Error(`The page's build draws no \`texels\` view of the world (its diagnostic views: ${Array.isArray(views) ? views.join(', ') : 'none named'}). Nothing was read.`);
    const coded = await pixelsOf(session, { view, tier, width, height, diagnostic: 'texels' });
    const named = await pixelsOf(session, { view, tier, width, height, diagnostic: 'ids' });
    // The still is the view's own: in the state it names, and both draws of one size and one camera.
    viewStill(coded.record, view);
    viewStill(named.record, view);
    if (coded.width !== named.width || coded.height !== named.height) throw new Error('The texels view and the ids view of the still are not of one size. Nothing was read.');
    const from = coded.record?.drawnFrom;
    if (!from || typeof from.viewHeightDegrees !== 'number' || JSON.stringify(from) !== JSON.stringify(named.record?.drawnFrom)) throw new Error('The page\'s records of the two draws do not name one camera (drawnFrom). Nothing was read.');
    const list = listOfDrawn(coded.record);
    if (list === null) throw new Error('The page\'s record of the still holds no list of the parts it was drawn from. Nothing was read.');
    // The focal length of the picture as drawn, from the camera the page says it drew from and the picture's height.
    const drawnFocalPx = focalPxOfHeight(coded.height, from.viewHeightDegrees);
    let times = formatTimes(drawnFocalPx, format.focalPx);
    // A picture drawn in the format itself: the factor is 1, whatever the last bit of the two tangents says.
    if (Math.abs(times - 1) < 1e-9) times = 1;
    const picture = { texels: coded.rgb, ids: named.rgb, width: coded.width, height: coded.height, parts: list.parts.map((row) => row.part), times, bar, waters: list.parts.filter((row) => row.sheets > 0).map((row) => row.part) };
    let got = readTexels(picture);
    // A held thing is seen measured: the same still once more, every surface reckoned straight on at arm's length.
    if (got.held.length > 0) {
      const at = await pixelsOf(session, { view, tier, width, height, diagnostic: 'texels', word: heldWordOf(heldAtM) });
      viewStill(at.record, view);
      if (at.width !== coded.width || at.height !== coded.height || JSON.stringify(at.record?.drawnFrom) !== JSON.stringify(from)) throw new Error('The texels view at the set distance is not of the size and the camera of the still. Nothing was read.');
      got = readTexels({ ...picture, held: at.rgb });
    }
    const drawn = { width: coded.width, height: coded.height, fovWidthDegrees: (2 * Math.atan(coded.width / 2 / drawnFocalPx) * 180) / Math.PI };
    // A view whose unit is read at the walker's still gives no pass line (TX-3, point 4).
    if (readAt !== null) got = { ...got, pass: false, readAt };
    return { lines: linesOf(got, { view, tier, format, drawn, heldAtM, readAt }), got, record: coded.record, heldParts: HELD_PARTS };
  } finally {
    await session.close();
  }
}
