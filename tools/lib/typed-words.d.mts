// The types of tools/lib/typed-words.mjs, for the type check of vitest.config.ts. The rule itself stands in that
// file alone; here stand only the shapes of what it hands out.
export declare const RULE_SIX: readonly RegExp[];
export declare function typedWordsOfTheRunner(argv?: readonly unknown[]): string[];
export declare function refusalOfTypedWords(words: readonly unknown[]): string | null;
export declare function refuseTypedWords(argv?: readonly unknown[]): void;
