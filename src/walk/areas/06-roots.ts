// Area 6, the hall of roots. Sources: kit/02-SUBJECT.md, The route (area 6), Mechanisms, Creatures, How danger works;
// world/layout.json, area 6, path and obstacles; creatures.spider, creatures.small; danger.causes; settled SP8.
import type { AreaBuilder } from '../table.ts';

export function roots(b: AreaBuilder): void {
  const machete = b.tool('machete');
  const lantern = b.tool('lantern');
  const spider = b.creature('spider');

  const curtains = b.state('curtains', 'at the near end, the roots hanging over the murals');
  const murals = b.state('murals', 'the roots cut, the murals uncovered');
  const thin = b.state('thin', 'before the thin roots across the hall');
  const webs = b.state('webs', 'before the webs at the far end');
  const cutWebs = b.state('cutWebs', 'at the cut webs, the spider whole and up in them');
  const rears = b.state('rears', 'backed to the near end, the spider reared before a strike');
  const opening = b.state('opening', 'stepped back, the strike past');
  const fallen = b.state('fallen', 'the spider fallen');
  const far = b.state('far', 'through the cut webs, at the way on');

  const into = b.act(b.earlier('logrun', 'past'), 'walk', curtains);
  const cutRoots = b.act(curtains, 'cut', murals, { thing: 'roots', needs: { inHand: [machete] } });
  const light = b.act(murals, 'light', murals, { thing: 'murals', needs: { inHand: [lantern] } });
  const on = b.act(murals, 'walk', thin);
  const pass = b.act(curtains, 'walk', thin);
  const cutThin = b.act(thin, 'cut', webs, { thing: 'thin roots', needs: { inHand: [machete] } });
  const cutInto = b.act(webs, 'cut', cutWebs, { thing: 'webs', needs: { inHand: [machete] } });
  const back = b.act(cutWebs, 'back', rears);
  const stepBack = b.act(rears, 'step back', opening);
  const flinch = b.act(rears, 'light', rears, { thing: spider, needs: { inHand: [lantern] } });
  const hit = b.act(opening, 'hit', rears, { thing: spider, needs: { inHand: [machete] }, hits: spider, toWhenDown: fallen });
  const through = b.act(fallen, 'walk', far);
  // The outline hits until the spider falls: the most hits the config gives; the step leaves the fight at the count the seed draws.
  b.outline(into, cutRoots, light, on, cutThin, cutInto, back);
  b.fight(stepBack, hit, spider);
  b.outline(through);

  const strike = b.setBack([rears, opening], cutWebs);
  b.mechanism('Root curtains over the murals', [cutRoots], 'the roots fall; the murals show the order of the rings');
  b.mechanism('Webs and the spider\'s drop', [cutInto], 'the webs are cut into; the spider drops out of them');
  b.mechanism('Flash and set-back', strike, 'the picture flashes; the walker stands at the cut webs; the spider is whole and up in the webs again; hits landed before do not count; what was cut stays cut');
  b.mechanism('Small reactions', [cutRoots, pass], 'the bats burst out, once');

  const bats = { point: '23', reading: 'the burst is set off by the first cut into the roots at the near end, or by walking past them uncut; how many, their paths and the timing stay the builder\'s', ruled: false };
  b.small('bats', cutRoots, bats);
  b.small('bats', pass, bats);
  b.small('insects', light);
  b.beat(spider, 0, cutWebs);
  b.beat(spider, 1, back);
  b.beat(spider, 2, rears);
  b.beat(spider, 3, stepBack);
  b.beat(spider, 4, flinch);
  b.beat(spider, 5, fallen);
}
