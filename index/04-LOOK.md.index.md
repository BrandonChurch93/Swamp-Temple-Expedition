`kit/04-LOOK.md`: 27,392 bytes, 127 lines, sha256 `c6456604504e60f441ff0295d91d84e1d2f34ad4bf0af8e1094bbb0d57ba41b5`; read whole from disk at commit e61a5ac (the file is the same at origin/main fec4d12); read Dec 2, 2026, 7:23 to 7:24 PM MT. All MEASURED. "L" and a number is a line of that file; words in double quotes are the file's own.

## Headings

- L1 `# 04 · The look`.
- L5 `## 1. The bar`. L9–12 Brandon's words. L14 "the look is a photograph". L16 `LOOK` is his own pick; it "is not the target for its alligator, its vine stems or its carved heads" (SP14). L17 "The manager accepted them under his delegation." L18 "When words and a key disagree, the key wins except on settled differences." L19 "aim is 9, minimum is 7"; "Brandon's eye beats critic scores". L20 the Never list: read line 20.
- L23 `## 2. What sells the subject`. 13 numbered lines (L25 "Most important first"), each with what gives it away: read lines 27 to 39. L39, the messages: "never fixed to the screen"; "never a card"; "it is still his to change".
- L43 `## 3. The light`. L45 "Light always comes from a thing: the sun, the sky, a flame or an opening." L46 "The hour follows the route and never goes back". Each area's light: read lines 47 to 52. L48 the lantern "never lights a whole room". L53 "Nothing in this world glows by itself except a flame and a firefly." L54 sources out of frame; `S06`: "That glow is not built, and no fire stands in the log run". L56 "The amounts are measured, never guessed"; the five light groups; "There is no fill group: a place is lit only by the sky or by a thing in it."
- L58 `## 4. The lens and camera`. L60 the camera is the walker's eyes; "No fisheye." L61 test views are the layout's cameras. L62 the two look-sample stills, with the manager's figures: read it ("The builder records the tick and the place of the light in `kit/PROGRESS.md`."; "The builder checks these figures in the scene and logs what it finds."). L63 low views, walker's stills, which critic reads which, what a review stop shows: read it ("never drawn on a still or on a picture"; "No unit is passed on a still alone"). L64 `alligator.test`: "The builder places the view and records the place and the tick". L65 a still beside a picture. L66 depth of field: "It is never strong enough to make the place read as a model." L67 "No camera path, no zoom, no added shake."
- L70 `## 5. Exposure, tone and colour`. L72 one grade, "locked on the look-sample unit, `boardwalk`" (Phase 3). L73 exposure for each area in `look.file`; "The grade does not change". L75 "Blacks are never crushed and whites never clip except" four things: read it.
- L78 `## 6. Glow`. L80 "Bloom only on truly bright sources"; "Never veil the subject or add decorative flares."
- L82 `## 7. Grain and banding`. L84 "Never copy compression artefacts from reference images." L85 banding "is checked in the film's compressed file, not only in the still".
- L87 `## 8. Samples (computed frames)`. L89 "Never lower `tiers.film` for speed; fix the technique instead." L90 "A tier changes how a thing is drawn, never what it is, where it is or what it does."
- L92 `## 9. Diagnostic views`. Twelve views, L96–107: `standins`, `ids`, `albedo`, `normals`, `depth`, `texels`, `light`, `fires`, `water`, `colliders`, `path`, `messages`.
- L109 `## 10. The ladder`. L111: read it ("After 2 rounds in a row with no gain on a scene, stop tuning and change how it is made"; "After 2 more rounds with no gain following that change, the unit is `parked`"; "A parked unit is given no question of its own."; "Nothing waits. Log every rung."). L113–116 four rungs. L118 pending pictures. L120–127 six first checks.

## Config keys

`keysPendingWords` 17; `keysPending` 18, 118; `film.hookSeconds` 21; `messages.look`, `messages.readDistanceM` 39; `work.studySources` 41; `quality.measures.patchesPerView` 56; `look.file` 56, 73; `look.lightGroups` 56, 102; `walk.eyeHeightM` 60, 63, 64; `formats.captureFovDegrees` 60, 63; `views` 61, 63; `formats.sceneStill` 63, 65; `film.shutterDegrees` 68; `tiers` 89; `tiers.film` 89, 90; `tiers.rough`, `tiers.preview` 90; `walk.bodyWidthM` 105. Fields named without a path: `beside`, `lookTargets` 63.

## Done when, stops, Brandon's, who

- Done-when lists: none in this file. Stop condition: L111, the ladder.
- Review stops: L63 ("A walker's still is for the critics and is not added to a review stop."); L111 ("Parked units are shown together at Review stop 3 or at the quality check, whichever comes first, and Brandon's one answer there covers them.").
- Brandon's: L16 (his look pick); L19; L39 (the look of the messages); L111.
- Who: the file never names the lead or a helper (MEASURED by search); "quality team" stands only in the heading of `kit/08-BUILD-ORDER.md` cited at L72. The builder records or checks at L62 and L64; L111 has one `FOR THE MANAGER:` line for a parked unit.

## Reads as a contradiction

Named, not settled.

1. L38 sends the look of the hands and arms to `kit/02-SUBJECT.md`, Points the pictures do not settle; that part of 02 (its lines 441 to 488) has no point on hands or arms (MEASURED by search). 02 line 157 has the hands as the planner's call.
2. L60 "In `capture` the view is `formats.captureFovDegrees` wide." (70 in the config); L61 a test view sees as wide as the layout's camera (`vfov_deg` there runs from 23.98 to 58.84); L63 gives 70 to the walker's still.
3. L60 has the camera "at `walk.eyeHeightM` above the floor" (1.65); L62 has the two look-sample cameras "both 1.25 m over the deck".
4. L63 "0.28 m over the floor (`world/layout.json`)"; the layout's camera for 07, 08 and 13 stands at y 0.275, and its `differences` say 0.3 m.
5. L61: what a picture is not a target for "is listed in `kit/06-ASSETS.md`, Settled differences"; 02 line 505 has it listed in `world/layout.json` under `differences`.
6. L62 "one tick fixes the state of the world for both", and the carried light "is placed for each still at that still's own camera"; L48 the lantern "lights from where it is".
7. L18 and L118 rule on a picture in `keysPending`; the config's `keysPending` is empty.
8. L111 names what is parked both ways: "no gain on a scene", "the unit is `parked`", "the next lowest scene".

Against `config/showcase.json` (MEASURED by code), none found in: `look.lightGroups` (the five names of L56, in that order), `messages.look` (L39), `quality.aim` 9 and `quality.minimum` 7 (L19), the 26 keys (L16–17), the three tiers (L90), the views whose `beside` is none (L63). Against `world/layout.json`: the two cameras of L62 are there as written. Each heading of another file named here exists there (MEASURED). `kit/00-README.md` line 28 and `kit/08-BUILD-ORDER.md` line 281 say the same as L111 on parked units. 02 lines 503, 504 and 509 say the same as L62 to L64. Addenda 001, 002, 003: none lists a line of this file; none found. Not compared: the count of three low views, the manager's figures of L62, other kit files beyond their headings.
