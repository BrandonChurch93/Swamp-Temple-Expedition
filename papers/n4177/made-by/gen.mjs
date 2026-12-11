// Note n4177, the four papers. Reads text of a checkout of main, by code, and the names and sizes (stat only) of
// the files of the private clone. It opens no sound file, makes no call, builds nothing and writes only into its
// own folder under out/work. Every number, id, name and path comes from config/showcase.json or from a file it names.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { loader } from './load.mjs';

const [root, privateRoot, outDir, madeAt] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
mkdirSync(outDir, { recursive: true });
const imp = (p) => import(pathToFileURL(join(root, p)).href);
const cfg = JSON.parse(readFileSync(join(root, 'config/showcase.json'), 'utf8'));
const el = cfg.elevenlabs;
const src = el.sourceRepo;
const commit = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const cueFile = el.list.file;
const cues = JSON.parse(readFileSync(join(root, cueFile), 'utf8')).cues;
const cueOf = new Map(cues.map((c) => [c.id, c]));
const { fileLedger } = await imp('pipeline/sound/lib/ledger.mjs');
const P = await imp('pipeline/sound/lib/pack.mjs');
const ledgerPath = 'audio/LEDGER.csv';
const ledger = fileLedger(join(root, ledgerPath)).read();
const recordPath = (id) => `audio/records/${id}.md`;
const recordOf = (id) => (existsSync(join(root, recordPath(id))) ? readFileSync(join(root, recordPath(id)), 'utf8') : null);
const { takes, leftOut } = P.takesToPack({ rows: ledger, cues: { cues }, recordOf });
const takeOfCue = new Map(takes.map((t) => [t.cue, t]));

// ---- the walk's table and the three plays -------------------------------------------------------------------
const load = await loader(root);
const W = await load(resolve(here, 'entry.ts'));
const table = W.buildWalkTable(W.readWalkSources(root));
const whole = JSON.parse(readFileSync(join(here, 'whole-cues.json'), 'utf8'));
const more = JSON.parse(readFileSync(join(here, 'more-cues.json'), 'utf8'));
const rowsOf = new Map(cues.map((c) => [c.id, []]));
const add = (cue, row) => { if (!rowsOf.has(cue)) throw new Error(`the table names ${cue}, no cue of the list`); rowsOf.get(cue).push(row); };
for (const c of table.start.cues) add(c, { kind: 'start', id: 'the start of the walk', how: 'unit' });
for (const r of W.allActs(table)) for (const c of r.cues ?? []) add(c, { kind: 'act', id: r.id, how: 'walk' });
for (const m of W.allMechanisms(table)) for (const c of m.cues ?? []) add(c, { kind: 'mechanism', id: `${m.id} (${m.area}), set off by ${m.setOffBy.join(' or ')}`, how: m.cuesLater ? 'later' : m.cuesAtEvents ? 'atEvents' : 'walk' });
for (const s of W.allSetBacks(table)) for (const c of s.cues) add(c, { kind: 'set-back', id: `${s.id}${c === s.cue ? ', at the flash' : ', on the return'}`, how: 'walk' });
for (const m of W.allMessages(table)) for (const c of m.cues ?? []) add(c, { kind: 'message', id: m.id, how: 'none' });
for (const b of W.allBeats(table)) for (const c of b.cues ?? []) add(c, { kind: 'beat', id: `${b.creature}/${b.does} on ${'act' in b.on ? `the act ${b.on.act}` : `the state ${b.on.state}`}`, how: 'act' in b.on ? (b.cuesLater ? 'creature' : 'walk') : 'creature' });
for (const f of table.free) for (const c of new Set([...(f.cues ?? []), ...(f.meets ?? []).map((m) => m.cue)])) add(c, { kind: 'free act', id: f.id, how: 'walk' });
for (const h of table.handRows) for (const c of new Set([...(h.cues ?? []), ...(h.meets ?? []).map((m) => m.cue)])) add(c, { kind: 'hands\' input', id: `${h.verb} ${h.thing}`, how: 'hands' });
for (const b of table.beds) add(b.cue, { kind: 'bed', id: `starts at ${b.starts}; ${b.ends.length ? `ends at ${b.ends.join(' or ')}` : 'runs to the end of the walk'}`, how: 'bed' });
const noEvent = new Map(table.noEvent.map((n) => [n.cue, n.why]));

const tally = (list) => { const m = new Map(); for (const e of list) { const t = m.get(e.cue) ?? { n: 0, first: e.tick, from: new Set(), ticks: [] }; t.n += 1; t.from.add(e.from); t.ticks.push(e.tick); m.set(e.cue, t); } return m; };
const inWhole = tally(whole.cues);
const inSetBacks = tally(more.setBacks.flatMap((s) => s.cues));
const atOutline = new Set(more.outline.flatMap((o) => o.cues.map((c) => c.cue)));
const HOW = {
  walk: 'at the act, by the walk',
  later: 'after the act, at a moment of the world\'s, by the unit\'s own code',
  atEvents: 'at events of the unit\'s own, by the unit\'s own code',
  creature: 'at a moment of the creature\'s, by the creature\'s own code',
  unit: 'by the unit\'s own code',
  hands: 'a row of the hands\' inputs: the table names the cue; no code read gives it',
  bed: 'a bed between two acts: the table names the cue; no code read starts it',
  none: 'a message: no sound',
};
const hz = cfg.clock.tickHz;
const clock = (tick) => { const s = tick / hz; return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; };
const lines = [];
const events = [];
for (const c of cues) {
  const rows = rowsOf.get(c.id);
  const w = inWhole.get(c.id); const s = inSetBacks.get(c.id);
  const piece = takeOfCue.get(c.id) ?? null;
  const comes = (w?.n ?? 0) + (s?.n ?? 0) > 0;
  const asked = comes && piece ? 'yes' : comes ? 'no: the event comes, no piece stands for it' : piece ? 'no: a piece stands, no event comes in these plays' : 'no: no event in these plays and no piece';
  events.push({ cue: c.id, name: c.name, kind: c.type, files: c.files, rows, noEvent: noEvent.get(c.id) ?? null, wholeTake: w ? { events: w.n, firstTick: w.first, from: [...w.from], ticks: w.ticks } : null, setBackLists: s ? { events: s.n, from: [...s.from] } : null, atOutline: atOutline.has(c.id), piece: piece?.id ?? null, voiceAsked: asked });
}
const cell = (t) => String(t).replace(/\|/g, '/').replace(/\n/g, ' ');
const short = (list, n = 3) => (list.length <= n ? list.join('; ') : `${list.slice(0, n).join('; ')}; and ${list.length - n} more`);
const rowWords = (e) => {
  if (e.noEvent !== null) return `no event (the table's list of cues with no event): ${e.noEvent}`;
  const byKind = new Map();
  for (const r of e.rows) byKind.set(r.kind, [...(byKind.get(r.kind) ?? []), r]);
  return [...byKind].map(([kind, rs]) => `${kind}${rs.length > 1 ? ` (${rs.length} rows)` : ''}: ${short(rs.map((r) => `\`${r.id}\``))}`).join('. ');
};
const howWords = (e) => (e.noEvent !== null ? 'no row gives it' : [...new Set(e.rows.map((r) => HOW[r.how]))].join('; '));
const playWords = (e) => {
  const parts = [];
  if (e.wholeTake) parts.push(`whole take: ${e.wholeTake.events} (first at tick ${e.wholeTake.firstTick}, ${clock(e.wholeTake.firstTick)}), from ${short(e.wholeTake.from.map((f) => `\`${f}\``), 2)}`);
  if (e.setBackLists) parts.push(`set-back lists: ${e.setBackLists.events}`);
  return parts.length ? parts.join('. ') : 'none';
};

const n = (f) => events.filter(f).length;
const withRow = n((e) => e.noEvent === null);
const comesWhole = n((e) => e.wholeTake); const comesAny = n((e) => e.wholeTake || e.setBackLists);
const pieces = events.filter((e) => e.piece);
const piecesAsked = pieces.filter((e) => e.voiceAsked === 'yes');
const piecesWhole = pieces.filter((e) => e.wholeTake);
const piecesMute = pieces.filter((e) => e.voiceAsked !== 'yes');
const muteBy = (how) => piecesMute.filter((e) => e.noEvent === null && e.rows.every((r) => r.how === how)).map((e) => e.cue);
const asksInWhole = piecesWhole.reduce((t, e) => t + e.wholeTake.events, 0);
const head = (title) => [`# ${title}`, '', `Made ${madeAt} by \`gen.mjs\` (note n4177), from main \`${commit}\`, by code. No call was made, nothing was bought, built, placed or packed, and no sound file was opened. Nothing here is marked approved, passed or complete. Nobody in the build can hear: nothing here says how a piece sounds.`, ''];

// ---- 1. the events ------------------------------------------------------------------------------------------
{
  const out = head('1. The events: which acts of the walk raise which cue today');
  out.push('## What was read and how', '',
    `- The cue list: \`${cueFile}\` (\`elevenlabs.list.file\`): ${cues.length} cues, ${cues.reduce((t, c) => t + c.files, 0)} files; ${n((e) => e.kind === 'loop')} loops, ${n((e) => e.kind === 'shot')} shots.`,
    `- The table of the walk, built by its own code (\`src/walk/table.ts\`, \`buildWalkTable\`): ${W.allActs(table).length} acts, ${W.allMechanisms(table).length} rows of mechanisms, ${W.allSetBacks(table).length} set-backs, ${W.allBeats(table).length} beats, ${table.free.length} acts that change no state, ${table.handRows.length} rows of the hands' inputs, ${table.beds.length} beds between two acts, and its list of ${table.noEvent.length} cues with no event.`,
    `- MEASURED, the performer's whole take (\`src/perform/take.ts\`, \`perform\`, the take \`${whole.take}\`, seed ${whole.seed}), played in node with no drawing: ${whole.ticks} ticks, ${whole.seconds.toFixed(1)} s; ${whole.told.acts} of the ${whole.told.of} acts of the route; ${whole.cues.length} \`cue\` events of ${inWhole.size} cues.`,
    `- MEASURED, the ${more.setBacks.length} set-back lists of the walk (\`src/walk/setbacklists.ts\`), played in memory: each ended in one set-back; ${[...inSetBacks.keys()].filter((c) => !inWhole.has(c)).length} cues came there that the whole take does not raise (${[...inSetBacks.keys()].filter((c) => !inWhole.has(c)).join(', ')}).`,
    `- MEASURED, the table's own step along its outline with the optional side way (\`src/walk/step.ts\`; \`src/walk/state.ts\`, \`cuesOfStep\`): ${more.outline.length} inputs, all taken; ${atOutline.size} cues are given at an act.`,
    '- READ in the code, not measured: who gives a cue. `src/walk/state.ts` (`cuesOf`) gives, at the act, the cues of the act\'s row, of the mechanisms the act sets off (not those marked `cuesLater` or `cuesAtEvents`), of the beats on that act (not those marked `cuesLater`), of a set-back and of an act that changes no state. A unit\'s or a creature\'s own code gives a cue by `cue` of the tick (found in `src/creatures/spider/system.ts`, `src/creatures/alligator/system.ts`, `src/scenes/escape/system.ts` and `src/scenes/landing/system.ts`). The walk gives the steps and the head against the water itself (`src/walk/steps.ts`). The rows of the hands\' inputs and the beds between two acts are read by `src/walk/proofs.ts`, `src/walk/timing.ts`, `src/walk/cuetimes.ts` and `src/walk/copy.ts` only: no code that was read gives their cues.',
    '', '## What "asked" means in the last column', '',
    `- The page hands the events of each tick to \`src/capture/cue-sound.ts\` (\`CueSounds.after\`); it answers a slice only for an event of the kind \`cue\` whose cue the pack index names, and \`src/capture/cue-voice.ts\` (the engine's voice) is asked for that slice.`,
    `- TODAY on main the repo holds no pack index (\`${src.packIndex}\`), so the voice is asked for nothing at any tick. The column says what it WOULD be asked for with an index of the ${takes.length} placeholders: yes where an event of the cue comes in the whole take or the set-back lists and a placeholder stands for the cue.`,
    '- A loop would be played once, as a shot is (the words of `src/capture/cue-sound.ts`): no code holds a loop running.',
    '', '## Counts', '',
    `- Cues that a row of the table names: ${withRow}. Cues on the table's list with no event: ${table.noEvent.length}.`,
    `- Cues that come as a \`cue\` event in the whole take: ${comesWhole}. In the whole take or the set-back lists: ${comesAny}. Named by a row and in neither: ${n((e) => e.noEvent === null && !e.wholeTake && !e.setBackLists)}.`,
    `- Of the ${pieces.length} cues with a placeholder: ${piecesAsked.length} would be asked for (${piecesWhole.length} in the whole take, ${piecesAsked.length - piecesWhole.length} more in the set-back lists only); ${piecesMute.length} would never be asked for in these plays (${piecesMute.map((e) => e.cue).join(', ')}).`,
    `- The ${piecesMute.length}, by why: ${piecesMute.filter((e) => e.noEvent !== null).length} are on the table's list of cues with no event (${piecesMute.filter((e) => e.noEvent !== null).map((e) => e.cue).join(', ')}); ${piecesMute.filter((e) => e.noEvent === null).length} are named by a row and no event of them came (${piecesMute.filter((e) => e.noEvent === null).map((e) => e.cue).join(', ')}).`,
    `- Of those ${piecesMute.filter((e) => e.noEvent === null).length}: ${muteBy('walk').length} are given by the walk at an act that changes no state, which a visitor may do and which these plays do not do (${muteBy('walk').join(', ')}), so a visitor's walk may raise them (READ, not played); ${muteBy('hands').length} are named only by rows of the hands' inputs, which no code that was read gives (${muteBy('hands').join(', ')}); ${muteBy('atEvents').length} is given by its unit's own code at events that did not come in these plays (${muteBy('atEvents').join(', ')}).`,
    `- In the whole take the voice would be asked ${asksInWhole} times, of the take's ${whole.cues.length} \`cue\` events; the other ${whole.cues.length - asksInWhole} events are of cues with no piece.`,
    '- At which tick: READ in `src/capture/interface.ts` and `src/main.ts`: what happened in a tick is handed to the page after that tick is made, only in the visitor\'s mode (the visitor\'s walk, or a take that is played there), and a slice is asked of the voice for each event in that same hand-over. In `capture` nothing is handed over, so nothing is asked. The ticks of every event of the whole take are in `data.json` (`events[].wholeTake.ticks`).',
    '', '## The table', '',
    '| Cue | Name | Kind | The act, state or row that raises it (the table) | Who gives it (READ) | `cue` events (MEASURED) | Placeholder | Would the voice be asked |', '|---|---|---|---|---|---|---|---|');
  for (const e of events) out.push(`| ${e.cue} | ${cell(e.name)} | ${e.kind} | ${cell(rowWords(e))} | ${cell(howWords(e))} | ${cell(playWords(e))} | ${e.piece ? `\`${e.piece}\`` : 'none'} | ${e.voiceAsked} |`);
  out.push('', `Every row of every cue, unshortened, is in \`data.json\` beside this file (\`events\`).`, '');
  writeFileSync(join(outDir, '1-events.md'), out.join('\n'));
}

// ---- 2. the pieces ------------------------------------------------------------------------------------------
const sectionsOf = (text) => text.split(/\n(?=### )/).filter((s) => s.startsWith('### '));
const measuresOf = (id) => {
  const text = recordOf(id.split('.')[0]) ?? '';
  const secs = sectionsOf(text);
  const bought = secs.find((s) => s.startsWith(`### ${id}, `) && !s.startsWith(`### ${id}, free fix`));
  const fix = secs.find((s) => s.startsWith(`### ${id}, free fix`));
  const header = /The file: `([^`]+)` in the private sound repo; a header written here: (\d+) channels, (\d+) Hz, (\d+) bits; (\d+) bytes/.exec(bought ?? '');
  const meas = /MEASURED: length ([\d.]+) s, (\d+) channel\(s\) at (\d+) Hz; sample peak (-?[\d.]+) dB; loudness \(measured on its samples, RMS\) (-?[\d.]+) dB/.exec(bought ?? '');
  const mended = /The mended file: `([^`]+)` in the private sound repo; a header written here for (\d+) channel\(s\) at (\d+) Hz, (\d+) bits; (\d+) bytes/.exec(fix ?? '');
  const mendedMeas = /MEASURED on the mended sound: length ([\d.]+) s, (\d+) channel\(s\) at (\d+) Hz; sample peak (-?[\d.]+) dB; loudness \(measured on its samples, RMS\) (-?[\d.]+) dB/.exec(fix ?? '');
  const how = /The fixes, in the order they were made \(`([^`]+)`\)/.exec(fix ?? '');
  return {
    file: header?.[1] ?? null, channels: header ? Number(header[2]) : null, hz: header ? Number(header[3]) : null, bits: header ? Number(header[4]) : null, bytes: header ? Number(header[5]) : null,
    seconds: meas ? Number(meas[1]) : null, peakDb: meas ? Number(meas[4]) : null, rmsDb: meas ? Number(meas[5]) : null,
    ship: mended ? { file: mended[1], bytes: Number(mended[5]), how: how?.[1] ?? null, peakDb: mendedMeas ? Number(mendedMeas[4]) : null, rmsDb: mendedMeas ? Number(mendedMeas[5]) : null } : null,
  };
};
const sizeOf = (rel) => { const p = join(privateRoot, rel); return existsSync(p) ? statSync(p).size : null; };
const placed = takes.map((t) => {
  const at = ledger.findIndex((r) => String(r.cue_file) === t.id);
  const row = ledger[at];
  const m = measuresOf(t.id);
  const sourceRel = `${src.folders.source}/${t.id}.wav`;
  const shipRel = `${src.folders.ship}/${t.id}.wav`;
  const sourceBytes = sizeOf(sourceRel); const shipBytes = sizeOf(shipRel);
  const e = events.find((x) => x.cue === t.cue);
  return { take: t.id, cue: t.cue, name: cueOf.get(t.cue).name, kind: t.type, filesAsked: cueOf.get(t.cue).files, ledgerRow: at + 1, ledgerTime: row.time_mt, model: row.model, outcome: row.outcome, source: sourceRel, sourceBytes, ship: shipBytes === null ? null : shipRel, shipBytes, record: recordPath(t.cue), measures: m, wholeTakeEvents: e.wholeTake?.events ?? 0, setBackEvents: e.setBackLists?.events ?? 0, voiceAsked: e.voiceAsked };
});
const silent = events.filter((e) => !e.piece).map((e) => {
  const rowsOfLedger = ledger.map((r, i) => ({ r, i })).filter(({ r }) => { const name = String(r.cue_file); return name === `${e.cue}.1` || name.split('/').pop().startsWith(`${e.cue}.`); });
  const left = leftOut.filter((o) => o.name === `${e.cue}.1` || o.name.split('/').pop().startsWith(`${e.cue}.`));
  const failed = left.find((o) => o.why.includes('FAILED'));
  const reason = failed ? `its one take (\`${failed.name}\`, ledger row ${rowsOfLedger.find(({ r }) => String(r.cue_file) === failed.name).i + 1}) holds a FAILED line in its record: nothing from a FAILED line goes in a pack` : left.length > 0 ? `clips of tests only (${left.map((o) => `\`${o.name}\``).join(', ')}; ledger rows ${rowsOfLedger.map(({ i }) => i + 1).join(', ')}): a clip of a test goes in no pack` : 'nothing was bought for it: no row of the ledger names it';
  return { cue: e.cue, name: e.name, kind: e.kind, reasonKind: failed ? 'failed' : left.length > 0 ? 'tests' : 'none', reason, comes: Boolean(e.wholeTake || e.setBackLists), wholeTakeEvents: e.wholeTake?.events ?? 0, noEvent: e.noEvent };
});
{
  const out = head('2. The pieces: the placeholders and the silent cues');
  const recordsAgree = placed.filter((p) => p.sourceBytes !== null && p.sourceBytes === p.measures.bytes).length;
  out.push('## What was read and how', '',
    `- The ledger \`${ledgerPath}\`: ${ledger.length} rows (${ledger.filter((r) => r.outcome === 'kept').length} kept). Its row numbers here count the rows under the head line, from 1.`,
    `- Which takes may stand for a cue: the packer's own rule (\`pipeline/sound/lib/pack.mjs\`, \`takesToPack\`), run on the ledger and the records of main: ${takes.length} takes, ${leftOut.length} rows left out (${leftOut.filter((o) => o.why.includes('clip of a test')).length} clips of tests, ${leftOut.filter((o) => o.why.includes('FAILED')).length} takes with a FAILED line).`,
    `- The private clone (\`${src.path}/\`): names and sizes only, by stat. No file of it was opened, changed, copied or fetched. ${placed.filter((p) => p.sourceBytes !== null).length} of the ${placed.length} stand in \`${src.folders.source}/\`; for ${recordsAgree} of them the size is the one the record names. ${placed.filter((p) => p.ship).length} stand in \`${src.folders.ship}/\` as well (turned down on Dec 3, the take as bought untouched); ${placed.filter((p) => !p.ship).length} do not.`,
    '- EVERY PIECE BELOW IS A PLACEHOLDER: a take of the test list of Dec 3, one file where the list asks for more, heard by nobody, approved by nobody. Listening status of each: UNKNOWN.',
    '', `## The ${placed.length} placeholders`, '',
    `| # | Cue | Name | Kind | Stands as | Ledger row | Bought (the ledger's time) | File in the private clone | In \`${src.folders.ship}/\` | The list asks | Would the voice be asked |`, '|---|---|---|---|---|---|---|---|---|---|---|');
  placed.forEach((p, i) => out.push(`| ${i + 1} | ${p.cue} | ${cell(p.name)} | ${p.kind} | PLACEHOLDER \`${p.take}\` | ${p.ledgerRow} | ${cell(p.ledgerTime)} | \`${p.source}\` | ${p.ship ? `yes, \`${p.ship}\` (${p.measures.ship?.how ?? 'fix'})` : 'no'} | ${p.filesAsked} file${p.filesAsked > 1 ? 's' : ''} | ${p.voiceAsked}${p.wholeTakeEvents ? ` (${p.wholeTakeEvents} in the whole take)` : ''} |`));
  const by = (k) => silent.filter((s) => s.reasonKind === k);
  out.push('', `## The ${silent.length} silent cues`, '',
    `- ${by('failed').length} whose one take holds a FAILED line: ${by('failed').map((s) => s.cue).join(', ')}.`,
    `- ${by('tests').length} with clips of tests only: ${by('tests').map((s) => s.cue).join(', ')}.`,
    `- ${by('none').length} with nothing bought.`,
    `- Of the ${silent.length}, ${silent.filter((s) => s.comes).length} have an event that comes in the whole take or the set-back lists (${silent.filter((s) => s.wholeTakeEvents > 0).reduce((t, s) => t + s.wholeTakeEvents, 0)} events of the whole take stay silent); ${silent.filter((s) => s.noEvent !== null).length} are on the table's list of cues with no event.`,
    '', '| Cue | Name | Kind | Why it is silent | Its event comes in the plays |', '|---|---|---|---|---|');
  for (const s of silent) out.push(`| ${s.cue} | ${cell(s.name)} | ${s.kind} | ${cell(s.reason)} | ${s.comes ? `yes${s.wholeTakeEvents ? ` (${s.wholeTakeEvents} in the whole take)` : ''}` : s.noEvent !== null ? 'no: no event by the table' : 'no'} |`);
  out.push('', `## Placeholders that no event would ask for (${piecesMute.length})`, '');
  for (const e of piecesMute) out.push(`- ${e.cue} "${e.name}" (${e.kind}, \`${e.piece}\`): ${e.noEvent !== null ? `no event by the table: ${e.noEvent}` : `named by ${[...new Set(e.rows.map((r) => r.kind))].join(', ')}; ${[...new Set(e.rows.map((r) => HOW[r.how]))].join('; ')}; no event of it came in the whole take or the set-back lists`}.`);
  out.push('');
  writeFileSync(join(outDir, '2-pieces.md'), out.join('\n'));
}

// ---- 4. the site's added size (reckoned before the mix paper, which uses the seconds) ---------------------------
const limitBytes = cfg.repo.hostedFileMaxMb * P.MB;
const sized = placed.map((p) => {
  const bytes = p.shipBytes ?? p.sourceBytes; const m = p.measures;
  const frames = bytes === null || !m.channels ? null : (bytes - 44) / (m.channels * (m.bits / 8));
  return { ...p, usedBytes: bytes, frames, sounds: frames === null ? null : frames / m.hz };
});
const sizeOk = sized.every((s) => Number.isInteger(s.frames));
const plan = sizeOk ? P.planPacks(sized.map((s) => ({ id: s.take, frames: s.frames })), limitBytes) : { ok: false, refusal: 'a size or a header is missing' };
const planAsked = sizeOk ? P.planPacks(sized.filter((s) => s.voiceAsked === 'yes').map((s) => ({ id: s.take, frames: s.frames })), limitBytes) : { ok: false };
const upperOf = (packs) => packs.map((pk) => P.upperBytes(pk.reduce((t, s) => t + s.frames, 0)));
const indexLike = (packs) => JSON.stringify({ sampleRate: sized[0].measures.hz, packs: packs.map((pk, i) => { let at = 0; return { file: P.packFile(i + 1), channels: P.PACK_CHANNELS, frames: pk.reduce((t, s) => t + s.frames, 0), bytes: 0, sha256: '0'.repeat(64), sounds: pk.map((s) => { const t = takes.find((x) => x.id === s.id); const e = { id: s.id, cue: t.cue, type: t.type, start: at, frames: s.frames, seconds: s.frames / sized[0].measures.hz }; at += s.frames; return e; }) }; }) }, null, 2).length;
const mb = (b) => (b / P.MB).toFixed(2);
{
  const out = head('4. The site\'s added size, reckoned from the files\' sizes');
  const site = cfg.budgets.site;
  out.push('## How it is reckoned', '',
    `- Nothing was built or encoded. The sizes are those of the files in the private clone, by stat (the file in \`${src.folders.ship}/\` where one stands, else the one in \`${src.folders.source}/\`); the channels, the rate and the bits are those the take's record names for its header. Frames of a take: its bytes less the 44 of the header, over channels times bytes a sample.`,
    `- The packer's own sums (\`pipeline/sound/lib/pack.mjs\`): a sound is packed in ${P.PACK_CHANNELS} channel; \`upperBytes\` is, in its words, "The most bytes a pack of these frames can weigh: its samples as a 16-bit file of one channel. The real bytes are measured after."; \`planPacks\` lays the takes, in the order of the list, in the fewest packs of two or more at most \`repo.hostedFileMaxMb\` (${cfg.repo.hostedFileMaxMb} MB) each.`,
    `- The format of a pack is ${P.PACK_FORMAT.id} (\`audio/records/FORMAT.md\`). What the encoded packs really weigh is UNKNOWN until they are built; the figures below are the upper reckoning, not a measure.`,
    '', '## The sums', '');
  if (plan.ok) {
    const up = upperOf(plan.packs); const total = up.reduce((a, b) => a + b, 0);
    const frames = sized.reduce((t, s) => t + s.frames, 0);
    out.push(`- All ${sized.length} placeholders: ${frames} frames at ${sized[0].measures.hz} Hz, ${(frames / sized[0].measures.hz).toFixed(1)} s of sound in one channel. As they lie now (${[...new Set(sized.map((s) => s.measures.channels))].join(' or ')} channels): ${sized.reduce((t, s) => t + s.usedBytes, 0)} bytes (${mb(sized.reduce((t, s) => t + s.usedBytes, 0))} MB).`,
      `- Packs by the packer's plan: ${plan.packs.length}. At most ${total} bytes (${mb(total)} MB) together: ${plan.packs.map((pk, i) => `${P.packFile(i + 1)} ${pk.length} sounds, at most ${up[i]} bytes (${mb(up[i])} MB)`).join('; ')}.`,
      `- SITE BYTES ADDED, the upper reckoning: ${total} bytes (${mb(total)} MB) of packs under \`public/audio/\`, which the public repo ignores. The index \`${src.packIndex}\` is text taken into the code: about ${indexLike(plan.packs)} bytes before the build shortens it (reckoned from an index of the packer's form with empty sums).`,
      `- Against the budgets (\`budgets.site\`): the largest pack is at most ${mb(Math.max(...up))} MB of \`largestFileMb\` ${site.largestFileMb}; all packs are at most ${mb(total)} MB of \`totalMb\` ${site.totalMb} (${(100 * total / (site.totalMb * P.MB)).toFixed(2)} %). The site's size as it stands today was not measured: nothing was built.`,
      `- The first load: READ in \`src/capture/cue-voice.ts\`: a pack is fetched once, when the first slice of it is asked for, not when the page loads. So the packs add nothing to the first load until a cue of theirs comes; \`firstLoadMb\` is ${site.firstLoadMb}.`);
    if (planAsked.ok) { const u2 = upperOf(planAsked.packs); out.push(`- Only the ${sized.filter((s) => s.voiceAsked === 'yes').length} placeholders an event would ask for: ${planAsked.packs.length} pack${planAsked.packs.length > 1 ? 's' : ''}, at most ${u2.reduce((a, b) => a + b, 0)} bytes (${mb(u2.reduce((a, b) => a + b, 0))} MB).`); }
  } else out.push(`- No plan: ${plan.refusal}.`);
  out.push('', '## The takes', '', '| Take | File reckoned | Bytes | Channels | Hz | Frames | Seconds | In one channel, bytes |', '|---|---|---|---|---|---|---|---|');
  for (const s of sized) out.push(`| \`${s.take}\` | \`${s.ship ?? s.source}\` | ${s.usedBytes} | ${s.measures.channels} | ${s.measures.hz} | ${s.frames} | ${s.sounds?.toFixed(2)} | ${s.frames * 2} |`);
  out.push('');
  writeFileSync(join(outDir, '4-site-size.md'), out.join('\n'));
}

// ---- 3. the mix on paper ------------------------------------------------------------------------------------
{
  const mix = cfg.mix;
  const kit = readFileSync(join(root, 'kit/12-SOUND.md'), 'utf8');
  const bedUnits = [...kit.matchAll(/^\| (A\d\d) [^|]*\| [^|]*Units: ([^|]*)\|$/gm)].map((m) => ({ cue: m[1], units: [...m[2].matchAll(/`([a-z]+)`/g)].map((u) => u[1]), words: m[2].trim() }));
  const units = mix.rooms.map((r) => r.unit);
  const otherOfVariation = Object.entries(mix.variation).filter(([k]) => k !== 'pitchCents').map(([, v]) => v).join(', ');
  const out = head('3. The mix on paper');
  out.push('No file was edited and no number was changed. Every number below is read from `config/showcase.json`; the rules are the kit\'s (`kit/12-SOUND.md`, 8. In the world; 7. Music; 4; 10). The config calls its numbers starting numbers, "kept by measurement and settled by Brandon\'s ear at Review stop 3". Nothing here settles one.', '',
    '## Loudness: the numbers the config holds (STATED)', '',
    `- \`mix.bedsBelowEventsDb\` = ${mix.bedsBelowEventsDb}: the beds sit this many dB under a near event.`,
    `- \`mix.variation\`: \`pitchCents\` = ${mix.variation.pitchCents}, and its other number, in dB, = ${otherOfVariation} (its key in the config holds a word the build does not write; it is not spelled here): the most each play is shifted in pitch and in loudness, by seed. The kit: nothing plays at one fixed loudness every time; speed and force choose the file and its loudness, the surface chooses the row.`,
    `- \`mix.lifeGapSeconds\` = ${mix.lifeGapSeconds.min} to ${mix.lifeGapSeconds.max}: the least and the most time between two sounds of life in one place, picked by seed.`,
    `- \`mix.muffle.shutDoorHz\` = ${mix.muffle.shutDoorHz}: nothing above it comes through a shut door. \`mix.muffle.underWaterHz\` = ${mix.muffle.underWaterHz}: with the walker's head under the water nothing above it comes through from above the surface, and the bed A13 takes over.`,
    `- \`mix.rooms\`: ${mix.rooms.length} rooms, one a unit (${units.join(', ')}): the files are dry and the engine adds the room, the distance and the direction.`,
    `- For a finished video only, not the live world: \`mix.programLufs\` = ${mix.programLufs}, \`mix.truePeakMaxDb\` = ${mix.truePeakMaxDb}, and in the film \`mix.soundUnderMusicDb\` = ${mix.soundUnderMusicDb} under his music, "which leaves the live mix unchanged". The live world plays no music.`,
    '- NOT in the kit or the config (UNKNOWN, and not mine to pick): the loudness a near event itself is played at in the live world, and how loudness falls with distance. The kit gives the beds a place under the events and gives the events no number of their own.',
    '', '## What may sound together (the kit\'s rules)', '',
    '- Beds: each area plays the beds its row of the kit\'s table gives it, all at once, each of a different length; beds cross over at the edges of areas with no cut. A bed the list calls placed plays from its place; the others are everywhere in their area.',
    '- Over the beds: the sounds of life at seeded times and places; the steps, one every `walk.stepLengthM` (' + cfg.walk.stepLengthM + ' m) of ground covered, from the feet; the walker\'s own acts from the hand or the thing; a creature from its body; a mechanism its start, then its moving loop while the hands keep it moving, then its stop.',
    `- A set-back: its sound plays at the walker's head with the flash, the world's sound drops away, and the return (\`danger.returnCue\`, ${cfg.danger.returnCue}) brings it back. So a set-back's cue sounds alone.`,
    '- Never: an interface sound, a sound for a pick-up message, music in the live world.',
    '- In `capture` nothing plays live: the soundtrack of a video is mixed afterwards from the world\'s own event log (`npm run mix`).',
    '', '## The beds each unit plays together (from the kit\'s table of beds, read by code)', '', '| Unit | Beds that play together there | With a placeholder |', '|---|---|---|');
  for (const u of units) { const beds = bedUnits.filter((b) => b.units.includes(u)).map((b) => b.cue); out.push(`| ${u} | ${beds.join(', ') || 'none named'} | ${beds.filter((b) => takeOfCue.has(b)).join(', ') || 'none'} |`); }
  const everywhere = bedUnits.filter((b) => b.units.some((u) => !units.includes(u)));
  out.push('', `Beds the table gives to no room but to a thing: ${everywhere.map((b) => `${b.cue} (${b.words})`).join('; ') || 'none'}.`, '');
  // What would sound together in the whole take with the placeholders: a reckoning from the ticks of the events and the measured lengths.
  const lengthOf = new Map(sized.map((s) => [s.cue, s.sounds]));
  const spans = whole.cues.filter((c) => lengthOf.has(c.cue)).map((c) => ({ cue: c.cue, from: c.tick / hz, to: c.tick / hz + lengthOf.get(c.cue), tick: c.tick }));
  const marks = spans.flatMap((s) => [{ t: s.from, d: 1, s }, { t: s.to, d: -1, s }]).sort((a, b) => a.t - b.t || a.d - b.d);
  let now = 0; let most = 0; let mostAt = null; const live = new Set(); let mostSet = [];
  for (const m of marks) { if (m.d === 1) { live.add(m.s); now += 1; if (now > most) { most = now; mostAt = m.s.tick; mostSet = [...live].map((x) => x.cue); } } else { live.delete(m.s); now -= 1; } }
  const sameTick = new Map(); for (const s of spans) sameTick.set(s.tick, (sameTick.get(s.tick) ?? 0) + 1);
  const sounding = (() => { let total = 0; let end = -1; for (const s of [...spans].sort((a, b) => a.from - b.from)) { if (s.from > end) { total += s.to - s.from; end = s.to; } else if (s.to > end) { total += s.to - end; end = s.to; } } return total; })();
  out.push('## What the placeholders would do in the whole take (a reckoning, MEASURED ticks and lengths, nothing played)', '',
    `- The voice would be asked ${spans.length} times in ${whole.seconds.toFixed(1)} s. Placeholders would be sounding for ${sounding.toFixed(1)} s of it (${(100 * sounding / whole.seconds).toFixed(1)} %); the rest of the take is silent, since no bed and no sound of life has an event.`,
    `- The most placeholders sounding at once: ${most}, first at tick ${mostAt} (${clock(mostAt)}): ${mostSet.join(', ')}. Ticks in which more than one would start: ${[...sameTick.values()].filter((v) => v > 1).length}.`,
    '', '## What the code on main does today (READ), against the rules above', '',
    `- \`src/capture/cue-voice.ts\` plays a slice of a pack straight to the output: it sets no loudness, reads no place of the event (MEASURED: ${whole.cues.filter((c) => c.placed).length} of the ${whole.cues.length} \`cue\` events of the whole take carry one), adds no room, no distance, no direction and no muffle, and shifts nothing by seed.`,
    '- The events reach the voice only in the visitor\'s mode (`src/capture/interface.ts`); in `capture` nothing is asked, which is the kit\'s line.',
    '- A loop is played once, as a shot is. No code starts a bed with its area or with the lantern, and none schedules the sounds of life.',
    '- The voice keeps no hold on a sound it has started: nothing in it turns a sound down or stops one, so at a set-back the world\'s sound would not drop away.',
    `- \`npm run mix\` is not among the scripts of \`package.json\`: ${Object.keys(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).scripts).includes('mix') ? 'it is there' : 'it is not there'}.`,
    '- So with placeholders in place every one of them would play at the loudness it was packed at, from no place. The one number the kit holds between two kinds, `mix.bedsBelowEventsDb`, would have nothing to act on: the one bed with a placeholder (A07) has no event.',
    '', '## The placeholders\' measured loudness (from their records; MEASURED on Dec 3 by `npm run sound`, RMS on the samples, and the sample peak)', '',
    'For a later mix on these numbers. Where a file stands in ship the measures are the mended file\'s. They say nothing of how a piece sounds.', '',
    '| Take | Kind | Group | Seconds | Sample peak dB | Loudness, RMS dB | File measured |', '|---|---|---|---|---|---|---|');
  for (const s of sized) { const m = s.measures; const peak = m.ship?.peakDb ?? m.peakDb; const rms = m.ship?.rmsDb ?? m.rmsDb; out.push(`| \`${s.take}\` | ${s.kind} | ${s.cue[0]} (${el.list.groups?.[s.cue[0]] ?? ''}) | ${m.seconds} | ${peak} | ${rms} | ${s.ship ? 'ship' : 'source'} |`); }
  const rms = sized.map((s) => s.measures.ship?.rmsDb ?? s.measures.rmsDb).filter((v) => v !== null);
  out.push('', `Across the ${rms.length}: loudness (RMS) from ${Math.min(...rms)} dB to ${Math.max(...rms)} dB, a spread of ${(Math.max(...rms) - Math.min(...rms)).toFixed(2)} dB. The packer changes no sample but the fold to one channel, so that spread would reach the page as it is.`, '');
  writeFileSync(join(outDir, '3-mix.md'), out.join('\n'));
}

writeFileSync(join(outDir, 'data.json'), JSON.stringify({ madeAt, main: commit, cueList: cueFile, wholeTake: { take: whole.take, seed: whole.seed, ticks: whole.ticks, seconds: whole.seconds, cueEvents: whole.cues.length }, events, placeholders: placed.map(({ measures, ...p }) => ({ ...p, placeholder: true, seconds: measures.seconds, channels: measures.channels, hz: measures.hz })), silent, leftOut }, null, 1));
console.log(JSON.stringify({ cues: cues.length, withRow, noEvent: table.noEvent.length, comesWhole, comesAny, pieces: pieces.length, piecesAsked: piecesAsked.length, piecesWhole: piecesWhole.length, piecesMute: piecesMute.map((e) => e.cue), asksInWhole, silent: silent.length, silentComes: silent.filter((s) => s.comes).length, inShip: placed.filter((p) => p.ship).length, sizeOk, packs: plan.ok ? plan.packs.length : plan.refusal, upper: plan.ok ? upperOf(plan.packs) : null }));
