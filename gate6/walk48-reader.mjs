// SCRATCH (n3632 point 1), never in git: hands the real reports of `npm run walk -- --logs`, as they lie in the scratch
// tree's own out/work/walk/, to the gate's logListsLine. Nothing is kept and nothing is written under out/keep: the kept
// copy and the keep command's record of each report are held IN MEMORY, and git's answer to `ls-tree` (what is
// committed under out/keep) is made up from them. Every other answer is the tree's own: the files, the hashes of tools/
// and src/, git diff against the head, the config.
import { readFileSync, existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const TREE = '/home/user/workspace/Swamp-Temple-Expedition/out/work/walk48-wt';
const { ROOT, readConfig, rootPath } = await import(`${TREE}/tools/lib/config.mjs`);
const { readCodeHashes, sha256OfFile } = await import(`${TREE}/tools/lib/record.mjs`);
const { logListsLine } = await import(`${TREE}/tools/lib/gate-core.mjs`);
const config = readConfig();
const sha = (text) => createHash('sha256').update(text).digest('hex');
const out = [];
const say = (row = '') => { out.push(row); console.log(row); };

const from = config.tools.gate.phase2.walkReports;
const names = readdirSync(rootPath(from)).filter((f) => /\.report\.json$/.test(f)).sort();
const reports = names.map((name) => ({ name, text: readFileSync(rootPath(from, name), 'utf8') }));

function ctxOf(list, change = (r) => r) {
  const mem = {};
  for (const { name, text: was } of list) {
    const text = change(was, name);
    const kept = `out/keep/phase-4/${name}`;
    mem[kept] = text;
    mem[`${kept}.record.json`] = JSON.stringify({ tool: 'keep', kept, from: `${from}/${name}`, sha256: sha(text), madeWith: 'SCRATCH: held in memory, never written' });
  }
  const walk = (dir) => { const full = rootPath(dir); if (!existsSync(full)) return []; return readdirSync(full, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])); };
  return {
    config,
    read: (path) => { if (path in mem) return mem[path]; try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } },
    exists: (path) => path in mem || existsSync(rootPath(path)),
    sha256: (path) => { if (path in mem) return sha(mem[path]); try { return sha256OfFile(rootPath(path)); } catch { return null; } },
    size: (path) => { if (path in mem) return mem[path].length; try { return statSync(rootPath(path)).size; } catch { return null; } },
    codeHashes: () => { try { return readCodeHashes(); } catch { return null; } },
    bytes: () => null,
    list: (dir) => [...Object.keys(mem).filter((f) => f.startsWith(`${dir}/`)), ...walk(dir)],
    run: (cmd, args) => {
      if (cmd === 'git' && args[0] === 'ls-tree') return { code: 0, out: Object.keys(mem).join('\0') };
      const got = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
      return { code: got.status === null ? 1 : got.status, out: `${got.stdout || ''}${got.stderr || ''}` };
    },
  };
}
const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--untracked-files=no'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim().split('\n').filter(Boolean).length;
say(`tree ${ROOT}`);
say(`head ${head}; tracked files changed: ${dirty}; reports read from ${from}/: ${reports.length}`);
say('');
say('A. THE LINE, on the 60 reports as walk wrote them:');
const line = logListsLine(ctxOf(reports));
say(`status: ${line.status}`);
say(`evidence: ${line.evidence}`);
say('');

// B. Every field the line reads, counted over the reports: where it lies, and in how many it is as the line wants it.
const parsed = reports.map((r) => JSON.parse(r.text));
const hex40 = (v) => typeof v === 'string' && /^[0-9a-f]{40}$/.test(v);
const whole = (v) => Number.isInteger(v) && v >= 0;
const wants = [
  ['report.format', (r) => r.format === config.tools.gate.phase2.walkReportFormat, 'the format tools.gate.phase2.walkReportFormat names'],
  ['report.standIn', (r) => !r.standIn, 'null or empty: played on no stand-in world'],
  ['report.setBacks', (r) => Array.isArray(r.setBacks) && r.setBacks.every((e) => whole(e.cause)), 'a list of events, each with cause as the place of its cause in danger.causes'],
  ['report.counts.touches', (r) => whole(r.counts?.touches), 'a whole number'],
  ['report.record.code.commit', (r) => hex40(r.record?.code?.commit), '40 hex'],
  ['report.record.code.changed', (r) => r.record?.code?.changed === false, 'false'],
  ['report.record.code.hashes.tools.sha256', (r) => typeof r.record?.code?.hashes?.tools?.sha256 === 'string', 'a hash'],
  ['report.record.code.hashes.src.sha256', (r) => typeof r.record?.code?.hashes?.src?.sha256 === 'string', 'a hash'],
  ['logList.name', (r) => typeof r.logList?.name === 'string' && r.logList.name.length > 0, 'a name'],
  ['logList.verdict', (r) => ['PASS', 'FAIL'].includes(r.logList?.verdict), 'PASS or FAIL'],
  ['logList.why', (r) => typeof r.logList?.why === 'string', 'a text (read only where the verdict is FAIL)'],
  ['logList.inputsSha256', (r) => typeof r.logList?.inputsSha256 === 'string' && r.logList.inputsSha256.length > 0, 'a hash'],
  ['logList.run', (r) => ['untouched', 'hit'].includes(r.logList?.run), 'untouched or hit'],
  ['logList.start', (r) => whole(r.logList?.start), 'a whole number from 0'],
  ['logList.starts', (r) => Number.isInteger(r.logList?.starts) && r.logList.starts > 0, 'a whole number over 0'],
  ['logList.apartSeconds', (r) => r.logList?.apartSeconds === 0.1, '0.1'],
];
say('B. THE FIELDS THE LINE READS (as the line wants it / of the reports):');
for (const [path, ok, want] of wants) say(`  ${path}: ${parsed.filter(ok).length} of ${parsed.length} (${want})`);
say('');
say('C. WHAT WALK\'S BLOCK CARRIES THAT THE LINE DOES NOT READ, and how it stands against the report\'s own fields:');
const blockKeys = [...new Set(parsed.flatMap((r) => Object.keys(r.logList ?? {})))];
const read = ['name', 'verdict', 'why', 'inputsSha256', 'run', 'start', 'starts', 'apartSeconds'];
say(`  the block's keys: ${blockKeys.join(', ')}`);
say(`  not read by the line: ${blockKeys.filter((k) => !read.includes(k)).join(', ')}`);
say(`  logList.touches equals report.counts.touches: ${parsed.filter((r) => r.logList.touches === r.counts.touches).length} of ${parsed.length}`);
say(`  logList.setBacks (a count) equals report.setBacks.length: ${parsed.filter((r) => r.logList.setBacks === r.setBacks.length).length} of ${parsed.length}; equals report.counts.setBacks: ${parsed.filter((r) => r.logList.setBacks === r.counts.setBacks).length} of ${parsed.length}`);
say(`  logList.endedIn equals report.endedIn.tableState: ${parsed.filter((r) => r.logList.endedIn === r.endedIn?.tableState).length} of ${parsed.length}`);
const hit = parsed.filter((r) => r.logList.run === 'hit'); const un = parsed.filter((r) => r.logList.run === 'untouched');
const count = (rows, of) => Object.entries(rows.reduce((m, r) => { const k = of(r); m[k] = (m[k] ?? 0) + 1; return m; }, {})).map(([k, n]) => `${k} ${n}`).join(', ');
say(`  hit: ${hit.length}; they end in: ${count(hit, (r) => r.logList.endedIn)}; their set-backs' causes (places in danger.causes): ${count(hit, (r) => r.setBacks.map((e) => e.cause).join('+') || 'none')}`);
say(`  untouched: ${un.length}; they end in: ${count(un, (r) => r.logList.endedIn)}; starts: ${un.map((r) => r.logList.start).join(' ')}`);
say(`  logList.startSeconds equals start times apartSeconds (to 1e-9): ${parsed.filter((r) => Math.abs(r.logList.startSeconds - r.logList.start * r.logList.apartSeconds) < 1e-9).length} of ${parsed.length}`);
say('');

// D. The same reports, changed in memory only, to see that the line reads them and not its own wish.
say('D. THE SAME REPORTS CHANGED IN MEMORY (nothing written):');
const edit = (fn) => (text, name) => { const r = JSON.parse(text); fn(r, name); return JSON.stringify(r); };
const probe = (what, list, change) => { const got = logListsLine(ctxOf(list, change)); say(`  ${what}: ${got.status}: ${got.evidence.slice(0, 330)}`); };
probe('d1 without the reports of starts 1 to 6 and 31 to 36', reports.filter((r) => { const n = JSON.parse(r.text).logList.start; return !((n >= 1 && n <= 6) || (n >= 31 && n <= 36)); }));
probe('d2 only starts 1 to 6 (no hit start)', reports.filter((r) => { const n = JSON.parse(r.text).logList.start; return n >= 1 && n <= 6; }));
probe('d3 only starts 0 to 6', reports.filter((r) => JSON.parse(r.text).logList.start <= 6));
probe('d4 start 3 said hit in the block alone', reports, edit((r) => { if (r.logList.start === 3) r.logList.run = 'hit'; }));
probe('d5 start 0 said untouched in the block alone', reports, edit((r) => { if (r.logList.start === 0) r.logList.run = 'untouched'; }));
probe('d6 the block without start', reports, edit((r) => { delete r.logList.start; }));
probe('d7 record.code.changed true (as the second run wrote it, with my link in the tree)', reports, edit((r) => { r.record.code.changed = true; }));
probe('d8 the block\'s endedIn of start 0 set to logrun.past, verdict left PASS', reports, edit((r) => { if (r.logList.start === 0) r.logList.endedIn = 'logrun.past'; }));
probe('d9 the block\'s touches of start 2 set to 3, the report\'s own counts left', reports, edit((r) => { if (r.logList.start === 2) r.logList.touches = 3; }));
writeFileSync('/home/user/workspace/Swamp-Temple-Expedition/out/work/gate6/walk48-reader.txt', `${out.join('\n')}\n`);
