// The words of rule (vi) that no typed command of the test runner may hold (the lead's rulings of Dec 15, 2026):
// the word that turns the running of files side by side on, and the words that set isolate, the order of groups,
// the pool, sequence.concurrent or maxConcurrency. Under such a word the page files, which each hold some gigabytes
// while a page is open, are no longer sure to run one at a time, or their cases one after another.
//
// The six patterns stand here alone. vitest.config.ts calls `refuseTypedWords` near its head, so a run whose own
// command holds one of the words does not start; tests/tools/pages-one-at-a-time.test.mjs reads the same six for
// the commands the tree itself holds.
//
// What is read, and what is not: the words of the process's own command, and only where that command is the
// runner's own entry. A worker of the runner, a tool, and a process that starts the runner by its function with
// settings in hand type no word here and are not read. Another config file named by the word --config is not this
// one, so nothing is refused there.

/** The six words, in either way of writing a name. The word that turns the running side by side off is none of them. */
export const RULE_SIX = Object.freeze([/--file-?parallelism\b/i, /--(?:no-)?isolate\b/i, /--sequence\.group-?order\b/i, /--pool\b/i, /--sequence\.concurrent\b/i, /--max-?concurrency\b/i]);

/** The runner's own entry as a process names it in the second place of its command: by npx, by npm, or by node and the file. */
const RUNNER_ENTRY = /(?:^|[\\/])(?:vitest(?:\.mjs|\.js|\.cmd)?|vitest[\\/]dist[\\/]cli\.js)$/i;

/** The words typed after the runner's own entry, or none where the command of the process is not the runner's. */
export function typedWordsOfTheRunner(argv = process.argv) {
  return RUNNER_ENTRY.test(String(argv[1] ?? '')) ? argv.slice(2).map(String) : [];
}

/**
 * The sentence that refuses a run for the typed `words`, with each word of the rule named as it was typed, or null
 * where none of them is such a word. Each typed word is read alone and must BEGIN with a word of the rule: a path
 * that merely holds one inside a file name is not refused.
 */
export function refusalOfTypedWords(words) {
  const held = [...words].map(String).filter((word) => RULE_SIX.some((rule) => rule.exec(word)?.index === 0));
  if (held.length === 0) return null;
  return `The typed command holds ${held.map((word) => JSON.stringify(word)).join(' and ')}, and no run starts. Not typed for a run of this tree: a word that turns the running of files side by side on, or one that sets isolate, the order of groups, the pool, sequence.concurrent or maxConcurrency (tools/lib/typed-words.mjs). Take the word out and type the command again; the word --no-file-parallelism is allowed.`;
}

/** Throws the sentence where the command of this process is the runner's own and holds a word of the rule. */
export function refuseTypedWords(argv = process.argv) {
  const sentence = refusalOfTypedWords(typedWordsOfTheRunner(argv));
  if (sentence !== null) throw new Error(sentence);
}
