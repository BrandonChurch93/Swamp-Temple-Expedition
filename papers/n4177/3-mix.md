# 3. The mix on paper

Made Dec 11, 2026, 11:46 AM MT by `gen.mjs` (note n4177), from main `609b3e776dda2c86e8b919e66a4d820374f52740`, by code. No call was made, nothing was bought, built, placed or packed, and no sound file was opened. Nothing here is marked approved, passed or complete. Nobody in the build can hear: nothing here says how a piece sounds.

No file was edited and no number was changed. Every number below is read from `config/showcase.json`; the rules are the kit's (`kit/12-SOUND.md`, 8. In the world; 7. Music; 4; 10). The config calls its numbers starting numbers, "kept by measurement and settled by Brandon's ear at Review stop 3". Nothing here settles one.

## Loudness: the numbers the config holds (STATED)

- `mix.bedsBelowEventsDb` = 18: the beds sit this many dB under a near event.
- `mix.variation`: `pitchCents` = 100, and its other number, in dB, = 2 (its key in the config holds a word the build does not write; it is not spelled here): the most each play is shifted in pitch and in loudness, by seed. The kit: nothing plays at one fixed loudness every time; speed and force choose the file and its loudness, the surface chooses the row.
- `mix.lifeGapSeconds` = 4 to 20: the least and the most time between two sounds of life in one place, picked by seed.
- `mix.muffle.shutDoorHz` = 800: nothing above it comes through a shut door. `mix.muffle.underWaterHz` = 600: with the walker's head under the water nothing above it comes through from above the surface, and the bed A13 takes over.
- `mix.rooms`: 11 rooms, one a unit (landing, boardwalk, crossing, causeway, gate, logrun, roots, flooded, sideroom, heart, escape): the files are dry and the engine adds the room, the distance and the direction.
- For a finished video only, not the live world: `mix.programLufs` = -18, `mix.truePeakMaxDb` = -1, and in the film `mix.soundUnderMusicDb` = 12 under his music, "which leaves the live mix unchanged". The live world plays no music.
- NOT in the kit or the config (UNKNOWN, and not mine to pick): the loudness a near event itself is played at in the live world, and how loudness falls with distance. The kit gives the beds a place under the events and gives the events no number of their own.

## What may sound together (the kit's rules)

- Beds: each area plays the beds its row of the kit's table gives it, all at once, each of a different length; beds cross over at the edges of areas with no cut. A bed the list calls placed plays from its place; the others are everywhere in their area.
- Over the beds: the sounds of life at seeded times and places; the steps, one every `walk.stepLengthM` (0.7 m) of ground covered, from the feet; the walker's own acts from the hand or the thing; a creature from its body; a mechanism its start, then its moving loop while the hands keep it moving, then its stop.
- A set-back: its sound plays at the walker's head with the flash, the world's sound drops away, and the return (`danger.returnCue`, U05) brings it back. So a set-back's cue sounds alone.
- Never: an interface sound, a sound for a pick-up message, music in the live world.
- In `capture` nothing plays live: the soundtrack of a video is mixed afterwards from the world's own event log (`npm run mix`).

## The beds each unit plays together (from the kit's table of beds, read by code)

| Unit | Beds that play together there | With a placeholder |
|---|---|---|
| landing | A01, A02, A03, A04, A06 | none |
| boardwalk | A01, A02, A03, A04 | none |
| crossing | A01, A02, A03, A05, A13 | none |
| causeway | A01, A02, A03, A04 | none |
| gate | A01, A02, A03 | none |
| logrun | A09, A10, A11 | none |
| roots | A09, A10 | none |
| flooded | A09, A10, A12, A13 | none |
| sideroom | A09, A10 | none |
| heart | A09, A10, A14 | none |
| escape | A06, A15, A16, A17, A18, A19 | none |

Beds the table gives to no room but to a thing: A07 (`hands`, everywhere); A08 (`hands`, outside).

## What the placeholders would do in the whole take (a reckoning, MEASURED ticks and lengths, nothing played)

- The voice would be asked 266 times in 685.9 s. Placeholders would be sounding for 217.7 s of it (31.7 %); the rest of the take is silent, since no bed and no sound of life has an event.
- The most placeholders sounding at once: 4, first at tick 23546 (6:32): H04, H15, C17, C19. Ticks in which more than one would start: 12.

## What the code on main does today (READ), against the rules above

- `src/capture/cue-voice.ts` plays a slice of a pack straight to the output: it sets no loudness, reads no place of the event (MEASURED: 519 of the 519 `cue` events of the whole take carry one), adds no room, no distance, no direction and no muffle, and shifts nothing by seed.
- The events reach the voice only in the visitor's mode (`src/capture/interface.ts`); in `capture` nothing is asked, which is the kit's line.
- A loop is played once, as a shot is. No code starts a bed with its area or with the lantern, and none schedules the sounds of life.
- The voice keeps no hold on a sound it has started: nothing in it turns a sound down or stops one, so at a set-back the world's sound would not drop away.
- `npm run mix` is not among the scripts of `package.json`: it is not there.
- So with placeholders in place every one of them would play at the loudness it was packed at, from no place. The one number the kit holds between two kinds, `mix.bedsBelowEventsDb`, would have nothing to act on: the one bed with a placeholder (A07) has no event.

## The placeholders' measured loudness (from their records; MEASURED on Dec 3 by `npm run sound`, RMS on the samples, and the sample peak)

For a later mix on these numbers. Where a file stands in ship the measures are the mended file's. They say nothing of how a piece sounds.

| Take | Kind | Group | Seconds | Sample peak dB | Loudness, RMS dB | File measured |
|---|---|---|---|---|---|---|
| `A07.1` | loop | A (Beds) | 8 | -28.81 | -51.64 | source |
| `L01.1` | shot | L (Life around you) | 2 | -27.2 | -47.37 | source |
| `L02.1` | shot | L (Life around you) | 1.48 | -7.49 | -30.69 | source |
| `L05.1` | shot | L (Life around you) | 3 | -11.12 | -24.81 | source |
| `L10.1` | shot | L (Life around you) | 0.48 | -10.47 | -35.47 | source |
| `L11.1` | shot | L (Life around you) | 3 | -13.07 | -41.73 | source |
| `C01.1` | shot | C (Creatures) | 4 | -19.45 | -40.72 | source |
| `C05.1` | shot | C (Creatures) | 2 | -1 | -27.14 | ship |
| `C11.1` | shot | C (Creatures) | 1.48 | -1 | -25.75 | ship |
| `C12.1` | shot | C (Creatures) | 1 | -13.66 | -39.74 | source |
| `C16.1` | shot | C (Creatures) | 1 | -25 | -48.37 | source |
| `C17.1` | shot | C (Creatures) | 1 | -6.88 | -29.9 | source |
| `C19.1` | shot | C (Creatures) | 3 | -15.93 | -41.17 | source |
| `F02.1` | shot | F (Feet, water and body) | 0.48 | -1.15 | -23.1 | source |
| `F03.1` | shot | F (Feet, water and body) | 1 | -20.21 | -37.52 | source |
| `F04.1` | shot | F (Feet, water and body) | 0.68 | -3.28 | -35.08 | source |
| `F05.1` | shot | F (Feet, water and body) | 2 | -3.89 | -29.1 | source |
| `F06.1` | shot | F (Feet, water and body) | 1.48 | -9.35 | -29.25 | source |
| `F08.1` | shot | F (Feet, water and body) | 2.48 | -1.58 | -30.81 | source |
| `F09.1` | shot | F (Feet, water and body) | 0.48 | -1 | -24.82 | ship |
| `F10.1` | shot | F (Feet, water and body) | 0.6 | -1.89 | -25.65 | source |
| `F15.1` | shot | F (Feet, water and body) | 1.48 | -10.87 | -35.28 | source |
| `F16.1` | shot | F (Feet, water and body) | 2 | -1.8 | -28.36 | source |
| `H02.1` | shot | H (Machete and lantern) | 1 | -23.2 | -44.7 | source |
| `H04.1` | shot | H (Machete and lantern) | 0.48 | -2.86 | -21.59 | source |
| `H05.1` | shot | H (Machete and lantern) | 0.68 | -8.98 | -29.14 | source |
| `H06.1` | shot | H (Machete and lantern) | 0.8 | -1 | -29.52 | ship |
| `H07.1` | shot | H (Machete and lantern) | 1.48 | -6.08 | -33.73 | source |
| `H09.1` | shot | H (Machete and lantern) | 0.8 | -23.48 | -41.59 | source |
| `H12.1` | shot | H (Machete and lantern) | 0.6 | -4.19 | -29.99 | source |
| `H15.1` | shot | H (Machete and lantern) | 0.68 | -1 | -27.2 | ship |
| `H17.1` | shot | H (Machete and lantern) | 0.8 | -11.22 | -37.84 | source |
| `H18.1` | shot | H (Machete and lantern) | 1 | -1 | -23.95 | ship |
| `H20.1` | shot | H (Machete and lantern) | 1 | -11.54 | -38.52 | source |
| `H21.1` | shot | H (Machete and lantern) | 0.68 | -4.14 | -32.35 | source |
| `P02.1` | shot | P (Things you pick up) | 1 | -6.49 | -31.65 | source |
| `P03.1` | shot | P (Things you pick up) | 0.8 | -13.48 | -42.35 | source |
| `P07.1` | shot | P (Things you pick up) | 0.8 | -8.14 | -35.44 | source |
| `P11.1` | shot | P (Things you pick up) | 2 | -6.2 | -25.38 | source |
| `P13.1` | shot | P (Things you pick up) | 2 | -8.67 | -42.13 | source |
| `P14.1` | shot | P (Things you pick up) | 1.48 | -5.62 | -35.79 | source |
| `M01.1` | shot | M (The door, the rings and the log run) | 1.2 | -11.85 | -28.71 | source |
| `M05.1` | shot | M (The door, the rings and the log run) | 2 | -2.1 | -14.8 | source |
| `M09.1` | shot | M (The door, the rings and the log run) | 2 | -23.88 | -45.21 | source |
| `M10.1` | shot | M (The door, the rings and the log run) | 1 | -1 | -34.33 | ship |
| `M11.1` | shot | M (The door, the rings and the log run) | 3 | -1.54 | -25.59 | source |
| `M14.1` | shot | M (The door, the rings and the log run) | 2 | -1 | -26.92 | ship |
| `E01.1` | shot | E (The escape) | 6 | -6.17 | -33.51 | source |
| `E06.1` | shot | E (The escape) | 2.48 | -1.03 | -29.88 | source |
| `E08.1` | shot | E (The escape) | 5 | -14.85 | -39.75 | source |
| `E11.1` | shot | E (The escape) | 3 | -1 | -25.16 | ship |
| `E12.1` | shot | E (The escape) | 8 | -1 | -26.52 | ship |
| `B01.1` | shot | B (The boat) | 2 | -3.47 | -31.04 | source |
| `B02.1` | shot | B (The boat) | 1.48 | -2.79 | -28.61 | source |
| `U03.1` | shot | U (Messages and set-backs) | 1.48 | -5.75 | -31.5 | source |
| `U04.1` | shot | U (Messages and set-backs) | 2 | -6.77 | -30.08 | source |
| `U05.1` | shot | U (Messages and set-backs) | 1.48 | -7.27 | -25.26 | source |

Across the 57: loudness (RMS) from -51.64 dB to -14.8 dB, a spread of 36.84 dB. The packer changes no sample but the fold to one channel, so that spread would reach the page as it is.
