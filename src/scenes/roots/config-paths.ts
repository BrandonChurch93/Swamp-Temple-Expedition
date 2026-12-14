// The keys of config/showcase.json that the code of src/scenes/roots/ reads on the page (src/core/draw.ts, THE KEYS
// OF THE CONFIG A FOLDER READS), through ../logrun/blockout.ts and ../logrun/takes.ts. This file imports nothing
// and exports one constant.
export const configPaths: readonly string[] = [
  'units.roots.area',
  'units.roots.build.models',
  'units.roots.build.files',
  'units.logrun.build',
  // The escape's cues at its events: a shudder rattles this folder's dressing (../escape/shudder.ts).
  'units.escape.build.eventCues',
  // The escape's grit: a burst falls in this room with the escape's small debris (../escape/grit.ts).
  'units.escape.build.grit',
  'clock.tickHz',
  'walk.bodyWidthM',
  'walk.eyeHeightM',
  'walk.build.stepRiseM',
  'hands.items.machete.hand',
  'hands.items.lantern.hand',
  'creatures.spider.unit',
  'creatures.alligator.does',
];
