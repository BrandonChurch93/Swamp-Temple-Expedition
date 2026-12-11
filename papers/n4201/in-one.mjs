// Note n4201: the machine checks of each of the 57 takes in one channel, as the place line of tools' branch runs
// them (checkedInOne of pipeline/sound/lib/place.mjs at 8164ac8ca), made here with main's own code: readWav,
// foldToOne and checkSound. In memory: the takes' bytes are read, nothing is written, placed, packed or changed,
// and no call is made.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const [root, privateRoot, outFile] = process.argv.slice(2);
const imp = (p) => import(pathToFileURL(join(root, p)).href);
const cfg = JSON.parse(readFileSync(join(root, 'config/showcase.json'), 'utf8'));
const src = cfg.elevenlabs.sourceRepo;
const cues = JSON.parse(readFileSync(join(root, cfg.elevenlabs.list.file), 'utf8')).cues;
const { fileLedger } = await imp('pipeline/sound/lib/ledger.mjs');
const { checkSound } = await imp('pipeline/sound/lib/checks.mjs');
const { readWav } = await imp('pipeline/sound/lib/wav.mjs');
const P = await imp('pipeline/sound/lib/pack.mjs');
const ledger = fileLedger(join(root, 'audio/LEDGER.csv')).read();
const recordOf = (id) => (existsSync(join(root, `audio/records/${id}.md`)) ? readFileSync(join(root, `audio/records/${id}.md`), 'utf8') : null);
const { takes } = P.takesToPack({ rows: ledger, cues: { cues }, recordOf });
const out = [];
for (const take of takes) {
  const ship = join(privateRoot, src.folders.ship, `${take.id}.wav`);
  const from = existsSync(ship) ? 'ship' : 'source';
  const sound = readWav(readFileSync(from === 'ship' ? ship : join(privateRoot, src.folders.source, `${take.id}.wav`)));
  const one = P.foldToOne(sound);
  const res = checkSound({ sampleRate: sound.sampleRate, channels: [Float32Array.from(one, (x) => x / 32768)], frames: sound.frames, fullScale: 1 }, { type: take.type, seconds: take.seconds }, cfg);
  out.push({ take: take.id, cue: take.cue, row: ledger.findIndex((r) => String(r.cue_file) === take.id) + 1, from, channelsWas: sound.channels.length, passed: res.passed, failed: res.failed, results: res.results });
}
writeFileSync(outFile, JSON.stringify(out, null, 1));
const bad = out.filter((o) => !o.passed);
console.log(JSON.stringify({ takes: out.length, passInOne: out.length - bad.length, failInOne: bad.map((b) => ({ take: b.take, row: b.row, from: b.from, failed: b.failed, inOne: b.results.filter((r) => r.pass === false), allInOne: b.results })) }, null, 1));
