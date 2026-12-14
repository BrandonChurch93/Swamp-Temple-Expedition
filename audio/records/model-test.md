NOT TO BE READ OUT TO BRANDON, AND NOT TO BE PASSED ON IN ANY STATUS OR MAIL, BEFORE HE HAS ANSWERED REVIEW STOP 2, OR SOONER ONLY IF HE ASKS.

# Swamp Temple Expedition: the model test, which clip is A and which is B

kit/12-SOUND.md, 9. What Brandon hears: "Which model is A is picked by seed for each sound and written in `audio/records/model-test.md`. Which clip was which is told once he has answered Review stop 2, or sooner if he asks."

- The video: `Swamp Temple Expedition - Sound Model Test 02 - 1280x720.mp4`, 2436890 bytes, SHA-256 `0e533432a2a2f05d8cf227c99a8633e9711715a06ed29b9727b28a05dab8d26e`. It lies in the private sound repo and is not in this repo. Its cards, its record and its time list name a cue and a letter and no model.
- An earlier make of the same pick: `Swamp Temple Expedition - Sound Model Test 01 - 1280x720.mp4`, 2307991 bytes, SHA-256 `975f9b49b7f7da9577d178e2f228f5d20b23e53aca4afcf7cde774c90abfb2b4`. It lies in the private sound repo as well.
- The seed: 20261214, the config's `elevenlabs.soundTest.modelTestSeed`.
- The rule of the pick (pipeline/sound/lib/sampler.mjs, pickOfA): one number of the seeded stream for each sound, in the order of `elevenlabs.modelTest.sounds`; under a half, the first of `elevenlabs.modelTest.models` (`eleven_text_to_sound_v3`) is A; else the second (`eleven_text_to_sound_v2`) is A. The other is B.
- Nothing was bought to make the video or this record: the six clips are those of the model test, as the ledger has them.

| Cue | Name | A | B |
| --- | --- | --- | --- |
| A01 | Swamp at dusk | `eleven_text_to_sound_v3` | `eleven_text_to_sound_v2` |
| C14 | Spider hiss | `eleven_text_to_sound_v2` | `eleven_text_to_sound_v3` |
| M07 | Round door stops | `eleven_text_to_sound_v2` | `eleven_text_to_sound_v3` |

## The clips

- A01 A: `sfx/source/model-test/A01.1.eleven_text_to_sound_v3.wav` in the private sound repo, 2880044 bytes, SHA-256 `70835f2db5e05e58212b5aaabe60ac6ec611593cb251e680b5b68f5c759f0b2d`; row 5 of the calls of `audio/LEDGER.csv`; 15.00 s.
- A01 B: `sfx/source/model-test/A01.1.eleven_text_to_sound_v2.wav` in the private sound repo, 2880044 bytes, SHA-256 `b04b58f10aa6317314f676939ee254c7fb67ee3d867b38867e4d83ae0f617a64`; row 6 of the calls of `audio/LEDGER.csv`; 15.00 s.
- C14 A: `sfx/source/model-test/C14.1.eleven_text_to_sound_v2.wav` in the private sound repo, 284204 bytes, SHA-256 `19675f28ff982b4cb9376f34591f6b323155bcf4cc26a8c18bf3254e69298e8a`; row 2 of the calls of `audio/LEDGER.csv`; 1.48 s.
- C14 B: `sfx/source/model-test/C14.1.eleven_text_to_sound_v3.wav` in the private sound repo, 284204 bytes, SHA-256 `49d20ef71721ba6355c348528c880b7829384b45e7339d562a0dbabeeb8afe76`; row 1 of the calls of `audio/LEDGER.csv`; 1.48 s.
- M07 A: `sfx/source/model-test/M07.1.eleven_text_to_sound_v2.wav` in the private sound repo, 476204 bytes, SHA-256 `bb4ca3bf9a7e35ff968c5ce2bd356f36fc1bc622938a3f508b4799b95f6f8b90`; row 4 of the calls of `audio/LEDGER.csv`; 2.48 s.
- M07 B: `sfx/source/model-test/M07.1.eleven_text_to_sound_v3.wav` in the private sound repo, 476204 bytes, SHA-256 `85aaba5f165f08c90e41770f032f49c40450793fb418fdcbd72c6567433aac99`; row 3 of the calls of `audio/LEDGER.csv`; 2.48 s.
