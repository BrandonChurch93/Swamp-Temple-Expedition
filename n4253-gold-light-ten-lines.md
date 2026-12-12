# The gold light on the boardwalk: ten lines in words (notes n4253 and n4261, Dec 11, 2026)

Words only: nothing of this is built or tried. Read on main 4ab7a43ef (config/look.json, src/world/, world/layout.json,
kit/04-LOOK.md lines 16, 27, 28, 47). MEASURED means read in the file; no draw stands behind a line here.

1. The sun's colour and height today. MEASURED: `lightGroups.sun` colour [1, 0.7, 0.42], strength 12 (config/look.json). Its
   height, 15 degrees, and its direction [0.33, 0.259, -0.908] are `sun.on_arrival` of world/layout.json, which is not
   my file: my code reads it and sets nothing of it.
2. The haze's colour today. MEASURED: the sun's light in the air is the sun's colour paled half way to its own grey
   (`fog.sunPale01` 0.5), times `fog.sunScatter` 0.34, times the phase (`forwardG` 0.82 with share 0.2, `wideG` 0.35 with
   share 0.3); on top of it, everywhere, the cool sky [0.49, 0.545, 0.63] times 1.1 times `fog.skyScatter` 0.028. Away
   from the sun's own direction the phase is small and the sky's share wins: a cool grey-white.
3. The boardwalk has no row of its own. MEASURED: `fog.byArea` holds rows for areas 1, 2a and 3 only. Area 1's row has
   `sunScatter` 0.8, `sunPale01` 0.1, `ambientTint` [1.5, 1.1, 0.7]; area 2 falls back to the numbers of line 2 and no tint.
   `sky.byArea` likewise: area 1 has a gold horizon [1, 0.8, 0.5] at strength 2; area 2 has the plain [0.6, 0.54, 0.5] at 0.6.
4. The rays today. MEASURED: there is no drawing of rays apart from the fog. The march through the air (48 steps at
   film tier) asks the sun's shadow map at every step, so a ray is the lit air between two shadows. It shows only
   where the air has density (`fog.densityPerM` 0.05, `lowFalloffM` 6, `highShare01` 0.5) and where the eye looks
   toward the sun, since the forward share of the phase carries nearly all of it.
5. Mist below the eye's height (n4261). MEASURED: it is in the lines and is densest at the water, but the air near the
   eye is cleared: `fog.nearClearM` 6, `fog.nearFullM` 16, `fog.nearShare01` 0.08. Within 6 m of the eye 8 per cent
   of the mist is drawn. In the looking-down view at the lantern the whole way to the water is 2 to 5 m: nearly none.
6. The hard streaks on the water there (n4261). MEASURED: the light is the group `sun`; the shadow is the sun's one
   shadow map (`shadow.mapSize` 4096, no softening), thrown by canopy, trunks, reeds and deck. At 15 degrees it lies in
   long thin bars. It cuts the sun's share in the water's own colour (`water.deepSun01` 0.08) and on what stands
   under the water, and no mist lies over it to soften it (line 5). The lantern throws no shadow at all.
7. The rim today. MEASURED: `surfaces.rimGain` 4, `rimPower` 3, `rimAir01` 0.6, `rimWrap` 0.45, and a share `rim01`
   for each surface: over 0 on 18 (the deck's wood and posts, root barks, moss, vines, reed, fern, the hide), 0 on the
   other 42, among them `swamp-trunk-bark`, `far-trunk-bark` and every stone. So trunks and stone take no lit rim
   whatever the sun does.
8. What LOOK (R2 A2) and S02 ask instead. STATED (kit/04-LOOK.md): "the low sun behind the trunks, gold-white, broken
   by the canopy into a few shafts that fan through the fog"; "Thick fog, deep contrast, strong shafts and one warm
   source"; fog low on the water, thicker with distance; the soft light "pale grey-gold and cooler away from the sun";
   near sides of trunks dark. What gives it away: "an even haze laid over the frame like a filter; shadows lifted to grey".
9. The smallest trial toward LOOK, in config/look.json alone, three places and no line of code: (a) a row "2" in
   `fog.byArea` after area 1's (`sunPale01` 0.5 to about 0.15, `sunScatter` 0.34 to about 0.7, a warm `ambientTint`,
   `skyScatter` left low); (b) a row "2" in `sky.byArea` with a gold horizon; (c) `rim01` of `swamp-trunk-bark` and of
   one stone from 0 to about 0.5. Tried at boardwalk.look and boardwalk.test, tick 479, film tier, before and
   after beside LOOK and S02; each number at both views, none by one frame. UNKNOWN until tried: whether the reader
   takes a row for area 2 as it stands, and whether the eye of boardwalk.look faces the sun enough for rays.
10. What config alone cannot reach, so an ask before any step: the sun's height and direction (world/layout.json); the
    near clearing of line 5, which is one number for all the outside (a number by area would be a small addition of
    code, with all rows left out reading as today); and the softening of the shadow's edge in the map itself.
