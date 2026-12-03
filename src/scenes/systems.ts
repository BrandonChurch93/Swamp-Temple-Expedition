// The systems of the scenes, for the walk (src/walk/HANDING-IN.md, 1; src/walk/systems.ts gathers this file).
// Each unit's folder owns `src/scenes/<unit>/system.ts`, which exports `system`. They are gathered here by their
// places, so that a new unit adds its own file and changes none that is shared. They step in the order of their
// folders' names, which is the same on every machine. It imports no three.js and no drawing.
import type { System } from '../walk/contract.ts';

const found = import.meta.glob<{ system?: System }>('./*/system.ts', { eager: true });

export const systems: readonly System[] = Object.keys(found).sort().map((path) => {
  const system = found[path].system;
  if (!system || typeof system.name !== 'string' || typeof system.make !== 'function' || typeof system.step !== 'function') {
    throw new Error(`src/scenes/${path.slice(2)} exports no constant named \`system\` that is a system of the walk (src/walk/contract.ts).`);
  }
  if (path.split('/')[1] !== system.name) throw new Error(`src/scenes/${path.slice(2)}: the system is named \`${system.name}\`, and its folder is not.`);
  return system;
});
