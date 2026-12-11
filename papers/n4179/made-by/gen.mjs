// Note n4179: the check of the private sound repo, the allow list's data and the twelve rows left out.
// It reads text of a checkout of main and the files of the private clone as they stand (git's own reads, and a
// sha256 of each file's bytes). It changes nothing in either, fetches nothing, makes no call to the sound service
// and writes only into its own folder under out/work. No figure of the account is read into a paper.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const [root, privateRoot, outDir, madeAt, remoteSeen] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const git = (dir, ...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
const imp = (p) => import(pathToFileURL(join(root, p)).href);
const cfg = JSON.parse(readFileSync(join(root, 'config/showcase.json'), 'utf8'));
const el = cfg.elevenlabs; const src = el.sourceRepo;
const mainCommit = git(root, 'rev-parse', 'HEAD');
const cues = JSON.parse(readFileSync(join(root, el.list.file), 'utf8')).cues;
const { fileLedger } = await imp('pipeline/sound/lib/ledger.mjs');
const P = await imp('pipeline/sound/lib/pack.mjs');
const ledgerPath = 'audio/LEDGER.csv';
const ledger = fileLedger(join(root, ledgerPath)).read();
const ledgerSha = createHash('sha256').update(readFileSync(join(root, ledgerPath))).digest('hex');
const recordPath = (id) => `audio/records/${id}.md`;
const recordOf = (id) => (existsSync(join(root, recordPath(id))) ? readFileSync(join(root, recordPath(id)), 'utf8') : null);
const { takes, leftOut } = P.takesToPack({ rows: ledger, cues: { cues }, recordOf });

// ---- the private clone, as it stands ---------------------------------------------------------------------------
const statusLines = git(privateRoot, 'status', '--porcelain', '--untracked-files=all').split('\n').filter(Boolean);
const head = git(privateRoot, 'rev-parse', 'HEAD');
const branch = git(privateRoot, 'branch', '--show-current');
const tracking = git(privateRoot, 'rev-parse', `refs/remotes/origin/${branch}`);
const tree = git(privateRoot, 'ls-tree', '-r', '-l', 'HEAD').split('\n').map((l) => { const m = /^(\d+) blob ([0-9a-f]+)\s+(\d+)\t(.+)$/.exec(l); return { blob: m[2], bytes: Number(m[3]), path: m[4] }; });
const inTree = new Map(tree.map((t) => [t.path, t]));
const sha256 = (rel) => createHash('sha256').update(readFileSync(join(privateRoot, rel))).digest('hex');
const blobOf = (rel) => git(privateRoot, 'hash-object', '--', rel);
const fileAt = (rel) => {
  const t = inTree.get(rel); if (!t) return null;
  const bytes = statSync(join(privateRoot, rel)).size; const blob = blobOf(rel);
  return { path: rel, sha256: sha256(rel), bytes, blob, asAtHead: blob === t.blob && bytes === t.bytes };
};
const wavs = tree.filter((t) => t.path.endsWith('.wav'));
const under = (dir) => wavs.filter((t) => t.path.startsWith(`${dir}/`));
const sourceWavs = under(src.folders.source); const shipWavs = under(src.folders.ship);
const folderCount = (list) => { const m = new Map(); for (const t of list) { const d = t.path.slice(0, t.path.lastIndexOf('/')); m.set(d, (m.get(d) ?? 0) + 1); } return [...m].map(([d, n]) => `${n} in \`${d}/\``).join(', '); };
const takePath = (name) => `${src.folders.source}/${name}.wav`;
const shipPath = (name) => `${src.folders.ship}/${name}.wav`;
const rowsWithFile = ledger.filter((r) => inTree.has(takePath(String(r.cue_file))));
const sourceNamed = new Set(ledger.map((r) => takePath(String(r.cue_file))));
const sourceUnnamed = sourceWavs.filter((t) => !sourceNamed.has(t.path));

// ---- the prompts as sent ---------------------------------------------------------------------------------------
const recordFiles = [...new Set(ledger.map((r) => String(r.cue_file).split('/').pop().split('.')[0]))];
const sections = recordFiles.flatMap((id) => (recordOf(id) ?? '').split(/\n(?=### )/).filter((s) => s.startsWith('### ')).map((s) => ({ record: recordPath(id), head: s.split('\n')[0], sent: s.split('\n').filter((l) => l.startsWith('- The text as sent: ')) })));
const sentLines = sections.reduce((t, s) => t + s.sent.length, 0);
const sentOfRow = ledger.map((r) => { const name = String(r.cue_file); const hit = sections.filter((s) => s.head.startsWith(`### ${name}, `) && s.sent.length > 0); return { name, sections: hit.length, lines: hit.reduce((t, s) => t + s.sent.length, 0) }; });
const rowsWithOneSent = sentOfRow.filter((s) => s.lines === 1).length;
const manifestRel = `${src.folders.source}/TEST-LIST-MANIFEST.csv`;
const manifest = (() => {
  if (!inTree.has(manifestRel)) return null;
  const text = readFileSync(join(privateRoot, manifestRel), 'utf8');
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i += 1) { const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i += 1; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c; }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const [headRow, ...body] = rows; const at = (k) => headRow.indexOf(k);
  return body.filter((r) => r.length > 1).map((r) => ({ take: r[at('take_file')], prompt: r[at('prompt_as_sent')] }));
})();
const manifestWithPrompt = manifest ? manifest.filter((m) => m.prompt && m.prompt.length > 0).length : null;
const manifestAgrees = manifest ? manifest.filter((m) => { const name = m.take.slice(src.folders.source.length + 1).replace(/\.wav$/, ''); const s = sections.find((x) => x.head.startsWith(`### ${name}, `) && x.sent.length > 0); return s && s.sent[0] === `- The text as sent: "${m.prompt}"`; }).length : null;

const head1 = (title) => [`# ${title}`, '', `Made ${madeAt} by \`gen.mjs\` (note n4179), by code. Nothing was fetched into the private clone and nothing in it was changed; no call to the sound service was made; nothing was placed, packed or built. Nothing here is marked approved, passed or complete. Nobody in the build can hear: nothing here says how a piece sounds.`, ''];

// ---- private-check.md ------------------------------------------------------------------------------------------
{
  const out = head1('The private sound repo, checked');
  const all = wavs.map((t) => ({ t, now: blobOf(t.path) }));
  out.push('## The clone', '',
    `- Where: \`${src.path}/\` in the sound builder's checkout; its remote is \`${src.url ?? git(privateRoot, 'remote', 'get-url', 'origin').replace(/\/\/[^@/]*@/, '//')}\`; branch \`${branch}\`.`,
    `- Status lines (\`git status --porcelain --untracked-files=all\`): ${statusLines.length}. Clean: ${statusLines.length === 0 ? 'yes' : 'NO'}.`,
    `- Its head (\`git rev-parse HEAD\`): \`${head}\`.`,
    `- The remote's head (\`git ls-remote origin refs/heads/${branch}\`, read ${madeAt}; a read of the name, nothing fetched): \`${remoteSeen}\`. Equal to the clone's head: ${remoteSeen === head ? 'yes' : 'NO'}.`,
    `- The clone's own note of the remote (\`refs/remotes/origin/${branch}\`, as last fetched or pushed on Dec 3): \`${tracking}\`. Equal: ${tracking === head ? 'yes' : 'NO'}.`,
    `- Every sound file as it lies against the head: ${all.filter((a) => a.now === a.t.blob).length} of the ${wavs.length} \`.wav\` files give, by \`git hash-object\` on the file, the blob the head names.`,
    '', '## The takes: counted in the tree of that head', '',
    `- \`.wav\` files under \`${src.folders.source}/\`: ${sourceWavs.length} (${folderCount(sourceWavs)}). These are the takes as bought.`,
    `- Rows of the ledger (\`${ledgerPath}\` on main \`${mainCommit}\`, sha256 \`${ledgerSha}\`): ${ledger.length}. Rows whose take stands at \`${src.folders.source}/<the row's name>.wav\`: ${rowsWithFile.length}. Files under \`${src.folders.source}/\` that no row names: ${sourceUnnamed.length}.`,
    `- TAKES COUNTED: ${sourceWavs.length}. The lead expects 69: ${sourceWavs.length === 69 && rowsWithFile.length === 69 ? 'it is 69, one for each row of the ledger' : 'IT DIFFERS'}.`,
    `- Beside them, not takes: ${shipWavs.length} \`.wav\` files under \`${src.folders.ship}/\` (${folderCount(shipWavs)}), each a copy mended with free local tools on Dec 3 of a take that stands untouched in \`${src.folders.source}/\`.`,
    `- Other files at that head: ${tree.filter((t) => !t.path.endsWith('.wav')).map((t) => `\`${t.path}\``).join(', ')}.`,
    '', '## The prompts as sent: counted in two places', '',
    `- In the public repo, the records \`audio/records/<cue>.md\` on main \`${mainCommit}\`: lines that begin \`- The text as sent: \` in the ${recordFiles.length} records the ledger's rows name: ${sentLines}, in ${sections.filter((s) => s.sent.length > 0).length} sections. Rows of the ledger whose own section (\`### <the row's name>, \`) holds exactly one such line: ${rowsWithOneSent} of ${ledger.length}.`,
    `- PROMPTS AS SENT COUNTED: ${sentLines}. The lead expects 69: ${sentLines === 69 && rowsWithOneSent === 69 ? 'it is 69, one for each row of the ledger' : 'IT DIFFERS'}.`,
    manifest ? `- In the private repo, \`${manifestRel}\` at that head: ${manifest.length} rows, ${manifestWithPrompt} with a filled \`prompt_as_sent\`; these are the takes of the test list alone (the ${ledger.length - manifest.length} clips of the tests before it are not in it). ${manifestAgrees} of the ${manifest.length} are, letter for letter, the text of the record's line for the same take.` : '- The private repo holds no manifest.',
    '- No folder of requests holds a prompt: `out/work/sound/calls` holds 0 files (the check\'s line).',
    '', '## What was not done', '',
    '- No fetch, pull, push, commit, checkout or clean in the private clone. No file of it was opened by a tool that plays or shows sound; the bytes were read for sums only.', '');
  writeFileSync(join(outDir, 'private-check.md'), out.join('\n'));
}

// ---- allow-list.csv --------------------------------------------------------------------------------------------
const list = takes.map((t) => {
  const at = ledger.findIndex((r) => String(r.cue_file) === t.id);
  const take = fileAt(takePath(t.id)); const ship = fileAt(shipPath(t.id));
  return { row: at + 1, cue: t.cue, take: t.id, kind: t.type, source: take, ship };
});
{
  const q = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const lines = [`# The private sound repo ${git(privateRoot, 'remote', 'get-url', 'origin').replace(/\/\/[^@/]*@/, '//')} at head ${head} (branch ${branch}); the clean tree read ${madeAt}; ledger rows count from 1 under the head line of ${ledgerPath} on main ${mainCommit}. Every row is a PLACEHOLDER; nothing is approved.`,
    ['ledger_row', 'cue', 'take', 'kind', 'path', 'sha256', 'bytes', 'git_blob', 'as_at_head', 'in_ship', 'ship_path', 'ship_sha256', 'ship_bytes', 'ship_git_blob', 'ship_as_at_head'].join(',')];
  for (const l of list) lines.push([l.row, l.cue, l.take, l.kind, l.source?.path ?? '', l.source?.sha256 ?? '', l.source?.bytes ?? '', l.source?.blob ?? '', l.source ? (l.source.asAtHead ? 'yes' : 'no') : '', l.ship ? 'yes' : 'no', l.ship?.path ?? '', l.ship?.sha256 ?? '', l.ship?.bytes ?? '', l.ship?.blob ?? '', l.ship ? (l.ship.asAtHead ? 'yes' : 'no') : ''].map(q).join(','));
  writeFileSync(join(outDir, 'allow-list.csv'), `${lines.join('\n')}\n`);
}

// ---- the-twelve.md ---------------------------------------------------------------------------------------------
{
  const out = head1('The twelve rows of the ledger left out');
  out.push(`The ledger (\`${ledgerPath}\` on main \`${mainCommit}\`) holds ${ledger.length} rows; the packer's own rule (\`pipeline/sound/lib/pack.mjs\`, \`takesToPack\`) takes ${takes.length} and leaves ${leftOut.length} out. Rows count from 1 under the head line. The reason is the packer's own words. The private repo's head: \`${head}\`.`, '',
    '| Ledger row | The row\'s name | Cue | The ledger\'s time | Its file in the private repo | Reason (the packer\'s words) |', '|---|---|---|---|---|---|');
  for (const o of leftOut) { const at = ledger.findIndex((r) => String(r.cue_file) === o.name); const r = ledger[at]; out.push(`| ${at + 1} | \`${o.name}\` | ${o.name.split('/').pop().split('.')[0]} | ${r.time_mt} | \`${takePath(o.name)}\`${inTree.has(takePath(o.name)) ? '' : ' (NOT at that head)'} | ${String(o.why).replace(/\|/g, '/')} |`); }
  const tests = leftOut.filter((o) => o.name.includes('/')); const failed = leftOut.filter((o) => !o.name.includes('/'));
  out.push('', `- ${tests.length} are clips of the tests made before the test list (rows ${tests.map((o) => ledger.findIndex((r) => String(r.cue_file) === o.name) + 1).join(', ')}).`,
    `- ${failed.length} are takes of the test list whose record holds a FAILED line (rows ${failed.map((o) => ledger.findIndex((r) => String(r.cue_file) === o.name) + 1).join(', ')}: ${failed.map((o) => o.name).join(', ')}).`,
    `- ${takes.length} + ${leftOut.length} = ${takes.length + leftOut.length}, the ledger's ${ledger.length} rows.`, '');
  writeFileSync(join(outDir, 'the-twelve.md'), out.join('\n'));
}
console.log(JSON.stringify({ statusLines: statusLines.length, head, remoteSeen, equal: remoteSeen === head, tracking: tracking === head, sourceWavs: sourceWavs.length, rowsWithFile: rowsWithFile.length, unnamed: sourceUnnamed.length, shipWavs: shipWavs.length, sentLines, rowsWithOneSent, manifest: manifest?.length, manifestWithPrompt, manifestAgrees, list: list.length, sourceAsAtHead: list.filter((l) => l.source?.asAtHead).length, inShip: list.filter((l) => l.ship).length, shipAsAtHead: list.filter((l) => l.ship?.asAtHead).length, leftOut: leftOut.length, ledgerSha }));
