// A scratch dev server for one check of a shader in a real WebGL context (out/work/glow/check.html). Writes its cache under out/work/glow/.
import { resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..', '..', '..');
export default { root, cacheDir: resolve(root, 'out/work/glow/.vite'), publicDir: false, server: { port: 5199, strictPort: true, host: '127.0.0.1' }, clearScreen: false };
