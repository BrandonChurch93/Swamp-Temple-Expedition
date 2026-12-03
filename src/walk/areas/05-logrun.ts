// Area 5, the log run. Sources: kit/02-SUBJECT.md, The route (area 5), Mechanisms, How danger works;
// world/layout.json, area 5, path, solids and obstacles; danger.causes; settled SP2.
import type { AreaBuilder } from '../table.ts';

export function logrun(b: AreaBuilder): void {
  const machete = b.tool('machete');
  // The logs of the layout's list. One cut drops one log; a cut log stays down and is walked round.
  const logs = b.moving('Spiked log');
  const n = logs.length;

  // On the sill with 0, 1, ... logs down, and beside the logs that still swing.
  const sill = b.state('sill', `on the sill just inside the round door, all ${n} logs swinging ahead`);
  const sills = [sill];
  for (let down = 1; down <= n; down += 1) {
    sills.push(b.state(`cut${down}`, down < n ? `on the sill side, ${down} of the ${n} logs down, ${n - down} still swinging` : `all ${n} logs down`, { at: sill }));
  }
  const beside = sills.slice(0, n).map((_, down) => b.state(down === 0 ? 'logs' : `logs${down}`, `beside the ${n - down === 1 ? 'one log that still swings' : `${n - down} logs that still swing`}, along a wall, in one go`));
  const past = b.state('past', 'past the last log and the piers');

  const through = b.act(b.earlier('gate', 'open'), 'walk', sill);
  const cuts = [];
  const hits = [];
  const passes = [];
  for (let down = 0; down < n; down += 1) {
    cuts.push(b.act(sills[down], 'cut', sills[down + 1], { thing: 'rope', needs: { inHand: [machete] } }));
    passes.push(b.act(sills[down], 'go', beside[down]), b.act(beside[down], 'go', past));
    // A log that still swings can get the walker: the set-back of the logs holds while one in his way still swings.
    hits.push(...b.setBack([beside[down]], sills[down], undefined, down > 0));
  }
  b.act(sills[n], 'walk', past);
  // The outline cuts one rope, as the film has it, and passes the others in one go along the wall.
  b.outline(through, { verb: 'hold', thing: machete }, { verb: 'hold', thing: b.tool('lantern') }, cuts[0], { verb: 'go' }, { verb: 'go' });

  const drops = b.mechanism('Spiked logs on ropes', cuts, 'always swinging, each opposite to the one before. cut: one rope is cut and snaps, and its log crashes down, its spikes scraping the stone; it stays down and is walked round; the others swing on');
  const swings = b.mechanism('Spiked logs on ropes', passes, 'the logs that still swing pass close by the walker as he goes along the wall');
  b.mechanism('Flash and set-back', hits, 'the picture flashes; the walker stands on the sill again; the logs that swing swing on, and a cut log stays down');

  b.sound(cuts, 'Machete through air', 'Cuts a taut rope');
  b.sound(drops, 'Rope snaps', 'Log crashes down', 'Spikes scrape stone');
  b.sound(swings, 'Log swings past');
}
