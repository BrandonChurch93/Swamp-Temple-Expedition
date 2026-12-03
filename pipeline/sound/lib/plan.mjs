// What `npm run sound` may buy, read from config/showcase.json and sound/cues.json by code.
// Nothing here makes a call. A call is one entry of a plan: the model, the text as it is sent,
// the seconds, the loop switch and the planned credits (kit/12-SOUND.md, 4 and 5).
import { readFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../../tools/lib/config.mjs';

// Facts that no key of the config holds yet. Each has its source, and each is named to the lead
// as a key the config lacks. They are kept in this one place and nowhere else.
export const FACTS = Object.freeze({
  // The manager's call of Dec 2, 2026, 11:06 PM MT, point 1: the blind description is not run.
  blindDescription: 'not run: withdrawn by the manager, Dec 2, 2026',
  // MEASURED at the Desert build (the manager's call of Dec 2, 2026, 11:06 PM MT, point 3):
  // sound effects come in two channels, the speech model in one.
  channels: Object.freeze({ sound: 2, speech: 1 }),
  // The manager's call of Dec 2, 2026, 11:31 PM MT, point 1: one tag, one space, three full stops.
  bracketTail: ' ...',
  // The test list waited for one line from the manager (calls of Dec 2, 2026, 10:26 and 11:06 PM MT,
  // point 2; addendum 005, rule 32). The line has come: this is the release, and all of it.
  testListRelease: "the manager's mail of Dec 3, 2026, 1:19 PM MT: the test list is bought as row 1 of elevenlabs.order has it, one take of file 1 of each cue of elevenlabs.soundTest.cues on elevenlabs.soundModel, and nothing beyond row 1",
  // How the sound list marks a row that is not bought: its description opens with these words
  // (kit/12-SOUND.md, 8: "the list marks them not bought"; addendum 006, rule 10). The list has no
  // field of its own for it, so these opening words are what the code reads. No id stands here.
  notBoughtMark: 'Not bought',
  // M19 is held (the manager's call of Dec 2, 2026, 10:26 PM MT, on M19). The addendum that call
  // waits for is the one that brings Brandon's answer to the sound test: addendum 007 mended the
  // row's words and lifts no hold (its rule 14).
  heldCues: Object.freeze({ M19: "M19 is not bought before the addendum that brings Brandon's answer to the sound test; addendum 007 lifts no hold (its rule 14; the manager's call of Dec 2, 2026, 10:26 PM MT)" }),
});

export function readCues() {
  const config = readConfig();
  return JSON.parse(readFileSync(rootPath(config.elevenlabs.list.file), 'utf8'));
}

export function cueOf(cues, id) {
  const cue = cues.cues.find((c) => c.id === id);
  if (!cue) throw new Error(`no cue ${id} in the sound list`);
  return cue;
}

// A row the sound list itself marks as not bought (FACTS.notBoughtMark). It keeps its row and stays
// in the counts, so that no id shifts; it gets no file and no row in the ledger, and its credits
// stay unspent (kit/07-QUALITY-BAR.md, line 110; addendum 006, rule 10).
export function notBought(cue) {
  return typeof cue?.description === 'string' && new RegExp(`^${FACTS.notBoughtMark}\\b`).test(cue.description.trim());
}
export const notBoughtCues = (cues) => cues.cues.filter(notBought);
export const notBoughtWords = (cue) => `${cue.id} is not bought: its row in the sound list says so ("${cue.description.split('. ')[0].replace(/\.$/, '')}"). It gets no file and no row in the ledger, and its credits stay unspent`;

const isNumber = (v) => typeof v === 'number' && Number.isFinite(v);

// The limit of a row of elevenlabs.order: the cap less the credits kept for his notes for rows 1 to 5,
// the cap for row 7. Returns { limit } or { refusal }.
export function limitFor(config, row) {
  const { cap, heldForNotes } = config.elevenlabs;
  if (!isNumber(cap)) return { refusal: 'elevenlabs.cap holds no number: no call of any kind is made' };
  if (!isNumber(heldForNotes)) return { refusal: 'elevenlabs.heldForNotes holds no number: no call of any kind is made' };
  if (row === 7) return { limit: cap };
  if (row >= 1 && row <= 5) return { limit: cap - heldForNotes };
  return { refusal: `row ${row} of elevenlabs.order buys nothing` };
}

// Whether Brandon's approval of the sound test is in the config (elevenlabs.soundTest.note).
export function soundTestApproved(config) {
  const words = config.elevenlabs.soundTest.approvedWords;
  return typeof words === 'string' && words.trim() !== '' && !words.startsWith('Not approved yet');
}

// The sample rate a format's name gives (pcm_48000, mp3_44100_192).
export function formatShape(format) {
  const [codec, rate] = String(format).split('_');
  return { codec, sampleRate: Number(rate) };
}

// The text of a bracket-test call: one tag made of the cue's own words, one space, three full stops.
// The tag is the cue's name and the first sentence of its description, in lower case, cut back
// clause by clause until all of the text fits elevenlabs.bracketTest.textMaxCharacters.
export function bracketText(cue, config) {
  const max = config.elevenlabs.bracketTest.textMaxCharacters;
  const sentence = String(cue.description || '').split('. ')[0].replace(/\.$/, '').trim();
  const clauses = [cue.name, ...sentence.split(', ').filter(Boolean)];
  for (let n = clauses.length; n >= 1; n -= 1) {
    const text = `[${clauses.slice(0, n).join(', ').toLowerCase()}]${FACTS.bracketTail}`;
    if (text.length <= max) return text;
  }
  throw new Error(`no bracket tag of ${cue.id} fits ${max} characters`);
}

// The shape every bracket-test text must have. Returns the faults, none when it is right.
export function bracketTextFaults(text, cue, config) {
  const faults = [];
  const max = config.elevenlabs.bracketTest.textMaxCharacters;
  if (typeof text !== 'string' || text.trim() === '') return ['the text is empty'];
  const m = /^\[([^\[\]]+)\] \.\.\.$/.exec(text);
  if (!m) faults.push('the text is not one bracket tag, one space and three full stops');
  if (text.length > max) faults.push(`the text is ${text.length} characters, over ${max}`);
  if (m && cue) {
    const source = `${cue.name} ${cue.description}`.toLowerCase();
    const has = (w) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(source);
    const strangers = m[1].toLowerCase().split(/[^a-z]+/).filter(Boolean).filter((w) => !has(w));
    if (strangers.length) faults.push(`the tag has words the cue's name and description do not: ${strangers.join(', ')}`);
  }
  return faults;
}

// The row a call's file is checked against: the kind of its row, the seconds asked, and whether it
// is a clip that is no file of its row (the bracket test).
export const rowOfCall = (call) => ({ type: call.type, seconds: call.seconds, ...(call.clip ? { clip: true } : {}) });

// The takes are named <id>.<n>; a test clip carries its test and its model, so no two files share a name.
function takeName(kind, id, n, model) {
  if (kind === 'list') return `${id}.${n}`;
  return `${kind === 'bracket' ? 'bracket-test' : 'model-test'}/${id}.${n}.${model}`;
}

// The model test: the price test first (elevenlabs.priceTest), then the same sounds on both models,
// shortest first and the two models side by side, so the least is at risk at every step.
export function modelTestCalls(config, cues, promptOf) {
  const el = config.elevenlabs;
  const sounds = [...el.modelTest.sounds].sort((a, b) => a.seconds - b.seconds);
  const models = [el.soundModel, ...el.modelTest.models.filter((m) => m !== el.soundModel)];
  const calls = [];
  for (const s of sounds) {
    const cue = cueOf(cues, s.cue);
    for (const model of models) {
      calls.push({
        kind: 'model', api: 'sound', id: s.cue, file: 1, take: takeName('model', s.cue, 1, model), model,
        text: promptOf(s.cue, 1), seconds: s.seconds, loop: cue.type === 'loop', type: cue.type,
        promptInfluence: el.promptInfluence, planned: s.creditsPerModel, label: s.label,
        rowLength: s.seconds === cue.seconds,
      });
    }
  }
  const first = calls[0];
  const pt = el.priceTest;
  if (first.id !== pt.sound || first.model !== pt.model || first.seconds !== pt.seconds || first.planned !== pt.plannedCredits) {
    throw new Error('the first call of the model test is not the price test of elevenlabs.priceTest');
  }
  first.kind = 'price';
  const sum = calls.reduce((t, c) => t + c.planned, 0);
  if (sum !== el.modelTest.totalCredits) throw new Error(`the model test adds up to ${sum}, not elevenlabs.modelTest.totalCredits`);
  return calls;
}

// The bracket test: three calls on the speech model, each planned at the most characters a text may have.
export function bracketCalls(config, cues) {
  const bt = config.elevenlabs.bracketTest;
  const planned = Math.ceil(bt.textMaxCharacters * bt.creditsPerCharacter);
  const calls = bt.sounds.map((id) => {
    const cue = cueOf(cues, id);
    return {
      kind: 'bracket', api: 'speech', id, file: 1, take: takeName('bracket', id, 1, bt.model), model: bt.model,
      text: bracketText(cue, config), seconds: null, loop: false, type: cue.type, clip: true, planned, label: cue.name, rowLength: false,
    };
  });
  const sum = calls.reduce((t, c) => t + c.planned, 0);
  if (sum !== bt.plannedCredits) throw new Error(`the bracket test adds up to ${sum}, not elevenlabs.bracketTest.plannedCredits`);
  return calls;
}

// The row of elevenlabs.order in which the test list is bought, and the file of a cue it takes.
export const TEST_LIST = Object.freeze({ row: 1, file: 1 });

// What stands against buying the calls of the test list in a plan; null where each of them is what
// the release names (FACTS.testListRelease) and nothing else: in row 1, the one take of file 1 of a
// cue of elevenlabs.soundTest.cues, on elevenlabs.soundModel, with the length, the loop switch and
// the credits of its own row, each cue once. So no second file, no second take, no remake, no
// other model and no cue outside the list is bought as a call of the list.
export function testListFault(calls, config, cues, row) {
  const el = config.elevenlabs;
  const list = calls.filter((c) => c.kind === 'list');
  if (!list.length) return null;
  const only = `only that is released (${FACTS.testListRelease}): no call is made`;
  if (row !== TEST_LIST.row) return `the test list is bought in row ${TEST_LIST.row} of elevenlabs.order and in no other, and this is row ${row}; ${only}`;
  const seen = new Set();
  for (const c of list) {
    if (!el.soundTest.cues.includes(c.id)) return `${c.take}: ${c.id} is no cue of elevenlabs.soundTest.cues; ${only}`;
    if (c.file !== TEST_LIST.file || c.take !== takeName('list', c.id, TEST_LIST.file, el.soundModel)) return `${c.take}: it is not the one take of file ${TEST_LIST.file} of ${c.id}; ${only}`;
    if (c.api !== 'sound' || c.model !== el.soundModel) return `${c.take}: its model is not elevenlabs.soundModel; ${only}`;
    const cue = cueOf(cues, c.id);
    if (c.seconds !== cue.seconds || c.loop !== (cue.type === 'loop') || c.type !== cue.type || c.planned !== cue.credits_each) return `${c.take}: its length, its loop switch or its planned credits are not those of its row in the sound list; ${only}`;
    if (seen.has(c.id)) return `${c.take}: ${c.id} stands twice in the plan; ${only}`;
    seen.add(c.id);
  }
  return null;
}

// The test list: one take of file 1 of every cue of elevenlabs.soundTest.cues, on the model in use.
// It is bought by FACTS.testListRelease, and `testListFault` holds every call of it to that.
export function testListCalls(config, cues, promptOf) {
  const el = config.elevenlabs;
  // The planned credits of a take are the row's own count (credits_each), made at the stated price.
  const calls = el.soundTest.cues.map((id) => {
    const cue = cueOf(cues, id);
    return {
      kind: 'list', api: 'sound', id, file: TEST_LIST.file, take: takeName('list', id, TEST_LIST.file, el.soundModel), model: el.soundModel,
      text: promptOf(id, 1), seconds: cue.seconds, loop: cue.type === 'loop', type: cue.type,
      promptInfluence: el.promptInfluence, planned: cue.credits_each, label: cue.name, rowLength: true,
    };
  });
  const sum = calls.reduce((t, c) => t + c.planned, 0);
  if (sum !== el.soundTest.credits.list) throw new Error(`the test list adds up to ${sum}, not elevenlabs.soundTest.credits.list`);
  return calls;
}

// Every row of the sound list at the stated price must equal the list's own totals
// (kit/12-SOUND.md, 5: the dry run before the first paid call, U01 and U02 among them).
export function listTotals(cues) {
  const files = cues.cues.reduce((t, c) => t + c.files, 0);
  const credits = cues.cues.reduce((t, c) => t + c.credits_total, 0);
  return { cues: cues.cues.length, files, credits, equal: cues.cues.length === cues.totals.cues && files === cues.totals.files && credits === cues.totals.first_pass_credits };
}
