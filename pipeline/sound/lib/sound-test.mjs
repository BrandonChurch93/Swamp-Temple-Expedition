// What the sound test shows beside the listening file (kit/12-SOUND.md, 9. What Brandon hears): the lists of the
// model test, of the bracket test and of the samplers by group, made from the takes that were bought and from
// nothing else. Nothing here opens an address, calls a service or buys; no bought file is changed. The videos are
// made by ./sampler.mjs from these lists.
//
// THE MODEL TEST IS BLIND. Each of its sounds was made once on each of two sound models. Which model's clip is
// marked A is picked by a seed, anew for each sound, and that pick stands in one place alone: the record
// `audio/records/model-test.md`. What is handed to the maker of the video (the `sounds`) names a cue and a letter and
// never a model or a file; what is counted of the takes (`held`) is counts alone. The pick is returned beside them
// for the record's writer, and for no one else.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sourceOf } from './fix.mjs';

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/** The two letters of a pair, in the order they play. */
export const LETTERS = Object.freeze(['A', 'B']);
/** The plain words of the two cards of a sound in the bracket test (the lead, Dec 14, 2026). */
export const BY_SPEECH_MODEL = 'Made by the speech model from words in brackets.';
export const BY_SOUND_MODEL = 'Made by the sound-effects model.';
/** The first row of the model test's record. */
export const NOT_TO_BE_READ_OUT = 'NOT TO BE READ OUT TO BRANDON, AND NOT TO BE PASSED ON IN ANY STATUS OR MAIL, BEFORE HE HAS ANSWERED REVIEW STOP 2, OR SOONER ONLY IF HE ASKS.';

/** A small seeded source of numbers from 0 up to 1: the same seed gives the same numbers on every machine. */
export function seededStream(seed) {
  if (!Number.isInteger(seed)) throw new Error('a seed is a whole number');
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Which model's clip is A, for each sound: one number of the seeded stream a sound, in the order of the list; under
 * a half the first of `models` is A, else the second. `models` holds two names and no more.
 */
export function pickOfA({ seed, cues, models }) {
  if (!Array.isArray(models) || models.length !== LETTERS.length || models[0] === models[1]) throw new Error('the model test is of two models, each with a name of its own');
  const next = seededStream(seed);
  return cues.map((cue) => { const first = next() < 1 / 2 ? 0 : 1; return { cue, A: models[first], B: models[1 - first] }; });
}

/** The name of a clip of a test as the buying named it (./plan.mjs): its test, its cue, its take and its model. */
export const clipName = (test, cue, model) => `${test === 'bracket' ? 'bracket-test' : 'model-test'}/${cue}.1.${model}`;

// One clip, held against the ledger: where it lies, its bytes and its sum, and its samples where it is there.
function clipOf({ dir, clip, config, ledgerRows, decode }) {
  const rowIndex = ledgerRows.findIndex((r) => r.cue_file === clip);
  const path = existsSync(dir) ? sourceOf(dir, clip, config) : null;
  const facts = { clip, ledgerRow: rowIndex + 1, inLedger: rowIndex !== -1 && ledgerRows[rowIndex].outcome === 'kept', found: false, bytes: null, sha256: null, seconds: null };
  if (path === null || !facts.inLedger) return { facts, sound: null };
  const bytes = readFileSync(path);
  facts.bytes = bytes.length;
  facts.sha256 = sha256(bytes);
  let sound = null;
  try { sound = decode(path); } catch { return { facts, sound: null }; }
  facts.found = true;
  facts.seconds = sound.frames / sound.sampleRate;
  facts.file = `${config.elevenlabs.sourceRepo.folders.source}/${clip}${path.slice(path.lastIndexOf('.'))}`;
  return { facts, sound };
}

const nameOf = (cues, id) => cues.cues.find((c) => c.id === id)?.name ?? id;

/**
 * The sounds of the model test in the order they play: the sounds of `elevenlabs.modelTest.sounds` in the list's
 * order, and of each first A and then B. `sounds` is what the video's maker gets: a cue, a name, a letter and the
 * samples. `pick` is for the record's writer alone. `never`: the words no card and no record of the video may hold.
 */
export function modelTestSounds({ privateDir, config, cues, ledgerRows, seed, decode }) {
  const el = config.elevenlabs;
  const dir = join(privateDir, el.sourceRepo.folders.source);
  const ids = el.modelTest.sounds.map((s) => s.cue);
  const picked = pickOfA({ seed, cues: ids, models: el.modelTest.models });
  const held = { asked: ids.length * LETTERS.length, inLedger: 0, found: 0, notFound: 0 };
  const sounds = [];
  const pick = [];
  for (const row of picked) {
    const name = nameOf(cues, row.cue);
    for (const letter of LETTERS) {
      const { facts, sound } = clipOf({ dir, clip: clipName('model', row.cue, row[letter]), config, ledgerRows, decode });
      if (facts.inLedger) held.inLedger += 1;
      if (facts.found) held.found += 1; else held.notFound += 1;
      sounds.push({ cue: row.cue, take: `${row.cue} ${letter}`, takeNumber: 1, name, mark: letter, found: facts.found, ...(facts.found ? { sound } : {}) });
      pick.push({ cue: row.cue, name, letter, model: row[letter], ...facts });
    }
  }
  return { sounds, held, pick, never: neverOf(config) };
}

/**
 * The sounds of the bracket test in the order they play: the sounds of `elevenlabs.bracketTest.sounds` in the list's
 * order, and of each first the clip the speech model made from words in brackets, then the clip of the sound-effects
 * model that `elevenlabs.soundModel` names. A card says in plain words which it is, and names no model.
 */
export function bracketTestSounds({ privateDir, config, cues, ledgerRows, decode }) {
  const el = config.elevenlabs;
  const dir = join(privateDir, el.sourceRepo.folders.source);
  const held = { asked: el.bracketTest.sounds.length * LETTERS.length, inLedger: 0, found: 0, notFound: 0 };
  const sounds = [];
  const clips = [];
  for (const cue of el.bracketTest.sounds) {
    const name = nameOf(cues, cue);
    const two = [
      { words: BY_SPEECH_MODEL, label: `${cue}, the speech model`, clip: clipName('bracket', cue, el.bracketTest.model) },
      { words: BY_SOUND_MODEL, label: `${cue}, the sound-effects model`, clip: clipName('model', cue, el.soundModel) },
    ];
    for (const one of two) {
      const { facts, sound } = clipOf({ dir, clip: one.clip, config, ledgerRows, decode });
      if (facts.inLedger) held.inLedger += 1;
      if (facts.found) held.found += 1; else held.notFound += 1;
      sounds.push({ cue, take: one.label, takeNumber: 1, name, mark: one.words, found: facts.found, ...(facts.found ? { sound } : {}) });
      clips.push({ cue, name, madeBy: one.words, ...facts });
    }
  }
  return { sounds, held, clips, never: neverOf(config) };
}

/** The words no card of these videos may hold, and no record or time list beside them: every model's name. */
export function neverOf(config) {
  const el = config.elevenlabs;
  return [...new Set([...el.modelTest.models, el.bracketTest.model, el.soundModel].map(String))];
}

/**
 * The text of `audio/records/model-test.md`: its first row says it is not to be read out; then the video, the seed
 * and the rule of the pick; then, for each sound, which model is A and which is B, with each clip's file and sum.
 */
export function modelTestRecord({ project, video, videoBytes, videoSha256, seed, seedPath, models, pick }) {
  const cues = [...new Set(pick.map((p) => p.cue))];
  const of = (cue, letter) => pick.find((p) => p.cue === cue && p.letter === letter);
  const lines = [
    NOT_TO_BE_READ_OUT,
    '',
    `# ${project}: the model test, which clip is A and which is B`,
    '',
    'kit/12-SOUND.md, 9. What Brandon hears: "Which model is A is picked by seed for each sound and written in `audio/records/model-test.md`. Which clip was which is told once he has answered Review stop 2, or sooner if he asks."',
    '',
    `- The video: \`${video}\`, ${videoBytes} bytes, SHA-256 \`${videoSha256}\`. It lies in the private sound repo and is not in this repo. Its cards, its record and its time list name a cue and a letter and no model.`,
    `- The seed: ${seed}, the config's \`${seedPath}\`.`,
    `- The rule of the pick (pipeline/sound/lib/sound-test.mjs, pickOfA): one number of the seeded stream for each sound, in the order of \`elevenlabs.modelTest.sounds\`; under a half, the first of \`elevenlabs.modelTest.models\` (\`${models[0]}\`) is A; else the second (\`${models[1]}\`) is A. The other is B.`,
    '- Nothing was bought to make the video or this record: the six clips are those of the model test, as the ledger has them.',
    '',
    '| Cue | Name | A | B |',
    '| --- | --- | --- | --- |',
    ...cues.map((cue) => `| ${cue} | ${of(cue, 'A').name} | \`${of(cue, 'A').model}\` | \`${of(cue, 'B').model}\` |`),
    '',
    '## The clips',
    '',
    ...pick.map((p) => (p.found
      ? `- ${p.cue} ${p.letter}: \`${p.file}\` in the private sound repo, ${p.bytes} bytes, SHA-256 \`${p.sha256}\`; row ${p.ledgerRow} of the calls of \`audio/LEDGER.csv\`; ${p.seconds.toFixed(2)} s.`
      : `- ${p.cue} ${p.letter}: \`${p.clip}\`: file not found, or the ledger has no kept row for it.`)),
    '',
  ];
  return lines.join('\n');
}

/**
 * The lists of the samplers by group: the takes of the test list, as `listeningSounds` of ./sampler.mjs holds them,
 * set in the groups of `sound/cues.json` (its sections), the groups in the order of the sound list and the takes of
 * a group in the order of the test list. A take that is not there, or is unlike its record, makes no list: it is
 * refused with its name. Each list is what `--sampler --list` reads.
 */
export function testSamplerLists({ sounds, cues }) {
  const missing = sounds.filter((s) => !s.found).map((s) => s.take);
  if (missing.length > 0) throw new Error(`no list is written while a take is not there or is unlike its record: ${missing.join(', ')}`);
  const sections = [];
  for (const cue of cues.cues) if (!sections.some((s) => s.section === cue.section)) sections.push({ section: cue.section, group: cue.section_name });
  const lists = [];
  for (const { section, group } of sections) {
    const own = sounds.filter((s) => cues.cues.find((c) => c.id === s.cue)?.section === section);
    if (own.length === 0) continue;
    lists.push({
      number: String(lists.length + 1).padStart(2, '0'), section, group,
      sounds: own.map((s) => ({ cue: s.cue, take: s.take, takeNumber: s.takeNumber, name: s.name, description: s.description, file: s.path, checks: s.checks, placed: s.placed, sha256: s.sha256 })),
    });
  }
  const listed = lists.reduce((n, l) => n + l.sounds.length, 0);
  if (listed !== sounds.length) throw new Error(`the lists hold ${listed} takes and ${sounds.length} were handed in: a take stands in no group of the sound list`);
  return lists;
}
