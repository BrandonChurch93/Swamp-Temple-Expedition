// The writing of prompts, kept apart from the buying. The words are kept in
// audio/records/prompts.json, one way of writing beside another; this file reads them, puts a
// way's ending on, and says what is wrong with a text before any call is planned with it.
import { readFileSync } from 'node:fs';
import { rootPath } from '../../../tools/lib/config.mjs';

export const PROMPTS_PATH = 'audio/records/prompts.json';
// The kit's way: kit/12-SOUND.md, 4, the paragraph that begins "The prompt.".
export const KIT_WAY = 'kit';

export function readPrompts(path = rootPath(PROMPTS_PATH)) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

// The text of one file of one cue as it would be sent, in one way of writing.
export function promptText(prompts, config, id, file = 1, way = KIT_WAY) {
  const entry = prompts.ways[way]?.cues[id];
  if (!entry) throw new Error(`no prompt is written for ${id} in the way "${way}"`);
  const body = entry.files?.[String(file)] ?? entry.body;
  if (typeof body !== 'string' || body.trim() === '') throw new Error(`the prompt of ${id}.${file} is empty`);
  return way === KIT_WAY ? `${body.trim()}, ${config.elevenlabs.promptEnding}` : body.trim();
}

// The names that stand in the kit's own lines on sound and must stand in no prompt: the project's
// name, and every run of capitalised words inside a sentence of his words on sound
// (elevenlabs.words), which is where the kit's lines name a film.
export function namesInTheKitsLines(config) {
  const names = new Set([config.name]);
  for (const words of config.elevenlabs.words) {
    const said = words.slice(words.indexOf('"') + 1);
    for (const m of said.matchAll(/(?<=[a-z,] )((?:[A-Z][a-z]{2,})(?: [A-Z][a-z]{2,})+)/g)) names.add(m[1]);
    const who = /^([A-Z][a-z]+),/.exec(words);
    if (who) names.add(who[1]);
  }
  return [...names];
}

// What is wrong with a sound-effects prompt. None when it may be sent.
export function promptFaults(text, config) {
  const el = config.elevenlabs;
  if (typeof text !== 'string' || text.trim() === '') return ['the text is empty'];
  const faults = [];
  if (text.length > el.promptMaxCharacters) faults.push(`the text is ${text.length} characters, over elevenlabs.promptMaxCharacters (${el.promptMaxCharacters})`);
  if (!text.endsWith(el.promptEnding)) faults.push('the text does not end with elevenlabs.promptEnding');
  if (/[^\x20-\x7e]/.test(text)) faults.push('the text holds a character that is not plain English text');
  faults.push(...nameFaults(text, config));
  return faults;
}

// A program cannot prove that a text names no film, studio or person. Two things it can do:
// find the names of the kit's own lines, and find any capital letter past the first character,
// since every prompt here is written in lower case and a name would bring one.
export function nameFaults(text, config) {
  const faults = [];
  const low = text.toLowerCase();
  for (const name of namesInTheKitsLines(config)) {
    // The project's name is looked for whole; a name from his words also word by word.
    const words = name === config.name ? [] : name.split(' ').filter((w) => w.length >= 5);
    for (const part of [name, ...words]) {
      if (new RegExp(`(^|[^a-z])${part.toLowerCase()}([^a-z]|$)`).test(low)) { faults.push(`the text names "${part}"`); break; }
    }
  }
  if (/[A-Z]/.test(text.slice(1))) faults.push('the text holds a capital letter past its first character, as a name would');
  return faults;
}
