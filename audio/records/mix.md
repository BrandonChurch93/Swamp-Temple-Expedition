# Swamp Temple Expedition: the film's mix of the world's sound

The record of the command `node pipeline/sound/mix.mjs` and its sums (pipeline/sound/lib/mix-core.mjs), built on the lead's rulings of Dec 14, 2026: SB-21 (the plan asked for), SB-23 points 8 to 11 (a cue with no place; way two), SB-26 (the plan taken as written; the rate, the file, the level, the three ends, tones only, the world's stem), SB-33 point 3 (the end no take reaches). Every number here was printed on the builder's machine on Dec 14, 2026, by tones made by sums. No sound of a kept take was read, no file under audio/private was read or listed, no address was opened and no paid call was made. How anything sounds is UNKNOWN until Brandon has listened; no row here says how it sounds.

## 1. What the command writes: the world's stem, and nothing else

- The command writes two files into the folder it is given: `<take>.world.wav`, the stem, and `<take>.world.record.json`, its record.
- The stem holds the sound of the world alone: the beds, the cues of the walk, the set-backs' sounds, as the voice of the live page asks them. No music and no spoken word is in it, and none is laid under it or over it by this command. The lead, SB-26 point 7: music and spoken words "stay stems of their own and are not baked into it".
- The level of the world under music "is one config knob at Brandon's number, a later step, not built now" (the same point). Nothing of it is built.
- The live page's mix stays as it is. No source of the live voice was changed for the mix.
- The command has no row in package.json (the lead, SB-21 point 5). It is started by node and its path: `node pipeline/sound/mix.mjs --packs <folder> --out <folder> [--take <name>] [--index <file>]`. It has no folder of its own for packs or for what it writes; both are given each time.
- No key was added to any config. Should a key for sound ever be added, it stands outside the hash of the picture's render (the lead, SB-26 point 7).

## 2. How it is made: way two

The lead, SB-23 point 9: "The mix plays the take in node and asks the voice's own sums tick by tick."

- The take is played once by the performer, in node, with nothing drawn. After every tick the voice of the live page (src/sound/live.ts, with src/sound/voice.ts behind it) is handed what the page hands it (src/sound/of-walk.ts), with the same seed and the same named stream of chance as the page's voice (src/sound/page-voice.ts).
- What the voice asks is laid by pipeline/sound/lib/mix-core.mjs, which stands where the page's device stands: a sound begins, its gains and its muffle are set, it ends.
- No number of the voice is in the command or in its sums. Held by test: with other numbers handed to the voice, what is laid follows them, sample for sample (tests/sound/mix.test.mjs).
- The same take gives the same stem, byte for byte. Held by test on the first take, twice by the command; MEASURED also with and without the trap of the network.

## 3. The time of a sound

- The first sample of the stem is the start of the take, where the picture's first frame stands (tick 0; src/core/clock.ts, `tickOfFrame`: a frame's tick is its number times the ticks of a frame).
- The sound of a tick begins at the sample of its time: the tick's number times the length of a tick, at the rate. At 48000 samples a second and 60 ticks a second a tick is 800 samples.
- The voice is first asked at the take's first tick, which is tick 1. So the stem holds nothing in its first tick (MEASURED, held by test). The record names the first and the last tick.
- After the last tick one tick follows, in which what still sounds is led out to nothing.
- kit/07-QUALITY-BAR.md: "In a clip, every sound event of the take starts within one frame of its cause." Held by test: every sound begins at the sample of the tick it was asked at, and every cue's sound at the tick of its cue event.

## 4. The rate

- The stem runs at the `sampleRate` the pack index names (audio/packs.json): 48000 now. The command reads it there and writes it in its record (the lead, SB-26 point 3). No key was added.
- A pack that runs at another rate than the index names ends the command with 1, nothing written.
- One difference from the page (the lead, SB-26 point 8): the page's device runs at its own rate, 44100 in the test browser by the builder's measure, and the mix at the pack index's rate.

## 5. The file

The lead, SB-26 point 4: "a plain wave file, two channels, whole numbers of 24 bits. It is no key: it stands in mix-core as the file's kind, named once with its why, and is written in the record."

- It stands in pipeline/sound/lib/mix-core.mjs as `FILE_KIND`, with its why: two channels are the two ears; 24 bits hold more than the 16 of a kept take, so the one gain of the mix costs the takes no step of theirs; a plain wave file is read by every tool with no decoder.
- No dither. A sample is rounded to the nearest whole number; the record says so.
- A sample past full scale is never written: the writer stops if one would be, and the command ends not 0. Held by test.

## 6. The level, and the three ends

kit/12-SOUND.md, 8, and the lead, SB-26 point 5: the whole by one gain to `mix.programLufs` (-18 now), with no true peak over `mix.truePeakMaxDb` (-1 now). The peak holds. No limiter, and no gain that moves. Both numbers are read from config/showcase.json; neither stands in the command.

- The loudness is the gated loudness of the whole by ITU-R BS.1770; the true peak is read at four times the rate. Both are measured on the whole numbers of the file, read back.
- Where one gain cannot hold both, the gain is lowered until no true peak stands over the bound; the stem and its record are still written; the record and the last row say the loudness reached, the program number, and that it was not reached.
- The live trim of the page is one factor on every sound alike; the one gain takes it out again. No number of it is read.

The ends, told apart (`ENDS` in mix-core, written in every record):

| End | When | What is written |
| --- | --- | --- |
| 0 | the program loudness is reached and the peak holds | the stem and its record |
| 3 | a cue event has no place and its cue is not on the list `mix.heardAllRound` | nothing |
| 4 | the peak's bound kept the loudness short of the program number | the stem and its record |
| 1 | any other fault | nothing |

Why 3 and 4: not 1, with which any other fault ends a command, and not 2, with which the sound's own command ends where it stops (pipeline/sound/sound.mjs).

## 7. A cue with no place

The lead, SB-23 point 8: "A cue of mix.heardAllRound without a place is laid at the head's own place of its tick by the voice's own sum; any other cue without a place stops the command with a plain row that names its tick, sender and cue."

- The list is `mix.heardAllRound` of config/showcase.json: E11 now. It grows only by a ruling of the lead, one cue at a time (SB-21).
- Held by test: a cue of the list with no place is laid alike in both ears, by the voice's own sum, beginning at the sample of its tick; the same cue with a place to one side is not alike in both ears; a cue with no place and no row on the list stops its tick before the voice is asked, and nothing of the tick is laid. The row reads, for instance: "tick 20, sender test, cue E11: the cue event has no place, and the cue is not on the list mix.heardAllRound".
- NO TAKE AT THIS HEAD REACHES THE END 3 BY RUNNING THE COMMAND. MEASURED Dec 14, 2026: the first take holds 9 cue events, the whole take 519, and none of them is without a place. So the end 3 is held by made rows through the very function the command calls (`layTick` and `endOf` of mix-core; tests/sound/mix-core.test.mjs and tests/sound/mix.test.mjs), and not by a run of the command (the lead, SB-33 point 3).
- OPEN, by the same point: the first time a take holds a cue event without a place, the end 3 is also held by one run of the command on that take.

## 8. Where the mix is not the page

Each row stands in every record the command writes.

- Nothing waits for a touch or for a pack: every sound the voice asks begins at its tick.
- No limiter: the live guard is the page's.
- The rate is the pack index's; the page's device runs at its own.
- A sound off its own speed is read between two samples in a straight line; speed, muffle and gains are led sample by sample over the tick they are asked in.
- The muffle is a low-pass of the second order by the sum the browsers publish for theirs, with the resonance the browsers have where nobody sets one (`BROWSER_LOW_PASS_Q_DB` in mix-core: the page's device sets none).
- The room's ring is laid, as the page's device makes it, of the same three numbers of one sum (src/sound/ring.ts at the config's `mix.roomRingDb`; the lead's ruling SB-39 of Dec 14, 2026, point 5; audio/records/live-voice.md, section 13). Until that ruling this row said that no ring is made. Two rows of the record say where the mix's ring is not the page's: a room's delay is laid at the nearest whole number of samples, and the page's device takes it in seconds; what a room would ring on past the last sample laid is not laid.
- The record names the rooms rung (`rooms`): the number, and for each room its two times, its delay in samples, its two factors and at how many ticks sound was sent into it.

## 9. MEASURED on tones (Dec 14, 2026, the builder's machine; printed, not pinned by a test; run anew with the room's ring, anew with the life of the swamp, and anew on Dec 15, 2026, with the rule that none of it begins in the escape)

The packs: one file of tones made by sums on the builder's machine, outside the tree, with an index made beside it that names slices for some cues and not for others. A sound asked of a cue with no slice makes no sound and is counted and named in the record.

| | the first take (`landing`) | the whole take (`whole`) |
| --- | --- | --- |
| end | 0 | 0 |
| seconds the command took | 7.6 | 74.6 |
| ticks, first to last | 2267, 1 to 2267 | 41394, 1 to 41394 |
| length of the take | 37.783 s | 689.900 s |
| cue events, of them with no place | 9, 0 | 519, 0 |
| sounds begun, set, ended | 5, 2719, 5 | 280, 57663, 280 |
| most at once | 2 | 5 |
| gave way, past their slice's end | 0, 0 | 0, 0 |
| asked of cues with no slice | 12 sounds of 9 cues | 310 sounds of 69 cues |
| samples an ear, at 48000 | 1815200 (37.817 s) | 33116800 (689.933 s) |
| bytes of the stem | 10891244 | 198700844 |
| rooms rung | 1 | 14 |
| as laid: loudness, true peak | -27.26 LUFS, -15.00 dB | -20.32 LUFS, -4.03 dB |
| the one gain | 9.26 dB | 2.32 dB |
| of the file: loudness, true peak | -18.00 LUFS, -5.74 dB | -18.00 LUFS, -1.71 dB |

Before the room's ring was laid (the measure of the same day, the same packs): 6.9 s and 71.6 s; as laid -27.22 LUFS, -14.90 dB and -19.31 LUFS, -4.53 dB; the one gain 9.22 dB and 1.31 dB; of the file -18.00 LUFS, -5.67 dB and -18.00 LUFS, -3.22 dB. Every other row of the table reads as it did. With the ring the tones of the whole take stand 1.01 dB lower in loudness as laid, and their true peak 0.50 dB higher: a steady tone and its ring add up or take away by the tone's pitch (audio/records/live-voice.md, section 13).

Before the life of the swamp was handed to the voice (the lead's ruling SB-40 of Dec 14, 2026, point 7; audio/records/live-voice.md, section 14; the measure of the same day, the same packs, with the ring): 7.1 s and 73.3 s; the whole take 267 sounds begun, set 56839 times, 267 ended; 11 sounds of 8 cues and 282 sounds of 62 cues with no slice; the whole take as laid -20.32 LUFS, the one gain 2.32 dB, of the file a true peak of -1.72 dB. Every other row of the table reads as it did, but that the whole take as laid and its one gain read the same to the hundredth now as then; and the stem of the first take is the same, byte for byte: its one sound of life (L16) is of a cue the tones' index names no slice of. Of the 41 sounds of life of the whole take 13 are of cues with a slice (L02 5, L05 1, L10 7) and are laid; 28 are of cues with none (L01 5, L07 8, L13 3, L14 2, L15 8, L16 1, L17 1) and make no sound.

Before the rule that no sound of life begins while the walk's unit is the escape (the lead's ruling SB-43 of Dec 15, 2026, point 4, L1; audio/records/live-voice.md, section 14; the measure of Dec 14, 2026, the same packs, with the ring and the life of the swamp): 7.2 s and 73.9 s; the whole take 282 sounds begun, set 57720 times, 282 ended; 315 sounds of 69 cues with no slice; the whole take as laid -20.33 LUFS, the one gain 2.33 dB. Every other row of the table reads as it did; the stem of the first take, which never comes to the escape, is the same, byte for byte, and the stem of the whole take is not. The seven sounds of life that began in the escape then: 2 of a cue with a slice (L10 2), 5 of cues with none (L07 3, L14 1, L15 1).

- The first take twice: the same bytes. Under the trap of the network (tests/sound/no-network-trap.cjs): no entry of the network; the only program asked to start was git, three times: rev-parse twice and status once, which the record helper asks of the tree on this machine (tools/lib/record.mjs, readCommit), and the trap let none of the three start; the stem was the same, byte for byte. Put right on the lead's word (SB-38, point 2 (c)): this row named diff, which the helper does not ask. Held by test since (tests/sound/mix.test.mjs): the three starts as the trap wrote them down, word for word and in their order, and no other; each refused.
- The machine's own ffmpeg read the stem of the first take at -18.0 LUFS and a true peak of -5.7 dBFS, before the ring was laid; it was not asked by hand again since. The test asks it at every run on its own made packs and holds the two within 0.1 dB and 0.15 dB of the command's own.
- On packs of clicks (a click every twentieth of a second) the command ends with 4, the stem and its record are written, the true peak stands at the bound, and the loudness stands more than 1 dB short of the program number. Held by test.
- These numbers are of tones. They say nothing of the world's sounds: no pack of a kept sound exists in this tree, and none was read.

## 10. The tests

- tests/sound/mix-core.test.mjs, 29 cases, in the quick list: the sums alone, with no file and no take.
- tests/sound/mix-ring.test.mjs, 9 cases, in the quick list: the room's ring as the mix lays it, on a click and a steady level made by sums, against a sum made anew.
- tests/sound/mix.test.mjs, 18 cases, in the slow list: behind the voice on made-up ticks and on the first take; the command as it is started, four runs of the first take on made packs and ten that end with 1. Two of the seven, added on the lead's word (SB-38, point 2 (d)), play a pack that is no wave file, one for each place the decoder refuses (pipeline/sound/lib/wav.mjs, decodeFile): words that are no sound, which ffprobe cannot read, and a pack whose head ffprobe reads and whose sound ffmpeg cannot decode. Each is run under the trap, and the trap's log tells which of the two programs were asked. The row of a pack that is not read names the pack's file since the lead's ruling SB-40 of Dec 14, 2026, point 4 (i): "the pack ... of the index is not read: " and then the decoder's own words (pipeline/sound/mix.mjs, readPacks). Until then the pack was named only where the program's own row happened to name it. One case holds it with three more runs that end with 1: at each of the two places the decoder refuses, and at a file with a wave file's name that is none, for which no program is asked. A pack that is no wave file and that decodes is played by one case since the lead's ruling SB-40 of Dec 14, 2026, point 4 (ii), under the four conditions of SB-42, point 2 (b): the tones as a FLAC file, the kind the world's packs are kept in (pipeline/sound/lib/pack.mjs, PACK_FORMAT), made at test time in the test's own scratch folder by the machine's own ffmpeg from the tones made by sums; no bought sound is read and no kept file is added. The command plays the first take on it under the trap: the stem is the stem of the wave pack byte for byte, the record names the FLAC file with its bytes and its sum, ffprobe and ffmpeg are each started once for the pack, and nothing of the network is asked. Where ffmpeg is missing the case is red, not left out: seen so once, on a path of programs without the two. The same function (pipeline/sound/lib/wav.mjs, decodeFile) is also asked for a FLAC pack made at test time by tests/sound/pack.test.mjs, rows 224 and 276: there by the pack builder's test, not by the mix command. Two things the file rests on, named on the reader's points (the lead's ruling SB-42 of Dec 14, 2026, point 3 (a) and (c)). The case of the trap asks that git answers with a commit where no trap is laid, so it needs a git checkout: in a copy of the tree that is none it reads red, and it is not skipped there. The two cases that hand the command a pack whose head ffprobe reads and whose sound ffmpeg cannot decode rest on how the machine's own decoder treats a made-up kind of sound (0x7777 where the wave head names the kind): on another build of the decoder they would read red, not falsely green.
- The whole take is not played by a test. One run of the command on it takes about 75 s on the builder's machine (72 s before the room's ring was laid, 73 s before the life of the swamp was handed to the voice, 74 s while the life of the swamp began in the escape too).

## 11. What stands open

- How the stem sounds: UNKNOWN until Brandon has listened.
- The end 3 by a run of the command, the first time a take holds a cue event without a place (section 7).
- The level of the world under music: one config knob at Brandon's number, a later step (section 1).
- Music and spoken words: stems of their own; who lays the stems together, and where, is not ruled.
- A pack of kept sounds: none exists here. The whole run on true packs, its loudness, its true peak and whether the program number is reached, is measured when one does.
- The length of a sound: the voice takes it from the sound list (`seconds`), not from the pack's own slice. Where the two differ the mix follows the voice, and counts a sound that stands past its slice's end (0 in both runs above).
- A shut door's muffle, speed and force choosing a file, and a mechanism's start, loop and stop: the live voice does not yet do them (audio/records/live-voice.md, section 12), so the mix, which asks the voice, does not either. When the voice does, the mix follows with no change. So it did with the life of the swamp: the voice is handed its places since the lead's ruling SB-40 of Dec 14, 2026, point 7, and the mix lays what the voice asks of it, with no change to the mix (section 9).
- The room's ring: laid since the lead's ruling SB-39 of Dec 14, 2026, point 5. Its number is a starting number nobody has judged by ear; its form and the reading of the number are the build's and ruled by nobody (audio/records/live-voice.md, section 13).
- No row in package.json, by the lead's word.
