// What the command `npm run film` (tools/film.mjs) does with its flags and the config, before film-run.mjs takes over:
// which settings a run has, which take each shot is drawn from, and what is refused before a frame is drawn. Nothing here
// opens a page or draws: the frames come from the `draw` that is handed in.
//
// THE LEAD'S RULINGS (Dec 9, 2026, 6:10 PM MT), each held below:
// - The settings stand in the config, in the block `tools.film`, put there by the lead's deputy. No block: no run.
// - "quality: null for the film tier; the tool refuses a film-tier chunk while it is null". A preview-size run took "the
//   rough cut's own number, read where it stands" until the lead's rulings FC-24 point 4 and FC-25 of Dec 14, 2026: it
//   reads a key of its own now, `tools.film.previewQuality`, at the tiers rough and preview and nowhere else, and stops
//   at once, in words that name the key, where the key holds no number. `film.roughCut.quality` is the animatic's and
//   seq's alone and is not read here. WHY (MEASURED, the note beside the key): at the rough cut's 29 no frame of a first
//   real chunk held the proof.
// - "sound encoder and bitrate: null; a join with sound is refused while they are null."
// - "Width and height: a preview run reads formats.preview. For the final ... formats.film ... The tool reads a size from
//   nowhere else."
// MY CALLS, named in the offer: the tier names the run (`film`: the final, size `formats.film`; `preview` and `rough`: a
// preview-size run, size `formats.preview`); each tier keeps its chunks in a folder of its own under `tools.film.folder`,
// so that a preview run and the final never write over each other's chunks; the takes of the shots are named in a list
// that is handed in (`--takes`), because nothing in the kit or the config says yet where the performer's takes of the
// shots lie.
import { chunkPlan, filmSettings, lanes, reuse, secondProof, shotsOf } from './film-core.mjs';
import { filmTierFolder } from './film-paths.mjs';

const isCount = (n) => Number.isInteger(n) && n > 0;
const isWord = (s) => typeof s === 'string' && s.trim() !== '';
const isBlock = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);

/** Where the quality of a preview-size run of the film stands in the config: the tiers rough and preview read it there and nowhere else. */
export const PREVIEW_QUALITY_AT = 'tools.film.previewQuality';
/** Where the quality of a run of the film tier stands in the config. */
export const FILM_QUALITY_AT = 'tools.film.quality';
/** The most a quality may be (the lead's ruling FC-39 of Dec 14, 2026, row 6); it is a number above 0 and at most this. */
export const QUALITY_MOST = 51;
/**
 * The words of the refusal where `value`, read at the key `at`, is no quality the encoder is handed, or null where it
 * is one: a finite number above 0 and at most 51, a fraction taken (the lead's ruling FC-39 of Dec 14, 2026, row 6).
 * The ruling stands for 8-bit pictures, which is what the film command hands the encoder today
 * (tools.animatic.file.pixelFormat, yuv420p). The film command asks it of tools.film.quality and
 * tools.film.previewQuality, the trial of its own key (tools/film-trial.mjs).
 */
export function qualityFault(at, value) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= QUALITY_MOST) return null;
  return `${at} is ${typeof value === 'number' ? String(value) : JSON.stringify(value) ?? String(value)}: a quality is a number above 0 and at most ${QUALITY_MOST}, a fraction taken, and nothing is drawn or encoded with another`;
}
/** The size a tier is drawn at: the name of its entry under `formats`. The film reads a size from nowhere else. */
export const sizeNameOf = (tier) => (tier === 'film' ? 'film' : 'preview');

/**
 * The settings of a run of the given tier, read from the config. `sound` is true where the run joins a file of sound.
 * Throws, and names the place in the config, where the run is refused.
 */
export function filmRunSettings({ config, tier, sound = false }) {
  const block = config?.tools?.film;
  if (!isBlock(block)) throw new Error('config/showcase.json holds no block tools.film: the film reads its settings there and nowhere else, and the block goes in by the hand of the lead\'s deputy');
  const tiers = Object.keys(config.tiers ?? {}).filter((name) => isBlock(config.tiers[name]));
  if (!isWord(tier) || !tiers.includes(tier)) throw new Error(`give the tier of the run with --tier: one of ${tiers.join(', ')} (${JSON.stringify(tier ?? null)} was given)`);
  const sizeName = sizeNameOf(tier);
  const size = config.formats?.[sizeName];
  if (!isBlock(size) || !isCount(size.width) || !isCount(size.height)) throw new Error(`formats.${sizeName} holds no width and height: a run of the tier ${tier} reads its size there and nowhere else`);
  const fps = config.film?.fps;
  if (size.fps !== undefined && size.fps !== fps) throw new Error(`formats.${sizeName}.fps is ${size.fps} and film.fps is ${fps}: the film has one frame rate`);
  let quality;
  if (tier === 'film') {
    quality = block.quality;
    if (typeof quality !== 'number') throw new Error('tools.film.quality is not named (it reads null): no chunk of the film tier is drawn or encoded until the lead names it, after a measure on a first real chunk');
  } else {
    quality = block.previewQuality;
    if (typeof quality !== 'number' || !Number.isFinite(quality)) throw new Error(`${PREVIEW_QUALITY_AT} holds no number: a run at the preview's size (the tiers rough and preview) reads its quality there and nowhere else, and no other number stands in for it`);
  }
  // A number that is no quality is refused in words that name its key, its value and the range (FC-39, row 6).
  const fault = qualityFault(tier === 'film' ? FILM_QUALITY_AT : PREVIEW_QUALITY_AT, quality);
  if (fault) throw new Error(fault);
  if (sound && (!isWord(block.sound?.encoder) || !isWord(block.sound?.bitrate))) throw new Error('tools.film.sound.encoder and tools.film.sound.bitrate are not named (they read null): a join with sound is refused until the lead names them');
  if (!isWord(block.folder)) throw new Error('tools.film.folder is not named');
  // The second proof (the lead's ruling of Dec 9, 2026, 6:10 PM MT): no chunk is proven by the first alone.
  if (!isBlock(block.proof?.parts) || !isCount(block.proof.parts.across) || !isCount(block.proof.parts.down) || typeof block.proof.maxPartDifference !== 'number') throw new Error('tools.film.proof.parts (across, down) and tools.film.proof.maxPartDifference are not named: no chunk is proven without the second proof, and the lead names its limit');
  return filmSettings({
    folder: filmTierFolder(block.folder, tier), fps, width: size.width, height: size.height, tier, quality,
    processes: config.work?.renderProcessesPerMachine, freeDiskGb: config.work?.freeDiskGb,
    encoder: block.encoder, file: config.tools?.animatic?.file, proof: block.proof,
    ...(sound ? { sound: { encoder: block.sound.encoder, bitrate: block.sound.bitrate } } : {}),
  });
}

/**
 * The take of each shot. `list` is the list handed in with --takes: for each shot id `{ take, from }`, the path of the
 * take's file and the frame of the take the shot starts on (0 where left out); beside them, where the list names
 * them, `sha256` (the take file's sha256, held to the file) and `view` (the view the shot is seen from; it travels to
 * the drawer, which says what it draws). `sha256OfTake(path)` gives the sha256 of
 * the file that lies there, and nothing where none lies. Throws and names every shot that has no take, every take whose
 * file is not there, and every name in the list that is no shot of the cut list.
 */
export function takesOfShots({ list, shots, sha256OfTake }) {
  if (!isBlock(list)) throw new Error('the list of takes is no list: for each shot id it gives { "take": the path of the take\'s file, "from": the frame of the take the shot starts on }');
  const ids = new Set(shots.map((shot) => shot.id));
  const strangers = Object.keys(list).filter((id) => !ids.has(id));
  if (strangers.length) throw new Error(`the list of takes names ${strangers.length} that are no shots of the cut list: ${strangers.join(', ')}`);
  const none = shots.filter((shot) => !isWord(list[shot.id]?.take));
  if (none.length) throw new Error(`${none.length} of the ${shots.length} shots have no take in the list: ${none.map((s) => s.id).join(', ')}`);
  const badFrom = shots.filter((shot) => !(list[shot.id].from === undefined || (Number.isInteger(list[shot.id].from) && list[shot.id].from >= 0)));
  if (badFrom.length) throw new Error(`the first frame of a take is a whole number, 0 or more: ${badFrom.map((s) => `${s.id} (${JSON.stringify(list[s.id].from)})`).join(', ')}`);
  const seen = new Map();
  const sumOf = (path) => { if (!seen.has(path)) seen.set(path, sha256OfTake(path) ?? null); return seen.get(path); };
  const gone = shots.filter((shot) => !/^[0-9a-f]{64}$/.test(sumOf(list[shot.id].take) ?? ''));
  if (gone.length) throw new Error(`${gone.length} of the ${shots.length} shots name a take whose file is not there: ${gone.map((s) => `${s.id} (${list[s.id].take})`).join(', ')}`);
  // Where the list names the take's sha256 it is held to the file: another file at the path is no take of the shot.
  const other = shots.filter((shot) => list[shot.id].sha256 !== undefined && list[shot.id].sha256 !== sumOf(list[shot.id].take));
  if (other.length) throw new Error(`${other.length} of the ${shots.length} shots name a take whose file is not the one the list names by its sha256: ${other.map((s) => `${s.id} (${list[s.id].take}: the list says ${list[s.id].sha256}, the file is ${sumOf(list[s.id].take)})`).join(', ')}`);
  // The view a shot is seen from, where the list names one: a word. What a drawer draws of it is the drawer's to say.
  const badView = shots.filter((shot) => list[shot.id].view !== undefined && !isWord(list[shot.id].view));
  if (badView.length) throw new Error(`the view of a shot is a word: ${badView.map((s) => `${s.id} (${JSON.stringify(list[s.id].view)})`).join(', ')}`);
  return Object.fromEntries(shots.map((shot) => [shot.id, { sha256: sumOf(list[shot.id].take), from: list[shot.id].from ?? 0, file: list[shot.id].take, ...(list[shot.id].view !== undefined ? { view: list[shot.id].view } : {}) }]));
}

/** The lines of a plan, for the screen: what stands, what would be drawn and why, in which lanes, and the film's length. */
export function planLines({ plan, settings }) {
  const frames = plan.reduce((sum, chunk) => sum + chunk.frames, 0);
  const toDraw = plan.filter((chunk) => !chunk.reused);
  return [
    `film: tier ${settings.tier}, ${settings.width} by ${settings.height}, ${settings.fps} frames a second, quality ${settings.quality}, in ${settings.folder}/`,
    `film: ${plan.length} chunks, one a shot; ${frames} frames, ${Math.round((frames / settings.fps) * 1000) / 1000} s; ${plan.length - toDraw.length} stand and are reused, ${toDraw.length} are drawn`,
    ...plan.map((chunk) => `film: ${chunk.id}, frames ${chunk.first} to ${chunk.last} (${chunk.frames}): ${chunk.reused ? 'reused' : `drawn (${chunk.why})`}`),
    ...lanes(toDraw, settings.processes).map((lane, i) => `film: lane ${i + 1} of at most ${settings.processes}: ${lane.chunks.map((c) => c.id).join(', ')} (${lane.frames} frames)`),
  ];
}

/**
 * The command. `flags` are the command's flags (tier, takes, sound, plan, cut, lanes); `config` the config as read;
 * `cutList` the cut list as read (cut/CUTLIST.json, or the file of --cut: the flag names it, its reader is the
 * entry's); `--lanes` sets how many chunks are drawn at once in this run, a whole number from 1 to the config's
 * work.renderProcessesPerMachine, which stays as it is; `undrawn`, where a drawer comes with it, are the drawer's rows
 * of words on what it does not draw, said with the plan; `takesList` the list of --takes as read; `code` the commit and whether tracked files differ
 * from it; `sha256OfTake`, `standing(chunks)` (the records and files that lie there: film-run's readStanding) and
 * `run(args)` (film-run's runFilm) are the disk's and ffmpeg's side, handed in; `draw(chunk, settings)` draws a chunk's
 * frames, and is nothing where the page's film is not built. Returns the lines for the screen and what was done.
 * Refuses, before anything is written: a run with no tier, no block, no quality, no size, a join with sound that has no
 * encoder, a shot without a take, code that no commit holds, and a run with nothing to draw the frames.
 */
export async function filmCommand({ flags, config, cutList, takesList, code, sha256OfTake, standing, run, draw, undrawn, freeGb, when }) {
  const known = ['tier', 'takes', 'sound', 'plan', 'cut', 'lanes'];
  const strange = Object.keys(flags ?? {}).filter((name) => !known.includes(name));
  if (strange.length) throw new Error(`the film knows no flag --${strange.join(', --')}: its flags are --${known.join(', --')}`);
  if (flags.plan !== undefined && flags.plan !== true) throw new Error(`--plan takes no value; ${JSON.stringify(flags.plan)} was given`);
  if (flags.sound !== undefined && !isWord(flags.sound)) throw new Error('--sound takes the path of the file of the mixed sound');
  if (flags.cut !== undefined && !isWord(flags.cut)) throw new Error('--cut takes the path of a cut list');
  const read = filmRunSettings({ config, tier: flags.tier, sound: flags.sound !== undefined });
  // The lanes of this run: the config's count where no flag names one; a flag names fewer or as many, never more.
  let settings = read;
  if (flags.lanes !== undefined) {
    const lanesAsked = typeof flags.lanes === 'number' ? flags.lanes : (typeof flags.lanes === 'string' && /^\d+$/.test(flags.lanes) ? Number(flags.lanes) : NaN);
    if (!isCount(lanesAsked)) throw new Error(`--lanes takes a whole number, 1 or more; ${JSON.stringify(flags.lanes)} was given`);
    if (lanesAsked > read.processes) throw new Error(`--lanes is at most work.renderProcessesPerMachine (${read.processes}); ${lanesAsked} was given`);
    settings = { ...read, processes: lanesAsked };
  }
  if (!/^[0-9a-f]{40}$/.test(code?.commit ?? '')) throw new Error('git names no commit here: a chunk is keyed by the commit of the code that draws it');
  if (code.changed !== false) throw new Error('tracked files differ from the commit: a chunk is keyed by the commit of the code that draws it, so the film is drawn from a clean working copy alone');
  const shots = shotsOf(cutList);
  const takes = takesOfShots({ list: takesList, shots, sha256OfTake });
  const chunks = chunkPlan({ shots, takes, settings, commit: code.commit });
  const plan = reuse({ chunks, ...standing(chunks), second: secondProof(settings), every: settings.proof.everyFrames });
  const lines = [
    ...planLines({ plan, settings }),
    ...(flags.cut !== undefined ? [`film: the cut list is ${flags.cut}, given with --cut`] : []),
    ...(flags.lanes !== undefined ? [`film: the lanes of this run are ${settings.processes}, given with --lanes (work.renderProcessesPerMachine is ${read.processes})`] : []),
    ...(Array.isArray(undrawn) ? undrawn.map((row) => `film: ${row}`) : []),
  ];
  if (flags.plan === true) return { lines: [...lines, 'film: --plan: nothing is drawn, encoded, joined or written'], plan, settings, drawn: [], reused: [], film: null };
  if (typeof draw !== 'function') throw new Error('nothing draws the frames of a chunk yet: the film of the page is not built (src/film/). With --plan the film says what it would draw and writes nothing');
  const done = await run({ settings, cutList, takes, commit: code.commit, draw: (chunk) => draw(chunk, settings), freeGb, when, ...(flags.sound !== undefined ? { sound: flags.sound } : {}) });
  return {
    lines: [...lines, `film: ${done.drawn.length} chunks drawn, ${done.reused.length} reused; the film: ${done.film.file}, ${done.film.bytes} bytes, ${done.film.frames} frames, ${done.film.seconds} s, sha256 ${done.film.sha256}`],
    plan, settings, drawn: done.drawn, reused: done.reused, film: done.film,
  };
}
