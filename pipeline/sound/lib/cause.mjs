// The cause of a failed machine check, written on the take's record.
//
// Addendum 005, rule 39: a take that fails a machine check is looked into before it is ruled on,
// and its record names the cause before anything else is said of it. The part a failed take adds
// to its record holds one open line; this writes the cause in that line's place, once. The looking
// itself is done by whoever runs the command: the header of the file against the sound in it
// (channels, rate, length). Nothing here makes a call and nothing here costs a credit.
import { CAUSE_OPEN } from './records.mjs';
import { takePart } from './fix.mjs';

export const CAUSE_HEAD = '- Cause: ';
// Words that say how a take sounds. Nobody in the build can hear (addendum 005, rule 38), so a
// cause holds what was measured and never these.
export const HEARD_WORDS = /\bsounds?\s+(good|right|real|great|fine|bad|wrong|poor|nice|off)\b/i;

// What is wrong with the words of a cause. None when they may be written.
export function causeFaults(words) {
  if (typeof words !== 'string' || words.trim() === '') return ['the words of the cause are empty'];
  const faults = [];
  if (/[\r\n]/.test(words)) faults.push('the cause is one line of text');
  // Addendum 005, rule 26, read for a record as for a text that is sent: these two words are a fault of a script.
  if (/\b(undefined|null)\b/i.test(words)) faults.push('the words hold "undefined" or "null"');
  if (words.includes(CAUSE_OPEN.slice(CAUSE_HEAD.length))) faults.push('the words are the open line itself');
  if (HEARD_WORDS.test(words)) faults.push('the words say how the take sounds, and nobody in the build can hear (addendum 005, rule 38)');
  return faults;
}

// The record with the cause in the place of the take's open line. Returns { ok, text, line }, or
// { ok: false, refusal } where nothing is written: no such take, a take that failed no check, a
// cause that stands already, or words with a fault.
export function recordWithCause(text, take, words, time) {
  const no = (refusal) => ({ ok: false, refusal });
  const faults = causeFaults(words);
  if (faults.length) return no(`${faults.join('; ')}: no cause is written`);
  const part = takePart(String(text), take);
  if (!part) return no(`the record holds no take ${take}`);
  const lines = text.slice(part.start, part.end).split('\n');
  const at = lines.findIndex((l) => l.startsWith(CAUSE_HEAD));
  if (at < 0) return no(`the take ${take} failed no machine check on its record: no cause is written`);
  if (lines[at] !== CAUSE_OPEN) return no(`the record of ${take} names a cause already: this command does not write over it`);
  const line = `${CAUSE_HEAD}${words.trim()} (Written on this record ${time}, at no cost; addendum 005, rule 39.)`;
  lines[at] = line;
  return { ok: true, line, text: `${text.slice(0, part.start)}${lines.join('\n')}${text.slice(part.end)}` };
}

// The whole step, in its order. Nothing is written while the words have a fault, while the record
// holds no open line for the take, or while files are staged that are no part of this cause: a
// record changed on disk and then not committed would read as done to the next run. `ports` holds
// what touches the disk and git: exists, read, write, staged (the staged file names) and
// commitAndPush ({ ok, why }). Returns { ok, line, written, refusal }.
export function writeCause({ record, take, words, time, tryOnly = false, ports }) {
  const no = (refusal, more = {}) => ({ ok: false, written: false, refusal, ...more });
  if (!ports.exists(record)) return no(`no record stands at ${record}`);
  const res = recordWithCause(ports.read(record), take, words, time);
  if (!res.ok) return no(res.refusal);
  if (tryOnly) return { ok: true, line: res.line, written: false };
  const others = ports.staged().filter((f) => f !== record);
  if (others.length) return no(`files are staged that are no part of this cause: ${others.join(', ')}. Nothing was written`, { line: res.line });
  ports.write(record, res.text);
  const after = ports.commitAndPush({ take, record });
  return after.ok ? { ok: true, line: res.line, written: true } : { ok: false, line: res.line, written: true, refusal: after.why };
}
