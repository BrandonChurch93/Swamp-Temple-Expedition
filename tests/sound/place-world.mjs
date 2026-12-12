// What the tests of the placing share (pipeline/sound/lib/place.mjs): a small private tree of the test, a git repo
// of its own in a scratch folder, with tones made by sums as its takes; a ledger, records and a list of cues of the
// test; and the allow list made from that tree. No file of the private sound repo is read and there is no network.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUTCOME } from '../../pipeline/sound/lib/ledger.mjs';
import { wavBytes } from '../../pipeline/sound/lib/wav.mjs';
import { ALLOW_COLUMNS, parseAllowList } from '../../pipeline/sound/lib/place.mjs';
import { copyOf, fileDir, workDir } from './helpers.mjs';

export const RATE = 48000;
export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

// A shot: a tone that fades in and out. A loop: a tone that turns a whole count of times in its length. With
// `flip` the second channel is the first turned over, so the two together, in one channel, are silence.
export function tone({ seconds, type = 'shot', hz = [220, 330], peak = 0.5, flip = false }) {
  const list = flip ? [hz[0], hz[0]] : hz;
  const n = Math.round(seconds * RATE);
  const pcm = Buffer.alloc(n * list.length * 2);
  for (let i = 0; i < n; i += 1) {
    const edge = type === 'loop' ? 1 : Math.min(1, i / (0.01 * RATE), (n - 1 - i) / (0.01 * RATE));
    list.forEach((f, c) => {
      const turns = type === 'loop' ? Math.round(f * seconds) : f * seconds;
      const v = Math.sin(2 * Math.PI * turns * i / n + (type === 'loop' ? 1 : 0)) * peak * edge * (flip && c === 1 ? -1 : 1);
      pcm.writeInt16LE(Math.round(v * 32767), (i * list.length + c) * 2);
    });
  }
  return wavBytes(pcm, { channels: list.length, sampleRate: RATE });
}

const PASSED = '- Result of the machine checks: all passed.';
const recordText = (names) => `# A record of the test\n\n## Takes\n${names.map((name) => `\n### ${name}, a time of the test\n\n- Bytes: 1\n${PASSED}\n`).join('')}`;

export function git(cwd, ...args) {
  // One date for every commit of a test: two worlds laid out alike have the same head, whatever the second.
  const env = { ...process.env, GIT_AUTHOR_DATE: '2026-12-11T12:00:00Z', GIT_COMMITTER_DATE: '2026-12-11T12:00:00Z' };
  const run = spawnSync('git', ['-c', 'user.name=a test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8', env });
  if (run.status !== 0) throw new Error(`git ${args.join(' ')}: ${run.stderr}`);
  return String(run.stdout).trim();
}

/** Every file under a folder, git's own folder left out, with the sum of its bytes. */
export const filesOf = (dir, under = '') => readdirSync(join(dir, under), { withFileTypes: true }).filter((e) => e.name !== '.git').flatMap((e) => (e.isDirectory()
  ? filesOf(dir, join(under, e.name))
  : [`${join(under, e.name)} ${sha256(readFileSync(join(dir, under, e.name)))}`])).sort();

// Five takes as a private tree holds them: three as bought alone, one whose two channels cancel in one, and one
// that stands mended in ship at the head already.
export const FIVE = [
  { id: 'T01.1', seconds: 1 },
  { id: 'T02.1', type: 'loop', seconds: 2, hz: [110, 165] },
  { id: 'T03.1', seconds: 0.5, hz: [440, 660] },
  { id: 'T04.1', seconds: 0.5, hz: [300, 300], flip: true },
  { id: 'T05.1', seconds: 0.5, hz: [550, 700], mended: { seconds: 0.5, hz: [550, 700], peak: 0.3 } },
];

// The private tree of a list of sounds, laid out and committed once for a file's tests in a folder that stands until
// they have ended (the deputy's note n4208 of Dec 11, 2026: the tones and four starts of git for every world were
// most of the time of these tests). It is handed to no test: each world is a copy of it, in a folder of its own.
const laid = new Map();
function treeOf(sounds) {
  const key = JSON.stringify(sounds);
  const had = laid.get(key);
  if (had && existsSync(join(had.privateDir, '.git'))) return had;
  const privateDir = join(fileDir(), 'private');
  const sourceDir = join(privateDir, 'sfx', 'source');
  const shipDir = join(privateDir, 'sfx', 'ship');
  mkdirSync(sourceDir, { recursive: true });
  mkdirSync(join(shipDir, 'model-test'), { recursive: true });
  writeFileSync(join(shipDir, 'model-test', 'a-clip.txt'), 'a clip of a test, as text\n');
  const list = { cues: [] };
  const rows = [];
  const lines = [];
  for (const s of sounds) {
    const [cue] = s.id.split('.');
    let entry = list.cues.find((c) => c.id === cue);
    if (!entry) { entry = { id: cue, type: s.type ?? 'shot', seconds: s.seconds, files: 0 }; list.cues.push(entry); }
    entry.files += 1;
    rows.push({ cue_file: s.id, outcome: OUTCOME.kept });
    const bought = tone({ type: entry.type, ...s });
    writeFileSync(join(sourceDir, `${s.id}.wav`), bought);
    let shipSum = '';
    if (s.mended) { const mended = tone({ type: entry.type, ...s.mended }); writeFileSync(join(shipDir, `${s.id}.wav`), mended); shipSum = sha256(mended); }
    lines.push([rows.length, cue, s.id, sha256(bought), shipSum].join(','));
  }
  // A cue of the list that was never bought: it has no take and stays silent.
  list.cues.push({ id: 'T09', type: 'shot', seconds: 1, files: 1 });
  git(privateDir, 'init', '-q', '-b', 'main');
  git(privateDir, 'add', '-A');
  git(privateDir, 'commit', '-q', '-m', 'the private tree of the test');
  const head = git(privateDir, 'rev-parse', 'HEAD');
  const allowText = `# an allow list of the test\n# repo: a-private-repo-of-the-test\n# head: ${head}\n${ALLOW_COLUMNS.join(',')}\n${lines.join('\n')}\n`;
  const tree = { privateDir, head, allowText, list, rows };
  laid.set(key, tree);
  return tree;
}

/**
 * A world of the test: `privateDir` is a git repo with sfx/source/<take>.wav for every sound, sfx/ship/<take>.wav
 * for a mended one, and a folder of test clips in ship as the real tree has one; all committed. `allowText` is the
 * allow list of that tree at its head. The ledger's rows are the sounds in their order, each kept. The repo, the
 * list of cues and the rows are this world's own: a test that changes them changes no other world.
 */
export function placeWorld(sounds = FIVE) {
  const tree = treeOf(sounds);
  const dir = workDir();
  const privateDir = join(dir, 'private');
  cpSync(tree.privateDir, privateDir, { recursive: true });
  const sourceDir = join(privateDir, 'sfx', 'source');
  const shipDir = join(privateDir, 'sfx', 'ship');
  const { head, allowText } = tree;
  const list = copyOf(tree.list);
  const rows = copyOf(tree.rows);
  const config = copyOf();
  const names = new Map();
  for (const s of sounds) { const [cue] = s.id.split('.'); names.set(cue, [...(names.get(cue) ?? []), s.id]); }
  return {
    dir, privateDir, sourceDir, shipDir, head, allowText, allow: parseAllowList(allowText), allowSha256: sha256(Buffer.from(allowText)),
    cues: list, rows, config,
    packsDir: join(privateDir, 'packs'), indexPath: join(dir, 'public-repo', 'audio', 'packs.json'),
    recordOf: (id) => (names.has(id) ? recordText(names.get(id)) : null),
  };
}

/** The ports of the two commands on a world of the test; `say` gathers the lines. */
export function portsOf(w, over = {}) {
  const lines = [];
  return { lines, ports: { say: (l) => lines.push(l), rows: w.rows, recordOf: w.recordOf, privateDir: w.privateDir, indexPath: w.indexPath, allowText: w.allowText, code: { ok: true, why: '' }, ...over } };
}
