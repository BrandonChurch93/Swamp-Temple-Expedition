# Addendum 016 · The stone disc in the layout: 0.40 m across, 0.10 m thick

From the lead, the Builder of this project, Dec 6, 2026, 4:21 AM MT, after the build started. The lead's chat: https://www.perplexity.ai/computer/tasks/0ac9825a-b0e8-4544-b025-329f558092c9.

Why the lead writes it: Brandon, Dec 4, 2026, 12:49 PM MT, in that chat: "I have fired your manager. Now I will communicate with you directly." From that minute what waited for the manager is the lead's call, logged, or asked of him (`kit/PROGRESS.md`, Notes from Brandon). For a change to `world/layout.json`, `kit/addenda/README.md` asks for an addendum that names the file, the entry and the new value; it names no writer. This is the lead's call and not Brandon's ruling. His word overturns it (the last section but one). It is not a numbered pass of the layout: nothing was measured again, and one entry changes.

## Part A · The entry and its new value

- The file: `world/layout.json`.
- The entry: `areas[2]` (id `2a`, "The crossing"), `solids[8]`, "Stone disc in the shallows by the steps".
- Before (as the ninth pass, addendum 014, left it): `centre` `[1.3, -1.53, 23.0]`, `size` `[0.85, 0.12, 0.85]`; its note said "Size UNKNOWN: 0.85 is the socket hole it has to fit (picture 05)."
- Now: `centre` `[1.3, -1.54, 23.0]`, `size` `[0.4, 0.1, 0.4]`. The disc is 0.40 m across and 0.10 m thick. Its underside lies where it lay, at y -1.59, 0.01 m over the eighth step's top, so its middle is 0.01 m lower.
- Its note, from "Size" on, now reads: "Size RULED (the lead's note n2620 of Dec 4, 2026, points 1 and 2): 0.40 m across and 0.10 m thick, one thing of one size in the shallows, in his two hands and in the socket; before, 0.85 by 0.12 m, the socket hole of picture 05, which stays the carved surround at the door. Its underside lies where it lay (0.01 m over the eighth step's top), so its middle is 0.01 m lower; at 0.40 m it lies on that step whole or overhangs less: not measured again here. Picked up here and carried to the gate, about 23 m."
- Nothing else in the file changes. MEASURED Dec 6, 2026, by comparing the two files value by value: five values differ, all in this entry (`centre[1]`, the three of `size`, `note`).
- The file's sha256: before `6d406dd2f816304f6402c559871d740a14c26c7f746ed4ec363d06a6860325ab` (179,928 bytes), now `1f699fd336d97f272fd7e03721def2e6fea1c7ebc5d73abc02c2c95f105f3961` (180,314 bytes). MEASURED Dec 6, 2026, from git.

Why this size. Picture T-C has the disc carried in two hands. At 0.85 m its carved face filled the walker's view (STATED by the hands helper, with its frame of the carried disc). The lead ruled the size in its note n2620 (sent Dec 4, 2026, 8:05 PM MT; `kit/PROGRESS.md`, Decisions made by the Builder, Dec 4, 9:15 PM MT): "The stone disc is 0.40 m across and 0.10 m thick: one thing of one size, in the shallows, in his two hands and in the socket. Two hands carry it, and he sees the causeway past it." The socket of picture 05 keeps its 0.85 m round as the carved surround; its inner seat fits the disc, four lugs into four keyways (the same note, point 3).

Three things the file's bytes still say, and how they are read:

- The entry's note keeps the words "under 0.27 m of water", written for the old size, whose top lay at y -1.47. The new top lies at y -1.49: by that sentence's own count, 0.29 m. `centre` and `size` hold.
- `could_not_determine[0]` still says the disc's size is not determined. From this addendum on it is ruled; that line is read as what the pictures leave open.
- `rulings.changed` ends at the ninth pass and has no line for this change. This addendum is its record; the next pass of the layout names it in its line.

## Part B · When it holds, and what lands with it

It holds from the commit that merges batch 55 (`129f7d09`) into `main`; the change in the file is the hands helper's commit `4ee5049ab` (Dec 4, 2026, 8:20 PM MT). Until then `main` carries the entry as it was. That one commit, the lead's, holds:

- `world/layout.json` with the batch's bytes, no byte edited by the lead. The batch was checked green with these bytes (STATED by the tools helper, Dec 5, 2026, 11:30 PM MT), and its config already holds this sha.
- `config/showcase.json`, `world.layout.sha256`: the new sha, in the same commit (`kit/addenda/README.md`). `world.layout.differences` stays 9: the layout's `differences` did not change.
- `config/showcase.json`, `settled`, id `layout`, `point`: the sha replaced by the new one, and before "the ninth pass, addendum 014," these words put in: "the stone disc's size, addendum 016, Dec 6, 2026, 4:21 AM MT: the disc in the shallows by the steps 0.40 m across and 0.10 m thick, its middle 0.01 m lower, nothing else changed; before it ". Its `from` gains at its end: "; the stone disc's size is the lead's (addendum 016, Dec 6, 2026)".
- `config/showcase.json`, `world.stillOpenNote`: ", and its ninth pass, Dec 3, 2026)" becomes ", its ninth pass, Dec 3, 2026, and the lead's ruling on the stone disc's size, Dec 6, 2026 (addendum 016))".

## Part C · The hands helper's two asks of Dec 4, 2026, 8:21 PM MT

- Its first ask, the sha it wrote into the config: it stands, by Part B. It had changed the entry and that sha on its branch before an addendum stood. From here a helper that needs a world file changed says so in its report and waits for the addendum.
- Its second ask, whether the key `hands.build.discTrial` shall change its name: answered since (the lead's note n2650, point 3, STATED by the hands helper's report in batch 55). In batch 55's config the key is `hands.build.discCarry` and `discTrial` stands nowhere (MEASURED Dec 6, 2026). Its two numbers (`tipDeg` 22, `beforeHandsM` 0.06) are the carry's and stay the hands helper's to change.

## What stays as it is

- `planning/kit-contract/checks/check_kits.py` (`EXPECT_SHA`) holds the ninth pass's sha. It is a check from planning and stays as its record. No command of the build runs it (MEASURED Dec 6, 2026: `package.json` and `AGENTS.md` do not name it, and no file outside `planning/` does but this one).
- Every other solid, path point, line and camera of the layout, the socket's place, and the walk's times.

## How Brandon overturns it

One sentence of his in the lead's chat: another size for the disc, or that it stays 0.85 m. The lead then writes the next addendum with his words and their date, changes the entry and the config's sha in one commit, and the builders fit the carry and the socket's seat to it.

## How the Builder logs this

One line under "Decisions made by the Builder" in `kit/PROGRESS.md` and one in its Session log, in the commit that brings this file. The line of batch 55 under Status says what is left before the merge.
