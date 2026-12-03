// Tests of every text the command may send (pipeline/sound/lib/plan.mjs, prompts.mjs) and of the
// records under audio/records/: the shape of a bracket-test text, never an empty text, no name of
// a film, a studio or a person, and the line on the blind description on every record.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { rootPath } from '../../tools/lib/config.mjs';
import { FACTS, bracketCalls, bracketText, bracketTextFaults, cueOf, modelTestCalls, testListCalls, listTotals } from '../../pipeline/sound/lib/plan.mjs';
import { KIT_WAY, namesInTheKitsLines, nameFaults, promptFaults, promptText } from '../../pipeline/sound/lib/prompts.mjs';
import { textFaults } from '../../pipeline/sound/lib/buy.mjs';
import { RECORDS_DIR, recordPath, takeSection, promptRecord } from '../../pipeline/sound/lib/records.mjs';
import { config, cues, prompts, promptOf } from './helpers.mjs';

const el = config.elevenlabs;
const bt = el.bracketTest;
const everyCall = () => [...modelTestCalls(config, cues, promptOf), ...bracketCalls(config, cues), ...testListCalls(config, cues, promptOf)];
const written = Object.keys(prompts.ways[KIT_WAY].cues);

describe('the text of a bracket-test call', () => {
  it('is one bracket tag, one space and three full stops, all of it within the config', () => {
    const calls = bracketCalls(config, cues);
    expect(calls.map((c) => c.id)).toEqual(bt.sounds);
    for (const call of calls) {
      expect(call.text).toMatch(/^\[[^\[\]]+\] \.\.\.$/);
      expect(call.text.length).toBeLessThanOrEqual(bt.textMaxCharacters);
      expect(call.text.endsWith(FACTS.bracketTail)).toBe(true);
      expect(bracketTextFaults(call.text, cueOf(cues, call.id), config)).toEqual([]);
      expect(call.model).toBe(bt.model);
    }
  });

  it('counts the whole text, the space and the full stops among it', () => {
    const cue = cueOf(cues, bt.sounds[0]);
    const word = cue.name.toLowerCase().split(' ')[0];
    const tagOf = (length) => `[${Array.from({ length: 40 }, () => word).join(' ').slice(0, length - 2 - FACTS.bracketTail.length)}]${FACTS.bracketTail}`;
    const at = tagOf(bt.textMaxCharacters);
    expect(at.length).toBe(bt.textMaxCharacters);
    expect(bracketTextFaults(at.replace(/ \]/, 'x]'), null, config)).toEqual([]);
    const over = tagOf(bt.textMaxCharacters + 1).replace(/ \]/, 'x]');
    expect(over.length).toBe(bt.textMaxCharacters + 1);
    expect(bracketTextFaults(over, null, config).join(' ')).toMatch(/characters, over/);
  });

  it('describes the sound as the cue\'s description has it: every word of the tag is the row\'s own', () => {
    for (const id of bt.sounds) {
      const cue = cueOf(cues, id);
      const tag = /^\[(.+)\]/.exec(bracketText(cue, config))[1];
      const row = `${cue.name} ${cue.description}`.toLowerCase();
      for (const w of tag.split(/[^a-z]+/).filter(Boolean)) expect(row).toContain(w);
      // More than the name alone: words of the description are in it.
      expect(tag.length).toBeGreaterThan(cue.name.length);
      expect(tag.startsWith(cue.name.toLowerCase())).toBe(true);
    }
    const cue = cueOf(cues, bt.sounds[1]);
    expect(bracketTextFaults('[a dragon roars] ...', cue, config).join(' ')).toMatch(/words the cue's name and description do not/);
  });

  it('refuses every other shape: tags alone, two tags, a spoken word, no stops', () => {
    const cue = cueOf(cues, bt.sounds[1]);
    const name = cue.name.toLowerCase();
    for (const text of [`[${name}]`, `[${name}][${name}]`, `[${name}] [${name}] ...`, `[${name}] hello ...`, `[${name}]...`, `[${name}]  ...`, `[${name}] ..`, `${name} ...`, `[] ...`, ` [${name}] ...`]) {
      expect(bracketTextFaults(text, cue, config).length).toBeGreaterThan(0);
    }
    expect(bracketTextFaults(`[${name}] ...`, cue, config)).toEqual([]);
  });
});

describe('never an empty text', () => {
  it('no text of any call the command plans is empty, and each passes its own rules', () => {
    const calls = everyCall();
    expect(calls).toHaveLength(el.modelTest.sounds.length * el.modelTest.models.length + bt.sounds.length + el.soundTest.cues.length);
    for (const call of calls) {
      expect(typeof call.text).toBe('string');
      expect(call.text.trim().length).toBeGreaterThan(0);
      expect(textFaults(call, config, cues)).toEqual([]);
    }
  });

  it('an empty or blank text is a fault for a prompt and for a bracket text alike', () => {
    for (const text of ['', ' ', '\n', '\t \n', undefined, null, 7]) {
      expect(promptFaults(text, config)).toEqual(['the text is empty']);
      expect(bracketTextFaults(text, null, config)).toEqual(['the text is empty']);
    }
  });

  it('a cue with no prompt, or an empty one, makes no plan at all', () => {
    expect(() => promptText(prompts, config, 'no such cue')).toThrow(/no prompt is written/);
    const empty = JSON.parse(JSON.stringify(prompts));
    empty.ways[KIT_WAY].cues[el.priceTest.sound].body = '  ';
    expect(() => promptText(empty, config, el.priceTest.sound)).toThrow(/is empty/);
    expect(() => modelTestCalls(config, cues, (id, n) => promptText(empty, config, id, n))).toThrow(/is empty/);
  });
});

describe('the prompts, written the kit\'s way', () => {
  it('a prompt is written for every sound of the model test, every cue of the test list and M19', () => {
    for (const id of [...el.modelTest.sounds.map((s) => s.cue), ...el.soundTest.cues, ...Object.keys(FACTS.heldCues)]) expect(written).toContain(id);
    for (const id of written) expect(() => cueOf(cues, id)).not.toThrow();
  });

  it('each is no longer than the config allows, ends with the config\'s ending and is plain English text', () => {
    for (const id of written) {
      const cue = cueOf(cues, id);
      for (let n = 1; n <= cue.files; n += 1) {
        const text = promptText(prompts, config, id, n);
        expect(text.length).toBeLessThanOrEqual(el.promptMaxCharacters);
        expect(text.endsWith(el.promptEnding)).toBe(true);
        expect(promptFaults(text, config)).toEqual([]);
      }
    }
    expect(promptFaults(`${'a'.repeat(el.promptMaxCharacters)}, ${el.promptEnding}`, config).join(' ')).toMatch(/over elevenlabs.promptMaxCharacters/);
    expect(promptFaults('a stone door closes', config)).toContain('the text does not end with elevenlabs.promptEnding');
  });

  it('M19 follows the manager\'s words for it', () => {
    const text = promptText(prompts, config, 'M19').toLowerCase();
    // His words: "The slab sinks into the floor, and water sluices over its top once it is under the surface."
    for (const w of ['slab', 'sinks', 'floor', 'water sluices over', 'top', 'under the surface']) expect(text).toContain(w);
  });

  it('the text of M19 as it would be sent is the one written before the row was mended, byte for byte (addendum 007, rule 14)', () => {
    // The text has stood since the commit the manager read the prompts at (`274e8c4`, Dec 3, 2026):
    // this is its SHA-256, counted then and now. A change of one byte of it fails here.
    const text = promptText(prompts, config, 'M19');
    expect(createHash('sha256').update(Buffer.from(text, 'utf8')).digest('hex')).toBe('4c41a869c31dd09a930599e40246037a3fb6737f52306241caca5d35071930b1');
    // The record of the cue holds that text, whole, as the one text of the cue.
    const record = readFileSync(rootPath(recordPath('M19')), 'utf8');
    expect(record).toContain(`as it would be sent (${text.length} of ${el.promptMaxCharacters} characters): "${text}"`);
    expect(record.match(/as it would be sent/g)).toHaveLength(1);
    expect(record).toContain('None bought yet.');
  });

  it('what the build says of the row of M19 is in line with the row: the manager\'s words stand in it, and the hold waits for Brandon\'s answer', () => {
    const row = cueOf(cues, 'M19').description;
    const entry = prompts.ways[KIT_WAY].cues.M19;
    const record = readFileSync(rootPath(recordPath('M19')), 'utf8');
    // The words the note quotes are the row's own, read from the list.
    expect(entry.note).toContain(`now holds the manager's words for M19, by the manager's own edit (addendum 007, rule 14): "${row}"`);
    expect(record).toContain(`- The row's words: "${row}"`);
    expect(record).toContain(`- Note: ${entry.note}`);
    expect(record).toContain(`- Used in: nothing yet: ${FACTS.heldCues.M19}`);
    for (const words of [entry.note, entry.why, record, FACTS.heldCues.M19]) {
      expect(words).not.toMatch(/still reads|still holds|not the row's|manager's next addendum|mended by/);
      // Whatever the row once read, no word of the build quotes another description for it than the row's.
      for (const quoted of words.match(/"The slab [^"]*"/g) ?? []) expect(quoted).toBe(`"${row}"`);
    }
    expect(entry.note).toContain('held until the addendum that brings Brandon\'s answer to the sound test, and addendum 007 lifts no hold');
    // The prompt follows the row's words, which are the manager's.
    for (const w of ['slab', 'sinks', 'floor', 'water sluices over', 'top', 'under the surface']) expect(row.toLowerCase()).toContain(w);
  });

  it('the plan adds up: the three tests to the config\'s numbers, the whole list to its own totals', () => {
    const sum = (calls) => calls.reduce((t, c) => t + c.planned, 0);
    expect(sum(modelTestCalls(config, cues, promptOf))).toBe(el.soundTest.credits.modelTest);
    expect(sum(bracketCalls(config, cues))).toBe(el.soundTest.credits.bracketTest);
    expect(sum(testListCalls(config, cues, promptOf))).toBe(el.soundTest.credits.list);
    expect(sum(everyCall())).toBe(el.soundTest.credits.planned);
    expect(sum(everyCall())).toBeLessThanOrEqual(el.cap - el.heldForNotes);
    expect(listTotals(cues).equal).toBe(true);
  });
});

describe('no prompt names a film, a studio or a person', () => {
  const names = namesInTheKitsLines(config);

  it('finds the names that stand in the kit\'s own lines on sound', () => {
    // His words on sound name a film; the lines name him; the project has a name of its own.
    const said = el.words.join(' ');
    expect(names).toContain(config.name);
    expect(names.length).toBeGreaterThanOrEqual(3);
    for (const name of names) expect(`${config.name} ${said}`).toContain(name);
    const film = names.find((n) => n !== config.name && n.includes(' '));
    expect(film).toBeTruthy();
    expect(said).toContain(`think ${film}`);
  });

  it('no text the command may send holds one of them, whole or by a word of it, or any capital past its first letter', () => {
    const texts = [...everyCall().map((c) => c.text), ...written.map((id) => promptText(prompts, config, id))];
    for (const text of texts) {
      expect(nameFaults(text, config)).toEqual([]);
      for (const name of names) expect(text.toLowerCase()).not.toContain(name.toLowerCase());
      expect(text.slice(1)).not.toMatch(/[A-Z]/);
    }
  });

  it('fails a prompt that holds one, in any case of letters', () => {
    const ok = promptText(prompts, config, el.priceTest.sound);
    expect(nameFaults(ok, config)).toEqual([]);
    for (const name of names) {
      for (const shape of [name, name.toLowerCase(), name.toUpperCase()]) {
        const bad = ok.replace(', ', `, like ${shape}, `);
        expect(nameFaults(bad, config).length).toBeGreaterThan(0);
        expect(promptFaults(bad, config).length).toBeGreaterThan(0);
      }
    }
    const film = names.find((n) => n !== config.name && n.includes(' '));
    const lastWord = film.split(' ').at(-1).toLowerCase();
    expect(nameFaults(ok.replace(', ', `, in the way of ${lastWord}, `), config).length).toBeGreaterThan(0);
    // A name the kit's lines do not hold is still caught by its capital letter.
    expect(nameFaults(ok.replace(', ', ', like Some Studio, '), config).length).toBeGreaterThan(0);
  });
});

describe('the records under audio/records/', () => {
  const files = readdirSync(rootPath(RECORDS_DIR)).filter((f) => f.endsWith('.md') && /^[A-Z]\d+\.md$/.test(f));
  const line = 'not run: withdrawn by the manager, Dec 2, 2026';

  it('every cue with a prompt has a record, and every record says the blind description is not run', () => {
    expect(FACTS.blindDescription).toBe(line);
    expect(files.length).toBeGreaterThanOrEqual(written.length);
    for (const id of written) {
      expect(existsSync(rootPath(recordPath(id)))).toBe(true);
      const text = readFileSync(rootPath(recordPath(id)), 'utf8');
      expect(text).toContain(`Blind description: ${line}`);
      expect(text).toContain('Listening status: UNKNOWN');
    }
    for (const f of files) {
      const text = readFileSync(rootPath(RECORDS_DIR, f), 'utf8');
      // Once for the cue, and once more for every take the record holds. The part of a free fix is
      // no take: it tells of a mended file, and the take it mends says the line itself.
      const takes = (text.match(/^### (?!.*, free fix, ).+\n\n- What it is:/gm) || []).length;
      expect((text.match(new RegExp(`Blind description: ${line}`, 'g')) || []).length).toBe(1 + takes);
      expect(text).not.toMatch(/sounds (good|right|real|great|fine)/i);
    }
  });

  it('each record holds the text as the command would send it', () => {
    for (const id of written) {
      const text = readFileSync(rootPath(recordPath(id)), 'utf8');
      expect(text).toContain(`"${promptText(prompts, config, id)}"`);
    }
    for (const call of bracketCalls(config, cues)) {
      expect(readFileSync(rootPath(recordPath(call.id)), 'utf8')).toContain(`"${call.text}"`);
    }
    const cue = cueOf(cues, el.priceTest.sound);
    const fresh = promptRecord({ cue, config, prompts, uses: ['a test'] });
    expect(fresh).toContain(`Blind description: ${line}`);
  });

  it('the part a kept take adds says it too, with the listening status UNKNOWN, whatever the checks found', () => {
    const [call] = modelTestCalls(config, cues, promptOf);
    const base = { call, file: { container: 'a header written here', bytes: 10 }, format: el.soundFormats[0], charged: 17, total: 17, time: 'a time', config, privatePath: 'sfx/source/x.wav' };
    const pass = takeSection({ ...base, checks: { results: [{ check: 'length', pass: true, measured: 'm' }], failed: [], passed: true, turnDown: false, measured: {} } });
    const fail = takeSection({ ...base, checks: { results: [{ check: 'length', pass: false, measured: 'm' }], failed: ['length'], passed: false, turnDown: false, measured: {} } });
    for (const text of [pass, fail]) {
      expect(text).toContain(`- Blind description: ${line}.`);
      expect(text).toContain('- Listening status: UNKNOWN.');
      expect(text).toContain(`"${call.text}"`);
    }
    // A take that fails a machine check: the cause is asked for before anything else is said of it.
    expect(fail).toContain('- Cause: NOT YET LOOKED INTO.');
    expect(pass).not.toContain('Cause:');
  });
});
