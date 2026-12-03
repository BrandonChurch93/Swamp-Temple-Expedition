// The folder of the repo whose files the site serves from its own root (kit/05-ARCHITECTURE.md, Folders:
// "public/ what ships"). One name, read by the build (vite.config.ts, `publicDir`) and by the drawer of built
// models (./models.ts), so that the path a scene names and the address the page asks for are cut by one word.
// It stands in a file of its own because the build reads it, and the build loads no drawing code.
export const PUBLIC_DIR = 'public';
