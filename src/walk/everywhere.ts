// The rows that belong to no one area: the acts that change no state and hold in every state, the cues of the hands'
// inputs, and the cues of the sound list that no act of the walker and no event of the walk sets off.
// Sources: kit/02-SUBJECT.md, What the walker can do; kit/12-SOUND.md; the sound list (elevenlabs.list.file); hands.items.
// A cue is named by its name in the sound list and looked up there: an id is never written here.
import { HAND_ACT } from './marks.ts';
import { HEAD_CUES, HEAD_VERBS, STEP_VERB, SURFACES } from './steps.ts';
import { fail, WORKING_PICK, WORKING_PICKS, type TableBuilder } from './table.ts';

export function everywhere(t: TableBuilder): void {
  const machete = t.tool('machete');
  const lantern = t.tool('lantern');
  const disc = t.tool('disc');
  const idol = t.tool('idol');
  const met = 'The world gives the cue of what was met, at the place of contact; no state of the table holds a ground kind';

  // Loose things (world/inventory.json: all areas).
  t.free('pick up', {
    thing: 'stone', mechanism: 'Loose things', kit: '| Picks up loose things', asks: 'a free hand, and a loose stone within reach',
    what: 'a loose stone is picked up and carried', cues: ['Loose stone picked up'],
  });
  t.free('throw', {
    thing: 'stone', mechanism: 'Loose things', kit: '- Things the walker does not need', asks: 'a loose stone in a hand',
    what: `a stone in the hand is thrown or dropped, and lands. ${met}`,
    meets: [
      ['water', 'Stone lands in water'], ['stone', 'Stone hits stone and skitters'], ['wood', 'Stone hits wood'], ['mud', 'Stone lands in mud'],
      ['reeds at the waterside, or leaf litter in the hall of roots and the heart', 'Something lands in reeds or leaf litter'],
    ],
  });

  // The machete swung at more than what bars the way.
  t.free('swing', {
    thing: machete, needs: { inHand: [machete] }, kit: '| Cuts vines, hanging roots, webs, reeds and the log ropes',
    what: `the machete is swung at the air, at a wall, at wood, at water or at the reeds by the waterside; a held tool stops at stone, wood and water as the real one would. Nothing that bars the way is cut by it. The world has no bare earth, so a swing into earth has no cue: the mud under the shallows goes with the water (addendum 006, rule 12). ${met}`,
    cues: ['Machete through air'],
    meets: [['reeds', 'Cuts reeds'], ['stone', 'Blade on stone'], ['wood', 'Blade bites wood'], ['water, or the shallows and the soft mud under them', 'Blade through water']],
  });

  // Steps and wading inside a state. The same cues go with the steps of an act that leads on. The walk gives them itself
  // (./steps.ts; the lead's ruling of Dec 4, 2026, 5:00 AM MT, on kit/12-SOUND.md, Footsteps by surface).
  t.free(STEP_VERB, {
    kit: '| Wades', asks: 'nothing',
    what: 'the walker steps, wades or runs where he stands, and comes to no other state. The same cues go with the steps of every act that leads on. The walk gives the cue itself, one for every walk.stepLengthM of ground his own moving covers, from the place of his feet. The surface under him picks it: water as deep as walk.build.wadeFullDepthM or deeper by its depth at his feet, and a floor by the ground kind it names; on a floor that names none a step has no cue',
    meets: SURFACES.map((s): [string, string] => [s.what, s.cue]),
  });

  // The head against the water, at every water of the world and in every state (the same ruling): the walk gives both itself.
  t.free(HEAD_VERBS.under, {
    kit: '| Puts the head under the water', asks: 'nothing',
    what: 'the walker\'s head goes under the surface of the water he stands in: his eyes are below it. The walk gives the cue itself, once each time, from the place of his head',
    cues: [HEAD_CUES.under],
  });
  t.free(HEAD_VERBS.up, {
    kit: '| Puts the head under the water', asks: 'nothing',
    what: 'the walker\'s head comes up again: his eyes stand walk.headUnderBandM over the surface, or he stands in no water. The walk gives the cue itself, once each time, from the place of his head. A set-back gives neither cue of the head: its own cues sound',
    cues: [HEAD_CUES.up],
  });

  // A hand through water, in every state (the lead's ruling HR-3 of Dec 14, 2026): the waters' shapes alone say where a hand meets a surface.
  if (t.wet.length > 0) {
    t.free(HAND_ACT.verb, {
      thing: HAND_ACT.thing, kit: '| Wades', asks: 'a hand, with or without a thing in it',
      what: 'a hand is drawn through the water; ripples spread from it', cues: ['Hand through water'],
    });
  }

  // The inputs of the hands (step.ts), a thing each.
  t.hand('hold', machete, 'drawn out of the sheath', ['Machete out of the sheath']);
  t.hand('stow', machete, 'into the sheath', ['Machete into the sheath']);
  // The lantern held up (addendum 006, rule 11, the manager's call of Dec 3, 2026): the swarm at the glass and the moth that taps it.
  // The lantern is held up by an input of the hands, in whatever state the walker stands, so both are cues of this input,
  // each where it is met; no state of the table holds whether the lantern is up. The two times are the config's (hands.items):
  // the seconds within which the swarm has gathered, and the least seconds between two taps.
  const times = t.times();
  const pick = WORKING_PICK;
  const picks = WORKING_PICKS;
  const gather = times.within.find((x) => x.thing === lantern)?.seconds ?? fail(`\`hands.items.${lantern}\` has no \`swarmGatherSeconds\` in the config.`);
  const gap = times.leastGap.find((x) => x.thing === lantern)?.seconds ?? fail(`\`hands.items.${lantern}\` has no \`mothTapLeastGapSeconds\` in the config.`);
  t.hand(
    'hold', lantern,
    `unclipped from the belt and held up. Wherever it is held up outside, in the hall of roots or in the heart, a small swarm of moths and gnats gathers at the glass within ${gather} seconds and circles it, lit by it; the bed of the swarm comes up and dies away with it, on the lantern. While the swarm is at the glass, now and then and not more than once in ${gap} seconds, one moth flies into the glass and taps it. It is the same from the moment the lantern is taken up into a hand by any other act. Three ${picks}: "outside" is every area under the sky; the taps come at uneven gaps drawn from the seed, none of them shorter than ${gap} seconds; and a lantern set down alight loses its swarm as one clipped to the belt does`,
    ['Lantern unclipped'],
    [
      ['held up outside, in the hall of roots or in the heart: the swarm at the glass', 'Insects at the lantern', { withinSeconds: gather }],
      ['the swarm at the glass: one moth taps it, now and then', 'Moth taps the lantern glass', { leastGapSeconds: gap }],
    ],
  );
  t.hand('stow', lantern, 'clipped to the belt; the swarm at the glass thins away, and its bed dies away with it', ['Lantern clipped to the belt']);
  const soft: [string, string][] = [
    [`soft mud under a skin of water, by the causeway steps: told by the place and not by the water's depth (${pick})`, 'Tool set down or dropped in mud and shallows'],
    ['reeds at the waterside, or leaf litter in the hall of roots and the heart', 'Something lands in reeds or leaf litter'],
  ];
  const macheteDown: [string, string][] = [['wood', 'Machete dropped on wood'], ['stone', 'Machete dropped on stone'], ['water', 'Machete dropped into water'], ...soft];
  const lanternDown: [string, string][] = [
    ['wood', 'Lantern set down or dropped on wood'], ['stone', 'Lantern set down or dropped on stone'],
    [`water: in the crossing and the flooded room, and in every other water (${pick})`, 'Lantern set down or dropped into water'], ...soft,
  ];
  const stoneInWater: [string, string] = ['water: the shallows, the crossing and the water of the escape', 'Heavy stone thing dropped into water'];
  for (const verb of ['set down', 'lose']) {
    t.hand(verb, machete, `the machete meets what it is put or let fall on. ${met}`, [], macheteDown);
    t.hand(verb, lantern, `the lantern meets what it is put or let fall on. ${met}. Set down alight, it loses the swarm at its glass as one clipped to the belt does (${pick})`, [], lanternDown);
    t.hand(verb, disc, `the disc meets what it is put or let fall on. ${met}`, [], [[`stone or wood, and the reeds or the leaf litter that lie over them (${pick})`, 'Stone disc knocks'], stoneInWater]);
    t.hand(verb, idol, `the idol meets what it is put or let fall on. ${met}`, [], [[`stone, or wood, the boat's or any other, and the reeds or the leaf litter that lie over them (${pick})`, 'Idol set down or dropped on stone'], stoneInWater]);
  }
  t.hand('pick up', machete, 'taken up from where it lies', ['Machete picked up']);
  const offTheGround = 'lifted by hand off the stone or the wood it lay on, where it was set down';
  t.hand('pick up', disc, `${offTheGround}. Lifted again out of the shallows, it has the cue of the mud letting go, as at its first lifting, and not this one (${pick})`, ['Stone disc or idol picked up again']);
  t.hand('pick up', idol, offTheGround, ['Stone disc or idol picked up again']);

  // The cues that no act of the walker and no event of the walk sets off.
  t.silent(
    'a bed that runs with a place',
    'Swamp at dusk', 'Insect layer', 'Canopy air', 'Water on wood', 'Open water', 'Boat hull', 'Temple air', 'Drips', 'Log run ropes', 'Flooded room', 'The heart',
  );
  t.silent('a bed that runs with the lantern, always', 'Lantern flame');
  t.silent(
    'life at random, placed or far off',
    'Bullfrog', 'Tree frogs', 'Heron', 'Owl', 'Night birds', 'Fish breaks the surface', 'Mosquito by the ear', 'Single drips',
    'Old timber creaks', 'Living roots creak', 'Grit falls', 'Leaves stir in a gust', 'Branch cracks far off',
    'Hull knocks against the dock',
  );
  t.silent('a sound that only goes with another: the body moving', 'Wet boots');
  t.silent('a sound that only goes with another: the body moving, and the body squeezing through the last gap of the round door, which has no cue of its own (addendum 006, rule 12)', 'Clothes and kit');
  t.silent('a sound that only goes with another: the lantern swinging in the hand, and the lantern picked up by its handle from where it lies', 'Lantern handle squeaks');
  t.silent('not bought: the mooring rope lies coiled on the floor of the boat and nothing stretches it (addendum 006, rule 10)', 'Mooring rope stretches');
  t.silent('not bought: the world has no pole, and nobody poles the boat (addendum 006, rule 10)', 'Pole pushes off the bottom');
  t.silent('not bought: a pick-up message is floating words and makes no sound (messages.soundNote)', 'Pick-up message appears', 'Message clears');
}
