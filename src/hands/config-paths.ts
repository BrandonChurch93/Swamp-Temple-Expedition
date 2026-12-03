// The keys of config/showcase.json that the code of src/hands/ reads (src/core/draw.ts, THE KEYS OF THE CONFIG A
// FOLDER READS). Each entry is a path of keys from the top of the config, joined by dots; a path to an object
// carries it whole. This file imports nothing and exports one constant. The table of the walk, which the hands
// read their things and the numbers of `messages` from, is made from the paths that src/walk/config-paths.ts
// lists; the hand of each thing and the words of the messages are read here too, and so are named here too.
// The unit of the hands is named by one key of it, as the walk names the other units: every thing the hands draw
// carries the unit, and the page holds it to the units of the config it carries.
// ./config-paths.test.ts holds this list to what the hands' code reads.
export const configPaths: readonly string[] = [
  'units.hands.area',
  'hands.build',
  'hands.items.machete.hand',
  'hands.items.lantern.hand',
  'hands.items.disc.hand',
  'hands.items.idol.hand',
  'messages.items',
  'messages.neededLater',
  'engine.wordsLetterHeightM',
];
