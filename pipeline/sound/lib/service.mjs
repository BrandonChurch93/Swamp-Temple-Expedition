// The calls to ElevenLabs. The key is never read here: each request is started through the
// credentials wrapper, which puts the key on the request on its way out, so no key is in this
// file, in a flag, in the environment's text or in a log. `curl` makes the request because it
// goes out by the wrapper's way; the text of a call travels on standard input, not in a flag.
//
// The handle of the saved credential is no key, but it describes an account, so no tracked file
// holds it (addendum 005, rule 13). It is given to the tool when it is started, in the variable
// of the environment that HANDLE_VARIABLE names, and the tool stops with a plain line without it.
//
// Nothing of the account is printed or kept but two facts: whether the plan is active, and
// which models the config names stand on the list the account gives at no cost.
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { rootPath } from '../../../tools/lib/config.mjs';

export const SERVICE_HOST = 'api.elevenlabs.io';
const HOST = `https://${SERVICE_HOST}`;
export const HANDLE_VARIABLE = 'SOUND_CREDENTIAL';
export const handleGiven = (env = process.env) => typeof env[HANDLE_VARIABLE] === 'string' && env[HANDLE_VARIABLE].trim() !== '';
export const NO_HANDLE = `no handle of the saved credential was given to the tool (the variable ${HANDLE_VARIABLE} of the environment): no call is made`;
const WORK = () => rootPath('out', 'work', 'sound', 'calls');
const TIMEOUT_SECONDS = 240;

function request({ method, path, body }) {
  mkdirSync(WORK(), { recursive: true });
  const head = `${WORK()}/head.txt`;
  const out = `${WORK()}/body.bin`;
  rmSync(head, { force: true });
  rmSync(out, { force: true });
  if (!handleGiven()) throw new Error(NO_HANDLE);
  const handle = process.env[HANDLE_VARIABLE].trim();
  const args = ['credentials', 'run', handle, '--', 'curl', '-sS', '-X', method, `${HOST}${path}`, '-D', head, '-o', out, '--max-time', String(TIMEOUT_SECONDS)];
  if (body !== undefined) args.push('-H', 'content-type: application/json', '--data-binary', '@-');
  const run = spawnSync('pplx', args, { input: body === undefined ? '' : JSON.stringify(body), encoding: 'utf8' });
  // The handle is never printed, not even in the words of an error.
  if (run.status !== 0) throw new Error(`the request ended with ${run.status}: ${String(run.stderr || run.error?.message || '').split(handle).join('(the handle)').trim().slice(0, 200)}`);
  // The status is read from the answer's own first line; where the answer came in more than one part, from the last.
  let status = 0;
  const headers = {};
  for (const line of readFileSync(head, 'utf8').split(/\r?\n/)) {
    const first = /^HTTP\/\S+\s+(\d{3})/.exec(line);
    if (first) { status = Number(first[1]); for (const k of Object.keys(headers)) delete headers[k]; continue; }
    const at = line.indexOf(':');
    if (at > 0) headers[line.slice(0, at).trim().toLowerCase()] = line.slice(at + 1).trim();
  }
  const bytes = readFileSync(out);
  rmSync(head, { force: true });
  rmSync(out, { force: true });
  return { status, headers, bytes };
}

// What the answer of a call itself says it cost: the `character-cost` header (STATED in the
// research file; the price test is where it is first MEASURED in this project).
function costOf(headers) {
  const raw = headers['character-cost'];
  if (raw === undefined || raw === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

// The words of an answer that is not sound, with nothing of the account in them.
function wordsOf(bytes) {
  const text = bytes.toString('utf8').slice(0, 600);
  try {
    const j = JSON.parse(text);
    const d = j.detail ?? j;
    return typeof d === 'string' ? d : [d.status, d.code, d.type, d.message].filter(Boolean).join(': ');
  } catch {
    return text.replace(/\s+/g, ' ');
  }
}

function answer(res) {
  const ok = res.status >= 200 && res.status < 300;
  return { status: res.status, cost: costOf(res.headers), bytes: ok ? res.bytes : null, words: ok ? '' : wordsOf(res.bytes) };
}

export function liveService(config) {
  return {
    // Two reads that cost nothing. Returns only: active or not, and which named models are listed.
    account() {
      const sub = request({ method: 'GET', path: '/v1/user/subscription' });
      if (sub.status !== 200) return { active: false, why: `the read of the subscription answered HTTP ${sub.status}; is the command started through the credentials wrapper?`, freeModels: [] };
      const active = JSON.parse(sub.bytes.toString('utf8')).status === 'active';
      const list = request({ method: 'GET', path: '/v1/models' });
      const named = [config.elevenlabs.soundModel, ...config.elevenlabs.modelTest.models, config.elevenlabs.bracketTest.model];
      const listed = list.status === 200 ? JSON.parse(list.bytes.toString('utf8')).map((m) => m.model_id) : [];
      return { active, why: active ? '' : 'the plan is not active', freeModels: [...new Set(named)].filter((m) => listed.includes(m)) };
    },
    // One paid call. `call.api` is 'sound' or 'speech'.
    call(call, format) {
      if (typeof call.text !== 'string' || call.text.trim() === '') throw new Error('an empty text is never sent');
      if (call.api === 'sound') {
        return answer(request({
          method: 'POST', path: `/v1/sound-generation?output_format=${format}`,
          body: { text: call.text, model_id: call.model, duration_seconds: call.seconds, loop: call.loop, prompt_influence: call.promptInfluence },
        }));
      }
      // The voice of the bracket test is the first of the account's own list; reading it costs nothing.
      const voices = request({ method: 'GET', path: '/v1/voices' });
      const first = voices.status === 200 ? JSON.parse(voices.bytes.toString('utf8')).voices?.[0]?.voice_id : null;
      if (!first) return { status: voices.status === 200 ? 404 : voices.status, cost: 0, bytes: null, words: 'the account gave no list of voices, so no call was made' };
      return answer(request({
        method: 'POST', path: `/v1/text-to-speech/${first}?output_format=${format}`,
        body: { text: call.text, model_id: call.model },
      }));
    },
  };
}
