// SCRATCH (not committed): what becomes of a tool let go over the water beside the way, and whether it can be taken again.
import { describe, expect, it } from 'vitest';
import { route, Walk } from './hands-walk.ts';

function drop(name: string, stopAt: (w: Walk) => boolean, thing: string, side: number, outM: number): void {
  const walk = new Walk({});
  walk.along(route(), () => stopAt(walk));
  const f = walk.now.walker.feet;
  const before = { at: walk.at, feet: f.map((v) => +v.toFixed(2)), tools: { ...walk.tools }, thing: walk.hands.things[thing] };
  const hand = (['main', 'other'] as const).filter((h) => walk.hands.hands[h].holds === thing);
  const out = [f[0] + side * outM, f[1] + 1.0, f[2]];
  const ask = (closed: boolean) => Object.fromEntries(hand.map((h, i) => [h, { at: [out[0] + (hand.length > 1 ? (i - 0.5) * 0.3 : 0), out[1], out[2]], closed }]));
  for (let i = 0; i < 30; i++) walk.beat(ask(true));
  walk.beat(ask(false));
  walk.home(...hand);
  for (let i = 0; i < 240; i++) walk.beat();
  const lies = walk.hands.things[thing];
  const p = lies.pose?.p as number[];
  if (!p) {
    let n = 240; const first = lies.place;
    while (walk.hands.things[thing].place === 'lost' && n < 3600) { walk.beat(); n++; }
    const back = walk.hands.things[thing];
    let taken = 'not tried';
    if (back.place !== 'lost' && back.place !== 'done') { try { walk.grasp(thing); taken = walk.tools[thing]; } catch (e) { taken = `throws: ${(e as Error).message.slice(0, 160)}`; } }
    console.log(JSON.stringify({ name, before: { at: before.at, feet: before.feet, tool: before.tools[thing], heldBy: hand }, first, backAfterTicks: n, back: { place: back.place, p: (back.pose?.p as number[] | undefined)?.map((v) => +v.toFixed(2)) }, taken, at: walk.at }));
    return;
  }
  // Try to take it again: walk toward it, then close the hand(s) on it.
  const reached = walk.go(p, walk.nearM);
  const stood = walk.now.walker.feet.map((v) => +v.toFixed(2));
  let taken = 'not tried';
  try { walk.grasp(thing); taken = walk.tools[thing]; } catch (e) { taken = `throws: ${(e as Error).message.slice(0, 120)}`; }
  console.log(JSON.stringify({ name, before: { at: before.at, feet: before.feet, tool: before.tools[thing], heldBy: hand }, letGoAt: out.map((v) => +v.toFixed(2)), after: { table: walk.tools[thing], place: lies.place, loose: lies.loose, p: p?.map((v) => +v.toFixed(2)) }, again: { reached, stood, at: walk.at, taken, gapM: [...walk.gripGapM.entries()].slice(-1) }, events: walk.events.filter((e: any) => /set|back|flash/i.test(JSON.stringify(e))).slice(-3) }));
}

describe('scratch: a tool let go beside the way', () => {
  it('prints what becomes of it', () => {
    const z = (w: Walk) => w.now.walker.feet[2];
    drop('machete off the dock side (landing.dock, tools taken)', (w) => w.at === 'landing.run', 'machete', 1, 1.6);
    drop('machete off the boardwalk before the curtain', (w) => w.at === 'boardwalk.curtain' && z(w) < 50, 'machete', 1, 1.5);
    drop('lantern off the boardwalk after the cut', (w) => w.at === 'boardwalk.cut' && z(w) < 43, 'lantern', -1, 1.5);
    drop('disc let go in the deep of the crossing? (only if held)', (w) => w.at === 'causeway.flight', 'disc', 1, 0.3);
    drop('disc off the causeway side', (w) => w.at === 'causeway.vines' && z(w) < 19, 'disc', 1, 1.6);
    drop('machete off the causeway side', (w) => w.at === 'causeway.open' && z(w) < 12, 'machete', -1, 1.6);
    drop('disc off the forecourt side', (w) => w.at === 'gate.vines' && z(w) < 3, 'disc', 1, 6);
    expect(true).toBe(true);
  });
});
