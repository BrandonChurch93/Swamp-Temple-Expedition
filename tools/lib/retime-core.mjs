// The cut list from the marked grid to the real bars of a music map.
// kit/01-BRIEF.md, Timing: "each part takes the whole number of bars nearest its starting seconds, and each
// hit moves to an event the map found. Nothing is time-stretched." kit/08-BUILD-ORDER.md, Phase 1.
// Works on the list and the context the caller gives (tools/lib/cut-core.mjs), so the tests need no disk.
import { barSeconds, checkCut, gridMap, keptListText, partsOf } from './cut-core.mjs';

const EPS = 1e-9;

/** `total` whole bars over shots by their weights, none under its least. */
export function spreadBars(total, weights, least) {
  const out = [...least];
  let left = total - out.reduce((s, v) => s + v, 0);
  const sum = weights.reduce((s, v) => s + v, 0) || 1;
  while (left > 0) {
    let pick = 0; let most = -Infinity;
    weights.forEach((w, i) => { const lack = (w / sum) * total - out[i]; if (lack > most + EPS) { most = lack; pick = i; } });
    out[pick] += 1; left -= 1;
  }
  return out;
}

/** The number of the moment whose hit takes the strongest event of the track, read from the kit's own line. */
export function strongestMomentOf(briefText, pattern) {
  const m = new RegExp(pattern).exec(briefText);
  return m ? Number(m[1]) : null;
}

/**
 * Re-times a cut list on a map. `ctx` is the context of checkCut (config, brief, pictureSize); `ctx.map`, or
 * the marked grid, is the map the list lies on now. Returns { list, text, checked, problems, parts, notes }:
 * `list` is the list with its new bars, `problems` what `npm run cut` would say of it on the new map,
 * `notes` what a person has to settle. The list given is not changed.
 */
export function retimeList(list, ctx, map, { strongestPattern } = {}) {
  const { config } = ctx;
  const film = config.film;
  const before = checkCut(list, { ...ctx, map: ctx.map || gridMap(config) });
  if (!before.checked) throw new Error(`the cut list cannot be timed as it stands: ${before.problems.join('; ')}`);
  const parts = partsOf(config, ctx.brief);
  const notes = [];
  const knowsHits = map.bars.some((b) => b.hit !== undefined);
  const hitOn = (line) => Boolean(map.bars[line] && map.bars[line].hit);
  const strongest = (map.events || []).find((e) => e.strongest && Number.isInteger(e.barLine)) || null;
  const strongestNumber = strongestPattern ? strongestMomentOf(ctx.brief, strongestPattern) : null;
  const asListed = new Map(list.shots.map((s) => [s.id, s]));
  const newBars = new Map();
  const rows = [];
  let bar = 0;
  for (const p of parts) {
    const mine = before.checked.shots.filter((s) => s.moment === p.id);
    if (mine.length === 0) continue;
    if (barSeconds(map, bar + mine.length) === null) throw new Error(`the map ends at bar line ${map.bars.length - 1} (${barSeconds(map, map.bars.length - 1)} seconds), before ${p.id} is through: the track is shorter than the body. Whether whole bars are repeated or parts dropped is Brandon's to say (kit/01-BRIEF.md, Timing)`);
    // The whole number of bars nearest the part's starting seconds.
    let best = null;
    for (let k = mine.length; barSeconds(map, bar + k) !== null; k += 1) {
      const off = Math.abs(barSeconds(map, bar + k) - barSeconds(map, bar) - p.seconds);
      if (best === null || off < best.off - EPS) best = { k, off }; else if (off > best.off + EPS) break;
    }
    let n = best.k;
    let shortest = Infinity;
    for (let k = 0; k < n; k += 1) shortest = Math.min(shortest, barSeconds(map, bar + k + 1) - barSeconds(map, bar + k));
    const least = mine.map(() => Math.max(1, Math.ceil(film.minShotSeconds / shortest - EPS)));
    const leastSum = least.reduce((s, v) => s + v, 0);
    if (leastSum > n) { notes.push(`${p.id}: its ${mine.length} shots need ${leastSum} bars to be film.minShotSeconds long each; the nearest whole number of bars to its ${p.seconds} seconds is ${n}. It is given ${leastSum}: drop a shot of it or let it run long`); n = leastSum; }
    const weights = mine.map((s) => s.seconds);
    let bars = spreadBars(n, weights, least);

    // The hit: on a bar line where the map found a hit; the strongest event for the moment the kit names.
    const h = mine.findIndex((s) => asListed.get(s.id).hit !== undefined);
    let hitLine = null; let hitFound = null;
    if (h >= 0) {
      const o = asListed.get(mine[h].id).hit.bar;
      const lineWith = (list2) => bar + list2.slice(0, h).reduce((s, v) => s + v, 0) + o;
      hitLine = lineWith(bars);
      const leastBefore = least.slice(0, h).reduce((s, v) => s + v, 0);
      const leastFrom = least.slice(h).reduce((s, v) => s + v, 0);
      const lowest = bar + leastBefore + o; const highest = bar + n - Math.max(leastFrom, o + 1) + o;
      const moveTo = (line) => {
        const head = line - o - bar;
        bars = [...spreadBars(head, weights.slice(0, h), least.slice(0, h)), ...spreadBars(n - head, weights.slice(h), least.slice(h).map((v, i) => (i === 0 ? Math.max(v, o + 1) : v)))];
        hitLine = line;
      };
      const wantsStrongest = p.isMoment && strongestNumber !== null && p.index + 1 === strongestNumber;
      if (wantsStrongest && !strongest) notes.push(`${p.id}: the kit gives its hit the strongest event of the track, and the map names none`);
      if (wantsStrongest && strongest) {
        if (h > 0 && strongest.barLine >= lowest && strongest.barLine <= highest) moveTo(strongest.barLine);
        else if (strongest.barLine !== hitLine) notes.push(`${p.id}: the kit gives its hit the strongest event of the track, which is on bar line ${strongest.barLine}; the hit lands on bar line ${hitLine}, ${Math.abs(strongest.barLine - hitLine)} bar(s) ${strongest.barLine > hitLine ? 'before' : 'after'} it, and cannot reach it inside the part. Starting the body ${Math.abs(strongest.barLine - hitLine)} bar(s) ${strongest.barLine > hitLine ? 'later' : 'earlier'} in the track (--start-bar) would put it there`);
      } else if (knowsHits && !hitOn(hitLine) && h > 0) {
        let pick = null;
        for (let line = lowest; line <= highest; line += 1) if (hitOn(line) && (pick === null || Math.abs(line - hitLine) < Math.abs(pick - hitLine))) pick = line;
        if (pick !== null) moveTo(pick);
      }
      hitFound = knowsHits ? hitOn(hitLine) : null;
      if (hitFound === false) notes.push(`${p.id}: its hit ("${p.hit}") lands on bar line ${hitLine}, where the map found no hit, and no bar line it can reach inside the part has one`);
    }
    mine.forEach((s, i) => newBars.set(s.id, bars[i]));
    rows.push({ id: p.id, timingSeconds: p.seconds, barsBefore: mine.reduce((s, v) => s + v.bars, 0), bars: n, seconds: barSeconds(map, bar + n) - barSeconds(map, bar), hitLine, hitOnAFoundHit: hitFound });
    bar += n;
  }
  const next = { ...list, shots: list.shots.map((s) => ({ ...s, bars: newBars.get(s.id) })) };
  const after = checkCut(next, { ...ctx, map });
  return { list: next, text: after.checked ? keptListText(next, after.checked) : null, checked: after.checked, problems: after.problems, parts: rows, notes, strongest };
}
