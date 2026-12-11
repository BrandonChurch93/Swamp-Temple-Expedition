# The fault list of sound

Kept by the sound builder on this branch, text alone. A row says what is wrong with a piece or a cue, how it is known, what was ruled and how it stands. Nothing here says how a piece sounds: nobody in the build can hear. No row is closed by me; a row closes on the lead's word.

| # | Entered | Piece and cue | The fault and its reason | How it is known | Ruled | How it stands |
|---|---|---|---|---|---|---|
| 1 | Dec 11, 2026, 1:34 PM MT | `L01.1` (ledger row 12), the one take of cue L01 "Bullfrog"; a placeholder, `sfx/source/L01.1.wav` in the private sound repo at head `c8d73c4453fb1e4f0c8ab2c2c0152dbcff73b688`, no copy in ship | Not placed. In one channel, as the world loads it, it fails the machine check "not silent" of its cue: sample peak -32.43 dB, and the check asks for a peak above -30 dB. As it lies, in two channels, the same check holds: its record has a sample peak of -27.2 dB (`audio/records/L01.md`, Dec 3). The packer's fold to one channel is the mean of the two channels, sample by sample; the mean of this take is 5.23 dB under its two channels at the peak. | MEASURED Dec 11, 2026, 1:34 PM MT, in memory, with main's own code (`readWav`, `foldToOne`, `checkSound`, main `609b3e776`), called as the place line of tools' branch calls them (`checkedInOne`, `pipeline/sound/lib/place.mjs` at `8164ac8ca`): of the 57 allowed takes 56 hold in one channel and this one does not; its other four checks hold (length, no clipping, turn-up at 12.43 dB of 20, no long silence). Nothing was written, placed or changed. `papers/n4201/in-one.json`. | The lead, Dec 11, 2026, 1:24 PM MT: "L01.1 stays off, its check as written, no mend now; onto the fault list of sound with the reason. A test pins 56 placed and 110 silent." | OPEN. L01 is silent: 56 placed, 110 silent. No mend, no remake, the check unchanged. No event of the walk raises L01 today (it is on the table's list of cues with no event), so no event that would have sounded falls silent by this. |

## On record elsewhere, not rows here

- The FAILED lines of `A04.1`, `M02.1` and `M06.1` (the loop's ends, Dec 3): in their records `audio/records/<cue>.md` on main, and in `papers/n4179/the-twelve.md`.
- The removal of Dec 11, 11:22 AM MT: `papers/n4179/removal.md`; the lead puts it on the faults record.
