# perform: the list of the shots' takes for the film command (answer to tools' form)

A paper, no code, no take recorded, nothing drawn. Written 6:58 PM MT, Dec 9, 2026 (the clock), on the deputy's note n3629. The lead's word of 6:48 PM MT stands over it: "No shot's take is recorded before I say so. DRAW stays null."

Read for it (text only, by git): `tools/lib/film-command.mjs` on `agent/tools-film` `e758e1a7c` (`takesOfShots`, lines 63 to 95), `tools/film.mjs` there, `cut/CUTLIST.json` there (35 shots; `byFrame`: 82 bars, 4,920 frames, 164 s at 30 frames a second), `kit/05-ARCHITECTURE.md` line 225, `kit/03-METHOD.md` line 288, `src/capture/presets.ts` and `src/perform/take.ts` on `lead/batch18` `383553163`.

## Yes to the form, with three changes

Yes: one JSON file; for each shot id of `cut/CUTLIST.json` an entry `{ "take": path, "from": frame }`; a stranger's id or a shot left out is refused; the take's file is summed when it is read. `from` is what lets several shots come from one take and lets a take run in before its first shown frame, so I want it kept.

1. **Which file `take` names must be said: I ask for the performer's file as my tool writes it** (`<name>.take.json`, format `walk-take/1`, the take one step in, under its member `take`), read through the same door `npm run seq --walk` already has (`walkTakeOf`). Reason, MEASURED today (6:41 to 6:45 PM MT, on `main` `6a982c0a5`): `npm run still -- --take` hands the file to the page as it is; given my file it drew two frames whose records read `inputs 0, inputsHandled 0` and refused nothing. A film drawn so would show him standing at the start. So the film command should refuse a take whose record reads fewer inputs than the take holds. (The same holds for `npm run still`: that is the tools' to weigh; I name it, I mend nothing there.)
2. **I add `"sha256"` to each entry: the sum of the take file's bytes as my tool wrote it.** Reason: the film command sums the file when it reads it; with my sum beside it, it can refuse a take that was written again after the list. `takesOfShots` reads only `take` and `from` of an entry today, so the added word breaks nothing there (read in the code, not run).
3. **`from` is always written, never left out,** and the path is from the root of the repo. No change on tools' side; said so that the two tools agree.

The list carries no record inside it (every top word is a shot's id, and a stranger is refused): its record lies beside it, as my take's record does.

## Name, place, command

- **Place:** the folder `performer.build.takesFolder` names (`out/work/takes/`), beside the takes.
- **Name:** `shots.takes.json`, its record `shots.takes.record.json`. A name of mine may not stand in code as a literal, so it needs a key in the config, which is not mine to add: I ask for `performer.build.shotsList` (ask AG).
- **Command:** `npm run perform -- --shots` (a new flag of my own command, `src/perform/run-perform.mjs`): it records every shot's take and then writes the list. `npm run perform -- --take <name>` stays as it is. The film is then `npm run film -- --tier preview --takes out/work/takes/shots.takes.json`.

## What must be named before I can record the shots' takes

1. **Which take a shot comes from.** The kit: "Each shot is a take: a seed and a list of inputs" (`kit/03-METHOD.md`, line 288). The whole take cannot be cut into the shots as it lies: it runs 685.9 s unhurried, the body is 164 s in 35 shots of 2 to 12 s each (60 to 360 frames, read from `byFrame`). I see two ways and recommend the second:
   - (a) each take starts at a preset of the page (a unit's start or a set-back point). My tool starts only at the preset `start` today (`src/perform/take.ts`, line 40). What a unit's preset puts in his hands and what it has already done in the world (vines cut, disc placed, idol taken, water risen) is UNKNOWN to me; it is the walk's and the capture's to say.
   - (b) each take starts at `start` and plays the whole take's own inputs up to the shot's place, then the shot's own performance; `from` is the frame where the shot begins. The world is then in the state he himself made, and nothing new is asked of the walk. What stepping to a late tick costs with the inputs played is UNKNOWN: today's two frames (tick 10,336 in 114 s, tick 38,784 in 120 s) were reached with no inputs played, so they do not measure it; the pair for `causeway-1`, drawn after the four, will. Cost: disk. The whole take's file is 20,458,159 bytes; a take that carries a long way in is of that order.
   - With (b) I recommend one take for each moment and the ending (10 takes), its shots named by `from`, and a take of its own for a shot only where the cut needs it.
2. **Seeds.** I recommend the config's seed for every take, so that the animals and the world are those of the whole take. A shot that needs another seed: named by the lead, with its reason.
3. **Starts.** With (b): none to name. With (a): for each of the 35 shots its preset and the state of the world there.
4. **Lengths and the hit.** A shot's length I read from `byFrame` by code (never typed). For each of the 9 hits (`hit.bar`): which happening of his lands on that bar line (the blade's last pass, the disc seated, the idol lifted). I can propose the nine from the words of `does`; the lead or the cut's owner says yes.
5. **The three shots of a settled point** (`sp1`: before, action, state): whether they are one stretch of one take or may be cut from different stretches.
6. **The path of the cut list** as a key of the config, if there is none: UNKNOWN to me whether one stands; I read no path as a literal.

## What I do not know

- How `DRAW` will show a frame (his eyes, as the take's frames are, with the window of `move` laid over it by tools): the tools' and the lead's.
- Whether the film's pace inside a shot may differ from the whole walk's (a 2 s shot of a thing that takes him far longer unhurried): I take it that it may, since the kit calls each shot a take of its own; the lead says.
- What the prompt opening needs of me: by the cut list it is no take.
- The work is larger than a flag: a performance for each of 35 shots is new work in `src/perform/` (mine alone). I give no hours for it before the points above are named.
