// npm run world: checks world/inventory.json and world/layout.json against the config and draws the
// plan of the route from the layout alone. kit/08-BUILD-ORDER.md, Phase 0, step 12.
// It writes the check's lines and the plan in out/work/world/ and ends non-zero when a check fails.
// A mismatch is never mended by hand: world/ changes only by addendum.
//
//   npm run world            the checks, the plan, one line a check
//   npm run world -- --json  also prints the record
import { readFileSync } from 'node:fs';
import { readConfig, readFlags, rootPath } from './lib/config.mjs';
import { makeRecord, sha256Of, writeJson, writeText } from './lib/record.mjs';
import { checkWorld, checkPlan, planSvg } from './lib/world-core.mjs';

const { flags } = readFlags();
const config = readConfig();
const read = (path) => { try { return readFileSync(rootPath(path), 'utf8'); } catch { return null; } };
const inventoryText = read(config.world.inventory.path);
const layoutText = read(config.world.layout.path);

const lines = [];
let plan = null;
let measured = null;
if (inventoryText === null || layoutText === null) {
  if (inventoryText === null) lines.push({ ok: false, check: `${config.world.inventory.path} is there`, evidence: 'the file is missing' });
  if (layoutText === null) lines.push({ ok: false, check: `${config.world.layout.path} is there`, evidence: 'the file is missing' });
} else {
  const result = checkWorld({ config, inventoryText, layoutText });
  lines.push(...result.lines);
  measured = result.measured || null;
  if (result.layout) {
    const { svg, model } = planSvg(result.layout);
    const file = writeText(rootPath('out', 'work', 'world', 'plan.svg'), svg);
    writeJson(rootPath('out', 'work', 'world', 'plan.json'), { from: config.world.layout.path, layoutSha256: sha256Of(layoutText), ...model });
    // The plan is read back from the disk and checked by code. It is never opened as a picture.
    lines.push(...checkPlan(readFileSync(file, 'utf8'), result.layout));
    plan = { file: 'out/work/world/plan.svg', sha256: sha256Of(svg), width: model.width, height: model.height };
  } else {
    lines.push({ ok: false, check: 'the plan is drawn', evidence: 'not drawn: the layout could not be read' });
  }
}

const failed = lines.filter((l) => !l.ok);
for (const l of lines) console.log(`${l.ok ? 'pass' : 'FAIL'}  ${l.check}: ${l.evidence}`);
console.log(`world: ${lines.length - failed.length} of ${lines.length} checks pass${plan ? `; the plan is ${plan.file} (${plan.width}x${plan.height}, sha256 ${plan.sha256.slice(0, 12)})` : ''}.`);
if (failed.length) {
  console.log('A mismatch is not mended by hand: world/ changes only by addendum. It goes to the manager on a FOR THE MANAGER: line.');
}
const record = makeRecord('world', { pass: failed.length === 0, lines, measured, plan });
writeJson(rootPath('out', 'work', 'world', 'world.json'), record);
writeText(rootPath('out', 'work', 'world', 'world.txt'), lines.map((l) => `${l.ok ? 'pass' : 'FAIL'}  ${l.check}: ${l.evidence}`).join('\n'));
if (flags.json) console.log(JSON.stringify(record, null, 2));
process.exit(failed.length ? 1 : 0);
