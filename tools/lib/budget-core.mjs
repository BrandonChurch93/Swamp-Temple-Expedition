// What npm run budget holds a kept measurement to (tools/budget.mjs).
//
// A measurement already in out/work/budget/budget.json is kept, and not taken again, only where the same code ran in
// the same browser on the same machine at the same frame. "The same code" is the commit the page was built from with
// its changed flag, the hash of the config the page was built with, and the hashes over tools/ and src/ as they lie in
// the working copy: the commit alone says nothing of a working copy that differs from it, and a tool that was changed
// since the last run measures in another way than the one that wrote the file.

/** The key of a run of measurements. Throws where a part of it is not known: a kept measurement is then no proof of anything. */
export function budgetKey({ hashes, code, browser, host, frame }) {
  const missing = [];
  if (!hashes || typeof hashes.commit !== 'string' || hashes.commit === '') missing.push('the commit the page was built from');
  if (!code || typeof code.tools?.sha256 !== 'string') missing.push('the hash over tools/');
  if (!code || typeof code.src?.sha256 !== 'string') missing.push('the hash over src/');
  if (typeof browser !== 'string' || browser === '') missing.push('the version of the browser');
  if (typeof host !== 'string' || host === '') missing.push('the name of the machine');
  if (!Number.isInteger(frame) || frame < 0) missing.push('the frame measured, a whole number');
  if (missing.length) throw new Error(`a run of measurements cannot be named without: ${missing.join('; ')}`);
  return [
    `${hashes.commit}${hashes.commitDirty ? '+changes' : ''}`,
    `config ${hashes.config ?? 'not named by the page'}`,
    `tools ${code.tools.sha256}`,
    `src ${code.src.sha256}`,
    browser,
    host,
    `frame ${frame}`,
  ].join('|');
}
