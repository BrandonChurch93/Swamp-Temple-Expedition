// What `npm run seq` works out before a frame is drawn: which frames of a take a run holds, and the plan of
// the preview of the blockout walk (kit/08-BUILD-ORDER.md, Phase 2, step 7): a few seconds in each area of
// the route, from the tick the walker first enters it. Plain functions on data: nothing here draws,
// reads a disk or starts a program.
import { fileArgs } from './animatic-core.mjs';
import { titled } from './judge-core.mjs';
import { createHash } from 'node:crypto';

/** What the command reads of the config. Throws and names what is missing. */
export function seqSettings(config) {
  const s = config?.tools?.seq ?? {};
  const wrong = [];
  if (typeof s.folder !== 'string' || !s.folder) wrong.push('tools.seq.folder');
  if (typeof s.tier !== 'string' || typeof config?.tiers?.[s.tier] !== 'object') wrong.push('tools.seq.tier (a tier of tiers)');
  if (typeof s.format !== 'string' || typeof config?.formats?.[s.format]?.width !== 'number') wrong.push('tools.seq.format (a key of formats)');
  if (typeof s.blockout?.secondsPerArea !== 'number' || !(s.blockout.secondsPerArea > 0)) wrong.push('tools.seq.blockout.secondsPerArea');
  if (typeof s.blockout?.file !== 'string' || typeof config?.export?.files?.[s.blockout.file] !== 'string') wrong.push('tools.seq.blockout.file (a key of export.files)');
  if (typeof s.blockout?.trialFile !== 'string' || !s.blockout.trialFile) wrong.push('tools.seq.blockout.trialFile');
  const clock = config?.clock ?? {};
  if (!Number.isInteger(clock.tickHz) || !Number.isInteger(clock.captureFps) || clock.tickHz % clock.captureFps !== 0) wrong.push('clock.tickHz and clock.captureFps');
  if (wrong.length) throw new Error(`config/showcase.json does not hold ${wrong.join(', ')}`);
  const format = config.formats[s.format];
  if (format.fps !== clock.captureFps) throw new Error(`formats.${s.format}.fps (${format.fps}) is not clock.captureFps (${clock.captureFps}): a frame of a take is one step of the capture clock`);
  return {
    folder: s.folder, tier: s.tier, format: s.format, width: format.width, height: format.height, fps: format.fps,
    ticksPerFrame: clock.tickHz / clock.captureFps, secondsPerArea: s.blockout.secondsPerArea, pattern: config.export.files[s.blockout.file], trialFile: s.blockout.trialFile,
  };
}

/** What `npm run seq -- --motion` reads of the config beside seqSettings: the name of the clip's file and of a trial's. */
export function motionSettings(config) {
  const m = config?.tools?.seq?.motion ?? {};
  const wrong = [];
  if (typeof m.file !== 'string' || typeof config?.export?.files?.[m.file] !== 'string') wrong.push('tools.seq.motion.file (a key of export.files)');
  if (typeof m.trialFile !== 'string' || !m.trialFile) wrong.push('tools.seq.motion.trialFile');
  if (wrong.length) throw new Error(`config/showcase.json does not hold ${wrong.join(', ')}`);
  return { pattern: config.export.files[m.file], trialFile: m.trialFile };
}

/**
 * The plan of a motion clip: one run, every frame of the take from its first to its last, and the areas the
 * take enters beside it. Nothing is cut and nothing is seen twice.
 */
export function motionPlan({ settings, entries, takeFrames }) {
  if (!Number.isInteger(takeFrames) || takeFrames < 1) throw new Error(`the take names no whole number of frames (${JSON.stringify(takeFrames)}): a motion clip is the take from its first frame to its last`);
  const areas = entries.map((e) => e.unit);
  return { runs: [{ unit: null, areas, ...runOf({ from: 0, count: takeFrames, takeFrames }) }], frames: takeFrames, seconds: takeFrames / settings.fps, standIn: false, notEntered: [], shared: [] };
}

/**
 * The clip of one unit under its own name (the lead's ruling of Dec 15, 2026, 9:40 AM MT): a plain run of frames that
 * is given --unit <unit> and --number NN also writes the video, named by a key of export.files, which the command
 * names (`key`). Returns null where the run asks for no such clip: no number, or a number that names one of the two
 * previews (--blockout, --motion). Else { key, unit, unitName, number, tier, frames, seconds, file }, or it throws in
 * words. A judged clip is quality.clipSeconds long, at a tier of tools.judged.clipTiers (kit/07-QUALITY-BAR.md, Judged
 * views): a run of another length or tier is no such clip and takes no such name. Under the lower floor of one run
 * (LOWER_FLOOR) the clip stays refused: that run writes its frames and its record only, by the words of its ruling.
 * `floor` is the flag of the lower floor as it was given, or undefined. Nothing here reads a disk or starts a program.
 */
export function unitClip({ config, key, number, unit, tier, frames, settings, blockout = false, motion = false, floor }) {
  if (number === undefined || blockout || motion) return null;
  const units = Object.keys(config?.units ?? {});
  const named = typeof unit === 'string' ? unit.split(/[\s,+;]+/).filter(Boolean) : [];
  if (named.length === 0) throw new Error(`--number on a run of frames names the clip of one unit: name it with --unit <unit> (${units.join(', ')}). Without --number a run writes its frames and its record only`);
  if (named.length > 1) throw new Error(`the clip of one unit, one clip at a time: --unit names ${named.length} (${named.join(', ')})`);
  if (!units.includes(named[0])) throw new Error(`"${named[0]}" is no unit of units (${units.join(', ')})`);
  if (!/^\d{2}$/.test(String(number))) throw new Error(`the number of a clip is two digits, as in --number 03; got "${number}"`);
  if (floor !== undefined) throw new Error(`--${LOWER_FLOOR.flag}: a run under the lower floor writes frames and its record only (${LOWER_FLOOR.by}). The video of the clip is not written under it: leave out --number, or run without --${LOWER_FLOOR.flag}`);
  const pattern = config?.export?.files?.[key];
  if (typeof pattern !== 'string' || !pattern) throw new Error(`config/showcase.json does not hold export.files.${key}`);
  for (const mark of ['<NN>', '<Unit>']) if (!pattern.includes(mark)) throw new Error(`the pattern "${pattern}" (export.files.${key}) has no ${mark}`);
  const unitName = config.units[named[0]]?.name;
  if (typeof unitName !== 'string' || !unitName) throw new Error(`config/showcase.json does not hold units.${named[0]}.name`);
  const tiers = config?.tools?.judged?.clipTiers ?? {};
  if (typeof tiers.working !== 'string' || !tiers.working || typeof tiers.record !== 'string' || !tiers.record) throw new Error('config/showcase.json does not hold tools.judged.clipTiers.working and tools.judged.clipTiers.record');
  if (tier !== tiers.working && tier !== tiers.record) throw new Error(`the clip of a unit is drawn at the ${tiers.working} tier or the ${tiers.record} tier (tools.judged.clipTiers); this run is asked with --tier ${tier}. Without --number a run writes its frames and its record only`);
  const seconds = config?.quality?.clipSeconds;
  if (typeof seconds !== 'number' || !(seconds > 0) || !Number.isInteger(settings?.fps) || settings.fps < 1) throw new Error('config/showcase.json does not hold quality.clipSeconds, or the frames a second of the format');
  const whole = Math.round(seconds * settings.fps);
  if (frames !== whole) throw new Error(`the clip of a unit is as long as a judged clip, no shorter and no longer: ${seconds} s (quality.clipSeconds) at ${settings.fps} frames a second is ${whole} frames, and this run holds ${frames}`);
  // A size written in the pattern is the size of the frames, or the name would say what the file is not.
  const size = pattern.match(/(\d+)x(\d+)/);
  if (size && (Number(size[1]) !== settings.width || Number(size[2]) !== settings.height)) throw new Error(`the pattern "${pattern}" (export.files.${key}) names ${size[1]}x${size[2]}, and the frames are ${settings.width}x${settings.height}`);
  return { key, unit: named[0], unitName, number: String(number), tier, frames: whole, seconds, file: pattern.replace('<NN>', String(number)).replace('<Unit>', titled(unitName)) };
}

/** The areas of the route in their order: each unit of `units` that is one area of its own, the first unit that names that area. */
export function routeAreas(config) {
  const seen = new Set(); const out = [];
  for (const [unit, body] of Object.entries(config.units ?? {})) {
    const area = String(body.area ?? '').trim();
    if (!/^[0-9]+[a-z]?$/.test(area) || seen.has(area)) continue;
    seen.add(area); out.push({ unit, area, name: body.name });
  }
  return out;
}

/** The faults of a take as the frame interface reads one (src/capture/interface.ts, Take). */
export function takeFaults(take) {
  const faults = [];
  if (!take || typeof take !== 'object' || Array.isArray(take)) return ['a take is an object: { preset, seed, inputs, frames }'];
  if (take.preset !== undefined && typeof take.preset !== 'string') faults.push('preset is a name');
  if (take.seed !== undefined && (!Number.isInteger(take.seed) || take.seed < 0)) faults.push('seed is a whole number, 0 or more');
  if (take.frames !== undefined && (!Number.isInteger(take.frames) || take.frames < 1)) faults.push('frames is a whole number, 1 or more');
  if (take.inputs !== undefined) {
    if (!Array.isArray(take.inputs)) faults.push('inputs is a list');
    else {
      let last = -1;
      take.inputs.forEach((input, i) => {
        if (!input || !Number.isInteger(input.tick) || input.tick < 0) faults.push(`input ${i} has no tick number`);
        else { if (input.tick < last) faults.push(`input ${i} is at tick ${input.tick}, before the one ahead of it`); last = input.tick; }
      });
    }
  }
  return faults;
}

/**
 * Reads the file `npm run walk` writes beside its report: { format, list, take, areas: [{ unit, tick }] }.
 * `format` is the name the walk gives that file, handed in by the caller, who reads it from the walk itself:
 * this tool holds no such name. A file of another format name is refused in words, and so is one whose take
 * the frame interface would not read or whose areas are no list of first ticks.
 * Returns { take, entries, list }: `take` whole, as loadTake of the page takes it.
 */
export function walkTakeOf(file, { format, name = 'the file' }) {
  if (typeof format !== 'string' || !format) throw new Error('the name of the format of the walk\'s take file was not handed in');
  if (!file || typeof file !== 'object' || Array.isArray(file)) throw new Error(`${name} is no take of the walk: it holds no object`);
  if (file.format !== format) {
    const has = file.format === undefined ? 'it names no format' : `its format is ${JSON.stringify(file.format)}`;
    throw new Error(`${name} is not the file this tool reads: ${has}, and the take the walk writes beside its report is "${format}". Give the file whose name ends in .take.json`);
  }
  const faults = takeFaults(file.take);
  const take = file.take;
  if (!faults.length) {
    if (!Array.isArray(take.inputs) || take.inputs.length === 0) faults.push('the take holds no inputs: the walk writes one at tick 0 always');
    else if (take.inputs[0].tick !== 0) faults.push(`the first input is at tick ${take.inputs[0].tick}: the walk writes one at tick 0 always`);
    if (!Number.isInteger(take.frames)) faults.push('the take names no count of frames');
  }
  if (!Array.isArray(file.areas) || file.areas.length === 0) faults.push('areas is a list with one entry for each area the walker stands in: { unit, tick }');
  else {
    let before = -1; const seen = new Set();
    file.areas.forEach((entry, i) => {
      if (!entry || typeof entry.unit !== 'string' || !entry.unit) { faults.push(`area ${i} names no unit`); return; }
      if (seen.has(entry.unit)) faults.push(`the area ${entry.unit} stands twice: an area has one tick of first entry`);
      seen.add(entry.unit);
      if (!Number.isInteger(entry.tick) || entry.tick < 0) { faults.push(`the first tick of ${entry.unit} is no whole tick: ${JSON.stringify(entry.tick)}`); return; }
      if (entry.tick < before) faults.push(`${entry.unit} is entered at tick ${entry.tick}, before the area ahead of it in the list (tick ${before}): the list is in order of entry`);
      before = entry.tick;
    });
  }
  if (faults.length) throw new Error(`${name} carries the format "${format}" and is not as the walk writes it: ${faults.join('; ')}`);
  return { take, entries: file.areas.map((e) => ({ unit: e.unit, tick: e.tick })), list: typeof file.list === 'string' ? file.list : null };
}

/**
 * Whether a file handed to `--take` is the file the walk and the performer write (`npm run walk`, `npm run perform`):
 * it holds its take under `take`, beside its format and its areas. A take itself holds none of the three.
 */
export function holdsWalkTake(file) {
  return Boolean(file) && typeof file === 'object' && !Array.isArray(file) && ['format', 'take', 'areas'].some((key) => file[key] !== undefined);
}

/**
 * What `--take <file>` hands to the page. The file is a take itself ({ preset, seed, inputs, frames }) or the file the
 * walk and the performer write, which holds the take under `take`. That file was handed to the page whole: every field
 * of a take may be left out, so nothing was refused, and the page played a take of no inputs and of no stated length
 * (kit/PROGRESS.md, Open items: "`npm run seq -- --take` reads no inputs from the performer's take file"). It is read
 * here as `--walk` reads it, held to the walk's own format name and refused in words where it is not as the walk writes
 * it. A take itself passes as it is, for takeFaults to read.
 *   format   the walk's name for its take file; asked for only where the file holds its take under `take`
 * Returns { take, walk }: `walk` is what walkTakeOf read ({ take, entries, list }), and null for a take itself.
 */
export function takeGiven(file, { format = null, name = 'the file' } = {}) {
  if (!holdsWalkTake(file)) return { take: file, walk: null };
  if (typeof format !== 'string' || !format) throw new Error(`${name} holds its take under \`take\`, as the walk and the performer write it, and the walk on this branch names no format for that file (src/walk/play.ts has no TAKE_FORMAT)`);
  const walk = walkTakeOf(file, { format, name });
  return { take: walk.take, walk };
}

/** The name the walk gives its take file, from the walk's own module; null where the walk on this branch names none yet. */
export function takeFormatOf(walkModule) {
  const name = walkModule?.TAKE_FORMAT;
  return typeof name === 'string' && name ? name : null;
}

/**
 * What the page answered to a take, read against what was asked of it: the faults, in words. The take of a
 * walk is played through the walk's state only where the page draws the world; a page that keeps the heavy
 * test scene handles none of its inputs, and that never passes by silence.
 *   world   info().world of the page: { drawn, state, reachedBy }
 *   query   what the address asked for, as { key: value }
 *   loaded  what loadTake answered, or null before it is called
 *   take    the take handed over
 */
export function worldFaults({ world, query, loaded = null, take = null }) {
  const faults = [];
  if (!world || typeof world !== 'object') return ['the page says nothing of which scene stands behind it (info().world): its build is older than the drawing of the world'];
  const named = new URLSearchParams(String(world.reachedBy?.world ?? ''));
  const asked = new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)]));
  for (const [key, value] of named) if (asked.get(key) !== value) faults.push(`the page reaches the world by "${named.toString()}", and the address asked for "${asked.toString()}"`);
  if (![...named].length) faults.push('the page names no address for the world (info().world.reachedBy.world)');
  if (world.state !== true) faults.push('the page has no state of the world to play a take through yet');
  if (world.drawn !== true) faults.push('the page did not put the world behind the frame interface: it kept the heavy test scene');
  if (loaded && take) {
    const count = Array.isArray(take.inputs) ? take.inputs.length : 0;
    if (loaded.inputs !== count) faults.push(`the page counted ${loaded.inputs} inputs; the take holds ${count}`);
    if (loaded.inputsHandled !== count) faults.push(`the page handled ${loaded.inputsHandled} of the take's ${count} inputs: the take was not played through the walk's state`);
    if ((loaded.frames ?? null) !== (take.frames ?? null)) faults.push(`the page holds ${loaded.frames} frames for the take; the file names ${take.frames}`);
  }
  return faults;
}

/** The frames of one run: `count` frames from `from`. Throws on a run that is no run or that leaves the take. */
export function runOf({ from = 0, count, takeFrames }) {
  if (!Number.isInteger(from) || from < 0) throw new Error(`a run starts at a whole frame, 0 or more; got ${from}`);
  if (!Number.isInteger(count) || count < 1) throw new Error(`a run holds a whole number of frames, 1 or more; got ${count}`);
  if (takeFrames !== undefined && takeFrames !== null && from + count > takeFrames) throw new Error(`the run ends at frame ${from + count - 1}; the take holds ${takeFrames} frames`);
  return { from, count };
}

/**
 * The plan of the preview of the blockout walk. `entries` is the list { unit, tick }: the tick at which the
 * walker of the take first stands in each area, as the walk reports it. Each area gets `secondsPerArea` from
 * that tick, in the order of the route, and ends sooner where the walker enters the next area sooner or where the
 * take ends (`short` names each such part: { unit, next, frames, seconds, askedSeconds }; `next` is null and
 * `takeEnds` true where it is the end of the take that ends the last part). Without `entries` (no walk yet) the runs follow one another from
 * frame 0 of the take, and the plan says that it is a stand-in. The preview wants every area of the route
 * (`whole`, as step 7 has it); a check of a take that walks a part of the route (`whole: false`) plans the
 * areas the take enters and names the rest. Returns { runs, frames, seconds, askedSeconds, standIn, notEntered, short, shared }
 * (`shared`: see sharedFrames).
 */
export function blockoutPlan({ settings, areas, entries = null, takeFrames = null, secondsPerArea = settings.secondsPerArea, whole = true }) {
  const count = Math.round(secondsPerArea * settings.fps);
  if (!(count >= 1)) throw new Error(`${secondsPerArea} s in an area is less than one frame`);
  const runs = []; const notEntered = []; const short = [];
  if (entries === null) {
    areas.forEach((area, i) => runs.push({ unit: area.unit, ...runOf({ from: i * count, count, takeFrames }) }));
  } else {
    const missing = areas.filter((a) => !entries.some((e) => e.unit === a.unit)).map((a) => a.unit);
    if (missing.length && whole) throw new Error(`the walk's report names no first tick for: ${missing.join(', ')}`);
    const strange = entries.filter((e) => !areas.some((a) => a.unit === e.unit)).map((e) => e.unit);
    if (strange.length) throw new Error(`the walk's file names an area that is no area of the route (units): ${strange.join(', ')}`);
    notEntered.push(...missing);
    let before = -1;
    const entered = [];
    for (const area of areas) {
      const entry = entries.find((e) => e.unit === area.unit);
      if (!entry) continue;
      if (!Number.isInteger(entry.tick) || entry.tick < 0) throw new Error(`the first tick of ${area.unit} is no whole tick: ${JSON.stringify(entry.tick)}`);
      if (entry.tick < before) throw new Error(`the walker enters ${area.unit} at tick ${entry.tick}, before the area ahead of it on the route (tick ${before})`);
      before = entry.tick;
      // The first frame at or after the tick: a frame lands on a whole tick (clock.tickHz over clock.captureFps).
      const from = Math.ceil(entry.tick / settings.ticksPerFrame);
      if (takeFrames !== null && from >= takeFrames) throw new Error(`the walker enters ${area.unit} at tick ${entry.tick}, frame ${from}; the take holds ${takeFrames} frames`);
      entered.push({ unit: area.unit, tick: entry.tick, from });
    }
    entered.forEach((part, i) => {
      // A part ends where the next area's part begins in the take: every frame of the preview is one tick of the
      // take, in the take's order, drawn once (the lead's ruling of Dec 3, 2026). A part that comes out shorter
      // than the seconds asked is named in `short`; nothing is padded. A part with no frame left is no run.
      // The last part ends where the take ends, shorter and named like any shorter part (ruling of 5:08 AM MT).
      const next = entered[i + 1] ?? null;
      const left = next ? next.from - part.from : takeFrames === null ? count : takeFrames - part.from;
      const frames = Math.min(count, left);
      if (frames < count) short.push({ unit: part.unit, next: next ? next.unit : null, ...(next ? {} : { takeEnds: true }), frames, seconds: frames / settings.fps, askedSeconds: count / settings.fps });
      if (frames >= 1) runs.push({ unit: part.unit, tick: part.tick, ...runOf({ from: part.from, count: frames, takeFrames }) });
    });
  }
  if (!runs.length) throw new Error('the walk\'s file enters no area of the route');
  const frames = runs.reduce((sum, run) => sum + run.count, 0);
  return { runs, frames, seconds: frames / settings.fps, askedSeconds: count / settings.fps, standIn: entries === null, notEntered, short, shared: sharedFrames(runs) };
}

/**
 * The figure the disk rule (work.freeDiskGb) is held to. Without the flag it is the machine's own, read where the run
 * starts. `--free-disk-gb <GB>` hands the check a figure in its place, so that a test never rests on the disk of the
 * machine it runs on; the rule and its number stay as they are, and a figure under the number is refused in the same
 * words. A preview never takes a figure that was handed in, and neither does a run of frames at a tier above the one
 * a test draws at (tools.seq.tier): the frames the film is made of are drawn only where the machine's own disk is read.
 */
export function diskFigure({ flag, need, preview = false, tier = null, testTier = null }) {
  if (typeof need !== 'number' || !(need > 0)) throw new Error('config/showcase.json is missing: work.freeDiskGb');
  if (flag === undefined) return { handed: false, need, free: null };
  if (preview) throw new Error('--free-disk-gb is not taken for a preview: a preview is drawn only where the free disk of the machine itself is read (work.freeDiskGb)');
  if (tier !== testTier) throw new Error(`--free-disk-gb is taken at the ${testTier} tier only (tools.seq.tier), where a test draws: frames of the ${tier} tier are drawn only where the free disk of the machine itself is read (work.freeDiskGb)`);
  const free = typeof flag === 'string' && flag.trim() !== '' ? Number(flag) : NaN;
  if (!Number.isFinite(free) || free < 0) throw new Error('--free-disk-gb takes a number of GB that is not negative: the figure the disk rule is given in the place of the machine\'s own, for a test');
  if (free < need) throw new Error(`Free disk is ${free.toFixed(1)} GB and a render needs ${need} GB (work.freeDiskGb). Nothing was drawn. The figure was handed in by --free-disk-gb.`);
  return { handed: true, need, free };
}

/**
 * THE LOWER FLOOR OF ONE RUN, a departure from the disk rule (kit/05-ARCHITECTURE.md, Commands: "Every render checks
 * free disk (`work.freeDiskGb`) and deletes frames once their chunk is encoded"). The lead, Dec 11, 2026, 8:22 PM MT,
 * word for word: "The 10 GB setting stays unedited and a film clip stays refused. For a preview tier clip of one unit
 * the flag may carry a lower figure for that run, recorded as a departure, never under 930 MB: rule 10 by count, the
 * 500 MB stop line plus the largest clip, 430 MB. One clip at a time. Under 500 MB free the run stops. Frames go
 * under the removal rules once the clip is checked and its sum recorded."
 *
 * `--disk-floor-mb <MB>` is that flag. It is no handed figure of free disk: the free disk is always the machine's
 * own, read at the start and again before every frame. The three numbers are the lead's, of that word; they stand
 * here and not in config/showcase.json, which he leaves unedited.
 *
 * The lead again, Dec 11, 2026, 8:37 PM MT, word for word: "Without the new flag nothing changes: the 10 GB figure,
 * the kit line and the old flag stay untouched. The new flag takes a floor in MB, reads the real free disk and serves
 * one preview clip of one unit: refused under 930, at film tier, for more than one unit. It counts the clip first and
 * refuses unless 500 stays free after it, reads again while running and stops under 500, or under 2,000 on the
 * memory disk if frames go there. Each refusal has a test, red once on a planted fault. Each run records floor,
 * count, free before and after, clip sum."
 *
 * THE COUNT. No tool knows the size of a frame before it is drawn. The clip is counted by the lead's own figure: the
 * largest clip, 430 MB, is a whole clip of quality.clipSeconds; a shorter run is counted in proportion to its frames,
 * rounded up. THE REAL FREE DISK is the disk the frames go to. Where that is a memory disk the stop line is 2,000 MB.
 */
export const LOWER_FLOOR = Object.freeze({ flag: 'disk-floor-mb', leastMb: 930, stopMb: 500, memoryStopMb: 2000, largestClipMb: 430, by: 'the lead, Dec 11, 2026, 8:22 PM MT', again: 'the lead, Dec 11, 2026, 8:37 PM MT' });

/** The kinds of disk that are memory, by what statfs says of them (its `type`): tmpfs and ramfs. */
const MEMORY_DISKS = Object.freeze({ tmpfs: 0x01021994, ramfs: 0x858458f6 });
/** Whether a disk of that statfs `type` is a memory disk: frames that go there take memory, and the stop line is 2,000 MB. */
export function isMemoryDisk(type) {
  return Object.values(MEMORY_DISKS).includes(Number(type));
}

/** What a run of that many frames is counted at before it is drawn, in MB: its share of the largest clip, rounded up. */
export function clipCountMb({ frames, mostFrames }) {
  return Math.ceil((frames * LOWER_FLOOR.largestClipMb) / mostFrames);
}

/**
 * What a run under `--disk-floor-mb` is held to, asked before a folder is made or a page opened. Returns null where
 * the flag is not given: the run is then held to work.freeDiskGb as it always was. Otherwise it refuses in words, in
 * this order: a handed figure beside it; a preview of the blockout walk or a motion clip (more than one unit); a tier
 * other than the tier of a working clip (a film clip stays refused); no unit, more than one, or a name that is no
 * unit; a run longer than a clip (quality.clipSeconds); a figure that is no whole number of MB or is under 930; and
 * then the machine's own free disk, read by `freeMb`, under the figure; and last the count: the clip is counted first
 * (`clipCountMb`) and refused unless the stop line stays free after it, 500 MB, or 2,000 MB where `memory` says the
 * frames go to a memory disk. Nothing here reads a disk: `freeMb` and `memory` are given, of the disk the frames go to.
 */
export function lowerFloor({ flag, handed, tier, clipTier, recordTier = null, blockout = false, motion = false, unit, units = [], frames, fps, clipSeconds, freeMb, memory = false }) {
  if (flag === undefined) return null;
  const F = `--${LOWER_FLOOR.flag}`;
  const { leastMb, stopMb, largestClipMb, memoryStopMb } = LOWER_FLOOR;
  if (handed !== undefined) throw new Error(`${F} and --free-disk-gb are not given together: under ${F} the free disk is the machine's own, read at the start, never a handed figure`);
  if (typeof clipTier !== 'string' || !clipTier) throw new Error('config/showcase.json is missing: tools.judged.clipTiers.working');
  if (typeof clipSeconds !== 'number' || !(clipSeconds > 0) || !Number.isInteger(fps) || fps < 1) throw new Error('config/showcase.json is missing: quality.clipSeconds, or the frames a second of the format');
  if (blockout || motion) throw new Error(`${F} is taken for a clip of one unit: ${blockout ? 'the preview of the blockout walk' : 'a motion clip'} runs through more than one unit and is held to work.freeDiskGb as it stands`);
  if (tier !== clipTier) throw new Error(`${F} is taken at the ${clipTier} tier only (tools.judged.clipTiers.working), for a clip of one unit: ${tier === recordTier ? `a clip of the ${tier} tier stays refused` : `a run of the ${tier} tier is held to work.freeDiskGb as it stands`}`);
  const named = typeof unit === 'string' ? unit.split(/[\s,+;]+/).filter(Boolean) : [];
  if (named.length === 0) throw new Error(`${F} is taken for a clip of one unit: name it with --unit <unit> (${units.join(', ')})`);
  if (named.length > 1) throw new Error(`${F} is taken for a clip of one unit, one clip at a time: --unit names ${named.length} (${named.join(', ')})`);
  if (!units.includes(named[0])) throw new Error(`${F} is taken for a clip of one unit: "${named[0]}" is no unit of units (${units.join(', ')})`);
  const most = Math.round(clipSeconds * fps);
  if (!Number.isInteger(frames) || frames < 1 || frames > most) throw new Error(`${F} is taken for a run no longer than a clip: ${clipSeconds} s (quality.clipSeconds) at ${fps} frames a second is ${most} frames, and this run holds ${frames}`);
  const figure = typeof flag === 'string' && /^[0-9]+$/.test(flag.trim()) ? Number(flag.trim()) : NaN;
  if (!Number.isFinite(figure)) throw new Error(`${F} takes a whole number of MB: the free disk this one run needs, in the place of work.freeDiskGb`);
  if (figure < leastMb) throw new Error(`${F} is never under ${leastMb} MB: the ${stopMb} MB stop line and the largest clip, ${largestClipMb} MB (${LOWER_FLOOR.by}). ${figure} MB was given. Nothing was drawn.`);
  if (typeof freeMb !== 'function') throw new Error(`${F}: no reader of the machine's own free disk was given`);
  const free = freeMb();
  if (typeof free !== 'number' || !Number.isFinite(free)) throw new Error(`The free disk of the machine could not be read, and this run needs ${figure} MB (${F}). Nothing was drawn.`);
  if (free < figure) throw new Error(`Free disk is ${free} MB and this run needs ${figure} MB (${F}, in the place of work.freeDiskGb for this one run). Nothing was drawn.`);
  const stop = memory ? memoryStopMb : stopMb;
  const count = clipCountMb({ frames, mostFrames: most });
  if (free - count < stop) throw new Error(`Free disk${memory ? ' of the memory disk, where the frames go,' : ''} is ${free} MB and this clip is counted at ${count} MB (${frames} of the ${most} frames of the largest clip, ${largestClipMb} MB): ${free - count} MB would stay free after it, and ${stop} MB must (${F}). Nothing was drawn.`);
  return { flag: F, figureMb: figure, freeMbAtStart: free, unit: named[0], frames, mostFrames: most, stopMb: stop, countMb: count, memory: Boolean(memory) };
}

/**
 * The stop line while a run under the lower floor draws ("Under 500 MB free the run stops"). `before(place, frame)`
 * is asked before each frame is drawn: it reads the machine's own free disk again through `freeMb`, keeps the least
 * it saw, and answers null to go on or { place, frame, freeMb, words } to stop. Once it has said stop it says stop.
 */
export function floorWatch({ floor, freeMb }) {
  const seen = { least: floor.freeMbAtStart, readings: 0, stopped: null, between: 0 };
  return {
    before(place, frame) {
      if (seen.stopped) return seen.stopped;
      const free = freeMb();
      seen.readings += 1;
      const readable = typeof free === 'number' && Number.isFinite(free);
      if (readable && free < seen.least) seen.least = free;
      if (readable && free >= floor.stopMb) return null;
      seen.stopped = {
        place, frame, freeMb: readable ? free : null,
        words: readable
          ? `free disk is ${free} MB, under the ${floor.stopMb} MB stop line${floor.memory ? ' of the memory disk' : ''}: the run stops before frame ${frame}; ${place} frames were written and are kept`
          : `the free disk could not be read: the run stops before frame ${frame}; ${place} frames were written and are kept`,
      };
      return seen.stopped;
    },
    said: () => ({ leastFreeMb: seen.least, readings: seen.readings, stopped: seen.stopped }),
    // The reading each second (FLOOR_SECOND; the deputy's note n4478 of Dec 12, 2026, 5:17 AM MT): asked by a clock
    // while the run draws, between the readings `before` takes. It reads the same free disk, keeps the least in the
    // same place and counts apart (`saidBetween`). Under the stop line, or where the disk cannot be read, it says
    // the same stop in the same words: `frame` is the frame in drawing, which is then not written, and `place` the
    // frames written. With `frame` null no frame is left to draw: it reads and keeps the least, and never stops.
    between(place, frame) {
      if (seen.stopped) return seen.stopped;
      // A clock has no one to throw to: a reading that throws is a disk that could not be read.
      let free = null;
      try { free = freeMb(); } catch { free = null; }
      seen.between += 1;
      const readable = typeof free === 'number' && Number.isFinite(free);
      if (readable && free < seen.least) seen.least = free;
      if (frame === null || (readable && free >= floor.stopMb)) return null;
      seen.stopped = {
        place, frame, freeMb: readable ? free : null,
        words: readable
          ? `free disk is ${free} MB, under the ${floor.stopMb} MB stop line${floor.memory ? ' of the memory disk' : ''}: the run stops before frame ${frame}; ${place} frames were written and are kept`
          : `the free disk could not be read: the run stops before frame ${frame}; ${place} frames were written and are kept`,
      };
      return seen.stopped;
    },
    saidBetween: () => ({ readings: seen.between }),
  };
}

/**
 * The reading each second of a run under the lower floor: how often the clock of the command asks `between` of the
 * watch, and the key its count is written under in the end line and in the departure. The key is written only
 * where such readings were taken. A reading before each frame is one in as long as a frame takes to draw (78 s
 * MEASURED on Dec 11, 2026, where a watcher outside saw 5 MB less than the run's own lowest).
 */
export const FLOOR_SECOND = Object.freeze({ everyMs: 1000, key: 'readingsEachSecond', by: 'the deputy\'s note n4478 of Dec 12, 2026, 5:17 AM MT' });

/** The count of the readings each second of a watch, under its key, or nothing where none was taken (or the watch takes none). */
export function floorSecondSaid(watch) {
  const readings = typeof watch?.saidBetween === 'function' ? watch.saidBetween().readings : 0;
  return readings > 0 ? { [FLOOR_SECOND.key]: readings } : {};
}

/** A folder that already holds something is never cleared by a run under the lower floor: the fault in words, or null. */
export function floorFolderFault({ folder, entries }) {
  if (!entries.length) return null;
  return `--${LOWER_FLOOR.flag} removes nothing: ${folder} already holds ${entries.length} ${entries.length === 1 ? 'file' : 'files'} (${entries.slice(0, 3).join(', ')}${entries.length > 3 ? ', ...' : ''}). Give another --name. Frames go under the removal rules once the clip is checked and its sum recorded.`;
}

/**
 * "One clip at a time": the fault in words where the note of a run under the lower floor names a process that is
 * still alive and is not this one, else null. `note` is what the last such run wrote ({ pid, unit, folder }), or null.
 */
export function floorBusy({ note, alive, self }) {
  if (!note || !Number.isInteger(note.pid) || note.pid === self || note.ended || !alive(note.pid)) return null;
  return `--${LOWER_FLOOR.flag}: one clip at a time. A run under the lower floor is drawing now (process ${note.pid}, unit ${note.unit}, ${note.folder}). Nothing was drawn.`;
}

/**
 * The sum of a clip of frames: `files` are the frames as they stand in the folder, [{ name, bytes, sha256 }]. They are
 * taken in order of name, and the sum is the sha256 of the lines `sha256sum` prints of them ("<sum>  <name>"), so a
 * hand can check it: `sha256sum frame-*.png | sha256sum`. No frames, no sum.
 */
export function clipSum(files) {
  const list = [...files].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const bytes = list.reduce((sum, file) => sum + file.bytes, 0);
  return {
    frames: list.length, bytes, mb: Math.ceil(bytes / 1048576),
    sha256: list.length ? createHash('sha256').update(list.map((file) => `${file.sha256}  ${file.name}\n`).join('')).digest('hex') : null,
    of: 'the frames as they stand in the folder, in order of name: the sha256 of the lines `sha256sum` prints of them. This run encodes no file.',
  };
}

/**
 * What the record of a run under the lower floor says of the departure: the flag, its figure, the free MB read. And
 * the five things each run records (the lead, 8:37 PM MT): the floor, the count, the free disk before and after, and
 * the sum of the clip. `clip` is `clipSum` of the frames in the folder and `freeMbAfter` the free disk read when the
 * record is written; `fault` is given where the run ended without its record.json.
 */
export function floorDeparture({ floor, watch, settingGb, framesDrawn, folder, clip = null, freeMbAfter = null, fault = undefined }) {
  const said = watch.said();
  return {
    floorMb: floor.figureMb, countMb: floor.countMb, freeMbBefore: floor.freeMbAtStart, freeMbAfter, clipSum: clip?.sha256 ?? null,
    clip, counted: `${floor.frames} of the ${floor.mostFrames} frames of the largest clip, ${LOWER_FLOOR.largestClipMb} MB, rounded up: counted before a frame was drawn, never measured`,
    wroteOverTheCount: clip ? clip.bytes > floor.countMb * 1048576 : null,
    disk: floor.memory ? 'a memory disk, where the frames go' : 'the disk the frames go to; no memory disk',
    ...(fault === undefined ? {} : { fault }),
    is: 'a departure from the disk rule (kit/05-ARCHITECTURE.md, Commands: every render checks free disk, work.freeDiskGb), for this one run',
    by: LOWER_FLOOR.by,
    flag: floor.flag, figureMb: floor.figureMb,
    inThePlaceOf: { setting: 'work.freeDiskGb', gb: settingGb, edited: false },
    freeMbAtStart: floor.freeMbAtStart, freeFigure: 'the machine\'s own, read at the start and again before every frame; never handed in',
    neverUnderMb: LOWER_FLOOR.leastMb, stopUnderMb: floor.stopMb, again: LOWER_FLOOR.again, leastFreeMbSeen: said.leastFreeMb, readingsWhileDrawing: said.readings, ...floorSecondSaid(watch),
    stopped: said.stopped,
    unit: floor.unit, frames: floor.frames, mostFrames: floor.mostFrames, framesDrawn,
    framesKept: `this run removed nothing: its frames are kept in ${folder} and go under the removal rules once the clip is checked and its sum recorded`,
  };
}

/**
 * THE LINES OF THE LOWER FLOOR. The lead, Dec 11, 2026, 9:17 PM MT, word for word: "First a refusal writes a line, and
 * a run writes a start line before any work and an end line after, so a kill shows; each tested red once. Once landed
 * green the first run is the measurement: free space at start, lowest and end; its figure then replaces 430 by a
 * tested commit. Until then the floor stays 930."
 *
 * One file of lines, each a JSON object and a line end, only ever added to: `file` in the folder of the runs
 * (tools.seq.folder). `line` is "refusal", "start" or "end"; a start and its end carry the same `run`.
 */
export const FLOOR_LINES = Object.freeze({ file: 'lower-floor-lines.jsonl', by: 'the lead, Dec 11, 2026, 9:17 PM MT' });

/**
 * The writer of those lines for one start of the command with `--disk-floor-mb`. Nothing here touches a disk: `append`
 * adds text to the file at once (the command hands in a write that is done before it returns), `now` gives the time,
 * `asked` is what the line of the command asked for ({ figure, unit, name, tier }) and `argv` its words.
 *  - `refusal(words)`: the command ends before a run began. One line, once; never after a start line.
 *  - `start({ floor, folder })`: before any work of the run: before its note, its folder, the page and a frame.
 *  - `end({ ... })`: when the run ends by any way it can speak of. It holds the free disk at the start, the lowest
 *    seen (of the start, every reading while drawing, and the end) and at the end. A run that is killed writes none:
 *    its start line stands with no end line, and `floorLinesRead` shows it.
 * Each answers { line, written, why }: a line that could not be written never hides what the command was saying.
 */
export function floorLines({ append, pid, argv = [], asked = {}, now }) {
  const state = { run: null, refused: false, ended: false, freeMb: null, memory: null };
  const write = (line) => {
    try { append(`${JSON.stringify(line)}\n`); return { line, written: true, why: null }; } catch (error) { return { line, written: false, why: String(error?.message ?? error) }; }
  };
  const given = (value) => (value === undefined ? null : value);
  return {
    /** The free disk the command read for the floor, kept for the line of a refusal. */
    read(freeMb, memory) { state.freeMb = given(freeMb); state.memory = given(memory); },
    started: () => state.run !== null,
    refusal(words) {
      if (state.run !== null || state.refused) return null;
      state.refused = true;
      return write({
        line: 'refusal', at: now(), pid, flag: `--${LOWER_FLOOR.flag}`, figure: given(asked.figure), unit: given(asked.unit), name: given(asked.name), tier: given(asked.tier),
        freeMb: state.freeMb, memory: state.memory, words: String(words), drawn: 'nothing', argv,
      });
    },
    start({ floor, folder }) {
      if (state.run !== null || state.refused) return null;
      const at = now();
      state.run = `${at}-${pid}`;
      state.floor = floor;
      return write({
        line: 'start', run: state.run, at, pid, flag: floor.flag, floorMb: floor.figureMb, countMb: floor.countMb, stopMb: floor.stopMb,
        freeMbAtStart: floor.freeMbAtStart, memory: floor.memory, unit: floor.unit, frames: floor.frames, folder, argv,
      });
    },
    end({ exitCode, recorded, fault = null, watch, freeMbAtEnd = null, framesWritten = null, clipBytes = null }) {
      if (state.run === null || state.ended) return null;
      state.ended = true;
      const said = watch.said();
      const seen = [state.floor.freeMbAtStart, said.leastFreeMb, freeMbAtEnd].filter((mb) => typeof mb === 'number' && Number.isFinite(mb));
      return write({
        line: 'end', run: state.run, at: now(), pid, ok: Boolean(recorded) && exitCode === 0, exitCode, record: recorded ? 'record.json' : 'departure.json',
        ...(recorded ? {} : { fault }), stopped: said.stopped,
        freeMb: { atStart: state.floor.freeMbAtStart, lowest: Math.min(...seen), atEnd: freeMbAtEnd }, readingsWhileDrawing: said.readings, ...floorSecondSaid(watch),
        framesWritten, clipBytes,
      });
    },
  };
}

/**
 * The file of lines, read: { refusals, runs: [{ start, end }], noEnd, unread }. `noEnd` are the start lines that no
 * end line answers: runs that were killed (or are drawing now: `floorKilled` tells them apart). A line that is no
 * line of the three kinds, or an end that answers no start, is `unread` and is never dropped in silence.
 */
export function floorLinesRead(text) {
  const refusals = []; const runs = []; const unread = [];
  for (const raw of String(text ?? '').split('\n')) {
    if (!raw.trim()) continue;
    let line = null;
    try { line = JSON.parse(raw); } catch { line = null; }
    const open = line && line.line === 'end' ? runs.find((run) => run.start.run === line.run && run.end === null) : null;
    if (line && line.line === 'refusal') refusals.push(line);
    else if (line && line.line === 'start' && typeof line.run === 'string') runs.push({ start: line, end: null });
    else if (open) open.end = line;
    else unread.push(raw);
  }
  return { refusals, runs, noEnd: runs.filter((run) => run.end === null).map((run) => run.start), unread };
}

/**
 * "So a kill shows": the words for each run of the file that has a start line and no end line and whose process is no
 * longer alive. `alive(pid)` is asked of each; `self` is this process and is never named.
 */
export function floorKilled({ text, alive, self }) {
  return floorLinesRead(text).noEnd.filter((start) => start.pid !== self && !alive(start.pid))
    .map((start) => `a run under the lower floor has a start line and no end line: it was killed, or its machine stopped (process ${start.pid}, unit ${start.unit}, ${start.folder}, started ${start.at}). What it wrote stands in that folder; its free disk at the end was never read.`);
}

/**
 * Where a run reaches into the run after it, so that frames of the take stand in both runs and would be seen
 * twice. Returns [{ unit, next, frames }]; empty where no frame is shared. The plan of the blockout preview ends
 * each part where the next begins, so its own answer here is always empty: the tool holds it to that.
 */
export function sharedFrames(runs) {
  const out = [];
  for (let i = 0; i + 1 < runs.length; i += 1) {
    const frames = runs[i].from + runs[i].count - runs[i + 1].from;
    if (frames > 0) out.push({ unit: runs[i].unit, next: runs[i + 1].unit, frames: Math.min(frames, runs[i].count) });
  }
  return out;
}

/** The name of a frame's file: its place in what is written, not its index in the take. */
export function frameName(place) {
  return `frame-${String(place).padStart(6, '0')}.png`;
}

/** What the encoder is started with: the rough cut's own filter, preset, quality, threads and x264 setting (`film.roughCut`) and the words of its file (`tools.animatic.file`), both read by roughCutNumbers. */
export function encodeArgs({ numbers, fps, frames, to }) {
  const w = fileArgs(numbers.file);
  return [
    '-v', 'error', '-y', '-framerate', String(fps), '-start_number', '0', '-i', frames,
    '-an', '-vf', numbers.encoder.filter, ...w.codec, '-preset', numbers.encoder.preset, '-crf', String(numbers.quality),
    '-x264-params', `aq-mode=${numbers.encoder.aqMode}`, '-threads', String(numbers.encoder.threads), ...w.pixels,
    ...w.colour, ...w.plain, ...w.start, to,
  ];
}
