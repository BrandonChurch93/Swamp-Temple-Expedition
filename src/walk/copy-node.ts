// Makes the copy from disk. Node only: for the script that writes it and the test that checks it.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderCopy, SUBJECT_FILE } from './copy.ts';
import { readWalkSources } from './sources-node.ts';
import { buildWalkTable } from './table.ts';

/** Where the copy lies, from the root of the repo. */
export const COPY_FILE = 'src/walk/WALK.md';

export function makeCopy(root: string): string {
  return renderCopy(buildWalkTable(readWalkSources(root)), readFileSync(resolve(root, SUBJECT_FILE), 'utf8'));
}
