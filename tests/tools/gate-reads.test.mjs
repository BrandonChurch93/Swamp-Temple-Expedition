// Tests of the reads the gate's lines ask for (the lead's ruling GC-17, point 5 (a), Dec 14, 2026; the reader's small
// word). Under `--no-machine` the door of tools/lib/gate-core.mjs lets a command through by its name alone: git and
// ffprobe (NOT_RUN.reads). A name says nothing of what the command does: git can write as well as read. So this file
// names every call the three libraries of the gate make through `ctx.run`, and holds each call to git to a word of git
// that reads and each call to ffprobe to one that writes no file. A call that names its command or its word of git by
// a value and not by plain letters is a fault too, since it cannot be read here.
// THE LIMIT, said plainly: the word is judged, and the few options named below. What is handed in after the word (an
// id, a path, a list of paths) is not judged. `git status` is counted a read: it changes no file of the tree and no
// commit, though git may write its own index file anew while it reads.
// Nothing here starts a command or the gate: the three files are read as text.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { rootPath } from '../../tools/lib/config.mjs';
import { NOT_RUN } from '../../tools/lib/gate-core.mjs';

const LIBS = ['tools/lib/gate-core.mjs', 'tools/lib/gate-later.mjs', 'tools/lib/gate-seven.mjs'];
/** The words of git that read. `remote` reads only with `get-url` after it. */
const GIT_READS = ['cat-file', 'diff', 'log', 'ls-files', 'ls-tree', 'merge-base', 'remote', 'rev-list', 'rev-parse', 'show', 'status'];
/** The one call that names no command by letters: the door itself, which hands on what a line asked for after it has read the name. */
const DOOR = '    if (NOT_RUN.reads.includes(cmd)) return ctx.run(cmd, args);';

/** The text of a list `[ ... ]` that opens at `at`, with its brackets; null where it does not close. Brackets inside a string count for nothing. */
function listAt(text, at) {
  let depth = 0; let quote = null;
  for (let i = at; i < text.length; i += 1) {
    const c = text[i];
    if (quote) { if (c === '\\') i += 1; else if (c === quote) quote = null; continue; }
    if (c === '\'' || c === '"' || c === '`') { quote = c; continue; }
    if (c === '[' || c === '(' || c === '{') depth += 1;
    if (c === ']' || c === ')' || c === '}') { depth -= 1; if (depth === 0) return text.slice(at, i + 1); }
  }
  return null;
}

/** The things of a list, cut at its own commas: plain letters come out as { word }, anything else as { value }. */
function thingsOf(list) {
  const out = []; let depth = 0; let quote = null; let from = 1;
  const push = (to) => { const t = list.slice(from, to).trim(); if (t) out.push(/^'[^'\\]*'$/.test(t) ? { word: t.slice(1, -1) } : { value: t }); };
  for (let i = 1; i < list.length - 1; i += 1) {
    const c = list[i];
    if (quote) { if (c === '\\') i += 1; else if (c === quote) quote = null; continue; }
    if (c === '\'' || c === '"' || c === '`') { quote = c; continue; }
    if (c === '[' || c === '(' || c === '{') depth += 1;
    if (c === ']' || c === ')' || c === '}') depth -= 1;
    if (c === ',' && depth === 0) { push(i); from = i + 1; }
  }
  push(list.length - 1);
  return out;
}

/** Every call through `ctx.run` in a source, comment rows left out: { row, cmd, things } where the command stands in plain letters, else { row, text }. */
function callsOf(source) {
  const rows = source.split('\n');
  const code = rows.map((row) => (/^\s*(\/\/|\*|\/\*)/.test(row) ? '' : row)).join('\n');
  const calls = [];
  for (const m of code.matchAll(/\b(?:ctx|context)\.run\(/g)) {
    const row = code.slice(0, m.index).split('\n').length;
    const rest = code.slice(m.index + m[0].length);
    const named = /^\s*'([^'\\]+)'\s*,\s*/.exec(rest);
    const list = named && rest[named[0].length] === '[' ? listAt(rest, named[0].length) : null;
    if (!named || list === null) calls.push({ row, text: rows[row - 1] });
    else calls.push({ row, cmd: named[1], things: thingsOf(list) });
  }
  return { calls, code };
}

/** The faults of a source by name: every call that is no read where the door would let it through. */
function faultsOf(source, name, reads = NOT_RUN.reads) {
  const faults = [];
  const { calls, code } = callsOf(source);
  if (/\bchild_process\b/.test(code)) faults.push(`${name} reaches for child_process: a command is started through ctx.run alone`);
  if (/\b(?:ctx|context)\.run\b(?!\()/.test(code)) faults.push(`${name} hands ctx.run on without calling it: such a call cannot be read here`);
  for (const call of calls) {
    const at = `${name}, row ${call.row}`;
    if (call.cmd === undefined) { if (call.text !== DOOR) faults.push(`${at}: a call that does not name its command and its list in plain letters`); continue; }
    if (!reads.includes(call.cmd)) continue; // The door stops it under the flag: it is no read and is not let through.
    const words = call.things;
    if (call.cmd === 'git') {
      const first = words[0]?.word === '-C' ? 2 : 0;
      const word = words[first]?.word;
      if (word === undefined) faults.push(`${at}: git is called with a word that is no plain letters`);
      else if (!GIT_READS.includes(word)) faults.push(`${at}: git ${word} is no read`);
      else if (word === 'remote' && words[first + 1]?.word !== 'get-url') faults.push(`${at}: git remote reads only with get-url after it`);
      if (words.some((t) => t.word !== undefined && /^--output\b/.test(t.word))) faults.push(`${at}: git is told to write a file (--output)`);
    } else if (call.cmd === 'ffprobe') {
      if (words.some((t) => t.word === '-o')) faults.push(`${at}: ffprobe is told to write a file (-o)`);
    } else faults.push(`${at}: ${call.cmd} is let through by the door and this file holds no rule for it`);
  }
  return faults;
}

const sources = LIBS.map((name) => ({ name, source: readFileSync(rootPath(name), 'utf8') }));

describe('the commands the gate\'s lines ask for through the door of --no-machine', () => {
  it('names every call to git in the three libraries as a read, and every call to ffprobe as one that writes no file', () => {
    expect(NOT_RUN.reads).toEqual(['git', 'ffprobe']);
    for (const { name, source } of sources) expect(faultsOf(source, name)).toEqual([]);
    const calls = sources.flatMap(({ name, source }) => callsOf(source).calls.map((call) => ({ name, ...call })));
    // Each library asks git for something, so a parse that found nothing would show; the words found are all of the list.
    for (const { name } of sources) expect(calls.filter((c) => c.name === name && c.cmd === 'git').length).toBeGreaterThan(0);
    const wordOf = (c) => c.things[c.things[0]?.word === '-C' ? 2 : 0].word;
    expect([...new Set(calls.filter((c) => c.cmd === 'git').map(wordOf))].sort().filter((w) => !GIT_READS.includes(w))).toEqual([]);
    expect(calls.filter((c) => c.cmd === 'ffprobe').length).toBeGreaterThan(0);
    // The one call with no command in plain letters is the door's own, once, in the gate's core.
    expect(calls.filter((c) => c.cmd === undefined).map((c) => [c.name, c.text])).toEqual([[LIBS[0], DOOR]]);
  });

  it('is caught by this check: a word of git that writes, a word that cannot be read, a file written, a command started beside the door', () => {
    const of = (text) => faultsOf(text, 'x');
    expect(of('const a = ctx.run(\'git\', [\'ls-files\', \'-z\']);')).toEqual([]);
    expect(of('const a = ctx.run(\'git\', [\'-C\', repo.path, \'remote\', \'get-url\', \'origin\']);')).toEqual([]);
    expect(of('const a = ctx.run(\'npm\', [\'run\', \'build\']);')).toEqual([]);
    expect(of('// ctx.run(\'git\', [\'push\'])\nconst a = 1;')).toEqual([]);
    expect(of('const a = ctx.run(\'git\', [\'push\', \'origin\', \'main\']);')).toEqual(['x, row 1: git push is no read']);
    expect(of('\nconst a = ctx.run(\'git\', [\'-C\', repo.path, \'commit\', \'-m\', \'x\']);')).toEqual(['x, row 2: git commit is no read']);
    expect(of('const a = ctx.run(\'git\', [\'remote\', \'add\', \'x\', url]);')).toEqual(['x, row 1: git remote reads only with get-url after it']);
    expect(of('const a = ctx.run(\'git\', [word, \'-z\']);')).toEqual(['x, row 1: git is called with a word that is no plain letters']);
    expect(of('const a = ctx.run(\'git\', [`${word}`]);')).toEqual(['x, row 1: git is called with a word that is no plain letters']);
    expect(of('const a = ctx.run(\'git\', [\'-C\', path, ...rest]);')).toEqual(['x, row 1: git is called with a word that is no plain letters']);
    expect(of('const a = ctx.run(\'git\', args);')).toEqual(['x, row 1: a call that does not name its command and its list in plain letters']);
    expect(of('const a = ctx.run(cmd, [\'ls-files\']);')).toEqual(['x, row 1: a call that does not name its command and its list in plain letters']);
    expect(of('const a = context.run(tool, list);')).toEqual(['x, row 1: a call that does not name its command and its list in plain letters']);
    expect(of('const a = ctx.run(\'git\', [\'diff\', \'--output=kit/PROGRESS.md\', \'HEAD\']);')).toEqual(['x, row 1: git is told to write a file (--output)']);
    expect(of('const a = ctx.run(\'ffprobe\', [\'-v\', \'error\', \'-o\', \'a.json\', file]);')).toEqual(['x, row 1: ffprobe is told to write a file (-o)']);
    expect(of('const run = ctx.run;\nrun(\'git\', [\'push\']);')).toEqual(['x hands ctx.run on without calling it: such a call cannot be read here']);
    expect(of('import { spawnSync } from \'node:child_process\';')).toEqual(['x reaches for child_process: a command is started through ctx.run alone']);
    expect(faultsOf('const a = ctx.run(\'tar\', [\'-x\']);', 'x', ['git', 'ffprobe', 'tar'])).toEqual(['x, row 1: tar is let through by the door and this file holds no rule for it']);
    // On the libraries themselves: one read of each turned into a write is named by its row.
    for (const { name, source } of sources) {
      const turned = source.replace(/ctx\.run\('git', \['(?:ls-files|cat-file)'/, 'ctx.run(\'git\', [\'update-ref\'');
      expect(turned).not.toBe(source);
      const faults = faultsOf(turned, name);
      expect(faults.length).toBe(1);
      expect(faults[0]).toMatch(new RegExp(`^${name.replace(/[.]/g, '\\.')}, row \\d+: git update-ref is no read$`));
    }
    // The door's row taken out of its place, or written another way, is named.
    const [core] = sources;
    expect(faultsOf(core.source.replace(DOOR, '    return ctx.run(cmd, args);'), core.name)).toEqual([expect.stringMatching(/: a call that does not name its command and its list in plain letters$/)]);
  });
});
