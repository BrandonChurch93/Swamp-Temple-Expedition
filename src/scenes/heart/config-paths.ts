// The keys of config/showcase.json that the code of src/scenes/heart/ reads on the page (src/core/draw.ts, THE
// KEYS OF THE CONFIG A FOLDER READS), through ../logrun/blockout.ts and ../logrun/takes.ts. This file imports
// nothing and exports one constant.
export const configPaths: readonly string[] = [
  'units.heart.area',
  'units.heart.build',
  'units.logrun.build',
  // The time the cut pieces of the roots round the idol take to their rest: the gate's (`units.gate.build.cut.fallSeconds`), until the heart has a key of its own (./roots.ts).
  'units.gate.build',
  'clock.tickHz',
  'walk.bodyWidthM',
  'walk.build.stepRiseM',
  'hands.items.machete.hand',
  'creatures.spider.unit',
  'creatures.alligator.does',
];
