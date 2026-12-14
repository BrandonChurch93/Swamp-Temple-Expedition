// READ, by node (never the gate command): what the reports this run wrote into out/work/walk say, held against the
// rules the gate's own lines state (tools/lib/gate-core.mjs: walkLine, escapeTestLine, logListsLine), without the
// part that asks the tests green (not run here) and without the part that asks a keep under out/keep (not made here).
// Nothing is written but what this prints.
import { readdirSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const head = execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim();
const cfg = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const causes = cfg.danger.causes;
const last = (readFileSync(cfg.tools.gate.phase2.walkNotes, 'utf8').match(/\bends in `([^`]+)`/) || [])[1];
const dir = cfg.tools.gate.phase2.walkReports;
const all = readdirSync(dir).filter((f) => /\.report\.json$/.test(f)).sort().map((f) => ({ f, r: JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) }));
const out = (s) => console.log(s);
out(`head ${head}; last state named by ${cfg.tools.gate.phase2.walkNotes}: \`${last}\`; danger.causes: ${causes.length}`);
causes.forEach((c, i) => out(`  cause ${i}: ${c.unit}: ${c.what}`));
const by = {};
for (const { r } of all) { const k = `${r.format} | commit ${r.record?.code?.commit} | changed ${r.record?.code?.changed} | standIn ${JSON.stringify(r.standIn ?? null)}`; by[k] = (by[k] || 0) + 1; }
out(`reports in ${dir}: ${all.length}`); for (const k of Object.keys(by)) out(`  ${by[k]} x ${k}`);
const notHead = all.filter(({ r }) => r.record?.code?.commit !== head || r.record?.code?.changed !== false || r.standIn);
out(`reports not of the head, changed, or on a stand-in world: ${notHead.length}`);
const sb = (r, cause) => r.setBacks.filter((e) => e.cause === cause).length;
// 1. the escape lists
{
  const lists = all.filter(({ r }) => r.escapeList && typeof r.escapeList === 'object');
  const kinds = {}; const faults = [];
  for (const { f, r } of lists) {
    const { walker, room, name, verdict, why } = r.escapeList; kinds[walker] = (kinds[walker] || 0) + 1;
    if (verdict !== 'PASS') faults.push(`${name}: verdict ${verdict}: ${why}; ended in ${r.endedIn.tableState} at tick ${r.take.ticks}`);
    if (['stops', 'turns back', 'doorway'].includes(walker) && sb(r, room) === 0) faults.push(`${name}: not set back by its room's water`);
    if (['keeps moving', 'round door'].includes(walker) && r.setBacks.length > 0) faults.push(`${name}: set back ${r.setBacks.length} time(s), first at tick ${r.setBacks[0].tick}`);
  }
  const rooms = causes.map((c, i) => ({ c, i })).filter(({ c }) => c.unit === 'escape');
  for (const { c, i } of rooms) for (const w of ['stops', 'turns back', 'keeps moving']) if (!lists.some(({ r }) => r.escapeList.walker === w && r.escapeList.room === i)) faults.push(`no list of the walker who ${w} in ${c.what}`);
  const doorways = new Set(lists.filter(({ r }) => r.escapeList.walker === 'doorway').map(({ r }) => r.escapeList.room)).size;
  const total = lists.reduce((n, { r }) => n + r.setBacks.length, 0);
  const longest = lists.reduce((m, x) => (x.r.take.minutes > m.r.take.minutes ? x : m));
  const rolls = lists.find(({ r }) => r.escapeList.doorRolls);
  out(`\n1 ESCAPE: ${lists.length} lists with the block escapeList; by walker: ${JSON.stringify(kinds)}; rooms ${rooms.length}; doorways ${doorways}; set-backs in all ${total}; longest ${longest.r.escapeList.name} ${longest.r.take.minutes.toFixed(2)} min (${longest.r.take.ticks} ticks); verdict PASS ${lists.filter(({ r }) => r.escapeList.verdict === 'PASS').length}; faults ${faults.length}`);
  if (rolls) out(`  door's roll (${rolls.r.escapeList.name}): ${JSON.stringify(rolls.r.escapeList.doorRolls).slice(0, 400)}`);
  for (const { r } of lists) out(`  ${r.escapeList.verdict} ${r.escapeList.name} | ${r.escapeList.walker} | room ${r.escapeList.room ?? '-'} | ended ${r.endedIn.tableState} tick ${r.take.ticks} | set-backs ${r.setBacks.length}${r.setBacks.length ? ` (first tick ${r.setBacks[0].tick}, cause ${r.setBacks[0].cause})` : ''} | inputs ${r.escapeList.inputsSha256}`);
  faults.forEach((x) => out(`  FAULT ${x}`));
}
// 3. the set-back lists
{
  const lists = all.filter(({ r }) => r.setBackList && typeof r.setBackList === 'object');
  const seen = new Set(lists.flatMap(({ r }) => r.setBacks.map((e) => e.cause)));
  const unproved = causes.map((c, i) => i).filter((i) => !seen.has(i));
  out(`\n3 SET-BACKS: ${lists.length} lists with the block setBackList; verdict PASS ${lists.filter(({ r }) => r.setBackList.verdict === 'PASS').length}; causes with a list that takes its set-back ${causes.length - unproved.length} of ${causes.length}${unproved.length ? `; none for cause ${unproved.join(', ')}` : ''}`);
  for (const { r } of lists) out(`  ${r.setBackList.verdict} ${r.setBackList.name} | ended ${r.endedIn.tableState} tick ${r.take.ticks} | should ${JSON.stringify(r.setBackList.shouldEndIn ?? r.setBackList.endsIn ?? null)} | set-backs ${r.setBacks.length} (causes ${[...new Set(r.setBacks.map((e) => e.cause))].join(',')}; first tick ${r.setBacks[0]?.tick}) | inputs ${r.setBackList.inputsSha256}${r.setBackList.verdict !== 'PASS' ? ` | why ${r.setBackList.why}` : ''}`);
}
// 4. the log lists
{
  const lists = all.filter(({ r }) => r.logList && typeof r.logList === 'object').sort((a, b) => a.r.logList.start - b.r.logList.start);
  const logs = causes.map((c, i) => ({ c, i })).filter(({ c }) => c.unit === 'logrun').map(({ i }) => i);
  const faults = [];
  for (const { r } of lists) {
    const { run, name, verdict, why } = r.logList;
    if (verdict !== 'PASS') faults.push(`${name}: verdict ${verdict}: ${why}; tick ${r.take.ticks}`);
    if (run === 'untouched' && (r.counts.touches !== 0 || r.setBacks.length > 0)) faults.push(`${name}: untouched list with ${r.counts.touches} touch(es), ${r.setBacks.length} set-back(s)`);
    if (run === 'hit' && !logs.some((i) => sb(r, i) > 0)) faults.push(`${name}: hit list set back by no log`);
    if (run === 'hit' && r.endedIn.tableState !== 'logrun.sill') faults.push(`${name}: hit list ended in ${r.endedIn.tableState}`);
  }
  let row = { from: 0, length: 0 };
  for (let i = 0; i < lists.length;) { if (lists[i].r.logList.run !== 'untouched') { i += 1; continue; } let j = i + 1; while (j < lists.length && lists[j].r.logList.run === 'untouched' && lists[j].r.logList.start === lists[j - 1].r.logList.start + 1) j += 1; if (j - i > row.length) row = { from: lists[i].r.logList.start, length: j - i }; i = j; }
  const outside = lists.find(({ r }) => r.logList.run === 'hit' && (r.logList.start < row.from || r.logList.start >= row.from + row.length));
  const runs = [...new Set(lists.map(({ r }) => `${r.logList.starts} starts ${r.logList.apartSeconds} s apart`))];
  out(`\n4 LOGS: ${lists.length} lists with the block logList (${runs.join('; ')}); untouched ${lists.filter(({ r }) => r.logList.run === 'untouched').length}, hit ${lists.filter(({ r }) => r.logList.run === 'hit').length}; verdict PASS ${lists.filter(({ r }) => r.logList.verdict === 'PASS').length}; longest row untouched ${row.length} from start ${row.from}; a hit start outside it: ${outside ? `${outside.r.logList.name}, ended ${outside.r.endedIn.tableState} at tick ${outside.r.take.ticks}` : 'none'}; faults ${faults.length}`);
  out(`  in their order: ${lists.map(({ r }) => (r.logList.run === 'untouched' ? 'o' : 'x')).join('')}`);
  out(`  hit lists ended in: ${JSON.stringify(lists.filter(({ r }) => r.logList.run === 'hit').reduce((m, { r }) => { m[r.endedIn.tableState] = (m[r.endedIn.tableState] || 0) + 1; return m; }, {}))}; untouched ended in: ${JSON.stringify(lists.filter(({ r }) => r.logList.run === 'untouched').reduce((m, { r }) => { m[r.endedIn.tableState] = (m[r.endedIn.tableState] || 0) + 1; return m; }, {}))}`);
  faults.forEach((x) => out(`  FAULT ${x}`));
}
// 2. the whole route
{
  const route = all.filter(({ r }) => !r.standIn && r.setBacks.length === 0 && r.endedIn.tableState === last && !r.escapeList && !r.logList && !r.setBackList);
  out(`\n2 WALK: reports with no set-back that end in \`${last}\` and are no list of a test: ${route.length}`);
  for (const { f, r } of route) out(`  ${f}: list ${r.list}; preset ${r.preset}; seed ${r.seed}; ended \`${r.endedIn.tableState}\` at ${JSON.stringify(r.endedIn.feet.map((v) => +v.toFixed(3)))} after ${r.take.ticks} ticks (${r.take.minutes.toFixed(2)} min); counts ${JSON.stringify(r.counts)}; cue faults ${r.cueTimes?.faults?.length}`);
  const others = all.filter(({ r }) => r.endedIn.tableState === last && !route.some((x) => x.r === r));
  out(`  other reports that end in \`${last}\`: ${others.map(({ f }) => f).join(', ') || 'none'}`);
}
