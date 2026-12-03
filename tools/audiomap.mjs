// npm run audiomap: maps the music file in `music.sourceDir`: its tempo, bars, hits and sections. With no
// file, the marked grid of `music.grid`. Writes the map the cut reads, with its record, and the cut list
// re-timed from the marked grid to the real bars, to `tools.audiomap.outDir`. It writes nothing under cut/.
//   npm run audiomap                      the file in music.sourceDir; with none, the marked grid
//   npm run audiomap -- <file>            that file
//   npm run audiomap -- --from <map.json> a map the beat-sync skill's script made on another run
//   npm run audiomap -- --setup           makes the skill's environment (the one step that installs)
//   npm run audiomap -- --packages        prints the packages of that environment, each with its version and licence
//   --own (the build's own mapper), --bpm <n>, --beats-per-bar <n>, --start-bar <n> (the bar the body starts on)
// Where the beat-sync skill and its environment are on the machine the skill's script makes the map; where
// they are not, the build's own mapper does, and the map says so (the lead's note 6, Dec 3, 2026).
// kit/08-BUILD-ORDER.md, Phase 1; kit/05-ARCHITECTURE.md, The helper commands; kit/01-BRIEF.md, Timing;
// kit/03-METHOD.md, Sound and music.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, sha256OfFile, writeJson, writeText } from './lib/record.mjs';
import { gridMap } from './lib/cut-core.mjs';
import { LIST_PATH, MAP_PATH, cutContext } from './lib/cut-run.mjs';
import { makeMap, musicFileOf, packageList, setupSkillEnv, skillBlockOf } from './lib/audiomap-run.mjs';
import { retimeList } from './lib/retime-core.mjs';

/** What one run writes and says. `opts`: file, from, own, bpm, beatsPerBar, startBar, outDir, sourceDir, skill. Returns { code, lines, map }. */
export function runAudiomap(config, opts = {}) {
  const a = config.tools.audiomap;
  const outDir = opts.outDir || rootPath(a.outDir);
  const shown = opts.outDir || a.outDir;
  const lines = [];
  const say = (text) => lines.push(text);
  const file = opts.from ? null : musicFileOf(config, opts.file || null, opts.sourceDir);
  let map;
  if (!opts.from && !file) {
    map = { ...gridMap(config), madeBy: { maker: a.makers.grid, version: null, line: `This map is ${a.makers.grid} of music.grid: no music file lies in ${config.music.sourceDir}.` } };
    say(`audiomap: no music file in ${config.music.sourceDir} (music.file reads "${config.music.file}"), so the map is ${map.source}.`);
  } else {
    map = makeMap(config, { ...opts, file, workDir: join(outDir, 'skill') });
    say(`audiomap: ${map.madeBy.line}`);
  }
  const whole = Number.isInteger(map.framesPerBar) && Number.isInteger(map.framesPerBeat);
  const mapFile = writeJson(join(outDir, a.mapFile), map);
  say(`audiomap: ${map.bpm} beats a minute${map.tempo && !map.tempo.constant ? ` in the middle bar; the tempo changes ${map.tempo.changes ? map.tempo.changes.length : 'some'} time(s)` : ''}, ${map.beatsPerBar} beats a bar; a bar is ${map.barSeconds} seconds, ${map.framesPerBar} frames at ${map.fps} frames a second${whole ? '' : ' (not a whole number of frames: a cut is put on the nearest frame)'}.`);
  say(`audiomap: ${map.bars.length} bar lines, from 0 to ${map.bars[map.bars.length - 1].seconds} seconds${map.grid ? `; the body starts on bar ${map.grid.bodyStartsOnBar} of the track, ${map.grid.bodyStartsAtTrackSeconds} seconds into the file` : ''}; ${map.sections.length ? `sections: ${map.sections.map((s) => (s.barLines ? `${s.name} ${s.barLines[0]} to ${s.barLines[1]}` : s.name)).join(', ')}` : 'no sections'}.`);
  let retimed = null;
  if (map.file) {
    const strongest = (map.events || []).find((e) => e.strongest);
    say(`audiomap: hits on ${map.hits.onBarLines} of the bar lines${map.hits.found === null ? '' : `, ${map.hits.found} hits found in all`}; the strongest event: ${strongest ? (Number.isInteger(strongest.barLine) ? `bar line ${strongest.barLine}` : `at ${strongest.at}, not on a bar line`) : 'none named'}.`);
    for (const [name, gate] of Object.entries(map.gates || {})) say(`${gate.pass === true ? 'pass ' : gate.pass === false ? 'FAIL ' : 'UNKNOWN'} ${name}${gate.pass === true || gate.pass === false ? '' : ': the map leaves it open; no machine of the build settles it'}`);
    // The cut list on the new map.
    const listFile = opts.listFile || rootPath(LIST_PATH);
    if (existsSync(listFile)) {
      const ctx = opts.ctx || cutContext(config);
      try {
        retimed = retimeList(JSON.parse(readFileSync(listFile, 'utf8')), { ...ctx, map: gridMap(config) }, map, { strongestPattern: a.strongestHit });
        for (const p of retimed.parts) say(`audiomap: ${p.id}: ${p.barsBefore} bars on the grid, ${p.bars} on the map, ${Math.round(p.seconds * 1000) / 1000} s (film.timing ${p.timingSeconds})${p.hitLine === null ? '' : `; hit on bar line ${p.hitLine}${p.hitOnAFoundHit === null ? '' : p.hitOnAFoundHit ? ', where the map found a hit' : ', where the map found NO hit'}`}`);
        for (const n of retimed.notes) say(`TO SETTLE  ${n}`);
        for (const p of retimed.problems) say(`FAIL  ${p}`);
        if (retimed.text) { writeText(join(outDir, a.retimedFile), retimed.text); say(`audiomap: the cut list on this map: ${shown}/${a.retimedFile} (${retimed.problems.length} fault(s) by the check of npm run cut; ${retimed.notes.length} thing(s) to settle).`); }
      } catch (error) { say(`FAIL  the cut list could not be re-timed: ${error.message}`); retimed = { problems: [error.message], notes: [], parts: [], text: null }; }
    }
  }
  writeJson(join(outDir, 'record.json'), makeRecord('audiomap', {
    musicFile: config.music.file, sourceDir: config.music.sourceDir, source: map.source, madeBy: map.madeBy, track: map.track || null,
    bpm: map.bpm, beatsPerBar: map.beatsPerBar, fps: map.fps, barSeconds: map.barSeconds, framesPerBar: map.framesPerBar, barLines: map.bars.length,
    everyBarLineOnAWholeFrame: whole, gates: map.gates || null, mapSha256: sha256OfFile(mapFile),
    retimed: retimed ? { file: retimed.text ? a.retimedFile : null, parts: retimed.parts, problems: retimed.problems, notes: retimed.notes } : null,
    // A map of the skill's script was made with the skill's environment: its packages stand in the record, each with its version and licence.
    environment: map.madeBy && map.madeBy.maker === a.makers.skill ? { dir: a.skill.envDir, from: 'tools.audiomap.skill.packages and tools.audiomap.skill.licences', packages: packageList(config).list } : null,
  }));
  say(`audiomap: written: ${shown}/${a.mapFile} and record.json.`);
  if (map.file) {
    say(`audiomap: to keep it: npm run keep -- --file ${shown}/${a.mapFile} --to ${MAP_PATH.split('/')[0]} --name ${MAP_PATH.split('/')[1]}; then the list: npm run keep -- --file ${shown}/${a.retimedFile} --to ${LIST_PATH.split('/')[0]} --name ${LIST_PATH.split('/')[1]} --replace; then npm run cut -- --keep.`);
  }
  const failed = Boolean(map.file) && (Object.values(map.gates || {}).some((g) => g.pass === false) || (retimed !== null && retimed.problems.length > 0));
  return { code: failed ? 1 : 0, lines, map, retimed };
}

/** The lines that show the packages of the skill's environment: one for each, with its version and licence. */
export function packageLines({ list, faults }) {
  return [
    `audiomap: the ${list.length} packages of the skill's environment (build time only; out of git and out of the site), each with its version and licence:`,
    ...list.map((p) => `audiomap:   ${p.name} ${p.version}  ${p.licence ?? 'NO LICENCE NAMED'}`),
    ...faults.map((f) => `FAIL  ${f}`),
  ];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { flags, rest } = readFlags();
  const config = readConfig();
  try {
    if (flags.setup) {
      const s = config.tools.audiomap.skill;
      const got = setupSkillEnv(config, (text) => console.log(`audiomap: ${text}`));
      const listed = packageList(config);
      for (const line of packageLines(listed)) console.log(line);
      for (const line of got.notAsPinned) console.log(`FAIL  not as pinned in tools.audiomap.skill.packages: ${line}`);
      const block = skillBlockOf(config);
      console.log(block ? `audiomap: the skill's script cannot run here yet: ${block.why}.` : `audiomap: ${s.envDir} is whole: the ${s.name} skill's script maps the next file.`);
      process.exit(got.notAsPinned.length || listed.faults.length || block ? 1 : 0);
    }
    if (flags.packages) {
      // The list as the config records it; installs and reads nothing else.
      const listed = packageList(config);
      for (const line of packageLines(listed)) console.log(line);
      process.exit(listed.faults.length ? 1 : 0);
    }
    const number = (name) => (flags[name] === undefined ? undefined : Number(flags[name]));
    for (const name of ['bpm', 'beats-per-bar', 'start-bar']) if (flags[name] !== undefined && !(number(name) > 0)) throw new Error(`--${name} takes a number over 0`);
    const got = runAudiomap(config, { file: rest[0] || null, from: typeof flags.from === 'string' ? flags.from : null, own: flags.own === true, bpm: number('bpm'), beatsPerBar: number('beats-per-bar'), startBar: number('start-bar') });
    for (const line of got.lines) console.log(line);
    process.exit(got.code);
  } catch (error) {
    console.error(`audiomap: ${error.message}`);
    console.error('audiomap: nothing was written, and the cut stays on the map it has.');
    process.exit(2);
  }
}
