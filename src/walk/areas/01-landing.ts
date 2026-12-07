// Area 1, the landing. Sources: kit/02-SUBJECT.md, The route (area 1), Mechanisms, The pick-up messages;
// world/layout.json, area 1, path; messages.items; creatures.
import type { AreaBuilder } from '../table.ts';

export function landing(b: AreaBuilder): void {
  const machete = b.tool('machete');
  const lantern = b.tool('lantern');

  const boat = b.state('boat', 'in the boat as it drifts in');
  const dock = b.state('dock', 'on the platform, at the mooring post and the hook');
  const run = b.state('run', 'on the first run of the boardwalk');

  const off = b.act(boat, 'step off', dock);
  const takeMachete = b.act(dock, 'take', dock, { thing: machete, gives: machete });
  const takeLantern = b.act(dock, 'take', dock, { thing: lantern, gives: lantern });
  const on = b.act(dock, 'walk', run);
  b.act(run, 'walk back', dock);
  b.found(machete, dock);
  b.found(lantern, dock);
  b.outline(off, takeMachete, takeLantern, on);

  b.mechanism('Machete in the mooring post', [takeMachete], 'out of the post, in the hand');
  b.mechanism('Lantern hooks', [takeLantern, 'stow', 'hold'], 'take: off the post hook, in the hand. stow: on the belt hook, still lighting. hold: off the belt, held up');
  b.mechanism('Machete sheath', ['stow', 'hold'], 'stow: in the sheath. hold: drawn');

  b.message(machete, 'take', 'from the start, beside the thing', 'the thing is taken');
  b.message(lantern, 'take', 'from the start, beside the thing', 'the thing is taken');
  b.message(machete, 'dropped', 'let go and down for messages.dropSeconds, above the thing; once more, at reading distance, beyond messages.dropFarM; and at the shut way forward, toward the thing', 'picked up; at once where it cannot be reached');
  b.message(lantern, 'dropped', 'let go and down for messages.dropSeconds, above the thing; once more, at reading distance, beyond messages.dropFarM; and at the shut way forward, toward the thing', 'picked up; at once where it cannot be reached');

  const wake = b.beat('alligator', 'its wake crosses the water at the landing', boat, { point: 'The landing wake', reading: 'the wake crosses behind the boat; the walker turns to see it', ruled: true });
  // What the build does (kit/addenda/009-the-layouts-seventh-pass.md, rule 6; the lead's rulings of Dec 4, 2026,
  // 3:18 AM MT and note n2580): the walk's timetable of the arrival (../arrival.ts), in the row's words. Its
  // seconds and the line's length are read here from the config and the layout.
  const told = b.arrivalTold();
  wake.goes = `the animal crosses behind the boat as the boat glides in, on its \`line_before\` of world/layout.json (${told.lengthM.toFixed(1)} m in ${told.crossSeconds} s, walk.build.arrival.crossSeconds), and draws a wake as it goes. It goes under while it still glides, over the last ${told.underSeconds} s (underSeconds), and is wholly under at that line's end. From there to its rest it is under water and not drawn (${told.hiddenSeconds} s, hiddenSeconds). At its rest it comes straight up from wholly under to afloat in ${told.upSeconds} s (upSeconds), drawn from the first tick of its way up and with no wake, and lies afloat there by the time the walker stands on the platform and first faces the boardwalk: ahead of him and to his left (kit/addenda/009-the-layouts-seventh-pass.md, rule 6; src/walk/arrival.ts). The timetable runs on the ticks of a walk made in the table's first state at no set-back's start, as the boat's glide in does; in every other walk the arrival is over, and the animal lies afloat at its rest until its next beat`;
  const frogs = b.small('frogs', dock);
  b.small('fireflies', run);
  b.mechanism('Small reactions', [off], 'frogs jump');

  // The cues, by their names in the sound list. The steps' own cues are with the act `step` (everywhere.ts).
  b.start('the boat comes in to the dock, and its bow nudges it', 'Bow nudges the dock');
  b.sound(off, 'Boat deck');
  b.sound(takeMachete, 'Machete pulled out of the post');
  b.sound(takeLantern, 'Lantern lifted off its hook');
  b.sound(wake, 'Alligator glides past');
  b.sound(frogs, 'Frog jumps in');
}
