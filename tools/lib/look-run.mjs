// The run of `npm run look`, apart from the command line, so the tests can run it into a folder of
// their own with a stand-in for the engine. kit/05-ARCHITECTURE.md, The helper commands.
import { existsSync, readFileSync, writeFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { mountainTime } from './config.mjs';
import { makeRecord, sha256Of, writeJson, freeDiskGb } from './record.mjs';
import { thingsOf } from './things.mjs';
import { pngSize } from './png.mjs';
import { siteAge, newerWords } from './site-age.mjs';
import { LOOK_COLUMNS, csvLine, parseLooks, lookAllowed, unitOfPart, roundOfUnit, lookFile } from './look-core.mjs';

const isThing = (value) => value !== null && typeof value === 'object';
export const LOOK_TIER = 'rough';
export const LOOK_LOG = 'out/work/looks.csv';

/**
 * Draws one look, or says why not. Returns { code, lines, record }: the exit code, what to print, and
 * the record of the look when one was drawn.
 *   flags    the flags of the command line
 *   config   the config
 *   root     the folder the paths are taken from: the repo's root, or a test's own folder
 *   capture  what loadCapture() gave: { module, path, standIn } or { module: null, why }
 *   read     reads a text file of the repo by its path from the root, or gives null
 */
export async function runLook({ flags, config, root, capture, read }) {
  const at = (path) => join(root, path);
  const stop = (text, code = 1) => ({ code, lines: [`look: ${text}`], record: null });
  const ownText = (path) => { try { return readFileSync(at(path), 'utf8'); } catch { return null; } };

  const part = typeof flags.part === 'string' ? flags.part : null;
  if (!part) return stop('name the part, as in: npm run look -- --part <id>');

  let unit = typeof flags.unit === 'string' ? flags.unit : null;
  if (!unit) {
    const parts = read('parts/PARTS.json');
    try { unit = parts ? unitOfPart(JSON.parse(parts), part) : null; } catch { unit = null; }
    if (!unit && isThing(config.units[part])) unit = part;
    if (!unit) return stop(`parts/PARTS.json ${parts ? 'does not name' : 'is not there to name'} the part "${part}": give its unit with --unit <unit>`);
  }
  if (!isThing(config.units[unit])) return stop(`"${unit}" is not a unit of the config (${thingsOf(config.units).map(([id]) => id).join(', ')})`);

  const view = typeof flags.view === 'string' ? flags.view : `${unit}.test`;
  if (!isThing(config.views[view])) return stop(`"${view}" is not a view of the config`);

  const round = flags.round !== undefined ? Number(flags.round) : roundOfUnit(read('kit/PROGRESS.md'), unit);
  if (!Number.isInteger(round) || round < 1) return stop(flags.round !== undefined ? `--round takes a whole number from 1, not "${flags.round}"` : `the Units table of kit/PROGRESS.md gives no round for ${unit}: name it with --round <n>`);

  let { width, height } = config.formats.preview;
  if (flags.size !== undefined) {
    const m = String(flags.size).match(/^(\d+)x(\d+)$/);
    if (!m) return stop(`--size takes <W>x<H>, not "${flags.size}"`);
    if (Number(m[1]) > width || Number(m[2]) > height || Number(m[1]) < 16 || Number(m[2]) < 16) return stop(`a look is low-tier: at most ${width}x${height} (formats.preview), at least 16x16`);
    width = Number(m[1]); height = Number(m[2]);
  }
  const diagnostic = typeof flags.diagnostic === 'string' ? flags.diagnostic : null;

  const limit = config.work.tuningLooksPerPartPerRound;
  const count = lookAllowed(parseLooks(ownText(LOOK_LOG) || ''), part, round, limit);
  if (!count.allowed) {
    return { code: 0, record: { drawn: false, part, unit, round, looks: count.drawn, limit }, lines: [`look: nothing drawn. The part ${part} has had its ${count.drawn} looks of round ${round} (work.tuningLooksPerPartPerRound is ${limit}). It goes to that round's review as it stands.`] };
  }

  if (!capture || !capture.module) return stop(`nothing drawn and nothing counted: the engine's capture module is not there (${capture ? capture.why : 'none given'}).`);

  // Every render checks the free disk (work.freeDiskGb). A look is one small PNG, so a disk under the
  // limit is said and recorded and the look is still drawn; a long render is the one that must not start.
  const free = freeDiskGb(root);
  const tight = free !== null && free < config.work.freeDiskGb;

  // A look draws the built site as it lies. Where a file the build reads is newer than the site, the look
  // would show the code of before and still be counted: so it is refused, and the build comes first.
  const site = siteAge(root, config);
  if (site && site.newer.length > 0) {
    return stop(`nothing drawn and nothing counted: the built site (${site.page}, built ${site.builtAt}) is older than ${site.newer.length} of the files it is built from: ${newerWords(site.newer)}. Run: npm run build, then the look again.`);
  }

  let session = null; let still = null;
  try {
    session = await capture.module.openShowcase({ mode: 'capture', width, height, tier: LOOK_TIER, query: { part, look: '1' } });
    still = await capture.module.drawStill(session, { view, tier: LOOK_TIER, width, height, diagnostic });
  } catch (error) {
    if (session) { try { await session.close(); } catch { /* the first fault is the one reported */ } }
    return stop(`nothing drawn and nothing counted: ${String(error.message || error).split('\n')[0]}`);
  }
  const engine = session.info ?? null;
  await session.close();

  const size = pngSize(still.png);
  if (!size) return stop('nothing kept and nothing counted: what the engine gave is not a PNG');
  if (size.width !== width || size.height !== height) return stop(`nothing kept and nothing counted: the engine gave ${size.width}x${size.height}, asked ${width}x${height}`);
  const sha256 = sha256Of(still.png);
  if (still.sha256 && still.sha256 !== sha256) return stop('nothing kept and nothing counted: the sha256 the engine named is not that of its PNG');

  // What the engine says it drew (beside the contract: `record`). While a view is not built the engine
  // draws its test scene in the view's place and flags it; a look says so too, in its lines and its record.
  const drew = still.record && typeof still.record === 'object' ? still.record : null;
  const standsIn = Boolean(drew && drew.standIn);
  const ofPart = lookOfPart(part, drew);
  const seconds = Math.round(Number(still.seconds) * 1000) / 1000;

  const file = lookFile(part, round, count.next, diagnostic);
  mkdirSync(dirname(at(file)), { recursive: true });
  writeFileSync(at(file), still.png);
  const record = makeRecord('look', {
    drawn: true, judged: false, part, unit, round, look: count.next, of: limit, view, tier: LOOK_TIER, samples: config.tiers[LOOK_TIER].samples,
    format: { width, height }, diagnostic, seconds, sha256, file, freeDiskGb: free, drawnBy: capture.standIn ? `a stand-in (${capture.path})` : capture.path,
    sceneStandIn: standsIn, ofPart: ofPart.ofPart, drew, engine,
    site: site ? { page: site.page, builtAt: site.builtAt, inputs: site.inputs, newer: site.newer.length } : null,
  });
  writeJson(at(file.replace(/\.png$/, '.json')), record);
  if (!existsSync(at(LOOK_LOG))) { mkdirSync(dirname(at(LOOK_LOG)), { recursive: true }); writeFileSync(at(LOOK_LOG), `${csvLine(LOOK_COLUMNS)}\n`); }
  appendFileSync(at(LOOK_LOG), `${csvLine([mountainTime(), part, unit, round, count.next, limit, view, LOOK_TIER, width, height, diagnostic ?? '', seconds, sha256, file, record.code.short ?? '', `${record.drawnBy}${standsIn ? ': a stand-in scene' : ''}`])}\n`);

  const left = limit - count.next;
  return { code: 0, record, lines: [
    `look: ${part} (${unit}), round ${round}, look ${count.next} of ${limit}: ${view} at ${width}x${height}, the ${LOOK_TIER} tier${diagnostic ? `, the diagnostic view ${diagnostic} (flat colour: read it by code, do not open it)` : ''}, ${seconds} s. ${file}`,
    ...(standsIn ? [`look: STAND-IN. ${drew.note ? drew.note : `The engine drew a stand-in scene${drew.standsInFor ? ` in place of the view ${drew.standsInFor}, which is not built` : ''}.`} It shows nothing of the part ${part} yet, and it still counts as a look.`] : []),
    ofPart.line,
    ...(site ? [`look: drawn from the site as built ${site.builtAt}; none of the ${site.inputs} files it is built from is newer.`] : []),
    ...(tight ? [`look: the disk has ${free} GB free, under work.freeDiskGb (${config.work.freeDiskGb}). This look is one small file and was drawn; no long render should start here.`] : []),
    `look: ${left === 0 ? `that was the last look of ${part} in round ${round}` : `${left} left for ${part} in round ${round}`}. A look is never a judged view.${capture.standIn ? ' Drawn by a stand-in, not by the engine.' : ''}`,
  ] };
}

/**
 * Whether the look that was drawn is of the part asked for, from what the engine's record says of it
 * (`record.look`, which the page writes when the address names a part): `ofPart` true where the list drew
 * the part and the camera was turned to it, false where the engine says otherwise, null where it says
 * nothing. Silence is never read as a yes.
 */
export function lookOfPart(part, drew) {
  const says = drew && typeof drew.look === 'object' && drew.look !== null ? drew.look : null;
  if (!says) return { ofPart: null, line: `look: UNKNOWN whether this is a look of the part ${part}: the engine's record says nothing of the part (no \`look\` in it), so the view may be drawn whole.` };
  if (says.part !== part) return { ofPart: false, line: `look: NOT a look of the part ${part}: the engine's record names the part ${JSON.stringify(says.part ?? null)}.` };
  if (says.drawn === true && Array.isArray(says.lookAt)) {
    return { ofPart: true, line: `look: of the part asked for, ${part}: the camera is turned to it${typeof says.from === 'string' ? `, from ${says.from}` : ''}${Number.isFinite(says.awayM) ? `, ${says.awayM} m away` : ''}.` };
  }
  const why = typeof says.why === 'string' && says.why ? says.why : says.drawn === true ? 'the engine names no point the camera looks at' : 'the engine drew nothing of the part';
  return { ofPart: false, line: `look: NOT a look of the part ${part}, the view is drawn as it is: ${why}` };
}
