// The types of tools/lib/test-pools.mjs, for vitest.config.ts (tsc reads the config).
export interface TestPlace { folder: string; endings: string[]; testsAlone: boolean }
export declare const REPO_ROOT: string;
export declare const BROWSER_MODULES: string[];
export declare const TEST_PLACES: TestPlace[];
export declare function testGlobs(places?: TestPlace[]): string[];
export declare function testFiles(root?: string, places?: TestPlace[]): string[];
export declare function browserReason(file: string, options?: { root?: string; places?: TestPlace[]; modules?: string[] }): string | null;
export declare function testPools(options?: { root?: string; places?: TestPlace[]; modules?: string[] }): { all: string[]; browser: string[]; rest: string[] };
