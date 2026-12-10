// What the parts check (tools/lib/parts-core.mjs, the same check as npm run parts -- --check and the gate's line
// "every part registered") says of the boardwalk's water row once it reads built by code. A SCRATCH COPY: the tree is
// read from git at lead/batch18 into memory, the one row is changed in memory, nothing is written anywhere.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { gatherParts, partsSettings, registerText } from '../film-wt/tools/lib/parts-core.mjs';

const CLONE = '/home/user/workspace/Swamp-Temple-Expedition';
const AT = 'origin/lead/batch18';
const git = (args, opts = {}) => execFileSync('git', ['-C', CLONE, ...args], { maxBuffer: 1 << 28, ...opts });
const head = git(['rev-parse', AT]).toString().trim();
const blobs = new Map(git(['ls-tree', '-r', '-z', head]).toString().split('\0').filter(Boolean).map((line) => { const [meta, path] = line.split('\t'); return [path, meta.split(' ')[2]]; }));
const paths = [...blobs.keys()];
const cache = new Map();
const bytesOf = (path) => { if (!blobs.has(path)) return null; if (!cache.has(path)) cache.set(path, git(['cat-file', 'blob', blobs.get(path)])); return cache.get(path); };
const ancestor = (commit, of) => { try { git(['merge-base', '--is-ancestor', `${commit}^{commit}`, `${of}^{commit}`], { stdio: 'pipe' }); return true; } catch (e) { return e.status === 1 ? false : null; } };

const repoWith = (over = {}) => {
  const read = (path) => (path in over ? over[path] : (bytesOf(path)?.toString('utf8') ?? null));
  return {
    tracked: (path) => blobs.has(path),
    trackedUnder: (folder) => paths.filter((p) => p.startsWith(`${folder}/`)).sort(),
    behindHead: (commit) => ancestor(commit, head),
    within: (commit, of) => ancestor(commit, of),
    exists: (path) => blobs.has(path),
    isFolder: (path) => paths.some((p) => p.startsWith(`${path}/`)),
    read,
    sha256: (path) => createHash('sha256').update(path in over ? Buffer.from(over[path]) : bytesOf(path)).digest('hex'),
    folders: (path) => [...new Set(paths.filter((p) => p.startsWith(`${path}/`)).map((p) => p.slice(path.length + 1)).filter((p) => p.includes('/')).map((p) => p.split('/')[0]))].sort(),
  };
};

const config = JSON.parse(bytesOf('config/showcase.json').toString('utf8'));
const settings = partsSettings(config);
const onDisk = bytesOf(settings.register).toString('utf8');
const before = JSON.parse(onDisk);
const LIST = 'src/scenes/boardwalk/parts.json';
const ID = 'boardwalk.swamp-water-boardwalk';
const list = JSON.parse(bytesOf(LIST).toString('utf8'));
const row = list.parts.find((p) => p.id === ID);
const PLANNED = 'kit/03-METHOD.md, Water: Planned, the surface: one real water surface for each body of water (the open swamp, the crossing, the flooded room), under `src/world/`.';

const say = (name, change) => {
  const over = change ? { [LIST]: `${JSON.stringify({ ...list, parts: list.parts.map((p) => (p.id === ID ? change(p) : p)) }, null, 2)}\n` } : {};
  const got = gatherParts({ settings, repo: repoWith(over), before, head: { about: before.about ?? null, started: before.started ?? null, marks: before.marks ?? null } });
  const same = registerText(got.register) === onDisk;
  console.log(`\n${name}`);
  console.log(`  faults: ${got.faults.length}${got.faults.length ? '' : ' (none)'}`);
  for (const f of got.faults) console.log(`    ${f}`);
  console.log(`  counts: ${JSON.stringify(got.register.counts)}`);
  console.log(`  the register on disk is ${same ? 'the same as' : 'NOT'} what the lists give${same ? '' : ' (npm run parts -- --check fails until npm run parts is run; the gate: "is not as the folders\' lists now stand: run npm run parts")'}`);
  const now = Object.values(got.register.units).flatMap((u) => u.parts).find((p) => p.id === ID);
  if (now) console.log(`  the row in the register it would write: state ${now.state}, madeOf.by ${now.madeOf.by}, planned ${now.madeOf.planned ? `"${now.madeOf.planned.slice(0, 60)}..."` : 'null'}, files ${now.files.map((f) => f.path).join(', ')}, standInSha256 ${now.standInSha256 ? `kept for ${Object.keys(now.standInSha256).join(', ')}` : 'null'}`);
};

console.log(`the tree: ${AT} ${head}; the row today: state ${row.state}, madeOf.by ${row.madeOf.by}, files ${row.madeOf.files.join(', ')}`);
say('0. the row as it stands today (nothing changed)', null);
say('A. the row as look\'s patch has it (agent/look-pairs 66c4c3e25, water/flip-boardwalk.patch): built, by code, files src/world/outside.ts, src/world/afloat.ts, src/scenes/boardwalk/draw.ts, planned given', (p) => ({ ...p, state: 'built', madeOf: { by: 'code', files: ['src/world/outside.ts', 'src/world/afloat.ts', 'src/scenes/boardwalk/draw.ts'], planned: PLANNED } }));
say('B. the row as engine\'s plan has it (section 4): the same, and src/scenes/standins.ts stays among its files', (p) => ({ ...p, state: 'built', madeOf: { by: 'code', files: ['src/world/outside.ts', 'src/world/afloat.ts', 'src/scenes/boardwalk/draw.ts', 'src/scenes/standins.ts'], planned: PLANNED } }));
say('C. built by code and no line of the kit given (no `planned`)', (p) => ({ ...p, state: 'built', madeOf: { by: 'code', files: ['src/world/outside.ts', 'src/scenes/boardwalk/draw.ts'] } }));
say('D. built, and still made by "stand-in"', (p) => ({ ...p, state: 'built' }));
say('E. built by code, `planned` holds words that stand nowhere in the kit ("x")', (p) => ({ ...p, state: 'built', madeOf: { by: 'code', files: ['src/world/outside.ts', 'src/scenes/boardwalk/draw.ts'], planned: 'x' } }));
say('F. built by code, a file of it not in the repo (src/world/no-such-water.ts)', (p) => ({ ...p, state: 'built', madeOf: { by: 'code', files: ['src/world/no-such-water.ts'], planned: PLANNED } }));
say('G. the method named is another heading of the kit ("Hero things"), built by code, planned as in A', (p) => ({ ...p, method: 'Hero things', state: 'built', madeOf: { by: 'code', files: ['src/world/outside.ts'], planned: PLANNED } }));
