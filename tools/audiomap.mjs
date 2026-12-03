// npm run audiomap: maps the music file in `music.sourceDir`: beats, bars, sections. With no file, the
// marked grid of `music.grid`. Writes out/work/audiomap/map.json with its record.
// kit/05-ARCHITECTURE.md, The helper commands; kit/01-BRIEF.md, Timing; kit/03-METHOD.md, Sound and music.
import { readConfig, rootPath } from './lib/config.mjs';
import { makeRecord, sha256OfFile, writeJson } from './lib/record.mjs';
import { gridMap } from './lib/cut-core.mjs';
import { musicFiles } from './lib/cut-run.mjs';

const config = readConfig();
const outDir = rootPath('out', 'work', 'audiomap');
const files = musicFiles(config);
if (files.length > 0) {
  // A music file is mapped with the beat-sync skill (kit/01-BRIEF.md, Timing). That step is not built
  // into this command yet, and the command says so and never guesses a map.
  console.error(`audiomap: ${files.length} music file(s) in ${config.music.sourceDir}: ${files.join(', ')}.`);
  console.error('audiomap: mapping a file (beats, bars, sections) is not built yet. Nothing was written, and the cut stays on the marked grid.');
  process.exit(2);
}
const map = gridMap(config);
const file = writeJson(rootPath('out', 'work', 'audiomap', 'map.json'), map);
const whole = Number.isInteger(map.framesPerBar) && Number.isInteger(map.framesPerBeat);
writeJson(rootPath('out', 'work', 'audiomap', 'record.json'), makeRecord('audiomap', {
  musicFile: config.music.file, sourceDir: config.music.sourceDir, filesFound: 0, source: map.source,
  bpm: map.bpm, beatsPerBar: map.beatsPerBar, fps: map.fps, barSeconds: map.barSeconds, framesPerBar: map.framesPerBar, barLines: map.bars.length,
  everyBarLineOnAWholeFrame: whole, mapSha256: sha256OfFile(file),
}));
console.log(`audiomap: no music file in ${config.music.sourceDir} (music.file reads "${config.music.file}"), so the map is ${map.source}.`);
console.log(`audiomap: ${map.bpm} beats a minute, ${map.beatsPerBar} beats a bar; a bar is ${map.barSeconds} seconds, ${map.framesPerBar} frames at ${map.fps} frames a second${whole ? '' : ' (not a whole number of frames: a cut is put on the nearest frame)'}.`);
console.log(`audiomap: ${map.bars.length} bar lines, from 0 to ${map.bars[map.bars.length - 1].seconds} seconds, no sections. Written: ${outDir}/map.json`);
