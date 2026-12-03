// The cut list of the film: its grid, its check, its frame numbers and its copy in words.
// kit/08-BUILD-ORDER.md, Phase 1, steps 3 and 4; kit/01-BRIEF.md, The film (The nine moments, Timing);
// kit/05-ARCHITECTURE.md, The helper commands (`audiomap`, `cut`, `animatic`).
// Every number, id, name and path is read from the config or from the kit's own table. This file holds none.
//
// Everything here works on a context `ctx` the caller gives, so the tests need no disk:
//   ctx.config                 the config
//   ctx.brief                  the text of kit/01-BRIEF.md (its table "The nine moments")
//   ctx.pictureSize(id)        { width, height } of the picture of keys with that id, or null
//   ctx.map                    the music map, or null: then the marked grid of `music.grid`

const MOVES = ['whole', 'push in', 'pull back', 'drift'];
const SP1 = ['before', 'action', 'state'];
const SHOT_KEYS = ['id', 'moment', 'unit', 'with', 'bridge', 'picture', 'bars', 'does', 'sp1', 'hit', 'move', 'message'];
const EPS = 1e-9;
// Where two shots in a row are drawn from one picture, the windows on the two sides of the cut may share
// at most this part of the smaller one's area, unless one of them is the picture whole: so that the cut
// reads as a cut (the lead's rule for the rough cut, Dec 2, 2026). The config has no key for it.
export const MOST_SHARED = 0.5;

// ---- The grid and the map ----------------------------------------------------------------------

/** The marked grid of `music.grid`, counted from frame 0 of the body, long enough for `seconds`. */
export function gridMap(config, seconds = config.film.bodySeconds) {
  const { bpm, beatsPerBar } = config.music.grid;
  const fps = config.film.fps;
  const beatSeconds = 60 / bpm;
  const barSeconds = beatSeconds * beatsPerBar;
  const count = Math.ceil(seconds / barSeconds - EPS) + 1;
  const bars = [];
  for (let bar = 0; bar < count; bar += 1) bars.push({ bar, seconds: bar * barSeconds, frame: Math.round(bar * barSeconds * fps) });
  return { source: 'the marked grid', file: null, bpm, beatsPerBar, fps, beatSeconds, barSeconds, framesPerBeat: beatSeconds * fps, framesPerBar: barSeconds * fps, bars, sections: [] };
}

/** Where bar line `bar` lies, in seconds, by the map; null when the map does not reach that far. */
export function barSeconds(map, bar) {
  const row = map.bars[bar];
  return row ? row.seconds : null;
}

// ---- The kit's table of the nine moments --------------------------------------------------------

/** The rows of "The nine moments" in kit/01-BRIEF.md: [{ number, words, units, pictures }]. */
export function momentsTable(briefText) {
  const rows = String(briefText || '').split('\n');
  const at = rows.findIndex((r) => /^### The nine moments\s*$/.test(r));
  if (at < 0) return [];
  let end = rows.findIndex((r, i) => i > at && /^#{2,3} /.test(r));
  if (end < 0) end = rows.length;
  const ticks = (cell) => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
  return rows.slice(at, end).map((r) => r.split('|').map((c) => c.trim())).filter((c) => c.length >= 6 && /^\d+$/.test(c[1]))
    .map((c) => ({ number: Number(c[1]), words: c[2], units: ticks(c[3]), pictures: ticks(c[4]) }));
}

/** The parts of the body in order: the nine moments and the ending, each with what the kit gives for it. */
export function partsOf(config, briefText) {
  const table = momentsTable(briefText);
  const timing = config.film.timing;
  const moments = config.film.moments;
  return timing.map((t, i) => {
    const isMoment = i < moments.length;
    // The ending is the last look from the boat: it is drawn from where the last moment is found.
    const row = table.find((r) => r.number === (isMoment ? i + 1 : moments.length)) || null;
    return { id: t.id, index: i, isMoment, words: isMoment ? moments[i] : null, seconds: t.seconds, hit: t.hit, hasHit: !/^none\b/i.test(String(t.hit)), units: row ? row.units : [], pictures: row ? row.pictures : [], tableWords: isMoment && row ? row.words : null };
  });
}

/** The units of the route that no moment names: a short bridging shot of one may sit in a neighbour's seconds. */
export function bridgeUnits(config, parts) {
  const named = new Set(parts.flatMap((p) => p.units));
  return Object.keys(config.units).filter((u) => !named.has(u));
}

// ---- A move inside a picture ---------------------------------------------------------------------

/** The window of a move at one end, in the picture's own pixels: { x, y, w, h } with x, y its left top corner. */
export function windowPx(end, size, preview) {
  const w = end.w * size.width;
  const h = w * preview.height / preview.width;
  return { x: end.x * size.width - w / 2, y: end.y * size.height - h / 2, w, h };
}

/** The largest window of the preview's shape that the picture holds, about its middle: the picture whole. */
export function wholeEnd(size, preview) {
  const w = Math.min(1, (size.height * preview.width / preview.height) / size.width);
  return { x: 0.5, y: 0.5, w };
}

/** The two ends of a shot's move, each { x, y, w } in parts of the picture. */
export function moveEnds(move, size, preview) {
  if (!move || move.kind === 'whole') { const whole = wholeEnd(size, preview); return { from: whole, to: whole }; }
  return { from: move.from, to: move.to };
}

/** The window at frame `i` of `n` of a shot: the first frame is the `from` end, the last the `to` end, even steps between. */
export function windowAt(ends, size, preview, i, n) {
  const t = n > 1 ? i / (n - 1) : 0;
  const mix = (a, b) => a + (b - a) * t;
  return windowPx({ x: mix(ends.from.x, ends.to.x), y: mix(ends.from.y, ends.to.y), w: mix(ends.from.w, ends.to.w) }, size, preview);
}

/** The part of the smaller of two windows (in the picture's own pixels) that lies inside the other. */
export function sharedPart(a, b) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  if (w <= 0 || h <= 0) return 0;
  return (w * h) / Math.min(a.w * a.h, b.w * b.h);
}

/** Whether a window is the picture whole. */
export function isWhole(win, size) {
  return win.w >= size.width - 1e-6 || win.h >= size.height - 1e-6;
}

/**
 * The windows of a shot on every one of its frames, held against the preview: the smallest one, and
 * what is wrong with any of them. `shot` carries move and frames; `size` is its picture's.
 */
export function everyWindow(shot, size, preview) {
  const ends = moveEnds(shot.move, size, preview);
  const out = { smallest: null, problems: [] };
  let small = 0; let outside = 0;
  for (let i = 0; i < shot.frames; i += 1) {
    const w = windowAt(ends, size, preview, i, shot.frames);
    if (!out.smallest || w.w < out.smallest.width) out.smallest = { frame: i, width: w.w, height: w.h };
    if (w.w < preview.width - 1e-6 || w.h < preview.height - 1e-6) small += 1;
    if (w.x < -1e-6 || w.y < -1e-6 || w.x + w.w > size.width + 1e-6 || w.y + w.h > size.height + 1e-6) outside += 1;
  }
  if (small) out.problems.push(`on ${small} of its ${shot.frames} frames the window is smaller than the preview (${preview.width} by ${preview.height}) in the picture's own pixels: the picture would be shown larger than it is`);
  if (outside) out.problems.push(`on ${outside} of its ${shot.frames} frames the window reaches outside the picture`);
  return out;
}

function moveProblems(shot, size, preview) {
  const out = [];
  const move = shot.move;
  if (!move || !MOVES.includes(move.kind)) return [`its move is none of: ${MOVES.join(', ')}`];
  if (move.kind === 'whole') { if (move.from || move.to) out.push('a picture shown whole takes no window'); return out; }
  for (const name of ['from', 'to']) {
    const e = move[name];
    if (!e || ![e.x, e.y, e.w].every((v) => typeof v === 'number' && Number.isFinite(v))) { out.push(`its move has no numbers x, y and w at "${name}"`); return out; }
    const px = windowPx(e, size, preview);
    if (px.w < preview.width - EPS || px.h < preview.height - EPS) out.push(`the window at "${name}" is ${Math.round(px.w)} by ${Math.round(px.h)} of the picture's own pixels, smaller than the preview (${preview.width} by ${preview.height}): the picture would be shown larger than it is`);
    if (px.x < -EPS || px.y < -EPS || px.x + px.w > size.width + EPS || px.y + px.h > size.height + EPS) out.push(`the window at "${name}" reaches outside the picture`);
  }
  const { from, to } = move;
  const grows = to.w - from.w;
  const still = Math.abs(to.x - from.x) < EPS && Math.abs(to.y - from.y) < EPS;
  if (move.kind === 'push in' && !(grows < -EPS)) out.push('a push in ends on a smaller window than it starts on');
  if (move.kind === 'pull back' && !(grows > EPS)) out.push('a pull back ends on a larger window than it starts on');
  if (move.kind === 'drift' && (Math.abs(grows) > EPS || still)) out.push('a drift keeps the size of its window and moves it');
  return out;
}

// ---- The check ------------------------------------------------------------------------------------

/**
 * Checks a cut list against the map and `film`. Returns { problems, checked }: `problems` is a list of
 * plain sentences, empty when the list stands; `checked` is the list with its frame numbers, or null
 * when the list cannot be timed at all.
 */
export function checkCut(list, ctx) {
  const { config } = ctx;
  const film = config.film;
  const preview = config.formats.preview;
  const fps = film.fps;
  const map = ctx.map || gridMap(config);
  const problems = [];
  const say = (text) => problems.push(text);
  if (!list || !Array.isArray(list.shots) || list.shots.length === 0) return { problems: ['the cut list holds no shots'], checked: null };
  if (preview.fps !== fps) say(`formats.preview.fps (${preview.fps}) is not film.fps (${fps})`);

  const parts = partsOf(config, ctx.brief);
  const bridges = bridgeUnits(config, parts);
  for (const p of parts) {
    if (p.isMoment && p.tableWords === null) say(`kit/01-BRIEF.md, The nine moments, has no row ${p.index + 1}`);
    else if (p.isMoment && p.tableWords !== p.words) say(`row ${p.index + 1} of The nine moments in kit/01-BRIEF.md and film.moments differ in their words`);
  }
  const partOf = new Map(parts.map((p) => [p.id, p]));
  const timingSum = parts.reduce((s, p) => s + p.seconds, 0);
  if (Math.abs(timingSum - film.bodySeconds) > EPS) say(`film.timing adds up to ${timingSum} seconds, film.bodySeconds is ${film.bodySeconds}`);

  // Each shot by itself.
  const ids = new Set();
  let ok = true;
  list.shots.forEach((shot, i) => {
    const name = `shot ${shot && shot.id ? shot.id : `number ${i + 1}`}`;
    if (!shot || typeof shot !== 'object') { say(`${name} is no entry`); ok = false; return; }
    if (typeof shot.id !== 'string' || !shot.id) say(`${name} has no id`);
    else if (ids.has(shot.id)) say(`${name}: its id is used twice`);
    ids.add(shot.id);
    for (const key of Object.keys(shot)) if (!SHOT_KEYS.includes(key)) say(`${name} has a key "${key}" that a shot does not take: cuts are hard cuts and nothing else is listed`);
    if (!Number.isInteger(shot.bars) || shot.bars < 1) { say(`${name}: its length is not a whole number of bars (${JSON.stringify(shot.bars)})`); ok = false; }
    if (!partOf.has(shot.moment)) { say(`${name}: "${shot.moment}" is no part of film.timing`); ok = false; }
    if (typeof shot.does !== 'string' || shot.does.trim().length === 0) say(`${name} does not say what the performer does`);
  });
  if (!ok) return { problems, checked: null };

  // The parts in order, each there, the ending last.
  let last = -1;
  for (const shot of list.shots) {
    const at = partOf.get(shot.moment).index;
    if (at < last) say(`shot ${shot.id} is of ${shot.moment}, after a shot of ${parts[last].id}: the moments are not in order`);
    last = Math.max(last, at);
  }
  for (const p of parts) if (!list.shots.some((s) => s.moment === p.id)) say(`no shot is of ${p.id}${p.isMoment ? `: "${p.words}"` : ''}`);

  // Bars to seconds and frames.
  const shots = [];
  let bar = 0;
  for (const shot of list.shots) {
    const from = barSeconds(map, bar); const to = barSeconds(map, bar + shot.bars);
    if (from === null || to === null) { say(`shot ${shot.id} ends on bar line ${bar + shot.bars}, and the map (${map.source}) has ${map.bars.length} bar lines: the body is longer than the map`); return { problems, checked: null }; }
    const first = Math.round(from * fps); const end = Math.round(to * fps);
    if (Math.abs(from * fps - first) > film.cutToleranceFrames + EPS) say(`shot ${shot.id} starts ${Math.abs(from * fps - first)} frames off its bar line, more than film.cutToleranceFrames`);
    shots.push({ ...shot, bar, startSeconds: from, seconds: to - from, first, last: end - 1, frames: end - first });
    bar += shot.bars;
  }
  const bodyBars = bar;
  const bodySeconds = barSeconds(map, bodyBars);
  const bodyFrames = Math.round(bodySeconds * fps);

  for (const s of shots) {
    const part = partOf.get(s.moment);
    const name = `shot ${s.id}`;
    if (s.seconds < film.minShotSeconds - EPS) say(`${name} runs ${s.seconds} seconds, under film.minShotSeconds (${film.minShotSeconds})`);
    // The unit and the picture.
    const bridge = s.bridge;
    if (bridge !== undefined && !bridges.includes(bridge)) say(`${name} is marked a bridging shot of "${bridge}", which is not a unit without a moment (${bridges.join(', ')})`);
    if (!config.units[s.unit]) say(`${name}: "${s.unit}" is no unit of the config`);
    else if (bridge !== undefined ? s.unit !== bridge : !part.units.includes(s.unit)) say(`${name}: the unit ${s.unit} is not one the kit gives for ${part.id} (${part.units.join(', ')})`);
    for (const u of s.with || []) if (!part.units.includes(u)) say(`${name}: "${u}", named beside its unit, is not one the kit gives for ${part.id}`);
    const key = config.keys[s.picture];
    if (!s.picture) say(`${name} names no picture`);
    else if (!key) say(`${name}: "${s.picture}" is no picture of keys`);
    else {
      const allowed = bridge !== undefined ? ((config.units[bridge] || {}).keys || []) : part.pictures;
      if (!allowed.includes(s.picture)) say(`${name}: the picture ${s.picture} is not one the kit gives for ${bridge !== undefined ? `the unit ${bridge}` : part.id} (${allowed.join(', ')})`);
      const size = ctx.pictureSize(s.picture);
      if (!size) say(`${name}: the file of ${s.picture} cannot be read`);
      else {
        const wrong = moveProblems(s, size, preview);
        for (const p of wrong) say(`${name}: ${p}`);
        s.size = size;
        if (wrong.length === 0) {
          const every = everyWindow(s, size, preview);
          for (const p of every.problems) say(`${name}: ${p}`);
          s.smallest = every.smallest;
        }
      }
    }
    if (s.sp1 !== undefined && !SP1.includes(s.sp1)) say(`${name}: sp1 is none of: ${SP1.join(', ')}`);
    if (s.hit !== undefined && !(Number.isInteger(s.hit.bar) && s.hit.bar >= 0 && s.hit.bar < s.bars)) say(`${name}: its hit does not land on a bar line inside the shot`);
  }

  // The parts: their lengths, their hits, the order of settled point SP1.
  const partRows = parts.map((p) => {
    const mine = shots.filter((s) => s.moment === p.id);
    const bars = mine.reduce((n, s) => n + s.bars, 0);
    const seconds = mine.reduce((n, s) => n + s.seconds, 0);
    const longestBar = mine.reduce((n, s) => Math.max(n, s.seconds / s.bars), 0);
    if (mine.length && Math.abs(seconds - p.seconds) > longestBar / 2 + EPS) say(`${p.id} runs ${seconds} seconds in ${bars} bars; film.timing gives it ${p.seconds}, and another whole number of bars is nearer`);
    const hits = mine.filter((s) => s.hit !== undefined);
    if (p.hasHit && hits.length !== 1) say(`${p.id} names ${hits.length} shots for its hit ("${p.hit}"): it lands once`);
    if (!p.hasHit && hits.length) say(`${p.id} has no hit in film.timing ("${p.hit}"), and shot ${hits[0].id} names one`);
    let seenBefore = false; let seenAction = false;
    for (const s of mine) {
      if (s.sp1 === 'before') { seenBefore = true; seenAction = false; }
      if (s.sp1 === 'action') { if (!seenBefore) say(`shot ${s.id} shows an action and no shot of ${p.id} shows the place before it (settled point SP1)`); seenAction = true; }
      if (s.sp1 === 'state') { if (!seenAction) say(`shot ${s.id} shows the picture's state and no shot of ${p.id} shows the action before it (settled point SP1)`); }
    }
    const hit = hits.length === 1 && p.hasHit ? hits[0] : null;
    const hitBar = hit ? hit.bar + hit.hit.bar : null;
    const hitSeconds = hit ? barSeconds(map, hitBar) : null;
    return { id: p.id, isMoment: p.isMoment, number: p.isMoment ? p.index + 1 : null, words: p.words, timingSeconds: p.seconds, bars, seconds, shots: mine.map((s) => s.id), hit: p.hit, hasHit: p.hasHit, hitShot: hit ? hit.id : null, hitBar, hitSeconds, hitFrame: hit ? Math.round(hitSeconds * fps) : null };
  });

  // The body and the film.
  const promptLongest = film.maxSeconds - film.bodySeconds;
  if (bodySeconds > film.bodySeconds + EPS) say(`the body runs ${bodySeconds} seconds, over film.bodySeconds (${film.bodySeconds})`);
  if (bodySeconds + promptLongest > film.maxSeconds + EPS) say(`the body with the longest prompt opening runs ${bodySeconds + promptLongest} seconds, over film.maxSeconds (${film.maxSeconds})`);
  if (shots[0].move && shots[0].move.kind === 'whole') say(`shot ${shots[0].id}, the first, holds still: something moves inside the first film.hookSeconds (${film.hookSeconds}) seconds`);

  // The prompt opening: an entry of its own, outside the body, with no frames.
  const opening = list.promptOpening;
  if (!opening) say('the list carries no entry for the prompt opening');
  else {
    if (!film.cuts.includes(opening.cut)) say(`the prompt opening names the cut "${opening.cut}", which film.cuts does not have`);
    if (opening.frames !== null) say('the prompt opening carries frames: its text is not known yet, so it has none');
  }

  // The first pick-up message: once, in the first moment, beside its thing.
  const withWords = shots.filter((s) => s.message !== undefined);
  const firstItem = config.messages.items[0];
  if (withWords.length !== 1) say(`${withWords.length} shots carry a pick-up message: the first message is shown once`);
  for (const s of withWords) {
    const m = s.message;
    if (s.moment !== parts[0].id) say(`shot ${s.id} carries the pick-up message and is of ${s.moment}: it is shown in ${parts[0].id}`);
    if (m.thing !== firstItem.thing) say(`shot ${s.id} shows the message of "${m.thing}"; the first of messages.items is "${firstItem.thing}"`);
    if (![m.x, m.y, m.height].every((v) => typeof v === 'number' && v > 0 && v < 1)) say(`shot ${s.id}: the message needs x, y and height as parts of the picture`);
    const beats = s.bars * map.beatsPerBar;
    if (!(Number.isFinite(m.fromBeat) && Number.isFinite(m.toBeat) && m.fromBeat >= 0 && m.toBeat <= beats && m.fromBeat < m.toBeat)) say(`shot ${s.id}: the message is shown from beat ${m.fromBeat} to beat ${m.toBeat}, outside the shot's ${beats} beats`);
    if (m.until !== undefined && !(typeof m.until === 'string' && m.until.trim())) say(`shot ${s.id}: the message's until is the act on which it goes, in words`);
    if (!(Number.isFinite(m.fadeBeats) && m.fadeBeats >= 0 && m.fadeBeats * 2 <= m.toBeat - m.fromBeat + EPS)) say(`shot ${s.id}: the message's fadeBeats does not fit its beats`);
    if (s.size && s.move && MOVES.includes(s.move.kind)) {
      const ends = moveEnds(s.move, s.size, preview);
      for (const e of [ends.from, ends.to]) {
        if (!e) continue;
        const px = windowPx(e, s.size, preview);
        if (m.x * s.size.width < px.x || m.x * s.size.width > px.x + px.w || m.y * s.size.height < px.y || m.y * s.size.height > px.y + px.h) say(`shot ${s.id}: the message's place is outside the window of the move`);
      }
    }
  }

  // Two shots in a row from one picture: the windows on the two sides of the cut.
  const sameCuts = [];
  for (let i = 1; i < shots.length; i += 1) {
    const a = shots[i - 1]; const b = shots[i];
    if (a.picture !== b.picture || !a.size || !a.smallest || !b.smallest) continue;
    const before = windowAt(moveEnds(a.move, a.size, preview), a.size, preview, a.frames - 1, a.frames);
    const after = windowAt(moveEnds(b.move, b.size, preview), b.size, preview, 0, b.frames);
    const whole = isWhole(before, a.size) || isWhole(after, b.size);
    const shared = sharedPart(before, after);
    if (!whole && shared > MOST_SHARED + EPS) say(`shots ${a.id} and ${b.id} are both drawn from ${a.picture}, and at the cut the smaller window has ${Math.round(shared * 100)}% of its area inside the other: more than ${Math.round(MOST_SHARED * 100)}%, and neither is the picture whole, so the cut would not read as a cut`);
    sameCuts.push({ from: a.id, to: b.id, picture: a.picture, shared, oneIsThePictureWhole: whole });
  }
  const measured = shots.filter((s) => s.smallest);
  const smallestOf = measured.length ? measured.reduce((m, s) => (s.smallest.width < m.smallest.width ? s : m)) : null;
  const partNotes = list.partNotes && typeof list.partNotes === 'object' ? list.partNotes : {};
  for (const id of Object.keys(partNotes)) if (!partOf.has(id)) say(`partNotes names "${id}", which is no part of film.timing`);

  const checked = {
    map: { source: map.source, file: map.file, bpm: map.bpm, beatsPerBar: map.beatsPerBar, barSeconds: map.barSeconds, framesPerBar: map.framesPerBar },
    fps,
    preview: { ...preview },
    body: { bars: bodyBars, seconds: bodySeconds, frames: bodyFrames, atMostSeconds: film.bodySeconds },
    promptOpening: opening ? { ...opening, longestSeconds: promptLongest, frames: null } : null,
    film: { longestSeconds: bodySeconds + promptLongest, atMostSeconds: film.maxSeconds },
    parts: partRows.map((p) => ({ ...p, note: typeof partNotes[p.id] === 'string' ? partNotes[p.id] : null })),
    windows: {
      mostShared: MOST_SHARED,
      smallest: smallestOf ? { shot: smallestOf.id, picture: smallestOf.picture, frame: smallestOf.smallest.frame, width: smallestOf.smallest.width, height: smallestOf.smallest.height } : null,
      cutsInsideOnePicture: sameCuts,
    },
    shots: shots.map((s) => {
      const key = config.keys[s.picture];
      const out = { id: s.id, moment: s.moment, unit: s.unit, with: s.with || [], bridge: s.bridge || null, picture: s.picture, pictureFile: key ? key.file : null, pictureSize: s.size || null, does: s.does, sp1: s.sp1 || null, bars: s.bars, bar: s.bar, startSeconds: s.startSeconds, seconds: s.seconds, first: s.first, last: s.last, frames: s.frames, move: s.move, hit: s.hit !== undefined ? { bar: s.bar + s.hit.bar } : null, message: null };
      if (s.message !== undefined) out.message = { ...s.message, words: firstItem.take, where: firstItem.where, look: config.messages.look };
      return out;
    }),
    notes: Array.isArray(list.notes) ? list.notes : [],
  };
  for (const p of framesProblems(checked.shots, bodyFrames)) say(p);
  return { problems, checked };
}

/** A list by frame has no gap and no overlap: each shot starts on the frame after the one before it ends. */
export function framesProblems(rows, bodyFrames = null) {
  const out = [];
  rows.forEach((r, i) => {
    const before = i === 0 ? -1 : rows[i - 1].last;
    if (!(Number.isInteger(r.first) && Number.isInteger(r.last)) || r.last < r.first) { out.push(`shot ${r.id} has no whole frames`); return; }
    if (r.first > before + 1) out.push(`a gap of ${r.first - before - 1} frames before shot ${r.id}`);
    if (r.first < before + 1) out.push(`shot ${r.id} overlaps the shot before it by ${before + 1 - r.first} frames`);
  });
  if (bodyFrames !== null && rows.length && rows[rows.length - 1].last !== bodyFrames - 1) out.push(`the last shot ends on frame ${rows[rows.length - 1].last} and the body on frame ${bodyFrames - 1}`);
  return out;
}

// ---- What is kept in cut/ --------------------------------------------------------------------------

/** The made part of cut/CUTLIST.json: the list by frame. */
export function byFrameOf(checked) {
  return {
    madeBy: 'npm run cut -- --keep',
    note: 'Made from the shots above, the map and the config. Never typed: change a shot and run the command again.',
    map: checked.map.source,
    fps: checked.fps,
    shots: checked.shots.map((s) => ({ id: s.id, bar: s.bar, first: s.first, last: s.last, frames: s.frames })),
    hits: checked.parts.filter((p) => p.hitShot).map((p) => ({ moment: p.id, shot: p.hitShot, bar: p.hitBar, frame: p.hitFrame })),
    body: { bars: checked.body.bars, frames: checked.body.frames, seconds: checked.body.seconds },
    promptOpening: { frames: null, longestSeconds: checked.promptOpening ? checked.promptOpening.longestSeconds : null },
  };
}

/** The text of cut/CUTLIST.json with its made part set anew. */
export function keptListText(list, checked) {
  const { byFrame, ...rest } = list;
  return `${JSON.stringify({ ...rest, byFrame: byFrameOf(checked) }, null, 2)}\n`;
}

const clock = (seconds) => { const whole = Math.round(seconds * 100) / 100; const m = Math.floor(whole / 60); const s = whole - m * 60; return `${m}:${s < 10 ? '0' : ''}${Number.isInteger(s) ? s : s.toFixed(2)}`; };
const num = (n) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 1000) / 1000));
const plural = (n, one, many) => `${num(n)} ${n === 1 ? one : many}`;
const pct = (v) => `${Math.round(v * 100)}%`;

function moveWords(s) {
  const m = s.move;
  if (m.kind === 'whole') return 'The picture whole, held still.';
  const side = (e) => `${pct(e.w)} of its width about a point ${pct(e.x)} across and ${pct(e.y)} down`;
  if (m.kind === 'drift') return `A slow drift: a window of ${pct(m.from.w)} of the picture's width moves from a point ${pct(m.from.x)} across and ${pct(m.from.y)} down to a point ${pct(m.to.x)} across and ${pct(m.to.y)} down.`;
  return `A slow ${m.kind}: from ${m.from.w >= 1 - EPS ? 'the picture whole' : side(m.from)} to ${m.to.w >= 1 - EPS ? 'the picture whole' : side(m.to)}.`;
}

/** The cut list in words, made from the checked list. This is the text of cut/CUES.md. */
export function cuesText(checked, config) {
  const rows = [];
  const map = checked.map;
  const say = (text = '') => rows.push(text);
  const unitName = (id) => (config.units[id] ? config.units[id].name : id);
  say('# The cut list, in words');
  say();
  say('This file is made by `npm run cut -- --keep` from `cut/CUTLIST.json`, the config and the music map. It is not edited by hand: change the list and run the command again.');
  say();
  say('## How it is timed');
  say();
  if (map.file) say(`- The cut lies on ${map.source}: ${num(map.bpm)} beats a minute, ${num(map.beatsPerBar)} beats a bar, counted from frame 0 of the body, which is the bar line of the track the map starts the body on. A bar is ${plural(map.barSeconds, 'second', 'seconds')}, which is ${plural(map.framesPerBar, 'frame', 'frames')} at ${num(checked.fps)} frames a second; where the tempo of the track changes, that is its middle bar and each bar line lies where the map found it.`);
  else say(`- There is no music file yet (\`music.file\` reads "${config.music.file}"), so the cut lies on ${map.source}: ${num(map.bpm)} beats a minute, ${num(map.beatsPerBar)} beats a bar, counted from frame 0 of the body. A bar is ${plural(map.barSeconds, 'second', 'seconds')}, which is ${plural(map.framesPerBar, 'frame', 'frames')} at ${num(checked.fps)} frames a second.`);
  say('- Every shot is a whole number of bars, so every cut falls on a bar line. Bar line 0 is frame 0 of the body. Every cut is a hard cut.');
  say(`- The body, which is the Without Prompt cut: ${plural(checked.shots.length, 'shot', 'shots')}, ${plural(checked.body.bars, 'bar', 'bars')}, ${plural(checked.body.seconds, 'second', 'seconds')} (${clock(checked.body.seconds)}), ${plural(checked.body.frames, 'frame', 'frames')}. The most it may be is ${num(checked.body.atMostSeconds)} seconds (\`film.bodySeconds\`).`);
  if (checked.promptOpening) say(`- The prompt opening stands before the body in the ${checked.promptOpening.cut} cut only. It may be at most ${plural(checked.promptOpening.longestSeconds, 'second', 'seconds')} long and has no frames yet, because its text is not known. With it the film is at most ${num(checked.film.longestSeconds)} seconds; the limit is ${num(checked.film.atMostSeconds)} (\`film.maxSeconds\`).`);
  say('- The rough cut is made from the approved pictures alone. Each shot shows one picture, whole or with one slow move inside it. Nothing is drawn on a picture; the one thing over a picture is the first pick-up message.');
  if (checked.windows.smallest) {
    const w = checked.windows.smallest;
    say(`- No picture is shown larger than it is. On every frame of every shot the window is at least ${num(checked.preview.width)} by ${num(checked.preview.height)} of the picture's own pixels, the size of the rough cut; the smallest, in shot ${w.shot}, is ${Math.round(w.width)} by ${Math.round(w.height)}.`);
  }
  if (checked.windows.cutsInsideOnePicture.length) {
    say(`- Where two shots in a row are drawn from one picture, the cut must read as a cut: at the cut the smaller window has at most ${pct(checked.windows.mostShared)} of its area inside the other, or one of the two is the picture whole. As it stands: ${checked.windows.cutsInsideOnePicture.map((c) => `${c.from} to ${c.to} ${c.oneIsThePictureWhole ? 'one is the picture whole' : pct(c.shared)}`).join('; ')}.`);
  }
  say();
  say('## The parts');
  say();
  say('| Part | Shots | Bars | Seconds | Seconds in `film.timing` | Starts at |');
  say('| --- | --- | --- | --- | --- | --- |');
  for (const p of checked.parts) {
    const first = checked.shots.find((s) => s.moment === p.id);
    say(`| ${p.isMoment ? `${p.number}. ${p.words}` : 'The ending: the last look back'} | ${p.shots.length} | ${num(p.bars)} | ${num(p.seconds)} | ${num(p.timingSeconds)} | ${first ? clock(first.startSeconds) : ''} |`);
  }
  say(`| The body | ${checked.shots.length} | ${num(checked.body.bars)} | ${num(checked.body.seconds)} | ${num(checked.parts.reduce((n, p) => n + p.timingSeconds, 0))} | 0:00 |`);
  say();
  if (checked.promptOpening) {
    say('## Before the body: the prompt opening');
    say();
    say(`${checked.promptOpening.does} At most ${plural(checked.promptOpening.longestSeconds, 'second', 'seconds')}. No frames yet.`);
    say();
  }
  for (const p of checked.parts) {
    say(`## ${p.isMoment ? `Moment ${p.number}. ${p.words}` : 'The ending: the last look back'}`);
    say();
    const diff = p.seconds - p.timingSeconds;
    say(`${plural(p.bars, 'bar', 'bars')}, ${plural(p.seconds, 'second', 'seconds')}${Math.abs(diff) > EPS ? ` (\`film.timing\` gives ${num(p.timingSeconds)}: ${num(Math.abs(diff))} ${diff < 0 ? 'less' : 'more'}, the nearest whole number of bars that keeps the body inside its limit)` : ''}.`);
    if (p.note) say(p.note);
    if (p.hitShot) say(`The hit, "${p.hit}", lands on bar line ${p.hitBar}, at ${clock(p.hitSeconds)} (frame ${p.hitFrame}), in shot ${p.hitShot}.`);
    else say(`The hit: ${p.hit}.`);
    say();
    say('| Shot | Starts | Length | Frames | Unit | Picture | What the performer does | How the picture is shown |');
    say('| --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const s of checked.shots.filter((x) => x.moment === p.id)) {
      const marks = [];
      if (s.bridge) marks.push(`A bridging shot of ${unitName(s.bridge).replace(/^The /, 'the ')}, which has no moment of its own.`);
      if (s.sp1 === 'before') marks.push('The place before the action.');
      if (s.sp1 === 'action') marks.push('The action.');
      if (s.sp1 === 'state') marks.push("The picture's state, after the action.");
      const shown = [moveWords(s)];
      if (s.message) shown.push(`The first pick-up message, "${s.message.words}", floats ${s.message.where}, ${s.message.fromBeat === 0 ? 'from the first frame of the shot' : `from beat ${num(s.message.fromBeat)} of the shot`} ${s.message.until ? `until ${s.message.until}, on beat ${num(s.message.toBeat)} of the shot` : `to beat ${num(s.message.toBeat)}`} (${s.message.look}).`);
      const units = [unitName(s.unit), ...s.with.map(unitName)].join('; ');
      say(`| ${s.id} | ${clock(s.startSeconds)} | ${plural(s.bars, 'bar', 'bars')}, ${num(s.seconds)} s | ${s.first} to ${s.last} | ${units} | \`${s.picture}\` | ${[...marks, s.does].join(' ')} | ${shown.join(' ')} |`);
    }
    say();
  }
  if (checked.notes.length) {
    say('## To know when reading it');
    say();
    for (const n of checked.notes) say(`- ${n}`);
    say();
  }
  return `${rows.join('\n').replace(/\n+$/, '')}\n`;
}

/** The name of a preview file: a pattern of `export.files` with its number put in. */
export function previewName(pattern, number) {
  if (!/^\d{2}$/.test(String(number))) throw new Error(`the number of a preview is two digits, as in --number 02; got "${number}"`);
  if (!pattern.includes('<NN>')) throw new Error(`the pattern "${pattern}" has no <NN>`);
  return pattern.replace('<NN>', String(number));
}
