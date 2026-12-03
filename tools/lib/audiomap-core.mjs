// The build's own mapper of a music file: its tempo, its bars, its hits and its sections, found in the
// samples and never assumed. kit/08-BUILD-ORDER.md, Phase 1 ("When his music file arrives"); kit/01-BRIEF.md,
// Timing; kit/05-ARCHITECTURE.md, The helper commands (`audiomap`).
// The film's map is made by the beat-sync skill's script where its environment exists (tools/lib/audiomap-run.mjs);
// this mapper is what `npm run audiomap` falls back on, so that the command works by itself.
// Everything here works on samples and plain objects the caller gives, so the tests need no disk. Every
// setting is a key of `tools.audiomap.own` in the config, handed in as `d`. This file holds none.

const TAU = Math.PI * 2;
const round6 = (v) => Math.round(v * 1e6) / 1e6;
const round2 = (v) => Math.round(v * 100) / 100;
const median = (list) => { const s = [...list].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// ---- Loudness ----------------------------------------------------------------------------------

/** The loudness of the track in short steps, in dB: the whole signal, its low part and the rest. */
export function envelopes(samples, rate, d) {
  const hop = Math.max(1, Math.round(rate * d.hopSeconds));
  const n = Math.floor(samples.length / hop);
  const a = 1 - Math.exp(-TAU * d.lowHz / rate);
  const full = new Float64Array(n); const low = new Float64Array(n); const high = new Float64Array(n);
  let l1 = 0; let l2 = 0;
  for (let i = 0; i < n; i += 1) {
    let f = 0; let l = 0; let h = 0;
    for (let s = i * hop; s < (i + 1) * hop; s += 1) {
      const x = samples[s];
      l1 += a * (x - l1); l2 += a * (l1 - l2);
      f += x * x; l += l2 * l2; h += (x - l2) * (x - l2);
    }
    full[i] = 10 * Math.log10(f / hop + 1e-12); low[i] = 10 * Math.log10(l / hop + 1e-12); high[i] = 10 * Math.log10(h / hop + 1e-12);
  }
  return { hop, n, hopSeconds: hop / rate, full, low, high };
}

/** How far the loudness of each step stands over the steps just before it, in dB, never under 0. */
export function risesOf(db, n, d, hopSeconds) {
  let peak = -Infinity;
  for (let i = 0; i < n; i += 1) peak = Math.max(peak, db[i]);
  const floor = peak - d.floorDb;
  const back = Math.max(1, Math.round(d.lookBackSeconds / hopSeconds));
  const rise = new Float64Array(n);
  for (let i = 0; i < n; i += 1) {
    let before = floor;
    for (let j = Math.max(0, i - back); j < i; j += 1) before = Math.max(before, db[j]);
    rise[i] = Math.max(0, Math.max(db[i], floor) - before);
  }
  return { rise, peak, floor, back };
}

// ---- Hits --------------------------------------------------------------------------------------

/**
 * The hits of the track: every place where the low part or the rest rises by `riseDb` or more. Each has
 * its time to the sample, its loudness, and whether its weight is low, high or both.
 */
export function findOnsets(samples, rate, env, d) {
  const { hop, n, hopSeconds } = env;
  const gap = Math.max(1, Math.round(d.minGapSeconds / hopSeconds));
  const found = [];
  for (const band of ['low', 'high']) {
    const { rise, back } = risesOf(env[band], n, d, hopSeconds);
    for (let i = 0; i < n; i += 1) {
      if (rise[i] < d.riseDb) continue;
      let top = true;
      for (let j = Math.max(0, i - gap); j <= Math.min(n - 1, i + gap) && top; j += 1) if (j !== i && (rise[j] > rise[i] || (rise[j] === rise[i] && j < i))) top = false;
      if (!top) continue;
      // The first sample of the rise: the first that reaches `attackPart` of the peak that follows.
      const from = Math.max(0, (i - 1) * hop); const to = Math.min(samples.length, (i + back) * hop);
      let peak = 0;
      for (let s = from; s < to; s += 1) peak = Math.max(peak, Math.abs(samples[s]));
      let at = i * hop;
      for (let s = from; s < to; s += 1) if (Math.abs(samples[s]) >= peak * d.attackPart) { at = s; break; }
      const loudnessIn = (db) => { let m = -Infinity; for (let j = i; j < Math.min(n, i + back); j += 1) m = Math.max(m, db[j]); return m; };
      found.push({ t: at / rate, rise: rise[i], full: loudnessIn(env.full), low: loudnessIn(env.low), high: loudnessIn(env.high) });
    }
  }
  found.sort((p, q) => p.t - q.t);
  const merged = [];
  for (const f of found) {
    const last = merged[merged.length - 1];
    if (last && f.t - last.t < d.minGapSeconds) { last.rise = Math.max(last.rise, f.rise); last.full = Math.max(last.full, f.full); last.low = Math.max(last.low, f.low); last.high = Math.max(last.high, f.high); } else merged.push({ ...f });
  }
  if (merged.length === 0) return [];
  const loudest = merged.reduce((m, o) => Math.max(m, o.full), -Infinity);
  return merged.filter((o) => o.full >= loudest - d.floorDb).map((o) => ({
    t: o.t, loudnessDb: o.full, w: 10 ** ((o.full - loudest) / 20),
    low: o.low >= o.full - d.bandWithinDb, high: o.high >= o.full - d.bandWithinDb,
  }));
}

// ---- Tempo -------------------------------------------------------------------------------------

/** How well the hits between `from` and `to` lie on a grid of period `period`: 1 when every one does. */
function gridScore(onsets, from, to, period) {
  let re = 0; let im = 0; let sum = 0;
  for (const o of onsets) {
    if (o.t < from || o.t > to) continue;
    const ph = TAU * (o.t - from) / period;
    re += o.w * Math.cos(ph); im += o.w * Math.sin(ph); sum += o.w;
  }
  if (sum === 0) return { score: 0, phase: 0 };
  return { score: Math.hypot(re, im) / sum, phase: from + (((Math.atan2(im, re) / TAU) * period) % period + period) % period };
}

/**
 * The beat of the hits between `from` and `to`: the slowest tempo of `bpmFrom`..`bpmTo` on whose grid they
 * lie nearly as well as on the best one (a grid twice as fast holds the same hits and is not the beat).
 */
export function fitPeriod(onsets, from, to, d) {
  const scoreAt = (bpm) => gridScore(onsets, from, to, 60 / bpm).score;
  const rows = [];
  for (let bpm = d.bpmFrom; bpm <= d.bpmTo + 1e-9; bpm += d.bpmStep) rows.push({ bpm, score: scoreAt(bpm) });
  const best = rows.reduce((m, r) => Math.max(m, r.score), 0);
  if (best === 0) return null;
  let pick = null;
  for (let i = 0; i < rows.length && !pick; i += 1) {
    const r = rows[i];
    const isTop = (i === 0 || r.score >= rows[i - 1].score) && (i === rows.length - 1 || r.score >= rows[i + 1].score);
    if (isTop && r.score >= best * d.harmonicPart) pick = r;
  }
  let bpm = pick.bpm; let step = d.bpmStep;
  for (let pass = 0; pass < 4; pass += 1) {
    let top = { bpm, score: scoreAt(bpm) };
    for (let k = -10; k <= 10; k += 1) { const b = bpm + (k * step) / 10; const s = scoreAt(b); if (s > top.score) top = { bpm: b, score: s }; }
    bpm = top.bpm; step /= 10;
  }
  const got = gridScore(onsets, from, to, 60 / bpm);
  return { bpm, period: 60 / bpm, phase: got.phase, score: got.score };
}

/**
 * Walks the beats of the track from its first hit to its end. Each beat is looked for where the last one
 * and the beat's length put it, within `snapPart` of a beat; where a hit is there the beat is that hit.
 * Where `missesBeforeRefit` beats in a row find none and hits go on, the tempo is read anew from there.
 */
export function walkBeats(onsets, duration, d, fit = fitPeriod) {
  if (onsets.length < d.fewestOnsets) return null;
  const first = onsets[0].t;
  const start = fit(onsets, first, first + d.windowSeconds, d);
  if (!start) return null;
  let T = start.period;
  const nearest = Math.round((first - start.phase) / T) * T + start.phase;
  const beats = [Math.abs(nearest - first) <= d.snapPart * T ? { t: first, matched: true, w: onsets[0].w, low: onsets[0].low } : { t: nearest < first ? nearest + T : nearest, matched: false, w: 0, low: false }];
  let misses = 0; let refitAt = -1;
  for (;;) {
    const last = beats[beats.length - 1];
    const want = last.t + T;
    if (want > duration + 1e-9) break;
    let hit = null;
    for (const o of onsets) {
      if (o.t < want - d.snapPart * T) continue;
      if (o.t > want + d.snapPart * T) break;
      if (!hit || o.w > hit.w) hit = o;
    }
    if (hit) {
      beats.push({ t: hit.t, matched: true, w: hit.w, low: hit.low });
      T += d.follow * (hit.t - last.t - T);
      misses = 0;
      continue;
    }
    beats.push({ t: want, matched: false, w: 0, low: false });
    misses += 1;
    if (misses !== d.missesBeforeRefit) continue;
    let at = beats.length - 1;
    while (at > 0 && !beats[at].matched) at -= 1;
    if (at === refitAt) continue;
    const from = beats[at].t;
    if (onsets.filter((o) => o.t > from && o.t <= from + d.windowSeconds).length < d.fewestOnsets) continue;
    const again = fit(onsets, from, from + d.windowSeconds, d);
    if (!again || Math.abs(again.period - T) / T <= d.changeRatio) continue;
    beats.length = at + 1; T = again.period; misses = 0; refitAt = at;
  }
  return beats;
}

/**
 * The stretches of one tempo among the beats, each with its beat length fitted to its hits by least
 * squares. A stretch ends where the length of a beat changes by more than `changeRatio` and stays changed.
 */
export function segmentsOf(beats, d) {
  const steps = [];
  for (let i = 1; i < beats.length; i += 1) if (beats[i].matched && beats[i - 1].matched) steps.push({ i, dt: beats[i].t - beats[i - 1].t });
  const segs = [{ from: 0 }];
  if (steps.length) {
    let ref = median(steps.slice(0, 4).map((s) => s.dt));
    for (let k = 0; k < steps.length; k += 1) {
      const { i, dt } = steps[k];
      if (Math.abs(dt - ref) / ref <= d.changeRatio) continue;
      const next = steps.slice(k + 1, k + 3);
      if (next.length === 0 || !next.every((s) => Math.abs(s.dt - dt) / dt <= d.changeRatio)) continue;
      segs[segs.length - 1].to = i - 1;
      segs.push({ from: i - 1 });
      ref = dt;
    }
  }
  segs[segs.length - 1].to = beats.length - 1;
  for (const seg of segs) {
    const pts = [];
    for (let i = seg.from; i <= seg.to; i += 1) if (beats[i].matched) pts.push({ x: i - seg.from, y: beats[i].t });
    if (pts.length < 2) { seg.period = seg.to > seg.from ? (beats[seg.to].t - beats[seg.from].t) / (seg.to - seg.from) : null; seg.start = beats[seg.from].t; seg.hits = pts.length; continue; }
    const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length; const my = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    const sxx = pts.reduce((s, p) => s + (p.x - mx) ** 2, 0); const sxy = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0);
    seg.period = sxy / sxx; seg.start = my - seg.period * mx; seg.hits = pts.length;
  }
  return segs;
}

/** A second reading of the beat's length that uses no picked hit: the lag at which the rises repeat best. */
export function repeatPeriod(rise, hopSeconds, fromSeconds, toSeconds, d) {
  const a = Math.max(0, Math.floor(fromSeconds / hopSeconds)); const b = Math.min(rise.length, Math.ceil(toSeconds / hopSeconds));
  const lo = Math.max(1, Math.floor(60 / d.bpmTo / hopSeconds)); const hi = Math.ceil(60 / d.bpmFrom / hopSeconds);
  const at = (lag) => { let s = 0; for (let i = a; i + lag < b; i += 1) s += rise[i] * rise[i + lag]; return s / Math.max(1, b - a - lag); };
  let best = null;
  for (let lag = lo; lag <= hi; lag += 1) { const v = at(lag); if (!best || v > best.v * (1 + 1e-9)) best = { lag, v }; }
  if (!best || best.v <= 0) return null;
  const p = at(best.lag - 1); const q = at(best.lag + 1);
  const bend = p - 2 * best.v + q;
  const shift = bend < 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (p - q)) / bend)) : 0;
  return (best.lag + shift) * hopSeconds;
}

// ---- The map -----------------------------------------------------------------------------------

/**
 * Maps a track from its samples. `opts`: fps, beatsPerBar, bpm (a tempo given by a person; then none is
 * looked for), startBar (the bar of the track the body starts on, 1 by default), tolerance (seconds a hit
 * may lie from a bar line and still be on it). `stages` lets a test put a broken copy of one stage in.
 * Throws a plain sentence where no tempo can be found.
 */
export function mapSamples(samples, rate, d, opts, stages = {}) {
  const st = { envelopes, findOnsets, fitPeriod, walkBeats, segmentsOf, repeatPeriod, barOne, ...stages };
  const { fps, beatsPerBar } = opts;
  const duration = samples.length / rate;
  const env = st.envelopes(samples, rate, d);
  const onsets = st.findOnsets(samples, rate, env, d);
  const fit = opts.bpm ? (list, from) => { const period = 60 / opts.bpm; return { bpm: opts.bpm, period, phase: gridScore(list, from, from + d.windowSeconds, period).phase, score: 1 }; } : st.fitPeriod;
  const beats = st.walkBeats(onsets, duration, d, fit);
  if (!beats || beats.length < beatsPerBar + 1) throw new Error(`the track has ${onsets.length} hit(s) the mapper can find, too few to find a tempo`);
  const segs = st.segmentsOf(beats, d);
  if (segs.some((s) => !(s.period > 0))) throw new Error('a stretch of the track holds too few hits to find its tempo');

  // The beats on the fitted grid of their stretch; where the tempo is one and round, on the round one.
  const constant = segs.length === 1;
  let snapped = false;
  const fittedBpm = 60 / segs[0].period;
  const resid = (period, start, seg) => { const r = []; for (let i = seg.from; i <= seg.to; i += 1) if (beats[i].matched) r.push(beats[i].t - (start + (i - seg.from) * period)); return r; };
  if (constant && !opts.bpm && Math.abs(fittedBpm - Math.round(fittedBpm)) <= d.roundBpmWithin) {
    const period = 60 / Math.round(fittedBpm);
    const off = resid(period, 0, segs[0]);
    segs[0].period = period; segs[0].start = off.reduce((s, v) => s + v, 0) / off.length; snapped = true;
  }
  const times = new Array(beats.length);
  const all = [];
  for (const seg of segs) {
    for (let i = seg.from; i <= seg.to; i += 1) times[i] = seg.start + (i - seg.from) * seg.period;
    all.push(...resid(seg.period, seg.start, seg));
  }
  const rmsMs = Math.sqrt(all.reduce((s, v) => s + v * v, 0) / Math.max(1, all.length)) * 1000;
  const worstMs = all.reduce((m, v) => Math.max(m, Math.abs(v)), 0) * 1000;

  // Bar 1, and the bar lines: every `beatsPerBar`th beat from it, as far as whole bars go.
  const one = st.barOne(beats, beatsPerBar, d) + (Math.max(1, opts.startBar || 1) - 1) * beatsPerBar;
  const lines = [];
  for (let i = one; i < times.length; i += beatsPerBar) lines.push(i);
  if (lines.length < 2) throw new Error('the track holds no whole bar from the bar the body starts on');
  const t0 = times[lines[0]];
  const tol = opts.tolerance;
  const hop = env.hopSeconds;
  const loudnessOf = (from, to) => { let s = 0; let c = 0; for (let i = Math.max(0, Math.floor(from / hop)); i < Math.min(env.n, Math.floor(to / hop)); i += 1) { s += 10 ** (env.full[i] / 10); c += 1; } return c ? 10 * Math.log10(s / c + 1e-12) : -120; };
  const hitAt = (t, within) => { let best = null; for (const o of onsets) { if (o.t < t - within) continue; if (o.t > t + within) break; if (!best || o.w > best.w) best = o; } return best; };
  const loudest = onsets.reduce((m, o) => Math.max(m, o.loudnessDb), -Infinity);
  const cellOf = (o) => { if (!o) return '.'; const loud = o.loudnessDb >= loudest - d.loudWithinDb; if (o.low && o.high) return loud ? 'X' : 'k'; if (o.low) return loud ? 'K' : 'k'; return loud ? 'S' : 'h'; };
  const bars = lines.map((bi, k) => {
    const t = times[bi];
    const row = { bar: k, seconds: round6(t - t0), frame: Math.round((t - t0) * fps), trackSeconds: round6(t) };
    const o = hitAt(t, tol);
    row.hit = o ? { offsetMs: round2((o.t - t) * 1000), loudnessDb: round2(o.loudnessDb), low: o.low, high: o.high } : null;
    if (k < lines.length - 1) {
      const next = times[lines[k + 1]];
      row.loudnessDb = round2(loudnessOf(t, next));
      let cells = '';
      for (let c = 0; c < beatsPerBar * 2; c += 1) {
        const at = c % 2 === 0 ? times[bi + c / 2] : (times[bi + (c - 1) / 2] + times[bi + (c + 1) / 2]) / 2;
        cells += cellOf(hitAt(at, Math.min(tol, (next - t) / (beatsPerBar * 8))));
      }
      row.cells = cells;
    }
    return row;
  });
  const lengths = bars.slice(1).map((b, i) => b.seconds - bars[i].seconds);
  const barSeconds = constant ? segs[0].period * beatsPerBar : median(lengths);
  const bpm = round6((60 * beatsPerBar) / barSeconds);

  // Sections: runs of bars that are full, thin or silent against the loud bars of the track.
  const lv = bars.slice(0, -1).map((b) => b.loudnessDb);
  const loud = median([...lv].sort((a, b) => a - b).slice(lv.length >> 1));
  const kind = (v) => (v < loud - d.silenceDb ? 'gap' : v < loud - d.sectionDropDb ? 'thin' : 'full');
  const runs = [];
  lv.forEach((v, i) => { const k = kind(v); const last = runs[runs.length - 1]; if (last && last.kind === k) last.to = i + 1; else runs.push({ kind: k, from: i, to: i + 1 }); });
  let grooves = 0; let breaks = 0;
  const sections = runs.map((r, i) => {
    let name;
    if (r.kind === 'full') { grooves += 1; name = `groove ${grooves}`; } else if (i === 0) name = 'intro'; else if (i === runs.length - 1) name = 'outro'; else if (r.kind === 'gap') name = 'gap'; else { breaks += 1; name = `break ${breaks}`; }
    return { name, barLines: [r.from, r.to], loudnessDb: round2(median(lv.slice(r.from, r.to))) };
  });
  const end = bars[bars.length - 1];
  sections.push({ name: 'tail', fromTrackSeconds: end.trackSeconds, toTrackSeconds: round6(duration) });

  // Events: where the loudness of a bar jumps over the bar before it; the largest jump is the strongest.
  const events = [];
  let strongest = null;
  for (let i = 1; i < lv.length; i += 1) {
    const db = lv[i] - lv[i - 1];
    if (db < d.jumpDb) continue;
    const e = { type: 'jump', barLine: i, seconds: bars[i].seconds, db: round2(db), hitOnTheBarLine: bars[i].hit !== null };
    events.push(e);
    if (!strongest || db > strongest.db) strongest = e;
  }
  if (strongest) strongest.strongest = true;
  const lastHit = onsets[onsets.length - 1];
  events.push({ type: 'last_hit', trackSeconds: round6(lastHit.t), seconds: round6(lastHit.t - t0) });

  // The second reading of the tempo, stretch by stretch, from the rises alone.
  const rises = risesOf(env.full, env.n, d, hop).rise;
  const second = segs.map((seg) => {
    const period = st.repeatPeriod(rises, hop, times[seg.from], times[seg.to], d);
    return { fromTrackSeconds: round6(times[seg.from]), bpm: period ? round6(60 / period) : null, fitBpm: round6(60 / seg.period), apartPct: period ? round2(Math.abs(period - seg.period) / seg.period * 100) : null };
  });
  const closes = Math.abs((end.trackSeconds - bars[0].trackSeconds) - lengths.reduce((s, v) => s + v, 0)) < 1e-4 && end.trackSeconds <= duration + 1e-6;
  const changes = segs.slice(1).map((seg) => {
    const beat = seg.from - lines[0];
    return { atTrackSeconds: round6(times[seg.from]), seconds: round6(times[seg.from] - t0), barLine: beat % beatsPerBar === 0 ? beat / beatsPerBar : null, bpm: round6(60 / seg.period) };
  });
  return {
    bpm, beatsPerBar, fps,
    beatSeconds: round6(barSeconds / beatsPerBar), barSeconds: round6(barSeconds),
    framesPerBeat: round6((barSeconds / beatsPerBar) * fps), framesPerBar: round6(barSeconds * fps),
    seconds: round6(duration),
    tempo: { bpm, constant, snapped, given: opts.bpm ? opts.bpm : null, fit: { hits: all.length, bpm: round6(fittedBpm), rmsMs: round2(rmsMs), worstMs: round2(worstMs) }, changes },
    grid: { barOneTrackSeconds: round6(times[one - (Math.max(1, opts.startBar || 1) - 1) * beatsPerBar]), bodyStartsOnBar: Math.max(1, opts.startBar || 1), bodyStartsAtTrackSeconds: round6(t0), pickup: onsets.filter((o) => o.t < t0 - tol).map((o) => ({ trackSeconds: round6(o.t), hit: cellOf(o) })) },
    bars, sections, events,
    hits: { found: onsets.length, onBarLines: bars.filter((b) => b.hit).length },
    gates: {
      grid_residual_ms: { rms: round2(rmsMs), worst: round2(worstMs), atMost: d.residualPassMs, pass: all.length >= d.fewestOnsets && worstMs <= d.residualPassMs },
      second_reading: { stretches: second, atMostPct: d.agreePct, pass: second.every((s) => s.apartPct !== null && s.apartPct <= d.agreePct) },
      hits_detected: { found: onsets.length, pass: onsets.length >= d.fewestOnsets },
      bar_count_closes: { barOneTrackSeconds: bars[0].trackSeconds, bars: bars.length - 1, barsEndTrackSeconds: end.trackSeconds, tailSeconds: round6(duration - end.trackSeconds), seconds: round6(duration), pass: closes },
      click_track_by_ear: { pass: null, note: 'UNKNOWN: nobody in the build can hear. A person listens.' },
    },
  };
}

/** Which beat bar 1 starts on: the one whose every `beatsPerBar`th beat carries the most weight; the first where none stands out. */
export function barOne(beats, beatsPerBar, d) {
  const sums = new Array(beatsPerBar).fill(0);
  beats.forEach((b, i) => { if (b.matched) sums[i % beatsPerBar] += b.w * (b.low ? 1 + d.accentPart : 1); });
  const order = sums.map((s, i) => ({ s, i })).sort((p, q) => q.s - p.s);
  return order[0].s > order[1].s * (1 + d.accentPart) ? order[0].i : 0;
}

/** The map the cut reads, from a map the beat-sync skill's script wrote (its references/map-format.md). */
export function fromSkillMap(skill, { fps, schema, startBar = 1, tolerance }) {
  if (!skill || skill.schema !== schema) throw new Error(`this is no map of the skill: its schema reads ${JSON.stringify(skill && skill.schema)}, not "${schema}"`);
  if (!Array.isArray(skill.bars) || skill.bars.length < 1) throw new Error("the skill's map holds no bars");
  const from = Math.max(1, startBar) - 1;
  const rows = skill.bars.slice(from);
  if (rows.length < 1) throw new Error(`the skill's map has ${skill.bars.length} bars; the body cannot start on bar ${startBar}`);
  const beatsPerBar = skill.meter.beats_per_bar;
  const t0 = rows[0].t;
  const endOf = (i) => (i + 1 < rows.length ? rows[i + 1].t : rows[i].t + (rows.length > 1 ? rows[i].t - rows[i - 1].t : skill.meter.bar_s));
  const bars = rows.map((b, i) => ({ bar: i, seconds: round6(b.t - t0), frame: Math.round((b.t - t0) * fps), trackSeconds: round6(b.t), hit: b.cells && b.cells[0] !== '.' ? { cell: b.cells[0] } : null, cells: b.cells, trackBar: b.bar }));
  const last = rows.length - 1;
  bars.push({ bar: rows.length, seconds: round6(endOf(last) - t0), frame: Math.round((endOf(last) - t0) * fps), trackSeconds: round6(endOf(last)), hit: null });
  const lengths = bars.slice(1).map((b, i) => b.seconds - bars[i].seconds);
  const barSeconds = skill.tempo.constant ? skill.meter.bar_s : median(lengths);
  // A position of the skill's map, "11.2" or "11.2+", as a bar line of the body where it is one.
  const lineOf = (at) => { const m = /^(\d+)\.1$/.exec(String(at)); return m ? Number(m[1]) - 1 - from : null; };
  const events = (skill.events || []).map((e) => ({ ...e, barLine: e.at !== undefined ? lineOf(e.at) : null }));
  for (const e of events) if (e.barLine !== null && e.barLine >= 0 && bars[e.barLine]) e.seconds = bars[e.barLine].seconds;
  const sections = (skill.sections || []).map((s) => (s.bars ? { name: s.name, barLines: [s.bars[0] - 1 - from, s.bars[1] - from] } : { name: s.name, fromTrackSeconds: s.from_s, toTrackSeconds: s.to_s }));
  return {
    bpm: skill.tempo.bpm, beatsPerBar, fps,
    beatSeconds: round6(barSeconds / beatsPerBar), barSeconds: round6(barSeconds),
    framesPerBeat: round6((barSeconds / beatsPerBar) * fps), framesPerBar: round6(barSeconds * fps),
    seconds: skill.source ? skill.source.seconds : null,
    tempo: skill.tempo,
    grid: { barOneTrackSeconds: skill.grid.bar1_s, bodyStartsOnBar: from + 1, bodyStartsAtTrackSeconds: round6(t0), pickup: skill.grid.pickup || [] },
    bars, sections, events,
    hits: { found: null, onBarLines: bars.filter((b) => b.hit).length },
    gates: skill.gates || {},
    confidence: skill.confidence || null,
    tolerance,
  };
}
