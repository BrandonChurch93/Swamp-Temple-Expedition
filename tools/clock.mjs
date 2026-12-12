// npm run clock: keeps the quality clock in kit/CLOCK.json and prints, in plain words, the quality
// hours used and left, the project's score and the lowest scene.
// The score line reads two lists of kit/PROGRESS.md and keeps them apart: the Score column of the Units table, and the
// list of readings under "### Readings". A reading is never printed as a score (the lead, Dec 11, 2026, 8:37 PM MT).
// kit/05-ARCHITECTURE.md, The quality clock; kit/shared/quality-bar.md, rules 6 to 10 and 24 to 25.
//
//   npm run clock                         a tick: adds the time since the last tick
//   npm run clock -- --start              the start of a task: adds no time (rule 7)
//   npm run clock -- --phase 2            the build phase now in hand (build time is measured only)
//   npm run clock -- --quality-start      rule 8: the first scene has no stand-in left in it
//   npm run clock -- --quality on|off     rule 7: the quality team is working, or not
//   npm run clock -- --add-hours 12 --words "his words, with their date"     rules 24 and 25
//   npm run clock -- --build-finished     rule 9: the half kept for the finished film is free
//   npm run clock -- --check waiting      the quality check as it stands (the lead writes it; the clock decides nothing)
//   npm run clock -- --status             marks that a status was delivered now
//   npm run clock -- --json               also prints the numbers as JSON
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { readConfig, readFlags, rootPath, mountainTime } from './lib/config.mjs';
import {
  newClock, prepare, tick, setPhase, markStatus, startQuality, setQualityRunning, addHours, buildTeamFinished, setCheck,
  summary, readScores, plainLines,
} from './lib/clock-core.mjs';

const CLOCK_FILE = rootPath('kit', 'CLOCK.json');
const PROGRESS_FILE = rootPath('kit', 'PROGRESS.md');

function bootId() {
  try { return readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim(); } catch { return null; }
}

const { flags } = readFlags();
const config = readConfig();
const now = Date.now();
const state = prepare(existsSync(CLOCK_FILE)
  ? JSON.parse(readFileSync(CLOCK_FILE, 'utf8'))
  : newClock({ hours: config.quality.hours, pickedOn: config.quality.pickedOn }));

// A working task ticks at every status, and statuses are never further apart than
// work.statusMaxGapMinutes. Twice that with no tick means no task was running.
const maxGapSeconds = config.work.statusMaxGapMinutes * 60 * 2;
const ticked = tick(state, { now, bootId: bootId(), start: Boolean(flags.start), maxGapSeconds });

if (flags.phase !== undefined && flags.phase !== true) setPhase(state, { now, phase: flags.phase });
if (flags['quality-start']) startQuality(state, { now, why: typeof flags.why === 'string' ? flags.why : '' });
if (flags.quality === 'on' || flags.quality === 'off') {
  setQualityRunning(state, { now, running: flags.quality === 'on', why: typeof flags.why === 'string' ? flags.why : '' });
}
if (flags['add-hours'] !== undefined) addHours(state, { now, hours: flags['add-hours'], words: typeof flags.words === 'string' ? flags.words : '' });
if (flags['build-finished']) buildTeamFinished(state, { now });
if (typeof flags.check === 'string') setCheck(state, { now, check: flags.check });
if (flags.status) markStatus(state, { now });

writeFileSync(CLOCK_FILE, `${JSON.stringify(state, null, 2)}\n`);

const scores = existsSync(PROGRESS_FILE) ? readScores(readFileSync(PROGRESS_FILE, 'utf8')) : null;
const lines = plainLines(state, scores);
console.log(`Clock tick, ${mountainTime(new Date(now))}. ${ticked.why === 'counted' ? `${Math.round(ticked.addedSeconds / 60)} minutes added to the build time of Phase ${state.build.phase}${ticked.qualitySeconds ? ', and to the quality clock' : ''}.` : `No time added: ${ticked.why}.`}`);
for (const line of lines) console.log(line);
if (flags.json) console.log(JSON.stringify({ summary: summary(state), lowest: scores ? scores.lowest : null, projectScore: scores && scores.units.length > 0 && scores.judged.length === scores.units.length ? scores.lowest.score : null, lowestInHand: scores ? scores.readings.lowest : [] }, null, 2));
