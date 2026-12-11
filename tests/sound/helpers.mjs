// What the tests of `npm run sound` share: a service that answers from a list, a ledger kept in
// memory, and sound made by sums, so no test touches the network, the clock or a paid call.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, afterEach, beforeEach } from 'vitest';
import { readConfig } from '../../tools/lib/config.mjs';
import { readCues, rowOfCall } from '../../pipeline/sound/lib/plan.mjs';
import { readPrompts, promptText } from '../../pipeline/sound/lib/prompts.mjs';
import { withTotals } from '../../pipeline/sound/lib/ledger.mjs';
import { writeTake } from '../../pipeline/sound/lib/wav.mjs';
import { checkFile } from '../../pipeline/sound/lib/checks.mjs';

export const config = readConfig();
export const cues = readCues();
export const prompts = readPrompts();
export const promptOf = (id, n) => promptText(prompts, config, id, n);
export const copyOf = (c = config) => JSON.parse(JSON.stringify(c));

// A scratch folder of a test. A test removes the folders it made at its end, also when it fails; a folder made where
// a file's tests are laid out, before any of them runs, is removed when the file's tests have ended.
const made = { byTest: [], byFile: [] };
let inTest = false;
const clear = (list) => { for (const dir of list.splice(0)) rmSync(dir, { recursive: true, force: true }); };
export const workDir = () => {
  const dir = mkdtempSync(join(tmpdir(), 'sound-test-'));
  (inTest ? made.byTest : made.byFile).push(dir);
  return dir;
};
beforeEach(() => { inTest = true; });
afterEach(() => { inTest = false; clear(made.byTest); });
afterAll(() => { clear(made.byTest); clear(made.byFile); });
// A scratch folder that stands until the file's tests have ended, also when a test asks for it: for what several
// tests of one file build alike, built once and copied by each (the deputy's note n4208 of Dec 11, 2026).
export const fileDir = () => {
  const was = inTest;
  inTest = false;
  try { return workDir(); } finally { inTest = was; }
};

// Bare 16-bit samples as the service sends them: a tone that fades in and out, `channels` side by side.
export function tonePcm({ seconds, sampleRate, channels, peak = 0.5, hz = 220 }) {
  const frames = Math.round(seconds * sampleRate);
  const out = Buffer.alloc(frames * channels * 2);
  for (let i = 0; i < frames; i += 1) {
    const edge = Math.min(1, i / (0.01 * sampleRate), (frames - 1 - i) / (0.01 * sampleRate));
    const v = Math.round(Math.sin(2 * Math.PI * hz * i / sampleRate) * peak * edge * 32767);
    for (let c = 0; c < channels; c += 1) out.writeInt16LE(v, (i * channels + c) * 2);
  }
  return out;
}

// The sample rate the first format of the config names, and the channels each kind of call brings.
export const firstFormat = config.elevenlabs.soundFormats[0];
export const rateOf = (format) => Number(String(format).split('_')[1]);

// Ports for `buy`: `answers` is a list of answers, or a function of (call, format, n).
export function fakePorts({ answers = [], rows = [], openerHold = 'none', pushed = { ok: true, why: '' }, code = { ok: true, why: '' }, account = null, dir = workDir(), afterCue = () => ({ ok: true, why: '' }) } = {}) {
  let ledger = withTotals(rows);
  const log = [];
  let n = 0;
  const ports = {
    log,
    calls: [],
    records: [],
    ledger: { read: () => ledger.map((r) => ({ ...r })), write: (next) => { ledger = withTotals(next); log.push(`ledger:${ledger.length}`); } },
    now: () => 'a time from the test',
    say: (line) => log.push(`say:${line}`),
    openerHold: () => openerHold,
    codeOnMain: () => { log.push('code'); return code; },
    privatePushed: () => pushed,
    account: async () => account ?? { active: true, why: '', freeModels: [config.elevenlabs.bracketTest.model] },
    call: async (call, format) => {
      // What the ledger held at the moment the call went out.
      ports.calls.push({ take: call.take, model: call.model, format, text: call.text, ledgerAtCall: ledger.map((r) => ({ ...r })) });
      log.push(`call:${call.take}`);
      const a = typeof answers === 'function' ? answers(call, format, n) : answers[n];
      n += 1;
      if (!a) throw new Error('the test gave no answer for this call');
      return a;
    },
    write: (call, bytes, format) => writeTake({ bytes, api: call.api, format, basePath: join(dir, call.take) }),
    check: (path, call) => checkFile(path, rowOfCall(call), config),
    record: (r) => { ports.records.push(r); log.push(`record:${r.call.take}`); },
    afterCue: (x) => { log.push(`after:${x.call.take}`); return afterCue(x); },
  };
  return ports;
}

// A good answer for a call: sound of the asked length in the shape the service sends for that kind.
export function goodAnswer(call, format, { cost, seconds } = {}) {
  const channels = call.api === 'speech' ? 1 : 2;
  const bytes = tonePcm({ seconds: seconds ?? call.seconds ?? 1.2, sampleRate: rateOf(format), channels });
  return { status: 200, cost: cost === undefined ? call.planned : cost, bytes, words: '' };
}
