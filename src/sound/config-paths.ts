// The keys of config/showcase.json that the code of src/sound/ reads on the page (the live voice: ./page-voice.ts
// makes the sums' numbers from the page's cut of the config, ./numbers.ts). Each entry is a path of keys from the top
// of the config, joined by dots; a path to an object carries it whole. This file imports nothing and exports one
// constant (src/build/page-cut.ts). It is the same list as SOUND_PATHS of ./numbers.ts, held to it by
// tests/sound/page-voice.test.ts; what the walk and the hands read is in the lists of their own folders.
export const configPaths: readonly string[] = [
  'danger.causes',
  'danger.flashSeconds',
  'danger.returnCue',
  'mix.bedCrossM',
  'mix.bedsBelowEventsDb',
  'mix.distance.farM',
  'mix.distance.nearM',
  'mix.distance.rolloff',
  'mix.force.fullSpeedMs',
  'mix.force.quietDb',
  'mix.force.quietSpeedMs',
  'mix.lifeGapSeconds.max',
  'mix.lifeGapSeconds.min',
  'mix.live.lookAheadSeconds',
  'mix.live.releaseSeconds',
  'mix.live.trimDb',
  'mix.mechanism.joinSeconds',
  'mix.mechanism.stillSeconds',
  'mix.muffle.shutDoorHz',
  'mix.muffle.underWaterHz',
  'mix.room.absorptionOpen',
  'mix.room.absorptionStone',
  'mix.room.absorptionWater',
  'mix.room.sabine',
  'mix.room.speedOfSoundMs',
  'mix.rooms',
  'mix.setBack.dropDb',
  'mix.setBack.returnSeconds',
  'mix.truePeakMaxDb',
  'mix.variation.levelDb',
  'mix.variation.pitchCents',
  'mix.voicesAtOnce',
];
