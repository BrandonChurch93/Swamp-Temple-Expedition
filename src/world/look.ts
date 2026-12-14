// The look's numbers, read (kit/05-ARCHITECTURE.md, The config; kit/04-LOOK.md, 3. The light). They live in
// the one data file `look.file` of config/showcase.json, which the quality team owns, and nowhere else: no
// number of the look is a literal in code. This file reads that data strictly: a key that is not there, or
// that holds the wrong kind of thing, is a loud failure with the path of the key, never a silent default.
//
// The shape of the data: each key has its note beside it, in a key of the same name ending in `Note`.
// A colour is three numbers (red, green, blue) in linear light.

/** Three numbers: a colour in linear light, or a triple along x, y and z. */
export type Triple = readonly [number, number, number];

/** One light group: its strength and its colour. */
export interface GroupNumbers {
  strength: number;
  colour: Triple;
}

/** A row of `inside.openSkyByArea` of the look file: the sky over a room that stands open to it, and its air. */
export interface OpenSky { horizonColour: Triple; zenithColour: Triple; zenithAtUp01: number; strength: number; sunGlow01: number; mistTimes: number; mistSky01: number; shaftHalfWidthM: number; /** The crowns of the trees beyond the room's wall, in the sky's haze: the nearer row's highest top as the rise of the eye's way (0 along the ground, 1 straight up), its lowest top as a share of that, the edge's softness, the lumps round one whole turn, the colour, and the farther row's top and how far it pales toward the sky. */ crowns?: { topUp01: number; lowShare01: number; softUp01: number; perTurn: number; colour: Triple; farUp01: number; farPale01: number } }

/**
 * The gaps across one opening (`inside.shaftSplitByFire`): `across` is the way across the opening the gaps follow
 * one another, in the layout's frame; one gap every `everyM` metres, `passM` wide, its edge soft over `softM`; each
 * gap wanders from its even place by up to `wanderM`, swinging once over `wanderEveryM` across the opening.
 */
export interface ShaftSplit { across: Triple; everyM: number; passM: number; softM: number; wanderM: number; wanderEveryM: number; crossEveryM?: number; crossPassM?: number; /** How far the shaft's glow in the mist thins as its light spreads below its opening: 0 not at all, 1 by the square of the way. */ spread01?: number; haze01?: number }

/**
 * One shaft of a room while water has risen in it (`shafts` of a row of `inside.risenAirByArea`), by the name of its
 * entry of `fires` in world/layout.json. Each key the row names stands in place of the shaft's own number of the
 * way in: `tint` in place of `shaftTintByFire` (its light on the stone), `airTint` in place of the tint of its air,
 * `mistTimes` in place of its row of `shaftMistTimesByFire`, `split` in place of its row of `shaftSplitByFire`.
 * A key the row leaves out stands as on the way in.
 */
export interface RisenShaft { tint?: Triple; airTint?: Triple; mistTimes?: number; split?: ShaftSplit }

/**
 * The roof light, the shafts and the mist of one room while water has risen in it (a row of
 * `inside.risenAirByArea`): the flood of the escape (./pool.ts, risenOf). `mistTimes` is what the room's thin mist
 * is taken times (the spray and dust of the water that bursts in); `lowMistTimes` stands in place of the room's
 * row of `lowMistTimesByArea`; `backTimes` and `backTint` are what the light the room throws back is taken times
 * in the mist alone (the spray sends the shafts' light on round the room); `shafts` are the room's shafts.
 * `softTimes`, where the row names it, is the share that stands of the daylight thrown back on what the eye sees
 * (`bounce01`, the soft light from all round) while the eye stands in the room: 0 to 1, never more than on the way
 * in (kit/04-LOOK.md, the escape: "inside, the last daylight, paler than on the way in"); left out, the whole.
 */
export interface RisenAir { mistTimes: number; lowMistTimes: number; backTimes: number; backTint: Triple; shafts: Record<string, RisenShaft>; softTimes?: number }

export interface LookNumbers {
  /** One entry for each name of `look.lightGroups`, and no other. */
  lightGroups: Record<string, GroupNumbers>;
  sky: GroupNumbers & { groundColour: Triple; awayFromSunColour: Triple };
  lantern: GroupNumbers & { reachM: number; flickerShare01: number; flickerHz: number; fogScatter: number; nearM: number; leastM: number };
  /** `blendM`: the width in metres of the stretch astride an area's side walls over which the exposure goes from one area's number to the next (./index.ts, `exposureAt`); 0, or a file without the key: a switch at the wall. */
  exposure: { byArea: Record<string, number>; easeSeconds: number; blendM: number };
  /** The first light of the inside (./inside.ts): the daylight through the openings world/layout.json gives. */
  inside: {
    shaftState: string; openingKind: string; shaftAlong: Triple; shaftAlongByFire: Record<string, Triple>; shaftFromMByFire: Record<string, number>; shaftTintByFire: Record<string, Triple>;
    /**
     * `shaftMistTimesByFire`: what `shaftMistTimes` is multiplied by for one shaft, by the name of its entry of `fires`
     * in world/layout.json: that shaft's light in the air, apart from its light on the stone. A shaft with no row
     * stands as `shaftMistTimes` alone has it.
     */
    shaftMistTimesByFire: Record<string, number>;
    /**
     * `airTint` of a row of `shaftMistTimesByFire`, where the row names one: what the group's light is multiplied by
     * in that shaft's AIR alone (the mist it stands in), red, green and blue, in place of the shaft's tint
     * (`shaftTintByFire`), which goes on holding for its light on the stone. A shaft whose row names none has its
     * tint in the air as on the stone.
     */
    shaftAirTintByFire: Record<string, Triple>;
    /**
     * `shaftSplitByFire`: what hangs across one opening (roots, the broken edge of a slab) and lets its light through
     * in gaps, by the name of its entry of `fires` in world/layout.json: the light comes in as rays side by side, not
     * as one slab. A shaft with no row comes in whole, as before this key stood.
     */
    shaftSplitByFire: Record<string, ShaftSplit>;
    shaftHalfWidthM: number; shaftFromM: number; shaftSoft01: number; shaftEdgeSoftM: number; shaftCutCells: number; bounce01: number; bounceBelowTimes: number; lanternTimes: number; lanternLeastM: number;
    /**
     * `lanternTimesByArea`: the carried light's strength in one room, by its area's id in world/layout.json, times
     * this number in place of `lanternTimes`. A room with no row burns it by `lanternTimes`, as before the key stood.
     */
    lanternTimesByArea: Record<string, number>;
    /**
     * `lowMistTimesByArea`: the low mist of one room, by its area's id in world/layout.json: `lowMistPerM` is taken
     * times this number there, in the mist's pass and in the glow a wet surface mirrors. A room with no row holds
     * the common low mist, as before the key stood.
     */
    lowMistTimesByArea: Record<string, number>;
    /**
     * `risenAirByArea`: the roof light, the shafts and the mist of one room while water has risen in it (the flood
     * of the escape; ./pool.ts, risenOf), by its area's id in world/layout.json. A room with no row, a room whose
     * water has not risen, and a file without the key are lit and misted as before the key stood.
     */
    risenAirByArea?: Record<string, RisenAir>;
    /**
     * `bounceTimesByArea`: the daylight one room throws back (`bounce01`) on what stands in it, by its area's id in
     * world/layout.json, times this number, and the length beyond the room's bounds over which that eases back to
     * the common share. A room with no row is lit by `bounce01` alone, as before the key stood.
     */
    bounceTimesByArea: Record<string, { times: number; easeM: number }>;
    /** `wetFloorByArea`: how wet the floor of one room stands, 0 to 1, by its area's id in world/layout.json: every face that looks up inside the room's box (the box of its row of `bounceTimesByArea`, which it must have). A room with no row keeps its floor as dry as its shape has it. */
    wetFloorByArea: Record<string, { wet01: number }>;
    /** `bounceTintByArea`: the colour of the daylight one room throws back, by its area's id in world/layout.json: three shares the room's soft light is taken times, inside the box of its row of `bounceTimesByArea` (which it must have), eased out as that row is. A room with no row throws its daylight back in the light's own colour. */
    bounceTintByArea: Record<string, { tint: Triple }>;
    /** `bounceRoofByArea`: the share of a room's soft light that a face keeps which looks straight down (the room's roof), by its area's id in world/layout.json, inside the box of its row of `bounceTimesByArea` (which it must have), eased out as that row is; a face that looks along the ground or up keeps it whole. A room with no row lights its roof as its walls. */
    bounceRoofByArea: Record<string, { roof01: number }>;
    /** The air of the inside (./air.ts): the thin mist all through a room, the low mist on its floor and the height it thins over. */
    mistPerM: number; lowMistPerM: number; lowMistHeightM: number; shaftMistTimes: number; /** The share of a shaft's glow in the mist that a wet surface mirrors: 1 = as still water mirrors it. */ wetGlow01: number; /** How wide the patches are in which water stands on a wet face, in metres, and the share of the glow the damp stone between them mirrors. */ wetGlowPatchM: number; wetGlowDamp01: number;
    /**
     * `openSkyByArea`: a room of the inside that stands open to the sky, by its area's id in world/layout.json: the
     * sky seen above its walls, how many times the common mist its air holds, and the share of the sky's light that mist sends on.
     */
    openSkyByArea: Record<string, OpenSky>;
  };
  toneCurve: { a: number; b: number; c: number; d: number; e: number };
  grade: { shadowTint: Triple; highlightTint: Triple; saturation: number; contrast: number; vignette: number; grain01: number };
  fog: {
    densityPerM: number; lowFalloffM: number; highShare01: number; noiseScalePerM: Triple; driftPerSecond: Triple;
    noiseFloor01: number; noiseGain: number; marchStepsByTier: Record<string, number>; maxDistanceM: number; sunScatter: number; skyScatter: number;
    forwardG: number; forwardShare01: number; wideG: number; wideShare01: number; noiseSide: number;
    noiseOctaveShares: Triple; noiseContrast: readonly [number, number];
    nearClearM: number; nearFullM: number; nearShare01: number;
    sunPale01: number;
    /**
     * `fog.byArea`: the outside's air where the eyes stand well inside one area's box, by the area's id in
     * world/layout.json: its density, the share of the sky's light it turns toward the eyes, and what that light is
     * multiplied by. `fromEdgeM` is the pair of depths inside the box, in metres from its nearest side wall, between
     * which the row comes in: none of it at the first, all of it at the second. `sky.byArea` has the same areas.
     * `sunScatter` is the share of the sun's light that the place's mist turns toward the eyes; a row may leave the
     * key out, and has the file's own `fog.sunScatter` then (the lead's note n2810, point 4, of Dec 5, 2026).
     * `sunPale01` is how far the place's mist takes the sun's colour toward grey, as `fog.sunPale01` does for the
     * whole outside; a row may leave the key out, and has the file's own then (the lead's note n3047, line 4, of
     * Dec 6, 2026: warm light in the gate's far air).
     */
    byArea: Record<string, { densityPerM: number; skyScatter: number; sunScatter: number; sunPale01: number; ambientTint: Triple; fromEdgeM: readonly [number, number] }>;
  };
  shadow: { mapSize: number; bias: number; normalBias: number; marginM: number; fogBias: number; sunDistanceM: number };
  /** What stands around a surface and comes back from it where it is wet, metal or glass. */
  /** `softLightByPlace`: the share of the soft light from all round that reaches a thing at a place, by the name of the place's solid in world/layout.json. */
  /** `sideLightByPlace`: the sun's light come round to one thing from the side, by the name of the place's solid in world/layout.json: the surface it falls on, the way to the light, its colour, its strength, the share of the soft light from all round left in its shade, and the length both ease out over beyond the box. */
  surround: { strength: number; aboveColour: Triple; belowColour: Triple; bankUp01: number; awayShare01: number; sidePx: number; softLightByPlace: Record<string, number>; sideLightByPlace: Record<string, { surface: string; toLight: Triple; colour: Triple; strength: number; shade01: number; easeM: number }> };
  /** The far trunks beyond the areas: how many, how far, how thick, how high, and the surface they wear. */
  farTrunks: { count: number; nearM: number; farM: number; girthM: readonly [number, number]; heightM: number; flare: number; flareHeightM: number; sinkM: number; topShare01: number; sides: number; surface: string };
  /**
   * What is seen where nothing stands. A row of `byArea` holds a place's own colour at the horizon and its strength;
   * `sunGlow01` is the share of the glow round the sun (`sunGlow`) that is seen from the place; a row may leave the
   * key out, and has the whole glow then (the lead's note n3047, line 4, of Dec 6, 2026: the gate's far air has no
   * white patch between its far trunks).
   */
  skySeen: { horizonColour: Triple; zenithColour: Triple; zenithAtUp01: number; strength: number; sunGlow: readonly number[]; domeRadiusM: number; domeSides: number; byArea: Record<string, { horizonColour: Triple; strength: number; sunGlow01: number }> };
  water: {
    deepColour: Triple; deepSun01: number; weedSlant: readonly [number, number]; weedFleck: Triple; weedFlecksPerLength: number; weedShoreReachM: number; weedShore01: number; weedShoreCellM: number; weedShoreUnderM: number; weedShoreRiseM: number; fresnelFloor01: number; fresnelPower: number; mirrorScale01: number; mirrorKeepUnderM: number;
    mirrorFogPerM: number; rippleCount: number; rippleLengthM: readonly [number, number]; rippleSlope: number;
    rippleSpeedMps: readonly [number, number]; rippleBend: number; weedColour: Triple; weedCover01: number; weedPatchM: number;
    murkColour: Triple; /** The murk of water that stands under a roof, for an eye under its top: its colour, and how much of the room's light on the water it sends to that eye. */ roomMurkColour: Triple; roomMurkLight: number; /** Water that stands under a roof holds silt: how far the eye sees down through it, what it gives back of the light on it, and the share of a shaft's own light that it gives back. */ roomSightM: number; /** How far the eye that stands over a room's water sees down through its silt to the bed, in metres: a number of its own, apart from roomSightM, which stays the sight of the eye under the water's top (./pool.ts reads it, and nothing else does). */ roomSightOverM: number; /** The length of a room's water that lays the water's hue once on what is seen through it, in metres: water under a roof is clearer than the swamp's (seeIntoM). */ roomSeeIntoM: number; roomSiltColour: Triple; /** The share of the room's own soft light on the water that the silt gives back. */ roomSiltSoft01: number; roomSiltSun01: number; /** Round where a shaft falls on such water the silt carries its light on: the share of the lit pool's light that stands at the pool's rim, and the length over which it dies away from there. */ roomSiltSpread01: number; roomSiltSpreadM: number; /** The light a lit pool of a room's water throws up on the roof and walls over it: the share of the shaft's light, the reach in metres at which a half of it is left, and the length in metres of one mesh of its net of ripples on the stone. */ roomThrow01: number; /** The share of that thrown light a face takes that does not look down at the water: a wall. */ roomThrowWall01: number; /** The colour the water gives that thrown light: three shares of the shaft's light, each from 0 to 1. */ roomThrowTint: Triple; roomThrowM: number; roomThrowEveryM: number; murkSightM: number; ringMax: number; ringSpeedMps: number; ringLengthM: number; ringWidthM: number; ringLifeSeconds: number; ringSlope: number; wakeMax: number; wakeHalfAngleDeg: number; wakeLifeSeconds: number; wakeSlope: number; wakeGlint01: number; /** The carried light on a wake: `wakeLampShine01`, the share of the lantern's light the flank of a crest that leans toward the flame sends to the eye (it falls with the flame's own distance, reach and least distance); `wakeLampSharp`, how narrow the lit part of the flank is (a power: 1 is the whole flank). The two stand together or not at all: left out, no wake takes the lantern's light and the waters are drawn by the same lines as before the keys stood. */ wakeLampShine01?: number; wakeLampSharp?: number; wakeCrestWidthM: number; wakeCrests: number;
    seeIntoM: number; murkLight: number; underWindowCos: number; underWindowSoft: number; underWindowLight: number; underMirror01: number; /** The small ripples of the top of a room's water, for an eye under it: their slope, their length in metres, their turns a second. */ underRippleSlope: number; underRippleEveryM: number; underRippleTurnsPerS: number; /** How far the room's long swells push those ripples about, in turns of a ripple. */ underRippleWanderTurns: number; /** `roomRippleSlope`: the slope of those same small ripples for an eye over a room's water: by it the mirror on the water wavers. 0 leaves the long swells alone. */ roomRippleSlope: number; /** `roomRippleShiftM`: how far, in metres, those ripples at their steepest shift the place where a shaft's light is read on a room's water: by it the rim of the lit pool wavers with the ripples and has no ruled edge. 0 leaves the rim as the opening cuts it. */ roomRippleShiftM: number; /** `roomRippleSecond`: a second pattern of those ripples for an eye over a room's water, laid over the first so that the two stand in no rows: its length as a multiple of the first's, its turn against the first in turns of a full circle, and its share of the ripples (0 leaves the first alone). */ roomRippleSecond: Triple; rippleFade: readonly [number, number]; weedLight: number;
    calmPatchM: number; calmDriftPerSecond: number; calmFloor01: number; calmGain: number; bendFadePerM: number; weedFineM: number; weedFineShare01: number; weedEdge01: number; weedSpeckM: number; weedSpeckShare01: number; weedMirror01: number; shadowBias: number; reachM: number;
    /** The scum: a thin pale skin in patches and at every waterline (kit/04-LOOK.md, 3; kit/03-METHOD.md, Water). Its colour, the length of a patch, the share of open water it covers, the softness of a patch's edge, how strongly the shore draws it, and how much of what lies under it the skin hides. */
    scumColour: Triple; scumPatchM: number; scumCover01: number; scumEdge01: number; scumShore01: number; scumFilm01: number;
    /** The floating leaves: one at the most in a cell of `leafCellM`, by the seed; the share of cells that hold one on open water and what the shore adds; a leaf's length, how much smaller the smallest is, its width over its length; its colour and how much darker the darkest is; the width of the small round it drifts on and its speed along it. */
    leafCellM: number; leafShare01: number; leafShore01: number; leafLengthM: number; leafSmall01: number; leafWidth01: number; leafColour: Triple; leafShade01: number; leafDriftM: number; leafDriftMps: number;
    /** The parting: the share of the duckweed, the scum and the leaves that a ring or a wake at its full strength pushes aside where it has passed. */
    partShare01: number;
    /**
     * Water that has risen in a room (the flood of the escape): the block `water.risen` of the look file, or null
     * where the file leaves it out, and then such water is drawn as every other room's water is (./pool.ts, risenOf).
     */
    risen: RisenWater | null;
  };
  lens: { apertureM: number; focusM: number; nearM: number; farM: number };
  dust: { perCubicM: number; sizeM: number; brightness: number };
  standIn: { albedo01: number; roughness01: number };
  surfaces: {
    rimGain: number; rimPower: number; rimAir01: number; rimWrap: number; mossColour: Triple; lichenColour: Triple; mossPatchM: number; lichenM: number; lichenUp: number; fineM: number; mossUp: number; mossLow: number; mossLowM: number; mossEdge: number; mossSoft: number; mossBreak: number; mossThin01: number; mossMask01: number; lichenFarShare01: number; lichenClusterM: number; lichenCluster01: number;
    wetBandM: number; wetDarken01: number; wetRoughness01: number; /** `wetSunMirror01`: what a wet, glossy surface mirrors of the sun, as a share of what it would mirror dry at that gloss: 1 leaves it whole, as before the key stood. */ wetSunMirror01: number; hollowDarken01: number; /** `hollowMirror01`, `hollowSoft01`: what a surface keeps deep in a hollow (the mask's blue 0) of the light it mirrors toward the eye, and of the soft light on its colour: 1 leaves each whole, as before the keys stood. */ hollowMirror01: number; hollowSoft01: number; /** `hollowDeep01`: the mask's blue under which a face lies in a hollow for those two shares: at 0 they hold whole, from this number up the face is open and keeps all of its light. Over 0, at most 1. */ hollowDeep01: number; furrowWidth01: number; plankVary01: number; seamWidth01: number; seamFaceSin: number;
    /** The sheets a maker lays beside a unit's models (./maps.ts). */
    sheets: { alphaCut01: number; anisotropy: number };
    /** `lanternThroughByName`: the share of the carried light on the far face of a surface that comes through its thin parts, by the surface's name; a surface without a row lets none through. It stands in for a thinness value at each point until the hands' file carries one. */
    lanternThroughByName: Record<string, number>;
    /** `coatByName`: a coat of hair over a surface, by the surface's name: `sheen`, how much more of the light on it a point sends to the eye where the skin turns from the eye, and `soft01`, how far the coat hides the skin's gleam and fine relief; a surface without a row has no coat. */
    coatByName: Record<string, { sheen: number; soft01: number }>;
    /** `coatMirrorByName`: how much of the mirrored light of a surface is left where its coat of hair stands whole, by the surface's name: `mirror01`, 1 for all of it and 0 for none; a surface without a row keeps all of it, and a row wants a coat of that name (`coatByName`). */
    coatMirrorByName: Record<string, { mirror01: number }>;
    /** `rimConeByName`: the share of a surface's rim that the light of an inside opening's cone gives where the cone stands behind the shape, by the surface's name: `cone01`, 0 to 1 of what the sun's own light would give; a surface without a row takes its rim from the sun alone, and a row wants a surface with a rim (`rim01` over 0). `coated01`: the share of that rim left on skin under a coat at its full length, 0 to 1 (1: the skin takes it whole, as a surface with no coat does). */
    rimConeByName: Record<string, { cone01: number; coated01: number }>;
    /** `wearByUnit`: the surface that the built models of one unit wear in place of the one their files name, by the unit's name in the config and then by the name the file gives: `wears`, the name of the surface worn. It is for a place whose own bark or stone has a row here while the maker's files still name the shared one. A unit without a row, and a name without one in the unit's row, wear what the file names; the maker's sheets are still found by the file's own name. */
    wearByUnit: Record<string, Record<string, string>>;
    /** `coursesByName`: the courses of a wall of blocks, by the surface's name: `courseM`, the height of a course; `blockM`, the length of a block along it; `jointM`, how far the dark of a joint reaches from its middle; `jointMoss`, what a joint adds to the moss's field. A surface without a row has no courses. The joints are laid by the place in the world alone, never by the turning normal, so that carved stone wears them without a swirl. */
    /** `pitsByName`: the pits and pocks in a stone's face, by the surface's name: `pit01`, how much of the face's colour a pit's middle takes away; `pitM`, the size of the pits' field in metres; `pitDeepM`, how deep a pit's middle lies. A surface with no row has none. */
    pitsByName: Record<string, { pit01: number; pitM: number; pitDeepM: number }>;
    /** `mossRunsByName`: the moss that runs down a wall where water seeps, by the surface's name: `run01`, how much a run adds to the moss's field (1 lays moss on a bare face); `runAcrossM`, a run's width in metres; `runDownM`, its length down the wall. A surface with no row has none. */
    mossRunsByName: Record<string, { run01: number; runAcrossM: number; runDownM: number }>;
    coursesByName: Record<string, { courseM: number; blockM: number; jointM: number; jointMoss: number; wearM: number; wearDeepM: number; wearDark01: number; stain01: number; stainM: readonly [number, number] }>;
    /** One entry for each material name the look draws. */
    byName: Record<string, SurfaceNumbers>;
  };
}

/** One surface, by the name of its material: its two colours, its grain, its relief, its seams, and what grows on it. */
export interface SurfaceNumbers {
  colour: Triple; darkColour: Triple; roughness01: number; grainM: readonly [number, number]; furrow01: number; reliefM: number; seamM: number; moss01: number; lichen01: number;
  /** How many times the look's one size of a lichen speck a speck measures on this surface (1: as everywhere), and what is added to the field the lichen grows from (0: as everywhere). */
  lichenSizeTimes: number; lichenMore: number; wetGloss01: number;
  /** What the surface's own colour is multiplied by where the mesh's own tint (`_TINT`) is 1: red, green, blue; 1, 1, 1 leaves it. */
  secondTint: Triple;
  /** How many times the look's one weight of a model's moss mask counts on this surface (1: as everywhere). */
  mossMaskTimes: number;
  /** How much of a metal it is, and the light it gives by itself (0 for everything but a flame and a firefly). */
  metal01: number; glow: number;
  /**
   * `glowCore01`, a key a surface may leave out: how far the surface's own glow (`glow`) goes pale where its face
   * looks at the eye, 0 to 1 (1: at the middle all three shares of the glow stand at its strongest one); where the
   * face turns away from the eye, at the shape's edge, the glow keeps the row's colour. The surface's own glow alone:
   * no light that falls on it and none that is thrown. A surface that leaves the key out, or holds it at 0, is drawn
   * by the same lines as before the key stood (./surfaces.ts, glowCoreLines).
   */
  glowCore01?: number;
  /**
   * `tear`, four keys a surface of running water may leave out, all four or none (`tear01`, `tearM`, `tearOverM`,
   * `tearFoam01`): the water is cut away in gaps that run along its flow (./surfaces.ts, tornLines). `tear01` is the
   * number of the made grain under which the water is gone, 0 to 1 (the grain lies mostly between 0.3 and 0.7: at 0.5
   * about half is gone); `tearM` is how long and how wide a gap is, in metres, along the flow and across it;
   * `tearOverM` is how far down from the lip the tearing grows from none to whole; `tearFoam01` is how far the water at
   * a gap's edge goes to its foam (the row's colour times its second tint), 0 to 1. A surface that leaves the keys out,
   * or holds `tear01` at 0, is drawn by the same lines as before the keys stood.
   */
  tear?: { tear01: number; tearM: readonly [number, number]; overM: number; foam01: number };
  /**
   * `puffSoft01`, a key a surface may leave out: with it, a particle that flies in this surface (./flying.ts) is drawn
   * round and not square, and the key says how much of its half width, from its rim inward, thins to nothing: 0 a
   * round disc with a hard rim, 1 soft from its middle out. A surface that leaves the key out has its particles
   * drawn as the squares they were before the key stood. It is read by what flies alone: no surface of a shape reads it.
   */
  puffSoft01?: number;
  /**
   * `puffMistM` and `puffMist01`, keys a surface may leave out, both or neither, read by what flies only where `puffSoft01` stands
   * (the deputy's note n4813 of Dec 13, 2026, 5:07 PM MT, on the blind reader's word of the escape's spray: "a clump
   * of same-size round beads, like polystyrene balls": it wants mist): the particles of a source of this surface
   * whose side is over `fromM` are laid thinner over what stands behind them, down to `mist01` of a particle at
   * `toM` and over: mist. A source whose particles are `fromM` wide or less wears the row's own material, as before
   * the keys stood, and so does every source of a row without the keys (./flying.ts, flyingMistShare).
   */
  puffMist?: { fromM: number; toM: number; mist01: number };
  /** What a maker's colour sheet is multiplied by on this surface. */
  sheetTint: Triple;
  /** How much of the light on the far face of a thin surface comes through to the near one. */
  through01: number;
  /** 1 where the shape that wears this surface is carried or moves by itself: its grain goes with the shape. */
  carried01: number;
  /** How much of the look's rim of sunlight this surface takes at its edge when it is seen against the sun (bark, moss and vines have a fuzz that catches it; stone and metal have none). */
  rim01: number;
  /** How much of what lies behind this surface is seen through it (0 for everything that is not clear; a lantern's glass). */
  clear01: number;
  /**
   * The light a surface sends back toward a point light (an eye at night in a lantern's light): `lanternBack`, how
   * many times the light that falls on it comes back along the light's own way (0 or more: the back of an eye gathers
   * it, so it may be over 1); `lanternBackSharp`, how fast it goes out as the eye that sees leaves the line
   * from the light (a power: higher is a narrower shine); `lanternBackColour`, its colour. The three stand together or
   * not at all: a surface that leaves them out sends nothing back and is drawn by the same lines as before they stood.
   */
  lanternBack?: number; lanternBackSharp?: number; lanternBackColour?: Triple;
  /**
   * The wet line where the surface crosses the swamp's water: `wetLine01`, how far its colour goes to `wetLineColour`
   * at the line; `wetLineM`, the line's half height over and under the water in metres. It is lit as the surface is
   * lit and gives no light of its own. The three stand together or not at all: left out, no line and the lines of before.
   */
  wetLine01?: number; wetLineM?: number; wetLineColour?: Triple;
  /** The height of this surface's own wet band over the water in metres, in the place of the look's one (`surfaces.wetBandM`); left out, the look's one. */
  wetBandM?: number;
}

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

/** A strict reader of one object of the file: every read names its path, and a miss throws. */
class Reader {
  private readonly data: Record<string, unknown>;
  private readonly path: string;

  constructor(data: unknown, path: string) {
    if (!isRecord(data)) throw new Error(`The look file has no object at \`${path}\`.`);
    this.data = data;
    this.path = path;
  }

  private at(key: string): unknown {
    if (!Object.hasOwn(this.data, key)) throw new Error(`The look file has no key \`${this.path}.${key}\`.`);
    const note = this.data[`${key}Note`];
    if (typeof note !== 'string' || note.length === 0) throw new Error(`The look file has no note beside \`${this.path}.${key}\` (the key \`${key}Note\`): every number of the look says what it is.`);
    return this.data[key];
  }

  /** Whether the object has the key: for the few keys that an object may leave out. */
  has(key: string): boolean {
    return Object.hasOwn(this.data, key);
  }

  number(key: string): number {
    const v = this.at(key);
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`\`${this.path}.${key}\` of the look file is not a number.`);
    return v;
  }

  text(key: string): string {
    const v = this.at(key);
    if (typeof v !== 'string' || v.length === 0) throw new Error(`\`${this.path}.${key}\` of the look file is no text.`);
    return v;
  }

  list(key: string, count: number): number[] {
    const v = this.at(key);
    if (!Array.isArray(v) || v.length !== count || !v.every((n) => typeof n === 'number' && Number.isFinite(n))) throw new Error(`\`${this.path}.${key}\` of the look file is not a list of ${count} numbers.`);
    return v as number[];
  }

  triple(key: string): Triple {
    return this.list(key, 3) as unknown as Triple;
  }

  pair(key: string): readonly [number, number] {
    return this.list(key, 2) as unknown as readonly [number, number];
  }

  child(key: string): Reader {
    if (!Object.hasOwn(this.data, key)) throw new Error(`The look file has no key \`${this.path}.${key}\`.`);
    return new Reader(this.data[key], `${this.path}.${key}`);
  }

  /** The names of the entries that are objects: the keys but for the notes. */
  names(): string[] {
    return Object.keys(this.data).filter((k) => isRecord(this.data[k]));
  }

  /** The names of the entries that are numbers. */
  numbers(key: string): Record<string, number> {
    const v = this.at(key);
    if (!isRecord(v)) throw new Error(`\`${this.path}.${key}\` of the look file is not an object of numbers.`);
    for (const [name, n] of Object.entries(v)) if (typeof n !== 'number' || !Number.isFinite(n)) throw new Error(`\`${this.path}.${key}.${name}\` of the look file is not a number.`);
    return v as Record<string, number>;
  }
}

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x));

/**
 * The look of water that has risen in a room, where it parts from the water that stands in one (./pool.ts): what
 * the silt in it gives back and how far the eye sees into it, how it runs, and the foam it carries.
 */
export interface RisenWater {
  /** The colour of the silt it carries, and the shares of a shaft's light and of the room's even light that it gives back. */
  siltColour: Triple; siltSun01: number; siltSoft01: number;
  /** How far the eye over it sees down into it, and the length of water that lays the water's hue on a thing once, in metres. */
  sightOverM: number; seeIntoM: number;
  /** The slope of its small ripples for an eye over it. */
  rippleSlope: number;
  /** Where it runs to, in plan (x, z; made one long), and how fast, in metres a second: its ripples and its foam go with it. */
  runTo: readonly [number, number]; runMps: number;
  /** The foam: its colour; the share of the water it covers; the length of a patch across the run, in metres; how many times longer a patch is along the run; how soft a patch's rim is. */
  foamColour: Triple; foamCover01: number; foamPatchM: number; foamStretch: number; foamSoft01: number;
  /** The froth along the sides of the room that the water runs along: how far from a side it reaches, in metres, and what it adds there. */
  foamSideM: number; foamSide01: number;
  /** The foam round where water that flies comes down on it: how far past the place it reaches, in metres, and what it adds there. */
  foamFootM: number; foamFoot01: number;
  /** The depth of water, in metres, from which the foam shows whole: thinner water carries less. */
  foamDeepM: number;
}

/** The block `water.risen` of the look file as the pool takes it, or a loud failure. */
function risenWater(r: Reader): RisenWater {
  const runTo = r.pair('runTo');
  const long = Math.hypot(runTo[0], runTo[1]);
  if (!(long > 0)) throw new Error('`risen.runTo` of the look file is no way: one of its two numbers is not 0.');
  const stretch = r.number('foamStretch');
  if (!(stretch >= 1)) throw new Error(`\`risen.foamStretch\` of the look file is ${stretch}: a patch of foam is as long along the run as across it (1) or longer.`);
  return {
    siltColour: r.triple('siltColour'), siltSun01: least0(r, 'siltSun01'), siltSoft01: share01(r, 'siltSoft01'),
    sightOverM: over0(r, 'sightOverM'), seeIntoM: over0(r, 'seeIntoM'), rippleSlope: share01(r, 'rippleSlope'),
    runTo: [runTo[0] / long, runTo[1] / long], runMps: least0(r, 'runMps'),
    foamColour: r.triple('foamColour'), foamCover01: share01(r, 'foamCover01'), foamPatchM: over0(r, 'foamPatchM'), foamStretch: stretch, foamSoft01: shareOver0(r, 'foamSoft01'),
    foamSideM: over0(r, 'foamSideM'), foamSide01: share01(r, 'foamSide01'), foamFootM: over0(r, 'foamFootM'), foamFoot01: share01(r, 'foamFoot01'),
    foamDeepM: over0(r, 'foamDeepM'),
  };
}

/** A length of the look file that may be none: a number of 0 or more, or a loud failure. */
function least0(r: Reader, key: string): number {
  const n = r.number(key);
  if (!(n >= 0)) throw new Error(`\`${key}\` of the look file is ${n}: a least distance is 0 (none) or more, in metres.`);
  return n;
}

/** A second pattern of ripples of the look file: a length as a multiple (over 0), a turn, a share from 0 to 1, or a loud failure. */
function rippleSecond(r: Reader, key: string): Triple {
  const t = r.triple(key);
  if (!(t[0] > 0)) throw new Error(`\`${key}\` of the look file begins with ${t[0]}: the second pattern's length is a multiple over 0 of the first's.`);
  if (!(t[2] >= 0 && t[2] <= 1)) throw new Error(`\`${key}\` of the look file ends with ${t[2]}: the second pattern's share is 0 to 1.`);
  return t;
}

/** A share of the look file: a number from 0 to 1, or a loud failure. */
function share01(r: Reader, key: string): number {
  const n = r.number(key);
  if (!(n >= 0 && n <= 1)) throw new Error(`\`${key}\` of the look file is ${n}: a share is 0 to 1.`);
  return n;
}

/** A share of the look file that is an edge too: over 0 and at most 1, or a loud failure. */
function shareOver0(r: Reader, key: string): number {
  const n = r.number(key);
  if (!(n > 0 && n <= 1)) throw new Error(`\`${key}\` of the look file is ${n}: this share is over 0 and at most 1.`);
  return n;
}

/**
 * The drift of a floating leaf of the look file: the width of its small round in metres and its speed along it, each
 * 0 (it lies still) or more; and the leaf with its round stays inside half its cell, so that the water asks four
 * cells for a place and misses none. Or a loud failure.
 */
function leafDrift(r: Reader): { leafDriftM: number; leafDriftMps: number } {
  const leafDriftM = r.number('leafDriftM');
  const leafDriftMps = r.number('leafDriftMps');
  if (!(leafDriftM >= 0)) throw new Error(`\`leafDriftM\` of the look file is ${leafDriftM}: the width of a leaf's round is 0 (it lies still) or more, in metres.`);
  if (!(leafDriftMps >= 0)) throw new Error(`\`leafDriftMps\` of the look file is ${leafDriftMps}: a leaf's speed is 0 (it lies still) or more, in metres a second.`);
  const reach = r.number('leafLengthM') / 2 + leafDriftM;
  if (!(reach <= r.number('leafCellM') / 2)) throw new Error(`A floating leaf of the look file reaches ${reach} m from its place (half of \`leafLengthM\` and \`leafDriftM\`): it stays inside half of \`leafCellM\`.`);
  return { leafDriftM, leafDriftMps };
}

/** A size of the look file: a number over 0, in metres, or a loud failure. */
function over0(r: Reader, key: string): number {
  const n = r.number(key);
  if (!(n > 0)) throw new Error(`\`${key}\` of the look file is ${n}: a size is over 0, in metres.`);
  return n;
}

/**
 * The look's numbers from the data of the look file. `lightGroups` are the names of `look.lightGroups` in
 * config/showcase.json and `areaIds` the ids of the areas of world/layout.json: the file must name exactly
 * those groups and give exactly those areas an exposure.
 */
export function readLook(raw: unknown, lightGroups: readonly string[], areaIds: readonly string[]): LookNumbers {
  const top = new Reader(raw, 'look');
  const groups = top.child('lightGroups');
  const named = groups.names();
  if (!sameSet(named, lightGroups)) {
    throw new Error(`The light groups of the look file are ${named.join(', ') || 'none'}; look.lightGroups of the config names ${lightGroups.join(', ')}. The names are fixed, and there is no fill group.`);
  }
  const group = (name: string): GroupNumbers => {
    const g = groups.child(name);
    return { strength: g.number('strength'), colour: g.triple('colour') };
  };
  // The two groups the outside draws first carry more than a strength and a colour; they are found by their place in the config's list.
  const need = (name: string): string => {
    if (!lightGroups.includes(name)) throw new Error(`look.lightGroups of the config does not name the group "${name}", which the look draws.`);
    return name;
  };
  const sky = groups.child(need('sky'));
  const lantern = groups.child(need('lantern'));
  need('sun');
  const exposure = top.child('exposure');
  const byArea = exposure.numbers('byArea');
  if (!sameSet(Object.keys(byArea), areaIds)) {
    throw new Error(`The look file gives an exposure to the areas ${Object.keys(byArea).join(', ') || 'none'}; world/layout.json has the areas ${areaIds.join(', ')}. Each area has one, and no other id.`);
  }
  const blendM = exposure.has('blendM') ? exposure.number('blendM') : 0;
  if (!(blendM >= 0)) throw new Error('`exposure.blendM` of the look file is a width in metres: 0 or more.');
  const inside = top.child('inside');
  const alongByFire = inside.child('shaftAlongByFire');
  const fromByFire = inside.child('shaftFromMByFire');
  const tintByFire = inside.child('shaftTintByFire');
  const mistByFire = inside.child('shaftMistTimesByFire');
  for (const name of mistByFire.names()) {
    if (!(mistByFire.child(name).number('times') >= 0)) throw new Error(`\`inside.shaftMistTimesByFire\` of the look file gives the shaft "${name}" a number under 0: the mist sends 0 times or more of a shaft's light toward the eyes.`);
  }
  const airTintByFire: Record<string, Triple> = {};
  for (const name of mistByFire.names()) {
    const row = mistByFire.child(name);
    if (!row.has('airTint')) continue;
    const t = row.triple('airTint');
    if (!t.every((c) => c >= 0) || !t.some((c) => c > 0)) throw new Error(`\`inside.shaftMistTimesByFire\` of the look file gives the shaft "${name}" the air tint ${t.join(', ')}: a light's share is 0 or more, and one of the three is over 0.`);
    airTintByFire[name] = t;
  }
  const splitByFire = inside.child('shaftSplitByFire');
  const splits: Record<string, ShaftSplit> = {};
  for (const name of splitByFire.names()) {
    const row = splitByFire.child(name);
    const split: ShaftSplit = { across: row.triple('across'), everyM: row.number('everyM'), passM: row.number('passM'), softM: row.number('softM'), wanderM: row.number('wanderM'), wanderEveryM: row.number('wanderEveryM'), ...(row.has('crossEveryM') || row.has('crossPassM') ? { crossEveryM: row.number('crossEveryM'), crossPassM: row.number('crossPassM') } : {}), ...(row.has('haze01') ? { haze01: row.number('haze01') } : {}), ...(row.has('spread01') ? { spread01: row.number('spread01') } : {}) };
    if (!(Math.hypot(...split.across) > 0)) throw new Error(`\`inside.shaftSplitByFire\` of the look file gives the shaft "${name}" a way across with no length: the gaps follow one another along a direction.`);
    if (!(split.everyM > 0) || !(split.passM > 0) || !(split.passM <= split.everyM)) throw new Error(`\`inside.shaftSplitByFire\` of the look file gives the shaft "${name}" a gap ${split.passM} m wide every ${split.everyM} m: a gap is over 0 wide and no wider than the way to the next.`);
    if (split.crossEveryM !== undefined && (!(split.crossEveryM > 0) || !(split.crossPassM! > 0) || !(split.crossPassM! <= split.crossEveryM))) throw new Error(`\`inside.shaftSplitByFire\` of the look file gives the shaft "${name}" a gap ${split.crossPassM} m wide every ${split.crossEveryM} m the second way: both are lengths over 0, and a gap is no wider than the step from one to the next.`);
    if (split.haze01 !== undefined && (!(split.haze01 >= 0) || !(split.haze01 <= 1))) throw new Error(`\`inside.shaftSplitByFire\` of the look file gives the shaft "${name}" a haze of ${split.haze01}: what the mist between the rays holds is a share, 0 to 1, of the whole light.`);
    if (split.spread01 !== undefined && (!(split.spread01 >= 0) || !(split.spread01 <= 1))) throw new Error(`\`inside.shaftSplitByFire\` of the look file gives the shaft "${name}" a spread of ${split.spread01}: how far its glow thins as the light spreads is a share, 0 to 1.`);
    if (!(split.softM > 0)) throw new Error(`\`inside.shaftSplitByFire\` of the look file gives the shaft "${name}" an edge ${split.softM} m soft: an edge fades over a length over 0.`);
    if (!(split.wanderM >= 0) || !(split.wanderEveryM > 0)) throw new Error(`\`inside.shaftSplitByFire\` of the look file gives the shaft "${name}" a wander of ${split.wanderM} m over ${split.wanderEveryM} m: the wander is 0 or more, and it swings over a length over 0.`);
    splits[name] = split;
  }
  const fogByArea = top.child('fog').child('byArea');
  const skyByArea = top.child('sky').child('byArea');
  for (const id of [...fogByArea.names(), ...skyByArea.names()]) if (!areaIds.includes(id)) throw new Error(`\`fog.byArea\` or \`sky.byArea\` of the look file names the area "${id}"; world/layout.json has the areas ${areaIds.join(', ')}.`);
  if (!sameSet(fogByArea.names(), skyByArea.names())) throw new Error(`\`fog.byArea\` of the look file has the areas ${fogByArea.names().join(', ') || 'none'} and \`sky.byArea\` the areas ${skyByArea.names().join(', ') || 'none'}: a place has a row in both.`);
  const fogRow = (r: Reader) => {
    const row = { densityPerM: r.number('densityPerM'), skyScatter: r.number('skyScatter'), sunScatter: r.has('sunScatter') ? r.number('sunScatter') : top.child('fog').number('sunScatter'), sunPale01: r.has('sunPale01') ? r.number('sunPale01') : top.child('fog').number('sunPale01'), ambientTint: r.triple('ambientTint'), fromEdgeM: r.pair('fromEdgeM') };
    if (!(row.densityPerM >= 0) || !(row.skyScatter >= 0) || !(row.sunScatter >= 0) || row.ambientTint.some((n) => !(n >= 0))) throw new Error('A row of `fog.byArea` of the look file has a number under 0.');
    if (!(row.sunPale01 >= 0 && row.sunPale01 <= 1)) throw new Error('`sunPale01` of a row of `fog.byArea` of the look file is not a share from 0 to 1.');
    if (!(row.fromEdgeM[0] >= 0 && row.fromEdgeM[1] > row.fromEdgeM[0])) throw new Error('`fromEdgeM` of a row of `fog.byArea` of the look file is not two depths, the second the larger.');
    return row;
  };
  const skyRow = (r: Reader) => {
    const row = { horizonColour: r.triple('horizonColour'), strength: r.number('strength'), sunGlow01: r.has('sunGlow01') ? r.number('sunGlow01') : 1 };
    if (!(row.strength >= 0)) throw new Error('`strength` of a row of `sky.byArea` of the look file is under 0.');
    if (!(row.sunGlow01 >= 0 && row.sunGlow01 <= 1)) throw new Error('`sunGlow01` of a row of `sky.byArea` of the look file is not a share from 0 to 1.');
    return row;
  };
  const openSky = inside.child('openSkyByArea');
  const lampByArea = inside.child('lanternTimesByArea');
  for (const id of lampByArea.names()) {
    if (!areaIds.includes(id)) throw new Error(`\`inside.lanternTimesByArea\` of the look file names the area "${id}"; world/layout.json has the areas ${areaIds.join(', ')}.`);
    if (!(lampByArea.child(id).number('times') >= 0)) throw new Error(`\`inside.lanternTimesByArea\` of the look file gives the area "${id}" a number under 0: the carried light burns 0 times or more.`);
  }
  // The rows of a room while water has risen in it: a file may leave the whole table out.
  const risenAir: Record<string, RisenAir> = {};
  if (inside.has('risenAirByArea')) {
    const table = inside.child('risenAirByArea');
    const lit = (t: Triple, what: string): Triple => {
      if (!t.every((c) => c >= 0) || !t.some((c) => c > 0)) throw new Error(`${what} of the look file is ${t.join(', ')}: a light's share is 0 or more, and one of the three is over 0.`);
      return t;
    };
    for (const id of table.names()) {
      if (!areaIds.includes(id)) throw new Error(`\`inside.risenAirByArea\` of the look file names the area "${id}"; world/layout.json has the areas ${areaIds.join(', ')}.`);
      const row = table.child(id);
      const mistTimes = row.number('mistTimes');
      const lowMistTimes = row.number('lowMistTimes');
      const backTimes = row.number('backTimes');
      if (!(mistTimes >= 0) || !(lowMistTimes >= 0) || !(backTimes >= 0)) throw new Error(`\`inside.risenAirByArea\` of the look file gives the area "${id}" a number under 0: a room holds 0 times a mist or more, and its mist sends on 0 times the thrown-back light or more.`);
      const shafts: Record<string, RisenShaft> = {};
      const byFire = row.child('shafts');
      for (const name of byFire.names()) {
        const r = byFire.child(name);
        const shaft: RisenShaft = {};
        if (r.has('tint')) shaft.tint = lit(r.triple('tint'), `\`inside.risenAirByArea.${id}.shafts.${name}.tint\``);
        if (r.has('airTint')) shaft.airTint = lit(r.triple('airTint'), `\`inside.risenAirByArea.${id}.shafts.${name}.airTint\``);
        if (r.has('mistTimes')) {
          shaft.mistTimes = r.number('mistTimes');
          if (!(shaft.mistTimes >= 0)) throw new Error(`\`inside.risenAirByArea\` of the look file gives the shaft "${name}" a number under 0: the mist sends 0 times or more of a shaft's light toward the eyes.`);
        }
        if (r.has('split')) {
          const g = r.child('split');
          const split: ShaftSplit = { across: g.triple('across'), everyM: g.number('everyM'), passM: g.number('passM'), softM: g.number('softM'), wanderM: g.number('wanderM'), wanderEveryM: g.number('wanderEveryM'), ...(g.has('haze01') ? { haze01: g.number('haze01') } : {}), ...(g.has('spread01') ? { spread01: g.number('spread01') } : {}) };
          const where = `\`inside.risenAirByArea.${id}.shafts.${name}.split\` of the look file`;
          if (!(Math.hypot(...split.across) > 0)) throw new Error(`${where} has a way across with no length: the gaps follow one another along a direction.`);
          if (!(split.everyM > 0) || !(split.passM > 0) || !(split.passM <= split.everyM)) throw new Error(`${where} has a gap ${split.passM} m wide every ${split.everyM} m: a gap is over 0 wide and no wider than the step to the next.`);
          if (split.haze01 !== undefined && (!(split.haze01 >= 0) || !(split.haze01 <= 1))) throw new Error(`${where} has a haze of ${split.haze01}: what the mist between the rays holds is a share, 0 to 1.`);
          if (split.spread01 !== undefined && (!(split.spread01 >= 0) || !(split.spread01 <= 1))) throw new Error(`${where} has a spread of ${split.spread01}: how far its glow thins as the light spreads is a share, 0 to 1.`);
          if (!(split.softM > 0)) throw new Error(`${where} has an edge ${split.softM} m soft: an edge fades over a length over 0.`);
          if (!(split.wanderM >= 0) || !(split.wanderEveryM > 0)) throw new Error(`${where} has a wander of ${split.wanderM} m over ${split.wanderEveryM} m: the wander is 0 or more, and it swings over a length over 0.`);
          shaft.split = split;
        }
        shafts[name] = shaft;
      }
      const softTimes = row.has('softTimes') ? row.number('softTimes') : undefined;
      if (softTimes !== undefined && (!(softTimes >= 0) || !(softTimes <= 1))) throw new Error(`\`inside.risenAirByArea\` of the look file gives the area "${id}" ${softTimes} times its thrown-back daylight: while water has risen the room keeps a share of it, 0 to 1, never more than on the way in.`);
      risenAir[id] = { mistTimes, lowMistTimes, backTimes, backTint: lit(row.triple('backTint'), `\`inside.risenAirByArea.${id}.backTint\``), shafts, ...(softTimes !== undefined ? { softTimes } : {}) };
    }
  }
  const lowMistByArea = inside.child('lowMistTimesByArea');
  for (const id of lowMistByArea.names()) {
    if (!areaIds.includes(id)) throw new Error(`\`inside.lowMistTimesByArea\` of the look file names the area "${id}"; world/layout.json has the areas ${areaIds.join(', ')}.`);
    if (!(lowMistByArea.child(id).number('times') >= 0)) throw new Error(`\`inside.lowMistTimesByArea\` of the look file gives the area "${id}" a number under 0: a room holds 0 times the low mist or more.`);
  }
  const bounceByArea = inside.child('bounceTimesByArea');
  for (const id of bounceByArea.names()) {
    if (!areaIds.includes(id)) throw new Error(`\`inside.bounceTimesByArea\` of the look file names the area "${id}"; world/layout.json has the areas ${areaIds.join(', ')}.`);
    if (!(bounceByArea.child(id).number('times') >= 0)) throw new Error(`\`inside.bounceTimesByArea\` of the look file gives the area "${id}" a number under 0: a room throws back 0 times its daylight or more.`);
    if (!(bounceByArea.child(id).number('easeM') > 0)) throw new Error(`\`inside.bounceTimesByArea\` of the look file gives the area "${id}" an \`easeM\` of 0 or less: the room's own share eases back over a length, however short.`);
  }
  const wetFloors = inside.child('wetFloorByArea');
  for (const id of wetFloors.names()) {
    // That the room has a row of `inside.bounceTimesByArea`, whose box the wet floor lies in, is asked where both tables meet the layout (./surfaces.ts, roomSoftOf).
    if (!areaIds.includes(id)) throw new Error(`\`inside.wetFloorByArea\` of the look file names the area "${id}"; world/layout.json has the areas ${areaIds.join(', ')}.`);
    const wet01 = wetFloors.child(id).number('wet01');
    if (!(wet01 >= 0) || !(wet01 <= 1)) throw new Error(`\`inside.wetFloorByArea\` of the look file gives the area "${id}" a \`wet01\` that is not a share from 0 to 1.`);
  }
  const bounceTints = inside.child('bounceTintByArea');
  for (const id of bounceTints.names()) {
    // That the room has a row of `inside.bounceTimesByArea`, whose box the colour lies in, is asked where both tables meet the layout (./surfaces.ts, roomSoftOf).
    if (!areaIds.includes(id)) throw new Error(`\`inside.bounceTintByArea\` of the look file names the area "${id}"; world/layout.json has the areas ${areaIds.join(', ')}.`);
    const tint = bounceTints.child(id).triple('tint');
    if (!tint.every((t) => t >= 0) || !tint.some((t) => t > 0)) throw new Error(`\`inside.bounceTintByArea\` of the look file gives the area "${id}" the tint ${tint.join(', ')}: a light's share is 0 or more, and one of the three is over 0.`);
  }
  // The colour a room's water gives the light it throws up: the water takes of each part, and adds none.
  const roomThrowTint = top.child('water').triple('roomThrowTint');
  if (!roomThrowTint.every((t) => t >= 0 && t <= 1) || !roomThrowTint.some((t) => t > 0)) throw new Error(`\`water.roomThrowTint\` of the look file is ${roomThrowTint.join(', ')}: three shares from 0 to 1, and one of them over 0.`);
  const bounceRoofs = inside.child('bounceRoofByArea');
  for (const id of bounceRoofs.names()) {
    // That the room has a row of `inside.bounceTimesByArea`, whose box the roof's share lies in, is asked where both tables meet the layout (./surfaces.ts, roomSoftOf).
    if (!areaIds.includes(id)) throw new Error(`\`inside.bounceRoofByArea\` of the look file names the area "${id}"; world/layout.json has the areas ${areaIds.join(', ')}.`);
    const roof01 = bounceRoofs.child(id).number('roof01');
    if (!(roof01 >= 0) || !(roof01 <= 1)) throw new Error(`\`inside.bounceRoofByArea\` of the look file gives the area "${id}" a \`roof01\` that is not a share from 0 to 1.`);
  }
  for (const id of openSky.names()) if (!areaIds.includes(id)) throw new Error(`\`inside.openSkyByArea\` of the look file names the area "${id}"; world/layout.json has the areas ${areaIds.join(', ')}.`);
  const openSkyRow = (r: Reader): OpenSky => {
    const row: OpenSky = { horizonColour: r.triple('horizonColour'), zenithColour: r.triple('zenithColour'), zenithAtUp01: r.number('zenithAtUp01'), strength: r.number('strength'), sunGlow01: r.number('sunGlow01'), mistTimes: r.number('mistTimes'), mistSky01: r.number('mistSky01'), shaftHalfWidthM: r.number('shaftHalfWidthM') };
    if (r.has('crowns')) {
      const c = r.child('crowns');
      const crowns = { topUp01: c.number('topUp01'), lowShare01: c.number('lowShare01'), softUp01: c.number('softUp01'), perTurn: c.number('perTurn'), colour: c.triple('colour'), farUp01: c.number('farUp01'), farPale01: c.number('farPale01') };
      if (!(crowns.topUp01 > 0 && crowns.topUp01 < 1) || !(crowns.lowShare01 > 0 && crowns.lowShare01 <= 1) || !(crowns.softUp01 > 0 && crowns.softUp01 < crowns.topUp01) || !(Number.isInteger(crowns.perTurn) && crowns.perTurn >= 1) || !crowns.colour.every((n) => n >= 0) || !(crowns.farUp01 >= crowns.topUp01 && crowns.farUp01 < 1) || !(crowns.farPale01 > 0 && crowns.farPale01 < 1)) throw new Error('The `crowns` of a row of `inside.openSkyByArea` of the look file have a number out of its range: `topUp01` over 0 and under 1, `lowShare01` over 0 to 1, `softUp01` over 0 and under `topUp01`, `perTurn` a whole number of 1 or more, `colour` 0 or more, `farUp01` from `topUp01` to under 1, `farPale01` over 0 and under 1.');
      row.crowns = crowns;
    }
    if (!(row.zenithAtUp01 > 0 && row.zenithAtUp01 <= 1) || !(row.strength >= 0) || !(row.mistTimes >= 0) || !(row.mistSky01 >= 0 && row.mistSky01 <= 1) || !(row.shaftHalfWidthM > 0) || !(row.sunGlow01 >= 0 && row.sunGlow01 <= 1)) throw new Error('A row of `inside.openSkyByArea` of the look file has a number out of its range: `zenithAtUp01` over 0 to 1, `strength` and `mistTimes` 0 or more, `mistSky01` and `sunGlow01` 0 to 1, `shaftHalfWidthM` over 0.');
    return row;
  };
  const tone = top.child('toneCurve');
  const grade = top.child('grade');
  const fog = top.child('fog');
  const shadow = top.child('shadow');
  const seen = top.child('sky');
  const water = top.child('water');
  const surround = top.child('surround');
  const softByPlace = surround.child('softLightByPlace');
  const sideByPlace = surround.child('sideLightByPlace');
  const far = top.child('farTrunks');
  const dust = top.child('dust');
  const standIn = top.child('standIn');
  const lens = top.child('lens');
  const surfaces = top.child('surfaces');
  const byName = surfaces.child('byName');
  const lampThrough = surfaces.child('lanternThroughByName');
  const coats = surfaces.child('coatByName');
  for (const name of sideByPlace.names()) if (!byName.names().includes(sideByPlace.child(name).text('surface'))) throw new Error(`\`surround.sideLightByPlace\` of the look file lays the light at "${name}" on "${sideByPlace.child(name).text('surface')}", and the look file has no surface of that name (surfaces.byName).`);
  for (const name of coats.names()) if (!byName.names().includes(name)) throw new Error(`\`surfaces.coatByName\` of the look file names "${name}", and the look file has no surface of that name (surfaces.byName).`);
  const coatRow = (r: Reader): { sheen: number; soft01: number } => {
    const sheen = r.number('sheen');
    const soft01 = r.number('soft01');
    if (sheen < 0) throw new Error('`sheen` of the look file (surfaces.coatByName) is under 0: a coat takes no light away.');
    if (soft01 < 0 || soft01 > 1) throw new Error('`soft01` of the look file (surfaces.coatByName) is not a share from 0 to 1.');
    return { sheen, soft01 };
  };
  const coatMirrors = surfaces.child('coatMirrorByName');
  for (const name of coatMirrors.names()) if (!coats.names().includes(name)) throw new Error(`\`surfaces.coatMirrorByName\` of the look file names "${name}", and the look file has no coat of that name (surfaces.coatByName).`);
  const coatMirrorRow = (r: Reader): { mirror01: number } => {
    const mirror01 = r.number('mirror01');
    if (!(mirror01 >= 0) || !(mirror01 <= 1)) throw new Error('`mirror01` of the look file (surfaces.coatMirrorByName) is not a share from 0 to 1.');
    return { mirror01 };
  };
  const rimCones = surfaces.child('rimConeByName');
  for (const name of rimCones.names()) {
    if (!byName.names().includes(name)) throw new Error(`\`surfaces.rimConeByName\` of the look file names "${name}", and the look file has no surface of that name (surfaces.byName).`);
    if (!(byName.child(name).number('rim01') > 0)) throw new Error(`\`surfaces.rimConeByName\` of the look file names "${name}", and that surface has no rim (\`rim01\` 0): a cone can add nothing to it.`);
  }
  const rimConeRow = (r: Reader): { cone01: number; coated01: number } => {
    const cone01 = r.number('cone01');
    if (!(cone01 >= 0) || !(cone01 <= 1)) throw new Error('`cone01` of the look file (surfaces.rimConeByName) is not a share from 0 to 1.');
    const coated01 = r.number('coated01');
    if (!(coated01 >= 0) || !(coated01 <= 1)) throw new Error('`coated01` of the look file (surfaces.rimConeByName) is not a share from 0 to 1.');
    return { cone01, coated01 };
  };
  const wears = surfaces.child('wearByUnit');
  const wearRow = (unit: string): Record<string, string> => {
    const r = wears.child(unit);
    const row: Record<string, string> = {};
    for (const from of r.names()) {
      const to = r.child(from).text('wears');
      if (!byName.names().includes(from)) throw new Error(`\`surfaces.wearByUnit\` of the look file names "${from}" for the unit "${unit}", and the look file has no surface of that name (surfaces.byName).`);
      if (!byName.names().includes(to)) throw new Error(`\`surfaces.wearByUnit\` of the look file lets "${from}" of the unit "${unit}" wear "${to}", and the look file has no surface of that name (surfaces.byName).`);
      if (to === from) throw new Error(`\`surfaces.wearByUnit\` of the look file lets "${from}" of the unit "${unit}" wear itself: the row says nothing.`);
      if (r.names().includes(to)) throw new Error(`\`surfaces.wearByUnit\` of the look file lets "${from}" of the unit "${unit}" wear "${to}", which the same row sends on to another surface: a surface is worn as it stands.`);
      row[from] = to;
    }
    if (Object.keys(row).length === 0) throw new Error(`\`surfaces.wearByUnit\` of the look file has a row for the unit "${unit}" that names no surface: the row says nothing.`);
    return row;
  };
  const pits = surfaces.child('pitsByName');
  for (const name of pits.names()) if (!byName.names().includes(name)) throw new Error(`\`surfaces.pitsByName\` of the look file names "${name}", and the look file has no surface of that name (surfaces.byName).`);
  const pitRow = (r: Reader): { pit01: number; pitM: number; pitDeepM: number } => {
    const pit01 = r.number('pit01');
    const pitM = r.number('pitM');
    const pitDeepM = r.number('pitDeepM');
    if (pit01 < 0 || pit01 > 1) throw new Error('`pit01` of the look file (surfaces.pitsByName) is not a share from 0 to 1.');
    if (!(pitM > 0)) throw new Error('`pitM` of the look file (surfaces.pitsByName) is not over 0: the pits\' field has a size.');
    if (pitDeepM < 0 || pitDeepM > pitM) throw new Error('`pitDeepM` of the look file (surfaces.pitsByName) is under 0 or deeper than the pits\' field is wide: a pit is a dent, not a shaft.');
    return { pit01, pitM, pitDeepM };
  };
  const runs = surfaces.child('mossRunsByName');
  for (const name of runs.names()) if (!byName.names().includes(name)) throw new Error(`\`surfaces.mossRunsByName\` of the look file names "${name}", and the look file has no surface of that name (surfaces.byName).`);
  const runRow = (r: Reader): { run01: number; runAcrossM: number; runDownM: number } => {
    const run01 = r.number('run01');
    const runAcrossM = r.number('runAcrossM');
    const runDownM = r.number('runDownM');
    if (run01 < 0 || run01 > 1) throw new Error('`run01` of the look file (surfaces.mossRunsByName) is not a share from 0 to 1.');
    if (!(runAcrossM > 0)) throw new Error('`runAcrossM` of the look file (surfaces.mossRunsByName) is not over 0: a run has a width.');
    if (runDownM < 2 * runAcrossM) throw new Error('`runDownM` of the look file (surfaces.mossRunsByName) is under twice `runAcrossM`: a run is longer down the wall than across it.');
    return { run01, runAcrossM, runDownM };
  };
  const courses = surfaces.child('coursesByName');
  for (const name of courses.names()) {
    if (!byName.names().includes(name)) throw new Error(`\`surfaces.coursesByName\` of the look file names "${name}", and the look file has no surface of that name (surfaces.byName).`);
    if (byName.child(name).number('seamM') > 0) throw new Error(`\`surfaces.coursesByName\` of the look file names "${name}", whose own row has a seam between planks (seamM over 0): a surface wears planks or courses, never both.`);
  }
  const courseRow = (r: Reader): { courseM: number; blockM: number; jointM: number; jointMoss: number; wearM: number; wearDeepM: number; wearDark01: number; stain01: number; stainM: readonly [number, number] } => {
    const courseM = r.number('courseM');
    const blockM = r.number('blockM');
    const jointM = r.number('jointM');
    const jointMoss = r.number('jointMoss');
    if (!(courseM > 0) || !(blockM > 0)) throw new Error('`courseM` or `blockM` of the look file (surfaces.coursesByName) is not over 0: a course has a height and a block a length.');
    if (!(jointM > 0) || jointM * 4 > Math.min(courseM, blockM)) throw new Error('`jointM` of the look file (surfaces.coursesByName) is not over 0 and at most a quarter of the course and of the block: a joint is a line between blocks, not the block.');
    if (jointMoss < 0) throw new Error('`jointMoss` of the look file (surfaces.coursesByName) is under 0: a joint takes no moss away.');
    const wearM = r.number('wearM');
    const wearDeepM = r.number('wearDeepM');
    const wearDark01 = r.number('wearDark01');
    const stain01 = r.number('stain01');
    const stainM = r.pair('stainM');
    if (!(wearM >= jointM) || wearM * 2 > Math.min(courseM, blockM)) throw new Error('`wearM` of the look file (surfaces.coursesByName) is under the joint\'s own reach or over half the course or the block: a block\'s worn edge starts at its joint and leaves it a face.');
    if (wearDeepM < 0 || wearDeepM > wearM) throw new Error('`wearDeepM` of the look file (surfaces.coursesByName) is under 0 or deeper than the wear is wide: an edge falls away, and no steeper than a chamfer.');
    if (wearDark01 < 0 || wearDark01 > 1 || stain01 < 0 || stain01 > 1) throw new Error('`wearDark01` or `stain01` of the look file (surfaces.coursesByName) is not a share from 0 to 1.');
    if (!(stainM[0] > 0) || !(stainM[1] > 0)) throw new Error('`stainM` of the look file (surfaces.coursesByName) has a length that is not over 0: a stain has a width and a run.');
    return { courseM, blockM, jointM, jointMoss, wearM, wearDeepM, wearDark01, stain01, stainM };
  };
  for (const name of lampThrough.names()) if (!byName.names().includes(name)) throw new Error(`\`surfaces.lanternThroughByName\` of the look file names "${name}", and the look file has no surface of that name (surfaces.byName).`);
  const shareOf = (r: Reader, key: string): number => {
    const n = r.number(key);
    if (n < 0 || n > 1) throw new Error(`\`${key}\` of the look file (surfaces.lanternThroughByName) is not a share from 0 to 1.`);
    return n;
  };
  const sheets = surfaces.child('sheets');
  // The lantern's shine on a wake: its two keys stand together or not at all, and a look without them carries no field of them.
  const wakeLampOf = (water: Reader): { wakeLampShine01?: number; wakeLampSharp?: number } => {
    const held = ['wakeLampShine01', 'wakeLampSharp'].filter((key) => water.has(key));
    if (held.length === 0) return {};
    if (held.length !== 2) throw new Error(`\`water\` of the look file has ${held[0]} alone: the keys wakeLampShine01 and wakeLampSharp stand together or not at all.`);
    const shine = water.number('wakeLampShine01');
    const sharp = water.number('wakeLampSharp');
    if (!(shine >= 0)) throw new Error(`\`water.wakeLampShine01\` of the look file is ${shine}: it is 0 or more.`);
    if (!(sharp > 0)) throw new Error(`\`water.wakeLampSharp\` of the look file is ${sharp}: it must be over 0.`);
    return { wakeLampShine01: shine, wakeLampSharp: sharp };
  };
  // The keys a surface may leave out: a set of them stands whole or not at all, and a surface without one carries no field of it.
  const ownKeys = (s: Reader, name: string): Partial<SurfaceNumbers> => {
    const out: { -readonly [K in keyof SurfaceNumbers]?: SurfaceNumbers[K] } = {};
    const setOf = (keys: readonly string[]): boolean => {
      const held = keys.filter((key) => s.has(key));
      if (held.length !== 0 && held.length !== keys.length) throw new Error(`\`surfaces.byName.${name}\` of the look file has ${held.join(', ')} without ${keys.filter((key) => !s.has(key)).join(', ')}: the keys ${keys.join(', ')} stand together or not at all.`);
      return held.length > 0;
    };
    const over0 = (key: string): number => {
      const n = s.number(key);
      if (!(n > 0)) throw new Error(`\`surfaces.byName.${name}.${key}\` of the look file is ${n}: it must be over 0 (leave the key out for none).`);
      return n;
    };
    const share = (key: string): number => {
      const n = s.number(key);
      if (!(n >= 0) || !(n <= 1)) throw new Error(`\`surfaces.byName.${name}.${key}\` of the look file is ${n}: it is a share, 0 to 1.`);
      return n;
    };
    if (setOf(['lanternBack', 'lanternBackSharp', 'lanternBackColour'])) {
      const back = s.number('lanternBack');
      if (!(back >= 0)) throw new Error(`\`surfaces.byName.${name}.lanternBack\` of the look file is ${back}: it is 0 or more.`);
      out.lanternBack = back; out.lanternBackSharp = over0('lanternBackSharp'); out.lanternBackColour = s.triple('lanternBackColour');
    }
    if (setOf(['wetLine01', 'wetLineM', 'wetLineColour'])) {
      out.wetLine01 = share('wetLine01'); out.wetLineM = over0('wetLineM'); out.wetLineColour = s.triple('wetLineColour');
    }
    if (s.has('wetBandM')) out.wetBandM = over0('wetBandM');
    return out;
  };
  const surface = (name: string): SurfaceNumbers => {
    const s = byName.child(name);
    return {
      colour: s.triple('colour'), darkColour: s.triple('darkColour'), roughness01: s.number('roughness01'), grainM: s.pair('grainM'), furrow01: s.number('furrow01'),
      reliefM: s.number('reliefM'), seamM: s.number('seamM'), moss01: s.number('moss01'), mossMaskTimes: s.number('mossMaskTimes'), lichen01: s.number('lichen01'), lichenSizeTimes: s.number('lichenSizeTimes'), lichenMore: s.number('lichenMore'), wetGloss01: s.number('wetGloss01'), secondTint: s.triple('secondTint'), metal01: s.number('metal01'), glow: s.number('glow'), sheetTint: s.triple('sheetTint'), through01: s.number('through01'), carried01: s.number('carried01'), rim01: s.number('rim01'), clear01: s.number('clear01'),
      ...ownKeys(s, name),
    };
  };
  const whole = (r: Reader, key: string, least: number): number => {
    const n = r.number(key);
    if (!Number.isInteger(n) || n < least) throw new Error(`\`${key}\` of the look file is not a whole number of ${least} or more.`);
    return n;
  };
  // The pale middle of a surface's own glow (`glowCore01`): a key a row may leave out, and a row without it carries no field of it.
  const withGlowCore = (name: string, numbers: SurfaceNumbers): SurfaceNumbers => {
    const s = byName.child(name);
    if (!s.has('glowCore01')) return numbers;
    const core = s.number('glowCore01');
    if (!(core >= 0) || !(core <= 1)) throw new Error(`\`surfaces.byName.${name}.glowCore01\` of the look file is ${core}: it is a share, 0 to 1 (leave the key out for none).`);
    return { ...numbers, glowCore01: core };
  };
  // Torn water (`tear01`, `tearM`, `tearOverM`, `tearFoam01`): keys a row may leave out, all four or none; a row without them carries no field of them.
  const TEAR_KEYS = ['tear01', 'tearM', 'tearOverM', 'tearFoam01'] as const;
  const withTear = (name: string, numbers: SurfaceNumbers): SurfaceNumbers => {
    const s = byName.child(name);
    const held = TEAR_KEYS.filter((key) => s.has(key));
    if (held.length === 0) return numbers;
    if (held.length !== TEAR_KEYS.length) throw new Error(`\`surfaces.byName.${name}\` of the look file holds ${held.join(', ')} and not ${TEAR_KEYS.filter((key) => !s.has(key)).join(', ')}: torn water is all four keys or none.`);
    const [tear01, tearM, overM, foam01] = [s.number('tear01'), s.pair('tearM'), s.number('tearOverM'), s.number('tearFoam01')];
    if (!(tear01 >= 0) || !(tear01 <= 1)) throw new Error(`\`surfaces.byName.${name}.tear01\` of the look file is ${tear01}: it is a number of the grain, 0 to 1 (leave the keys out for none).`);
    if (!(tearM[0] > 0) || !(tearM[1] > 0)) throw new Error(`\`surfaces.byName.${name}.tearM\` of the look file is ${tearM.join(', ')}: a gap's length and its width are over 0.`);
    if (!(overM > 0)) throw new Error(`\`surfaces.byName.${name}.tearOverM\` of the look file is ${overM}: the way over which the tearing grows is over 0.`);
    if (!(foam01 >= 0) || !(foam01 <= 1)) throw new Error(`\`surfaces.byName.${name}.tearFoam01\` of the look file is ${foam01}: it is a share, 0 to 1.`);
    return { ...numbers, tear: { tear01, tearM, overM, foam01 } };
  };
  // Round particles (`puffSoft01`): a key a row may leave out, and a row without it carries no field of it.
  const withPuff = (name: string, numbers: SurfaceNumbers): SurfaceNumbers => {
    const s = byName.child(name);
    // Mist (`puffMistM`, `puffMist01`): keys a row may leave out, both or neither; a row without them carries no field of them. What flies reads them only beside `puffSoft01` (./flying.ts, flyingMistOf).
    const MIST_KEYS = ['puffMistM', 'puffMist01'] as const;
    const held = MIST_KEYS.filter((key) => s.has(key));
    if (held.length > 0 && held.length !== MIST_KEYS.length) throw new Error(`\`surfaces.byName.${name}\` of the look file holds ${held.join(', ')} and not ${MIST_KEYS.filter((key) => !s.has(key)).join(', ')}: mist is both keys or neither.`);
    const [mistM, mist01] = held.length > 0 ? [s.pair('puffMistM'), s.number('puffMist01')] : [null, null];
    if (mistM && (!(mistM[0] > 0) || !(mistM[1] > mistM[0]))) throw new Error(`\`surfaces.byName.${name}.puffMistM\` of the look file is ${mistM.join(', ')}: the side of a particle from which it is laid thinner is over 0, and the side at which it is thinnest is over that.`);
    if (mist01 !== null && (!(mist01 >= 0) || !(mist01 <= 1))) throw new Error(`\`surfaces.byName.${name}.puffMist01\` of the look file is ${mist01}: it is a share of a particle, 0 to 1 (leave the keys out for none).`);
    const mist = mistM && mist01 !== null ? { fromM: mistM[0], toM: mistM[1], mist01 } : null;
    if (mist && !s.has('puffSoft01')) return { ...numbers, puffMist: mist };
    if (!s.has('puffSoft01')) return numbers;
    const soft = s.number('puffSoft01');
    if (!(soft >= 0) || !(soft <= 1)) throw new Error(`\`surfaces.byName.${name}.puffSoft01\` of the look file is ${soft}: it is a share of a particle's half width, 0 to 1 (leave the key out for squares).`);
    if (mist) return { ...numbers, puffSoft01: soft, puffMist: mist };
    return { ...numbers, puffSoft01: soft };
  };
  // The light a room's water throws up: a share, and two lengths that must be over nothing.
  const share = (r: Reader, key: string): number => {
    const n = r.number(key);
    if (!(n >= 0) || !(n <= 1)) throw new Error(`\`${key}\` of the look file is ${n}: it is a share, 0 to 1.`);
    return n;
  };
  const length = (r: Reader, key: string): number => {
    const n = r.number(key);
    if (!(n > 0)) throw new Error(`\`${key}\` of the look file is ${n}: it is a length in metres, over 0.`);
    return n;
  };
  const wholeEach = (r: Reader, key: string, least: number): Record<string, number> => {
    const each = r.numbers(key);
    const names = Object.keys(each);
    if (names.length === 0) throw new Error(`\`${key}\` of the look file names no tier.`);
    for (const name of names) {
      if (!Number.isInteger(each[name]) || each[name] < least) throw new Error(`\`${key}.${name}\` of the look file is not a whole number of ${least} or more.`);
    }
    return each;
  };
  return {
    lightGroups: Object.fromEntries(lightGroups.map((name) => [name, group(name)])),
    sky: { ...group('sky'), groundColour: sky.triple('groundColour'), awayFromSunColour: sky.triple('awayFromSunColour') },
    lantern: { ...group('lantern'), reachM: lantern.number('reachM'), flickerShare01: lantern.number('flickerShare01'), flickerHz: lantern.number('flickerHz'), fogScatter: lantern.number('fogScatter'), nearM: lantern.number('nearM'), leastM: lantern.number('leastM') },
    exposure: { byArea, easeSeconds: exposure.number('easeSeconds'), blendM },
    inside: {
      shaftState: inside.text('shaftState'), openingKind: inside.text('openingKind'), shaftAlong: inside.triple('shaftAlong'),
      shaftAlongByFire: Object.fromEntries(alongByFire.names().map((name) => [name, alongByFire.child(name).triple('along')])),
      shaftFromMByFire: Object.fromEntries(fromByFire.names().map((name) => [name, fromByFire.child(name).number('fromM')])),
      shaftTintByFire: Object.fromEntries(tintByFire.names().map((name) => [name, tintByFire.child(name).triple('tint')])),
      shaftMistTimesByFire: Object.fromEntries(mistByFire.names().map((name) => [name, mistByFire.child(name).number('times')])),
      shaftAirTintByFire: airTintByFire,
      shaftSplitByFire: splits,
      shaftHalfWidthM: inside.number('shaftHalfWidthM'), shaftFromM: inside.number('shaftFromM'), shaftSoft01: inside.number('shaftSoft01'),
      shaftEdgeSoftM: inside.number('shaftEdgeSoftM'), shaftCutCells: inside.number('shaftCutCells'),
      bounce01: inside.number('bounce01'), bounceBelowTimes: inside.number('bounceBelowTimes'), lanternTimes: inside.number('lanternTimes'), lanternLeastM: least0(inside, 'lanternLeastM'),
      mistPerM: inside.number('mistPerM'), lowMistPerM: inside.number('lowMistPerM'), lowMistHeightM: inside.number('lowMistHeightM'), shaftMistTimes: inside.number('shaftMistTimes'), wetGlow01: share01(inside, 'wetGlow01'), wetGlowPatchM: over0(inside, 'wetGlowPatchM'), wetGlowDamp01: share01(inside, 'wetGlowDamp01'),
      openSkyByArea: Object.fromEntries(openSky.names().map((id) => [id, openSkyRow(openSky.child(id))])),
      lanternTimesByArea: Object.fromEntries(lampByArea.names().map((id) => [id, lampByArea.child(id).number('times')])),
      lowMistTimesByArea: Object.fromEntries(lowMistByArea.names().map((id) => [id, lowMistByArea.child(id).number('times')])),
      ...(inside.has('risenAirByArea') ? { risenAirByArea: risenAir } : {}),
      bounceTimesByArea: Object.fromEntries(bounceByArea.names().map((id) => [id, { times: bounceByArea.child(id).number('times'), easeM: bounceByArea.child(id).number('easeM') }])),
      wetFloorByArea: Object.fromEntries(wetFloors.names().map((id) => [id, { wet01: wetFloors.child(id).number('wet01') }])),
      bounceTintByArea: Object.fromEntries(bounceTints.names().map((id) => [id, { tint: bounceTints.child(id).triple('tint') }])),
      bounceRoofByArea: Object.fromEntries(bounceRoofs.names().map((id) => [id, { roof01: bounceRoofs.child(id).number('roof01') }])),
    },
    toneCurve: { a: tone.number('a'), b: tone.number('b'), c: tone.number('c'), d: tone.number('d'), e: tone.number('e') },
    grade: {
      shadowTint: grade.triple('shadowTint'), highlightTint: grade.triple('highlightTint'), saturation: grade.number('saturation'),
      contrast: grade.number('contrast'), vignette: grade.number('vignette'), grain01: grade.number('grain01'),
    },
    fog: {
      densityPerM: fog.number('densityPerM'), lowFalloffM: fog.number('lowFalloffM'), highShare01: fog.number('highShare01'),
      noiseScalePerM: fog.triple('noiseScalePerM'), driftPerSecond: fog.triple('driftPerSecond'), noiseFloor01: fog.number('noiseFloor01'),
      noiseGain: fog.number('noiseGain'), marchStepsByTier: wholeEach(fog, 'marchStepsByTier', 1), maxDistanceM: fog.number('maxDistanceM'),
      sunScatter: fog.number('sunScatter'), skyScatter: fog.number('skyScatter'), forwardG: fog.number('forwardG'),
      forwardShare01: fog.number('forwardShare01'), wideG: fog.number('wideG'), wideShare01: fog.number('wideShare01'),
      noiseSide: whole(fog, 'noiseSide', 8), noiseOctaveShares: fog.triple('noiseOctaveShares'), noiseContrast: fog.pair('noiseContrast'),
      nearClearM: fog.number('nearClearM'), nearFullM: fog.number('nearFullM'), nearShare01: fog.number('nearShare01'),
      sunPale01: fog.number('sunPale01'),
      byArea: Object.fromEntries(fogByArea.names().map((id) => [id, fogRow(fogByArea.child(id))])),
    },
    shadow: { mapSize: whole(shadow, 'mapSize', 16), bias: shadow.number('bias'), normalBias: shadow.number('normalBias'), marginM: shadow.number('marginM'), fogBias: shadow.number('fogBias'), sunDistanceM: shadow.number('sunDistanceM') },
    surround: {
      strength: surround.number('strength'), aboveColour: surround.triple('aboveColour'), belowColour: surround.triple('belowColour'),
      bankUp01: surround.number('bankUp01'), awayShare01: surround.number('awayShare01'), sidePx: whole(surround, 'sidePx', 8),
      softLightByPlace: Object.fromEntries(softByPlace.names().map((name) => [name, softByPlace.child(name).number('share01')])),
      sideLightByPlace: Object.fromEntries(sideByPlace.names().map((name) => [name, { surface: sideByPlace.child(name).text('surface'), toLight: sideByPlace.child(name).triple('toLight'), colour: sideByPlace.child(name).triple('colour'), strength: sideByPlace.child(name).number('strength'), shade01: sideByPlace.child(name).number('shade01'), easeM: sideByPlace.child(name).number('easeM') }])),
    },
    farTrunks: {
      count: whole(far, 'count', 0), nearM: far.number('nearM'), farM: far.number('farM'), girthM: far.pair('girthM'), heightM: far.number('heightM'), flare: far.number('flare'),
      flareHeightM: far.number('flareHeightM'), sinkM: far.number('sinkM'), topShare01: far.number('topShare01'), sides: whole(far, 'sides', 3), surface: far.text('surface'),
    },
    skySeen: {
      horizonColour: seen.triple('horizonColour'), zenithColour: seen.triple('zenithColour'), zenithAtUp01: seen.number('zenithAtUp01'),
      strength: seen.number('strength'), sunGlow: seen.list('sunGlow', 6), domeRadiusM: seen.number('domeRadiusM'), domeSides: whole(seen, 'domeSides', 8),
      byArea: Object.fromEntries(skyByArea.names().map((id) => [id, skyRow(skyByArea.child(id))])),
    },
    water: {
      deepColour: water.triple('deepColour'), deepSun01: water.number('deepSun01'), weedSlant: water.pair('weedSlant'), weedFleck: water.triple('weedFleck'), weedFlecksPerLength: water.number('weedFlecksPerLength'),
      weedShoreReachM: water.number('weedShoreReachM'), weedShore01: water.number('weedShore01'), weedShoreCellM: water.number('weedShoreCellM'), weedShoreUnderM: water.number('weedShoreUnderM'), weedShoreRiseM: water.number('weedShoreRiseM'), fresnelFloor01: water.number('fresnelFloor01'), fresnelPower: water.number('fresnelPower'),
      mirrorScale01: water.number('mirrorScale01'), mirrorKeepUnderM: water.number('mirrorKeepUnderM'), mirrorFogPerM: water.number('mirrorFogPerM'),
      rippleCount: whole(water, 'rippleCount', 1), rippleLengthM: water.pair('rippleLengthM'), rippleSlope: water.number('rippleSlope'),
      rippleSpeedMps: water.pair('rippleSpeedMps'), rippleBend: water.number('rippleBend'), weedColour: water.triple('weedColour'),
      weedCover01: water.number('weedCover01'), weedPatchM: water.number('weedPatchM'), murkColour: water.triple('murkColour'), roomMurkColour: water.triple('roomMurkColour'), roomMurkLight: water.number('roomMurkLight'), roomSightM: water.number('roomSightM'), roomSightOverM: over0(water, 'roomSightOverM'), roomSeeIntoM: water.number('roomSeeIntoM'), roomSiltColour: water.triple('roomSiltColour'), roomSiltSun01: water.number('roomSiltSun01'), roomSiltSoft01: share(water, 'roomSiltSoft01'), roomSiltSpread01: water.number('roomSiltSpread01'), roomSiltSpreadM: water.number('roomSiltSpreadM'), roomThrow01: share(water, 'roomThrow01'), roomThrowWall01: share(water, 'roomThrowWall01'), roomThrowTint, roomThrowM: length(water, 'roomThrowM'), roomThrowEveryM: length(water, 'roomThrowEveryM'), murkSightM: water.number('murkSightM'), ringMax: whole(water, 'ringMax', 1), ringSpeedMps: water.number('ringSpeedMps'), ringLengthM: water.number('ringLengthM'),
      ringWidthM: water.number('ringWidthM'), ringLifeSeconds: water.number('ringLifeSeconds'), ringSlope: water.number('ringSlope'), wakeMax: whole(water, 'wakeMax', 1), wakeHalfAngleDeg: water.number('wakeHalfAngleDeg'), wakeLifeSeconds: water.number('wakeLifeSeconds'), wakeSlope: water.number('wakeSlope'), wakeGlint01: share01(water, 'wakeGlint01'), ...wakeLampOf(water), wakeCrestWidthM: water.number('wakeCrestWidthM'), wakeCrests: water.number('wakeCrests'), seeIntoM: water.number('seeIntoM'), murkLight: water.number('murkLight'),
      underWindowCos: water.number('underWindowCos'), underWindowSoft: water.number('underWindowSoft'), underWindowLight: water.number('underWindowLight'), underMirror01: water.number('underMirror01'), underRippleSlope: water.number('underRippleSlope'), underRippleEveryM: water.number('underRippleEveryM'), underRippleTurnsPerS: water.number('underRippleTurnsPerS'), underRippleWanderTurns: water.number('underRippleWanderTurns'), roomRippleSlope: share01(water, 'roomRippleSlope'), roomRippleShiftM: least0(water, 'roomRippleShiftM'), roomRippleSecond: rippleSecond(water, 'roomRippleSecond'), rippleFade: water.pair('rippleFade'), weedLight: water.number('weedLight'),
      calmPatchM: water.number('calmPatchM'), calmDriftPerSecond: water.number('calmDriftPerSecond'), calmFloor01: water.number('calmFloor01'), calmGain: water.number('calmGain'), bendFadePerM: water.number('bendFadePerM'), weedFineM: water.number('weedFineM'), weedFineShare01: water.number('weedFineShare01'), weedEdge01: water.number('weedEdge01'), weedSpeckM: water.number('weedSpeckM'), weedSpeckShare01: water.number('weedSpeckShare01'), weedMirror01: water.number('weedMirror01'), shadowBias: water.number('shadowBias'), reachM: water.number('reachM'),
      scumColour: water.triple('scumColour'), scumPatchM: over0(water, 'scumPatchM'), scumCover01: share01(water, 'scumCover01'), scumEdge01: shareOver0(water, 'scumEdge01'), scumShore01: share01(water, 'scumShore01'), scumFilm01: share01(water, 'scumFilm01'),
      leafCellM: over0(water, 'leafCellM'), leafShare01: share01(water, 'leafShare01'), leafShore01: share01(water, 'leafShore01'), leafLengthM: over0(water, 'leafLengthM'), leafSmall01: share01(water, 'leafSmall01'), leafWidth01: shareOver0(water, 'leafWidth01'),
      leafColour: water.triple('leafColour'), leafShade01: share01(water, 'leafShade01'), ...leafDrift(water), partShare01: share01(water, 'partShare01'),
      risen: water.has('risen') ? risenWater(water.child('risen')) : null,
    },
    lens: { apertureM: lens.number('apertureM'), focusM: lens.number('focusM'), nearM: lens.number('nearM'), farM: lens.number('farM') },
    dust: { perCubicM: dust.number('perCubicM'), sizeM: dust.number('sizeM'), brightness: dust.number('brightness') },
    standIn: { albedo01: standIn.number('albedo01'), roughness01: standIn.number('roughness01') },
    surfaces: {
      mossColour: surfaces.triple('mossColour'), lichenColour: surfaces.triple('lichenColour'), mossPatchM: surfaces.number('mossPatchM'), lichenM: surfaces.number('lichenM'), lichenUp: surfaces.number('lichenUp'),
      rimGain: surfaces.number('rimGain'), rimPower: surfaces.number('rimPower'), rimAir01: surfaces.number('rimAir01'), rimWrap: surfaces.number('rimWrap'),
      fineM: surfaces.number('fineM'), mossUp: surfaces.number('mossUp'), mossLow: surfaces.number('mossLow'), mossLowM: surfaces.number('mossLowM'), mossEdge: surfaces.number('mossEdge'), mossSoft: surfaces.number('mossSoft'), mossBreak: surfaces.number('mossBreak'), mossThin01: surfaces.number('mossThin01'), mossMask01: surfaces.number('mossMask01'), lichenFarShare01: surfaces.number('lichenFarShare01'), lichenClusterM: surfaces.number('lichenClusterM'), lichenCluster01: surfaces.number('lichenCluster01'),
      wetBandM: surfaces.number('wetBandM'), wetDarken01: surfaces.number('wetDarken01'), wetRoughness01: surfaces.number('wetRoughness01'), wetSunMirror01: share01(surfaces, 'wetSunMirror01'), hollowDarken01: surfaces.number('hollowDarken01'), hollowMirror01: share01(surfaces, 'hollowMirror01'), hollowSoft01: share01(surfaces, 'hollowSoft01'), hollowDeep01: shareOver0(surfaces, 'hollowDeep01'),
      furrowWidth01: surfaces.number('furrowWidth01'), plankVary01: surfaces.number('plankVary01'), seamWidth01: surfaces.number('seamWidth01'), seamFaceSin: surfaces.number('seamFaceSin'),
      sheets: { alphaCut01: sheets.number('alphaCut01'), anisotropy: sheets.number('anisotropy') },
      lanternThroughByName: Object.fromEntries(lampThrough.names().map((name) => [name, shareOf(lampThrough.child(name), 'share01')])),
      coatByName: Object.fromEntries(coats.names().map((name) => [name, coatRow(coats.child(name))])),
      coatMirrorByName: Object.fromEntries(coatMirrors.names().map((name) => [name, coatMirrorRow(coatMirrors.child(name))])),
      coursesByName: Object.fromEntries(courses.names().map((name) => [name, courseRow(courses.child(name))])),
      rimConeByName: Object.fromEntries(rimCones.names().map((name) => [name, rimConeRow(rimCones.child(name))])),
      wearByUnit: Object.fromEntries(wears.names().map((unit) => [unit, wearRow(unit)])),
      pitsByName: Object.fromEntries(pits.names().map((name) => [name, pitRow(pits.child(name))])),
      mossRunsByName: Object.fromEntries(runs.names().map((name) => [name, runRow(runs.child(name))])),
      byName: Object.fromEntries(byName.names().map((name) => [name, withPuff(name, withTear(name, withGlowCore(name, surface(name))))])),
    },
  };
}

/**
 * How many steps the march through the fog takes at a tier (`fog.marchStepsByTier` of the look file). The
 * engine hands the tier's name at beginFrame. With no name the most steps of all are marched, so a caller
 * that knows no tier draws as the best one does; a name the look file does not hold is a loud failure.
 */
export function marchStepsOf(fog: { marchStepsByTier: Readonly<Record<string, number>> }, tier?: string): number {
  if (tier === undefined) return Math.max(...Object.values(fog.marchStepsByTier));
  const steps = fog.marchStepsByTier[tier];
  if (steps === undefined) throw new Error(`The look file gives no steps of the fog's march to the tier "${tier}": \`fog.marchStepsByTier\` names ${Object.keys(fog.marchStepsByTier).join(', ')}.`);
  return steps;
}

/**
 * How many times its own strength the carried light burns in a room of the inside: the room's own number where
 * `inside.lanternTimesByArea` has a row for its area's id, and `inside.lanternTimes` where it has none (and where
 * the area is not known).
 */
export function lanternTimesAt(look: LookNumbers, areaId: string | null): number {
  const own = areaId === null ? undefined : look.inside.lanternTimesByArea[areaId];
  return own === undefined ? look.inside.lanternTimes : own;
}
