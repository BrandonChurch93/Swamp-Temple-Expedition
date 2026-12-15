// The keys of config/showcase.json that the code of src/scenes/logrun/ reads on the page (src/core/draw.ts, THE KEYS
// OF THE CONFIG A FOLDER READS). ./blockout.ts, which the five folders after this one share, reads the same keys
// for each of them. This file imports nothing and exports one constant.
export const configPaths: readonly string[] = [
  'units.logrun.area',
  'units.escape.area',
  'units.logrun.build',
  // The escape's cues at its events: a shudder rattles this folder's dressing (../escape/shudder.ts).
  'units.escape.build.eventCues',
  // The escape's grit: a burst falls in this room with the escape's small debris (../escape/grit.ts).
  'units.escape.build.grit',
  'clock.tickHz',
  'walk.bodyWidthM',
  'walk.eyeHeightM',
  'walk.build.stepRiseM',
  'walk.build.logSwingSeconds',
  'walk.build.logSwingPhaseTurns',
  'walk.build.logSpikeReachM',
  'walk.build.logLineSide',
  'hands.items.machete.hand',
  'creatures.spider.unit',
  'creatures.alligator.does',
];
