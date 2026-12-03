// The quality clock, as pure functions so the tests can drive it.
// Rules: kit/shared/quality-bar.md, rules 6 to 10 and 24 to 25; kit/05-ARCHITECTURE.md, The quality clock.
// The clock measures. It decides nothing: it never stops work and never calls a pass.

export const CLOCK_VERSION = 1;
export const HOURS_ADDED_WITH_NO_NUMBER = 12; // rule 25

// The kit ships kit/CLOCK.json with these keys; the clock keeps them and adds `build` and `task`.
export function newClock({ hours, pickedOn = '' }) {
  return {
    version: CLOCK_VERSION,
    quality: {
      hours, // quality.hours, as Brandon's opener and the config have it
      pickedOn,
      added: [], // rules 24 and 25: { at, hours, words }
      usedHours: 0,
      startedAt: null, // rule 8: the first scene has no placeholder left in it
      running: false, // rule 7: it runs only while the quality team is working
      buildTeamDone: false, // rule 9: half of the hours wait for this
      check: 'not reached', // the quality check, as the lead writes it: not reached, waiting, answered
    },
    lastTickAt: null,
    lastStatusAt: null,
    log: [],
  };
}

// Fills in what the clock adds to the file the kit shipped. Changes nothing that is there.
export function prepare(state) {
  if (!state.build) state.build = { phase: '0', hoursByPhase: {} };
  if (!state.task) state.task = { number: 0, startedAt: null, bootId: null };
  if (!Array.isArray(state.log)) state.log = [];
  if (!Array.isArray(state.quality.added)) state.quality.added = [];
  return state;
}

function note(state, now, what) {
  state.log.push({ at: new Date(now).toISOString(), what });
  if (state.log.length > 400) state.log.splice(0, state.log.length - 400);
}

// One tick. Adds the time since the last tick to the build time of the phase in hand, and to the
// quality time if the quality team is working. Adds nothing where the time between was not work:
// the start of a task, a restart of the machine, a gap longer than a working task leaves, a clock
// that ran backwards.
export function tick(state, { now, bootId = null, start = false, maxGapSeconds = 3600 }) {
  prepare(state);
  const t = state.task;
  const result = { addedSeconds: 0, qualitySeconds: 0, why: 'counted' };
  const last = state.lastTickAt ? Date.parse(state.lastTickAt) : null;
  const restart = (why) => {
    t.number += 1;
    t.startedAt = new Date(now).toISOString();
    result.why = why;
    note(state, now, `no time added: ${why}`);
  };
  if (start) restart('the start of a task');
  else if (last === null) restart('the first tick');
  else if (bootId !== null && t.bootId !== null && bootId !== t.bootId) restart('the machine was restarted');
  else {
    const gap = (now - last) / 1000;
    if (gap < 0) restart('the machine clock ran backwards');
    else if (gap > maxGapSeconds) restart(`a gap of ${Math.round(gap / 60)} minutes, longer than a working task leaves (${Math.round(maxGapSeconds / 60)} minutes)`);
    else {
      const phase = String(state.build.phase);
      state.build.hoursByPhase[phase] = (state.build.hoursByPhase[phase] || 0) + gap / 3600;
      result.addedSeconds = gap;
      if (state.quality.running) {
        state.quality.usedHours += gap / 3600;
        result.qualitySeconds = gap;
      }
    }
  }
  state.lastTickAt = new Date(now).toISOString();
  if (bootId !== null) t.bootId = bootId;
  return result;
}

export function setPhase(state, { now, phase }) {
  prepare(state);
  const next = String(phase);
  if (next !== String(state.build.phase)) {
    note(state, now, `build phase ${state.build.phase} -> ${next}`);
    state.build.phase = next;
  }
}

// The lead marks each status it has delivered, so the next one knows how long ago that was.
export function markStatus(state, { now }) {
  state.lastStatusAt = new Date(now).toISOString();
}

// Rule 8. The lead calls this once, when the first scene has no placeholder left in it.
export function startQuality(state, { now, why = '' }) {
  if (!state.quality.startedAt) {
    state.quality.startedAt = new Date(now).toISOString();
    note(state, now, `quality clock started${why ? `: ${why}` : ''}`);
  }
  state.quality.running = true;
}

// Rule 7. Off while the build waits for Brandon, or while the quality team is not working.
export function setQualityRunning(state, { now, running, why = '' }) {
  if (running && !state.quality.startedAt) {
    throw new Error('The quality clock has not started (rule 8). Start it with --quality-start first.');
  }
  if (state.quality.running !== running) {
    state.quality.running = running;
    note(state, now, `quality clock ${running ? 'running' : 'resting'}${why ? `: ${why}` : ''}`);
  }
}

// Rules 24 and 25. Hours are added only on Brandon's words; the lead passes them in.
export function addHours(state, { now, hours, words = '' }) {
  const n = hours === undefined || hours === null || hours === true ? HOURS_ADDED_WITH_NO_NUMBER : Number(hours);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`Hours to add must be a number above 0, got: ${hours}`);
  state.quality.added.push({ at: new Date(now).toISOString(), hours: n, words });
  note(state, now, `${n} quality hours added; the limit is now ${limitHours(state)} hours${words ? `. His words: ${words}` : ''}`);
  return n;
}

// Rule 9. The half kept back is free once the build team has finished.
export function buildTeamFinished(state, { now }) {
  if (!state.quality.buildTeamDone) {
    state.quality.buildTeamDone = true;
    state.quality.buildTeamDoneAt = new Date(now).toISOString();
    note(state, now, 'the build team has finished: the hours kept for the finished film are free');
  }
}

// The quality check, written by the lead as it stands: not reached, waiting, answered.
export function setCheck(state, { now, check }) {
  if (state.quality.check !== check) {
    note(state, now, `quality check: ${state.quality.check} -> ${check}`);
    state.quality.check = check;
  }
}

export function addedHours(state) {
  return state.quality.added.reduce((a, b) => a + Number(b.hours || 0), 0);
}

export function limitHours(state) {
  return state.quality.hours + addedHours(state);
}

export function summary(state) {
  prepare(state);
  const limit = limitHours(state);
  const used = state.quality.usedHours;
  const left = Math.max(0, limit - used);
  const keptForFilm = limit / 2; // rule 9
  const usableNow = state.quality.buildTeamDone ? left : Math.max(0, limit - keptForFilm - used);
  const buildHours = Object.values(state.build.hoursByPhase).reduce((a, b) => a + b, 0);
  return {
    limitHours: limit,
    usedHours: used,
    leftHours: left,
    keptForFilmHours: keptForFilm,
    usableNowHours: usableNow,
    usedUp: used >= limit,
    halfUsedBeforeBuildFinished: !state.quality.buildTeamDone && used >= limit - keptForFilm,
    started: Boolean(state.quality.startedAt),
    running: state.quality.running,
    check: state.quality.check,
    buildHours,
    buildHoursByPhase: { ...state.build.hoursByPhase },
  };
}

// Reads the Units table of kit/PROGRESS.md: the score of each unit as the lead wrote it there.
// The project's score is the lowest of them (rule 3). A unit with no number yet has not been judged.
export function readScores(progressText) {
  const units = [];
  const lines = progressText.split('\n');
  const head = lines.findIndex((l) => /^\|\s*Unit\s*\|\s*State\s*\|/.test(l));
  if (head < 0) return { units, judged: [], lowest: null };
  for (let i = head + 2; i < lines.length && lines[i].startsWith('|'); i += 1) {
    const cells = lines[i].split('|').slice(1, -1).map((c) => c.trim());
    const name = (cells[0].match(/`([^`]+)`/) || [null, cells[0]])[1];
    const scoreText = cells[3] || '';
    const m = scoreText.match(/^(\d+(?:\.\d+)?)/);
    units.push({ unit: name, state: cells[1] || '', scoreText, score: m ? Number(m[1]) : null });
  }
  const judged = units.filter((u) => u.score !== null);
  const lowest = judged.length ? judged.reduce((a, b) => (b.score < a.score ? b : a)) : null;
  return { units, judged, lowest };
}

const h = (x) => (Math.round(x * 10) / 10).toFixed(1);

export function plainLines(state, scores) {
  const s = summary(state);
  const lines = [];
  let stateWords;
  if (!s.started) stateWords = 'not started: it starts when the first scene has no stand-in left in it';
  else if (s.usedUp) stateWords = 'used up';
  else if (s.running) stateWords = 'running';
  else stateWords = 'resting';
  lines.push(`Quality clock: ${h(s.usedHours)} of ${h(s.limitHours)} hours used, ${h(s.leftHours)} left (${stateWords}).`);
  if (state.quality.buildTeamDone) lines.push(`The build team has finished, so all ${h(s.leftHours)} hours left are for the finished film.`);
  else lines.push(`Kept for the finished film: ${h(s.keptForFilmHours)} hours. Free before the build team has finished: ${h(s.usableNowHours)} hours.`);
  if (state.quality.added.length > 0) lines.push(`Hours added on Brandon's word: ${h(addedHours(state))} (${state.quality.added.length} time${state.quality.added.length === 1 ? '' : 's'}).`);
  if (!scores || scores.units.length === 0) lines.push('Project score: none yet. Lowest scene: none yet (no Units table found).');
  else if (!scores.lowest) lines.push(`Project score: none yet. Lowest scene: none yet (0 of ${scores.units.length} units judged).`);
  else {
    const all = scores.judged.length === scores.units.length;
    lines.push(`Project score: ${scores.lowest.score}${all ? '' : ` so far (${scores.judged.length} of ${scores.units.length} units judged)`}. Lowest scene: ${scores.lowest.unit} (${scores.lowest.scoreText}).`);
  }
  const phases = Object.entries(s.buildHoursByPhase).map(([k, v]) => `Phase ${k}: ${h(v)}`).join('; ');
  if (s.check !== 'not reached') lines.push(`Quality check: ${s.check}.`);
  lines.push(`Build time so far, measured only (build work has no hour cap): ${h(s.buildHours)} hours${phases ? ` (${phases})` : ''}.`);
  return lines;
}
