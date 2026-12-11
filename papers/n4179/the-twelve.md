# The twelve rows of the ledger left out

Made Dec 11, 2026, 11:58 AM MT by `gen.mjs` (note n4179), by code. Nothing was fetched into the private clone and nothing in it was changed; no call to the sound service was made; nothing was placed, packed or built. Nothing here is marked approved, passed or complete. Nobody in the build can hear: nothing here says how a piece sounds.

The ledger (`audio/LEDGER.csv` on main `609b3e776dda2c86e8b919e66a4d820374f52740`) holds 69 rows; the packer's own rule (`pipeline/sound/lib/pack.mjs`, `takesToPack`) takes 57 and leaves 12 out. Rows count from 1 under the head line. The reason is the packer's own words. The private repo's head: `c8d73c4453fb1e4f0c8ab2c2c0152dbcff73b688`.

| Ledger row | The row's name | Cue | The ledger's time | Its file in the private repo | Reason (the packer's words) |
|---|---|---|---|---|---|
| 1 | `model-test/C14.1.eleven_text_to_sound_v3` | C14 | Dec 3, 2026, 1:23 AM MT | `sfx/source/model-test/C14.1.eleven_text_to_sound_v3.wav` | it is a clip of a test or no file of the sound list: it goes in no pack |
| 2 | `model-test/C14.1.eleven_text_to_sound_v2` | C14 | Dec 3, 2026, 1:25 AM MT | `sfx/source/model-test/C14.1.eleven_text_to_sound_v2.wav` | it is a clip of a test or no file of the sound list: it goes in no pack |
| 3 | `model-test/M07.1.eleven_text_to_sound_v3` | M07 | Dec 3, 2026, 1:25 AM MT | `sfx/source/model-test/M07.1.eleven_text_to_sound_v3.wav` | it is a clip of a test or no file of the sound list: it goes in no pack |
| 4 | `model-test/M07.1.eleven_text_to_sound_v2` | M07 | Dec 3, 2026, 1:25 AM MT | `sfx/source/model-test/M07.1.eleven_text_to_sound_v2.wav` | it is a clip of a test or no file of the sound list: it goes in no pack |
| 5 | `model-test/A01.1.eleven_text_to_sound_v3` | A01 | Dec 3, 2026, 1:25 AM MT | `sfx/source/model-test/A01.1.eleven_text_to_sound_v3.wav` | it is a clip of a test or no file of the sound list: it goes in no pack |
| 6 | `model-test/A01.1.eleven_text_to_sound_v2` | A01 | Dec 3, 2026, 1:25 AM MT | `sfx/source/model-test/A01.1.eleven_text_to_sound_v2.wav` | it is a clip of a test or no file of the sound list: it goes in no pack |
| 7 | `bracket-test/A01.1.eleven_v4` | A01 | Dec 3, 2026, 1:26 AM MT | `sfx/source/bracket-test/A01.1.eleven_v4.wav` | it is a clip of a test or no file of the sound list: it goes in no pack |
| 8 | `bracket-test/C14.1.eleven_v4` | C14 | Dec 3, 2026, 1:26 AM MT | `sfx/source/bracket-test/C14.1.eleven_v4.wav` | it is a clip of a test or no file of the sound list: it goes in no pack |
| 9 | `bracket-test/M07.1.eleven_v4` | M07 | Dec 3, 2026, 1:26 AM MT | `sfx/source/bracket-test/M07.1.eleven_v4.wav` | it is a clip of a test or no file of the sound list: it goes in no pack |
| 10 | `A04.1` | A04 | Dec 3, 2026, 2:25 PM MT | `sfx/source/A04.1.wav` | its part of the record holds a FAILED line: nothing from a FAILED line goes in a pack |
| 53 | `M02.1` | M02 | Dec 3, 2026, 2:29 PM MT | `sfx/source/M02.1.wav` | its part of the record holds a FAILED line: nothing from a FAILED line goes in a pack |
| 55 | `M06.1` | M06 | Dec 3, 2026, 2:29 PM MT | `sfx/source/M06.1.wav` | its part of the record holds a FAILED line: nothing from a FAILED line goes in a pack |

- 9 are clips of the tests made before the test list (rows 1, 2, 3, 4, 5, 6, 7, 8, 9).
- 3 are takes of the test list whose record holds a FAILED line (rows 10, 53, 55: A04.1, M02.1, M06.1).
- 57 + 12 = 69, the ledger's 69 rows.
