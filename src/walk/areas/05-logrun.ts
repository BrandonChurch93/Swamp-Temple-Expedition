// Area 5, the log run. Sources: kit/02-SUBJECT.md, The route (area 5), Mechanisms, How danger works;
// world/layout.json, area 5, path and obstacles; danger.causes; settled SP2.
import type { AreaBuilder } from '../table.ts';

export function logrun(b: AreaBuilder): void {
  const machete = b.tool('machete');

  const sill = b.state('sill', 'on the sill just inside the round door, the logs swinging ahead');
  const logs = b.state('logs', 'beside the three logs, along a wall, in one go');
  const felled = b.state('felled', 'the ropes cut, the logs down');
  const past = b.state('past', 'past the third log and the piers');

  const through = b.act(b.earlier('gate', 'open'), 'walk', sill);
  const go = b.act(sill, 'go', logs);
  const clear = b.act(logs, 'go', past);
  const cut = b.act(sill, 'cut', felled, { thing: 'ropes', needs: { inHand: [machete] } });
  b.act(felled, 'walk', past);
  b.outline(through, { verb: 'hold', thing: machete }, { verb: 'hold', thing: b.tool('lantern') }, go, clear);

  const hit = b.setBack([logs], sill);
  b.mechanism('Spiked logs on ropes', [cut], 'always swinging, each opposite to the one before. cut: the ropes are cut; the logs drop, stay down and are walked round');
  b.mechanism('Flash and set-back', hit, 'the picture flashes; the walker stands on the sill again; the logs swing on');
}
