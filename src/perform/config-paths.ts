// The keys of config/showcase.json that the code of src/perform/ reads itself. Each entry is a path of keys from
// the top of the config, joined by dots; a path to an object carries it whole. This file imports nothing and
// exports one constant. What the walk, the hands and the scenes read is in the lists of their own folders.
export const configPaths: readonly string[] = [
  'clock.tickHz',
  'engine.desktopHandDownM',
  'engine.desktopHandNearM',
  'engine.desktopHandSideM',
  'engine.desktopLoweredHeadM',
  'formats.captureFovDegrees',
  'formats.preview',
  'hands.build.lanternUpBelowEyesM',
  'hands.build.reachM',
  'hands.build.stowReachM',
  'hands.items',
  'performer.build',
  'seed',
  'units',
  'walk.bodyWidthM',
  'walk.build.stepRiseM',
  'walk.eyeHeightM',
  'walk.minPlayMinutes',
  'walk.runSpeedMps',
  'walk.stepLengthM',
  'walk.wadeSpeedMps',
  'walk.walkSpeedMps',
];
