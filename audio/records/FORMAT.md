# The format the world loads

Measured Dec 3, 2026, 12:20 AM MT, at no cost, by `npm run sound -- --format` (`kit/12-SOUND.md`, 4, "The format the world loads"). No call to a service was made and no bought sound was used: the test sounds are made by sums, with a fixed seed, and are kept nowhere in this repo.

## What was measured

- The test pack: 3 sounds end to end in one file with no gap, 19.0 s, 2 channels at 48000 Hz, with the lengths of the sounds of `elevenlabs.modelTest.sounds`: shot 1.5 s, loop 15 s, shot 2.5 s. The loop stands between the two shots, so it has another sound on each side.
- The loop joins end to start by the way it is made. MEASURED on the source, before any format: loop join pass (step across the join 0.00433, largest step within 0.05 s of it 0.03323 (at most 1 times)); loop ends loudness pass (first second -18.88 dB, last second -18.79 dB, 0.09 dB apart (at most 1 dB)).
- The browser: the workspace's own Chromium (build 1255, shell), started by `tools/lib/browser.mjs`. It reads: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36`. Each file is decoded by `decodeAudioData`, the call a world in a browser decodes sound with, at 48000 Hz.
- The loop is then proven on what the world plays: its slice of the decoded pack, frames 72000 to 792000, cut by the pack's index, with the loop checks of `elevenlabs.checks` (`kit/12-SOUND.md`, 6).
- "Shift" is how many samples the decoded pack stands off the source, found by laying one over the other; "extra" is how many samples the decoded pack is longer than the source. A format with a shift or with extra samples would play each slice from the wrong place unless the index were mended for it.
- "Difference" is the largest difference between the source and the decoded slice of the loop, in dB under full scale. It is a number, not a claim about how anything sounds: nobody in the build can hear.
- The sizes: every file of every row of `sound/cues.json` (373 files, 881.1 s) at the bytes a second the test pack came to, in 2 channels. That is an upper count: a sound placed in the world is loaded as one channel (STATED, `kit/12-SOUND.md`, 4), and the test sounds are noise, which the formats that lose nothing pack worst.

## MEASURED

| Format | Decodes | Shift | Extra | Loop join on the decoded slice | Loop ends loudness | Difference | Bytes a second | Whole list | Longest sound and one more | Passes |
|---|---|---|---|---|---|---|---|---|---|---|
| WAV, 16-bit samples | yes, 2 channels at 48000 Hz | 0 | 0 | pass: step across the join 0.00433, largest step within 0.05 s of it 0.03323 (at most 1 times) | pass: first second -18.88 dB, last second -18.79 dB, 0.09 dB apart (at most 1 dB) | -96.3 dB | 192004 | 161.3 MB of 400 | 5.58 MB of 10 | yes |
| FLAC | yes, 2 channels at 48000 Hz | 0 | 0 | pass: step across the join 0.00433, largest step within 0.05 s of it 0.03323 (at most 1 times) | pass: first second -18.88 dB, last second -18.79 dB, 0.09 dB apart (at most 1 dB) | -96.3 dB | 81949 | 68.9 MB of 400 | 2.38 MB of 10 | yes |
| Opus in WebM, 128 kbit/s | yes, 2 channels at 48000 Hz | -24 | -24 | FAIL: step across the join 0.51389, largest step within 0.05 s of it 0.38344 (at most 1 times) | pass: first second -18.87 dB, last second -18.8 dB, 0.06 dB apart (at most 1 dB) | -0.7 dB | 18294 | 15.4 MB of 400 | 0.53 MB of 10 | no |
| Opus in Ogg, 128 kbit/s | yes, 2 channels at 48000 Hz | 0 | 0 | pass: step across the join 0.01766, largest step within 0.05 s of it 0.14976 (at most 1 times) | pass: first second -18.87 dB, last second -18.81 dB, 0.05 dB apart (at most 1 dB) | -20.2 dB | 18040 | 15.2 MB of 400 | 0.52 MB of 10 | yes |
| Vorbis in Ogg, quality 6 | yes, 2 channels at 48000 Hz | 0 | 0 | pass: step across the join 0.00744, largest step within 0.05 s of it 0.05787 (at most 1 times) | pass: first second -18.89 dB, last second -18.8 dB, 0.09 dB apart (at most 1 dB) | -29.6 dB | 20552 | 17.3 MB of 400 | 0.60 MB of 10 | yes |
| MP3, 192 kbit/s | yes, 2 channels at 48000 Hz | 0 | 0 | pass: step across the join 0.04778, largest step within 0.05 s of it 0.09895 (at most 1 times) | pass: first second -19.15 dB, last second -19.05 dB, 0.09 dB apart (at most 1 dB) | -21.7 dB | 24073 | 20.2 MB of 400 | 0.70 MB of 10 | yes |
| AAC in MP4, 160 kbit/s | yes, 2 channels at 48000 Hz | 0 | 0 | pass: step across the join 0.06363, largest step within 0.05 s of it 0.15701 (at most 1 times) | pass: first second -18.89 dB, last second -18.83 dB, 0.06 dB apart (at most 1 dB) | -21.0 dB | 20260 | 17.0 MB of 400 | 0.59 MB of 10 | yes |

## The choice

- The format the world loads: **FLAC** (files ending `.flac`).
- Why, by the numbers above: the browser decodes it; the test loop still joins on its slice of the decoded pack; the decoded pack has no shift and no extra samples, so the index cuts each sound at its own place; the whole list in it is 68.9 MB at most, under `budgets.site.totalMb` (400); and a pack of the longest sound and one more is 2.38 MB, under `budgets.site.largestFileMb` (10), so no pack need hold one sound alone.
- The rule of the pick, which is this build's reading and can be overruled: of the formats that pass, one that gives the samples back as they went in comes before one that does not, and among those the lightest. This format loses nothing: MEASURED, the largest difference between the source and the decoded slice is -96.3 dB, under one step of a 16-bit sample (-90.3 dB).
- What it asks of the packs: at most 128.0 s of sound in 2 channels fit one pack of 10 MB, so the list needs 7 packs or more at this upper count. The whole list is over `budgets.site.firstLoadMb` (25 MB), so the packs cannot all be part of the first load: which packs load first is settled where the packs are built, and is not part of this measurement.
- The others that passed, lightest first, should the choice be overruled: Opus in Ogg, 128 kbit/s (15.2 MB for the whole list, difference -20.2 dB); AAC in MP4, 160 kbit/s (17.0 MB for the whole list, difference -21.0 dB); Vorbis in Ogg, quality 6 (17.3 MB for the whole list, difference -29.6 dB); MP3, 192 kbit/s (20.2 MB for the whole list, difference -21.7 dB); WAV, 16-bit samples (161.3 MB for the whole list, difference -96.3 dB).

## UNKNOWN and STATED

- UNKNOWN: Firefox, Safari and the headset's browser. Only Chromium can be driven in this workspace, so no second engine was measured (`kit/05-ARCHITECTURE.md`, Browsers: current Chrome and Edge at a desktop are the browsers the world must run in; they share this engine). Not tested in a second engine: logged here.
- UNKNOWN: how any format sounds. Nobody in the build can hear.
- STATED, not measured here: the sizes are counted on test sounds made of noise; real takes will weigh less in a format that loses nothing, and about the same in the others.
- The loop of every pack is proven again on its own slice of its own decoded pack when the packs are built (`kit/12-SOUND.md`, 6 and 10). This record proves the format, not a pack.
