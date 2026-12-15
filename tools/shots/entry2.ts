// Second reading: the slots of the systems at each change, and where the head faces. Writes nothing itself.
import { playWhole } from './entry.ts';
import type { WorldState } from '../../src/walk/contract.ts';

export function playSlots(root: string) {
  const last: Record<string, string> = {};
  const changes: { t: number; slot: string; v: unknown }[] = [];
  const heads: number[][] = [];
  const round = (v: unknown): unknown => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : Array.isArray(v) ? v.map(round) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v as object).map(([k, x]) => [k, round(x)])) : v);
  const keep = (state: WorldState): undefined => {
    const [x, y, z, w] = state.walker.head.q;
    // the way the head faces: (0, 0, -1) turned by q
    const f = [-(2 * (x * z + w * y)), -(2 * (y * z - w * x)), -(1 - 2 * (x * x + y * y))];
    heads.push(f.map((c) => Math.round(c * 1000) / 1000));
    const s = state.slots as Record<string, Record<string, unknown> | null>;
    const hands = s.hands as { hands: Record<string, { closed: boolean; holds: string | null }>; things: Record<string, { place: string; loose: boolean; lastHand: string | null }>; blade: unknown; light: unknown } | null;
    const pick: Record<string, unknown> = {
      hands: hands && { main: [hands.hands.main.closed, hands.hands.main.holds], other: [hands.hands.other.closed, hands.hands.other.holds], things: Object.fromEntries(Object.entries(hands.things).map(([k, v]) => [k, `${v.place}${v.loose ? ' loose' : ''}/${String(v.lastHand)}`])), blade: hands.blade !== null, light: hands.light !== null },
      tools: state.walker.table.tools,
      lies: state.walker.table.lies,
      escape: s.escape && { ...s.escape, fell: undefined },
      alligator: s.alligator,
      spider: s.spider && { action: s.spider.action, since: s.spider.since, dropAt: s.spider.dropAt, near: s.spider.near, lit: s.spider.lit, body: s.spider.body, own: s.spider.own, catches: s.spider.catches, taken: s.spider.taken },
      gate: s.gate && { ...s.gate, vines: undefined },
      gateVines: s.gate && s.gate.vines,
      logrun: s.logrun, flooded: s.flooded, landing: s.landing, heart: s.heart, roots: s.roots, sideroom: s.sideroom, boardwalk: s.boardwalk, causeway: s.causeway, crossing: s.crossing, waters: s.waters,
    };
    for (const [k, v] of Object.entries(pick)) {
      const text = JSON.stringify(round(v));
      if (text !== last[k]) { last[k] = text; changes.push({ t: state.tick, slot: k, v: JSON.parse(text === undefined ? 'null' : text) as unknown }); }
    }
    return undefined;
  };
  const got = playWhole(root, keep);
  return { changes, heads, ticks: got.ticks };
}
