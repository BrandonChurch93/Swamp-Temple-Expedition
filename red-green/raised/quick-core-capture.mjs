// From vitest's json of a run: each core and capture file with its counts. node quick-core-capture.mjs <json> <root>
import fs from 'node:fs';
const [file, root] = process.argv.slice(2);
const j = JSON.parse(fs.readFileSync(file, 'utf8'));
const rows = j.testResults.map((r) => ({ name: r.name.replace(`${root}/`, ''), status: r.status, tests: r.assertionResults })).filter((r) => /^(src\/core|src\/capture|tests\/core)\//.test(r.name)).sort((a, b) => a.name.localeCompare(b.name));
const count = (r, s) => r.tests.filter((t) => t.status === s).length;
let [p, f, o] = [0, 0, 0];
console.log('file | status | passed | failed | other (skipped, todo)');
for (const r of rows) { const [a, b] = [count(r, 'passed'), count(r, 'failed')]; const c = r.tests.length - a - b; p += a; f += b; o += c; console.log(`${r.name} | ${r.status} | ${a} | ${b} | ${c}`); }
console.log(`core and capture files: ${rows.length}; not passed as files: ${rows.filter((r) => r.status !== 'passed').length}; tests passed ${p}, failed ${f}, other ${o}`);
console.log(`the whole run: files ${j.numTotalTestSuites !== undefined ? j.testResults.length : '?'}, tests total ${j.numTotalTests}, passed ${j.numPassedTests}, failed ${j.numFailedTests}, pending ${j.numPendingTests}, todo ${j.numTodoTests}, success ${j.success}`);
