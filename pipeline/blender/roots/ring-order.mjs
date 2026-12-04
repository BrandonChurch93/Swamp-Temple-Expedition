// Prints the names of the rings of the flooded room in the order the walk pulls them, as a list (JSON), for the bake of
// the hall of roots: the murals' paint shows that order (kit/02-SUBJECT.md, line 100; the lead's note n2400, point 4).
// The order is the walk's own and is written nowhere in this folder: this file asks the walk's table for it
// (src/scenes/flooded/system.ts, ringsOf) through vite, which reads the TypeScript as the page's build does.
//   node pipeline/blender/roots/ring-order.mjs > <a file under out/work/>    (run from the root of the repo; RECIPE.md)
// It imports no bpy; it lies on the bake branch beside the script that reads what it prints.
import { createServer } from 'vite';

const server = await createServer({ configFile: false, root: process.cwd(), logLevel: 'silent', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
try {
  const { readWalkSources } = await server.ssrLoadModule('/src/walk/sources-node.ts');
  const { makeWorld } = await server.ssrLoadModule('/src/walk/state.ts');
  const { ringsOf, system } = await server.ssrLoadModule('/src/scenes/flooded/system.ts');
  const sources = readWalkSources(process.cwd());
  const world = makeWorld(sources, [system]);
  process.stdout.write(`${JSON.stringify(ringsOf(sources, world.table).map((r) => r.part.name))}\n`);
} finally {
  await server.close();
}
