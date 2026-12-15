// The sums of the film's mix of the world's sound (pipeline/sound/mix.mjs; kit/12-SOUND.md, 8: "The sound of a
// finished video"). This file loads no other file, opens none, reads no clock and holds no chance: the same asks
// give the same samples, and the same samples the same bytes.
//
// WHAT IS LAID IS WHAT THE VOICE ASKS (the lead's ruling SB-23 of Dec 14, 2026, point 9, way two). The voice of
// the live page (src/sound/live.ts) tells an output three things: a sound starts, a sound is set, a sound ends.
// The page's output is the browser's device (src/sound/device.ts). `LaidSound` below is a second output behind the
// same voice: it is told the same three things and lays samples for them. So no level, no distance, no side, no
// trim and no bound of the voice stands in this file: every such number comes in an ask.
//
// HOW AN ASK IS LAID, as the device asks the browser to play it:
//   a sound begins at the sample of its tick, where the ask says it stands in its slice, at the ask's speed, its
//   muffle and its two ear gains;
//   a set leads the speed, the muffle and the two gains in a straight line over one tick;
//   an end leads the two gains to 0 over one tick, and the sound is over;
//   a loop goes round its slice; a sound that is no loop is over at its slice's end;
//   a cue the packs hold no slice of makes no sound and is counted; so is a sound that stands past its slice's end.
//
// THE ROOM'S RING (the lead's ruling SB-39 of Dec 14, 2026, point 5; src/sound/ring.ts), laid as the device makes
// it, where `ring` is handed in: what all sounds lay at a sample goes, times the room's send, into the room's one
// delay; what comes out of the delay is fed back into it times the ring's feedback, and is laid times the ring's
// first echo. The send of the room asked is led to 1 in a straight line over the tick in which it is asked, and
// the send of every other room to 0, so a room that is left rings out and takes in nothing new. The three numbers
// of a ring come from `ring`, the page's own sum: none stands here. Where no `ring` is handed in, no room rings
// and every sample is laid as it was without one.
//
// WHERE THIS IS NOT THE PAGE (the lead's ruling SB-26 of Dec 14, 2026, points 2 and 8):
//   nothing waits for a touch or for a pack: every sound the voice asks begins at its tick;
//   no limiter stands at the end (the live guard is the page's);
//   the rate is the pack index's, not a device's own;
//   a sound off its own speed is read between two samples in a straight line; the speed, the muffle and the gains
//   are led sample by sample;
//   the muffle is a low-pass of the second order by the sum the browsers publish for theirs (`lowPassOf`);
//   a room's delay is laid at the nearest whole number of samples, and the page's device takes it in seconds;
//   what a room would ring on past the last sample laid is not laid.
// How any of it sounds is not known here and no row of this file says so.

/**
 * The kind of the file the mix writes (the lead's ruling SB-26 of Dec 14, 2026, point 4): "a plain wave file, two
 * channels, whole numbers of 24 bits. It is no key: it stands in mix-core as the file's kind, named once with its
 * why". Why: two channels are the two ears of the head; 24 bits hold more than the 16 of a kept take, so the one
 * gain of the mix costs the takes no step of theirs; a plain wave file is read by every tool with no decoder. No
 * dither: "round to the nearest whole number", since this file holds no chance.
 */
export const FILE_KIND = Object.freeze({ container: 'wave', ending: 'wav', channels: 2, bits: 24, rounding: 'to the nearest whole number, no dither' });

/**
 * The resonance of the browsers' low-pass where nobody sets one, in dB: the device of the page sets none
 * (src/sound/device.ts), so its filters run at this, the published number of the browsers' sound standard. It is
 * the standard's number, not the voice's and not the world's.
 */
export const BROWSER_LOW_PASS_Q_DB = 1;

/**
 * Under this size a sound that is over is taken as fallen silent, and its filter is laid no further (and so a
 * room's ring that is sent nothing): one step of the file's whole numbers is 2 to the power of -23, and this stands
 * far under it.
 */
const FALLEN_SILENT = 2 ** -60;

/** The sample at which the sound of a tick begins: the tick's time (its number times the length of a tick) at the rate. */
export function sampleOfTick(tick, tickSeconds, sampleRate) {
  return Math.round(tick * tickSeconds * sampleRate);
}

/**
 * The plain row for the first cue event of a tick that has no place and whose cue is not heard all round (the
 * lead's ruling SB-23 of Dec 14, 2026, point 8): "any other cue without a place stops the command with a plain row
 * that names its tick, sender and cue". Null where the tick holds none. `heardAllRound` is the config's list
 * (`mix.heardAllRound`), handed in.
 */
export function noPlaceRow(tick, events, heardAllRound) {
  for (const e of events) {
    if (e === null || typeof e !== 'object' || e.kind !== 'cue' || e.p !== undefined) continue;
    if (heardAllRound.includes(e.cue)) continue;
    return `tick ${tick}, sender ${String(e.from)}, cue ${String(e.cue)}: the cue event has no place, and the cue is not on the list mix.heardAllRound`;
  }
  return null;
}

/** A cue event with no place whose cue is not heard all round: its message is the plain row of `noPlaceRow`. */
export class NoPlace extends Error {}

/**
 * One tick of the take, as the command lays it: first the tick's cue events are looked at, and one with no place
 * that is not heard all round stops here, before the voice is asked and before a sample of the tick is laid
 * (`NoPlace`). Then `ask` is called, in which the voice is handed the tick and tells `laid` what starts, what is
 * set and what ends; then the tick's samples are laid. Gives what `ask` gave.
 */
export function layTick({ laid, tick, events, heardAllRound, ask }) {
  const row = noPlaceRow(tick, events, heardAllRound);
  if (row !== null) throw new NoPlace(row);
  const voiced = ask();
  laid.lay(tick);
  return voiced;
}

/**
 * A low-pass of the second order at `hz`, by the sum the browsers publish for theirs: its five numbers, for
 * y = b0 x + b1 x1 + b2 x2 - a1 y1 - a2 y2.
 */
export function lowPassOf(hz, sampleRate, qDb = BROWSER_LOW_PASS_Q_DB) {
  const w = (2 * Math.PI * hz) / sampleRate;
  const cos = Math.cos(w);
  const alpha = Math.sin(w) / (2 * 10 ** (qDb / 20));
  const a0 = 1 + alpha;
  return { b0: (1 - cos) / 2 / a0, b1: (1 - cos) / a0, b2: (1 - cos) / 2 / a0, a1: (-2 * cos) / a0, a2: (1 - alpha) / a0 };
}

/**
 * The output that lays samples. `slices`: the slices of each cue, as the pack index gives them
 * (src/capture/cue-sound.ts, readPackIndex: file, startSeconds, seconds). `packs`: the samples of each pack file, one
 * channel, at `packRate`. `sampleRate`: the rate of what is laid. `tickSeconds`: the length of a tick.
 *
 * The voice is asked for a tick (it then calls start, set and end), and after it `lay(tick)` lays that tick's
 * samples: from the sample of the tick to the sample of the next. The ticks come one after the other. `finish()`
 * ends what still sounds, lays the one tick in which it is led out, and gives the two ears.
 */
export class LaidSound {
  constructor({ slices, packs, packRate, sampleRate, tickSeconds, frames = 0, ring = null }) {
    if (ring !== null && typeof ring !== 'function') throw new Error('the mix is handed a ring that is no sum: `ring` gives the ring of a room asked, or is left out');
    for (const [name, value] of Object.entries({ packRate, sampleRate, tickSeconds })) {
      if (!(typeof value === 'number' && Number.isFinite(value) && value > 0)) throw new Error(`the mix is handed no ${name} over 0`);
    }
    this.slices = slices;
    this.packs = packs;
    this.packRate = packRate;
    this.sampleRate = sampleRate;
    this.tickSeconds = tickSeconds;
    this.left = new Float64Array(Math.max(0, frames));
    this.right = new Float64Array(Math.max(0, frames));
    /** How many samples are laid. */
    this.frames = 0;
    this.last = null;
    this.done = false;
    this.sounding = new Map();
    this.leaving = [];
    this.fresh = [];
    /** Every sound begun: its name, its cue, its tick and its sample. */
    this.starts = [];
    this.roomNow = null;
    /** The sum that gives a room's ring (src/sound/ring.ts, ringOf, with the config's number), or null: then no room rings. */
    this.ringOf = ring;
    /** The ring of each room asked so far: its delay's samples for each ear, its numbers, its send now and the send it is led to. */
    this.rings = new Map();
    this.dry = [new Float64Array(0), new Float64Array(0)];
    this.counted = { begun: 0, set: 0, ended: 0, pastItsEnd: 0, roomAsks: 0, mostAtOnce: 0, noSlice: new Map() };
  }

  start(id, ask) {
    if (this.done) throw new Error(`the mix is finished: the sound ${id} is not started`);
    if (this.sounding.has(id)) throw new Error(`the sound ${id} is started twice`);
    const takes = this.slices.get(ask.cue);
    if (takes === undefined || takes.length === 0) {
      this.counted.noSlice.set(ask.cue, (this.counted.noSlice.get(ask.cue) ?? 0) + 1);
      return;
    }
    // The takes of a cue are given in turn by the sums; where the packs hold fewer of them, the turn goes round those they hold (as the device).
    const slice = takes[ask.take % takes.length];
    const into = ask.loop ? ask.offsetSeconds % slice.seconds : ask.offsetSeconds;
    if (!(into >= 0) || into >= slice.seconds) {
      this.counted.pastItsEnd += 1;
      return;
    }
    const data = this.packs.get(slice.file);
    if (data === undefined) throw new Error(`the pack ${slice.file}, which holds the cue ${ask.cue}, is not handed to the mix`);
    const from = Math.round(slice.startSeconds * this.packRate);
    const length = Math.round(slice.seconds * this.packRate);
    if (!(length > 0) || from + length > data.length) throw new Error(`the slice of the cue ${ask.cue} (from frame ${from}, ${length} frames) does not lie within the pack ${slice.file} (${data.length} frames)`);
    const hz = this.above(ask);
    this.sounding.set(id, {
      id, data, from, length, loop: ask.loop === true, at: into * this.packRate, over: false,
      rate: ask.rate, toRate: ask.rate, hz, toHz: hz, left: ask.gainLeft, toLeft: ask.gainLeft, right: ask.gainRight, toRight: ask.gainRight,
      x1: 0, x2: 0, y1: 0, y2: 0,
    });
    this.fresh.push({ id, cue: ask.cue });
    this.counted.begun += 1;
    this.counted.mostAtOnce = Math.max(this.counted.mostAtOnce, this.sounding.size);
  }

  set(id, ask) {
    const sound = this.sounding.get(id);
    if (sound === undefined) return;
    sound.toRate = ask.rate;
    sound.toHz = this.above(ask);
    sound.toLeft = ask.gainLeft;
    sound.toRight = ask.gainRight;
    this.counted.set += 1;
  }

  end(id) {
    const sound = this.sounding.get(id);
    if (sound === undefined) return;
    this.sounding.delete(id);
    sound.toLeft = 0;
    sound.toRight = 0;
    this.leaving.push(sound);
    this.counted.ended += 1;
  }

  room(room) {
    this.roomNow = room;
    this.counted.roomAsks += 1;
    if (this.ringOf === null) return;
    const key = room === null ? null : [room.unit, room.floor, room.ringSeconds, room.firstEchoSeconds].join('|');
    for (const [name, rung] of this.rings) if (name !== key) rung.toSend = 0;
    if (room === null) return;
    let rung = this.rings.get(key);
    if (rung === undefined) {
      const ring = this.ringOf(room);
      for (const name of ['delaySeconds', 'feedback', 'firstEcho']) if (!(typeof ring?.[name] === 'number' && Number.isFinite(ring[name]))) throw new Error(`the ring of the room ${room.unit} holds no number \`${name}\``);
      if (!(ring.delaySeconds > 0)) throw new Error(`the ring of the room ${room.unit}: its delay is over 0`);
      if (!(ring.feedback >= 0 && ring.feedback < 1)) throw new Error(`the ring of the room ${room.unit}: its feedback is from 0 to under 1, or it never dies away`);
      const frames = Math.max(1, Math.round(ring.delaySeconds * this.sampleRate));
      rung = { unit: room.unit, floor: room.floor, ringSeconds: room.ringSeconds, firstEchoSeconds: room.firstEchoSeconds, frames, feedback: ring.feedback, firstEcho: ring.firstEcho, left: new Float64Array(frames), right: new Float64Array(frames), at: 0, send: 0, toSend: 0, still: frames, ticks: 0 };
      this.rings.set(key, rung);
    }
    rung.toSend = 1;
  }

  /** The rooms rung, in the order they were first asked: each room's two times, its delay in samples, its two factors, and at how many ticks sound was sent into it. */
  rung() {
    return [...this.rings.values()].map((r) => ({ unit: r.unit, floor: r.floor, ringSeconds: r.ringSeconds, firstEchoSeconds: r.firstEchoSeconds, delayFrames: r.frames, feedback: r.feedback, firstEcho: r.firstEcho, ticksSentInto: r.ticks }));
  }

  /** Above how many Hz nothing comes through: what is asked, or all the rate has (as the device). */
  above(ask) {
    const all = this.sampleRate / 2;
    return ask.muffleHz === null || ask.muffleHz === undefined ? all : Math.min(ask.muffleHz, all);
  }

  /** Lays the samples of a tick the voice has been asked for. */
  lay(tick) {
    if (this.done) throw new Error('the mix is finished: no tick is laid any more');
    if (!Number.isInteger(tick) || tick < 0) throw new Error(`the tick ${String(tick)} is no whole number from 0`);
    if (this.last !== null && tick !== this.last + 1) throw new Error(`the tick ${tick} does not follow the tick ${this.last}: the mix lays the ticks of one take, one after the other`);
    const from = sampleOfTick(tick, this.tickSeconds, this.sampleRate);
    const to = sampleOfTick(tick + 1, this.tickSeconds, this.sampleRate);
    if (!(to > from)) throw new Error(`a tick of ${this.tickSeconds} s holds no sample at ${this.sampleRate} samples a second`);
    this.reach(to);
    for (const { id, cue } of this.fresh) this.starts.push({ id, cue, tick, sample: from });
    this.fresh = [];
    for (const sound of this.sounding.values()) this.render(sound, from, to);
    for (const sound of this.leaving) this.render(sound, from, to);
    this.leaving = [];
    if (this.rings.size > 0) this.ringOver(from, to);
    this.frames = to;
    this.last = tick;
  }

  /** Ends what still sounds, lays the one tick in which it is led out, and gives what was laid. */
  finish() {
    if (!this.done) {
      for (const id of [...this.sounding.keys()]) this.end(id);
      if (this.last !== null) this.lay(this.last + 1);
      this.done = true;
    }
    return { left: this.left.subarray(0, this.frames), right: this.right.subarray(0, this.frames), frames: this.frames, sampleRate: this.sampleRate };
  }

  /** The counts of what was asked, as plain data. */
  counts() {
    const c = this.counted;
    return { begun: c.begun, set: c.set, ended: c.ended, pastItsEnd: c.pastItsEnd, roomAsks: c.roomAsks, mostAtOnce: c.mostAtOnce, noSlice: Object.fromEntries([...c.noSlice.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) };
  }

  /** Lays the rings of the rooms over the samples of a tick, after every sound of the tick is laid: each room is sent what the sounds laid, never another room's ring or its own. */
  ringOver(from, to) {
    const count = to - from;
    const awake = (rung) => rung.send !== 0 || rung.toSend !== 0 || rung.still < rung.frames;
    if (![...this.rings.values()].some(awake)) return;
    if (this.dry[0].length < count) this.dry = [new Float64Array(count), new Float64Array(count)];
    const [dryLeft, dryRight] = this.dry;
    dryLeft.set(this.left.subarray(from, to));
    dryRight.set(this.right.subarray(from, to));
    const left = this.left;
    const right = this.right;
    for (const rung of this.rings.values()) {
      if (!awake(rung)) continue;
      const { frames, feedback, firstEcho, send, toSend } = rung;
      const heldLeft = rung.left;
      const heldRight = rung.right;
      const sends = send !== 0 || toSend !== 0;
      let at = rung.at;
      let still = rung.still;
      for (let i = 0; i < count; i += 1) {
        const sent = sends ? send + (toSend - send) * (i / count) : 0;
        const backLeft = heldLeft[at];
        const backRight = heldRight[at];
        const inLeft = dryLeft[i] * sent + feedback * backLeft;
        const inRight = dryRight[i] * sent + feedback * backRight;
        heldLeft[at] = inLeft;
        heldRight[at] = inRight;
        left[from + i] += firstEcho * backLeft;
        right[from + i] += firstEcho * backRight;
        still = Math.abs(inLeft) < FALLEN_SILENT && Math.abs(inRight) < FALLEN_SILENT ? still + 1 : 0;
        at = at + 1 === frames ? 0 : at + 1;
      }
      rung.at = at;
      rung.still = still;
      rung.send = toSend;
      if (sends) rung.ticks += 1;
      // A room that is sent nothing and whose whole delay has fallen silent is laid no further.
      if (toSend === 0 && still >= frames) {
        heldLeft.fill(0);
        heldRight.fill(0);
      }
    }
  }

  reach(frames) {
    if (frames <= this.left.length) return;
    const size = Math.max(frames, this.left.length * 2);
    for (const side of ['left', 'right']) {
      const grown = new Float64Array(size);
      grown.set(this[side]);
      this[side] = grown;
    }
  }

  render(sound, from, to) {
    const count = to - from;
    const all = this.sampleRate / 2;
    const step = this.packRate / this.sampleRate;
    const steadyHz = sound.hz === sound.toHz;
    const { data, loop, length } = sound;
    const first = sound.from;
    const left = this.left;
    const right = this.right;
    let lp = steadyHz && sound.hz < all ? lowPassOf(sound.hz, this.sampleRate) : null;
    if (sound.over && Math.abs(sound.y1) < FALLEN_SILENT && Math.abs(sound.y2) < FALLEN_SILENT && Math.abs(sound.x1) < FALLEN_SILENT && Math.abs(sound.x2) < FALLEN_SILENT) {
      sound.x1 = 0; sound.x2 = 0; sound.y1 = 0; sound.y2 = 0;
    } else {
      for (let i = 0; i < count; i += 1) {
        const part = i / count;
        let x = 0;
        if (!sound.over) {
          const whole = Math.floor(sound.at);
          const next = whole + 1 < length ? whole + 1 : loop ? 0 : -1;
          const a = data[first + whole];
          const b = next < 0 ? 0 : data[first + next];
          x = a + (b - a) * (sound.at - whole);
          sound.at += (sound.rate + (sound.toRate - sound.rate) * part) * step;
          if (sound.at >= length) {
            if (loop) sound.at %= length;
            else sound.over = true;
          }
        }
        const hz = steadyHz ? sound.hz : sound.hz + (sound.toHz - sound.hz) * part;
        let y = x;
        if (hz < all) {
          if (!steadyHz) lp = lowPassOf(hz, this.sampleRate);
          y = lp.b0 * x + lp.b1 * sound.x1 + lp.b2 * sound.x2 - lp.a1 * sound.y1 - lp.a2 * sound.y2;
        }
        sound.x2 = sound.x1; sound.x1 = x; sound.y2 = sound.y1; sound.y1 = y;
        left[from + i] += y * (sound.left + (sound.toLeft - sound.left) * part);
        right[from + i] += y * (sound.right + (sound.toRight - sound.right) * part);
      }
    }
    sound.rate = sound.toRate;
    sound.hz = sound.toHz;
    sound.left = sound.toLeft;
    sound.right = sound.toRight;
  }
}

// THE LOUDNESS AND THE TRUE PEAK, by the sums of the broadcast standard for programme loudness (ITU-R BS.1770):
// the two weighting filters, blocks of 0.4 s every 0.1 s, the gate at -70 and the gate 10 under the mean of what
// passed it; the true peak at four times the rate. The numbers below are that standard's, not the world's.
const LOUDNESS = Object.freeze({
  shelf: { hz: 1681.974450955533, db: 3.999843853973347, q: 0.7071752369554196, bandPower: 0.4996667741545416 },
  highPass: { hz: 38.13547087602444, q: 0.5003270373238773 },
  blockSeconds: 0.4, stepSeconds: 0.1, offsetDb: -0.691, absoluteGate: -70, relativeGateDb: -10,
});

function weighting(sampleRate) {
  const s = LOUDNESS.shelf;
  let k = Math.tan((Math.PI * s.hz) / sampleRate);
  const vh = 10 ** (s.db / 20);
  const vb = vh ** s.bandPower;
  let a0 = 1 + k / s.q + k * k;
  const shelf = { b0: (vh + (vb * k) / s.q + k * k) / a0, b1: (2 * (k * k - vh)) / a0, b2: (vh - (vb * k) / s.q + k * k) / a0, a1: (2 * (k * k - 1)) / a0, a2: (1 - k / s.q + k * k) / a0 };
  const h = LOUDNESS.highPass;
  k = Math.tan((Math.PI * h.hz) / sampleRate);
  a0 = 1 + k / h.q + k * k;
  const highPass = { b0: 1, b1: -2, b2: 1, a1: (2 * (k * k - 1)) / a0, a2: (1 - k / h.q + k * k) / a0 };
  return [shelf, highPass];
}

/**
 * The loudness of the whole, in LUFS, of a sound of one or more channels (each counted alike: left and right).
 * `gain` is a factor on every sample. Negative infinity where no block passes the gate.
 */
export function loudnessOf(channels, sampleRate, gain = 1) {
  const frames = channels[0]?.length ?? 0;
  const stepFrames = Math.round(LOUDNESS.stepSeconds * sampleRate);
  const stepsInBlock = Math.round(LOUDNESS.blockSeconds / LOUDNESS.stepSeconds);
  const steps = Math.floor(frames / stepFrames);
  const power = new Float64Array(Math.max(0, steps));
  const stages = weighting(sampleRate);
  for (const channel of channels) {
    const state = stages.map(() => [0, 0, 0, 0]);
    for (let n = 0; n < steps; n += 1) {
      let sum = 0;
      const base = n * stepFrames;
      for (let i = 0; i < stepFrames; i += 1) {
        let v = channel[base + i] * gain;
        for (let k = 0; k < stages.length; k += 1) {
          const f = stages[k];
          const z = state[k];
          const y = f.b0 * v + f.b1 * z[0] + f.b2 * z[1] - f.a1 * z[2] - f.a2 * z[3];
          z[1] = z[0]; z[0] = v; z[3] = z[2]; z[2] = y;
          v = y;
        }
        sum += v * v;
      }
      power[n] += sum;
    }
  }
  const blocks = [];
  for (let n = 0; n + stepsInBlock <= steps; n += 1) {
    let sum = 0;
    for (let k = 0; k < stepsInBlock; k += 1) sum += power[n + k];
    blocks.push(sum / (stepsInBlock * stepFrames));
  }
  const lufs = (p) => LOUDNESS.offsetDb + 10 * Math.log10(p);
  const mean = (list) => list.reduce((sum, p) => sum + p, 0) / list.length;
  const heard = blocks.filter((p) => lufs(p) > LOUDNESS.absoluteGate);
  if (heard.length === 0) return Number.NEGATIVE_INFINITY;
  const gate = lufs(mean(heard)) + LOUDNESS.relativeGateDb;
  const kept = heard.filter((p) => lufs(p) > gate);
  return kept.length === 0 ? Number.NEGATIVE_INFINITY : lufs(mean(kept));
}

/** The true peak is read at this many times the rate, between the samples by a sum over this many samples to each side. */
const TRUE_PEAK = Object.freeze({ times: 4, reach: 8 });

/** The numbers that give the sample at a part of the way between two samples: a windowed sum, one row a part. */
function between() {
  const { times, reach } = TRUE_PEAK;
  const rows = [];
  for (let part = 1; part < times; part += 1) {
    const row = new Float64Array(2 * reach);
    for (let k = 0; k < 2 * reach; k += 1) {
      // The sample k - reach + 1 from here; the point wanted lies `part / times` of a sample past here.
      const away = k - reach + 1 - part / times;
      const window = 0.5 + 0.5 * Math.cos((Math.PI * away) / reach);
      row[k] = (Math.sin(Math.PI * away) / (Math.PI * away)) * window;
    }
    rows.push(row);
  }
  return rows;
}

/**
 * The true peak of a sound, in dB against full scale: the highest size of any sample and of any point between two
 * samples, read at four times the rate. `gain` is a factor on every sample. Negative infinity for silence.
 */
export function truePeakOf(channels, gain = 1) {
  const { reach } = TRUE_PEAK;
  const rows = between();
  let highest = 0;
  for (const channel of channels) {
    const frames = channel.length;
    for (let i = 0; i < frames; i += 1) {
      const size = Math.abs(channel[i]);
      if (size > highest) highest = size;
    }
    for (const row of rows) {
      for (let i = 0; i < frames; i += 1) {
        let sum = 0;
        const base = i - reach + 1;
        const low = base < 0 ? -base : 0;
        const high = base + 2 * reach > frames ? frames - base : 2 * reach;
        for (let k = low; k < high; k += 1) sum += channel[base + k] * row[k];
        if (sum > highest) highest = sum;
        else if (-sum > highest) highest = -sum;
      }
    }
  }
  return highest === 0 ? Number.NEGATIVE_INFINITY : 20 * Math.log10(highest * gain);
}

/** A level in dB as a factor. */
export const factorOf = (db) => 10 ** (db / 20);

/**
 * The one gain of the mix (kit/12-SOUND.md, 8: the sound "is brought to `mix.programLufs`, with no peak over
 * `mix.truePeakMaxDb`"; the lead's ruling SB-26 of Dec 14, 2026, point 5: "the peak holds. No limiter."). From the
 * loudness and the true peak of what was laid: the gain that brings the loudness to the program number, or, where
 * the true peak would then stand over its bound, the gain that puts the true peak at the bound.
 */
export function oneGain({ loudnessLufs, truePeakDb, programLufs, truePeakMaxDb }) {
  if (!(loudnessLufs > Number.NEGATIVE_INFINITY) || !(truePeakDb > Number.NEGATIVE_INFINITY)) throw new Error('the mix holds no sound that can be measured: nothing passes the gate of the loudness');
  const wanted = programLufs - loudnessLufs;
  const most = truePeakMaxDb - truePeakDb;
  return wanted <= most ? { gainDb: wanted, peakBoundWon: false } : { gainDb: most, peakBoundWon: true };
}

const BYTES = FILE_KIND.bits / 8;
const FULL = 2 ** (FILE_KIND.bits - 1);
const HEADER_BYTES = 44;

/**
 * The bytes of the file: the two ears with one gain, each sample rounded to the nearest whole number of the
 * file's 24 bits, left then right. A sample past full scale is never written (the lead's ruling SB-26, point 4):
 * the first one is an Error that names it.
 */
export function wavOf({ left, right, sampleRate, gain = 1 }) {
  if (left.length !== right.length) throw new Error('the two ears are not of one length');
  const frames = left.length;
  const dataBytes = frames * FILE_KIND.channels * BYTES;
  if (HEADER_BYTES + dataBytes > 0xffffffff) throw new Error(`the mix is too long for a plain wave file: ${frames} samples an ear`);
  const out = Buffer.alloc(HEADER_BYTES + dataBytes);
  out.write('RIFF', 0, 'ascii');
  out.writeUInt32LE(HEADER_BYTES - 8 + dataBytes, 4);
  out.write('WAVE', 8, 'ascii');
  out.write('fmt ', 12, 'ascii');
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(FILE_KIND.channels, 22);
  out.writeUInt32LE(sampleRate, 24);
  out.writeUInt32LE(sampleRate * FILE_KIND.channels * BYTES, 28);
  out.writeUInt16LE(FILE_KIND.channels * BYTES, 32);
  out.writeUInt16LE(FILE_KIND.bits, 34);
  out.write('data', 36, 'ascii');
  out.writeUInt32LE(dataBytes, 40);
  let at = HEADER_BYTES;
  const sides = [left, right];
  for (let i = 0; i < frames; i += 1) {
    for (let side = 0; side < sides.length; side += 1) {
      const whole = Math.round(sides[side][i] * gain * FULL);
      if (!(whole >= -FULL && whole <= FULL - 1)) throw new Error(`sample ${i} of the ${side === 0 ? 'left' : 'right'} ear stands past full scale (${sides[side][i] * gain} of it): it is not written`);
      out.writeIntLE(whole, at, BYTES);
      at += BYTES;
    }
  }
  return out;
}

/** Reads a file of the mix's kind back: the rate and the two ears, each sample as a part of full scale. */
export function soundOfWav(bytes) {
  const word = (at) => bytes.subarray(at, at + 4).toString('ascii');
  if (bytes.length < HEADER_BYTES || word(0) !== 'RIFF' || word(8) !== 'WAVE' || word(12) !== 'fmt ' || word(36) !== 'data') throw new Error('not a wave file of the mix\'s kind');
  const channels = bytes.readUInt16LE(22);
  const bits = bytes.readUInt16LE(34);
  if (bytes.readUInt16LE(20) !== 1 || channels !== FILE_KIND.channels || bits !== FILE_KIND.bits) throw new Error(`not a wave file of the mix's kind: ${channels} channels of ${bits} bits`);
  const frames = Math.floor(Math.min(bytes.readUInt32LE(40), bytes.length - HEADER_BYTES) / (channels * BYTES));
  const left = new Float32Array(frames);
  const right = new Float32Array(frames);
  let at = HEADER_BYTES;
  for (let i = 0; i < frames; i += 1) {
    left[i] = bytes.readIntLE(at, BYTES) / FULL;
    right[i] = bytes.readIntLE(at + BYTES, BYTES) / FULL;
    at += 2 * BYTES;
  }
  return { sampleRate: bytes.readUInt32LE(24), frames, left, right };
}

/**
 * How the command ends (the lead's ruling SB-26 of Dec 14, 2026, point 5: "Three ends, told apart: 0 only when both
 * hold; one code for a cue with no place, nothing written; one code for loudness short of the program number, file
 * and record written. You choose the two numbers and write them in the record."). The two numbers are 3 and 4: not
 * 1, with which any other fault ends a command, and not 2, with which the sound's own command ends where it stops
 * (pipeline/sound/sound.mjs).
 */
export const ENDS = Object.freeze({ bothHold: 0, cueWithNoPlace: 3, loudnessShort: 4 });
/** With this any other fault ends the command. */
export const ANY_OTHER_FAULT = 1;
/** The end of the command for a fault that stopped it. */
export const endOf = (fault) => (fault instanceof NoPlace ? ENDS.cueWithNoPlace : ANY_OTHER_FAULT);

/**
 * Brings what was laid to the program loudness under the true peak's bound and makes the file's bytes. The numbers
 * told are those of the bytes themselves, read back: the loudness and the true peak of the file as it is written.
 * Where rounding to whole numbers lifts the true peak a hair over its bound, the gain is lowered by that hair and
 * the bytes are made again; `tries` says how often they were made, and no more than `maxTries` are made.
 * `reached`: the program number is reached where the peak's bound did not lower the gain, and only there; the
 * loudness of the file itself is told beside it, and by how much it stands short.
 */
export function bringToProgram({ left, right, sampleRate, programLufs, truePeakMaxDb, maxTries = 8 }) {
  const laid = { loudnessLufs: loudnessOf([left, right], sampleRate), truePeakDb: truePeakOf([left, right]) };
  const first = oneGain({ ...laid, programLufs, truePeakMaxDb });
  let gainDb = first.gainDb;
  let peakBoundWon = first.peakBoundWon;
  for (let tries = 1; ; tries += 1) {
    const bytes = wavOf({ left, right, sampleRate, gain: factorOf(gainDb) });
    const back = soundOfWav(bytes);
    const file = { loudnessLufs: loudnessOf([back.left, back.right], sampleRate), truePeakDb: truePeakOf([back.left, back.right]) };
    if (file.truePeakDb <= truePeakMaxDb) {
      return { bytes, laid, file, gainDb, peakBoundWon, tries, reached: !peakBoundWon, shortByDb: programLufs - file.loudnessLufs, programLufs, truePeakMaxDb };
    }
    if (tries >= maxTries) throw new Error(`the true peak of the file stands at ${file.truePeakDb} dB after ${tries} tries, over ${truePeakMaxDb} dB`);
    gainDb -= file.truePeakDb - truePeakMaxDb;
    peakBoundWon = true;
  }
}
