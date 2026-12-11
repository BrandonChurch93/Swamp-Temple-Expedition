// Rehearsal of tools (the deputy's note n4182): both lines on a local copy of the private tree, on the memory disk
// alone. Nothing of the private repo is written into a work tree of the public repo; the index goes to scratch too.
// The code is the branch under work and not main, so the lines' own question (lib/onmain.mjs) is answered by a port
// here; the real run asks it of origin/main.
const W = '/home/user/workspace/Swamp-Temple-Expedition/out/work/water-wt';
const { readConfig } = await import(`${W}/tools/lib/config.mjs`);
const { readCues } = await import(`${W}/pipeline/sound/lib/plan.mjs`);
const { placeCommand, packCommand } = await import(`${W}/pipeline/sound/sound.mjs`);
const config = readConfig(); const cues = readCues();
const [step, privateDir, indexPath] = process.argv.slice(2);
const ports = { privateDir, indexPath, code: { ok: true, why: '' } };
const flags = { write: process.argv.includes('--write'), weigh: process.argv.includes('--weigh') };
const res = step === 'place' ? placeCommand({ place: true, ...flags }, config, cues, ports) : packCommand({ pack: true, placeholders: true, ...flags }, config, cues, ports);
process.exitCode = res.exitCode;
