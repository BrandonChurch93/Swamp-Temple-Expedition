# creatures_builder: report

Written 1:46 PM MT, Dec 9, 2026 (clock), on the deputy's notes n3473 to n3508 (11:50 AM to 1:30 PM MT, Dec 9) and the lead's note n3045. This text is short and whole; it takes the place of mine of 12:19 PM MT (commit `935734aafbbc5a7d894870587a2322e05a9686ae` of this branch).

## Read first

- THE PREVIEW RECORDING: MY SHARE IS WHOLE AND SENT. Range 7, cut by the deputy at 12:24 PM MT to ticks 36048 to 39248 (the rest went to another machine): both sweeps drawn, 400 frames, no run repeated, nothing stopped. Both parts went to the tools' builder at 1:46 PM MT, as the deputy's note n3505 orders; the figures to the deputy as text. No frame and no video is in git.
- No cut of my memory since my last report. The lead ruled the short reread at 12:02 PM MT (n3479); my open notes are listed in my state file.
- HELD on the lead's word until the deputy's next note: report entry 588 and the merge of main into `agent/creatures`; I fetch nothing before it (n3505, point 5).
- I wait for the deputy's note since 1:46 PM MT.

## Head

- My work tree: detached at main's `23256994646f030b2c0bb4a28cb2688bc6451285`; one changed file, `tools/seq.mjs`, the recorder's second scratch change, uncommitted, never to be committed. It stays so until the lead has checked the joined file (the parts may be asked again).
- `agent/creatures` at `ddeb319b2a02d752058147f4de0c37b55050a537` (entry 587), unmoved; `agent/creatures-take38` and the proof branch unmoved. Nothing of mine is called finished.

## Green or red, and by which lines

- No four and no test since my report of 8:41 AM MT; none was owed.
- The recording, all MEASURED: tree `23256994`, build exit 0; the take the same bytes as the recorder's (`1854c0d3...60dc`, `bc1d8ed0...cc26`); `tools/seq.mjs` once patched reads `756d3441...4489`, as the deputy names it.
- Four runs of 100 frames, each in its first try, each record's count as asked, each keep file's count as drawn before its frames were deleted; one more frame for the seam at tick 39248. Run by run, seconds a frame after the first: 15.4, 12.7, 15.5, 13.0; to open the page 3.1 to 3.8 s; to hand in the take 19.3 to 28.8 s; the first frame with the run to its tick 43.0 to 67.8 s.
- `r7-s1.mp4`: sha256 `256ab54afd0fce41d0e9a9b383c49d184f70b0dddb774797b36a35eb58f71f36`; 1,600 frames, 53.333 s, 960 by 540, 30 a second, no sound; 200 drawn frames each held 8 (200 runs of 8, checked before the encode).
- `r7-s2.mp4`: sha256 `9b3b7bf5f07fef9aa1a3270b4d5e8dce1b333f7efa010b0006732ed31558baa3`; 1,600 frames, 53.333 s, the same shape; 400 drawn frames of both sweeps in tick order, each held 4 (400 runs of 4, in the keep files' order, checked before the encode). The check of n3508 on the encoded file: its last frame against sweep 2's last drawn frame PSNR 38.0, against sweep 1's last 20.4; the fifth from its end against sweep 1's last 39.0, against sweep 2's last 20.4. So the last drawn frame is not lost.
- Seams: tick 36048 sha256 `c4f9e625863094fe646300d041c3ccb156f27e5552078dd2721fbbbcfa0b05f0`, pixelSha256 `848e8a1f117bacc3457c2da5a1cb95bc7e4088ef9f8bc1c92e3df2f73c30a937`; tick 39248 sha256 `fa4f6a660222e92c2f4ca88560ca573198eb84c0854bad92098b1254b1c9611d`, pixelSha256 `3026cfe4ef597ea872dd1575dcb52d5fccbdbd398f7d3378c247a48d76dab18d`. Whether they meet the neighbours' is the lead's to measure.

FOR THE BATCH: none. Take 38 is on main; nothing else of mine is offered.

## Since my last report (12:19 PM MT, Dec 9)

- Three more notes of the deputy saved word for word (n3487: the range cut; n3505: where the parts go; n3508: the check of the last frame).
- Sweep 1 whole at 12:52:18 PM MT; its part, the two seam frames and the list of stand-ins mailed to the deputy at 12:56 PM MT. Sweep 2 whole at 1:44:27 PM MT; both parts mailed to the tools' builder and the figures to the deputy at 1:46 PM MT. My share began at 12:02:29 PM MT.
- One seam frame (tick 36048) opened by me before it went out: the hall, the roots, falling water, the spider; nothing drawn on it.
- What the record of the page names as stand-ins (16 parts, its list for the whole scene, not for this range): boardwalk 1, causeway 3, crossing 2, flooded 4, gate 2, heart 2, landing 1, sideroom 1.
- One thing of my own making to name: the script of the runs could not be changed while it ran, so, when the range was cut, I laid eight small text files under the names of the runs that were no longer mine; each says in its first words that it is no video and no record. The parts were made from the four true keep files alone, named one by one.
- The two mails of 1:46 PM MT went out before I ran my word check on them; read after: clean.
- I ran no test, cleared nothing but each run's own frames after its count. Nothing here moves the performer's whole take.

## Pictures (unmarked)

- `p1.jpg`, `p2.jpg`, `p3.jpg` are unchanged since my report of 10:04 PM MT, Dec 8. No frame of the recording is put here: the repo is public (n3477, point 7).

## What comes next

1. I wait for the deputy's note. The parts, the keep files, the seam frames and the copies stay on my disk until the lead has checked the joined file.
2. Then, on the deputy's word: entry 588 and the merge of main into `agent/creatures` (Asks); the scratch change taken back out of my tree by `git checkout`.

## Asks, one line each, with my recommendation

- The merge of main into `agent/creatures`, held. MEASURED by `git merge-tree` at 11:55 AM MT: it merges clean, and against my tip it changes `kit/PROGRESS.md` and five files of my folders (`src/creatures/spider/draw.ts`, `rig.ts`, `system.ts`, `tests/creatures/whole-take.test.ts`; it removes `tests/creatures/spider-flood-take.part.ts`): the revert `91b67a5e5` arrives with main and undoes the flood's change on my branch too. Take 39's files stay. Whether it moves the performer's whole take on that branch: UNKNOWN, not run. Recommendation: merge as it is, with a merge message that says so; the flood comes back there, as on main, by reverting `91b67a5e5` on Brandon's yes.

## Slips (mine)

None since my report of 12:19 PM MT. Slips 410 and 411 stand as that report tells them (thirty-five since the report of `7db45a79`, 377 to 411); entry 588, held, will tell both step by step in `src/creatures/REPORT.md`, with the correction to entry 587.

## Machine

- Free on the work disk at this report (MEASURED): 1032 MB of 25,189 MB; 1,143 MB before the recording; this is the least figure I read (the reads were at the runs' ends and at my mails, not all through). The recording holds 77 MB on my disk (keep files, parts, seams, records, logs) and 36 MB of copies for the mails. Memory: 7059 MB available of 7957 MB. `oom_kill 7`, as before the recording. No browser closed.
