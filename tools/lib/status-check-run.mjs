// What the check of a status text reads from the repo before it runs: the template, the helpers'
// names, the branch names, the folders of the repo's root and the endings of its files.
// None of them is written into code: each is read here, by code, at the time of the check.
import { readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { isAbsolute, join } from 'node:path';
import { section } from './gate-core.mjs';
import { checkStatus, fileEndings, helperNames, tableBranches } from './status-check.mjs';

const git = (root, args) => { const r = spawnSync('git', args, { cwd: root, encoding: 'utf8' }); return r.status === 0 ? r.stdout.split('\n').filter(Boolean) : []; };

/** Everything `checkStatus` wants but the text itself. */
export function checkInputs({ config, root }) {
  const set = config.tools.status;
  const template = readFileSync(join(root, set.template), 'utf8');
  let table = '';
  try { table = section(readFileSync(join(root, set.helpers.file), 'utf8'), set.helpers.section); } catch { table = ''; }
  const refs = git(root, ['for-each-ref', '--format=%(refname:short)', 'refs/heads', 'refs/remotes']).map((r) => r.replace(/^origin\//, '')).filter((r) => r && r !== 'HEAD' && r !== 'origin');
  const branches = [...new Set([...refs, ...tableBranches(table)])];
  const tracked = git(root, ['ls-files']);
  let folders = [];
  try { folders = readdirSync(root).filter((name) => name !== '.git'); } catch { folders = []; }
  return { config, template, helpers: helperNames(table), branches, folders, endings: fileEndings(tracked, config) };
}

/** Reads the file and checks it. `file` is a path from the repo's root, or a whole path. */
export function checkStatusFile({ file, config, root }) {
  const text = readFileSync(isAbsolute(file) ? file : join(root, file), 'utf8');
  return checkStatus({ text, ...checkInputs({ config, root }) });
}
