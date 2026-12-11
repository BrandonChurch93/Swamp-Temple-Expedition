// note n4073: the project's own build, with the copy of the public folder left out (the disk has no room for it):
// the built scripts alone, to be searched by code for a word. A scratch file under out/work, in no branch.
import { mergeConfig } from 'vite';
import base from '../wt-far2/vite.config.ts';
export default mergeConfig(base, { build: { copyPublicDir: false } });
