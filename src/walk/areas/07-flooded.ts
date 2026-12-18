// Area 7, the flooded room. Sources: kit/02-SUBJECT.md, The route (area 7), Mechanisms, Points the pictures do not settle (3, 11);
// world/layout.json, area 7, path and solids; creatures.small; settled SP8, SP15.
import { WORKING_PICK, type AreaBuilder } from '../table.ts';

export function flooded(b: AreaBuilder): void {
  // The rings of the layout's list, in the order of the stops of the layout's path: ring 1 is the first the path comes to.
  const rings = b.moving('Ring').map((solid) => ({ solid, stop: b.stopOf(solid) })).sort((x, y) => x.stop - y.stop).map((r) => r.solid);
  const n = rings.length;
  const ring = (i: number) => `ring ${i + 1}`;

  // The state of the room is the count of catches that hold, none to all. No ring has a state of its own:
  // it runs back into its head when the hand lets go, right or wrong.
  // The first ring is under the surface: its pull leaves the walker under the water, and he rises with one catch held.
  // The path's first point is on the stair, where the water starts. Made by a preset, the state stands where its words hold:
  // at the path's first stop in the water, on the wading ledge at the foot of the stair (the lead's call of Dec 3, 2026, 5:44 AM MT).
  const foot = b.state('foot', 'at the foot of the stair, waist-deep, at the kerb of the pool; no catch holds', { stop: b.stopInWater() });
  const under = b.state('under', 'at the kerb, the head under the water; no catch holds', { at: foot });
  const under1 = b.state('under1', `the head still under the water; 1 of the ${n} catches holds`, { at: foot });
  const holds = [under];
  // The catches change the way back from the side room, not the ledge a tool lies on (SP15).
  for (let k = 1; k < n; k += 1) holds.push(b.state(`catch${k}`, `the head up; ${k} of the ${n} catches ${k === 1 ? 'holds' : 'hold'}`, { dropPlace: foot }));
  const door = b.moving('Far door')[0];
  const open = b.state('open', `all ${n} catches hold, the far door sunk`, { dropPlace: foot });
  holds.push(open);

  const down = b.act(b.earlier('roots', 'far'), 'walk', foot);
  // The head under the water and up again: one place, so the walker's eyes against the water's surface tell the two acts (types.ts, ActRow.head).
  const duck = b.act(foot, 'duck', under, { head: 'under' });
  const up = b.act(under, 'rise', foot, { head: 'up' });
  const rise = b.act(under1, 'rise', holds[1], { head: 'up' });
  const order = { point: '3', reading: `${n} rings; the table takes their turn from the order of the stops of the path in world/layout.json, which stands for the order the murals show. Nothing in the table asks that the murals were uncovered first`, ruled: false };
  const outOfTurn = {
    point: 'the manager\'s call on a ring pulled out of its turn, Dec 2, 2026, 10:03 PM MT, as the lead passed it on, and inside it the lead\'s ruling of 10:05 PM MT on the ring let go', ruled: true,
    reading: 'the manager\'s call: a ring pulled in its turn drops its catch, and the catch holds. A ring pulled out of its turn lets every catch go at once, and the order starts again from the first ring. Nothing else happens: no flash, no set-back, no message. A right ring answers with its catch, so a walker who never read the murals still gets through by trying, and nobody is stuck. The lead\'s ruling inside it: a ring runs back into its head when the hand lets go, right or wrong; what a right pull leaves behind is its catch, so the state of the room is the count of catches that hold',
    where: ['| Ring heads and the far door |', '| Flash and set-back |'],
  };
  const pulls = [];
  const wrong = [];
  for (let k = 0; k < n; k += 1) {
    pulls.push(b.act(holds[k], 'pull', k === 0 ? under1 : holds[k + 1], { thing: ring(k), turn: 'right', ...(k === 0 ? { open: order } : {}) }));
    // Any other ring is out of its turn: every catch lets go, and the count is none again.
    // With no catch holding, the rings above the surface are pulled from the foot of the stair, to no end.
    // With one catch holding, the ring under the surface is pulled again before the head comes up, and the rings of the wall after it.
    for (let j = 0; j < n; j += 1) {
      if (j === k) continue;
      if (k === 1 && j === 0) wrong.push(b.act(under1, 'pull', under, { thing: ring(j), turn: 'wrong', open: outOfTurn }));
      else wrong.push(b.act(k === 0 ? foot : holds[k], 'pull', foot, { thing: ring(j), turn: 'wrong', open: outOfTurn }));
    }
  }
  // A ring is pulled by a hand that closes on it. He comes down with the blade in one hand and the light in the other, so the light is
  // clipped to the belt, where it still lights, before the first ring (the lead's ruling of Dec 3, 2026, 9:00 AM MT).
  b.outline(down, { verb: 'stow', thing: b.tool('lantern') }, duck, pulls[0], rise, ...pulls.slice(1));

  b.mechanism('Head under the water', [duck], 'the view goes to the world under the surface; the ring on the sunken head is found');
  b.mechanism('Head under the water', [up, rise], 'the head comes up: water streams off, and the view and the air of the room come back');
  const catches = b.mechanism(
    'Ring heads and the far door', pulls,
    `a ring pulled in its turn drops its catch, and the catch holds: the count of catches that hold goes up by one. The ring runs back into its head when the hand lets go. ${rings.map((r, i) => `${ring(i)}: "${r.name}"`).join('; ')}`, order,
  );
  const letGo = b.mechanism('Ring heads and the far door', wrong, `a ring pulled out of its turn lets every catch go at once: the count is none again, and the next right ring is the first. The ring runs back into its head when the hand lets go. No flash, no set-back, no message. Its cue is heard muffled while the walker's head is under the water: by where his head is, and not by where the ring hangs (${WORKING_PICK})`, outOfTurn);
  // The far door: world/layout.json has where it is and how far it travels, and the cue's words follow it.
  const sinks = b.mechanism('Ring heads and the far door', [pulls[n - 1]], 'when the last catch holds, the far door sinks into the floor and stays down, and water sluices over its top once it is under the surface', {
    point: 'the manager\'s call on the far door, Dec 2, 2026, 10:26 PM MT, as the lead passed it on', ruled: true,
    reading: `the cue's words follow the layout. world/layout.json has "${b.layoutWords(door, 'Travel')}", and the sound list has ${b.cueWords('Far door opens')}, the manager's words for the cue, which the list holds since addendum 007 (rule 14). The row stays, set off when the last catch holds`,
    where: ['| Ring heads and the far door |'],
  }, b.unitSeconds('doorSinkSeconds'));

  // The cues. A pull is the hand's: the ring is grabbed, pulled and let go; the wall answers with a catch or with all of them.
  // The way down into the water has no cue of its own: its steps are the walk's, picked by the water's depth at his feet (../steps.ts).
  // The two cues of the head are the walk's own, at every water (../steps.ts): the rows here keep the change of state.
  b.sound(duck, 'Bubbles');
  for (const r of [...pulls, ...wrong]) {
    // The ring under the surface is pulled under the water. Whether his head is under as he pulls is told by his eyes, and its cues are the walk's.
    if (r.thing === ring(0)) b.sound(r, 'Ring grabbed', 'Ring pulled under water', 'Ring let go');
    else b.sound(r, 'Ring grabbed', 'Ring pulled', 'Ring let go');
  }
  b.sound(catches, 'Right ring');
  b.sound(letGo, 'Wrong order');
  b.sound(sinks, 'Far door opens');
  // The bed under the water: from the duck to the rise that ends it, with no catch held or with one.
  b.bed('Under the water', duck, [up, rise]);
  b.wet(foot, under, under1, ...holds.slice(1));

  b.sound(b.small('small fish', duck), 'Small fish scatter');
  b.mechanism('Small reactions', [duck], 'the school of fish turns and scatters from the hand');
}
