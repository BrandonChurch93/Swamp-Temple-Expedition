// Tests of the one path that buys (pipeline/sound/lib/buy.mjs): the ledger rule, the refusals of
// the kit, the test list that is not bought, the row of a refused call, and the stops. No test
// reaches the network: the service is a list of answers, and the ledger is kept in memory.
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { HANDLE_VARIABLE, NO_HANDLE, SERVICE_HOST, handleGiven } from '../../pipeline/sound/lib/service.mjs';
import { rootPath } from '../../tools/lib/config.mjs';
import { FACTS, bracketCalls, limitFor, modelTestCalls, testListCalls, cueOf, notBought, notBoughtCues } from '../../pipeline/sound/lib/plan.mjs';
import { OUTCOME, STOP_MARK, fileLedger, ledgerFaults, runningTotal } from '../../pipeline/sound/lib/ledger.mjs';
import { LEDGER_PATH, partLines } from '../../pipeline/sound/sound.mjs';
import { buy, dryRun, refusalBeforeAnyCall, textFaults, CHARGED_FROM } from '../../pipeline/sound/lib/buy.mjs';
import { config, cues, prompts, promptOf, copyOf, fakePorts, goodAnswer, firstFormat } from './helpers.mjs';

const el = config.elevenlabs;
const model = () => modelTestCalls(config, cues, promptOf);
const price = () => model().filter((c) => c.kind === 'price');
const bracket = () => bracketCalls(config, cues);
const list = () => testListCalls(config, cues, promptOf);
const good = (call, format) => goodAnswer(call, format);
const run = (calls, ports, over = {}) => buy({ calls, config, cues, ports, row: 1, ...over });
const row = (fields) => ({ time_mt: 't', cue_file: 'x', model: 'm', seconds: '1', loop: 'off', planned_credits: '0', charged_credits: '0', running_total: '', outcome: OUTCOME.kept, note: '', ...fields });

describe('the one rule for every paid call', () => {
  it('writes the planned credits before the call and what was charged after it', async () => {
    const ports = fakePorts({ answers: (c, f) => goodAnswer(c, f, { cost: 16 }) });
    const res = await run(price(), ports);
    expect(res.stopped).toBe(null);
    const [call] = ports.calls;
    const atCall = call.ledgerAtCall.at(-1);
    expect(atCall.planned_credits).toBe(String(el.priceTest.plannedCredits));
    expect(atCall.charged_credits).toBe('');
    const rows = ports.ledger.read();
    expect(rows).toHaveLength(1);
    expect(rows[0].charged_credits).toBe('16');
    expect(rows[0].running_total).toBe('16');
    expect(ledgerFaults(rows)).toEqual([]);
  });

  it('makes no call that would pass the limit, and writes no row for it', async () => {
    const { limit } = limitFor(config, 1);
    expect(limit).toBe(el.cap - el.heldForNotes);
    const full = [row({ cue_file: 'earlier', planned_credits: String(limit - 16), charged_credits: String(limit - 16) })];
    const ports = fakePorts({ answers: good, rows: full });
    const res = await run(price(), ports);
    expect(ports.calls).toHaveLength(0);
    expect(res.made).toBe(0);
    expect(res.stopped).toMatch(/would pass the limit/);
    expect(ports.ledger.read()).toHaveLength(1);
    // One credit lower and the same call fits exactly at the limit: it is made.
    const fits = fakePorts({ answers: good, rows: [row({ cue_file: 'earlier', planned_credits: String(limit - 17), charged_credits: String(limit - 17) })] });
    await run(price(), fits);
    expect(fits.calls).toHaveLength(1);
    expect(runningTotal(fits.ledger.read())).toBe(limit);
  });

  it('closes a row with planned credits and no charge before anything else is bought', async () => {
    const cut = row({ cue_file: 'cut-off', planned_credits: '28', charged_credits: '', outcome: OUTCOME.open, note: 'a clip' });
    const ports = fakePorts({ answers: good, rows: [cut] });
    await run(price(), ports);
    const atCall = ports.calls[0].ledgerAtCall;
    expect(atCall[0].charged_credits).toBe('28');
    expect(atCall[0].outcome).toBe(OUTCOME.cutOff);
    expect(atCall[0].note).toMatch(/planned credits are booked/);
    expect(runningTotal(ports.ledger.read())).toBe(28 + el.priceTest.plannedCredits);
  });

  it('counts the charge on the answer of the call itself, and books the planned credits where it reports none', async () => {
    const calls = model().slice(2, 3);
    const ports = fakePorts({ answers: (c, f) => goodAnswer(c, f, { cost: null }), rows: [row({ cue_file: 'a', model: calls[0].model })] });
    await run(calls, ports);
    const last = ports.ledger.read().at(-1);
    expect(last.charged_credits).toBe(String(calls[0].planned));
    expect(last.note).toContain(CHARGED_FROM.plan);
    expect(last.note).toMatch(/reported no cost, so the planned credits are booked/);
  });

  it('says on every closed row where its charged figure came from, and gives one line for a row taken from the plan', async () => {
    // Addendum 005, rule 29: header, account or plan; the account is never read for a figure.
    const told = fakePorts({ answers: (c, f) => goodAnswer(c, f, { cost: 16 }) });
    const a = await run(price(), told);
    expect(told.ledger.read().at(-1).note).toContain(CHARGED_FROM.header);
    expect(a.lines.filter((l) => /taken from the plan/.test(l))).toEqual([]);
    const calls = model().slice(2, 3);
    const untold = fakePorts({ answers: (c, f) => goodAnswer(c, f, { cost: null }), rows: [row({ cue_file: 'a', model: calls[0].model })] });
    const b = await run(calls, untold);
    const lines = b.lines.filter((l) => /taken from the plan/.test(l));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^FOR THE MANAGER: /);
    expect(lines[0]).toContain(calls[0].take);
    for (const r of [...told.ledger.read(), ...untold.ledger.read().slice(1)]) expect(r.note).toMatch(/charged figure from: (header|plan)/);
  });

  it('commits and pushes each cue before the next is started, and does not buy a kept clip twice', async () => {
    const ports = fakePorts({ answers: good });
    const res = await run(model(), ports);
    expect(res.stopped).toBe(null);
    expect(ports.calls).toHaveLength(el.modelTest.sounds.length * el.modelTest.models.length);
    const order = ports.log.filter((l) => l.startsWith('call:') || l.startsWith('after:'));
    order.forEach((l, i) => expect(l.startsWith(i % 2 === 0 ? 'call:' : 'after:')).toBe(true));
    expect(runningTotal(ports.ledger.read())).toBe(el.modelTest.totalCredits);
    const again = fakePorts({ answers: good, rows: ports.ledger.read() });
    await run(model(), again);
    expect(again.calls).toHaveLength(0);
  });

  it('stops when the push of a kept file did not go through', async () => {
    const ports = fakePorts({ answers: good, afterCue: () => ({ ok: false, why: 'the push to the private sound repo failed' }) });
    const res = await run(model(), ports);
    expect(ports.calls).toHaveLength(1);
    expect(res.stopped).toMatch(/push/);
  });
});

describe('the refusals, each before any call', () => {
  const refused = async (over, portsOver = {}, calls = price()) => {
    const ports = fakePorts({ answers: good, ...portsOver });
    const res = await buy({ calls, config, cues, ports, row: 1, ...over });
    expect(ports.calls).toHaveLength(0);
    expect(res.made).toBe(0);
    expect(ports.ledger.read()).toHaveLength(0);
    return res.stopped;
  };

  it('the cap or the credits kept for his notes holds no number', async () => {
    for (const key of ['cap', 'heldForNotes']) {
      for (const bad of [null, '3000', undefined, NaN]) {
        const c = copyOf(); c.elevenlabs[key] = bad;
        expect(await refused({ config: c })).toMatch(new RegExp(`elevenlabs.${key} holds no number`));
      }
    }
  });

  it('the Opener hold line does not read none', async () => {
    expect(await refused({}, { openerHold: 'the ElevenLabs line names no number' })).toMatch(/Opener hold/);
    expect(await refused({}, { openerHold: 'not checked' })).toMatch(/Opener hold/);
  });

  it('the sound code on this machine is not the code on the build\'s own branch (addendum 005, rule 26)', async () => {
    const why = 'the code under pipeline/sound/ on this machine is not the code on origin/main: a paid call is made only from code that is on it (addendum 005, rule 26)';
    const ports = fakePorts({ answers: good, code: { ok: false, why } });
    let accountRead = false;
    const account = ports.account;
    ports.account = async () => { accountRead = true; return account(); };
    const res = await buy({ calls: model(), config, cues, ports, row: 1 });
    expect(res.stopped).toBe(`${why}: no paid call is made`);
    expect(res.made).toBe(0);
    expect(ports.calls).toHaveLength(0);
    expect(ports.ledger.read()).toHaveLength(0);
    // Refused before the account is read: nothing reaches the service at all.
    expect(accountRead).toBe(false);
    // An answer that is no plain yes buys nothing either, and neither does a tool that cannot ask.
    for (const bad of [null, {}, { ok: 'yes' }, { ok: 1 }, { ok: false }]) {
      const p = fakePorts({ answers: good, code: bad });
      const r = await buy({ calls: price(), config, cues, ports: p, row: 1 });
      expect(r.stopped).toMatch(/no paid call is made/);
      expect(p.calls).toHaveLength(0);
      expect(p.ledger.read()).toHaveLength(0);
    }
    const none = fakePorts({ answers: good });
    delete none.codeOnMain;
    await expect(buy({ calls: price(), config, cues, ports: none, row: 1 })).rejects.toThrow();
    expect(none.calls).toHaveLength(0);
    expect(none.ledger.read()).toHaveLength(0);
  });

  it('the HTTP status of a kept call is printed and goes on the take\'s record', async () => {
    for (const status of [200, 201]) {
      const ports = fakePorts({ answers: (call, format) => ({ ...good(call, format), status }) });
      const res = await buy({ calls: price(), config, cues, ports, row: 1 });
      expect(res.kept).toHaveLength(1);
      expect(ports.records[0].status).toBe(status);
      expect(ports.log.filter((l) => l.startsWith('say:') && l.includes(`kept (HTTP ${status})`))).toHaveLength(1);
      const { takeSection } = await import('../../pipeline/sound/lib/records.mjs');
      const text = takeSection({ ...ports.records[0], config, privatePath: 'sfx/source/x.wav' });
      expect(text.split('\n')).toContain(`- The answer of the call: HTTP ${status}, as the service's own first line has it.`);
      // A record made with no status says nothing of one, and never the word of a script's fault.
      const { status: gone, ...rest } = ports.records[0];
      const bare = takeSection({ ...rest, config, privatePath: 'sfx/source/x.wav' });
      expect(bare).not.toMatch(/The answer of the call/);
      expect(bare).not.toMatch(/undefined/);
    }
    const source = readFileSync(rootPath('pipeline', 'sound', 'sound.mjs'), 'utf8');
    expect(source).toMatch(/takeSection\(\{ call, file, checks, format, charged, total, time, config, privatePath, status \}\)/);
  });

  it('the code is asked once in a run, before the first call, and a yes lets the run buy', async () => {
    const ports = fakePorts({ answers: good });
    const res = await buy({ calls: model(), config, cues, ports, row: 1 });
    expect(res.stopped).toBe(null);
    expect(ports.calls).toHaveLength(model().length);
    expect(ports.log.filter((l) => l === 'code')).toHaveLength(1);
    expect(ports.log.indexOf('code')).toBeLessThan(ports.log.findIndex((l) => l.startsWith('call:')));
    expect(ports.log.indexOf('code')).toBeLessThan(ports.log.findIndex((l) => l.startsWith('ledger:')));
  });

  it('the command gives the path that buys the same question the fix asks', async () => {
    const { livePorts } = await import('../../pipeline/sound/sound.mjs');
    expect(typeof livePorts(config).codeOnMain).toBe('function');
    const source = readFileSync(rootPath('pipeline', 'sound', 'sound.mjs'), 'utf8');
    expect(source).toMatch(/codeOnMain: \(\) => codeOnMain\(config\)/);
    expect(source).toMatch(/const code = codeOnMain\(config\);\s+if \(!code\.ok\) return stop\(code\.why\);/);
  });

  it('the newest push to the private sound repo has not gone through', async () => {
    expect(await refused({}, { pushed: { ok: false, why: 'commits that are not pushed' } })).toMatch(/addendum 001, Part B/);
  });

  it('a row of 2 to 5 while elevenlabs.soundTest.approvedWords holds no words', async () => {
    for (const r of [2, 3, 4, 5]) expect(await refused({ row: r })).toMatch(/approvedWords/);
    const c = copyOf(); c.elevenlabs.soundTest.approvedWords = '';
    expect(await refused({ row: 2, config: c })).toMatch(/approvedWords/);
  });

  it('the account does not answer as an active plan', async () => {
    expect(await refused({}, { account: { active: false, why: 'the plan is not active', freeModels: [] } })).toMatch(/active plan/);
  });

  it('an empty or a blank text, for a sound model and for the speech model alike', async () => {
    for (const text of ['', '   ', '\n\t', undefined, null]) {
      const a = price(); a[0].text = text;
      expect(await refused({}, {}, a)).toMatch(/the text is empty/);
      const b = bracket(); b[1].text = text;
      expect(await refused({}, {}, b)).toMatch(/the text is empty/);
    }
  });

  it('a text of bracket tags alone', async () => {
    const b = bracket(); b[0].text = '[a dry rasping threat]';
    expect(await refused({}, {}, b)).toMatch(/one bracket tag, one space and three full stops/);
    const two = bracket(); two[0].text = '[spider hiss][a dry rasping threat]';
    expect(await refused({}, {}, two)).toMatch(/one bracket tag, one space and three full stops/);
  });
  it('a text that holds the word undefined or null (addendum 005, rule 26)', async () => {
    for (const word of ['undefined', 'null', 'Undefined', 'NULL']) {
      const a = price(); a[0].text = `${a[0].text} ${word}`;
      expect(await refused({}, {}, a)).toMatch(/holds "undefined" or "null"/);
      const b = bracket(); b[0].text = `[${word}] ...`;
      expect(await refused({}, {}, b)).toMatch(/holds "undefined" or "null"/);
    }
    // A word that only holds those letters is no fault.
    expect(textFaults({ ...price()[0], text: price()[0].text.replace(/\.\s/, ' with a nullified echo. ') }, config, cues).join()).not.toMatch(/undefined/);
  });
});

describe('the handle of the saved credential (addendum 005, rule 13)', () => {
  const without = () => { const env = { ...process.env, HTTPS_PROXY: 'http://127.0.0.1:9', https_proxy: 'http://127.0.0.1:9' }; delete env[HANDLE_VARIABLE]; return env; };

  it('is given to the tool in a variable of the environment, and a blank one is none', () => {
    expect(handleGiven({})).toBe(false);
    expect(handleGiven({ [HANDLE_VARIABLE]: '   ' })).toBe(false);
    expect(handleGiven({ [HANDLE_VARIABLE]: 'a handle' })).toBe(true);
  });

  it('the command stops with a plain line when it has none, before anything is bought or read', () => {
    for (const flags of [['--buy', 'price'], ['--buy', 'model'], ['--buy', 'bracket'], ['--account']]) {
      const res = spawnSync('node', [rootPath('pipeline', 'sound', 'sound.mjs'), ...flags], { encoding: 'utf8', cwd: rootPath(), env: without() });
      expect(res.stdout).toMatch(/calls that went out: 0/);
      expect(res.stdout).toContain(`STOPPED: ${NO_HANDLE}`);
      expect(res.status).toBe(2);
    }
  });

  it('stands in no file of the sound tool, its tests, its records or the ledger', () => {
    const files = spawnSync('git', ['ls-files', 'pipeline/sound', 'tests/sound', 'audio', 'package.json'], { encoding: 'utf8', cwd: rootPath() }).stdout.split('\n').filter(Boolean);
    expect(files.length).toBeGreaterThan(60);
    // The shape of a handle: the word of its kind, an id, and the host it is saved for.
    const shape = new RegExp(`[a-z-]+:[0-9a-f]{8}-[0-9a-f-]{20,}@${SERVICE_HOST.replace(/\./g, '\\.')}`, 'i');
    const holding = files.filter((f) => shape.test(readFileSync(rootPath(f), 'utf8')));
    expect(holding).toEqual([]);
  });
});

describe('the rows the list marks as not bought (kit/07-QUALITY-BAR.md, line 110; addendum 006, rule 10)', () => {
  // The ids are read, never written here: from the list's own mark, and, to prove the mark, from the
  // two texts that name such rows: messages.soundNote of the config and the list's own `changed` line.
  const idsIn = (text) => String(text).match(/\b[A-Z]\d{2}\b/g) ?? [];
  const named = [
    ...String(config.messages.soundNote).split('. ').filter((t) => t.includes('not bought')).flatMap(idsIn),
    ...String(cues.changed).split('. ').filter((t) => t.includes('not bought')).flatMap(idsIn),
  ];
  const marked = notBoughtCues(cues);
  const aCall = (cue, n) => ({ ...price()[0], kind: 'model', id: cue.id, file: n, take: `${cue.id}.${n}`, seconds: cue.seconds, loop: cue.type === 'loop', type: cue.type, planned: cue.credits_each });

  it('the mark finds every row that the config and the list name as not bought, and no other', () => {
    expect(named.length).toBeGreaterThan(0);
    expect(marked.map((c) => c.id).sort()).toEqual([...new Set(named)].sort());
    for (const id of named) expect(notBought(cueOf(cues, id))).toBe(true);
    expect(notBought(cueOf(cues, el.priceTest.sound))).toBe(false);
    expect(notBought({ description: 'A door that is not bought by anyone.' })).toBe(false);
    expect(notBought({ description: `${FACTS.notBoughtMark}, as another row.` })).toBe(true);
    expect(notBought({})).toBe(false);
  });

  it('a buying run refuses each of them, every file, in every row of the order: no call, no row in the ledger', async () => {
    for (const cue of marked) {
      for (let n = 1; n <= cue.files; n += 1) {
        for (const rowOfOrder of [1, 2, 3, 4, 5, 7]) {
          const approved = copyOf();
          approved.elevenlabs.soundTest.approvedWords = 'Words of approval, made up for this test.';
          for (const calls of [[aCall(cue, n)], [...price(), aCall(cue, n)]]) {
            const ports = fakePorts({ answers: good });
            const res = await buy({ calls, config: approved, cues, ports, row: rowOfOrder });
            expect(ports.calls).toHaveLength(0);
            expect(res.made).toBe(0);
            expect(res.kept).toEqual([]);
            expect(ports.ledger.read()).toEqual([]);
            expect(ports.records).toEqual([]);
            expect(res.stopped).toContain(`${cue.id} is not bought`);
            expect(res.stopped).toContain('no call is made');
          }
        }
      }
    }
  });

  it('the same call for a row that is not so marked goes out, so the refusal is the mark and nothing else', async () => {
    const [cue] = marked;
    const open = { ...cues, cues: cues.cues.map((c) => (c.id === cue.id ? { ...c, description: 'A rope creaks as it takes the weight.' } : c)) };
    const ports = fakePorts({ answers: good });
    const res = await buy({ calls: [aCall(cue, 1)], config, cues: open, ports, row: 1 });
    expect(ports.calls).toHaveLength(1);
    expect(res.stopped).toBe(null);
  });

  it('a dry run counts none of their credits and says why', () => {
    for (const cue of marked) {
      const [line] = dryRun({ calls: [aCall(cue, 1)], config, cues });
      expect(line.plannedNow).toBe(0);
      expect(line.totalAfter).toBe(0);
      expect(line.notBought).toContain(`${cue.id} is not bought`);
    }
    expect(dryRun({ calls: price(), config, cues })[0].notBought).toBe(null);
  });

  it('none of them stands in a plan of row 1, and none has a prompt', () => {
    const planned = [...model(), ...bracket(), ...list()].map((c) => c.id);
    for (const cue of marked) {
      expect(planned).not.toContain(cue.id);
      expect(Object.keys(prompts.ways.kit.cues)).not.toContain(cue.id);
    }
  });
});

describe('what is bought in rows 2 to 5 and not before (addendum 006, rules 8 and 9)', () => {
  it('a prompt is written only for file 1 of a cue of row 1, and for a cue that is held: nothing new joins a test list', () => {
    const rowOne = new Set([...el.modelTest.sounds.map((s) => s.cue), ...el.bracketTest.sounds, ...el.soundTest.cues, ...Object.keys(FACTS.heldCues)]);
    for (const [way, set] of Object.entries(prompts.ways)) {
      for (const [id, entry] of Object.entries(set.cues)) {
        expect(rowOne.has(id), `${way}: ${id}`).toBe(true);
        expect(Object.keys(entry.files ?? { 1: '' }), `${way}: ${id}`).toEqual(['1']);
      }
    }
    // The test list is the manager's own: the config and the list hold the same cues.
    expect(el.soundTest.cues).toEqual(cues.sound_test.cues);
  });

  it('a row of 2 to 5 is refused while elevenlabs.soundTest.approvedWords holds no words of his', async () => {
    const cue = cues.cues.find((c) => !notBought(c) && !Object.keys(prompts.ways.kit.cues).includes(c.id));
    for (const rowOfOrder of [2, 3, 4, 5]) {
      const ports = fakePorts({ answers: good });
      const call = { ...price()[0], kind: 'model', id: cue.id, take: `${cue.id}.1`, seconds: cue.seconds, planned: cue.credits_each };
      const res = await buy({ calls: [call], config, cues, ports, row: rowOfOrder });
      expect(ports.calls).toHaveLength(0);
      expect(res.stopped).toMatch(/approvedWords holds no words/);
    }
  });
});

describe('a dry run prints what a run started now would be charged', () => {
  const keptRowOf = (call, charged = call.planned) => row({ cue_file: call.take, model: call.model, planned_credits: String(call.planned), charged_credits: String(charged), note: `format=${firstFormat}; checks: all passed` });

  it('counts a take the ledger holds as kept at nothing, and ends where the run itself then ends', async () => {
    const calls = model();
    const [first] = calls;
    const rows = [keptRowOf(first)];
    const lines = dryRun({ calls, config, cues, rows });
    expect(lines[0].keptAlready).toBe(true);
    expect(lines[0].plannedNow).toBe(0);
    expect(lines[0].totalAfter).toBe(first.planned);
    expect(lines.slice(1).every((l) => !l.keptAlready && l.plannedNow === l.planned)).toBe(true);
    const now = lines.reduce((t, l) => t + l.plannedNow, 0);
    expect(now).toBe(el.modelTest.totalCredits - el.priceTest.plannedCredits);
    expect(lines.at(-1).totalAfter).toBe(el.modelTest.totalCredits);
    // The run itself, on the same ledger, with every call charged as planned.
    const ports = fakePorts({ answers: good, rows });
    const res = await run(calls, ports);
    expect(res.stopped).toBe(null);
    expect(res.made).toBe(calls.length - 1);
    expect(runningTotal(ports.ledger.read())).toBe(lines.at(-1).totalAfter);
  });

  it('with every take kept it prints no credit at all, whatever was charged for them', () => {
    const calls = [...model(), ...bracket()];
    const rows = calls.map((c) => keptRowOf(c, c.planned - 1));
    const start = runningTotal(rows);
    const lines = dryRun({ calls, config, cues, rows });
    expect(lines.every((l) => l.keptAlready && l.plannedNow === 0 && l.totalAfter === start)).toBe(true);
  });

  it('still counts a take whose row is no kept row: a refused call, a failed call', () => {
    const calls = price();
    for (const outcome of [OUTCOME.refused, OUTCOME.failed, OUTCOME.cutOff]) {
      const rows = [row({ cue_file: calls[0].take, outcome, charged_credits: '0' })];
      const [line] = dryRun({ calls, config, cues, rows });
      expect(line.keptAlready).toBe(false);
      expect(line.plannedNow).toBe(calls[0].planned);
    }
    // A kept row of another take changes nothing for this one.
    const [line] = dryRun({ calls, config, cues, rows: [row({ cue_file: `${calls[0].take}.other` })] });
    expect(line.keptAlready).toBe(false);
  });

  it('the command, on the ledger as it stands, prints the credits of the takes not yet kept and no more', () => {
    const res = spawnSync('node', [rootPath('pipeline', 'sound', 'sound.mjs'), '--dry-run', 'model'], { encoding: 'utf8', cwd: rootPath() });
    const said = /(\d+) would be asked for, at (\d+) planned credits; the running total would go from (\d+) to (\d+)/.exec(res.stdout);
    expect(said).not.toBe(null);
    const rows = fileLedger(rootPath(LEDGER_PATH)).read();
    const open = model().filter((c) => !rows.some((r) => r.cue_file === c.take && r.outcome === OUTCOME.kept));
    expect(Number(said[1])).toBe(open.length);
    expect(Number(said[2])).toBe(open.reduce((t, c) => t + c.planned, 0));
    expect(Number(said[3])).toBe(runningTotal(rows));
    expect(Number(said[4])).toBe(runningTotal(rows) + open.reduce((t, c) => t + c.planned, 0));
  });

  it('the sound test by part: planned, charged for what is kept, and not yet made', () => {
    const calls = [...model(), ...bracket(), ...list()];
    const [b] = bracket();
    const rows = [keptRowOf(price()[0]), keptRowOf(b, b.planned - 6)];
    const text = partLines(calls, rows).join('\n');
    const p = el.priceTest.plannedCredits;
    expect(text).toContain(`${model().length} calls planned at ${el.modelTest.totalCredits} credits; 1 kept, charged ${p}; ${model().length - 1} not yet made, ${el.modelTest.totalCredits - p} planned credits`);
    expect(text).toContain(`${bracket().length} calls planned at ${el.bracketTest.plannedCredits} credits; 1 kept, charged ${b.planned - 6}; ${bracket().length - 1} not yet made, ${el.bracketTest.plannedCredits - b.planned} planned credits`);
    expect(text).toContain(`${list().length} calls planned at ${el.soundTest.credits.list} credits; 0 kept, charged 0; ${list().length} not yet made, ${el.soundTest.credits.list} planned credits`);
    expect(text).toContain(`planned ${el.soundTest.credits.planned}; charged for what is kept ${p + b.planned - 6}; not yet made ${el.soundTest.credits.planned - p - b.planned} planned credits`);
  });
});

describe('the test list is not bought', () => {
  it('makes no call for the list, for one of its cues, or for M19', async () => {
    for (const calls of [list(), list().slice(0, 1), [...price(), ...list().slice(5, 6)]]) {
      const ports = fakePorts({ answers: good });
      const res = await run(calls, ports);
      expect(ports.calls).toHaveLength(0);
      expect(res.stopped).toBe(FACTS.testListHold);
      expect(res.stopped).toMatch(/manager's line has not come/);
    }
    const m19 = { ...price()[0], id: 'M19', take: 'M19.1', kind: 'model' };
    const ports = fakePorts({ answers: good });
    expect((await run([m19], ports)).stopped).toBe(FACTS.heldCues.M19);
    expect(ports.calls).toHaveLength(0);
  });

  it('a held cue is refused in every row of the order, with Brandon\'s approval or without: no call, no row in the ledger (addendum 007, rule 14)', async () => {
    const held = Object.keys(FACTS.heldCues);
    expect(held.length).toBeGreaterThan(0);
    const approved = copyOf();
    approved.elevenlabs.soundTest.approvedWords = 'Words of approval, made up for this test.';
    for (const id of held) {
      const cue = cueOf(cues, id);
      // The cue as a call of its own, with its own prompt, as rows 2 to 5 would ask for it.
      // As a call of the test list it is stopped by the hold of the test list; as any other call, by its own.
      for (const kind of ['model', 'list']) {
      const call = { ...price()[0], id, take: `${id}.1`, kind, type: cue.type, seconds: cue.seconds, text: promptOf(id, 1) };
      for (const cfg of [config, approved]) {
        for (const rowOfOrder of el.order.map((_, i) => i + 1)) {
          for (const calls of [[call], [...price(), call]]) {
            const ports = fakePorts({ answers: good });
            const res = await buy({ calls, config: cfg, cues, ports, row: rowOfOrder });
            expect(ports.calls).toHaveLength(0);
            expect(res.made).toBe(0);
            expect(ports.ledger.read()).toEqual([]);
            expect(ports.records).toEqual([]);
            expect(res.stopped).toBe(kind === 'list' ? FACTS.testListHold : FACTS.heldCues[id]);
          }
        }
      }
      }
      // The hold is no part of a test list, and its words say what it waits for: the addendum that
      // brings Brandon's answer to the sound test. Addendum 007 mended the row and lifts no hold.
      expect(el.soundTest.cues).not.toContain(id);
      expect(el.modelTest.sounds.map((x) => x.cue)).not.toContain(id);
      expect(FACTS.heldCues[id]).toContain(`${id} is not bought before the addendum that brings Brandon's answer to the sound test`);
      expect(FACTS.heldCues[id]).toContain('addendum 007 lifts no hold');
      expect(FACTS.heldCues[id]).not.toMatch(/manager's next addendum/);
    }
  });

  it('the command itself, asked to buy the list, makes no call and says why', () => {
    // A dead address stands where the way out would be, so a broken refusal cannot reach the service.
    const res = spawnSync('node', [rootPath('pipeline', 'sound', 'sound.mjs'), '--buy', 'list'], {
      encoding: 'utf8', cwd: rootPath(), env: { ...process.env, [HANDLE_VARIABLE]: 'a handle that names nothing', HTTPS_PROXY: 'http://127.0.0.1:9', https_proxy: 'http://127.0.0.1:9' },
    });
    expect(res.stdout).toMatch(/calls that went out: 0/);
    expect(res.stdout).toMatch(/STOPPED: the test list is not bought: the manager's line has not come/);
    expect(res.status).toBe(2);
  });

  it('the dry run still shows every call of the list with its text and its credits', () => {
    const lines = dryRun({ calls: list(), config, cues });
    expect(lines).toHaveLength(el.soundTest.cues.length);
    expect(lines.at(-1).totalAfter).toBe(el.soundTest.credits.list);
    lines.forEach((l) => { expect(l.faults).toEqual([]); expect(l.text.trim()).not.toBe(''); });
  });
});

describe('a call the service refuses with nothing charged', () => {
  const refuse = (status, words) => ({ status, cost: null, bytes: null, words });

  it('gets a ledger row of its own with 0 charged and uses up no retry', async () => {
    // Refused for the format, then a failed call, then the sound: the retry was still there after the 400.
    const answers = (c, f, n) => [refuse(400, 'output_format_not_allowed'), { status: 500, cost: null, bytes: null, words: 'server error' }, goodAnswer(c, f)][n];
    const ports = fakePorts({ answers });
    const res = await run(price(), ports);
    expect(res.stopped).toBe(null);
    expect(el.callRetries).toBe(1);
    const rows = ports.ledger.read();
    expect(rows.map((r) => r.outcome)).toEqual([OUTCOME.refused, OUTCOME.failed, OUTCOME.kept]);
    expect(rows[0].charged_credits).toBe('0');
    expect(rows[0].note).toMatch(/HTTP 400, nothing charged, no retry used up/);
    // Nothing that describes an account goes into the repo (addendum 004, rule 18): the service's own
    // words are said to the lead and are in no row of the ledger.
    for (const r of rows) { expect(r.note).not.toContain('output_format_not_allowed'); expect(r.note).not.toContain('server error'); }
    expect(ports.log.join('\n')).toContain('output_format_not_allowed');
    expect(ports.log.join('\n')).toContain('server error');
    expect(ports.calls.map((c) => c.format)).toEqual([el.soundFormats[0], el.soundFormats[1], el.soundFormats[1]]);
    expect(ledgerFaults(rows)).toEqual([]);
  });

  it('a second failed call ends the cue: the one retry is the only one', async () => {
    const ports = fakePorts({ answers: () => ({ status: 500, cost: null, bytes: null, words: 'server error' }) });
    const res = await run(price(), ports);
    expect(ports.calls).toHaveLength(1 + el.callRetries);
    expect(res.stopped).toMatch(/retry is used up/);
  });

  it('a refused sound model on the first call stops every later call, in this run and in the next', async () => {
    const ports = fakePorts({ answers: (c, f, n) => (n === 0 ? refuse(422, `model ${c.model} is not available on this plan`) : goodAnswer(c, f)) });
    const res = await run(model(), ports);
    expect(ports.calls).toHaveLength(1);
    expect(res.stopped).toMatch(/no further sound call of any kind is made/);
    expect(res.lines.join(' ')).toMatch(/FOR THE MANAGER: the account refuses/);
    const rows = ports.ledger.read();
    expect(rows).toHaveLength(1);
    expect(rows[0].charged_credits).toBe('0');
    expect(rows[0].note).toContain(STOP_MARK);
    for (const calls of [model(), bracket()]) {
      const next = fakePorts({ answers: good, rows });
      const again = await run(calls, next);
      expect(next.calls).toHaveLength(0);
      expect(again.stopped).toMatch(/the ledger holds a stop/);
    }
  });

  it('a refused bracket test is skipped with one line and is not asked for again', async () => {
    const ports = fakePorts({ answers: () => refuse(403, 'this model is not allowed') });
    const res = await run(bracket(), ports);
    expect(ports.calls).toHaveLength(1);
    expect(res.lines).toHaveLength(1);
    expect(res.lines[0]).toMatch(/^FOR THE MANAGER: the bracket test is skipped/);
    const next = fakePorts({ answers: good, rows: ports.ledger.read() });
    await run(bracket(), next);
    expect(next.calls).toHaveLength(0);
  });
});

describe('the price test and the bracket test', () => {
  it('goes on where the charge is less than one credit from the counted price', async () => {
    for (const cost of [16, 17]) {
      const ports = fakePorts({ answers: (c, f) => goodAnswer(c, f, { cost: c.kind === 'price' ? cost : c.planned }) });
      const res = await run(model(), ports);
      expect(res.stopped).toBe(null);
      expect(ports.ledger.read()[0].note).toMatch(/the price is the one counted on/);
    }
  });

  it('stops all buying where the first call on either sound model differs by one credit or more', async () => {
    const counted = el.statedPrices.soundCreditsPerSecond * el.priceTest.seconds;
    for (const cost of [counted + 1, counted - 1, 60]) {
      const ports = fakePorts({ answers: (c, f) => goodAnswer(c, f, { cost }) });
      const res = await run(model(), ports);
      expect(ports.calls).toHaveLength(1);
      expect(res.stopped).toMatch(/the price differs/);
      const next = fakePorts({ answers: good, rows: ports.ledger.read() });
      await run(model(), next);
      expect(next.calls).toHaveLength(0);
    }
    const other = fakePorts({ answers: (c, f) => goodAnswer(c, f, { cost: c.model === el.soundModel ? c.planned : 40 }) });
    const res = await run(model(), other);
    expect(other.calls).toHaveLength(2);
    expect(res.stopped).toMatch(/the price differs/);
  });

  it('makes three calls on the speech model, and only one where the first is charged over the stop', async () => {
    const all = fakePorts({ answers: good });
    await run(bracket(), all);
    expect(all.calls.map((c) => c.model)).toEqual(el.bracketTest.sounds.map(() => el.bracketTest.model));
    expect(runningTotal(all.ledger.read())).toBe(el.bracketTest.plannedCredits);
    const over = fakePorts({ answers: (c, f) => goodAnswer(c, f, { cost: el.bracketTest.stopIfFirstCallOverCredits + 1 }) });
    const res = await run(bracket(), over);
    expect(over.calls).toHaveLength(1);
    expect(res.lines[0]).toMatch(/^FOR THE MANAGER: the first call of the bracket test was charged/);
    const at = fakePorts({ answers: (c, f) => goodAnswer(c, f, { cost: el.bracketTest.stopIfFirstCallOverCredits }) });
    await run(bracket(), at);
    expect(at.calls).toHaveLength(el.bracketTest.sounds.length);
  });

  it('skips the bracket test before any call where its model is not on the free list', async () => {
    const ports = fakePorts({ answers: good, account: { active: true, why: '', freeModels: [] } });
    const res = await run(bracket(), ports);
    expect(ports.calls).toHaveLength(0);
    expect(res.lines[0]).toMatch(/^FOR THE MANAGER: the bracket test is skipped before any call/);
  });

  it('gives one line where the clip on the model in use fails a check that the other model\'s clip passes, and goes on', async () => {
    // The clips of one sound on both models; the one on the model in use comes back too short.
    const sound = el.modelTest.sounds.find((s) => s.seconds !== el.priceTest.seconds).cue;
    const tooShort = (c, f) => goodAnswer(c, f, c.id === sound && c.model === el.soundModel ? { seconds: c.seconds / 2 } : {});
    const ports = fakePorts({ answers: tooShort });
    const res = await run(model(), ports);
    expect(res.stopped).toBe(null);
    expect(res.kept).toHaveLength(model().length);
    const lines = res.lines.filter((l) => /fails a check that the other model's clip passes/.test(l));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^FOR THE MANAGER: /);
    expect(lines[0]).toContain(sound);
    expect(lines[0]).toContain('length');
    // Every kept row says what the checks found.
    for (const r of ports.ledger.read()) expect(r.note).toMatch(/checks: all passed|checks failed: /);
    // The other way round is no line: the model in use passes and the other fails.
    const other = fakePorts({ answers: (c, f) => goodAnswer(c, f, c.id === sound && c.model !== el.soundModel ? { seconds: c.seconds / 2 } : {}) });
    const back = await run(model(), other);
    expect(back.lines.filter((l) => /fails a check that the other model's clip passes/.test(l))).toEqual([]);
  });

  it('plans the price test first: the shortest sound of the model test on the model in use', () => {
    const calls = model();
    const shortest = Math.min(...el.modelTest.sounds.map((s) => s.seconds));
    expect(calls[0]).toMatchObject({ kind: 'price', id: el.priceTest.sound, model: el.soundModel, seconds: shortest, planned: el.priceTest.plannedCredits });
    expect(calls.filter((c) => c.kind === 'price')).toHaveLength(1);
    expect(calls.reduce((t, c) => t + c.planned, 0)).toBe(el.modelTest.totalCredits);
    for (const s of el.modelTest.sounds) {
      const pair = calls.filter((c) => c.id === s.cue);
      expect(pair.map((c) => c.model).sort()).toEqual([...el.modelTest.models].sort());
      expect(new Set(pair.map((c) => c.text)).size).toBe(1);
      expect(new Set(pair.map((c) => c.seconds)).size).toBe(1);
      expect(pair[0].loop).toBe(cueOf(cues, s.cue).type === 'loop');
    }
  });

  it('refuses before any call by the same function the dry run reads its faults from', () => {
    expect(refusalBeforeAnyCall({ calls: model(), config, cues, row: 1, openerHold: 'none' })).toBe(null);
    expect(textFaults({ ...price()[0], text: ' ' }, config, cues)).toEqual(['the text is empty']);
    expect(firstFormat).toBe(el.soundFormats[0]);
  });
});
