// A stand-in for the engine's capture module (tools/lib/capture.mjs), for the tests of the tools only.
// It starts no browser and draws no world: each still is a smooth ramp of colour made by code from
// the view's name, so the same call always gives the same bytes. Nothing in it ships.
import { createHash } from 'node:crypto';
import { encodePng } from '../../tools/lib/png.mjs';

export const calls = [];

export async function openShowcase({ mode = 'capture', width, height, tier, query = {} } = {}) {
  const session = { page: null, info: { standIn: true, mode, width, height, tier, query }, closed: false, async close() { session.closed = true; } };
  calls.push({ call: 'openShowcase', mode, width, height, tier, query });
  return session;
}

function ramp(name, width, height) {
  const h = createHash('sha256').update(name).digest();
  return encodePng(width, height, (x, y) => [
    Math.round(h[0] * 0.5 + (x / Math.max(1, width - 1)) * 100),
    Math.round(h[1] * 0.5 + (y / Math.max(1, height - 1)) * 100),
    Math.round(h[2] * 0.5 + 20),
    255,
  ]);
}

export async function drawStill(session, { view, tier, width, height, diagnostic = null, tick = null }) {
  if (session.closed) throw new Error('the session is closed');
  // As the engine's: no tick, the call and the bytes as before; a tick is a whole number of 0 or more, never a string.
  if (tick !== null && !(Number.isInteger(tick) && tick >= 0)) throw new Error(`drawStill takes a whole number of 0 or more for \`tick\`, or none, and was given ${JSON.stringify(tick)}`);
  calls.push({ call: 'drawStill', view, tier, width, height, diagnostic, ...(tick !== null ? { tick } : {}) });
  const png = ramp(`${view}|${tier}|${diagnostic}|${JSON.stringify(session.info.query)}${tick !== null ? `|tick ${tick}` : ''}`, width, height);
  return { png, sha256: createHash('sha256').update(png).digest('hex'), seconds: 0 };
}

export async function drawFrame(session, index) {
  calls.push({ call: 'drawFrame', index });
  const png = ramp(`frame ${index}`, session.info.width, session.info.height);
  return { png, sha256: createHash('sha256').update(png).digest('hex'), seconds: 0 };
}
