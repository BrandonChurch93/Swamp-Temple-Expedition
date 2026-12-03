// Where the systems of the other folders are gathered (./contract.ts, What another folder writes).
// Each folder owns one file, `systems.ts`, that exports `systems`. A folder whose file is not there yet gives none.
import type { System } from './contract.ts';

/** The folders, in the order their systems step. */
export const SYSTEM_FOLDERS = ['scenes', 'hands', 'creatures'] as const;

const found = import.meta.glob<{ systems?: readonly System[] }>(['../scenes/systems.ts', '../hands/systems.ts', '../creatures/systems.ts'], { eager: true });

/** Every system there is, in the order they step. Two systems of one name are a fault. */
export function gatherSystems(): System[] {
  const out: System[] = [];
  for (const folder of SYSTEM_FOLDERS) {
    const file = Object.keys(found).find((path) => path.split('/').slice(-2).join('/') === `${folder}/systems.ts`);
    if (file === undefined) continue;
    const list = found[file].systems;
    if (!Array.isArray(list)) throw new Error(`src/${folder}/systems.ts exports no list named \`systems\`.`);
    out.push(...list);
  }
  return out;
}
