// The records under audio/records/: one file a cue, text only. Its head and its prompts are written
// at no cost; each take that is kept adds a part of its own at the end (kit/12-SOUND.md, 4).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { FACTS, bracketText } from './plan.mjs';
import { KIT_WAY, promptFaults, promptText } from './prompts.mjs';

export const RECORDS_DIR = 'audio/records';
export const TAKES_HEAD = '## Takes';
const NO_TAKES = 'None bought yet.';
// The line a take that failed a machine check carries until its cause is written (addendum 005, rule 39).
export const CAUSE_OPEN = '- Cause: NOT YET LOOKED INTO.';

export const recordPath = (id) => `${RECORDS_DIR}/${id}.md`;

// The head of a cue's record and its prompts, as text.
export function promptRecord({ cue, config, prompts, uses }) {
  const el = config.elevenlabs;
  const way = prompts.ways[KIT_WAY];
  const entry = way.cues[cue.id];
  const lines = [
    `# ${cue.id} · ${cue.name}`,
    '',
    `- The row, read from \`${el.list.file}\`, which the build never edits: group ${cue.section} (${cue.section_name}), \`${cue.type}\`, ${cue.seconds} s, ${cue.files} file${cue.files === 1 ? '' : 's'}, ${cue.priority}.`,
    `- The row's words: "${cue.description || '(the row has a name and no description)'}"`,
    `- Used in: ${uses.join('; ')}.`,
    `- Listening status: UNKNOWN. Nobody in the build can hear; how it sounds is Brandon's to say (\`kit/12-SOUND.md\`, 6).`,
    `- Blind description: ${FACTS.blindDescription}.`,
  ];
  if (entry.note) lines.push(`- Note: ${entry.note}`);
  lines.push('', '## Prompts', '', `### The kit's way (\`kit/12-SOUND.md\`, 4, "The prompt."), \`prompt_influence\` ${el.promptInfluence}`, '');
  const files = entry.files ? Object.keys(entry.files) : ['1'];
  for (const n of files) {
    const text = promptText(prompts, config, cue.id, n);
    const faults = promptFaults(text, config);
    lines.push(`- File ${n}, as it would be sent (${text.length} of ${el.promptMaxCharacters} characters): "${text}"`);
    if (faults.length) lines.push(`  - FAULT: ${faults.join('; ')}`);
  }
  if (!entry.files && cue.files > 1) lines.push(`- The ${cue.files} files of this row share this prompt until each file's own is written, before row 2 of \`elevenlabs.order\`.`);
  lines.push(`- Written ${way.written}, at no cost. ${entry.why ? `Why these words: ${entry.why}` : ''}`.trim());
  if (el.bracketTest.sounds.includes(cue.id)) {
    const text = bracketText(cue, config);
    lines.push('', `### The bracket test, on \`${el.bracketTest.model}\``, '',
      `- As it would be sent (${text.length} of ${el.bracketTest.textMaxCharacters} characters): "${text}"`,
      '- One bracket tag made of the row\'s own name and description, one space and three full stops, written by code (the manager\'s call of Dec 2, 2026, 11:31 PM MT).');
  }
  lines.push('', TAKES_HEAD, '', NO_TAKES, '');
  return lines.join('\n');
}

// Writes a cue's record anew and keeps the takes it already holds.
export function writePromptRecord(path, text) {
  let takes = null;
  if (existsSync(path)) {
    const old = readFileSync(path, 'utf8');
    const at = old.indexOf(`\n${TAKES_HEAD}\n`);
    if (at >= 0) takes = old.slice(at + 1);
  }
  const out = takes && !takes.includes(NO_TAKES) ? `${text.slice(0, text.indexOf(`${TAKES_HEAD}\n`))}${takes}` : text;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, out);
}

// The part of a record one kept take adds.
export function takeSection({ call, file, checks, format, charged, total, time, config, privatePath, status }) {
  const el = config.elevenlabs;
  const settings = call.api === 'speech'
    ? `voice: ${el.bracketTest.voice}; no length is asked of a speech model; output format \`${format}\``
    : `${call.seconds} s asked; loop switch ${call.loop ? 'on' : 'off'}; \`prompt_influence\` ${call.promptInfluence}; output format \`${format}\``;
  const lines = [
    `### ${call.take}, ${time}`,
    '',
    `- What it is: ${call.kind === 'price' ? 'the price test, which is the model test\'s own clip of this sound on this model' : call.kind === 'model' ? 'a clip of the model test' : call.kind === 'bracket' ? 'a clip of the bracket test; it is heard in the sound test and nowhere else, and it never ships' : 'file 1 of this cue, a take of the test list'}.`,
    `- Tool and model: ElevenLabs ${call.api === 'speech' ? 'text to speech' : 'sound effects'}, \`${call.model}\`.`,
    `- The text as sent: "${call.text}"`,
    `- Settings: ${settings}.`,
    ...(Number.isInteger(status) ? [`- The answer of the call: HTTP ${status}, as the service's own first line has it.`] : []),
    `- Credits charged, as the ledger has them: ${charged}. Running total after it: ${total}.`,
    `- The file: \`${privatePath}\` in the private sound repo; ${file.container}; ${file.bytes} bytes. It is not in this repo.`,
    `- MEASURED: length ${checks.measured.seconds ?? 'none'} s, ${checks.measured.channels ?? '?'} channel(s) at ${checks.measured.sampleRate ?? '?'} Hz; sample peak ${checks.measured.peakDb ?? 'none'} dB; loudness (measured on its samples, RMS) ${checks.measured.loudnessRmsDb ?? 'none'} dB.`,
    '- The machine checks (`kit/12-SOUND.md`, 6):',
    ...checks.results.map((r) => `  - ${r.check}: ${r.pass === null ? 'NOT CHECKED' : r.pass ? 'pass' : 'FAIL'}. MEASURED: ${r.measured}.`),
    `- Result of the machine checks: ${checks.passed ? 'all passed' : `FAILED (${checks.failed.join(', ')}). The cause is looked into before anything else is said of this take: see "Cause" below`}.`,
  ];
  if (call.kind === 'bracket') lines.push('- A clip of the bracket test is kept as it comes and is never made again (addendum 005, rule 33): no check on it leads to a remake, and the loop checks are not run on it, for it is no loop file.');
  if (!checks.passed) lines.push(CAUSE_OPEN);
  const c = config.elevenlabs.checks;
  if (checks.turnDown) lines.push(`- Free fix that is due: its peak is over \`mix.truePeakMaxDb\` and it is not clipped, so it is turned down at no cost to \`elevenlabs.checks.turnDownToPeakDb\` (${c.turnDownToPeakDb} dB) before it is kept for the world. That is no failed take.`);
  if (checks.failed.length === 1 && checks.failed[0] === 'not silent') lines.push(`- Free fix that is due: it fails only because its peak is under \`elevenlabs.checks.peakMinDb\`, so it is turned up at no cost to \`elevenlabs.checks.turnUpToPeakDb\` (${c.turnUpToPeakDb} dB), which the check names as ${checks.measured.turnUpDb} dB above its peak, checked again, and kept if it then passes (addendum 005, rule 30). No remake is bought for it.`);
  lines.push(
    '- Free fix: none.',
    `- Blind description: ${FACTS.blindDescription}.`,
    '- Listening status: UNKNOWN.',
    '',
  );
  return lines.join('\n');
}

// Adds a take's part at the end of its cue's record.
export function addTake(path, section) {
  const old = existsSync(path) ? readFileSync(path, 'utf8') : `${TAKES_HEAD}\n\n`;
  const base = old.replace(`${NO_TAKES}\n`, '');
  writeFileSync(path, `${base.endsWith('\n') ? base : `${base}\n`}${base.endsWith('\n\n') ? '' : '\n'}${section}`);
}

// The row a kept file gets in ASSETS.md: added at the end of the ElevenLabs part, no other line touched.
export function addAssetsRow(text, row) {
  const start = text.indexOf('\n### ElevenLabs\n');
  if (start < 0) throw new Error('ASSETS.md has no ElevenLabs part');
  const next = text.indexOf('\n### ', start + 1);
  const end = next < 0 ? text.length : next;
  const part = text.slice(start, end).replace(/\n+$/, '');
  return `${text.slice(0, start)}${part}\n${row}\n${text.slice(end)}`;
}
