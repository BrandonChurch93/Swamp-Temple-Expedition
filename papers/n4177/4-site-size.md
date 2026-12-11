# 4. The site's added size, reckoned from the files' sizes

Made Dec 11, 2026, 11:46 AM MT by `gen.mjs` (note n4177), from main `609b3e776dda2c86e8b919e66a4d820374f52740`, by code. No call was made, nothing was bought, built, placed or packed, and no sound file was opened. Nothing here is marked approved, passed or complete. Nobody in the build can hear: nothing here says how a piece sounds.

## How it is reckoned

- Nothing was built or encoded. The sizes are those of the files in the private clone, by stat (the file in `sfx/ship/` where one stands, else the one in `sfx/source/`); the channels, the rate and the bits are those the take's record names for its header. Frames of a take: its bytes less the 44 of the header, over channels times bytes a sample.
- The packer's own sums (`pipeline/sound/lib/pack.mjs`): a sound is packed in 1 channel; `upperBytes` is, in its words, "The most bytes a pack of these frames can weigh: its samples as a 16-bit file of one channel. The real bytes are measured after."; `planPacks` lays the takes, in the order of the list, in the fewest packs of two or more at most `repo.hostedFileMaxMb` (10 MB) each.
- The format of a pack is flac (`audio/records/FORMAT.md`). What the encoded packs really weigh is UNKNOWN until they are built; the figures below are the upper reckoning, not a measure.

## The sums

- All 57 placeholders: 5103360 frames at 48000 Hz, 106.3 s of sound in one channel. As they lie now (2 channels): 20415948 bytes (19.47 MB).
- Packs by the packer's plan: 1. At most 10206764 bytes (9.73 MB) together: pack-01.flac 57 sounds, at most 10206764 bytes (9.73 MB).
- SITE BYTES ADDED, the upper reckoning: 10206764 bytes (9.73 MB) of packs under `public/audio/`, which the public repo ignores. The index `audio/packs.json` is text taken into the code: about 10249 bytes before the build shortens it (reckoned from an index of the packer's form with empty sums).
- Against the budgets (`budgets.site`): the largest pack is at most 9.73 MB of `largestFileMb` 10; all packs are at most 9.73 MB of `totalMb` 400 (2.43 %). The site's size as it stands today was not measured: nothing was built.
- The first load: READ in `src/capture/cue-voice.ts`: a pack is fetched once, when the first slice of it is asked for, not when the page loads. So the packs add nothing to the first load until a cue of theirs comes; `firstLoadMb` is 25.
- Only the 41 placeholders an event would ask for: 1 pack, at most 7614764 bytes (7.26 MB).

## The takes

| Take | File reckoned | Bytes | Channels | Hz | Frames | Seconds | In one channel, bytes |
|---|---|---|---|---|---|---|---|
| `A07.1` | `sfx/source/A07.1.wav` | 1536044 | 2 | 48000 | 384000 | 8.00 | 768000 |
| `L01.1` | `sfx/source/L01.1.wav` | 384044 | 2 | 48000 | 96000 | 2.00 | 192000 |
| `L02.1` | `sfx/source/L02.1.wav` | 284204 | 2 | 48000 | 71040 | 1.48 | 142080 |
| `L05.1` | `sfx/source/L05.1.wav` | 576044 | 2 | 48000 | 144000 | 3.00 | 288000 |
| `L10.1` | `sfx/source/L10.1.wav` | 92204 | 2 | 48000 | 23040 | 0.48 | 46080 |
| `L11.1` | `sfx/source/L11.1.wav` | 576044 | 2 | 48000 | 144000 | 3.00 | 288000 |
| `C01.1` | `sfx/source/C01.1.wav` | 768044 | 2 | 48000 | 192000 | 4.00 | 384000 |
| `C05.1` | `sfx/ship/C05.1.wav` | 384044 | 2 | 48000 | 96000 | 2.00 | 192000 |
| `C11.1` | `sfx/ship/C11.1.wav` | 284204 | 2 | 48000 | 71040 | 1.48 | 142080 |
| `C12.1` | `sfx/source/C12.1.wav` | 192044 | 2 | 48000 | 48000 | 1.00 | 96000 |
| `C16.1` | `sfx/source/C16.1.wav` | 192044 | 2 | 48000 | 48000 | 1.00 | 96000 |
| `C17.1` | `sfx/source/C17.1.wav` | 192044 | 2 | 48000 | 48000 | 1.00 | 96000 |
| `C19.1` | `sfx/source/C19.1.wav` | 576044 | 2 | 48000 | 144000 | 3.00 | 288000 |
| `F02.1` | `sfx/source/F02.1.wav` | 92204 | 2 | 48000 | 23040 | 0.48 | 46080 |
| `F03.1` | `sfx/source/F03.1.wav` | 192044 | 2 | 48000 | 48000 | 1.00 | 96000 |
| `F04.1` | `sfx/source/F04.1.wav` | 130604 | 2 | 48000 | 32640 | 0.68 | 65280 |
| `F05.1` | `sfx/source/F05.1.wav` | 384044 | 2 | 48000 | 96000 | 2.00 | 192000 |
| `F06.1` | `sfx/source/F06.1.wav` | 284204 | 2 | 48000 | 71040 | 1.48 | 142080 |
| `F08.1` | `sfx/source/F08.1.wav` | 476204 | 2 | 48000 | 119040 | 2.48 | 238080 |
| `F09.1` | `sfx/ship/F09.1.wav` | 92204 | 2 | 48000 | 23040 | 0.48 | 46080 |
| `F10.1` | `sfx/source/F10.1.wav` | 115244 | 2 | 48000 | 28800 | 0.60 | 57600 |
| `F15.1` | `sfx/source/F15.1.wav` | 284204 | 2 | 48000 | 71040 | 1.48 | 142080 |
| `F16.1` | `sfx/source/F16.1.wav` | 384044 | 2 | 48000 | 96000 | 2.00 | 192000 |
| `H02.1` | `sfx/source/H02.1.wav` | 192044 | 2 | 48000 | 48000 | 1.00 | 96000 |
| `H04.1` | `sfx/source/H04.1.wav` | 92204 | 2 | 48000 | 23040 | 0.48 | 46080 |
| `H05.1` | `sfx/source/H05.1.wav` | 130604 | 2 | 48000 | 32640 | 0.68 | 65280 |
| `H06.1` | `sfx/ship/H06.1.wav` | 153644 | 2 | 48000 | 38400 | 0.80 | 76800 |
| `H07.1` | `sfx/source/H07.1.wav` | 284204 | 2 | 48000 | 71040 | 1.48 | 142080 |
| `H09.1` | `sfx/source/H09.1.wav` | 153644 | 2 | 48000 | 38400 | 0.80 | 76800 |
| `H12.1` | `sfx/source/H12.1.wav` | 115244 | 2 | 48000 | 28800 | 0.60 | 57600 |
| `H15.1` | `sfx/ship/H15.1.wav` | 130604 | 2 | 48000 | 32640 | 0.68 | 65280 |
| `H17.1` | `sfx/source/H17.1.wav` | 153644 | 2 | 48000 | 38400 | 0.80 | 76800 |
| `H18.1` | `sfx/ship/H18.1.wav` | 192044 | 2 | 48000 | 48000 | 1.00 | 96000 |
| `H20.1` | `sfx/source/H20.1.wav` | 192044 | 2 | 48000 | 48000 | 1.00 | 96000 |
| `H21.1` | `sfx/source/H21.1.wav` | 130604 | 2 | 48000 | 32640 | 0.68 | 65280 |
| `P02.1` | `sfx/source/P02.1.wav` | 192044 | 2 | 48000 | 48000 | 1.00 | 96000 |
| `P03.1` | `sfx/source/P03.1.wav` | 153644 | 2 | 48000 | 38400 | 0.80 | 76800 |
| `P07.1` | `sfx/source/P07.1.wav` | 153644 | 2 | 48000 | 38400 | 0.80 | 76800 |
| `P11.1` | `sfx/source/P11.1.wav` | 384044 | 2 | 48000 | 96000 | 2.00 | 192000 |
| `P13.1` | `sfx/source/P13.1.wav` | 384044 | 2 | 48000 | 96000 | 2.00 | 192000 |
| `P14.1` | `sfx/source/P14.1.wav` | 284204 | 2 | 48000 | 71040 | 1.48 | 142080 |
| `M01.1` | `sfx/source/M01.1.wav` | 230444 | 2 | 48000 | 57600 | 1.20 | 115200 |
| `M05.1` | `sfx/source/M05.1.wav` | 384044 | 2 | 48000 | 96000 | 2.00 | 192000 |
| `M09.1` | `sfx/source/M09.1.wav` | 384044 | 2 | 48000 | 96000 | 2.00 | 192000 |
| `M10.1` | `sfx/ship/M10.1.wav` | 192044 | 2 | 48000 | 48000 | 1.00 | 96000 |
| `M11.1` | `sfx/source/M11.1.wav` | 576044 | 2 | 48000 | 144000 | 3.00 | 288000 |
| `M14.1` | `sfx/ship/M14.1.wav` | 384044 | 2 | 48000 | 96000 | 2.00 | 192000 |
| `E01.1` | `sfx/source/E01.1.wav` | 1152044 | 2 | 48000 | 288000 | 6.00 | 576000 |
| `E06.1` | `sfx/source/E06.1.wav` | 476204 | 2 | 48000 | 119040 | 2.48 | 238080 |
| `E08.1` | `sfx/source/E08.1.wav` | 960044 | 2 | 48000 | 240000 | 5.00 | 480000 |
| `E11.1` | `sfx/ship/E11.1.wav` | 576044 | 2 | 48000 | 144000 | 3.00 | 288000 |
| `E12.1` | `sfx/ship/E12.1.wav` | 1536044 | 2 | 48000 | 384000 | 8.00 | 768000 |
| `B01.1` | `sfx/source/B01.1.wav` | 384044 | 2 | 48000 | 96000 | 2.00 | 192000 |
| `B02.1` | `sfx/source/B02.1.wav` | 284204 | 2 | 48000 | 71040 | 1.48 | 142080 |
| `U03.1` | `sfx/source/U03.1.wav` | 284204 | 2 | 48000 | 71040 | 1.48 | 142080 |
| `U04.1` | `sfx/source/U04.1.wav` | 384044 | 2 | 48000 | 96000 | 2.00 | 192000 |
| `U05.1` | `sfx/source/U05.1.wav` | 284204 | 2 | 48000 | 71040 | 1.48 | 142080 |
