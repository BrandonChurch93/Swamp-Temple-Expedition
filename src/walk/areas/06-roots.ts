// Area 6, the hall of roots. Sources: kit/02-SUBJECT.md, The route (area 6), Mechanisms, Creatures, How danger works;
// world/layout.json, area 6, path and obstacles; creatures.spider, creatures.small; danger.causes; settled SP8.
import type { AreaBuilder } from '../table.ts';

export function roots(b: AreaBuilder): void {
  const machete = b.tool('machete');
  const lantern = b.tool('lantern');
  const spider = b.creature('spider');

  const curtains = b.state('curtains', 'at the near end, the roots hanging over the murals');
  const murals = b.state('murals', 'the roots cut, the murals uncovered', { at: curtains });
  const thin = b.state('thin', 'before the thin roots across the hall');
  const webs = b.state('webs', 'before the webs at the far end');
  const cutWebs = b.state('cutWebs', 'at the cut webs, the spider whole and up in them', { at: webs });
  // A preset of its own id starts the world here (the lead's note n3041 of Dec 5, 2026, 1:33 PM MT): the webs cut, the spider down
  // and reared, the walker at the stop the layout's path backs him up to. The stop is read from the path, not written here.
  const fightStop = b.stopBackedTo();
  const rears = b.state('rears', 'backed to the near end, the spider reared before a strike', { at: curtains, ...(fightStop === undefined ? {} : { enters: fightStop }) });
  const opening = b.state('opening', 'stepped back, the strike past', { at: curtains });
  const fallen = b.state('fallen', 'the spider fallen', { at: curtains });
  const far = b.state('far', 'through the cut webs, at the way on');
  const backInLogRun = b.state('backInLogRun', 'walked back into the far end of the log run, past the logs', { room: 'logrun', at: b.earlier('logrun', 'past') });

  const into = b.act(b.earlier('logrun', 'past'), 'walk', curtains);
  const cutRoots = b.act(curtains, 'cut', murals, { thing: 'roots', needs: { inHand: [machete] } });
  const light = b.act(murals, 'light', murals, { thing: 'murals', needs: { inHand: [lantern] } });
  const on = b.act(murals, 'walk', thin);
  const pass = b.act(curtains, 'walk', thin);
  const cutThin = b.act(thin, 'cut', webs, { thing: 'thin roots', needs: { inHand: [machete] } });
  const cutInto = b.act(webs, 'cut', cutWebs, { thing: 'webs', needs: { inHand: [machete] } });
  const back = b.act(cutWebs, 'back', rears);
  // The two states of the fight are one place: the step back is told by the walker's feet, not by where they stand
  // (types.ts, ActRow.step). Until he has made it the table stands in the rear, and the lantern can be held up to it.
  const stepBack = b.act(rears, 'step back', opening, { step: 'back' });
  const flinch = b.act(rears, 'light', rears, { thing: spider, needs: { inHand: [lantern] } });
  const hit = b.act(opening, 'hit', rears, { thing: spider, needs: { inHand: [machete] }, hits: spider, toWhenDown: fallen });
  const through = b.act(fallen, 'walk', far);
  b.act(murals, 'walk back', backInLogRun);
  b.act(backInLogRun, 'walk', murals);
  // The outline hits until the spider falls: the most hits the config gives; the step leaves the fight at the count the seed draws.
  b.outline(into, cutRoots, light, on, cutThin, cutInto, back);
  b.fight(stepBack, hit, spider);
  b.outline(through);

  const strike = b.setBack([rears, opening], cutWebs);
  b.mechanism('Root curtains over the murals', [cutRoots], 'the roots fall; the murals show the order of the rings');
  // Where the spider lands (kit/addenda/008-the-layouts-sixth-pass.md, rule 10). The rows stay as they were: the drop lies inside the
  // state of the cut webs, where the table already has it, so the words say when it comes and who tests it.
  const drop = {
    point: 'the manager\'s rule 10 of `kit/addenda/008-the-layouts-sixth-pass.md`, Dec 3, 2026, on where the spider lands', ruled: true,
    reading: 'the manager\'s rule: no point moves, and the spider lands straight under its rest. It drops when both hold: the webs are cut into, and the walker stands the fight\'s own distance in the layout or more from the place it lands on, seen from above. Until then it is up in the webs, in plain sight, and the webs strain: the cue of the strain goes off as the table comes to the state of the cut webs, and the cue of the landing goes with the landing. There is no time-out: a walker who stays at the webs waits under a spider that does not drop. After a set-back it drops again not sooner than `walk.build.spiderDropAfterReturnSeconds` after the walker\'s return, and not before he stands that far off. The distance is tested when the drop starts. The way on stays shut until the spider has fallen. In the build: the table\'s rows do not change, since the drop lies inside the state of the cut webs; the creature tests the drop and sets off both cues (`src/creatures/spider/`); the hall holds the webs shut for the body until the state of the fallen spider (`src/scenes/`)',
    where: ['| Webs and the spider\'s drop |', 'The spider shows each strike before it comes'],
  };
  b.mechanism('Webs and the spider\'s drop', [cutInto], 'the webs are cut into and strain; the spider stays up in them, in plain sight, until the walker stands off from the place it lands on, and then drops out of them', drop);
  b.mechanism('Flash and set-back', strike, 'the picture flashes; the walker stands at the cut webs; the spider is whole and up in the webs again; hits landed before do not count; what was cut stays cut');
  b.mechanism('Small reactions', [cutRoots, pass], 'the bats burst out, once');

  // The bats: the burst, once, and from then on one bat now and then, in the hall here and in the log run.
  const bats = {
    point: '23', ruled: false,
    reading: 'ruled, on the line named here: the burst comes at the first cut into the hanging roots at the near end or as the walker passes them, whichever comes first, and after it one bat now and then crosses high up, in the hall of roots or the log run. Open is only how many, their paths and the timing, which stay the builder\'s',
    where: ['- The bats live in the vault of the hall of roots'],
  };
  b.sound([b.small('bats', cutRoots, bats, 'They burst out once'), b.small('bats', pass, bats, 'They burst out once')], 'Bats burst out');
  // From the burst on, whenever the walker is there: the states of the hall after it, and the walk back into the log run.
  for (const state of [murals, thin, webs, cutWebs, fallen, far, backInLogRun]) b.sound(b.small('bats', state, bats, 'one bat now and then crosses high up'), 'One bat passes');
  b.small('insects', light);
  b.sound(b.beat(spider, 'drops out of the webs', cutWebs, drop), 'Webs strain overhead', 'Spider lands');
  b.sound(b.beat(spider, 'comes up the hall after the walker', back), 'Spider footfalls', 'Spider hiss');
  b.sound(b.beat(spider, 'rears before each strike', rears), 'Spider rears');
  b.sound(b.beat(spider, 'strikes', stepBack), 'Spider strikes');
  // After the strike the spider stands off, low and still, until it rears again (addendum 006, rule 11): the walker has stepped back, and the
  // table's state for it is come to by this act only. The beat is the config's own line of `does` and lasts the config's seconds for it.
  // The cue of the stand-off has one sender, the spider's own code, from its body, once as each stand-off begins (the lead's ruling of
  // Dec 4, 2026, 4:19 AM MT, on addendum 006, line 47): a stand-off may begin before the step back, and the act gives the cue no more.
  const standsOff = b.beat(spider, 'stands off', stepBack, undefined, b.standOffSeconds(spider));
  standsOff.cuesLater = true;
  b.sound(standsOff, 'Spider at rest');
  b.sound(b.beat(spider, 'flinches from lantern light', flinch), 'Spider flinches from the lantern');
  b.sound(b.beat(spider, 'falls after the last hit', fallen), 'Spider falls', 'Last twitches');

  b.sound([cutRoots, cutThin], 'Machete through air', 'Cuts a hanging root');
  b.sound(pass, 'Pushing through hanging roots and moss');
  b.sound(cutInto, 'Machete through air', 'Cuts web');
  // Each hit that lands: the blade goes in, and the spider answers it.
  b.sound(hit, 'Machete through air', 'Blade into the spider', 'Spider hurt');
}
