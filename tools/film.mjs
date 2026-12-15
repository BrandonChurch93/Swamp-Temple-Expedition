// npm run film -- --tier preview --takes <list>: draws the film in chunks cut at the shot boundaries of the cut list,
// resumable, and joins them (kit/05-ARCHITECTURE.md, The helper commands; Recording and rendering). Chunks and the joined
// film go to the folder of `tools.film` in the config, each tier in a folder of its own.
//
//   --tier    the tier of the run. `film` is the final, at the size of `formats.film`; `preview` and `rough` are a
//             preview-size run, at the size of `formats.preview` and at the quality of a key of its own
//             (tools.film.previewQuality); the run stops at once where that key holds no number.
//   --takes   a JSON file: for each shot id of cut/CUTLIST.json { "take": the path of the take's file, "from": the frame
//             of the take the shot starts on }.
//   --sound   the file of the mixed sound, added at the join. Refused while tools.film.sound names no encoder and bitrate.
//   --plan    says what stands, what would be drawn and why, and in which lanes. Draws and writes nothing.
//   --cut     another cut list than cut/CUTLIST.json: a JSON file in the same form (byFrame.shots).
//   --lanes   how many chunks are drawn at once in this run: a whole number from 1 to work.renderProcessesPerMachine.
//
// What a run reads and what it refuses stand in tools/lib/film-command.mjs; the chunks, the one matrix, the proof and the
// join in tools/lib/film-core.mjs and film-run.mjs.
//
// TODAY THE FILM DRAWS NOTHING: the film of the page is not built (src/film/; the page's own film() says so), so nothing
// is handed in to draw a chunk's frames, and a run without --plan stops before anything is written. When the page's film
// stands, its drawer is named here, in DRAW, and nowhere else.
// A drawer from a take of the walk, through the walker's eyes alone, stands in tools/lib/film-draw.mjs; it is handed in
// by the trial's own entry (tools/film-trial.mjs), over a made-up cut list, and not here.
import { existsSync, readFileSync } from 'node:fs';
import { readConfig, readFlags, rootPath, mountainTime } from './lib/config.mjs';
import { freeDiskGb, readCommit, sha256OfFile } from './lib/record.mjs';
import { LIST_PATH } from './lib/cut-run.mjs';
import { filmCommand, filmRunSettings } from './lib/film-command.mjs';
import { readStanding, runFilm } from './lib/film-run.mjs';

/** What draws a chunk's frames: `draw(chunk, settings)`. Nothing, until the film of the page is built. */
const DRAW = null;

const fail = (text) => { console.error(`film: ${text}`); process.exit(1); };
const readJson = (path, what) => {
  if (!existsSync(rootPath(path))) return fail(`${what} is not there: ${path}`);
  try { return JSON.parse(readFileSync(rootPath(path), 'utf8')); } catch (error) { return fail(`${what} (${path}) is not read: ${error.message}`); }
};

const { flags, rest } = readFlags();
if (rest.length) fail(`the film takes flags alone; ${JSON.stringify(rest.join(' '))} was given`);
if (typeof flags.tier !== 'string') fail('give the tier of the run, as in: npm run film -- --tier preview --takes <list> --plan');
if (typeof flags.takes !== 'string') fail('give the list of the takes of the shots with --takes: a JSON file, for each shot id { "take": path, "from": frame }');

try {
  const config = readConfig();
  // The settings first: a run the config refuses reads no list and no take.
  filmRunSettings({ config, tier: flags.tier, sound: flags.sound !== undefined });
  const done = await filmCommand({
    flags,
    config,
    cutList: readJson(typeof flags.cut === 'string' ? flags.cut : LIST_PATH, 'the cut list'),
    takesList: readJson(flags.takes, 'the list of takes'),
    code: readCommit(),
    sha256OfTake: (path) => (existsSync(rootPath(path)) ? sha256OfFile(rootPath(path)) : null),
    standing: readStanding,
    run: runFilm,
    draw: DRAW,
    freeGb: () => freeDiskGb(),
    when: () => mountainTime(),
  });
  for (const line of done.lines) console.log(line);
} catch (error) {
  fail(error.message);
}
