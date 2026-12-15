// The types of src/build/still-path.mjs, the one rule for what the path of the first view's still may hold. The
// rule itself stands in that file alone; here stand only the shapes of what it hands out, for the type check.
export declare const STILL_PATH: RegExp;
export declare const STILL_PATH_WORDS: string;
export declare function mayBeStillPath(path: unknown): boolean;
