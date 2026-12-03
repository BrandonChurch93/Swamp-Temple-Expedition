// The rows that belong to no one area: the acts that change no state and hold in every state, the cues of the hands'
// inputs, and the cues of the sound list that no act of the walker and no event of the walk sets off.
// Sources: kit/02-SUBJECT.md, What the walker can do; kit/12-SOUND.md; the sound list (elevenlabs.list.file); hands.items.
// A cue is named by its name in the sound list and looked up there: an id is never written here.
import type { TableBuilder } from './table.ts';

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
    meets: [['water', 'Stone lands in water'], ['stone', 'Stone hits stone and skitters'], ['wood', 'Stone hits wood'], ['mud', 'Stone lands in mud']],
  });

  // The machete swung at more than what bars the way.
  t.free('swing', {
    thing: machete, needs: { inHand: [machete] }, kit: '| Cuts vines, hanging roots, webs, reeds and the log ropes',
    what: `the machete is swung at the air, at a wall, at wood, at water or at the reeds by the waterside; a held tool stops at stone, wood and water as the real one would. Nothing that bars the way is cut by it. ${met}`,
    cues: ['Machete through air'],
    meets: [['reeds', 'Cuts reeds'], ['stone', 'Blade on stone'], ['wood', 'Blade bites wood'], ['water', 'Blade through water']],
  });

  // Steps and wading inside a state. The same cues go with the steps of an act that leads on.
  t.free('step', {
    kit: '| Wades', asks: 'nothing',
    what: `the walker steps, wades or runs where he stands, and comes to no other state. The same cues go with the steps of every act that leads on. ${met}`,
    meets: [
      ['the boat\'s deck', 'Boat deck'], ['old planks', 'Old planks'], ['a plank that takes his weight', 'Plank creaks'], ['mud and shallows', 'Mud and shallows'],
      ['water, waist-deep', 'Wading, waist-deep'], ['water, chest-deep, in the escape', 'Wading fast, chest-deep'], ['wet stone', 'Wet stone'],
      ['stone under a skin of water', 'Stone under a skin of water'], ['stone with leaf litter and roots', 'Stone with leaf litter and roots'],
      ['wet stone, running, in the escape', 'Running on wet stone'],
    ],
  });

  // A hand through water, in the states that stand in water (the list the areas give).
  if (t.wet.length > 0) {
    t.free('hand through', {
      thing: 'water', holds: [...new Set(t.wet)], kit: '| Wades', asks: 'a hand, with or without a thing in it',
      what: 'a hand is drawn through the water; ripples spread from it', cues: ['Hand through water'],
    });
  }

  // The inputs of the hands (step.ts), a thing each.
  t.hand('hold', machete, 'drawn out of the sheath', ['Machete out of the sheath']);
  t.hand('stow', machete, 'into the sheath', ['Machete into the sheath']);
  t.hand('hold', lantern, 'unclipped from the belt', ['Lantern unclipped']);
  t.hand('stow', lantern, 'clipped to the belt', ['Lantern clipped to the belt']);
  const macheteDown: [string, string][] = [['wood', 'Machete dropped on wood'], ['stone', 'Machete dropped on stone'], ['water', 'Machete dropped into water']];
  const lanternDown: [string, string][] = [['wood', 'Lantern set down or dropped on wood'], ['stone', 'Lantern set down or dropped on stone']];
  for (const verb of ['set down', 'lose']) {
    t.hand(verb, machete, `the machete meets what it is put or let fall on. ${met}`, [], macheteDown);
    t.hand(verb, lantern, `the lantern meets what it is put or let fall on. ${met}`, [], lanternDown);
    t.hand(verb, disc, 'the disc knocks on the stone or the wood it is put or let fall on', ['Stone disc knocks']);
    t.hand(verb, idol, 'the idol meets the stone it is put or let fall on', ['Idol set down or dropped on stone']);
  }
  t.hand('pick up', machete, 'taken up from where it lies', ['Machete picked up']);

  // The cues that no act of the walker and no event of the walk sets off.
  t.silent(
    'a bed that runs with a place',
    'Swamp at dusk', 'Insect layer', 'Canopy air', 'Water on wood', 'Open water', 'Boat hull', 'Temple air', 'Drips', 'Log run ropes', 'Flooded room', 'The heart',
  );
  t.silent('a bed that runs with the lantern, always', 'Lantern flame', 'Insects at the lantern');
  t.silent(
    'life at random, placed or far off',
    'Bullfrog', 'Tree frogs', 'Heron', 'Owl', 'Night birds', 'Fish breaks the surface', 'Mosquito by the ear', 'Moth taps the lantern glass', 'Single drips',
    'Old timber creaks', 'Living roots creak', 'Grit falls', 'Leaves stir in a gust', 'Branch cracks far off', 'Spider at rest',
    'Hull knocks against the dock', 'Mooring rope stretches',
  );
  t.silent('a sound that only goes with another: the body moving', 'Wet boots', 'Clothes and kit');
  t.silent('a sound that only goes with another: the lantern swinging in the hand', 'Lantern handle squeaks');
  t.silent('of the film\'s opening, which is no act of the walk', 'Pole pushes off the bottom');
  t.silent('not bought: a pick-up message is floating words and makes no sound (messages.soundNote)', 'Pick-up message appears', 'Message clears');
}
