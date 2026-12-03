// The keys of the config that the folders under src/scenes/ read on the page (src/core/draw.ts, THE KEYS OF THE
// CONFIG A FOLDER READS). This file imports nothing. The near units' own keys are added by the builder of the
// near half; a unit of the far half lists its own in `src/scenes/<unit>/config-paths.ts`.
export const configPaths: readonly string[] = [
  'units.landing.build',
  'units.boardwalk.build',
  'units.crossing.build',
  'units.causeway.build',
  'units.gate.build',
  'hands.items.machete.hand',
  'hands.items.lantern.hand',
  'hands.items.disc.hand',
  'walk.eyeHeightM',
  'walk.bodyWidthM',
  'walk.build.stepRiseM',
];
