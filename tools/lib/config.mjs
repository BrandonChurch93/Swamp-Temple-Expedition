// Reads config/showcase.json, the one place every number, id, name and path lives.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

export function rootPath(...parts) {
  return resolve(ROOT, ...parts);
}

/** Where the config lies: the one path that cannot be read from the config itself. */
export const CONFIG_FILE = 'config/showcase.json';

export function readConfig() {
  return JSON.parse(readFileSync(rootPath(CONFIG_FILE), 'utf8'));
}

// Reads the flags of a helper command: --name value, --name=value, or a bare --name (true).
export function readFlags(argv = process.argv.slice(2)) {
  const flags = {};
  const rest = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (!a.startsWith('--')) { rest.push(a); continue; }
    const eq = a.indexOf('=');
    if (eq > 0) { flags[a.slice(2, eq)] = a.slice(eq + 1); continue; }
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) { flags[a.slice(2)] = next; i += 1; } else { flags[a.slice(2)] = true; }
  }
  return { flags, rest };
}

// Times are shown in Mountain Time (kit/shared/HOUSE-RULES.md).
export function mountainTime(date = new Date()) {
  const text = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Boise', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(date);
  return `${text} MT`;
}
