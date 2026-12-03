// The disk side of `npm run audiomap`: finds the music file, decodes it, runs the beat-sync skill's script
// where its environment exists and the build's own mapper where it does not, and says who made the map.
// kit/08-BUILD-ORDER.md, Phase 1; kit/03-METHOD.md, Sound and music; the lead's note 6 (Dec 3, 2026).
// Every name, path and number is a key of `tools.audiomap`, `music` or `film` in the config.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import os from 'node:os';
import { basename, join, resolve } from 'node:path';
import { rootPath } from './config.mjs';
import { sha256Of, sha256OfFile } from './record.mjs';
import { fromSkillMap, mapSamples } from './audiomap-core.mjs';
import { musicFiles } from './cut-run.mjs';

/** The samples of a sound file, one channel, at `rate` samples a second. ffmpeg decodes; nothing is kept. */
export function decodeFile(file, rate) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-map', '0:a:0', '-ac', '1', '-ar', String(rate), '-f', 'f32le', '-'], { maxBuffer: 2 ** 31 - 1, stdio: ['ignore', 'pipe', 'pipe'] });
  const out = new Float32Array(Math.floor(raw.length / 4));
  for (let i = 0; i < out.length; i += 1) out[i] = raw.readFloatLE(i * 4);
  return out;
}

/** The music file to map: the one given; else the one in `music.sourceDir`; null where there is none. */
export function musicFileOf(config, given = null, sourceDir = rootPath(config.music.sourceDir)) {
  if (given) {
    const file = resolve(given);
    if (!existsSync(file) || !statSync(file).isFile()) throw new Error(`${given}: no such file`);
    return file;
  }
  const files = musicFiles(config, sourceDir);
  if (files.length === 0) return null;
  if (files.length === 1) return join(sourceDir, files[0]);
  if (files.includes(config.music.file)) return join(sourceDir, config.music.file);
  throw new Error(`${files.length} sound files lie in ${config.music.sourceDir} (${files.join(', ')}) and music.file ("${config.music.file}") names none of them: give the one to map after the command`);
}

/** The folder of the beat-sync skill on this machine, or null. */
export function skillDirOf(config, env = process.env, home = os.homedir()) {
  const s = config.tools.audiomap.skill;
  const dirs = [env[s.dirVariable], ...s.homeDirs.map((d) => join(home, d))].filter(Boolean);
  return dirs.find((d) => existsSync(join(d, s.script)) && existsSync(join(d, s.lib))) || null;
}

/** The version of the skill's script: it carries no number, so the sha256 of its two files stands for it. */
export function skillVersionOf(config, dir) {
  const s = config.tools.audiomap.skill;
  return `sha256 ${sha256Of(Buffer.concat([readFileSync(join(dir, s.script)), readFileSync(join(dir, s.lib))])).slice(0, 16)}`;
}

/** The python of the skill's environment and whether the environment is whole. Installs nothing. */
export function skillEnvOf(config, envDir = rootPath(config.tools.audiomap.skill.envDir)) {
  const s = config.tools.audiomap.skill;
  const python = join(envDir, 'bin', s.python);
  if (!existsSync(python)) return { python, ok: false, why: `${s.envDir} is not there (make it with: npm run audiomap -- --setup)` };
  try { execFileSync(python, ['-c', `import ${s.needs.join(', ')}`], { stdio: ['ignore', 'ignore', 'pipe'] }); } catch (error) { return { python, ok: false, why: `${s.envDir} does not hold what the skill's script imports: ${String(error.stderr || error.message).trim().split('\n').pop()}` }; }
  return { python, ok: true, why: null };
}

/** What stands in the way of the skill's script on this machine, or null where nothing does. */
export function skillBlockOf(config, env = process.env) {
  const dir = skillDirOf(config, env);
  if (!dir) return { dir: null, python: null, why: `the ${config.tools.audiomap.skill.name} skill is not on this machine` };
  const got = skillEnvOf(config);
  return got.ok ? null : { dir, python: got.python, why: got.why };
}

/**
 * The one step that installs: makes the skill's environment in `tools.audiomap.skill.envDir`, which git
 * ignores, with exactly the pinned packages, and returns what it holds beside what was pinned.
 */
export function setupSkillEnv(config, say = () => {}) {
  const s = config.tools.audiomap.skill;
  const dir = rootPath(s.envDir);
  const pins = Object.entries(s.packages).map(([name, version]) => `${name}==${version}`);
  say(`makes ${s.envDir} with ${s.python} and installs ${pins.length} pinned packages: ${pins.join(' ')}`);
  execFileSync(s.python, ['-m', 'venv', dir], { stdio: 'inherit' });
  execFileSync(join(dir, 'bin', s.python), ['-m', 'pip', 'install', '--disable-pip-version-check', '--no-deps', ...pins], { stdio: 'inherit' });
  return envPackagesOf(config);
}

/**
 * The packages of the skill's environment as the config records them: each with its pinned version and its
 * licence (`tools.audiomap.skill.packages` and `.licences`). `faults` names a package with no licence beside
 * it and a licence of a package that is not pinned. Reads the config only.
 */
export function packageList(config) {
  const s = config.tools.audiomap.skill;
  const licences = s.licences && typeof s.licences === 'object' ? s.licences : {};
  const said = (name) => (typeof licences[name] === 'string' && licences[name].trim() !== '' ? licences[name] : null);
  const list = Object.entries(s.packages).map(([name, version]) => ({ name, version, licence: said(name) }));
  const faults = [
    ...list.filter((p) => p.licence === null).map((p) => `tools.audiomap.skill.licences names no licence for ${p.name}`),
    ...Object.keys(licences).filter((name) => !Object.hasOwn(s.packages, name)).map((name) => `tools.audiomap.skill.licences names ${name}, which tools.audiomap.skill.packages does not pin`),
  ];
  return { list, faults };
}

/** The packages of the skill's environment with their versions, and those that are not as pinned. */
export function envPackagesOf(config) {
  const s = config.tools.audiomap.skill;
  const text = execFileSync(join(rootPath(s.envDir), 'bin', s.python), ['-m', 'pip', 'freeze', '--disable-pip-version-check'], { encoding: 'utf8' });
  const norm = (n) => n.toLowerCase().replace(/[-_.]+/g, '-');
  const held = Object.fromEntries(text.trim().split('\n').filter((l) => l.includes('==')).map((l) => { const [n, v] = l.split('=='); return [norm(n), v]; }));
  const pinned = Object.fromEntries(Object.entries(s.packages).map(([n, v]) => [norm(n), v]));
  const notAsPinned = [...new Set([...Object.keys(held), ...Object.keys(pinned)])].filter((n) => held[n] !== pinned[n]).map((n) => `${n}: holds ${held[n] ?? 'nothing'}, pinned ${pinned[n] ?? 'nothing'}`);
  return { held, notAsPinned };
}

/** Runs the skill's script on a file and returns the map it wrote. Its other outputs stay in `outDir`. */
export function runSkill(config, file, outDir, { python, dir, bpm = null, beatsPerBar }) {
  const s = config.tools.audiomap.skill;
  mkdirSync(outDir, { recursive: true });
  const args = [join(dir, s.script), file, '--out', outDir, '--fps', String(config.film.fps), '--beats-per-bar', String(beatsPerBar)];
  if (bpm) args.push('--bpm', String(bpm));
  const printed = execFileSync(python, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 2 ** 26 });
  return { map: JSON.parse(readFileSync(join(outDir, config.tools.audiomap.mapFile), 'utf8')), printed };
}

/**
 * Makes the map the cut reads, and says who made it. `opts`: file (the music file), from (a map file made
 * elsewhere), own (true: the build's own mapper, whatever the machine has), bpm, beatsPerBar, startBar,
 * workDir (where the skill's script writes), skill (a test may hand in what skillBlockOf would find).
 */
export function makeMap(config, opts) {
  const a = config.tools.audiomap;
  const fps = config.film.fps;
  const beatsPerBar = opts.beatsPerBar || config.music.grid.beatsPerBar;
  const tolerance = config.film.cutToleranceFrames / fps;
  const startBar = opts.startBar || 1;
  const finish = (map, madeBy, track) => ({ format: a.format, source: `the map of ${track ? `"${track.name}"` : 'a track'}, made by ${madeBy.maker}`, file: track ? track.name : null, madeBy, track, ...map });
  if (opts.from) {
    const read = JSON.parse(readFileSync(opts.from, 'utf8'));
    if (read.format === a.format) return { ...read, madeBy: { ...read.madeBy, line: `${read.madeBy.line} Read from ${basename(opts.from)}.` } };
    const map = fromSkillMap(read, { fps, schema: a.skill.schema, startBar, tolerance });
    const track = read.source ? { name: read.source.file, bytes: read.source.bytes, sha256: read.source.sha256 } : null;
    const madeBy = { maker: a.makers.skill, version: null, readFrom: basename(opts.from), line: `This map was made by ${a.makers.skill} (${a.skill.name}, ${a.skill.schema}) on another run and read from ${basename(opts.from)}; the version of the script that made it is not known to this run.` };
    return finish(map, madeBy, track);
  }
  const track = { name: basename(opts.file), bytes: statSync(opts.file).size, sha256: sha256OfFile(opts.file) };
  const block = opts.own ? { why: 'the build\'s own mapper was asked for (--own)' } : (opts.skill !== undefined ? opts.skill : skillBlockOf(config));
  if (!block) {
    const dir = skillDirOf(config); const { python } = skillEnvOf(config);
    const version = skillVersionOf(config, dir);
    const ran = runSkill(config, opts.file, opts.workDir, { python, dir, bpm: opts.bpm, beatsPerBar });
    const map = fromSkillMap(ran.map, { fps, schema: a.skill.schema, startBar, tolerance });
    return finish(map, { maker: a.makers.skill, version, packages: envPackagesOf(config).held, line: `This map was made by ${a.makers.skill} (${a.skill.name}, ${a.skill.schema}; its two files: ${version}).` }, track);
  }
  const d = a.own;
  const map = mapSamples(decodeFile(opts.file, d.rate), d.rate, d, { fps, beatsPerBar, bpm: opts.bpm || null, startBar, tolerance });
  return finish(map, { maker: a.makers.own, version: null, because: block.why, line: `This map was made by ${a.makers.own}, because ${block.why}. The map kept for the film is the skill's: this one is kept only where the skill's cannot be made.` }, track);
}
